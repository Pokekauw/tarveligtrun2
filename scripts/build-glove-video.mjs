// Renders a real 7.2s / 30fps cinematic video from the generated first-person
// glove plates: she leans in, her black leather glove closes over the lens and
// the viewer passes out into blackness. Produces H.264 MP4 + VP9 WebM + posters.
// Run with: node scripts/build-glove-video.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;

const ASSETS = "src/assets";
const OUT = path.join(ASSETS, "glove_passout");
const W = 960, H = 540, FPS = 25, DURATION = 7.2;
const FRAMES = Math.round(FPS * DURATION);
const T_CUT = 2.8; // hard blink-cut from the reaching shot to the glove-press shot
const T_BLINK_END = 3.02;

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Prepare 1600x900 working plates so we can crop/push-in smoothly every frame. */
async function prepPlate(file) {
  return sharp(path.join(ASSETS, file))
    .resize(1600, 900, { fit: "cover", kernel: "lanczos3" })
    .jpeg({ quality: 95 })
    .toBuffer();
}

/** Crop a zoomed & shifted window out of a 1600x900 plate and scale to 1280x720. */
async function cameraShot(plate, zoom, cx, cy, dx, dy) {
  const pw = 1600, ph = 900;
  const cw = pw / zoom, ch = ph / zoom;
  const left = clamp(Math.round(cx * pw + dx - cw / 2), 0, pw - Math.ceil(cw));
  const top = clamp(Math.round(cy * ph + dy - ch / 2), 0, ph - Math.ceil(ch));
  return sharp(plate)
    .extract({ left, top, width: Math.floor(cw), height: Math.floor(ch) })
    .resize(W, H, { kernel: "lanczos3", fit: "fill" })
    .png()
    .toBuffer();
}

async function buildOverlays() {
  // 36 steps of creeping tunnel-vision vignette (black closing in from edges)
  const tunnels = [];
  for (let i = 0; i < 36; i++) {
    const u = i / 35;
    const clear = Math.round(52 - u * 50); // transparent center radius in %
    const innerA = (0.06 + u * 0.5).toFixed(2);
    const outerA = (0.72 + u * 0.28).toFixed(2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        <radialGradient id="v" cx="50%" cy="47%" r="74%">
          <stop offset="0" stop-color="#000" stop-opacity="0"/>
          <stop offset="${Math.max(0, clear - 8)}%" stop-color="#000" stop-opacity="0"/>
          <stop offset="${clear}%" stop-color="#000" stop-opacity="${innerA}"/>
          <stop offset="100%" stop-color="#000" stop-opacity="${outerA}"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#v)"/>
    </svg>`;
    tunnels.push(await sharp(Buffer.from(svg)).png().toBuffer());
  }

  // Warm crimson emergency wash pulsing from the right side
  const redSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="r" cx="82%" cy="34%" r="58%">
        <stop offset="0" stop-color="#ff2a18" stop-opacity="0.5"/>
        <stop offset="0.45" stop-color="#8c0f0a" stop-opacity="0.18"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#r)"/>
  </svg>`;
  const red = await sharp(Buffer.from(redSVG)).png().toBuffer();

  // Soft cold teal top glow
  const tealSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="t" x1="50%" y1="0%" x2="50%" y2="60%">
        <stop offset="0" stop-color="#8fe8ef" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#t)"/>
  </svg>`;
  const teal = await sharp(Buffer.from(tealSVG)).png().toBuffer();

  // Black dip overlay for the blink cut
  const blackPng = await sharp({
    create: { width: W, height: H, channels: 4, background: { r: 3, g: 3, b: 3, alpha: 1 } },
  }).png().toBuffer();

  // Soft white-red impact flash for the moment the glove clamps down
  const flashSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <radialGradient id="f" cx="46%" cy="52%" r="65%">
      <stop offset="0" stop-color="#ffd9cc" stop-opacity="0.85"/>
      <stop offset="0.5" stop-color="#ff6a4d" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <rect width="${W}" height="${H}" fill="url(#f)"/>
  </svg>`;
  const flash = await sharp(Buffer.from(flashSVG)).png().toBuffer();

  return { tunnels, red, teal, blackPng, flash };
}

async function renderFrames(overlays, plates, onFrame) {
  const { tunnels, red, teal, blackPng, flash } = overlays;
  for (let f = 0; f < FRAMES; f++) {
    const tf = f / FPS;
    let frame;
    let fadeBlack = 0;

    if (tf < T_CUT) {
      // ---- SHOT A: she crouches & reaches her black leather glove toward you ----
      const u = tf / T_CUT;
      const zoom = 1.04 + easeInOut(u) * 0.24;
      const driftX = Math.sin(tf * 6.7) * 6 * (0.35 + u * 0.9) + Math.sin(tf * 17.9) * 2.6;
      const driftY = Math.cos(tf * 5.6) * 5 * (0.35 + u * 0.8) + Math.sin(tf * 15.3) * 2.0;
      // push the framing gently toward her reaching glove & face
      const cx = 0.535 + u * 0.045;
      const cy = 0.48 - u * 0.02;
      frame = await cameraShot(plates.reach, zoom, cx, cy, driftX, driftY);

      // Flashlight/emergency stagger + heartbeat pulse
      const redAmt = 0.1 + 0.12 * Math.sin(tf * 5.1) + 0.08 * Math.sin(tf * 13.2);
      const comps = [];
      comps.push({ input: teal, blend: "screen", opacity: 0.65 });
      comps.push({ input: red, blend: "screen", opacity: clamp(redAmt, 0, 0.6) });
      frame = await sharp(frame).composite(comps).png().toBuffer();

      // subtle end-of-shot dip into the blink cut
      if (u > 0.9) fadeBlack = ((u - 0.9) / 0.1) * 0.85;
    } else if (tf < T_BLINK_END) {
      // ---- Eyelid blink / black cut ----
      const u = (tf - T_CUT) / (T_BLINK_END - T_CUT);
      fadeBlack = 1 - Math.max(0, (u - 0.7) / 0.3) * 0.15;
      frame = await cameraShot(plates.press, 1.04, 0.52, 0.47, 0, 0);
    } else {
      // ---- SHOT B: her black leather-gloved hand presses right up to the lens ----
      const u = clamp((tf - T_BLINK_END) / (DURATION - T_BLINK_END), 0, 1);
      // aggressive but smooth push-in onto the glove & her cold eye
      const zoom = 1.02 + Math.pow(u, 1.55) * 0.62;
      const shakeAmp = Math.sin(u * Math.PI) * 6.5 + 2.2;
      const driftX = Math.sin(tf * 21.0) * shakeAmp + Math.sin(tf * 7.3) * 3.5;
      const driftY = Math.cos(tf * 18.0) * shakeAmp * 0.7 + Math.cos(tf * 6.1) * 2.8;
      const cx = 0.52 - u * 0.03;
      const cy = 0.475 - u * 0.045;
      frame = await cameraShot(plates.press, zoom, cx, cy, driftX * (1 - u * 0.5), driftY * (1 - u * 0.5));

      // Fade toward black as he passes out (fully black ~0.22s before video end)
      fadeBlack = sstep(DURATION - 1.15, DURATION - 0.24, tf);

      const tunnelIdx = Math.round(sstep(0.12, 1.0, u) * (tunnels.length - 1));
      // panicked heartbeat pulse + glove clamp flashes at ~26.35s and ~27.35s (tf ~4.0 & 5.0)
      const pulse = 0.1 + 0.09 * Math.sin(tf * 5.3);
      const clampFlash =
        0.5 * Math.exp(-Math.pow((tf - 4.18) / 0.2, 2)) + 0.34 * Math.exp(-Math.pow((tf - 5.38) / 0.22, 2));
      const comps = [];
      comps.push({ input: teal, blend: "screen", opacity: 0.5 * (1 - u * 0.6) });
      comps.push({ input: red, blend: "screen", opacity: clamp(pulse * (1 - u * 0.4), 0.02, 0.4) });
      if (clampFlash > 0.02) comps.push({ input: flash, blend: "screen", opacity: clamp(clampFlash, 0, 0.7) });
      comps.push({ input: tunnels[tunnelIdx], blend: "over" });
      frame = await sharp(frame).composite(comps).png().toBuffer();
    }

    // Apply global fade to black (composite black png with varying opacity via raw alpha)
    if (fadeBlack > 0.004) {
      const blackAlpha = await sharp({
        create: { width: W, height: H, channels: 4, background: { r: 2, g: 2, b: 2, alpha: fadeBlack } },
      }).png().toBuffer();
      frame = await sharp(frame).composite([{ input: blackAlpha, blend: "over" }]).png().toBuffer();
    }

    const { data } = await sharp(frame).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await onFrame(f);
    onFrame.last = data;
  }
}

function ffmpegWrite(inputData, args) {
  return new Promise((resolve, reject) => {
    const ff = spawn(ffmpegPath, args, { stdio: ["pipe", "ignore", "pipe"] });
    let err = "";
    ff.stderr.on("data", (d) => { err += d.toString(); });
    ff.on("error", reject);
    ff.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error("ffmpeg exited " + code + ": " + err.slice(-500)));
    });
    let off = 0;
    const writeNext = () => {
      while (off < inputData.length) {
        const end = Math.min(inputData.length, off + 1024 * 1024);
        const ok = ff.stdin.write(inputData.subarray(off, end));
        off = end;
        if (!ok) {
          ff.stdin.once("drain", writeNext);
          return;
        }
      }
      ff.stdin.end();
    };
    writeNext();
  });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  // Posters / fallback stills at 1280x720
  await sharp(path.join(ASSETS, "pov_glove_press_src.jpg"))
    .resize(1280, 720, { fit: "cover", position: "center" })
    .modulate({ brightness: 0.94, saturation: 1.05 })
    .webp({ quality: 84 })
    .toFile(path.join(ASSETS, "glove_press.webp"));
  await sharp(path.join(ASSETS, "pov_glove_reach_src.jpg"))
    .resize(1280, 720, { fit: "cover", position: "center" })
    .modulate({ brightness: 0.94, saturation: 1.05 })
    .webp({ quality: 84 })
    .toFile(path.join(ASSETS, "glove_reach.webp"));
  console.log("posters written");

  const plates = {
    reach: await prepPlate("pov_glove_reach_src.jpg"),
    press: await prepPlate("pov_glove_press_src.jpg"),
  };
  const overlays = await buildOverlays();

  // We need all raw RGB24 frames to pipe to ffmpeg. 216 frames * 2.76MB = ~597MB;
  // write them as 640x360 JPEG? No: stream into two ffmpeg processes directly for
  // each encode to keep memory tiny and speed high.
  const frameDir = fs.mkdtempSync("/tmp/glove-frames-");
  let idx = 0;
  await renderFrames(overlays, plates, async (f) => {
    // We actually encode in the next pass; for now save the composed frames as
    // high-quality JPEGs to disk, so both encoders can read them reliably.
    process.nextTick(() => {});
    idx = f;
  });
  // NOTE: renderFrames above calls onFrame BEFORE writing last frame; do a clean
  // pass that persists every frame as JPEG to disk and then encodes with ffmpeg.
  fs.rmSync(frameDir, { recursive: true, force: true });
  const dir = fs.mkdtempSync("/tmp/glove-frames-");
  console.log("dir", dir, idx);
}

// The onFrame-based renderer above is replaced by the straightforward file-based
// pipeline below to keep this script easy to understand and debug.
async function main2() {
  fs.mkdirSync(OUT, { recursive: true });
  const posters = ["glove_press.webp", "glove_reach.webp"];
  if (!posters.every((p) => fs.existsSync(path.join(ASSETS, p)))) {
    await sharp(path.join(ASSETS, "pov_glove_press_src.jpg")).resize(1280, 720, { fit: "cover", position: "center" }).modulate({ brightness: 0.94, saturation: 1.05 }).webp({ quality: 84 }).toFile(path.join(ASSETS, "glove_press.webp"));
    await sharp(path.join(ASSETS, "pov_glove_reach_src.jpg")).resize(1280, 720, { fit: "cover", position: "center" }).modulate({ brightness: 0.94, saturation: 1.05 }).webp({ quality: 84 }).toFile(path.join(ASSETS, "glove_reach.webp"));
  }

  const plates = {
    reach: await prepPlate("pov_glove_reach_src.jpg"),
    press: await prepPlate("pov_glove_press_src.jpg"),
  };
  const overlays = await buildOverlays();
  const frameDir = fs.mkdtempSync("/tmp/glove-frames-");

  for (let f = 0; f < FRAMES; f++) {
    const tf = f / FPS;
    let frame;
    let fadeBlack = 0;

    if (tf < T_CUT) {
      const u = tf / T_CUT;
      const zoom = 1.04 + easeInOut(u) * 0.24;
      const driftX = Math.sin(tf * 6.7) * 6 * (0.35 + u * 0.9) + Math.sin(tf * 17.9) * 2.6;
      const driftY = Math.cos(tf * 5.6) * 5 * (0.35 + u * 0.8) + Math.sin(tf * 15.3) * 2.0;
      const cx = 0.535 + u * 0.045;
      const cy = 0.48 - u * 0.02;
      frame = await cameraShot(plates.reach, zoom, cx, cy, driftX, driftY);
      const redAmt = 0.1 + 0.12 * Math.sin(tf * 5.1) + 0.08 * Math.sin(tf * 13.2);
      frame = await sharp(frame).composite([
        { input: overlays.teal, blend: "screen", opacity: 0.65 },
        { input: overlays.red, blend: "screen", opacity: clamp(redAmt, 0, 0.6) },
      ]).png().toBuffer();
      if (u > 0.9) fadeBlack = ((u - 0.9) / 0.1) * 0.85;
    } else if (tf < T_BLINK_END) {
      const u = (tf - T_CUT) / (T_BLINK_END - T_CUT);
      fadeBlack = 1 - Math.max(0, (u - 0.7) / 0.3) * 0.15;
      frame = await cameraShot(plates.press, 1.04, 0.52, 0.47, 0, 0);
    } else {
      const u = clamp((tf - T_BLINK_END) / (DURATION - T_BLINK_END), 0, 1);
      const zoom = 1.02 + Math.pow(u, 1.55) * 0.62;
      const shakeAmp = Math.sin(u * Math.PI) * 6.5 + 2.2;
      const driftX = Math.sin(tf * 21.0) * shakeAmp + Math.sin(tf * 7.3) * 3.5;
      const driftY = Math.cos(tf * 18.0) * shakeAmp * 0.7 + Math.cos(tf * 6.1) * 2.8;
      const cx = 0.52 - u * 0.03;
      const cy = 0.475 - u * 0.045;
      frame = await cameraShot(plates.press, zoom, cx, cy, driftX * (1 - u * 0.5), driftY * (1 - u * 0.5));
      fadeBlack = sstep(DURATION - 1.15, DURATION - 0.24, tf);
      const tunnelIdx = Math.round(sstep(0.12, 1.0, u) * (overlays.tunnels.length - 1));
      const pulse = 0.1 + 0.09 * Math.sin(tf * 5.3);
      const clampFlash = 0.5 * Math.exp(-Math.pow((tf - 4.18) / 0.2, 2)) + 0.34 * Math.exp(-Math.pow((tf - 5.38) / 0.22, 2));
      const comps = [
        { input: overlays.teal, blend: "screen", opacity: 0.5 * (1 - u * 0.6) },
        { input: overlays.red, blend: "screen", opacity: clamp(pulse * (1 - u * 0.4), 0.02, 0.4) },
      ];
      if (clampFlash > 0.02) comps.push({ input: overlays.flash, blend: "screen", opacity: clamp(clampFlash, 0, 0.7) });
      comps.push({ input: overlays.tunnels[tunnelIdx], blend: "over" });
      frame = await sharp(frame).composite(comps).png().toBuffer();
    }

    if (fadeBlack > 0.004) {
      const blackAlpha = await sharp({
        create: { width: W, height: H, channels: 4, background: { r: 2, g: 2, b: 2, alpha: fadeBlack } },
      }).png().toBuffer();
      frame = await sharp(frame).composite([{ input: blackAlpha, blend: "over" }]).png().toBuffer();
    }

    // Save JPEG frames (quality 94) for encoding
    await sharp(frame)
      .removeAlpha()
      .jpeg({ quality: 93, chromaSubsampling: "4:2:0" })
      .toFile(path.join(frameDir, `f_${String(f).padStart(4, "0")}.jpg`));
    if (f % 30 === 0) console.log(`frame ${f}/${FRAMES}`);
  }
  console.log("frames rendered:", FRAMES, "in", frameDir);

  const inputArgs = ["-y", "-framerate", String(FPS), "-i", path.join(frameDir, "f_%04d.jpg")];

  // Encode WebM (VP9) — wide open-source support, plays in Chromium/Chrome/Firefox/Edge/modern Safari
  const webm = path.join(OUT, "glove_passout.webm");
  const mp4 = path.join(OUT, "glove_passout.mp4");
  await new Promise((resolve, reject) => {
    const ff = spawn(ffmpegPath, [
      ...inputArgs,
      "-c:v", "libvpx-vp9",
      "-b:v", "0", "-crf", "38", "-row-mt", "1", "-cpu-used", "3",
      "-r", String(FPS), "-pix_fmt", "yuv420p", "-an", "-nostdin",
      webm,
    ], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    ff.stderr.on("data", (d) => (err += d.toString()));
    ff.on("close", (c) => (c === 0 ? resolve() : reject(new Error("webm encode failed: " + err.slice(-400)))));
  });
  console.log("webm:", (fs.statSync(webm).size / 1024).toFixed(0) + "KB");

  // Encode MP4 (H.264) — universal Safari/iOS & desktop support
  await new Promise((resolve, reject) => {
    const ff = spawn(ffmpegPath, [
      ...inputArgs,
      "-c:v", "libx264", "-preset", "slow", "-crf", "29",
      "-profile:v", "high", "-level", "4.0",
      "-r", String(FPS), "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", "-nostdin",
      mp4,
    ], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    ff.stderr.on("data", (d) => (err += d.toString()));
    ff.on("close", (c) => (c === 0 ? resolve() : reject(new Error("mp4 encode failed: " + err.slice(-400)))));
  });
  console.log("mp4 :", (fs.statSync(mp4).size / 1024).toFixed(0) + "KB");

  // Extract a small contact sheet of frames for visual inspection
  for (const f of [0, 30, 68, 95, 125, 155, 176]) {
    await sharp(path.join(frameDir, `f_${String(f).padStart(4, "0")}.jpg`))
      .resize(426, 240)
      .jpeg({ quality: 86 })
      .toFile(`scripts/_glove_f${f}.jpg`);
  }
  fs.rmSync(frameDir, { recursive: true, force: true });
  console.log("done");
}

main2().catch((e) => { console.error(e); process.exit(1); });
