import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import glovePressUrl from "../assets/glove_press.webp";
import gloveWebm from "../assets/glove_passout/glove_passout.webm";
import gloveMp4 from "../assets/glove_passout/glove_passout.mp4";
import type { GameAudio } from "../game/audio";
import type { ChaseStats } from "../game/chaseEngine";
import {
  ENDINGS,
  STRICTNESS_TIERS,
  endingActStarts,
  endingDuration,
  getNextEnding,
  type ActCue,
  type CanvasFx,
  type EndingDef,
  type StruggleKind,
} from "../game/endings";
import { StrictnessPips } from "./StrictnessPips";
import { formatTime } from "./format";

export interface RunRecord {
  best: number;
  bestDistance: number;
  caught: number;
  unlocked: string[];
  lastEndingId: string | null;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t, 0, 1);
const sstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Computes eyelid closure (0 = wide open, 1 = completely shut) for cinematic blinks. */
function computeEyelidClosure(mode: "wakeup" | "droop" | "passout" | undefined, u: number): number {
  if (!mode) return 0;
  if (mode === "wakeup") {
    // Shut -> groggy crack -> heavy blink -> open
    if (u < 0.16) return lerp(1, 0.36, sstep(0, 0.16, u));
    if (u < 0.28) return lerp(0.36, 0.88, sstep(0.16, 0.28, u));
    if (u < 0.52) return lerp(0.88, 0.0, sstep(0.28, 0.52, u));
    return 0;
  }
  if (mode === "droop") {
    // Fighting heavy eyelids while her glove covers mouth & nose
    if (u < 0.24) return lerp(0, 0.48, sstep(0.05, 0.24, u));
    if (u < 0.36) return lerp(0.48, 0.12, sstep(0.24, 0.36, u));
    if (u < 0.66) return lerp(0.12, 0.64, sstep(0.36, 0.66, u));
    if (u < 0.78) return lerp(0.64, 0.26, sstep(0.66, 0.78, u));
    return lerp(0.26, 0.52, sstep(0.78, 1.0, u));
  }
  // passout: desperate weak blinks, then sealed completely into pitch black
  if (u < 0.2) return lerp(0.22, 0.68, sstep(0, 0.2, u));
  if (u < 0.32) return lerp(0.68, 0.28, sstep(0.2, 0.32, u));
  if (u < 0.56) return lerp(0.28, 0.86, sstep(0.32, 0.56, u));
  if (u < 0.66) return lerp(0.86, 0.54, sstep(0.56, 0.66, u));
  return lerp(0.54, 1.0, sstep(0.66, 0.9, u));
}

function getGloveCeiling(air: number): number {
  if (air > 68) return 48;
  if (air > 42) return 32;
  if (air > 18) return 18;
  return 7;
}

function getGloveStep(air: number): number {
  if (air > 68) return 9.5 + Math.random() * 3.5;
  if (air > 42) return 6.5 + Math.random() * 2.5;
  if (air > 18) return 3.6 + Math.random() * 1.8;
  return 1.2 + Math.random() * 0.9;
}

function defaultPrompt(kind: StruggleKind, touch: boolean): string {
  const verb = touch ? "TAP FAST" : "MASH [SPACE]";
  switch (kind) {
    case "glove":
      return `${verb} — PUSH HER GLOVE OFF!`;
    case "bars":
      return `${verb} — FORCE THE GATE`;
    case "chair":
      return `${verb} — BREAK THE CHAIR`;
    case "trunk":
      return `${verb} — STOP THE TRUNK LID!`;
    case "van":
      return `${verb} — ESCAPE THE VAN!`;
    case "polish":
      return `${verb} — POLISH HER GOLD STUDS!`;
    default:
      return `${verb} — STRUGGLE FREE`;
  }
}

function punishLabel(kind: StruggleKind, air: number): string {
  switch (kind) {
    case "glove":
      return air < 26 ? "TOO WEAK — FADING…" : "GRIP TIGHTENED — 0%";
    case "bars":
      return "PADLOCK HELD — 0%";
    case "chair":
      return "CHAIR PINNED — 0%";
    case "trunk":
      return "FORCED BACK DOWN — 0%";
    case "van":
      return "SHOVED BACK — 0%";
    case "polish":
      return "NOT SHINY ENOUGH! POLISH HARDER!";
    default:
      return "KNOT SNAPPED TIGHTER — 0%";
  }
}

function playCueSfx(audio: GameAudio | null, cue: ActCue): void {
  if (!audio || !cue.sfx) return;
  switch (cue.sfx) {
    case "grunt":
      audio.playMaleStruggleGrunt();
      break;
    case "ropePull":
      audio.playRopePull();
      break;
    case "ropeSnap":
      audio.playRopeSnapTight();
      break;
    case "knotReveal":
      audio.playKnotReveal();
      break;
    case "heel":
      audio.playHeelStep(cue.val ?? 1.8, cue.pan ?? 0, false);
      break;
    case "bootStomp":
      audio.playBootStomp(cue.pan ?? 0);
      break;
    case "flashlightKick":
      audio.playFlashlightKick();
      break;
    case "sternSting":
      audio.playSternSting();
      break;
    case "lightsOut":
      audio.playLightsOutClunk();
      break;
    case "gateSlam":
      audio.playIronGateSlam();
      break;
    case "padlock":
      audio.playPadlockClick();
      break;
    case "barRattle":
      audio.playBarRattle();
      break;
    case "chairScrape":
      audio.playChairScrape();
      break;
    case "glovePress":
      audio.playGlovePress();
      break;
    case "muffledGasp":
      audio.playMuffledGasp(cue.val ?? 0.7);
      break;
    case "whisperShh":
      audio.playWhisperShh(cue.val ?? 1.05);
      break;
    case "passOut":
      audio.playPassOut();
      break;
    case "chuckle":
      audio.playMockingChuckle();
      break;
    case "trunkSlam":
      audio.playTrunkSlam();
      break;
    case "vanDoorSlam":
      audio.playVanDoorSlam();
      break;
    case "muffledThump":
      audio.playMuffledThump();
      break;
    case "engineDrive":
      audio.playEngineDrive(cue.val ?? 7.5);
      break;
    case "rainBed":
      audio.playRainBed(cue.val ?? 8.0, cue.pan ?? 0.22);
      break;
    case "thunder":
      audio.playThunderDistant();
      break;
    case "polishStud":
      audio.playPolishStud();
      break;
    case "cameraClick":
      audio.playCameraClick();
      break;
    case "penScratch":
      audio.playPenScratch();
      break;
    case "laugh":
      audio.playCruelLaugh();
      break;
    case "tapeRip":
      audio.playTapeRip();
      break;
    case "freezer":
      audio.playFreezerSlam();
      break;
    case "phoneRing":
      audio.playPhoneRing();
      break;
  }
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function Stat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <dt className="font-mono text-[9px] tracking-[0.22em] text-ash/70 uppercase">{label}</dt>
      <dd
        className={`mt-1 font-display text-[2.1rem] leading-none tracking-wide tabular-nums ${
          accent ? "text-ember" : "text-bone"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

export function CaptureSequence({
  audio,
  ending,
  stats,
  record,
  isNewUnlock,
  isPreview,
  onRetry,
  onTitle,
  onOpenArchive,
  onWatchEnding,
}: {
  audio: GameAudio | null;
  ending: EndingDef;
  stats: ChaseStats;
  record: RunRecord;
  isNewUnlock: boolean;
  isPreview: boolean;
  onRetry: () => void;
  onTitle: () => void;
  onOpenArchive: () => void;
  onWatchEnding: (next: EndingDef) => void;
}) {
  const [sceneKey, setSceneKey] = useState(0);
  const [time, setTime] = useState(0);
  const [done, setDone] = useState(false);
  const [muted, setMuted] = useState(() => audio?.isMuted() ?? false);
  const [tugJolt, setTugJolt] = useState(0);
  const [snapFlash, setSnapFlash] = useState(0);
  const [bpm, setBpm] = useState(154);
  const [heartBeatPulse, setHeartBeatPulse] = useState(0);
  const [knotLabel, setKnotLabel] = useState<string | null>(null);
  const [actDim, setActDim] = useState<number>(1);
  const [videoFailed, setVideoFailed] = useState(false);

  // Interactive impossible-struggle state
  const [breakPct, setBreakPct] = useState(0);
  const [airPct, setAirPct] = useState(100);
  const [struggleCount, setStruggleCount] = useState(0);
  const [gloveMashes, setGloveMashes] = useState(0);
  const [mashPop, setMashPop] = useState(0);
  const [taunt, setTaunt] = useState<string | null>(null);
  const [tauntUntil, setTauntUntil] = useState(0);
  const [punishedText, setPunishedText] = useState<string | null>(null);

  const starts = useMemo(() => endingActStarts(ending), [ending]);
  const totalDuration = useMemo(() => endingDuration(ending), [ending]);
  const tier = STRICTNESS_TIERS[ending.tier - 1] ?? STRICTNESS_TIERS[0];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const tensionRef = useRef(0);
  const fxRef = useRef<CanvasFx>("dust");
  const timeRef = useRef(0);
  const doneRef = useRef(false);
  const videoFailedRef = useRef(false);
  const breakRef = useRef(0);
  const airRef = useRef(100);
  const airPenaltyRef = useRef(0);
  const punishCountRef = useRef(0);
  const tauntIdxRef = useRef(0);
  const lastStruggleMsRef = useRef(0);
  const lastActIdxRef = useRef(-1);
  const seekOffsetRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const touchDevice =
    typeof window !== "undefined" &&
    (window.matchMedia("(pointer: coarse)").matches ||
      (window.matchMedia("(hover: none)").matches && navigator.maxTouchPoints > 0));

  const findAct = useCallback(
    (sec: number) => {
      for (let i = starts.length - 1; i >= 0; i--) {
        if (sec >= starts[i]) return i;
      }
      return 0;
    },
    [starts]
  );

  // Preload all unique stills belonging to this ending so cuts never flicker
  useEffect(() => {
    const urls = new Set<string>([ending.cardImg]);
    for (const a of ending.acts) urls.add(a.img);
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, [ending]);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((x) => x !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const triggerJolt = useCallback(
    (strength: number, durationMs = 230, flash = false) => {
      setTugJolt(strength);
      tensionRef.current = Math.max(tensionRef.current, strength);
      if (flash) setSnapFlash(1);
      scheduleTimer(() => setTugJolt(0), durationMs);
    },
    [scheduleTimer]
  );

  const punishStruggle = useCallback(
    (nowSec: number, kind: StruggleKind, taunts: readonly string[] | undefined) => {
      punishCountRef.current++;
      if (kind === "glove") {
        audio?.playGlovePress();
        if (punishCountRef.current % 2 === 1) audio?.playWhisperShh(0.85);
        airPenaltyRef.current = Math.min(10, airPenaltyRef.current + 3.2);
      } else if (kind === "bars") {
        audio?.playPadlockClick();
        audio?.playMockingChuckle();
      } else if (kind === "chair") {
        audio?.playRopeSnapTight();
        audio?.playBootStomp(0.2);
      } else if (kind === "trunk" || kind === "van") {
        audio?.playMuffledThump();
        audio?.playMockingChuckle();
      } else if (kind === "polish") {
        audio?.playBootStomp(0.2);
        audio?.playMockingChuckle();
      } else {
        audio?.playRopeSnapTight();
        audio?.playMockingChuckle();
      }
      triggerJolt(kind === "glove" ? 1.25 : 1.35, 300, true);
      breakRef.current = 0;
      setBreakPct(0);
      const label = punishLabel(kind, airRef.current);
      setPunishedText(label);
      scheduleTimer(() => setPunishedText((cur) => (cur === label ? null : cur)), 720);

      if (taunts && taunts.length > 0) {
        const line = taunts[tauntIdxRef.current % taunts.length];
        tauntIdxRef.current++;
        setTaunt(line);
        setTauntUntil(nowSec + (kind === "squirm" ? 1.45 : 1.9));
      }
    },
    [audio, scheduleTimer, triggerJolt]
  );

  const handleStruggle = useCallback(() => {
    if (doneRef.current) return;
    const now = performance.now();
    if (now - lastStruggleMsRef.current < 75) return;
    lastStruggleMsRef.current = now;

    const localT = timeRef.current;
    const idx = findAct(localT);
    const act = ending.acts[idx];
    const st = act?.struggle;
    if (!st) return;
    const u = clamp((localT - starts[idx]) / Math.max(0.01, act.duration), 0, 1);
    if (st.untilFrac !== undefined && u > st.untilFrac) return;

    audio?.unlock();
    setStruggleCount((c) => c + 1);
    setMashPop((p) => p + 1);

    if (st.kind === "squirm") {
      audio?.playMaleStruggleGrunt();
      punishStruggle(localT, "squirm", st.taunts);
      return;
    }

    if (st.kind === "glove") {
      const air = airRef.current;
      const strength = clamp(air / 100, 0.14, 1);
      setGloveMashes((g) => g + 1);
      audio?.playMuffledGasp(0.25 + strength * 0.65);
      if (Math.random() < 0.45 && air > 25) audio?.playRopePull();
      // Fighting burns a little extra breath (still smoothly reaches 0 at blackout)
      airPenaltyRef.current = Math.min(10, airPenaltyRef.current + 0.65);
      triggerJolt(0.25 + strength * 0.72, 130, false);

      const ceiling = getGloveCeiling(air);
      const next = Math.min(ceiling + 4, breakRef.current + getGloveStep(air));
      breakRef.current = next;
      setBreakPct(next);
      if (next >= ceiling) {
        scheduleTimer(() => {
          if (!doneRef.current) {
            const curAct = ending.acts[findAct(timeRef.current)];
            if (curAct?.struggle?.kind === "glove") {
              punishStruggle(timeRef.current, "glove", curAct.struggle.taunts);
            }
          }
        }, 95);
      }
      return;
    }

    // Other impossible struggles: rope / bars / chair / trunk / van / polish
    if (st.kind === "polish") {
      audio?.playPolishStud();
    } else {
      audio?.playMaleStruggleGrunt();
      if (st.kind === "bars") audio?.playBarRattle();
      else if (st.kind === "chair") audio?.playChairScrape();
      else if (st.kind === "trunk" || st.kind === "van") audio?.playMuffledThump();
      else audio?.playRopePull();
    }

    triggerJolt(0.78, 150, false);
    // Her grip gets even stricter each time you try!
    const baseCap = st.cap ?? 38;
    const cap = Math.max(18, baseCap - punishCountRef.current * 6);
    const next = Math.min(cap + 5, breakRef.current + 10 + Math.random() * 4.5);
    breakRef.current = next;
    setBreakPct(next);
    if (next >= cap) {
      scheduleTimer(() => {
        if (!doneRef.current) {
          const curAct = ending.acts[findAct(timeRef.current)];
          if (curAct?.struggle && curAct.struggle.kind === st.kind) {
            punishStruggle(timeRef.current, st.kind, curAct.struggle.taunts);
          }
        }
      }, 110);
    }
  }, [audio, ending.acts, findAct, punishStruggle, scheduleTimer, starts, triggerJolt]);

  // Keyboard: Space = mash struggle, M = mute
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (doneRef.current) return;
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        handleStruggle();
      } else if (e.code === "KeyM" && !e.repeat && audio) {
        const next = !audio.isMuted();
        audio.setMuted(next);
        setMuted(next);
        try {
          localStorage.setItem("b5_muted", next ? "1" : "0");
        } catch {
          /* private mode */
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [audio, handleStruggle]);

  const t = done ? totalDuration : time;
  const actIdx = findAct(Math.min(t, Math.max(0, totalDuration - 0.001)));
  const act = ending.acts[actIdx];
  const actLocal = clamp(t - starts[actIdx], 0, act.duration);
  const actU = clamp(actLocal / Math.max(0.01, act.duration), 0, 1);
  const isVideoAct = !done && act.kind === "video" && !videoFailed;

  // Start embedded video cleanly when a video act mounts
  useEffect(() => {
    if (!isVideoAct) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    try {
      v.disableRemotePlayback = true;
      v.disablePictureInPicture = true;
      v.controls = false;
    } catch {
      /* older browsers */
    }
    const start = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => undefined);
    };
    if (v.readyState >= 2) start();
    else v.addEventListener("canplay", start, { once: true });
    return () => v.removeEventListener("canplay", start);
  }, [isVideoAct, actIdx, sceneKey, ending.id]);

  // Main data-driven timeline loop
  useEffect(() => {
    audio?.unlock();
    audio?.resetCutsceneAudio();

    setTime(0);
    setDone(false);
    setTugJolt(0);
    setSnapFlash(0);
    setBpm(ending.acts[0]?.bpm[0] ?? 150);
    setHeartBeatPulse(0);
    setKnotLabel(null);
    setActDim(1);
    setVideoFailed(false);
    setBreakPct(0);
    setAirPct(100);
    setStruggleCount(0);
    setGloveMashes(0);
    setTaunt(null);
    setTauntUntil(0);
    setPunishedText(null);

    timeRef.current = 0;
    doneRef.current = false;
    videoFailedRef.current = false;
    breakRef.current = 0;
    airRef.current = 100;
    airPenaltyRef.current = 0;
    punishCountRef.current = 0;
    tauntIdxRef.current = 0;
    tensionRef.current = 0;
    lastActIdxRef.current = -1;
    seekOffsetRef.current = null;
    fxRef.current = ending.acts[0]?.fx ?? "dust";

    const cueFired = new Set<string>();
    let tStart = performance.now();
    let lastNow = tStart;
    let heartAccum = 0.28;
    let breathAccum = 0.36;
    let breathIn = true;
    let raf = 0;

    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__B5_SEEK = (sec: number) => {
        seekOffsetRef.current = Math.max(0, sec);
      };
    }

    const tick = (now: number) => {
      if (doneRef.current) return;
      if (seekOffsetRef.current !== null) {
        const target = seekOffsetRef.current;
        seekOffsetRef.current = null;
        tStart = now - target * 1000;
        lastNow = now;
        // Mark earlier cues as already fired so jumping doesn't blast 20 sounds at once
        for (let i = 0; i < ending.acts.length; i++) {
          const a = ending.acts[i];
          const st = starts[i];
          a.cues?.forEach((c, ci) => {
            if (st + c.at < target - 0.1) cueFired.add(`${i}:${ci}`);
          });
        }
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const localT = (now - tStart) / 1000;
      timeRef.current = localT;
      setTime(localT);

      const curIdx = findAct(Math.min(localT, Math.max(0, totalDuration - 0.001)));
      const curAct = ending.acts[curIdx];
      const curLocal = clamp(localT - starts[curIdx], 0, curAct.duration);
      const curU = clamp(curLocal / Math.max(0.01, curAct.duration), 0, 1);

      // Act transition bookkeeping
      if (curIdx !== lastActIdxRef.current) {
        const prevAct = lastActIdxRef.current >= 0 ? ending.acts[lastActIdxRef.current] : null;
        lastActIdxRef.current = curIdx;
        fxRef.current = curAct.fx ?? "dust";
        setActDim(1);
        // Reset struggle bar when switching out of a struggle kind (keep continuous across paired glove acts!)
        if (prevAct?.struggle?.kind !== curAct.struggle?.kind) {
          breakRef.current = 0;
          setBreakPct(0);
          punishCountRef.current = 0;
          setPunishedText(null);
          if (curAct.struggle?.kind === "glove") {
            airPenaltyRef.current = 0;
          }
        }
        if (curAct.kind === "video") {
          videoFailedRef.current = false;
          setVideoFailed(false);
        }
      }

      // Decay flashes & tension
      if (tensionRef.current > 0.01) tensionRef.current *= Math.pow(0.03, dt);
      setSnapFlash((v) => (v > 0.01 ? Math.max(0, v - dt * 2.8) : 0));
      setHeartBeatPulse((v) => (v > 0.01 ? Math.max(0, v - dt * 5.2) : 0));

      // Decay struggle bar (faster when fighting her glove!)
      if (breakRef.current > 0) {
        const decay = curAct.struggle?.kind === "glove" ? 21 : 16;
        breakRef.current = Math.max(0, breakRef.current - dt * decay);
        setBreakPct(breakRef.current);
      }

      // Update consciousness/air % during glove blackout acts
      if (curAct.struggle?.kind === "glove" && curAct.struggle.airRange) {
        const [a0, a1] = curAct.struggle.airRange;
        const baseAir = lerp(a0, a1, curU);
        // Scale penalty gently down near 0 so it finishes smoothly right at blackout
        const pen = airPenaltyRef.current * clamp(baseAir / 40, 0, 1);
        const nextAir = clamp(baseAir - pen, 0, 100);
        airRef.current = nextAir;
        setAirPct(nextAir);
        // Keep the player's bar strictly behind her tightening grip ceiling
        const ceil = getGloveCeiling(nextAir);
        if (breakRef.current > ceil) {
          breakRef.current = ceil;
          setBreakPct(ceil);
        }
      }

      // Audio low-pass muffle (pass-out / inside trunk / closed van)
      const muffle = curAct.muffleRange
        ? lerp(curAct.muffleRange[0], curAct.muffleRange[1], curU)
        : 0;
      audio?.setCutsceneMuffle(muffle);

      // BPM & heartbeat
      const rawBpm = lerp(curAct.bpm[0], curAct.bpm[1], curU);
      const bump = curAct.struggle && !curAct.struggle.hidden && rawBpm > 60 ? breakRef.current * 0.2 : 0;
      const targetBpm = rawBpm <= 0 ? 0 : Math.round(rawBpm + bump);
      setBpm(targetBpm);

      const heartAllowed =
        targetBpm > 0 && (curAct.heartStopAt === undefined || curU < curAct.heartStopAt);
      if (heartAllowed) {
        heartAccum -= dt;
        if (heartAccum <= 0) {
          heartAccum = clamp(60 / Math.max(30, targetBpm), 0.3, 1.85);
          const vol =
            targetBpm < 90
              ? clamp(0.14 + (targetBpm / 90) * 0.28, 0.12, 0.42)
              : curAct.struggle && !curAct.struggle.hidden
                ? 0.5
                : 0.38;
          audio?.playPanicHeartbeat(vol);
          setHeartBeatPulse(1);
        }
      }

      // Breathing
      const breathMode = curAct.breath ?? "panic";
      if (breathMode !== "none") {
        breathAccum -= dt;
        if (breathAccum <= 0) {
          if (breathMode === "muffled") {
            const s = clamp(1 - curU * 0.72, 0.18, 0.85);
            breathAccum = 0.62 + (1 - s) * 0.48 + Math.random() * 0.12;
            audio?.playMuffledGasp(s * 0.55);
          } else {
            const panic = breathMode === "panic" ? 0.88 : 0.42;
            breathAccum = 0.36 + (1 - panic) * 0.38 + Math.random() * 0.08;
            audio?.playMalePanicBreath(breathIn, panic);
            breathIn = !breathIn;
          }
        }
      }

      // Fire timed act cues
      if (curAct.cues) {
        for (let ci = 0; ci < curAct.cues.length; ci++) {
          const cue = curAct.cues[ci];
          const key = `${curIdx}:${ci}`;
          if (curLocal >= cue.at && !cueFired.has(key)) {
            cueFired.add(key);
            playCueSfx(audio, cue);
            if (cue.jolt) triggerJolt(cue.jolt, 260, Boolean(cue.flash));
            else if (cue.flash) setSnapFlash(1);
            if (cue.knot) setKnotLabel(cue.knot);
            if (cue.dimTo !== undefined) setActDim(cue.dimTo);
          }
        }
      }

      // Video watchdog & play kick
      if (curAct.kind === "video" && !videoFailedRef.current) {
        if (curLocal >= 0.35 && !cueFired.has(`${curIdx}:vkick`)) {
          cueFired.add(`${curIdx}:vkick`);
          const v = videoRef.current;
          if (v) {
            const p = v.play();
            if (p && typeof p.catch === "function") p.catch(() => undefined);
          }
        }
        if (curLocal >= 2.1 && !cueFired.has(`${curIdx}:vwatch`)) {
          cueFired.add(`${curIdx}:vwatch`);
          const v = videoRef.current;
          if (!v || v.readyState < 2 || v.currentTime < 0.15) {
            videoFailedRef.current = true;
            setVideoFailed(true);
          }
        }
      }

      // Finish sequence (let a trailing video act reach its final black frame)
      if (localT >= totalDuration) {
        const overdue = localT - totalDuration;
        const v = videoRef.current;
        if (curAct.kind === "video" && !videoFailedRef.current && v && !v.ended && overdue < 2.4) {
          raf = requestAnimationFrame(tick);
          return;
        }
        doneRef.current = true;
        setDone(true);
        setSnapFlash(0);
        setTugJolt(0);
        setHeartBeatPulse(0);
        audio?.stopCutsceneAudio();
        return;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (import.meta.env.DEV) {
        delete (window as unknown as Record<string, unknown>).__B5_SEEK;
      }
      audio?.stopCutsceneAudio();
    };
  }, [audio, ending, findAct, sceneKey, starts, totalDuration, triggerJolt]);

  // 60fps atmospheric canvas: dust, pouring rain, sweeping highway lights, swinging bulb, blood-rush
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 58 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.014,
      vy: -0.012 - Math.random() * 0.022,
      a: 0.14 + Math.random() * 0.4,
      red: Math.random() > 0.42,
    }));

    const drops = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 18 + Math.random() * 34,
      spd: 0.9 + Math.random() * 0.9,
      a: 0.1 + Math.random() * 0.24,
    }));

    let last = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;
      const w = c.width;
      const h = c.height;
      ctx.clearRect(0, 0, w, h);

      const mode = doneRef.current ? "dust" : fxRef.current;
      const boost = 1 + tensionRef.current * 1.2;

      if (mode === "rain" || mode === "highway") {
        // Slanted glistening night rain streaks
        const count = mode === "rain" ? drops.length : 62;
        ctx.lineWidth = mode === "rain" ? 1.25 : 1.0;
        const slant = mode === "rain" ? -0.18 : -0.32;
        for (let i = 0; i < count; i++) {
          const d = drops[i];
          d.y += d.spd * dt * (mode === "rain" ? 1.35 : 1.0);
          d.x += d.spd * dt * slant * 0.8;
          if (d.y > 1.08) {
            d.y = -0.08;
            d.x = Math.random() * 1.15;
          }
          if (d.x < -0.08) d.x = 1.08;
          const px = d.x * w;
          const py = d.y * h;
          ctx.strokeStyle =
            mode === "rain"
              ? `rgba(200, 224, 236, ${d.a})`
              : `rgba(190, 220, 230, ${d.a * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + d.len * slant, py + d.len);
          ctx.stroke();
        }
      }

      if (mode === "highway") {
        // Passing amber & cool-teal highway streetlamp bands sweeping across the car
        const cycle = (now * 0.00072) % 1;
        const sweepY = -0.25 + cycle * 1.5;
        const g = ctx.createLinearGradient(0, (sweepY - 0.14) * h, w * 0.25, (sweepY + 0.14) * h);
        g.addColorStop(0, "rgba(255, 178, 92, 0)");
        g.addColorStop(0.5, "rgba(255, 184, 102, 0.12)");
        g.addColorStop(1, "rgba(255, 178, 92, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        const cycle2 = (now * 0.00072 + 0.48) % 1;
        const sx = (1.2 - cycle2 * 1.4) * w;
        const g2 = ctx.createRadialGradient(sx, h * 0.34, 8, sx, h * 0.34, w * 0.22);
        g2.addColorStop(0, "rgba(130, 228, 240, 0.11)");
        g2.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);
      }

      if (mode === "swingBulb") {
        // Gentle swaying warm overhead bulb cone casting living shadows in the interrogation room
        const sway = Math.sin(now * 0.00185) * w * 0.075;
        const cx = w * 0.42 + sway;
        const cy = h * 0.16;
        const g = ctx.createRadialGradient(cx, cy, w * 0.02, cx + sway * 0.4, h * 0.56, w * 0.58);
        g.addColorStop(0, "rgba(255, 224, 165, 0.12)");
        g.addColorStop(0.45, "rgba(255, 195, 120, 0.03)");
        g.addColorStop(0.82, "rgba(0, 0, 0, 0.36)");
        g.addColorStop(1, "rgba(0, 0, 0, 0.62)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      if (mode === "dust" || mode === "swingBulb" || mode === "dark") {
        const alphaMul = mode === "dark" ? 0.35 : 1;
        for (const m of motes) {
          m.x += m.vx * dt * 8 * boost;
          m.y += m.vy * dt * 8 * boost;
          if (m.y < -0.05) {
            m.y = 1.05;
            m.x = Math.random();
          }
          if (m.x < -0.05) m.x = 1.05;
          if (m.x > 1.05) m.x = -0.05;
          ctx.fillStyle =
            mode === "swingBulb"
              ? `rgba(248, 224, 172, ${m.a * 0.58})`
              : m.red
                ? `rgba(255, 74, 48, ${Math.min(0.85, m.a * boost * alphaMul)})`
                : `rgba(242, 222, 184, ${m.a * 0.62 * alphaMul})`;
          ctx.beginPath();
          ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Peripheral blood-rush vignette pulse on harsh snaps/clamps
      const ten = tensionRef.current;
      if (ten > 0.25 && !doneRef.current) {
        const grad = ctx.createRadialGradient(
          w / 2,
          h / 2,
          Math.min(w, h) * (0.42 - Math.min(0.12, ten * 0.07)),
          w / 2,
          h / 2,
          Math.max(w, h) * 0.68
        );
        grad.addColorStop(0, "rgba(180, 18, 12, 0)");
        grad.addColorStop(0.7, `rgba(140, 14, 10, ${Math.min(0.32, (ten - 0.25) * 0.24)})`);
        grad.addColorStop(1, `rgba(60, 4, 4, ${Math.min(0.62, (ten - 0.25) * 0.48)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const replayScene = () => {
    audio?.unlock();
    setSceneKey((k) => k + 1);
  };

  const skipScene = () => {
    audio?.stopCutsceneAudio();
    doneRef.current = true;
    setTime(totalDuration);
    setDone(true);
    setSnapFlash(0);
    setTugJolt(0);
    setHeartBeatPulse(0);
  };

  // Blink wipe between acts unless the incoming act asks for a seamless cut
  let inBlink = false;
  if (!done) {
    for (let i = 1; i < starts.length; i++) {
      if (ending.acts[i].noBlinkIn) continue;
      const s = starts[i];
      if (t > s - 0.11 && t < s + 0.11) {
        inBlink = true;
        break;
      }
    }
  }

  const slamFlash = !done && t < 0.36 ? 1 - t / 0.36 : 0;

  // Compute camera transform & optical filters for current act
  const jx = tugJolt ? Math.sin(t * 98) * 14 * tugJolt : 0;
  const jy = tugJolt ? Math.cos(t * 84) * 9 * tugJolt : 0;

  let activeSrc = done ? ending.cardImg : act.img;
  let objPos = done ? ending.cardObjPos : act.objPos ?? "50% 24%";
  let imgOrigin = done ? "50% 24%" : act.origin ?? "50% 50%";
  let imgTransform = "scale(1.04)";
  let imgFilter = "contrast(1.08) brightness(0.92)";
  let doubleVis = 0;

  if (!done && act.kind !== "black") {
    const sf = act.scaleFrom ?? 1.03;
    const st = act.scaleTo ?? 1.12;
    let sc = lerp(sf, st, actU) + tugJolt * 0.045;
    let tx = jx;
    let ty = jy;
    let rot = 0;
    const motion = act.motion ?? "pushIn";

    if (motion === "slamSettle") {
      tx += Math.sin(t * 58) * (1 - actU) * 14;
      ty += Math.cos(t * 52) * (1 - actU) * 9;
      rot = Math.sin(t * 2.2) * 1.8 * (1 - actU * 0.4);
    } else if (motion === "panicGlance") {
      ty += Math.sin(t * 7.4) * 3.5;
      rot = Math.sin(t * 6.2) * (0.9 + breakPct * 0.055);
      tx += Math.sin(actU * Math.PI * 2) * 10;
    } else if (motion === "march") {
      ty += Math.abs(Math.sin(t * 3.9)) * -6;
      rot = Math.sin(t * 3.9) * 0.85;
    } else if (motion === "roadBump") {
      // Subtle car suspension wobble & occasional wet-highway seam bump
      const bump = Math.pow(Math.max(0, Math.sin(t * 2.7) * Math.sin(t * 6.3)), 4) * 7;
      ty += Math.sin(t * 8.5) * 1.8 + bump;
      tx += Math.cos(t * 1.6) * 4.5;
      rot = Math.sin(t * 1.4) * 0.7;
    } else if (motion === "dizzySway") {
      // Heavy swaying, disoriented head drift while losing consciousness
      const wobble = 1 + (1 - airPct / 100) * 1.4;
      tx += Math.sin(t * 2.3) * 10 * wobble;
      ty += Math.cos(t * 1.7) * 6 * wobble;
      rot = Math.sin(t * 1.9) * 1.6 * wobble + (tugJolt ? Math.sin(t * 72) * 1.8 : 0);
      sc += 0.02;
    } else if (motion === "panLeft") {
      tx += (0.5 - actU) * 26;
    } else if (motion === "panRight") {
      tx += (actU - 0.5) * 26;
    } else {
      ty += Math.sin(t * 3.8) * 2;
    }

    if (act.kind === "video" && videoFailed) {
      activeSrc = glovePressUrl;
      sc = 1.04 + actU * 0.45;
    }

    imgTransform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

    const baseBright = (act.brightness ?? 0.96) * actDim;
    const fadeMul =
      act.fadeOutFrom !== undefined && actU > act.fadeOutFrom
        ? Math.max(0, 1 - (actU - act.fadeOutFrom) / Math.max(0.01, 1 - act.fadeOutFrom))
        : 1;
    const videoFailMul = act.kind === "video" && videoFailed ? Math.max(0.02, 1 - actU * 0.98) : 1;
    const blur = act.blurRange
      ? lerp(act.blurRange[0], act.blurRange[1], actU)
      : motion === "slamSettle" && actU < 0.24
        ? (1 - actU / 0.24) * 2.8
        : 0;
    const sat = act.satRange ? lerp(act.satRange[0], act.satRange[1], actU) : 1;
    const contrast = act.contrast ?? 1.09;
    // Gradual dimming during glove blackout (keeps her glove & eyes hauntingly visible until eyelids shut)
    const gloveExtraDim = act.struggle?.kind === "glove" ? lerp(0.68, 1, clamp(airPct / 72, 0, 1)) : 1;
    imgFilter = `contrast(${contrast}) brightness(${(baseBright * fadeMul * videoFailMul * gloveExtraDim).toFixed(3)}) saturate(${sat.toFixed(2)})${
      blur > 0.05 ? ` blur(${blur.toFixed(2)}px)` : ""
    }`;

    if (act.doubleVision) {
      doubleVis = clamp(lerp(act.doubleVision[0], act.doubleVision[1], actU) + tugJolt * 0.14, 0, 1);
    }
  }

  // Eyelid closure (0..1)
  const lidClose = done ? 0 : computeEyelidClosure(act.eyelids, actU);

  // Tunnel-vision vignette
  const tunnel = done ? 0 : act.tunnelRange ? lerp(act.tunnelRange[0], act.tunnelRange[1], actU) : 0;
  const clearRadius = Math.max(4, Math.round(34 - tunnel * 30 - heartBeatPulse * (tunnel > 0 ? 5 : 2)));
  const outerAlpha = done
    ? 0.88
    : isVideoAct
      ? 0.52
      : Math.min(0.995, 0.72 + tunnel * 0.27 + heartBeatPulse * 0.08);

  // Strobe tint
  const strobeMode = done ? "dim" : act.strobe ?? "red";
  const strobeBg =
    strobeMode === "teal"
      ? "radial-gradient(ellipse at 65% 24%, rgba(92,212,222,0.55) 0%, rgba(28,88,96,0.16) 45%, rgba(0,0,0,0) 76%)"
      : strobeMode === "amber"
        ? "radial-gradient(ellipse at 42% 20%, rgba(245,176,88,0.48) 0%, rgba(120,64,18,0.15) 45%, rgba(0,0,0,0) 76%)"
        : "radial-gradient(ellipse at 72% 28%, rgba(255,40,24,0.88) 0%, rgba(156,16,10,0.28) 42%, rgba(0,0,0,0) 76%)";
  const strobeOpacity =
    strobeMode === "none"
      ? 0
      : done
        ? 0.18
        : strobeMode === "dim"
          ? 0.06 + 0.06 * Math.sin(t * 3.1)
          : 0.12 + 0.16 * Math.sin(t * 4.8) + snapFlash * 0.4 + heartBeatPulse * 0.12;

  // Physical closure progress (trunk lid / twin van doors)
  let closePct = 0;
  if (!done && (act.overlay === "trunkClose" || act.overlay === "vanDoorsClose")) {
    const [c0, c1] = act.closeWindow ?? [0.2, 0.84];
    const raw = sstep(c0, c1, actU);
    // Trunk lid eases down so her face stays visible while struggling, then slams hard!
    const curved = act.overlay === "trunkClose" ? Math.pow(raw, 1.9) : raw;
    // Mashing Space briefly pushes the lid/doors back a hair before the final slam!
    const resist = actU < c1 - 0.04 ? (breakPct / 100) * 0.24 : 0;
    closePct = clamp(curved - resist, 0, 1);
  }

  // Active struggle HUD
  const st = !done ? act.struggle : undefined;
  const struggleActive =
    Boolean(st) && (st!.untilFrac === undefined || actU <= st!.untilFrac);
  const showStruggleHud = Boolean(st && !st.hidden && struggleActive);
  const isGloveStruggle = showStruggleHud && st?.kind === "glove";
  const gloveCeiling = getGloveCeiling(airPct);

  // Active caption (taunt briefly overrides scripted line)
  let activeCaption: { speaker: "her" | "you" | "card"; label?: string; tone?: "normal" | "cruel" | "whisper"; text: string } | null = null;
  if (!done) {
    if (taunt && t < tauntUntil) {
      activeCaption = { speaker: "her", text: taunt, tone: "cruel" };
    } else if (act.captions) {
      const hit = act.captions.find((c) => actLocal >= c.from && actLocal < c.to);
      if (hit) {
        activeCaption = {
          speaker: hit.speaker,
          label: hit.label,
          tone: hit.tone,
          text: typeof hit.text === "function" ? hit.text(stats) : hit.text,
        };
      }
    }
  }

  const showStamp = !done && act.stamp && actLocal >= act.stamp.at;
  const unlockedCount = ENDINGS.filter((e) => record.unlocked.includes(e.id)).length;
  const nextEnding = getNextEnding(ending.id);

  return (
    <section
      className="fixed inset-0 z-50 overflow-hidden bg-soot select-none"
      aria-label="Capture animation sequence"
      data-ending={ending.id}
      data-tier={ending.tier}
      data-act={actIdx}
      data-done={done ? "true" : "false"}
      data-video-state={isVideoAct ? "playing" : !done && act.kind === "video" ? "fallback" : "off"}
      onPointerDown={() => {
        if (struggleActive) handleStruggle();
      }}
    >
      {/* Cinema viewport (framed cleanly between letterbox bars during playback) */}
      <div
        className={`absolute inset-x-0 overflow-hidden bg-black ${
          done ? "inset-y-0" : "top-[max(7.5vh,44px)] bottom-[max(7.5vh,46px)]"
        }`}
      >
        {!done && act.kind === "black" ? (
          <div className="h-full w-full bg-black" />
        ) : isVideoAct ? (
          <div className="relative h-full w-full overflow-hidden bg-black">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 scale-125 bg-cover bg-center opacity-45 blur-2xl"
              style={{ backgroundImage: `url(${glovePressUrl})` }}
            />
            <video
              key={`${ending.id}-${sceneKey}-${actIdx}`}
              ref={videoRef}
              className="video-fit pointer-events-none relative z-10"
              muted
              playsInline
              autoPlay
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              controlsList="nodownload noremoteplayback noplaybackrate nofullscreen"
              preload="auto"
              poster={glovePressUrl}
              aria-label="She presses her black leather glove over your mouth as the frame fades to black."
            >
              <source src={gloveWebm} type="video/webm" />
              <source src={gloveMp4} type="video/mp4" />
            </video>
          </div>
        ) : (
          <div
            className={`relative h-full w-full ${
              done && ending.cardShiftRight ? "lg:translate-x-[13%]" : ""
            }`}
          >
            {!done && act.wideShot ? (
              <div
                aria-hidden="true"
                className="shot-wide-bg pointer-events-none absolute inset-0 scale-125 bg-cover bg-center opacity-40 blur-2xl"
                style={{ backgroundImage: `url(${activeSrc})` }}
              />
            ) : null}
            <img
              src={activeSrc}
              alt={ending.title}
              draggable={false}
              className={`relative h-full w-full will-change-transform ${
                !done && act.wideShot ? "shot-wide-fit" : "object-cover"
              }`}
              style={{
                objectPosition: objPos,
                transformOrigin: imgOrigin,
                transform: imgTransform,
                filter: imgFilter,
              }}
            />
            {/* Double-vision ghost layer during glove blackout / dizziness */}
            {doubleVis > 0.04 ? (
              <img
                src={activeSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                className={`pointer-events-none absolute inset-0 h-full w-full mix-blend-screen will-change-transform ${
                  !done && act.wideShot ? "shot-wide-fit" : "object-cover"
                }`}
                style={{
                  objectPosition: objPos,
                  transformOrigin: imgOrigin,
                  transform: `${imgTransform} translateX(${(Math.sin(t * 3.6) * doubleVis * 24).toFixed(1)}px)`,
                  filter: `blur(${(1.5 + doubleVis * 4).toFixed(1)}px) brightness(0.75) saturate(0.6)`,
                  opacity: doubleVis * 0.34,
                }}
              />
            ) : null}
          </div>
        )}

        {/* Animated Trunk Lid Slamming Down */}
        {!done && act.overlay === "trunkClose" ? (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            <div
              className="absolute inset-x-0 top-0 bg-gradient-to-b from-black via-[#060607] to-[#0e0c0d]"
              style={{
                height: `${(closePct * 86).toFixed(2)}%`,
                boxShadow:
                  closePct < 0.99
                    ? "0 6px 28px rgba(0,0,0,0.95), inset 0 -2px 8px rgba(255,48,34,0.35)"
                    : "none",
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-[#0a0606]"
              style={{
                height: `${(closePct * 20).toFixed(2)}%`,
                boxShadow:
                  closePct < 0.99 ? "inset 0 2px 10px rgba(255,42,28,0.45)" : "none",
              }}
            />
            {closePct >= 0.98 ? <div className="absolute inset-0 bg-black" /> : null}
          </div>
        ) : null}

        {/* Sealed Trunk Interior: razor-thin red taillight seam + passing light sliver */}
        {!done && act.overlay === "trunkSealed" ? (
          <div className="pointer-events-none absolute inset-0 z-10 bg-black">
            <div
              className="absolute inset-x-[12%] top-[54%] h-[3px] rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,32,20,0.42) 28%, rgba(255,60,40,0.72) 50%, rgba(255,32,20,0.42) 72%, transparent 100%)",
                boxShadow: "0 0 24px 4px rgba(220,24,16,0.35)",
                transform: `translateY(${(Math.sin(t * 11) * 2 + jy * 0.4).toFixed(1)}px)`,
                opacity: 0.55 + 0.25 * Math.sin(t * 4.5),
              }}
            />
            <div
              className="absolute top-[53.8%] h-[4px] w-28 rounded-full bg-amber/70 blur-[2px]"
              style={{
                left: `${(((t * 0.65) % 1.4) - 0.2) * 100}%`,
                opacity: 0.45,
              }}
            />
          </div>
        ) : null}

        {/* Animated Twin Black Van Doors Swinging Shut */}
        {!done && act.overlay === "vanDoorsClose" ? (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-black via-[#08090b] to-[#121417]"
              style={{
                width: `${(closePct * 51).toFixed(2)}%`,
                boxShadow:
                  closePct < 0.99
                    ? "8px 0 32px rgba(0,0,0,0.95), inset -2px 0 6px rgba(255,55,40,0.32)"
                    : "none",
              }}
            />
            <div
              className="absolute inset-y-0 right-0 bg-gradient-to-l from-black via-[#08090b] to-[#121417]"
              style={{
                width: `${(closePct * 51).toFixed(2)}%`,
                boxShadow:
                  closePct < 0.99
                    ? "-8px 0 32px rgba(0,0,0,0.95), inset 2px 0 6px rgba(255,55,40,0.32)"
                    : "none",
              }}
            />
            {closePct >= 0.98 ? <div className="absolute inset-0 bg-black" /> : null}
          </div>
        ) : null}

      </div>

      {/* Ambient colored strobe wash */}
      {strobeOpacity > 0.005 ? (
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{ background: strobeBg, opacity: strobeOpacity }}
        />
      ) : null}

      {/* Breathing claustrophobic / tunnel-vision vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) ${clearRadius}%, rgba(4,5,5,${Math.min(
            0.94,
            0.6 + tunnel * 0.34
          ).toFixed(2)}) ${Math.max(clearRadius + 16, Math.round(72 - tunnel * 36))}%, rgba(0,0,0,${outerAlpha.toFixed(
            3
          )}) 100%)`,
        }}
      />

      {/* Crimson peripheral snap flash on harsh rope/glove/door slams */}
      {snapFlash > 0.01 ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: "inset 0 0 11rem 3rem rgba(205,24,14,0.78)",
            opacity: snapFlash,
          }}
        />
      ) : null}

      {/* 60fps atmospheric canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Silky, softly feathered elliptical eyelid overlay (above strobe & snapFlash, below HUD) */}
      {lidClose > 0.005 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[max(7.5vh,44px)] bottom-[max(7.5vh,46px)] z-[12]"
          style={{
            background:
              lidClose >= 0.98
                ? "#000"
                : `radial-gradient(ellipse ${Math.max(18, Math.round(78 - lidClose * 42))}% ${Math.max(
                    1,
                    Math.round((1 - lidClose) * 68)
                  )}% at 50% 42%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.08) 42%, rgba(0,0,0,0.78) 76%, #000 100%)`,
          }}
        />
      ) : null}

      {/* 35mm film grain */}
      <div className="grain pointer-events-none absolute inset-0 opacity-42" />

      {/* Opening tackle slam flash */}
      {slamFlash > 0.01 ? (
        <div
          className="pointer-events-none absolute inset-0 bg-[#ffe4dc]"
          style={{ opacity: slamFlash * 0.88 }}
        />
      ) : null}

      {/* Blink cut wipe */}
      <div
        className="pointer-events-none absolute inset-0 bg-soot transition-opacity duration-100"
        style={{ opacity: inBlink ? 0.96 : 0 }}
      />

      {/* Time-card during pitch-black abduction jumps */}
      {!done && act.kind === "black" && act.timeCard ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
          <p className="anim-fade-up font-mono text-[10px] tracking-[0.34em] text-ember/90 uppercase">
            {act.timeCard.top}
          </p>
          <p className="anim-fade-up mt-2 font-display text-4xl tracking-[0.12em] text-bone/92 sm:text-6xl">
            {act.timeCard.main}
          </p>
        </div>
      ) : null}

      {/* Bold closing stamp */}
      {showStamp && act.stamp ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6">
          <div
            className="anim-stamp border-2 bg-soot/75 px-7 py-3 backdrop-blur-[2px]"
            style={{ borderColor: `${tier.accent}cc` }}
          >
            <p
              className="font-display text-4xl tracking-[0.15em] sm:text-6xl"
              style={{ color: tier.accent }}
            >
              {act.stamp.text}
            </p>
          </div>
        </div>
      ) : null}

      {/* Top & bottom cinematic letterbox bars during playback */}
      {!done ? (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[7.5vh] min-h-[44px] items-center justify-between gap-3 bg-black/95 px-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-2.5 font-mono text-[9px] tracking-[0.2em] text-bone/85 uppercase sm:text-[10px]">
              <span
                className="anim-ember h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: tier.accent }}
              />
              <span className="truncate">{act.status}</span>
              {knotLabel && (act.struggle || actIdx <= 3) ? (
                <span className="hidden shrink-0 text-ember/90 lg:inline">
                  <span className="mx-1.5 text-ash/35">/</span>
                  {knotLabel}
                </span>
              ) : null}
            </div>

            {/* Segmented act progress strip */}
            <div className="hidden items-center gap-1 md:flex" aria-hidden="true">
              {ending.acts.map((a, idx) => {
                const fill = clamp(((t - starts[idx]) / Math.max(0.01, a.duration)) * 100, 0, 100);
                return (
                  <div key={idx} className="h-[2px] w-6 overflow-hidden bg-bone/15 lg:w-7">
                    <div
                      className="h-full"
                      style={{ width: `${fill}%`, backgroundColor: tier.accent }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-3 font-mono text-[9px] tracking-[0.18em] uppercase sm:text-[9.5px]">
              <span className="hidden items-center gap-2 xl:inline-flex">
                <StrictnessPips level={ending.tier} size="xs" />
                <span className="text-[8.5px] text-ash/70">Tier {tier.roman}</span>
              </span>
              <span className="flex items-center gap-1.5 tabular-nums text-ember">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full bg-ember transition-transform duration-75"
                  style={{
                    transform: `scale(${bpm > 0 ? 1 + heartBeatPulse * 0.9 : 0.6})`,
                    opacity: bpm > 0 ? 1 : 0.35,
                  }}
                />
                {bpm > 0 ? `${bpm} BPM` : "— — BPM"}
              </span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!audio) return;
                  const next = !audio.isMuted();
                  audio.setMuted(next);
                  setMuted(next);
                  try {
                    localStorage.setItem("b5_muted", next ? "1" : "0");
                  } catch {
                    /* private mode */
                  }
                }}
                className="pointer-events-auto border border-bone/20 px-2 py-1 text-[8.5px] tracking-[0.18em] text-bone/70 transition-colors hover:border-bone/50 hover:text-bone"
              >
                {muted ? "Muted" : "Sound"}
              </button>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[7.5vh] min-h-[46px] items-center justify-between bg-black/95 px-4 sm:px-7">
            <span className="font-mono text-[8.5px] tracking-[0.2em] text-ash/60 uppercase tabular-nums">
              #{ending.code} {ending.title}
              <span className="mx-2 text-ash/30">&middot;</span>
              Act {String(actIdx + 1).padStart(2, "0")} / {String(ending.acts.length).padStart(2, "0")}
              {st?.kind === "squirm" ? (
                <span className="ml-2 hidden text-ash/45 sm:inline">
                  &middot; {touchDevice ? "Tap to fight" : "Press Space to fight"}
                </span>
              ) : null}
            </span>
          </div>

          {/* Narrow-viewport hairline progress bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[max(7.5vh,46px)] z-20 h-[2px] bg-bone/10 md:hidden">
            <div
              className="h-full"
              style={{
                width: `${Math.min(100, (t / totalDuration) * 100)}%`,
                backgroundColor: tier.accent,
              }}
            />
          </div>
        </>
      ) : null}

      {/* Soft bottom cinema scrim so subtitles always read crisply */}
      {!done ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(7.5vh,46px)] z-10 h-36 bg-gradient-to-t from-black/86 via-black/42 to-transparent" />
      ) : null}

      {/* Interactive IMPOSSIBLE STRUGGLE HUD (standard + dual-meter Glove Blackout!) */}
      {showStruggleHud && st ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[max(21vh,148px)] z-20 flex flex-col items-center px-4"
          style={isGloveStruggle ? { opacity: clamp(0.35 + airPct / 55, 0.35, 1) } : undefined}
        >
          <div
            key={mashPop > 0 ? `pop-${mashPop % 2}` : "idle"}
            className={`anim-struggle flex w-full max-w-[20.5rem] flex-col border bg-soot/84 px-4 py-3 backdrop-blur-sm sm:max-w-[23rem] sm:px-5 ${
              punishedText ? "border-[#ff4a32]" : "border-ember/70"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[9.5px] font-medium tracking-[0.2em] text-bone uppercase sm:text-[10.5px]">
                {(touchDevice ? st.touchPrompt : st.prompt) ?? defaultPrompt(st.kind, touchDevice)}
              </p>
              {struggleCount > 0 ? (
                <span className="shrink-0 font-mono text-[9px] text-amber tabular-nums">
                  ×{isGloveStruggle ? gloveMashes : struggleCount}
                </span>
              ) : null}
            </div>

            {/* Primary impossible BREAK FREE bar */}
            <div className="relative mt-2 h-2 w-full overflow-hidden bg-bone/14">
              {/* Locked-out zone illustrating her unstoppable grip during glove blackout */}
              {isGloveStruggle ? (
                <div
                  className="absolute inset-y-0 right-0 border-l border-ember/80"
                  style={{
                    width: `${100 - gloveCeiling}%`,
                    background:
                      "repeating-linear-gradient(-45deg, rgba(217,72,44,0.22) 0px, rgba(217,72,44,0.22) 4px, rgba(0,0,0,0.45) 4px, rgba(0,0,0,0.45) 8px)",
                  }}
                />
              ) : null}
              <div
                className={`relative h-full transition-[width] duration-75 ${
                  punishedText ? "bg-ember" : "bg-gradient-to-r from-amber to-ember"
                }`}
                style={{ width: `${Math.min(100, breakPct)}%` }}
              />
            </div>

            <div className="mt-1 flex items-center justify-between font-mono text-[8.5px] font-medium tracking-[0.18em] uppercase">
              <span className={punishedText ? "text-[#ff7b61]" : "text-amber/90"}>
                {punishedText ??
                  (isGloveStruggle
                    ? `BREAK FREE · ${Math.round(breakPct)}%`
                    : `RESISTANCE · ${Math.round(breakPct)}%`)}
              </span>
              {isGloveStruggle ? (
                <span className="text-ember/85">HER GRIP {100 - gloveCeiling}%</span>
              ) : null}
            </div>

            {/* Secondary draining CONSCIOUSNESS / AIR bar for the Glove Blackout! */}
            {isGloveStruggle ? (
              <div className="mt-2.5 border-t border-bone/12 pt-2">
                <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.22em] uppercase">
                  <span className="text-bone/70">Air &middot; Consciousness</span>
                  <span
                    className={`tabular-nums ${
                      airPct < 30 ? "anim-ember text-[#ff5a42]" : "text-bone/85"
                    }`}
                  >
                    {airPct <= 1 ? "0% · OUT" : `${Math.round(airPct)}%`}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden bg-bone/12">
                  <div
                    className="h-full transition-[width] duration-100"
                    style={{
                      width: `${clamp(airPct, 0, 100)}%`,
                      background:
                        airPct > 55
                          ? "linear-gradient(90deg, #e0a45c, #e9e3d6)"
                          : airPct > 25
                            ? "linear-gradient(90deg, #d9482c, #e0a45c)"
                            : "#ff2e1f",
                    }}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Dialogue subtitles */}
      {activeCaption ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(9.8vh,60px)] z-20 flex flex-col items-center px-6">
          <span
            className={`mb-1 font-mono text-[8.5px] font-medium tracking-[0.28em] uppercase ${
              activeCaption.speaker === "her" ? "text-[#ff6a4f]" : "text-bone/75"
            }`}
            style={{ textShadow: "0 2px 10px rgba(0,0,0,0.98)" }}
          >
            {activeCaption.speaker === "her"
              ? activeCaption.tone === "whisper"
                ? "Her · whispering"
                : "Her"
              : activeCaption.label ?? "You · gasping"}
          </span>
          <p
            key={`${activeCaption.speaker}-${activeCaption.text}`}
            className={`anim-msg max-w-2xl text-center font-serif italic leading-snug tracking-wide ${
              activeCaption.tone === "cruel"
                ? "text-[1.35rem] text-bone sm:text-[1.88rem]"
                : activeCaption.tone === "whisper"
                  ? "text-[1.3rem] text-bone/92 sm:text-[1.75rem]"
                  : activeCaption.speaker === "you"
                    ? "text-[1.15rem] text-bone/78 sm:text-[1.5rem]"
                    : "text-[1.3rem] text-bone/92 sm:text-[1.75rem]"
            }`}
            style={{ textShadow: "0 4px 28px rgba(0,0,0,0.98), 0 0 12px rgba(0,0,0,0.95)" }}
          >
            {activeCaption.speaker === "you" ? `“${activeCaption.text}”` : activeCaption.text}
          </p>
        </div>
      ) : null}

      {/* Skip button */}
      {!done && t > 1.2 ? (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            skipScene();
          }}
          className="absolute bottom-2.5 right-4 z-30 border border-bone/25 bg-soot/80 px-3.5 py-1.5 font-mono text-[9.5px] tracking-[0.2em] text-bone/80 uppercase backdrop-blur-sm transition-colors hover:border-bone/60 hover:text-bone sm:bottom-3 sm:right-6"
        >
          Skip →
        </button>
      ) : null}

      {/* Final Ending Card */}
      {done ? (
        <div className="scroll-slim absolute inset-0 z-20 flex flex-col justify-end overflow-y-auto bg-[linear-gradient(92deg,rgba(6,7,7,0.98)_0%,rgba(6,7,7,0.88)_38%,rgba(6,7,7,0.28)_72%,rgba(6,7,7,0.08)_100%)] lg:justify-center">
          <div className="mx-auto w-full max-w-[1440px] px-6 py-9 sm:px-10 lg:px-16">
            <div className="max-w-2xl">
              {/* Ending number + unlock/preview badge */}
              <div className="anim-fade-up flex flex-wrap items-center gap-2.5">
                <span className="border border-bone/25 bg-soot/70 px-2.5 py-1 font-mono text-[9px] tracking-[0.24em] text-bone/90 uppercase tabular-nums">
                  Ending {ending.code} / {String(ENDINGS.length).padStart(2, "0")} &middot; {ending.title}
                </span>
                {isPreview ? (
                  <span className="border border-amber/50 bg-amber/12 px-2.5 py-1 font-mono text-[8.5px] tracking-[0.22em] text-amber uppercase">
                    Archive preview
                  </span>
                ) : isNewUnlock ? (
                  <span className="border border-ember/65 bg-ember/20 px-2.5 py-1 font-mono text-[8.5px] font-medium tracking-[0.22em] text-[#ff8b75] uppercase">
                    New ending unlocked
                  </span>
                ) : null}
              </div>

              {/* Strictness meter row */}
              <div className="anim-fade-up mt-3.5 flex flex-wrap items-center gap-3">
                <StrictnessPips level={ending.tier} size="md" showLabel />
                <span className="font-mono text-[9px] tracking-[0.22em] text-ash/70 uppercase tabular-nums">
                  &middot; {ending.strictnessPct}% strictness
                </span>
              </div>

              <h2 className="anim-fade-up mt-3 font-display text-[clamp(3.6rem,9vw,7.2rem)] leading-[0.84] tracking-[0.01em] text-bone">
                {ending.headlineTop}
                <span className="block" style={{ color: tier.accent }}>
                  {ending.headlineAccent}
                </span>
              </h2>

              <p
                className="anim-fade-up mt-4 max-w-xl font-serif text-[1.35rem] italic leading-snug text-bone/90 sm:text-[1.65rem]"
                style={{ animationDelay: "80ms" }}
              >
                {(() => {
                  const v = ending.verdict(stats, struggleCount, gloveMashes);
                  return v.charAt(0).toUpperCase() + v.slice(1);
                })()}
              </p>

              <p
                className="anim-fade-up mt-2.5 max-w-lg text-[12.5px] leading-relaxed text-bone/62 sm:text-sm"
                style={{ animationDelay: "130ms" }}
              >
                {ending.cardSubline}
              </p>

              <dl
                className="anim-fade-up mt-6 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-y border-bone/15 py-4 sm:grid-cols-4"
                style={{ animationDelay: "170ms" }}
              >
                <Stat label="Distance" value={`${stats.distanceRun}m`} />
                <Stat label="Survived" value={formatTime(stats.elapsed)} />
                <Stat label="Struggles" value={String(struggleCount)} />
                <Stat label="Endings" value={`${unlockedCount}/${ENDINGS.length}`} accent />
              </dl>

              <div
                className="anim-fade-up mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center"
                style={{ animationDelay: "230ms" }}
              >
                <button
                  type="button"
                  onClick={onRetry}
                  className="group inline-flex items-center justify-between gap-5 bg-bone px-5 py-3.5 font-mono text-[10px] font-medium tracking-[0.2em] text-soot uppercase transition-colors hover:bg-white"
                >
                  <span>Run again</span>
                  <ArrowIcon />
                </button>
                <button
                  type="button"
                  onClick={replayScene}
                  className="inline-flex items-center justify-center border border-ember/55 bg-ember/15 px-4 py-3.5 font-mono text-[10px] font-medium tracking-[0.18em] text-bone uppercase transition-colors hover:bg-ember/25"
                >
                  Replay
                </button>
                <button
                  type="button"
                  onClick={onOpenArchive}
                  className="inline-flex items-center justify-center border border-bone/28 bg-soot/60 px-4 py-3.5 font-mono text-[10px] tracking-[0.18em] text-bone/90 uppercase transition-colors hover:border-bone/60 hover:text-bone"
                >
                  Endings ({unlockedCount}/{ENDINGS.length})
                </button>
                {isPreview ? (
                  <button
                    type="button"
                    onClick={() => onWatchEnding(nextEnding)}
                    className="inline-flex items-center justify-center border border-amber/45 bg-amber/10 px-4 py-3.5 font-mono text-[10px] tracking-[0.18em] text-amber uppercase transition-colors hover:bg-amber/20"
                  >
                    Next #{nextEnding.code} →
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onTitle}
                  className="inline-flex items-center justify-center border border-bone/18 px-4 py-3.5 font-mono text-[10px] tracking-[0.18em] text-bone/75 uppercase transition-colors hover:border-bone/50 hover:text-bone"
                >
                  Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
