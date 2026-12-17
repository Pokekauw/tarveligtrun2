// Converts the 7 new 2048x1152 thriller-film plates + existing reach plate into
// lean, color-graded 1280x720 WebP assets plus 4 crisp narrative close-up/variant
// plates for the multi-tier ending system.
// Run with: node scripts/process-new-endings.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const DIR = "src/assets";
const src = (n) => path.join(DIR, n);
const W = 1280;
const H = 720;

function makeVignette(midStop = 0.42, outerA = 0.88, red = null, teal = null) {
  const rDef = red
    ? `<radialGradient id="rg" cx="${red.cx}" cy="${red.cy}" r="${red.r}">
         <stop offset="0" stop-color="#ff2618" stop-opacity="${red.a}"/>
         <stop offset="0.5" stop-color="#7c0c08" stop-opacity="${(red.a * 0.25).toFixed(2)}"/>
         <stop offset="1" stop-color="#000" stop-opacity="0"/>
       </radialGradient>`
    : "";
  const tDef = teal
    ? `<radialGradient id="tg" cx="${teal.cx}" cy="${teal.cy}" r="${teal.r}">
         <stop offset="0" stop-color="#7ce4ec" stop-opacity="${teal.a}"/>
         <stop offset="1" stop-color="#000" stop-opacity="0"/>
       </radialGradient>`
    : "";
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        ${rDef}
        ${tDef}
        <radialGradient id="vg" cx="50%" cy="46%" r="72%">
          <stop offset="${midStop}" stop-color="#000" stop-opacity="0"/>
          <stop offset="0.84" stop-color="#040505" stop-opacity="${(outerA * 0.65).toFixed(2)}"/>
          <stop offset="1" stop-color="#020303" stop-opacity="${outerA}"/>
        </radialGradient>
      </defs>
      ${red ? `<rect width="${W}" height="${H}" fill="url(#rg)"/>` : ""}
      ${teal ? `<rect width="${W}" height="${H}" fill="url(#tg)"/>` : ""}
      <rect width="${W}" height="${H}" fill="url(#vg)"/>
    </svg>`
  );
}

async function saveFull(inFile, outFile, quality = 78, mod = {}) {
  const m = await sharp(src(inFile)).metadata();
  const buf = await sharp(src(inFile))
    .resize(W, H, { fit: "cover", position: "center", kernel: "lanczos3" })
    .modulate({ brightness: mod.b ?? 0.96, saturation: mod.s ?? 1.04 })
    .webp({ quality, effort: 5 })
    .toBuffer();
  fs.writeFileSync(src(outFile), buf);
  console.log(`${outFile.padEnd(26)} from ${m.width}x${m.height} -> ${(buf.length / 1024).toFixed(0)}KB`);
}

async function saveCrop(inFile, outFile, rectFrac, quality = 78, opts = {}) {
  const m = await sharp(src(inFile)).metadata();
  const sw = m.width, sh = m.height;
  const left = Math.round(rectFrac.x * sw);
  const top = Math.round(rectFrac.y * sh);
  const width = Math.min(sw - left, Math.round(rectFrac.w * sw));
  const height = Math.min(sh - top, Math.round(rectFrac.h * sh));
  let p = sharp(src(inFile))
    .extract({ left, top, width, height })
    .resize(W, H, { fit: "cover", kernel: "lanczos3" })
    .sharpen({ sigma: opts.sharp ?? 0.85 })
    .modulate({ brightness: opts.b ?? 0.92, saturation: opts.s ?? 1.05 });
  if (opts.overlay) {
    p = p.composite([{ input: opts.overlay, left: 0, top: 0 }]);
  }
  const buf = await p.webp({ quality, effort: 5 }).toBuffer();
  fs.writeFileSync(src(outFile), buf);
  if (opts.preview) {
    await sharp(buf).jpeg({ quality: 84 }).toFile(`scripts/${opts.preview}`);
  }
  console.log(`${outFile.padEnd(26)} crop ${width}x${height} -> ${(buf.length / 1024).toFixed(0)}KB`);
}

async function main() {
  // 1. Full 16:9 cinema plates
  await saveFull("end_glove_3p_src.jpg", "end_glove_3p.webp", 78, { b: 0.95, s: 1.05 });
  await saveFull("end_cell_bars_src.jpg", "end_cell_bars.webp", 78, { b: 0.95, s: 1.04 });
  await saveFull("end_chair_room_src.jpg", "end_chair_room.webp", 78, { b: 0.96, s: 1.05 });
  await saveFull("end_trunk_pov_src.jpg", "end_trunk_pov.webp", 78, { b: 0.96, s: 1.05 });
  await saveFull("end_van_doors_src.jpg", "end_van_doors.webp", 78, { b: 0.96, s: 1.04 });
  await saveFull("end_van_drive_src.jpg", "end_van_drive.webp", 78, { b: 0.96, s: 1.06 });
  await saveFull("end_drag_corridor_src.jpg", "end_drag_corridor.webp", 78, { b: 0.95, s: 1.04 });
  await saveFull("pov_glove_reach_src.jpg", "glove_reach.webp", 78, { b: 0.95, s: 1.04 });

  // 2. Tight high-res narrative close-ups (extracted from 2048x1152 masters so they stay razor sharp!)
  // 2a. Tight claustrophobic close-up of her gloved hand clamped over the bound man's mouth & nose + her icy eyes
  await saveCrop(
    "end_glove_3p_src.jpg",
    "end_glove_3p_tight.webp",
    { x: 0.11, y: 0.0, w: 0.60, h: 0.60 },
    78,
    {
      b: 0.88,
      s: 1.06,
      sharp: 0.9,
      overlay: makeVignette(0.32, 0.95, { cx: "86%", cy: "26%", r: "48%", a: 0.42 }),
      preview: "_prev_glove_tight.jpg",
    }
  );

  // 2b. Tight close-up of the interrogation chair: panicked bound man looking up at her stern face
  await saveCrop(
    "end_chair_room_src.jpg",
    "end_chair_close.webp",
    { x: 0.24, y: 0.0, w: 0.56, h: 0.56 },
    78,
    {
      b: 0.93,
      s: 1.06,
      sharp: 0.85,
      overlay: makeVignette(0.38, 0.92, { cx: "90%", cy: "30%", r: "42%", a: 0.3 }),
      preview: "_prev_chair_close.jpg",
    }
  );

  // 2c. Tight rearview-mirror & gloved-wheel close-up in the speeding getaway car
  await saveCrop(
    "end_van_drive_src.jpg",
    "end_mirror_close.webp",
    { x: 0.26, y: 0.04, w: 0.58, h: 0.58 },
    78,
    {
      b: 0.94,
      s: 1.08,
      sharp: 0.9,
      overlay: makeVignette(0.36, 0.92, { cx: "52%", cy: "78%", r: "45%", a: 0.25 }),
      preview: "_prev_mirror_close.jpg",
    }
  );

  // 2d. Tier I amused, cool-teal portrait from w_walk_b (chin-up, confident, teasing smile) in blurred corridor
  {
    const bg = await sharp(src("end_drag_corridor_src.jpg"))
      .resize(W, H, { fit: "cover" })
      .blur(20)
      .modulate({ brightness: 0.36, saturation: 0.95 })
      .toBuffer();
    const meta = await sharp(src("w_walk_b.webp")).metadata();
    const sw = meta.width, sh = meta.height;
    const cw = Math.round(sw * 0.72);
    const ch = Math.round(sh * 0.35);
    const cl = Math.round((sw - cw) / 2);
    const fg = await sharp(src("w_walk_b.webp"))
      .extract({ left: cl, top: 2, width: cw, height: ch })
      .resize({ width: 900, height: 676, fit: "cover", position: "north", kernel: "lanczos3" })
      .sharpen({ sigma: 0.9 })
      .modulate({ brightness: 0.8, saturation: 1.04 })
      .png()
      .toBuffer();
    const vig = makeVignette(
      0.34,
      0.94,
      { cx: "18%", cy: "42%", r: "40%", a: 0.24 },
      { cx: "56%", cy: "12%", r: "56%", a: 0.26 }
    );
    const botFade = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <defs><linearGradient id="bf" x1="0" y1="68%" x2="0" y2="100%">
          <stop offset="0" stop-color="#040505" stop-opacity="0"/>
          <stop offset="1" stop-color="#040505" stop-opacity="0.96"/>
        </linearGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#bf)"/>
      </svg>`
    );
    const buf = await sharp(bg)
      .composite([
        { input: fg, left: Math.round((W - 900) / 2) + 8, top: 44 },
        { input: vig, left: 0, top: 0 },
        { input: botFade, left: 0, top: 0 },
      ])
      .webp({ quality: 80 })
      .toBuffer();
    fs.writeFileSync(src("end_amused.webp"), buf);
    await sharp(buf).jpeg({ quality: 84 }).toFile("scripts/_prev_amused.jpg");
    console.log(`${"end_amused.webp".padEnd(26)} composite -> ${(buf.length / 1024).toFixed(0)}KB`);
  }

  // 2e. Also build a clean lights-out dark cell/padlock variant of end_cell_bars
  {
    const overlay = makeVignette(0.18, 0.99, { cx: "26%", cy: "25%", r: "34%", a: 0.52 });
    const buf = await sharp(src("end_cell_bars_src.jpg"))
      .resize(W, H, { fit: "cover" })
      .modulate({ brightness: 0.28, saturation: 0.55 })
      .composite([{ input: overlay, left: 0, top: 0 }])
      .webp({ quality: 74 })
      .toBuffer();
    fs.writeFileSync(src("end_cell_dark.webp"), buf);
    console.log(`${"end_cell_dark.webp".padEnd(26)} dark -> ${(buf.length / 1024).toFixed(0)}KB`);
  }

  // Remove bulky raw end_*_src.jpg files (keep pov_glove_*_src.jpg for build-glove-video.mjs)
  for (const f of [
    "end_glove_3p_src.jpg",
    "end_cell_bars_src.jpg",
    "end_chair_room_src.jpg",
    "end_trunk_pov_src.jpg",
    "end_van_doors_src.jpg",
    "end_van_drive_src.jpg",
    "end_drag_corridor_src.jpg",
  ]) {
    if (fs.existsSync(src(f))) fs.unlinkSync(src(f));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
