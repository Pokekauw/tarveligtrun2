// Processes all generated plates into crisp, game-ready sprites, PBR normal/roughness
// maps, and seamlessly color-graded cutscene frames.
// Run with: node scripts/process-chase-assets.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const DIR = "src/assets";
const src = (n) => path.join(DIR, n);

async function keyStudioSprite(inName, outName, targetH = 760, maxInnerGapArea = 90) {
  const input = src(inName);
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const px = new Uint8ClampedArray(data);

  const isBgWhite = (i) => {
    const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    return mn >= 232 && mx - mn <= 26;
  };

  // 1. Flood fill pure white studio backdrop from all image borders.
  const bg = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (bg[i]) return;
    if (!isBgWhite(i)) return;
    bg[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const i = stack.pop();
    const x = i % w, y = (i / w) | 0;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }

  // 2. Remove enclosed white studio gaps (between legs, hair strands, arms).
  // Keep small isolated highlights (teeth / eye whites stay untouched).
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (bg[s] || seen[s] || !isBgWhite(s)) continue;
    // Skip eye/teeth zone only for small pockets; large pockets (> maxInnerGapArea) are background.
    const st = [s], comp = [];
    seen[s] = 1;
    let minY = h, maxY = 0;
    while (st.length) {
      const c = st.pop();
      comp.push(c);
      const x = c % w, y = (c / w) | 0;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (!bg[ni] && !seen[ni] && isBgWhite(ni)) {
          seen[ni] = 1;
          st.push(ni);
        }
      }
    }
    const isFaceZone = minY < h * 0.28 && maxY < h * 0.30;
    const threshold = isFaceZone ? 650 : maxInnerGapArea;
    if (comp.length >= threshold) {
      for (const c of comp) bg[c] = 1;
    }
  }

  // 3. Soft edge alpha + white-spill decontamination (2px fringe pass).
  const distToBg = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (bg[i]) continue;
      let hit = 0;
      for (let dy = -2; dy <= 2 && !hit; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          if (bg[ny * w + nx]) {
            hit = Math.max(Math.abs(dx), Math.abs(dy));
            break;
          }
        }
      }
      distToBg[i] = hit;
    }
  }

  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const i = idx * 4;
      if (bg[idx]) {
        px[i + 3] = 0;
        continue;
      }
      const d = distToBg[idx];
      let a = 1;
      if (d > 0) {
        const r = px[i], g = px[i + 1], b = px[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const mn = Math.min(r, g, b);
        if (d === 1) {
          a = Math.max(0.06, Math.min(1, (248 - mn) / 56));
          // Stronger un-premultiply on bright edge fringe (kills white hair halo!)
          if (lum > 140) {
            const k = Math.max(0.18, a);
            px[i] = Math.max(0, Math.min(255, (r - (1 - k) * 255) / k));
            px[i + 1] = Math.max(0, Math.min(255, (g - (1 - k) * 255) / k));
            px[i + 2] = Math.max(0, Math.min(255, (b - (1 - k) * 255) / k));
          }
          // Subtle darkening of extreme white edge pixels so she sits inside dark tunnel lighting
          if (lum > 195 && a < 0.85) {
            px[i] = Math.round(px[i] * 0.78);
            px[i + 1] = Math.round(px[i + 1] * 0.78);
            px[i + 2] = Math.round(px[i + 2] * 0.76);
          }
        } else if (lum > 225) {
          a = Math.max(0.35, Math.min(1, (254 - mn) / 38));
        }
      }
      px[i + 3] = Math.round(a * 255);
      if (a > 0.35) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Slight contrast & richness boost so the leather shines and gold studs pop!
  const pad = 8;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1, ch = maxY - minY + 1;

  // Center figure into a consistent aspect frame with feet cleanly near bottom.
  const resized = await sharp(Buffer.from(px), { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cw, height: ch })
    .resize({ height: targetH, kernel: "lanczos3" })
    .modulate({ brightness: 0.94, saturation: 1.08 })
    .png()
    .toBuffer({ resolveWithObject: true });

  // Fit all sprites onto the same normalized width so pose switches never shift scale weirdly
  const frameW = Math.max(resized.info.width, 520);
  const canvas = await sharp({
    create: { width: frameW, height: targetH + 8, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{
      input: resized.data,
      left: Math.round((frameW - resized.info.width) / 2),
      top: 4,
    }])
    .webp({ quality: 84, alphaQuality: 90, effort: 6 })
    .toBuffer();

  fs.writeFileSync(src(outName), canvas);
  console.log(`sprite ${outName.padEnd(20)} bbox ${cw}x${ch} -> ${frameW}x${targetH + 8} (${(canvas.length / 1024).toFixed(0)}KB)`);
  return { w: frameW, h: targetH + 8, raw: Buffer.from(px), sw: w, sh: h };
}

/** Generate a seamless Sobel normal map from any tiling grayscale/color plate. */
async function buildNormalMap(inName, outName, strength = 2.8, size = 512) {
  const { data } = await sharp(src(inName))
    .resize(size, size, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const h = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) h[i] = data[i] / 255;
  const sample = (x, y) => h[(((y % size) + size) % size) * size + (((x % size) + size) % size)];
  const out = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1), t = sample(x, y - 1), tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y), r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1), b = sample(x, y + 1), br = sample(x + 1, y + 1);
      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const inv = 1 / Math.hypot(dx, dy, dz);
      const idx = (y * size + x) * 3;
      out[idx] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
    }
  }
  const buf = await sharp(out, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 82 })
    .toBuffer();
  fs.writeFileSync(src(outName), buf);
  console.log(`normal ${outName.padEnd(20)} ${size}x${size} (${(buf.length / 1024).toFixed(0)}KB)`);
}

/** Generate a realistic wet puddle roughness map (dark = mirror wet puddle, bright = damp concrete). */
async function buildFloorRoughness(inName, outName, size = 512) {
  const { data } = await sharp(src(inName))
    .resize(size, size, { fit: "fill" })
    .grayscale()
    .blur(1.2)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const v = data[i] / 255;
      // Add smooth organic puddle pools using low-freq periodic waves so it tiles seamlessly.
      const wx = (x / size) * Math.PI * 2;
      const wy = (y / size) * Math.PI * 2;
      const pool =
        0.5 +
        0.26 * Math.sin(wx + 0.4) * Math.cos(wy - 0.3) +
        0.18 * Math.sin(2 * wx - wy + 1.2) +
        0.12 * Math.cos(wx + 2 * wy);
      // Darker concrete areas + puddle zones become glossy wet mirror patches (roughness ~0.08–0.22).
      let r = 0.52 * v + 0.35 * pool;
      r = Math.max(0.06, Math.min(0.88, r < 0.48 ? r * 0.25 : 0.26 + (r - 0.48) * 1.15));
      out[i] = Math.round(r * 255);
    }
  }
  const rgb = Buffer.alloc(size * size * 3);
  for (let i = 0; i < size * size; i++) {
    rgb[i * 3] = out[i];
    rgb[i * 3 + 1] = out[i];
    rgb[i * 3 + 2] = out[i];
  }
  const buf = await sharp(rgb, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 84 })
    .toBuffer();
  fs.writeFileSync(src(outName), buf);
  console.log(`rough  ${outName.padEnd(20)} ${size}x${size} (${(buf.length / 1024).toFixed(0)}KB)`);
}

/** Build a dramatic crimson-lit extreme close-up evil laugh frame from woman_run_b_src.png
 *  composited seamlessly over the blurred red-lit underground corridor so the ending laugh
 *  alternates cinematically between close-up smirk (caught.jpg) and wide manic laugh! */
async function buildEvilLaughCloseUp(rawSprite, sw, sh) {
  const W = 1280, H = 720;
  // Background: heavily blurred, crimson-shifted underground tunnel plate.
  const bg = await sharp(src("scene_01_grab.jpg"))
    .resize(W, H, { fit: "cover" })
    .blur(18)
    .modulate({ brightness: 0.34, saturation: 1.4 })
    .tint({ r: 190, g: 38, b: 36 })
    .toBuffer();

  // Crop upper chest, face, hair, and reaching hand of her wide-open laughing pose!
  const cropLeft = Math.round(sw * 0.14);
  const cropTop = Math.round(sh * 0.04);
  const cropW = Math.round(sw * 0.78);
  const cropH = Math.round(sh * 0.44);

  const fg = await sharp(rawSprite, { raw: { width: sw, height: sh, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .resize({ width: 920, height: 700, fit: "cover", position: "north" })
    .modulate({ brightness: 0.72, saturation: 1.15 })
    .tint({ r: 255, g: 192, b: 185 })
    .png()
    .toBuffer();

  // Red emergency rim light radial overlay + dark cinema vignette SVG
  const vig = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        <radialGradient id="redRim" cx="80%" cy="30%" r="55%">
          <stop offset="0" stop-color="#ff2a1e" stop-opacity="0.6"/>
          <stop offset="0.45" stop-color="#8e1010" stop-opacity="0.22"/>
          <stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="vig" cx="50%" cy="46%" r="66%">
          <stop offset="0.32" stop-color="#000" stop-opacity="0"/>
          <stop offset="0.78" stop-color="#050404" stop-opacity="0.72"/>
          <stop offset="1" stop-color="#040404" stop-opacity="0.96"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#redRim)"/>
      <rect width="${W}" height="${H}" fill="url(#vig)"/>
    </svg>`
  );

  const final = await sharp(bg)
    .composite([
      { input: fg, left: Math.round((W - 920) / 2), top: 20 },
      { input: vig, left: 0, top: 0 },
    ])
    .webp({ quality: 82 })
    .toBuffer();
  fs.writeFileSync(src("scene_04_laugh.webp"), final);
  console.log(`laugh  scene_04_laugh.webp  ${W}x${H} (${(final.length / 1024).toFixed(0)}KB)`);
}

async function convertScene(inName, outName, w, h, quality = 78, mod = {}) {
  const buf = await sharp(src(inName))
    .resize(w, h, { fit: "cover", position: "center" })
    .modulate({ brightness: mod.b ?? 0.96, saturation: mod.s ?? 1.02 })
    .webp({ quality, effort: 5 })
    .toBuffer();
  fs.writeFileSync(src(outName), buf);
  console.log(`scene  ${outName.padEnd(20)} ${w}x${h} (${(buf.length / 1024).toFixed(0)}KB)`);
}

async function main() {
  // Process all 4 pursuer animation poses
  await keyStudioSprite("woman_walk_a_src.png", "w_walk_a.webp", 740, 260);
  await keyStudioSprite("woman_walk_b_src.png", "w_walk_b.webp", 740, 260);
  await keyStudioSprite("woman_run_a_src.png", "w_run_a.webp", 740, 260);
  const runB = await keyStudioSprite("woman_run_b_src.png", "w_run_b.webp", 740, 260);

  // Build PBR maps from wall.jpg and floor.jpg
  await buildNormalMap("wall.jpg", "wall_normal.webp", 3.4, 512);
  await buildNormalMap("floor.jpg", "floor_normal.webp", 2.6, 512);
  await buildFloorRoughness("floor.jpg", "floor_rough.webp", 512);

  // Convert key art + all cutscene frames to sharp WebP
  await convertScene("hero_chase.jpg", "hero_chase.webp", 1600, 900, 78, { b: 0.94, s: 1.04 });
  await convertScene("scene_01_grab.jpg", "scene_01_grab.webp", 1280, 720, 78, { b: 0.95, s: 1.06 });
  await convertScene("scene_02_ropes.jpg", "scene_02_ropes.webp", 1280, 720, 80, { b: 0.96, s: 1.05 });
  await convertScene("scene_03_knot.jpg", "scene_03_knot.webp", 1280, 720, 80, { b: 0.94, s: 1.05 });
  await buildEvilLaughCloseUp(runB.raw, runB.sw, runB.sh);

  // Make a tighter 16:9 menacing close-up from caught.jpg for the smirk→laugh transition
  const caughtBuf = await sharp(src("caught.jpg"))
    .resize(1280, 720, { fit: "cover", position: "north" })
    .modulate({ brightness: 0.95, saturation: 1.06 })
    .webp({ quality: 80 })
    .toBuffer();
  fs.writeFileSync(src("scene_05_smirk.webp"), caughtBuf);
  console.log(`scene  scene_05_smirk.webp  1280x720 (${(caughtBuf.length / 1024).toFixed(0)}KB)`);

  // Build a dark-background contact sheet of the 4 sprites for visual inspection.
  const sprNames = ["w_walk_a.webp", "w_walk_b.webp", "w_run_a.webp", "w_run_b.webp"];
  const cells = [];
  for (let i = 0; i < sprNames.length; i++) {
    const b = await sharp(src(sprNames[i])).resize({ height: 500 }).png().toBuffer();
    cells.push({ input: b, left: i * 380 + 10, top: 10 });
  }
  await sharp({ create: { width: 1520, height: 520, channels: 4, background: { r: 16, g: 24, b: 22, alpha: 1 } } })
    .composite(cells)
    .jpeg({ quality: 86 })
    .toFile("scripts/_sprites_preview.jpg");

  // Clean up bulky _src plates so the repo stays lean
  for (const f of ["woman_walk_a_src.png", "woman_walk_b_src.png", "woman_run_a_src.png", "woman_run_b_src.png", "hero_chase.jpg", "scene_01_grab.jpg", "scene_02_ropes.jpg", "scene_03_knot.jpg"]) {
    if (fs.existsSync(src(f))) fs.unlinkSync(src(f));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
