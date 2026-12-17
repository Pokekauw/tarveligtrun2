import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import * as THREE from "three";
import wallUrl from "../assets/wall.jpg";
import wallNormalUrl from "../assets/wall_normal.webp";
import floorUrl from "../assets/floor.jpg";
import floorNormalUrl from "../assets/floor_normal.webp";
import floorRoughUrl from "../assets/floor_rough.webp";
import ceilingUrl from "../assets/ceiling.jpg";
import womanUrl from "../assets/w_walk_b.webp";
import povUrl from "../assets/prolog_pov.webp";
import type { GameAudio } from "../game/audio";

type ProloguePhase = "polish" | "look" | "run";

const HALF_PI = Math.PI / 2;
const RUN_TARGET = -HALF_PI; // kigger mod +X, ned ad tunnelen
const TURN_DONE = RUN_TARGET * 0.86; // ca. 77° mod højre → løbet går i gang
const RUN_DURATION = 3.35;
const KNEEL_EYE = 0.9;
const WALL_H = 3.5;
const CORRIDOR_HALF_W = 2.7;
const WOMAN_Z = -1.9;
const LAUGH_THRESHOLDS = [6, 34, 62, 88] as const;

const POLISH_LINES = [
  "“HAHAHA— look at him go! Right down on his knees where he belongs.”",
  "“Careful with my boots, sweetheart. Those studs cost more than you do. HAHAHA!”",
  "“You missed a spot. Do it again — I could watch this all night.”",
  "“Almost clean… oh, but I think I'll make you start on the other boot. HAHAHA!”",
];

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

export function PrologueScene({ audio, onDone }: { audio: GameAudio | null; onDone: () => void }) {
  const [phase, setPhaseState] = useState<ProloguePhase>("polish");
  const [progress, setProgress] = useState(0);
  const [turnDeg, setTurnDeg] = useState(0);
  const [runT, setRunT] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<ProloguePhase>("polish");
  const audioRef = useRef<GameAudio | null>(audio);
  const onDoneRef = useRef(onDone);
  const endedRef = useRef(false);
  // Sim-input, som både React-handlere og render-loopet læser/skriver
  const pressRef = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());
  const dragRef = useRef<{ x: number } | null>(null);
  const dragDeltaRef = useRef(0);

  useEffect(() => {
    audioRef.current = audio;
    audio?.unlock();
  }, [audio]);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const changePhase = useCallback((p: ProloguePhase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  // ------------------------------------------------------------------ 3D scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050808);
    scene.fog = new THREE.FogExp2(0x070b0b, 0.043);

    const camera = new THREE.PerspectiveCamera(64, 1, 0.05, 95);
    camera.rotation.order = "YXZ";

    const textures: THREE.Texture[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const loader = new THREE.TextureLoader();
    const tile = (url: string, rx: number, ry: number, srgb: boolean) => {
      const t = loader.load(url);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      textures.push(t);
      return t;
    };

    const wallMap = tile(wallUrl, 30, 1, true);
    const wallNorm = tile(wallNormalUrl, 30, 1, false);
    const floorMap = tile(floorUrl, 30, 2, true);
    const floorNorm = tile(floorNormalUrl, 30, 2, false);
    const floorRough = tile(floorRoughUrl, 30, 2, false);
    const ceilMap = tile(ceilingUrl, 28, 2, true);

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallMap,
      normalMap: wallNorm,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.86,
      metalness: 0.06,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorMap,
      normalMap: floorNorm,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: floorRough,
      roughness: 0.9,
      metalness: 0.4,
    });
    const ceilMat = new THREE.MeshStandardMaterial({ map: ceilMap, roughness: 0.95, metalness: 0.05 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x222625, roughness: 0.56, metalness: 0.72 });
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x3c2b21, roughness: 0.62, metalness: 0.62 });
    materials.push(wallMat, floorMat, ceilMat, steelMat, pipeMat);

    // Tunnel løber langs X: x = -12 … 84, z = ±2.7, y = 0 … 3.5
    const X0 = -12;
    const X1 = 84;
    const LEN = X1 - X0;
    const CX = (X0 + X1) / 2;

    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
      geometries.push(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      scene.add(m);
      return m;
    };

    const floorGeo = new THREE.PlaneGeometry(LEN, CORRIDOR_HALF_W * 2 + 0.2);
    add(floorGeo, floorMat, CX, 0, 0, -HALF_PI);
    const ceilGeo = new THREE.PlaneGeometry(LEN, CORRIDOR_HALF_W * 2 + 0.2);
    add(ceilGeo, ceilMat, CX, WALL_H, 0, HALF_PI);
    const wallGeo = new THREE.PlaneGeometry(LEN, WALL_H);
    add(wallGeo, wallMat, CX, WALL_H / 2, -CORRIDOR_HALF_W);
    add(new THREE.PlaneGeometry(LEN, WALL_H), wallMat, CX, WALL_H / 2, CORRIDOR_HALF_W, 0, Math.PI);
    add(new THREE.PlaneGeometry(CORRIDOR_HALF_W * 2, WALL_H), wallMat, X0, WALL_H / 2, 0, 0, HALF_PI);
    add(new THREE.PlaneGeometry(CORRIDOR_HALF_W * 2, WALL_H), wallMat, X1, WALL_H / 2, 0, 0, -HALF_PI);

    // Ribber, bjælker og rør
    const ribGeoV = new THREE.BoxGeometry(0.26, WALL_H, 0.32);
    const ribGeoH = new THREE.BoxGeometry(0.3, 0.26, CORRIDOR_HALF_W * 2);
    for (let x = X0 + 2; x <= X1; x += 6) {
      add(ribGeoV, steelMat, x, WALL_H / 2, -CORRIDOR_HALF_W + 0.12);
      add(new THREE.BoxGeometry(0.26, WALL_H, 0.32), steelMat, x, WALL_H / 2, CORRIDOR_HALF_W - 0.12);
      add(ribGeoH, steelMat, x, WALL_H - 0.14, 0);
    }
    const pipeGeo = new THREE.CylinderGeometry(0.07, 0.07, LEN, 8);
    add(pipeGeo, pipeMat, CX, WALL_H - 0.32, -1.95, 0, 0, HALF_PI);
    add(new THREE.CylinderGeometry(0.05, 0.05, LEN, 6), steelMat, CX, WALL_H - 0.2, -1.68, 0, 0, HALF_PI);
    add(new THREE.CylinderGeometry(0.07, 0.07, LEN, 8), pipeMat, CX, 0.34, CORRIDOR_HALF_W - 0.2, 0, 0, HALF_PI);

    // Lysstofrør i loftet
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0xcaf0f5 });
    materials.push(tubeMat);
    const tubeGeo = new THREE.BoxGeometry(1.7, 0.05, 0.12);
    for (let x = -6; x <= 72; x += 8) {
      add(tubeGeo, tubeMat, x, WALL_H - 0.08, 0);
    }
    // Rød alarmlampe på væggen
    const redLampMat = new THREE.MeshBasicMaterial({ color: 0xff3926 });
    materials.push(redLampMat);
    add(new THREE.SphereGeometry(0.085, 10, 8), redLampMat, 37.6, 2.5, -CORRIDOR_HALF_W + 0.14);

    // Belysning
    const hemi = new THREE.HemisphereLight(0x809ba0, 0x1b1312, 0.52);
    scene.add(hemi);
    const warm = new THREE.PointLight(0xffd3a0, 22, 12, 2);
    warm.position.set(0.7, 2.85, -0.45);
    scene.add(warm);
    const tealA = new THREE.PointLight(0x9adde2, 10, 17, 2);
    tealA.position.set(8.5, 3.2, 0);
    scene.add(tealA);
    const tealB = new THREE.PointLight(0x8fd2da, 9, 19, 2);
    tealB.position.set(24, 3.2, 0);
    scene.add(tealB);
    const redFar = new THREE.PointLight(0xff3a26, 9, 13, 2);
    redFar.position.set(37.6, 2.5, -2.3);
    scene.add(redFar);

    // Kvinden: keyed helkrops-sprite, der står foran os
    const womanTex = loader.load(womanUrl);
    womanTex.colorSpace = THREE.SRGBColorSpace;
    womanTex.wrapS = THREE.ClampToEdgeWrapping;
    womanTex.wrapT = THREE.ClampToEdgeWrapping;
    textures.push(womanTex);
    const womanMat = new THREE.MeshBasicMaterial({
      map: womanTex,
      transparent: true,
      alphaTest: 0.04,
      depthWrite: true,
      color: 0xdedad3,
    });
    materials.push(womanMat);
    const womanGeo = new THREE.PlaneGeometry(1.4, 2.0);
    geometries.push(womanGeo);
    const woman = new THREE.Mesh(womanGeo, womanMat);
    woman.position.set(0.05, 0.004, WOMAN_Z);
    scene.add(woman);

    // Sim-tilstand
    const resize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.fov = aspect < 0.85 ? 78 : 64;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let t = 0;
    let polish = 0;
    let yaw = 0;
    let camX = 0;
    let bobPhase = 0;
    let runStart = -1;
    let ended = false;
    let lastTurnAt = 0;
    let prevStepSin = 0;
    let stepIndex = 0;
    let breathAcc = 0;
    let breathIn = false;
    let heartAcc = 0;
    let lastShownPolish = -1;
    let lastShownTurn = -1;
    let lastShownRun = -1;
    const laughFired = new Set<number>();

    const finish = () => {
      if (ended) return;
      ended = true;
      endedRef.current = true;
      onDoneRef.current();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      t += dt;
      const ph = phaseRef.current;
      const a = audioRef.current;

      if (ph === "polish") {
        if (pressRef.current) {
          pressRef.current = false;
          polish = Math.min(100, polish + 13.5);
          a?.playPolishStud();
          if (Math.random() < 0.6) a?.playMaleStruggleGrunt();
        }
        // Selv om man holder op, går pudsningen langsomt videre — man slipper ikke.
        polish = Math.min(100, polish + dt * 7.5);
        for (const thr of LAUGH_THRESHOLDS) {
          if (polish >= thr && !laughFired.has(thr)) {
            laughFired.add(thr);
            a?.playCruelLaugh();
          }
        }
        const shown = Math.round(polish);
        if (shown !== lastShownPolish) {
          lastShownPolish = shown;
          setProgress(shown);
        }
        if (polish >= 100) {
          changePhase("look");
          lastTurnAt = t;
          a?.playCruelLaugh();
          a?.playKnotReveal();
        }
      } else if (ph === "look") {
        let turning = false;
        const k = keysRef.current;
        if (k.has("KeyD") || k.has("ArrowRight")) {
          yaw -= 2.35 * dt;
          turning = true;
        }
        if (k.has("KeyA") || k.has("ArrowLeft")) {
          yaw += 1.25 * dt;
          turning = true;
        }
        const dd = dragDeltaRef.current;
        dragDeltaRef.current = 0;
        if (Math.abs(dd) > 0.01) {
          yaw -= dd * 0.0034;
          turning = true;
        }
        if (turning) lastTurnAt = t;
        // Holder man ikke ved, drejer hovedet langsomt af sig selv mod tunnelen.
        if (!turning && t - lastTurnAt > 1.4) yaw -= 1.55 * dt;
        yaw = clamp(yaw, RUN_TARGET - 0.015, 0.22);
        const deg = Math.round(clamp(-yaw / HALF_PI, 0, 1) * 90);
        if (deg !== lastShownTurn) {
          lastShownTurn = deg;
          setTurnDeg(deg);
        }
        if (yaw <= TURN_DONE) {
          changePhase("run");
          runStart = now;
          prevStepSin = 0;
          a?.playCruelLaugh();
          a?.playMaleStruggleGrunt();
          a?.playHeelStep(1.05, 0.32, true);
        }
      } else if (ph === "run" && runStart > 0) {
        const rt = (now - runStart) / 1000;
        yaw = lerp(yaw, RUN_TARGET, Math.min(1, dt * 7));
        const targetSpeed = lerp(2.4, 6.6, smooth(rt / 0.9));
        camX += targetSpeed * dt;
        bobPhase += dt * (8.0 + targetSpeed * 0.6);
        const sn = Math.sin(bobPhase);
        if (prevStepSin > 0 && sn <= 0) {
          a?.playPlayerRunStep(clamp(0.6 - rt * 0.06, 0.28, 0.6));
          stepIndex += 1;
          if (stepIndex % 2 === 0) a?.playHeelStep(5.5 + rt * 2.2, 0.28, true);
        }
        if (prevStepSin < 0 && sn >= 0) a?.playPlayerRunStep(clamp(0.5 - rt * 0.05, 0.22, 0.5));
        prevStepSin = sn;
        breathAcc += dt;
        if (breathAcc > 0.52) {
          breathAcc = 0;
          breathIn = !breathIn;
          a?.playMalePanicBreath(breathIn, 0.9);
        }
        heartAcc += dt;
        if (heartAcc > 0.62) {
          heartAcc = 0;
          a?.playPanicHeartbeat(0.42);
        }
        const rs = Math.round(rt * 10) / 10;
        if (rs !== lastShownRun) {
          lastShownRun = rs;
          setRunT(rs);
        }
        if (rt >= RUN_DURATION) finish();
      }

      // Kamera
      const cur = phaseRef.current;
      let camY = KNEEL_EYE;
      let pitch = -0.33;
      let roll = 0;
      let yawView = yaw;
      let camZ = 0;
      if (cur === "polish") {
        camY = KNEEL_EYE + Math.sin(t * 0.9) * 0.008;
        pitch = -0.33 + Math.sin(t * 0.7) * 0.006;
        roll = Math.sin(t * 0.5) * 0.006;
        yawView = Math.sin(t * 0.45) * 0.01;
      } else if (cur === "look") {
        const u = smooth(clamp(-yaw / HALF_PI, 0, 1));
        camY = lerp(KNEEL_EYE, 1.3, u);
        pitch = lerp(-0.33, -0.02, u) + Math.sin(t * 2.2) * 0.006;
        roll = -0.02 * u;
        yawView = yaw + Math.sin(t * 0.7) * 0.004;
      } else {
        camY = 1.37 + Math.sin(bobPhase) * 0.045;
        camZ = Math.cos(bobPhase * 0.5) * 0.03;
        pitch = -0.02 + Math.sin(bobPhase * 2) * 0.008;
        roll = Math.sin(bobPhase * 0.5) * 0.012;
        yawView = yaw;
      }
      camera.position.set(camX, camY, camZ);
      camera.rotation.set(pitch, yawView, roll);

      // Hendes skuldre ryster af latter
      woman.position.y = 0.004 + Math.abs(Math.sin(t * 6.2)) * 0.008;
      woman.rotation.z = Math.sin(t * 12.5) * 0.012;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        if (phaseRef.current === "polish") {
          e.preventDefault();
          pressRef.current = true;
        }
      }
      if (e.code === "ArrowRight" || e.code === "ArrowLeft" || e.code === "ArrowUp" || e.code === "ArrowDown") {
        e.preventDefault();
      }
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const tx of textures) tx.dispose();
      renderer.dispose();
    };
  }, [changePhase]);

  // ------------------------------------------------------------- pointer-input
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phaseRef.current === "polish") {
      pressRef.current = true;
    } else if (phaseRef.current === "look") {
      dragRef.current = { x: e.clientX };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* pointer capture not available */
      }
    }
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    dragRef.current.x = e.clientX;
    dragDeltaRef.current += dx;
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const skip = () => {
    if (endedRef.current) return;
    endedRef.current = true;
    audioRef.current?.playMaleStruggleGrunt();
    onDoneRef.current();
  };

  const polishLine = POLISH_LINES[Math.min(POLISH_LINES.length - 1, Math.floor((progress / 100) * POLISH_LINES.length))];
  const turnPct = Math.round((turnDeg / 90) * 100);

  let runSpeaker: "her" | "you" = "her";
  let runLine = "";
  if (phase === "run") {
    if (runT < 1.15) {
      runSpeaker = "her";
      runLine = "“HEY—! Get BACK here! You're not done polishing!”";
    } else if (runT < 2.15) {
      runSpeaker = "you";
      runLine = "“No more boots! I'm done being your servant!”";
    } else {
      runSpeaker = "her";
      runLine = "“Run, then! You'll pay for every single meter!”";
    }
  }

  return (
    <section
      className="fixed inset-0 z-50 cursor-none touch-none overflow-hidden bg-soot select-none"
      aria-label="Prologue — first-person boot polishing"
      data-phase={phase}
      data-polish={Math.round(progress)}
      data-turn={turnDeg}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Live 3D first-person tunnel (ses under polerings-pladen og under drejningen/løbet) */}
      <div className="absolute inset-0 overflow-hidden bg-black">
        <canvas ref={canvasRef} className="block h-full w-full" aria-label="First-person view of the basement corridor" />
      </div>

      {/* First-person POV-plade: knælende foran hende, hånd + klud på den nittede støvle, hun griner */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          opacity: phase === "polish" ? 1 : 0,
          transform: phase === "polish" ? "scale(1)" : "scale(1.22) translateY(-2%)",
          filter: phase === "polish" ? "blur(0px)" : "blur(6px)",
          transition: "opacity 750ms ease, transform 950ms ease, filter 750ms ease",
        }}
      >
        {/* Sløret baggrund på høje skærme, så POV-pladen vises i fuld højde med ansigt og støvle */}
        <img
          src={povUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full scale-125 object-cover object-[46%_20%] opacity-40 blur-2xl sm:hidden"
        />
        <img
          src={povUrl}
          alt="First-person view: you kneel on the wet basement floor polishing her tall, gold-studded over-the-knee leather boot with a cloth while she laughs down at you."
          draggable={false}
          className="anim-pov relative h-full w-full object-contain object-[50%_0%] sm:object-cover sm:object-[50%_10%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(4,5,5,0.42) 78%, rgba(0,0,0,0.86) 100%)",
          }}
        />
      </div>

      {/* Rød alarm-strobe under flugten */}
      {phase === "run" ? (
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse at 78% 28%, rgba(255,40,24,0.8) 0%, rgba(156,16,10,0.22) 42%, rgba(0,0,0,0) 76%)",
            opacity: 0.14 + 0.08 * Math.sin(runT * 9),
          }}
        />
      ) : null}

      {/* Biograf-vignette og filmkorn */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 38%, rgba(5,6,6,0.5) 78%, rgba(3,3,3,0.92) 100%)",
        }}
      />
      <div className="grain pointer-events-none absolute inset-0 z-[5] opacity-40" />

      {/* Øverste biograf-bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex h-[7.5vh] min-h-[44px] items-center justify-between gap-3 bg-black/95 px-4 font-mono uppercase sm:px-7">
        <div className="flex min-w-0 items-center gap-2.5 text-[9px] tracking-[0.22em] text-bone/85 sm:text-[10px]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
          <span className="truncate">
            {phase === "polish"
              ? "Prologue · On your knees · Her studded boots"
              : phase === "look"
                ? "You've had enough of her boots"
                : "RUN! · The chase begins"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3 font-mono text-[9px] tracking-[0.2em] text-bone/65">
          <span className="hidden sm:inline">FIRST PERSON</span>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              skip();
            }}
            className="pointer-events-auto cursor-pointer border border-bone/20 px-2.5 py-1 text-[8.5px] tracking-[0.18em] text-bone/70 transition-colors hover:border-bone/55 hover:text-bone"
          >
            Skip →
          </button>
        </div>
      </div>

      {/* Nederste biograf-bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-[7.5vh] min-h-[46px] items-center justify-between bg-black/95 px-4 font-mono text-[8.5px] tracking-[0.2em] text-ash/60 uppercase sm:px-7">
        <span>Prologue · Before the run</span>
        <span className="hidden sm:inline">80 endings waiting · She never loses</span>
      </div>

      {/* Blød bund-scrim bag replikker */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(7.5vh,46px)] z-10 h-40 bg-gradient-to-t from-black/88 via-black/42 to-transparent" />

      {/* ---------------------------------------------------- FASE 1: POLISH */}
      {phase === "polish" ? (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-[max(10.5vh,66px)] z-20 flex flex-col items-center px-6">
            <span
              className="mb-1 font-mono text-[9px] font-medium tracking-[0.28em] text-[#ff6a4f] uppercase"
              style={{ textShadow: "0 2px 10px rgba(0,0,0,0.98)" }}
            >
              Her · laughing
            </span>
            <p
              key={Math.min(POLISH_LINES.length - 1, Math.floor((progress / 100) * POLISH_LINES.length))}
              className="anim-msg max-w-2xl text-center font-serif text-[1.35rem] italic leading-snug tracking-wide text-bone sm:text-[1.9rem]"
              style={{ textShadow: "0 4px 28px rgba(0,0,0,0.98)" }}
            >
              {polishLine}
            </p>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-[max(29vh,208px)] z-20 flex flex-col items-center px-4">
            <div className="anim-struggle flex w-full max-w-[21rem] flex-col border border-amber/45 bg-soot/84 px-5 py-3 backdrop-blur-sm sm:max-w-[25rem]">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[9.5px] font-medium tracking-[0.2em] text-bone uppercase sm:text-[10.5px]">
                  MASH [SPACE] / TAP — POLISH HER STUDDED BOOT
                </p>
                <span className="shrink-0 font-mono text-[9px] text-amber tabular-nums">{Math.round(progress)}%</span>
              </div>
              <div className="relative mt-2 h-2 w-full overflow-hidden bg-bone/14">
                <div
                  className="h-full bg-gradient-to-r from-amber to-ember transition-[width] duration-100"
                  style={{ width: `${clamp(progress, 0, 100)}%` }}
                />
              </div>
              <p className="mt-1.5 font-mono text-[8.5px] font-medium tracking-[0.18em] text-bone/55 uppercase">
                {progress < 35
                  ? "The leather still has smudges. Your knees ache."
                  : progress < 70
                    ? "The gold studs start to gleam. She laughs harder."
                    : "Almost done… and she's still laughing at you."}
              </p>
            </div>
          </div>
        </>
      ) : null}

      {/* ---------------------------------------------------- FASE 2: LOOK */}
      {phase === "look" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(11vh,70px)] z-20 flex flex-col items-center gap-3 px-5">
          <p
            className="max-w-2xl text-center font-serif text-[1.4rem] italic leading-snug text-bone sm:text-[1.9rem]"
            style={{ textShadow: "0 4px 28px rgba(0,0,0,0.98)" }}
          >
            You've polished her boots for long enough. You're getting out of here.
          </p>

          <div className="flex items-center gap-3.5 border border-amber/55 bg-soot/82 px-4 py-2.5 backdrop-blur-sm sm:gap-4 sm:px-5">
            <span className="anim-scroll-hint inline-flex shrink-0 items-center gap-1 font-display text-[1.7rem] leading-none tracking-wide text-amber sm:text-[2rem]">
              LOOK
              <svg viewBox="0 0 34 18" className="h-5 w-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 9h28" />
                <path d="M22 2l8 7-8 7" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[9.5px] font-medium tracking-[0.2em] text-bone uppercase sm:text-[11px]">
                Hold → / D · or drag right
              </p>
              <p className="mt-0.5 font-mono text-[8px] tracking-[0.18em] text-bone/55 uppercase">
                Turn 90° to the right — toward the tunnel
              </p>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-bone/80 tabular-nums">
              {turnDeg}°/90°
            </span>
          </div>

          <div className="h-[3px] w-60 overflow-hidden bg-bone/15">
            <div
              className="h-full bg-amber transition-[width] duration-100"
              style={{ width: `${clamp(turnPct, 0, 100)}%` }}
            />
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------------------ FASE 3: RUN */}
      {phase === "run" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(10.5vh,66px)] z-20 flex flex-col items-center gap-2 px-6">
          <p className="anim-ember font-display text-5xl leading-none tracking-[0.16em] text-amber sm:text-7xl">
            RUN!
          </p>
          <span
            className={`mt-1 font-mono text-[9px] font-medium tracking-[0.28em] uppercase ${
              runSpeaker === "her" ? "text-[#ff6a4f]" : "text-bone/75"
            }`}
            style={{ textShadow: "0 2px 10px rgba(0,0,0,0.98)" }}
          >
            {runSpeaker === "her" ? "Her" : "You · shouting"}
          </span>
          <p
            className={`max-w-2xl text-center font-serif italic leading-snug tracking-wide ${
              runSpeaker === "her"
                ? "text-[1.45rem] font-semibold text-bone sm:text-[2.05rem]"
                : "text-[1.2rem] text-bone/85 sm:text-[1.7rem]"
            }`}
            style={{ textShadow: "0 4px 28px rgba(0,0,0,0.98)" }}
          >
            {runLine}
          </p>
        </div>
      ) : null}
    </section>
  );
}
