import { useCallback, useEffect, useRef, useState } from "react";
import { ChaseEngine, type ChaseHud, type ChaseStats } from "./game/chaseEngine";
import { ENDINGS, getEndingById, selectEndingForRun, type EndingDef } from "./game/endings";
import { CaptureSequence, type RunRecord } from "./ui/CaptureSequence";
import { EndingsArchive } from "./ui/EndingsArchive";
import { PrologueScene } from "./ui/PrologueScene";
import { Hud, PauseOverlay } from "./ui/Hud";
import { TitleScreen } from "./ui/Screens";

type UiPhase = "title" | "prologue" | "playing" | "capture";

const RECORD_KEY = "b5_chase_record";
const VALID_ENDING_IDS = new Set(ENDINGS.map((e) => e.id));

function loadRecord(): RunRecord {
  try {
    const raw = localStorage.getItem(RECORD_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<RunRecord>;
      const unlocked = Array.isArray(p.unlocked)
        ? Array.from(new Set(p.unlocked.filter((id): id is string => typeof id === "string" && VALID_ENDING_IDS.has(id))))
        : [];
      return {
        best: Number.isFinite(Number(p.best)) ? Math.max(0, Number(p.best)) : 0,
        bestDistance: Number.isFinite(Number(p.bestDistance)) ? Math.max(0, Math.floor(Number(p.bestDistance))) : 0,
        caught: Number.isFinite(Number(p.caught)) ? Math.max(0, Math.floor(Number(p.caught))) : 0,
        unlocked,
        lastEndingId: typeof p.lastEndingId === "string" && VALID_ENDING_IDS.has(p.lastEndingId) ? p.lastEndingId : null,
      };
    }
  } catch {
    /* private mode */
  }
  return { best: 0, bestDistance: 0, caught: 0, unlocked: [], lastEndingId: null };
}

function saveRecord(record: RunRecord): void {
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify(record));
  } catch {
    /* ignore */
  }
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ChaseEngine | null>(null);

  const [engine, setEngine] = useState<ChaseEngine | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [phase, setPhase] = useState<UiPhase>("title");
  const [hud, setHud] = useState<ChaseHud | null>(null);
  const [stats, setStats] = useState<ChaseStats | null>(null);
  const [activeEnding, setActiveEnding] = useState<EndingDef | null>(null);
  const [isNewUnlock, setIsNewUnlock] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveMode, setArchiveMode] = useState<"all" | "evil">("all");
  const [record, setRecord] = useState<RunRecord>(() => loadRecord());
  const recordRef = useRef<RunRecord>(record);

  useEffect(() => {
    recordRef.current = record;
  }, [record]);

  const openArchive = useCallback((mode: "all" | "evil" = "all") => {
    setArchiveMode(mode);
    setArchiveOpen(true);
  }, []);

  const watchEnding = useCallback((ending: EndingDef) => {
    engineRef.current?.abandon();
    engineRef.current?.audio.unlock();
    setArchiveOpen(false);
    setActiveEnding(ending);
    setStats(ending.previewStats);
    setIsNewUnlock(false);
    setIsPreview(true);
    setPhase("capture");
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let created: ChaseEngine | null = null;
    try {
      created = new ChaseEngine(
        canvas,
        (snap) => setHud(snap),
        (caughtStats) => {
          const prev = recordRef.current;
          const chosen = selectEndingForRun(caughtStats, prev.unlocked, prev.lastEndingId);
          const newlyUnlocked = !prev.unlocked.includes(chosen.id);
          const next: RunRecord = {
            best: Math.max(prev.best, Math.floor(caughtStats.elapsed)),
            bestDistance: Math.max(prev.bestDistance, Math.floor(caughtStats.distanceRun)),
            caught: prev.caught + 1,
            unlocked: newlyUnlocked ? [...prev.unlocked, chosen.id] : prev.unlocked,
            lastEndingId: chosen.id,
          };
          recordRef.current = next;
          saveRecord(next);
          setRecord(next);
          setActiveEnding(chosen);
          setIsNewUnlock(newlyUnlocked);
          setIsPreview(false);
          setStats(caughtStats);
          setArchiveOpen(false);
          setPhase("capture");
        }
      );
      engineRef.current = created;
      if (import.meta.env.DEV) {
        const w = window as unknown as Record<string, unknown>;
        w.__B5 = created;
        w.__B5_WATCH = (id: string) => watchEnding(getEndingById(id));
      }
      setEngine(created);
      setReady(true);
    } catch (err) {
      console.error("Failed to initialize WebGL chase engine", err);
      setLoadError(true);
    }

    return () => {
      created?.dispose();
      if (engineRef.current === created) engineRef.current = null;
      if (import.meta.env.DEV) {
        const w = window as unknown as Record<string, unknown>;
        delete w.__B5;
        delete w.__B5_WATCH;
      }
    };
  }, [watchEnding]);

  const startPrologue = useCallback(() => {
    engineRef.current?.audio.unlock();
    setArchiveOpen(false);
    setStats(null);
    setActiveEnding(null);
    setIsNewUnlock(false);
    setIsPreview(false);
    setPhase("prologue");
  }, []);

  const beginRun = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    setArchiveOpen(false);
    setStats(null);
    setActiveEnding(null);
    setIsNewUnlock(false);
    setIsPreview(false);
    setPhase("playing");
    eng.startRun();
  }, []);

  const toTitle = useCallback(() => {
    engineRef.current?.abandon();
    setArchiveOpen(false);
    setStats(null);
    setActiveEnding(null);
    setIsPreview(false);
    setHud(null);
    setPhase("title");
  }, []);

  return (
    <main
      className="fixed inset-0 select-none overflow-hidden bg-soot font-mono text-bone"
      aria-label="She Never Loses — endless survival horror chase"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full touch-none bg-soot"
        aria-label="3D view looking down the tunnel at the woman chasing you"
      />

      {phase === "playing" && hud ? <Hud hud={hud} engine={engine} /> : null}

      {phase === "playing" && hud && hud.paused ? (
        <PauseOverlay
          muted={hud.muted}
          onResume={() => engineRef.current?.setPaused(false)}
          onQuit={toTitle}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      ) : null}

      {phase === "title" ? (
        <TitleScreen
          ready={ready}
          record={record}
          onStart={startPrologue}
          onOpenArchive={openArchive}
        />
      ) : null}

      {phase === "prologue" ? (
        <PrologueScene audio={engine?.audio ?? null} onDone={beginRun} />
      ) : null}

      {phase === "capture" && stats && activeEnding ? (
        <CaptureSequence
          key={`${activeEnding.id}-${isPreview ? "prev" : record.caught}`}
          audio={engine?.audio ?? null}
          ending={activeEnding}
          stats={stats}
          record={record}
          isNewUnlock={isNewUnlock}
          isPreview={isPreview}
          onRetry={startPrologue}
          onTitle={toTitle}
          onOpenArchive={() => openArchive("all")}
          onWatchEnding={watchEnding}
        />
      ) : null}

      {archiveOpen ? (
        <EndingsArchive
          key={archiveMode}
          initialCollection={archiveMode}
          unlockedIds={record.unlocked}
          activeEndingId={phase === "capture" ? activeEnding?.id ?? null : null}
          bestDistance={record.bestDistance}
          onSelect={watchEnding}
          onClose={() => setArchiveOpen(false)}
        />
      ) : null}

      {loadError ? (
        <div className="absolute inset-0 z-[60] grid place-items-center bg-soot p-6 text-center">
          <div className="max-w-sm">
            <p className="font-mono text-[10px] tracking-[0.3em] text-ember uppercase">
              WebGL unavailable
            </p>
            <p className="mt-3 font-serif text-2xl text-bone">The tunnel could not render.</p>
            <p className="mt-2 text-sm leading-relaxed text-bone/60">
              Enable hardware acceleration or try a modern browser with WebGL support.
            </p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
