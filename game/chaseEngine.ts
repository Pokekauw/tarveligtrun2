// Three.js PBR Endless Underground Corridor Chase Engine.
// You flee backwards staring straight at the platinum-blonde woman in the
// gold-studded leather jacket as she walks, strides, and sprints relentlessly
// faster until she catches you (~32–39s flawless run, faster if you stumble).

import * as THREE from "three";
import wallUrl from "../assets/wall.jpg";
import wallNormalUrl from "../assets/wall_normal.webp";
import floorUrl from "../assets/floor.jpg";
import floorNormalUrl from "../assets/floor_normal.webp";
import floorRoughUrl from "../assets/floor_rough.webp";
import ceilingUrl from "../assets/ceiling.jpg";
import walkAUrl from "../assets/w_walk_a.webp";
import walkBUrl from "../assets/w_walk_b.webp";
import runAUrl from "../assets/w_run_a.webp";
import runBUrl from "../assets/w_run_b.webp";
import { GameAudio } from "./audio";

export type ChasePhase = 0 | 1 | 2 | 3; // 0 Stalk, 1 Stride, 2 Chase, 3 Lockdown

export interface ChaseStats {
  elapsed: number;
  distanceRun: number;
  peakSpeedKmh: number;
  dodged: number;
  stumbles: number;
  steamUsed: number;
  flashesUsed: number;
  reason: "caught" | "stumbled";
}

export interface ChaseHud {
  elapsed: number;
  distanceRun: number;
  distance: number;
  maxDistance: number;
  phase: ChasePhase;
  phaseName: string;
  speedKmh: number;
  playerX: number;
  stamina: number;
  steamLeft: number;
  flashCd: number; // 0 = ready, 0..1 cooling down
  flashPct: number; // 0..1 burst white flash
  steamPct: number; // 0..1 steam cloud haze
  hurtPct: number; // 0..1 stumble red hit
  subtitle: string | null;
  subtitleKey: number;
  incoming: "left" | "right" | "vault" | "slide" | null;
  paused: boolean;
  muted: boolean;
  touch: boolean;
  introActive: boolean;
  danger: number; // 0..1 proximity dread
}

type ObsKind = "drum" | "barrier" | "beam" | "cable";

interface Obstacle {
  kind: ObsKind;
  mesh: THREE.Group;
  lane: number; // -1, 0, 1 (barrier/beam span wider)
  x: number;
  z: number;
  halfW: number;
  hit: boolean;
  passed: boolean;
  warned: boolean;
  glowMat: THREE.MeshBasicMaterial | null;
}

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const SEG_LEN = 8.0;
const SEG_COUNT = 11;
const TUNNEL_W = 4.95;
const TUNNEL_H = 3.45;
const LANE_OFFSET = 1.38;
const MAX_DIST = 15.2;
const CATCH_DIST = 1.25;
const PHASE_NAMES = ["STALKING", "CLOSING IN", "FULL SPRINT", "NO ESCAPE"] as const;

function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function buildDecalTexture(text: string, sub: string, accent = "#d9482c"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = "rgba(18, 20, 18, 0.72)";
  g.fillRect(24, 24, 464, 144);
  g.fillStyle = accent;
  g.fillRect(24, 24, 14, 144);
  g.strokeStyle = "rgba(230,224,210,0.22)";
  g.lineWidth = 3;
  g.strokeRect(24, 24, 464, 144);
  g.fillStyle = "rgba(235, 228, 212, 0.85)";
  g.font = "bold 76px Impact, 'Arial Narrow', sans-serif";
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText(text, 58, 86);
  g.fillStyle = accent;
  g.font = "bold 22px monospace";
  g.fillText(sub, 60, 140);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#181512";
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = "#d99a2c";
  for (let i = -64; i < 320; i += 48) {
    g.beginPath();
    g.moveTo(i, 64);
    g.lineTo(i + 24, 0);
    g.lineTo(i + 48, 0);
    g.lineTo(i + 24, 64);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSoftGlowTexture(inner = "rgba(255,255,255,1)", mid = "rgba(255,255,255,0.28)"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildStarGlintTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 128, 128);
  const rad = g.createRadialGradient(64, 64, 0, 64, 64, 48);
  rad.addColorStop(0, "rgba(255,244,195,1)");
  rad.addColorStop(0.22, "rgba(255,205,98,0.85)");
  rad.addColorStop(0.6, "rgba(255,175,60,0.18)");
  rad.addColorStop(1, "rgba(255,150,20,0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  // Crisp anamorphic horizontal & vertical star rays
  g.fillStyle = "rgba(255, 250, 224, 0.9)";
  g.fillRect(62, 16, 4, 96);
  g.fillRect(6, 62, 116, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, "rgba(0,0,0,0.82)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.34)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function buildSmokeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, "rgba(220,228,225,0.58)");
  grad.addColorStop(0.45, "rgba(170,185,180,0.28)");
  grad.addColorStop(1, "rgba(120,130,130,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Local anchor coordinates (fraction of sprite width/height) sitting directly across
// the gold-studded jacket lapels, shoulders, chest, and sleeves for live 3D sparkles!
const STUD_ANCHORS: Array<[number, number]> = [
  [-0.22, 0.72], [-0.14, 0.75], [-0.08, 0.70], [0.08, 0.70], [0.16, 0.75], [0.24, 0.71],
  [-0.28, 0.63], [-0.18, 0.64], [-0.11, 0.60], [0.11, 0.60], [0.20, 0.64], [0.29, 0.62],
  [-0.31, 0.54], [-0.16, 0.55], [0.16, 0.54], [0.32, 0.53],
  [-0.22, 0.68], [0.22, 0.68], [-0.10, 0.66], [0.10, 0.66],
];

export class ChaseEngine {
  readonly audio = new GameAudio();
  private canvas: HTMLCanvasElement;
  private onHud: (h: ChaseHud) => void;
  private onCaught: (stats: ChaseStats) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private ro: ResizeObserver | null = null;

  // textures
  private walkATex!: THREE.Texture;
  private walkBTex!: THREE.Texture;
  private runATex!: THREE.Texture;
  private runBTex!: THREE.Texture;
  private hazardTex!: THREE.CanvasTexture;
  private glowRedTex!: THREE.CanvasTexture;
  private glowCyanTex!: THREE.CanvasTexture;
  private smokeTex!: THREE.CanvasTexture;

  // tunnel segments + animated beacons
  private segments: THREE.Group[] = [];
  private beaconLights: Array<{ light: THREE.PointLight; glow: THREE.Sprite; seed: number; baseY: number }> = [];
  private tubeMaterials: THREE.MeshBasicMaterial[] = [];

  // dynamic runner lights
  private playerTorch: THREE.PointLight;
  private womanLight: THREE.PointLight;
  private womanRim: THREE.PointLight;

  // pursuer rig
  private womanGroup: THREE.Group;
  private womanMesh: THREE.Mesh;
  private womanMat: THREE.MeshBasicMaterial;
  private ghostMesh: THREE.Mesh;
  private ghostMat: THREE.MeshBasicMaterial;
  private reflectMesh: THREE.Mesh;
  private reflectMat: THREE.MeshBasicMaterial;
  private shadowMesh: THREE.Mesh;
  private glintPoints: THREE.Points;
  private glintBasePositions: Float32Array;
  private glintPhases: Float32Array;

  // particles
  private dustPoints: THREE.Points;
  private dustArr: Float32Array;
  private sparkPoints: THREE.Points;
  private sparkArr: Float32Array;
  private sparks: Spark[] = [];
  private steamSprites: Array<{ sp: THREE.Sprite; vx: number; vy: number; vz: number; life: number; maxLife: number }> = [];

  // obstacles
  private obstacles: Obstacle[] = [];
  private spawnT = 1.4;

  // loop & state
  private raf = 0;
  private running = false;
  private paused = false;
  private lastTs = 0;
  private isTouch = false;

  // run dynamics
  private elapsed = 0;
  private introT = 0; // 0..1.4s cinematic snap-in
  private catchingT = -1; // >=0 during final 0.85s lunging catch handoff
  private scrollZ = 0;
  private playerX = 0;
  private playerVx = 0;
  private playerY = 0; // jump height
  private jumpT = -1;
  private slideT = 0;
  private targetLaneX = 0;
  private useAnalogX = false;
  private stamina = 100;
  private distance = MAX_DIST;
  private playerSpeed = 7.4;
  private womanSpeed = 7.6;
  private peakSpeedKmh = 27;
  private phase: ChasePhase = 0;
  private dodged = 0;
  private stumbles = 0;
  private hitStopT = 0;
  private hurtPct = 0;
  private shakeAmp = 0;

  // pursuer animation
  private womanX = 0;
  private stridePhase = 0;
  private lastStepSide = 0;
  private activePoseKey = "";
  private stunSlowT = 0;
  private steamSlowT = 0;
  private steamUsed = 0;
  private steamLeft = 2;
  private steamPct = 0;
  private flashesUsed = 0;
  private flashCd = 0;
  private flashPct = 0;
  private surgeBoostT = 0;

  // subtitles & HUD
  private subtitle: string | null = null;
  private subtitleKey = 0;
  private subtitleUntil = 0;
  private hudT = 0;
  private phaseSeen = [true, false, false, false];
  private sparkTimer = 0.6;
  private ambientSteamT = 1.5;

  // input
  private keys = new Set<string>();
  private touchStartX = 0;
  private touchStartY = 0;
  private touchActive = false;
  private touchSwiped = false;
  private disposed = false;

  constructor(
    canvas: HTMLCanvasElement,
    onHud: (h: ChaseHud) => void,
    onCaught: (stats: ChaseStats) => void
  ) {
    this.canvas = canvas;
    this.onHud = onHud;
    this.onCaught = onCaught;
    this.isTouch =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        (window.matchMedia("(hover: none)").matches && navigator.maxTouchPoints > 0));

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050707);
    this.scene.fog = new THREE.FogExp2(0x080c0c, 0.036);

    this.camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 100);
    this.camera.position.set(0, 1.38, 1.4);

    // Rich cool-teal concrete ambient fill + bright dynamic runner/stalker lights
    const hemi = new THREE.HemisphereLight(0x8bb6ba, 0x2a1816, 0.96);
    this.scene.add(hemi);

    this.playerTorch = new THREE.PointLight(0xfff1dc, 6.2, 28, 1.3);
    this.playerTorch.position.set(0, 1.55, 1.0);
    this.scene.add(this.playerTorch);

    this.womanLight = new THREE.PointLight(0xd4f4fa, 2.9, 16, 1.4);
    this.scene.add(this.womanLight);

    this.womanRim = new THREE.PointLight(0xff2c1f, 4.4, 13, 1.35);
    this.scene.add(this.womanRim);

    this.hazardTex = buildHazardStripeTexture();
    this.glowRedTex = buildSoftGlowTexture("rgba(255,65,45,1)", "rgba(255,20,15,0.34)");
    this.glowCyanTex = buildSoftGlowTexture("rgba(205,245,255,1)", "rgba(110,205,220,0.28)");
    this.smokeTex = buildSmokeTexture();

    // Load PBR textures & sprites synchronously via TextureLoader (inlined data URIs!)
    const loader = new THREE.TextureLoader();
    const prepTile = (url: string, rx: number, ry: number, srgb = true) => {
      const t = loader.load(url);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      return t;
    };
    const prepSprite = (url: string) => {
      const t = loader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping; // needed for repeat.x = -1 horizontal mirror!
      t.wrapT = THREE.ClampToEdgeWrapping;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      return t;
    };

    const wallTex = prepTile(wallUrl, 2.4, 1.0, true);
    const wallNormal = prepTile(wallNormalUrl, 2.4, 1.0, false);
    const floorTex = prepTile(floorUrl, 2.2, 3.0, true);
    const floorNormal = prepTile(floorNormalUrl, 2.2, 3.0, false);
    const floorRough = prepTile(floorRoughUrl, 2.2, 3.0, false);
    const ceilTex = prepTile(ceilingUrl, 2.0, 2.0, true);

    this.walkATex = prepSprite(walkAUrl);
    this.walkBTex = prepSprite(walkBUrl);
    this.runATex = prepSprite(runAUrl);
    this.runBTex = prepSprite(runBUrl);

    this.buildTunnel(wallTex, wallNormal, floorTex, floorNormal, floorRough, ceilTex);

    // Build Pursuer Rig (imposing tall heeled silhouette!)
    this.womanGroup = new THREE.Group();
    const sprW = 1.78;
    const sprH = 2.52;
    const sprGeo = new THREE.PlaneGeometry(sprW, sprH);
    sprGeo.translate(0, sprH / 2, 0);

    this.womanMat = new THREE.MeshBasicMaterial({
      map: this.walkATex,
      transparent: true,
      alphaTest: 0.04,
      depthWrite: true,
      color: new THREE.Color(0xe6e4df),
    });
    this.womanMesh = new THREE.Mesh(sprGeo, this.womanMat);
    this.womanGroup.add(this.womanMesh);

    // Motion afterimage ghost behind her for intense Phase 3–4 sprinting
    this.ghostMat = new THREE.MeshBasicMaterial({
      map: this.runATex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xff3822),
    });
    this.ghostMesh = new THREE.Mesh(sprGeo, this.ghostMat);
    this.ghostMesh.position.set(0, 0, -0.35);
    this.womanGroup.add(this.ghostMesh);

    // Wet concrete floor reflection lying forward across the flooded puddles
    const refGeo = new THREE.PlaneGeometry(sprW, 2.05);
    refGeo.rotateX(-Math.PI / 2);
    refGeo.translate(0, 0.015, 1.02);
    this.reflectMat = new THREE.MeshBasicMaterial({
      map: this.walkATex,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
      color: new THREE.Color(0x9ab0ad),
    });
    this.reflectMesh = new THREE.Mesh(refGeo, this.reflectMat);
    this.reflectMesh.position.set(0, 0.006, 0);
    this.womanGroup.add(this.reflectMesh);

    // Soft contact shadow directly under her boots
    const shGeo = new THREE.PlaneGeometry(1.55, 1.55);
    shGeo.rotateX(-Math.PI / 2);
    this.shadowMesh = new THREE.Mesh(
      shGeo,
      new THREE.MeshBasicMaterial({
        map: buildShadowTexture(),
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    this.shadowMesh.position.set(0, 0.012, 0.08);
    this.womanGroup.add(this.shadowMesh);

    // Specular gold-stud glint particles across her leather jacket!
    const gCount = STUD_ANCHORS.length;
    this.glintBasePositions = new Float32Array(gCount * 3);
    this.glintPhases = new Float32Array(gCount);
    for (let i = 0; i < gCount; i++) {
      this.glintBasePositions[i * 3] = STUD_ANCHORS[i][0] * sprW;
      this.glintBasePositions[i * 3 + 1] = STUD_ANCHORS[i][1] * sprH;
      this.glintBasePositions[i * 3 + 2] = 0.06;
      this.glintPhases[i] = Math.random() * Math.PI * 2;
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute("position", new THREE.BufferAttribute(this.glintBasePositions.slice(), 3));
    this.glintPoints = new THREE.Points(
      gGeo,
      new THREE.PointsMaterial({
        map: buildStarGlintTexture(),
        size: 0.28,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: new THREE.Color(0xffdf8e),
      })
    );
    this.womanGroup.add(this.glintPoints);

    this.womanGroup.position.set(0, 0, -MAX_DIST);
    this.scene.add(this.womanGroup);

    // Atmospheric rushing dust motes / water streaks
    const dCount = 260;
    this.dustArr = new Float32Array(dCount * 3);
    for (let i = 0; i < dCount; i++) {
      this.dustArr[i * 3] = (Math.random() - 0.5) * (TUNNEL_W - 0.3);
      this.dustArr[i * 3 + 1] = 0.15 + Math.random() * (TUNNEL_H - 0.3);
      this.dustArr[i * 3 + 2] = -Math.random() * 42;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute("position", new THREE.BufferAttribute(this.dustArr, 3));
    const softDustTex = buildSoftGlowTexture("rgba(235,244,242,0.85)", "rgba(180,210,210,0.28)");
    this.dustPoints = new THREE.Points(
      dGeo,
      new THREE.PointsMaterial({
        map: softDustTex,
        size: 0.085,
        color: new THREE.Color(0xc8dede),
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.dustPoints);

    // Dynamic shower of electrical sparks (round additive star flares)
    const sCount = 90;
    this.sparkArr = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount * 3; i++) this.sparkArr[i] = -999;
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(this.sparkArr, 3));
    this.sparkPoints = new THREE.Points(
      sGeo,
      new THREE.PointsMaterial({
        map: buildStarGlintTexture(),
        size: 0.19,
        color: new THREE.Color(0xffcc62),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.sparkPoints);

    // Bind input
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    canvas.addEventListener("touchstart", this.onTouchStart, { passive: false });
    canvas.addEventListener("touchmove", this.onTouchMove, { passive: false });
    canvas.addEventListener("touchend", this.onTouchEnd, { passive: false });
    canvas.addEventListener("mousemove", this.onMouseMove);

    if (typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.syncSize());
      this.ro.observe(canvas);
    }
    this.syncSize();
    this.audio.setMuted(this.readMuted());
    // Render one dramatic idle frame behind the title screen!
    this.renderer.render(this.scene, this.camera);
  }

  private buildTunnel(
    wallTex: THREE.Texture,
    wallNormal: THREE.Texture,
    floorTex: THREE.Texture,
    floorNormal: THREE.Texture,
    floorRough: THREE.Texture,
    ceilTex: THREE.Texture
  ): void {
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      normalMap: wallNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.84,
      metalness: 0.08,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      normalMap: floorNormal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: floorRough,
      roughness: 0.92,
      metalness: 0.42,
    });
    const ceilMat = new THREE.MeshStandardMaterial({
      map: ceilTex,
      roughness: 0.95,
      metalness: 0.06,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x262926,
      roughness: 0.56,
      metalness: 0.72,
    });
    const pipeMat = new THREE.MeshStandardMaterial({
      color: 0x3b2b22,
      roughness: 0.62,
      metalness: 0.65,
    });

    const wallGeo = new THREE.PlaneGeometry(SEG_LEN, TUNNEL_H);
    const floorGeo = new THREE.PlaneGeometry(TUNNEL_W, SEG_LEN);
    const ribGeoV = new THREE.BoxGeometry(0.32, TUNNEL_H, 0.36);
    const ribGeoH = new THREE.BoxGeometry(TUNNEL_W, 0.34, 0.38);
    const pipeGeo = new THREE.CylinderGeometry(0.085, 0.085, SEG_LEN, 8);
    pipeGeo.rotateX(Math.PI / 2);
    const conduitGeo = new THREE.CylinderGeometry(0.045, 0.045, SEG_LEN, 6);
    conduitGeo.rotateX(Math.PI / 2);
    const tubeGeo = new THREE.BoxGeometry(0.14, 0.06, 1.85);
    const decalGeo = new THREE.PlaneGeometry(1.5, 0.56);

    const decals = [
      buildDecalTexture("B5", "LOCKDOWN ZONE", "#d9482c"),
      buildDecalTexture("NO EXIT", "RUN FASTER", "#d99a2c"),
      buildDecalTexture("SECTOR 09", "AUTHORIZED ONLY", "#d9482c"),
      buildDecalTexture("SUBLEVEL", "SHE SEES YOU", "#d9482c"),
    ];

    for (let i = 0; i < SEG_COUNT; i++) {
      const g = new THREE.Group();
      g.position.z = 8 - i * SEG_LEN;

      // Floor (wet concrete with puddle roughness)
      const fl = new THREE.Mesh(floorGeo, floorMat);
      fl.rotation.x = -Math.PI / 2;
      g.add(fl);

      // Ceiling
      const cl = new THREE.Mesh(floorGeo, ceilMat);
      cl.rotation.x = Math.PI / 2;
      cl.position.y = TUNNEL_H;
      g.add(cl);

      // Left & right walls
      const lw = new THREE.Mesh(wallGeo, wallMat);
      lw.position.set(-TUNNEL_W / 2, TUNNEL_H / 2, 0);
      lw.rotation.y = Math.PI / 2;
      g.add(lw);

      const rw = new THREE.Mesh(wallGeo, wallMat);
      rw.position.set(TUNNEL_W / 2, TUNNEL_H / 2, 0);
      rw.rotation.y = -Math.PI / 2;
      g.add(rw);

      // Two heavy concrete/steel structural arch ribs per 8m segment
      for (const rz of [-SEG_LEN / 4, SEG_LEN / 4]) {
        const lRib = new THREE.Mesh(ribGeoV, steelMat);
        lRib.position.set(-TUNNEL_W / 2 + 0.14, TUNNEL_H / 2, rz);
        g.add(lRib);
        const rRib = new THREE.Mesh(ribGeoV, steelMat);
        rRib.position.set(TUNNEL_W / 2 - 0.14, TUNNEL_H / 2, rz);
        g.add(rRib);
        const tRib = new THREE.Mesh(ribGeoH, steelMat);
        tRib.position.set(0, TUNNEL_H - 0.16, rz);
        g.add(tRib);
      }

      // Overhead exposed rusted iron pipes & conduit runs
      const pL1 = new THREE.Mesh(pipeGeo, pipeMat);
      pL1.position.set(-TUNNEL_W / 2 + 0.42, TUNNEL_H - 0.42, 0);
      g.add(pL1);
      const pL2 = new THREE.Mesh(conduitGeo, steelMat);
      pL2.position.set(-TUNNEL_W / 2 + 0.65, TUNNEL_H - 0.3, 0);
      g.add(pL2);
      const pR1 = new THREE.Mesh(pipeGeo, pipeMat);
      pR1.position.set(TUNNEL_W / 2 - 0.42, TUNNEL_H - 0.48, 0);
      g.add(pR1);
      const pR2 = new THREE.Mesh(pipeGeo, pipeMat);
      pR2.position.set(TUNNEL_W / 2 - 0.28, 0.35, 0);
      g.add(pR2);

      // Overhead flickering fluorescent light fixture + halo glow
      const tubeMat = new THREE.MeshBasicMaterial({ color: 0xcdf2f7 });
      this.tubeMaterials.push(tubeMat);
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.position.set(0, TUNNEL_H - 0.12, 0);
      g.add(tube);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowCyanTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      );
      halo.scale.set(2.4, 0.9, 1);
      halo.position.set(0, TUNNEL_H - 0.22, 0);
      g.add(halo);

      // Wall hazard decal every other segment
      if (i % 2 === 0) {
        const dMat = new THREE.MeshBasicMaterial({
          map: decals[(i >> 1) % decals.length],
          transparent: true,
          opacity: 0.86,
        });
        const dm = new THREE.Mesh(decalGeo, dMat);
        const side = i % 4 === 0 ? -1 : 1;
        dm.position.set(side * (TUNNEL_W / 2 - 0.03), 1.92, 0);
        dm.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        g.add(dm);
      }

      // Alternating red emergency cage beacon mounted along walls (real dynamic PointLight on first 4!)
      const bSide = i % 2 === 0 ? 1 : -1;
      const cage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.22, 8),
        new THREE.MeshBasicMaterial({ color: 0xff2b1e })
      );
      cage.position.set(bSide * (TUNNEL_W / 2 - 0.16), 2.38, -2.0);
      cage.rotation.z = Math.PI / 2;
      g.add(cage);

      const bGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowRedTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      bGlow.scale.set(2.1, 2.1, 1);
      bGlow.position.set(bSide * (TUNNEL_W / 2 - 0.22), 2.38, -2.0);
      g.add(bGlow);

      if (i % 3 === 0 && this.beaconLights.length < 4) {
        const bl = new THREE.PointLight(0xff2316, 4.8, 16, 1.4);
        bl.position.set(bSide * (TUNNEL_W / 2 - 0.45), 2.38, -2.0);
        g.add(bl);
        this.beaconLights.push({ light: bl, glow: bGlow, seed: i * 2.1, baseY: 2.38 });
      } else {
        // Still reference it so glow pulses on non-light segments too!
        const dummy = new THREE.PointLight(0xff2316, 0, 1);
        this.beaconLights.push({ light: dummy, glow: bGlow, seed: i * 1.7 + 0.9, baseY: 2.38 });
      }

      // Thin water-gloss floor reflection stripe underneath ceiling tubes
      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 2.2),
        new THREE.MeshBasicMaterial({
          map: this.glowCyanTex,
          transparent: true,
          opacity: 0.08,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(0, 0.008, 0);
      g.add(strip);

      this.scene.add(g);
      this.segments.push(g);
    }
  }

  private readMuted(): boolean {
    try {
      return localStorage.getItem("b5_muted") === "1";
    } catch {
      return false;
    }
  }

  syncSize(): void {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Wider FOV in narrow portrait mobile screens so all 3 lanes & her full body read clearly!
    this.camera.fov = w / h < 0.85 ? 78 : 62;
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------------ lifecycle

  startRun(): void {
    this.audio.unlock();
    this.clearObstacles();
    this.clearSteam();
    this.running = true;
    this.paused = false;
    this.lastTs = 0;
    this.elapsed = 0;
    this.introT = 0;
    this.catchingT = -1;
    this.scrollZ = 0;
    this.playerX = 0;
    this.playerVx = 0;
    this.targetLaneX = 0;
    this.useAnalogX = false;
    this.playerY = 0;
    this.jumpT = -1;
    this.slideT = 0;
    this.stamina = 100;
    this.distance = MAX_DIST;
    this.playerSpeed = 7.4;
    this.womanSpeed = 7.75;
    this.peakSpeedKmh = 27;
    this.phase = 0;
    this.dodged = 0;
    this.stumbles = 0;
    this.hitStopT = 0;
    this.hurtPct = 0;
    this.shakeAmp = 0;
    this.womanX = 0;
    this.womanGroup.scale.setScalar(1);
    this.stridePhase = 0;
    this.lastStepSide = 0;
    this.activePoseKey = "";
    this.stunSlowT = 0;
    this.steamSlowT = 0;
    this.steamUsed = 0;
    this.steamLeft = 2;
    this.steamPct = 0;
    this.flashesUsed = 0;
    this.flashCd = 0;
    this.flashPct = 0;
    this.surgeBoostT = 0;
    this.spawnT = 1.85;
    this.phaseSeen = [true, false, false, false];
    this.say("You're NOT done polishing! Get back here!", 3.0);
    this.audio.playPhaseHit(0);
    this.keys.clear();

    this.syncSize();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.frame);
    this.emitHud();
  }

  setPaused(v: boolean): void {
    if (!this.running || this.catchingT >= 0) return;
    this.paused = v;
    if (v) {
      this.keys.clear();
      this.audio.setSilence();
    } else {
      this.lastTs = 0;
    }
    this.emitHud();
  }

  toggleMute(): void {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    try {
      localStorage.setItem("b5_muted", next ? "1" : "0");
    } catch {
      /* private mode */
    }
    this.emitHud();
  }

  abandon(): void {
    this.running = false;
    this.paused = false;
    this.catchingT = -1;
    cancelAnimationFrame(this.raf);
    this.audio.setSilence();
    this.clearObstacles();
    this.clearSteam();
  }

  dispose(): void {
    this.disposed = true;
    this.abandon();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("touchstart", this.onTouchStart);
    this.canvas.removeEventListener("touchmove", this.onTouchMove);
    this.canvas.removeEventListener("touchend", this.onTouchEnd);
    this.canvas.removeEventListener("mousemove", this.onMouseMove);
    this.ro?.disconnect();
    this.renderer.dispose();
  }

  // ------------------------------------------------------------------ controls

  private say(text: string, dur = 2.6): void {
    this.subtitle = text;
    this.subtitleKey++;
    this.subtitleUntil = this.elapsed + dur;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.running || this.catchingT >= 0) return;
    const c = e.code;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(c)) e.preventDefault();
    if (e.repeat) {
      this.keys.add(c);
      return;
    }
    this.keys.add(c);
    if (c === "KeyM") {
      this.toggleMute();
      return;
    }
    if (c === "Escape") {
      this.setPaused(!this.paused);
      return;
    }
    if (this.paused) return;

    this.useAnalogX = false;
    if (c === "Space" || c === "KeyW" || c === "ArrowUp") this.triggerVault();
    else if (c === "KeyS" || c === "ArrowDown") this.triggerSlide();
    else if (c === "KeyF") this.triggerFlash();
    else if (c === "KeyQ") this.triggerSteam();
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onBlur = (): void => {
    this.keys.clear();
    if (this.running && !this.paused && this.catchingT < 0 && !this.isTouch) {
      this.setPaused(true);
    }
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (!this.running || this.paused || this.catchingT >= 0 || this.isTouch) return;
    if (e.buttons !== 1) return;
    const r = this.canvas.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    // Camera faces backward down the tunnel: drag right shifts runner right smoothly!
    this.targetLaneX = clamp(nx * 1.9, -1.9, 1.9);
    this.useAnalogX = true;
  };

  private onTouchStart = (e: TouchEvent): void => {
    if (!this.running || this.paused || this.catchingT >= 0) return;
    const t = e.changedTouches[0];
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
    this.touchActive = true;
    this.touchSwiped = false;
    this.isTouch = true;
  };

  private onTouchMove = (e: TouchEvent): void => {
    if (!this.running || this.paused || !this.touchActive || this.catchingT >= 0) return;
    e.preventDefault();
    const t = e.changedTouches[0];
    const dx = t.clientX - this.touchStartX;
    const dy = t.clientY - this.touchStartY;
    if (!this.touchSwiped && Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      this.touchSwiped = true;
      if (dy < 0) this.triggerVault();
      else this.triggerSlide();
      return;
    }
    if (!this.touchSwiped) {
      this.useAnalogX = true;
      this.targetLaneX = clamp(this.playerX + (dx / Math.max(120, this.canvas.clientWidth * 0.25)) * 1.45, -1.85, 1.85);
      this.touchStartX = t.clientX;
    }
  };

  private onTouchEnd = (): void => {
    this.touchActive = false;
  };

  triggerVault(): void {
    if (!this.running || this.paused || this.catchingT >= 0) return;
    if (this.jumpT < 0) {
      this.jumpT = 0;
      this.slideT = 0;
      this.audio.playVault();
      if (this.stamina >= 14) {
        this.stamina -= 12;
        this.surgeBoostT = 0.42;
      }
    }
  }

  triggerSlide(): void {
    if (!this.running || this.paused || this.catchingT >= 0) return;
    if (this.slideT <= 0.1) {
      this.slideT = 0.56;
      this.jumpT = -1;
      this.playerY = 0;
      this.audio.playSlide();
    }
  }

  triggerFlash(): void {
    if (!this.running || this.paused || this.catchingT >= 0) return;
    if (this.flashCd > 0) return;
    this.flashCd = 4.6;
    this.flashPct = 1.0;
    this.flashesUsed++;
    this.audio.playFlash();
    if (this.flashesUsed === 1) {
      this.stunSlowT = Math.max(this.stunSlowT, 0.95);
      this.say("The gold studs blind back. It barely slowed her.", 2.6);
    } else if (this.flashesUsed === 2) {
      this.stunSlowT = Math.max(this.stunSlowT, 0.36);
      this.say("She's laughing now. Keep running!", 2.4);
    } else {
      this.say("It only lights up her smile.", 2.2);
    }
    this.emitHud();
  }

  triggerSteam(): void {
    if (!this.running || this.paused || this.catchingT >= 0) return;
    if (this.steamLeft <= 0) return;
    this.steamLeft--;
    this.steamUsed++;
    this.steamSlowT = Math.max(this.steamSlowT, 1.35);
    this.steamPct = 1.0;
    this.audio.playSteam();
    this.spawnSteamBurst(18, -Math.max(2.6, this.distance * 0.52));
    this.say(
      this.steamLeft > 0 ? "Steam burst! Buy every second you can." : "Last valve spent. Nothing left.",
      2.6
    );
    this.emitHud();
  }

  // ------------------------------------------------------------------ main loop

  private frame = (ts: number): void => {
    if (!this.running || this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    let dt = this.lastTs === 0 ? 0.016 : (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    dt = clamp(dt, 0.001, 0.05);

    if (!this.paused) {
      if (this.hitStopT > 0) {
        this.hitStopT -= dt;
      } else {
        this.update(dt);
      }
    }
    this.renderScene();
    this.hudT -= dt;
    if (this.hudT <= 0) {
      this.hudT = 0.06;
      this.emitHud();
    }
  };

  private update(dt: number): void {
    // Final lunging catch sequence before handing off to the tying-up cinema!
    if (this.catchingT >= 0) {
      this.catchingT += dt;
      const p = clamp(this.catchingT / 0.85, 0, 1);
      this.distance = lerp(this.distance, 0.55, dt * 8);
      this.womanX = lerp(this.womanX, this.playerX, dt * 10);
      this.shakeAmp = 0.16 + p * 0.25;
      this.hurtPct = Math.min(1, 0.45 + p * 0.55);
      this.setWomanPose(this.runBTex, false, "runB");
      this.womanGroup.position.set(this.womanX, -0.05 * p, -this.distance);
      this.womanGroup.scale.setScalar(1.0 + p * 0.18);
      if (this.catchingT >= 0.82) {
        this.running = false;
        cancelAnimationFrame(this.raf);
        this.onCaught({
          elapsed: this.elapsed,
          distanceRun: Math.round(this.scrollZ),
          peakSpeedKmh: Math.round(this.peakSpeedKmh),
          dodged: this.dodged,
          stumbles: this.stumbles,
          steamUsed: this.steamUsed,
          flashesUsed: this.flashesUsed,
          reason: this.stumbles >= 3 && this.elapsed < 29 ? "stumbled" : "caught",
        });
      }
      return;
    }

    // Brief dramatic launch reveal (first 1.3s lights wake up, she steps out!)
    if (this.introT < 1.3) {
      this.introT += dt;
    }
    this.elapsed += dt;
    const t = this.elapsed;

    // 4 escalating phases across ~30–40 seconds
    const nextPhase: ChasePhase = t < 9 ? 0 : t < 20 ? 1 : t < 30.5 ? 2 : 3;
    if (nextPhase !== this.phase) {
      this.phase = nextPhase;
      if (!this.phaseSeen[nextPhase]) {
        this.phaseSeen[nextPhase] = true;
        this.audio.playPhaseHit(nextPhase);
        if (nextPhase === 1) this.say("Lockdown alarms! She's picking up speed.", 2.6);
        else if (nextPhase === 2) this.say("She's sprinting! Dodge everything!", 2.8);
        else this.say("NO ESCAPE. She's right on you!", 3.2);
      }
    }

    // Player lateral steering (smooth + responsive)
    let moveDir = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) moveDir -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) moveDir += 1;
    if (moveDir !== 0) {
      this.useAnalogX = false;
      this.playerVx = lerp(this.playerVx, moveDir * 7.6, dt * 15);
    } else if (this.useAnalogX) {
      const diff = this.targetLaneX - this.playerX;
      this.playerVx = clamp(diff * 11, -8.5, 8.5);
    } else {
      this.playerVx = lerp(this.playerVx, 0, dt * 14);
    }
    this.playerX = clamp(this.playerX + this.playerVx * dt, -1.9, 1.9);

    // Jump / Vault arc
    if (this.jumpT >= 0) {
      this.jumpT += dt;
      const dur = 0.56;
      if (this.jumpT >= dur) {
        this.jumpT = -1;
        this.playerY = 0;
      } else {
        const u = this.jumpT / dur;
        this.playerY = Math.sin(u * Math.PI) * 1.18;
      }
    }
    if (this.slideT > 0) this.slideT = Math.max(0, this.slideT - dt);
    if (this.surgeBoostT > 0) this.surgeBoostT = Math.max(0, this.surgeBoostT - dt);
    if (this.stunSlowT > 0) this.stunSlowT = Math.max(0, this.stunSlowT - dt);
    if (this.steamSlowT > 0) this.steamSlowT = Math.max(0, this.steamSlowT - dt);
    if (this.flashCd > 0) this.flashCd = Math.max(0, this.flashCd - dt);
    this.flashPct = Math.max(0, this.flashPct - dt * 2.4);
    this.steamPct = Math.max(0, this.steamPct - dt * 0.72);
    this.hurtPct = Math.max(0, this.hurtPct - dt * 2.2);
    this.shakeAmp = Math.max(0, this.shakeAmp - dt * 2.5);
    this.stamina = clamp(this.stamina + (this.surgeBoostT > 0 ? -18 : 11) * dt, 0, 100);

    // Engineered speed escalation curve: guaranteed catch around 32–39s even on a flawless run!
    const playerBase = 7.55 + Math.min(2.55, t * 0.075);
    const surge = this.surgeBoostT > 0 ? 0.95 : 0;
    const hurtSlow = this.hurtPct > 0.2 ? -2.0 : 0;
    this.playerSpeed = Math.max(4.8, playerBase + surge + hurtSlow);

    let targetWomanSpeed: number;
    if (t < 9) targetWomanSpeed = lerp(7.65, 8.18, t / 9);
    else if (t < 20) targetWomanSpeed = lerp(8.18, 9.35, (t - 9) / 11);
    else if (t < 30.5) targetWomanSpeed = lerp(9.35, 10.95, (t - 20) / 10.5);
    else targetWomanSpeed = lerp(10.95, 17.5, clamp((t - 30.5) / 8.0, 0, 1));

    // Apply brief player sabotage slows (never stops her!)
    if (this.stunSlowT > 0) targetWomanSpeed *= 0.66;
    if (this.steamSlowT > 0) targetWomanSpeed *= 0.56;
    this.womanSpeed = lerp(this.womanSpeed, targetWomanSpeed, dt * 3.5);
    this.peakSpeedKmh = Math.max(this.peakSpeedKmh, this.womanSpeed * 3.4);

    // Close the gap! Positive delta means she catches up relentlessly.
    const deltaSpeed = this.womanSpeed - this.playerSpeed;
    this.distance = clamp(this.distance - deltaSpeed * dt, CATCH_DIST - 0.1, MAX_DIST);

    // Scroll endless tunnel toward camera (runner fleeing backwards!)
    this.scrollZ += this.playerSpeed * dt;
    for (const seg of this.segments) {
      seg.position.z += this.playerSpeed * dt;
      if (seg.position.z > 10) {
        seg.position.z -= SEG_COUNT * SEG_LEN;
      }
    }

    // Update dust motes streaking past camera
    const dPos = this.dustPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < this.dustArr.length / 3; i++) {
      let z = this.dustArr[i * 3 + 2] + (this.playerSpeed + 2.5) * dt;
      if (z > 4) {
        z = -40 - Math.random() * 6;
        this.dustArr[i * 3] = (Math.random() - 0.5) * (TUNNEL_W - 0.3);
        this.dustArr[i * 3 + 1] = 0.12 + Math.random() * (TUNNEL_H - 0.25);
      }
      this.dustArr[i * 3 + 2] = z;
    }
    dPos.needsUpdate = true;

    // Periodic electric wall sparks + ambient pipe steam!
    this.sparkTimer -= dt;
    if (this.sparkTimer <= 0) {
      this.sparkTimer = this.phase >= 2 ? 0.45 + Math.random() * 0.7 : 1.5 + Math.random() * 1.4;
      const sx = (Math.random() < 0.5 ? -1 : 1) * (TUNNEL_W / 2 - 0.3);
      this.spawnSparks(sx, 2.3 + Math.random() * 0.8, -6 - Math.random() * 14, this.phase >= 3 ? 16 : 9);
    }
    this.ambientSteamT -= dt;
    if (this.ambientSteamT <= 0) {
      this.ambientSteamT = this.phase >= 2 ? 1.1 : 2.3;
      this.spawnSteamBurst(3, -8 - Math.random() * 14);
    }
    this.updateParticles(dt);

    // Update Obstacles
    this.spawnT -= dt;
    if (this.spawnT <= 0 && t < 36.8) {
      this.spawnObstacle();
      const gap = this.phase === 0 ? 2.15 : this.phase === 1 ? 1.62 : this.phase === 2 ? 1.25 : 0.98;
      this.spawnT = gap * (0.85 + Math.random() * 0.3);
    }
    this.updateObstacles(dt);

    // Update Pursuer animation, stride pose switching, weaving, and footsteps!
    const isSprinting = this.phase >= 2 || this.womanSpeed > 9.5;
    this.womanX = lerp(this.womanX, this.playerX * 0.78, dt * (isSprinting ? 2.4 : 1.4));
    const stepRate = isSprinting ? 2.95 + (this.womanSpeed - 9.5) * 0.25 : 1.75 + (this.womanSpeed - 7.5) * 0.45;
    this.stridePhase += dt * stepRate * Math.PI;
    const stepSide = Math.sin(this.stridePhase) >= 0 ? 1 : -1;
    if (stepSide !== this.lastStepSide) {
      this.lastStepSide = stepSide;
      this.audio.playHeelStep(this.distance, clamp(this.womanX / 2.2, -0.7, 0.7), isSprinting);
    }

    if (isSprinting) {
      const idx = Math.floor(this.stridePhase / Math.PI) % 4;
      if (idx === 0) this.setWomanPose(this.runATex, false, "runA");
      else if (idx === 1) this.setWomanPose(this.runBTex, false, "runB");
      else if (idx === 2) this.setWomanPose(this.runATex, true, "runAm");
      else this.setWomanPose(this.runBTex, true, "runBm");
    } else {
      const idx = Math.floor(this.stridePhase / Math.PI) % 4;
      if (idx === 0) this.setWomanPose(this.walkATex, false, "walkA");
      else if (idx === 1) this.setWomanPose(this.walkBTex, true, "walkBm");
      else if (idx === 2) this.setWomanPose(this.walkATex, true, "walkAm");
      else this.setWomanPose(this.walkBTex, false, "walkB");
    }

    const bobY = Math.abs(Math.sin(this.stridePhase)) * (isSprinting ? 0.14 : 0.06);
    const swayX = Math.sin(this.stridePhase) * (isSprinting ? 0.08 : 0.04);
    this.womanGroup.position.set(this.womanX + swayX, bobY, -this.distance);
    // Subtle lean forward during sprinting
    this.womanMesh.rotation.z = Math.sin(this.stridePhase) * (isSprinting ? -0.05 : -0.02);

    // Ghost trail intensifies in Phase 3 & 4 when she hits scary speeds!
    const ghostTarget = this.phase === 3 ? 0.34 : this.phase === 2 ? 0.14 : 0;
    this.ghostMat.opacity = lerp(this.ghostMat.opacity, ghostTarget, dt * 4);
    this.ghostMat.map = this.womanMat.map;
    this.ghostMesh.position.set(-Math.sin(this.stridePhase) * 0.18, bobY * 0.4, -0.45 - this.phase * 0.1);

    // Update Gold-Stud glint sparkles pulsing across her leather jacket!
    const gPos = this.glintPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
    const gMat = this.glintPoints.material as THREE.PointsMaterial;
    const flashBoost = this.flashPct * 1.9;
    gMat.size = 0.22 + this.phase * 0.04 + flashBoost * 0.26;
    gMat.opacity = clamp(0.68 + 0.3 * Math.sin(t * 9) + flashBoost, 0, 1);
    for (let i = 0; i < this.glintPhases.length; i++) {
      const p = Math.sin(t * (4.5 + (i % 5) * 1.4) + this.glintPhases[i]);
      // Hide inactive studs cleanly behind camera so sparkles twinkle individually!
      const show = p > (this.flashPct > 0.2 ? -0.5 : 0.32);
      gPos.setXYZ(
        i,
        this.glintBasePositions[i * 3] + swayX * 0.3,
        this.glintBasePositions[i * 3 + 1],
        show ? 0.07 : -50
      );
    }
    gPos.needsUpdate = true;

    // Tint woman dynamically to match the real tunnel lights + torch flash!
    const redAmt = this.phase === 0 ? 0.12 : this.phase === 1 ? 0.32 : this.phase === 2 ? 0.48 : 0.72;
    const strobe = 0.5 + 0.5 * Math.sin(t * (4.2 + this.phase * 2.2));
    const r = clamp(0.84 + strobe * redAmt * 0.4 + this.flashPct * 0.9, 0, 1.5);
    const gCol = clamp(0.82 - strobe * redAmt * 0.22 + this.flashPct * 0.85, 0, 1.4);
    const bCol = clamp(0.80 - strobe * redAmt * 0.28 + this.flashPct * 0.8, 0, 1.4);
    this.womanMat.color.setRGB(r, gCol, bCol);
    this.reflectMat.color.setRGB(r * 0.52, gCol * 0.52, bCol * 0.56);
    this.reflectMat.map = this.womanMat.map;
    this.reflectMat.opacity = 0.18 + strobe * 0.12;

    // Audio pacing update
    const tension = clamp((1 - this.distance / MAX_DIST) * 0.8 + (this.phase / 3) * 0.35, 0, 1);
    this.audio.updateChase(dt, tension, this.phase, true);

    if (this.subtitle && this.elapsed > this.subtitleUntil) this.subtitle = null;

    // Trigger catch!
    if (this.distance <= CATCH_DIST) {
      this.catchingT = 0;
      this.audio.playGrab();
      this.subtitle = null;
      this.emitHud();
    }
  }

  private setWomanPose(tex: THREE.Texture, mirror: boolean, key: string): void {
    const id = key + (mirror ? "_m" : "");
    if (id === this.activePoseKey) return;
    this.activePoseKey = id;
    tex.repeat.set(mirror ? -1 : 1, 1);
    tex.offset.set(mirror ? 1 : 0, 0);
    this.womanMat.map = tex;
    this.womanMat.needsUpdate = true;
    this.reflectMat.map = tex;
    this.reflectMat.needsUpdate = true;
  }

  private spawnObstacle(): void {
    const kinds: ObsKind[] =
      this.phase === 0 ? ["drum", "cable", "barrier"] : ["drum", "barrier", "beam", "cable"];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const g = new THREE.Group();
    let lane = Math.floor(Math.random() * 3) - 1;
    let halfW = 0.56;
    let glowMat: THREE.MeshBasicMaterial | null = null;

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.58, metalness: 0.7 });

    if (kind === "drum") {
      // Cluster of rusted oil drums with emissive crimson warning ring
      const drumGeo = new THREE.CylinderGeometry(0.36, 0.38, 1.05, 12);
      const dm = new THREE.Mesh(drumGeo, new THREE.MeshStandardMaterial({ color: 0x5c2f24, roughness: 0.65, metalness: 0.55 }));
      dm.position.y = 0.525;
      g.add(dm);
      glowMat = new THREE.MeshBasicMaterial({ color: 0xff4228 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.032, 6, 16), glowMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.85;
      g.add(ring);
      halfW = 0.52;
    } else if (kind === "barrier") {
      // Low hazard-striped barricade spanning 2 lanes or center — clearly jumpable!
      lane = 0;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 0.24, 0.22),
        new THREE.MeshStandardMaterial({ map: this.hazardTex, roughness: 0.55 })
      );
      bar.position.y = 0.56;
      g.add(bar);
      for (const sx of [-1.5, 1.5]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.26), steelMat);
        leg.position.set(sx, 0.39, 0);
        g.add(leg);
      }
      glowMat = new THREE.MeshBasicMaterial({ color: 0xff9a2e });
      const led = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 0.25), glowMat);
      led.position.y = 0.7;
      g.add(led);
      halfW = 1.75;
    } else if (kind === "beam") {
      // Heavy overhead dropping steel shutter / warning beam — slide right underneath!
      lane = 0;
      const shutter = new THREE.Mesh(
        new THREE.BoxGeometry(TUNNEL_W - 0.3, 1.9, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x262926, roughness: 0.65, metalness: 0.78 })
      );
      shutter.position.y = 2.08; // clear slide gap underneath (bottom edge y = 1.13)
      g.add(shutter);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(TUNNEL_W - 0.3, 0.26, 0.32),
        new THREE.MeshStandardMaterial({ map: this.hazardTex, roughness: 0.5 })
      );
      stripe.position.y = 1.24;
      g.add(stripe);
      glowMat = new THREE.MeshBasicMaterial({ color: 0xff2b1e });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(TUNNEL_W - 0.3, 0.045, 0.33), glowMat);
      strip.position.y = 1.13;
      g.add(strip);
      halfW = TUNNEL_W / 2;
    } else {
      // Sparking high-voltage puddle cable coil — bright cyan electric glow, dodge or vault!
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 6, 14), steelMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 0.08;
      g.add(coil);
      glowMat = new THREE.MeshBasicMaterial({
        map: this.glowCyanTex,
        color: 0x24d2ff,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const arc = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.65), glowMat);
      arc.rotation.x = -Math.PI / 2;
      arc.position.y = 0.03;
      g.add(arc);
      halfW = 0.6;
    }

    // Spawn cleanly ahead in the tunnel BETWEEN her and your feet so you ALWAYS see her AND the obstacle!
    const x = lane * LANE_OFFSET;
    const z = -Math.min(this.distance + 4.5, 22);
    g.position.set(x, 0, z);
    this.scene.add(g);
    this.obstacles.push({ kind, mesh: g, lane, x, z, halfW, hit: false, passed: false, warned: false, glowMat });
  }

  private updateObstacles(dt: number): void {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.z += (this.playerSpeed + 0.9) * dt;
      o.mesh.position.z = o.z;
      if (o.glowMat) {
        const pulse = 0.62 + 0.38 * Math.sin(this.elapsed * 14 + i);
        if (o.kind === "cable") {
          o.glowMat.color.setRGB(0.28 + pulse * 0.35, 0.72 + pulse * 0.28, 1.0);
          o.glowMat.opacity = 0.45 + pulse * 0.45;
        } else if (o.kind === "barrier") {
          o.glowMat.color.setRGB(1.0 * pulse, 0.56 * pulse, 0.14 * pulse);
        } else {
          o.glowMat.color.setRGB(1.0 * pulse, 0.18 * pulse, 0.12 * pulse);
        }
      }

      // Check collision as hazard sweeps under runner camera (z near 0.6..1.5)
      if (!o.hit && o.z > 0.45 && o.z < 1.35) {
        const inX = Math.abs(this.playerX - o.x) < o.halfW + 0.24;
        if (inX) {
          let dodgedClean = false;
          if ((o.kind === "barrier" || o.kind === "cable") && this.playerY > 0.42) dodgedClean = true;
          if (o.kind === "beam" && this.slideT > 0.05) dodgedClean = true;
          if (dodgedClean) {
            if (!o.passed) {
              o.passed = true;
              this.dodged++;
            }
          } else {
            o.hit = true;
            this.stumbles++;
            this.hitStopT = 0.05;
            this.hurtPct = 1.0;
            this.shakeAmp = 0.24;
            this.distance = Math.max(CATCH_DIST + 0.05, this.distance - 1.9);
            this.audio.playStumble();
            this.spawnSparks(this.playerX, 0.9, 0.4, 18);
            this.say(this.stumbles >= 2 ? "She's right on your heels!" : "Stumbled! Recover!", 1.8);
          }
        }
      }

      if (o.z > 3.6) {
        if (!o.hit && !o.passed) this.dodged++;
        this.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }
  }

  private getIncomingWarning(): "left" | "right" | "vault" | "slide" | null {
    let best: Obstacle | null = null;
    for (const o of this.obstacles) {
      if (o.hit || o.passed || o.z < -11.5 || o.z > 0.4) continue;
      if (!best || o.z > best.z) best = o;
    }
    if (!best) return null;
    if (best.kind === "beam") return "slide";
    if (best.kind === "barrier") return "vault";
    if (Math.abs(this.playerX - best.x) < best.halfW + 0.35) {
      return best.x >= 0 ? "left" : "right";
    }
    return null;
  }

  private spawnSparks(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.sparks.push({
        x, y, z,
        vx: (Math.random() - 0.5) * 4.5,
        vy: Math.random() * 3.8 + 0.5,
        vz: Math.random() * 5.0 + 1.0,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.35,
      });
    }
    if (this.sparks.length > 90) this.sparks.splice(0, this.sparks.length - 90);
  }

  private spawnSteamBurst(count: number, zCenter: number): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.smokeTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        color: new THREE.Color(this.phase >= 2 ? 0xd9c2c0 : 0xcad8d5),
      });
      const sp = new THREE.Sprite(mat);
      const scale = 1.6 + Math.random() * 2.2;
      sp.scale.set(scale, scale * 0.85, 1);
      sp.position.set(
        (Math.random() - 0.5) * (TUNNEL_W - 0.6),
        0.5 + Math.random() * 1.9,
        zCenter + (Math.random() - 0.5) * 4.2
      );
      this.scene.add(sp);
      this.steamSprites.push({
        sp,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0.4 + Math.random() * 0.9,
        vz: 2.2 + Math.random() * 2.5,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.1,
      });
    }
  }

  private updateParticles(dt: number): void {
    // Sparks
    const sPos = this.sparkPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < this.sparks.length; i++) {
      const p = this.sparks[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 9.5 * dt;
      if (p.y < 0.04) {
        p.y = 0.04;
        p.vy *= -0.35;
      }
      sPos.setXYZ(i, p.x, p.y, p.z);
    }
    for (let i = this.sparks.length; i < 90; i++) sPos.setXYZ(i, 0, -999, 0);
    this.sparks = this.sparks.filter((p) => p.life < p.maxLife);
    sPos.needsUpdate = true;

    // Steam clouds
    for (let i = this.steamSprites.length - 1; i >= 0; i--) {
      const s = this.steamSprites[i];
      s.life += dt;
      s.sp.position.x += s.vx * dt;
      s.sp.position.y += s.vy * dt;
      s.sp.position.z += (s.vz + this.playerSpeed * 0.45) * dt;
      s.sp.scale.multiplyScalar(1 + dt * 0.55);
      const u = s.life / s.maxLife;
      (s.sp.material as THREE.SpriteMaterial).opacity = Math.sin(Math.min(1, u) * Math.PI) * 0.5;
      if (u >= 1) {
        this.scene.remove(s.sp);
        (s.sp.material as THREE.SpriteMaterial).dispose();
        this.steamSprites.splice(i, 1);
      }
    }
  }

  private clearObstacles(): void {
    for (const o of this.obstacles) this.scene.remove(o.mesh);
    this.obstacles = [];
  }

  private clearSteam(): void {
    for (const s of this.steamSprites) {
      this.scene.remove(s.sp);
      (s.sp.material as THREE.SpriteMaterial).dispose();
    }
    this.steamSprites = [];
  }

  // ------------------------------------------------------------------ rendering

  private renderScene(): void {
    const t = this.elapsed;

    // Flickering overhead fluorescent tubes (blow out harder in Phase 3!)
    for (let i = 0; i < this.tubeMaterials.length; i++) {
      const n = Math.sin(t * (7 + i * 2.1) + i * 3.7) * Math.sin(t * 23 + i);
      const out = this.phase === 3 ? n > 0.2 : n > 0.72;
      this.tubeMaterials[i].color.setHex(out ? 0x162224 : this.phase === 3 ? 0x6ea6ad : 0xcbf1f6);
    }

    // Sweeping red emergency alarm beacons (wake up in Phase 1, blaze in Phase 3!)
    for (const b of this.beaconLights) {
      const pulse = 0.5 + 0.5 * Math.sin(t * (2.6 + this.phase * 2.3) + b.seed);
      const strength = this.phase === 0 ? 0.25 : this.phase === 1 ? 0.65 : this.phase === 2 ? 0.9 : 1.35;
      b.glow.material.opacity = clamp(0.18 + pulse * 0.58 * strength, 0, 0.95);
      b.light.intensity = pulse * 6.5 * strength;
    }

    // Dynamic lights hugging the woman & player's fleeing torch
    this.womanLight.position.set(this.womanX, 2.2, -this.distance + 1.4);
    this.womanLight.intensity = 2.0 + this.flashPct * 12.0;
    this.womanRim.position.set(this.womanX * 0.6, 2.5, -this.distance - 1.5);
    this.womanRim.intensity = (2.8 + this.phase * 1.4) * (0.65 + 0.35 * Math.sin(t * (4 + this.phase * 2)));

    // Camera handheld panic bob, slide dip, vault rise, FOV stretch during sprint!
    const bobFreq = 9.5 + (this.playerSpeed - 7) * 1.4;
    const bobY = this.playerY > 0.05 || this.slideT > 0 ? 0 : Math.sin(t * bobFreq) * 0.058;
    const bobX = Math.cos(t * bobFreq * 0.5) * 0.032;
    const slideDrop = this.slideT > 0 ? 0.72 * Math.sin(Math.min(1, this.slideT / 0.56) * Math.PI) : 0;
    const shakeX = (Math.random() - 0.5) * this.shakeAmp;
    const shakeY = (Math.random() - 0.5) * this.shakeAmp;

    const introPull = this.introT < 1.3 ? (1 - this.introT / 1.3) * 1.5 : 0;
    const camY = Math.max(0.55, 1.36 + this.playerY * 0.85 - slideDrop + bobY + shakeY);
    this.camera.position.set(this.playerX * 0.86 + bobX + shakeX, camY, 1.45 - introPull * 0.2);

    // Slight bank tilt when weaving + looking right down the tunnel at HER!
    const targetLookX = lerp(this.playerX * 0.35, this.womanX, 0.55);
    const targetLookY = this.catchingT >= 0 ? 1.58 : 1.18 + this.playerY * 0.25 - slideDrop * 0.3;
    this.camera.lookAt(targetLookX, targetLookY, -Math.max(4, this.distance));
    this.camera.rotation.z = -this.playerVx * 0.014 + Math.sin(t * bobFreq * 0.5) * 0.012;

    const baseFov = this.camera.aspect < 0.85 ? 78 : 62;
    const targetFov = baseFov + this.phase * 3.8 + (this.surgeBoostT > 0 ? 4.5 : 0) + this.hurtPct * 5.0;
    this.camera.fov = lerp(this.camera.fov, targetFov, 0.14);
    this.camera.updateProjectionMatrix();

    // Fog breathes crimson as Phase 3 hits
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.setHex(this.phase === 3 ? 0x1a0808 : this.phase === 2 ? 0x110a0a : 0x070b0b);
    fog.density = 0.032 + this.phase * 0.005;

    this.playerTorch.position.set(this.playerX, camY + 0.15, 0.8);
    this.playerTorch.intensity = 3.8 + this.flashPct * 14.0;

    this.renderer.render(this.scene, this.camera);
  }

  private emitHud(): void {
    this.onHud({
      elapsed: this.elapsed,
      distanceRun: Math.round(this.scrollZ),
      distance: Math.max(0, this.distance),
      maxDistance: MAX_DIST,
      phase: this.phase,
      phaseName: PHASE_NAMES[this.phase],
      speedKmh: Math.round(this.womanSpeed * 3.4),
      playerX: this.playerX,
      stamina: this.stamina,
      steamLeft: this.steamLeft,
      flashCd: clamp(this.flashCd / 4.6, 0, 1),
      flashPct: this.flashPct,
      steamPct: this.steamPct,
      hurtPct: this.hurtPct,
      subtitle: this.subtitle && this.elapsed <= this.subtitleUntil ? this.subtitle : null,
      subtitleKey: this.subtitleKey,
      incoming: this.getIncomingWarning(),
      paused: this.paused,
      muted: this.audio.isMuted(),
      touch: this.isTouch,
      introActive: this.introT < 1.0,
      danger: clamp(1 - (this.distance - CATCH_DIST) / (MAX_DIST - CATCH_DIST), 0, 1),
    });
  }
}
