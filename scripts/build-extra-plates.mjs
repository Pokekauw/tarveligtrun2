// Bygger 16 nye 16:9-plader til prolog og de 30 nye afslutninger ud fra eksisterende materiale.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const D = "src/assets";
const S = (n) => path.join(D, n);
const W = 1280, H = 720;

const vignette = (red = 0.16, teal = 0.0, mid = "42%", outer = 0.86) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="v" cx="50%" cy="46%" r="72%">
        <stop offset="${mid}" stop-color="#000" stop-opacity="0"/>
        <stop offset="0.84" stop-color="#040505" stop-opacity="${(outer * 0.65).toFixed(2)}"/>
        <stop offset="1" stop-color="#020303" stop-opacity="${outer}"/>
      </radialGradient>
      <radialGradient id="r" cx="82%" cy="32%" r="56%">
        <stop offset="0" stop-color="#ff2c1e" stop-opacity="${red}"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="t" cx="28%" cy="14%" r="56%">
        <stop offset="0" stop-color="#8be6ef" stop-opacity="${teal}"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#v)"/>
    <rect width="${W}" height="${H}" fill="url(#r)"/>
    <rect width="${W}" height="${H}" fill="url(#t)"/>
  </svg>`
);

async function cropZoom(srcName, outName, fx, fy, fw, fh, opts = {}) {
  const meta = await sharp(S(srcName)).metadata();
  const sw = meta.width, sh = meta.height;
  const left = Math.max(0, Math.round(fx * sw));
  const top = Math.max(0, Math.round(fy * sh));
  const width = Math.min(sw - left, Math.round(fw * sw));
  const height = Math.min(sh - top, Math.round(fh * sh));
  await sharp(S(srcName))
    .extract({ left, top, width, height })
    .resize(W, H, { fit: "cover", kernel: "lanczos3" })
    .sharpen({ sigma: opts.sharp ?? 0.7 })
    .modulate({ brightness: opts.b ?? 0.95, saturation: opts.s ?? 1.05 })
    .composite([{ input: vignette(opts.red ?? 0.16, opts.teal ?? 0, opts.mid ?? "42%", opts.outer ?? 0.86), left: 0, top: 0 }])
    .webp({ quality: opts.q ?? 76, effort: 5 })
    .toFile(S(outName));
  console.log(outName.padEnd(28), `${width}x${height} -> 1280x720`);
}

async function womanComposite(spriteName, bgName, outName, opts = {}) {
  const bg = await sharp(S(bgName))
    .resize(W, H, { fit: "cover" })
    .blur(opts.blur ?? 18)
    .modulate({ brightness: opts.bgB ?? 0.36, saturation: opts.bgS ?? 0.85 })
    .toBuffer();
  const sprite = await sharp(S(spriteName))
    .resize({ height: Math.min(720, opts.h ?? 700), kernel: "lanczos3" })
    .modulate({ brightness: opts.fgB ?? 0.9, saturation: opts.fgS ?? 1.02 })
    .sharpen({ sigma: 0.6 })
    .png()
    .toBuffer();
  const sm = await sharp(sprite).metadata();
  const left = Math.min(W - sm.width, Math.max(0, opts.left ?? Math.round((W - sm.width) / 2)));
  const top = Math.max(0, H - sm.height + (opts.bottomOverlap ?? 4));
  const colorRim = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        <linearGradient id="left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#030404" stop-opacity="0.94"/>
          <stop offset="0.42" stop-color="#030404" stop-opacity="0.38"/>
          <stop offset="0.74" stop-color="#000" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="bot" x1="0" y1="0.6" x2="0" y2="1">
          <stop offset="0" stop-color="#030303" stop-opacity="0"/>
          <stop offset="1" stop-color="#020202" stop-opacity="0.9"/>
        </linearGradient>
        <radialGradient id="rim" cx="${opts.rimCx ?? 76}%" cy="${opts.rimCy ?? 30}%" r="46%">
          <stop offset="0" stop-color="${opts.rimColor ?? "#ff3420"}" stop-opacity="${opts.rimA ?? 0.4}"/>
          <stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#rim)"/>
      <rect width="${W}" height="${H}" fill="url(#left)"/>
      <rect width="${W}" height="${H}" fill="url(#bot)"/>
    </svg>`
  );
  await sharp(bg)
    .composite([{ input: sprite, left, top }, { input: colorRim, left: 0, top: 0 }])
    .webp({ quality: 78, effort: 5 })
    .toFile(S(outName));
  console.log(outName.padEnd(28), "composite 1280x720");
}

async function main() {
  // Prolog: nær på knælende mand der pudser støvlen + kvindens figur
  await cropZoom("end_polish_studs.webp", "prologue_polish.webp", 0.10, 0.32, 0.76, 0.68, { b: 0.94, s: 1.05, red: 0.2, sharp: 0.6 });
  // Prolog: flugt ud ad gangen (hvis AI-billedet ikke findes bruges denne)
  await womanComposite("w_run_b.webp", "end_drag_corridor.webp", "prologue_run.webp", { left: 760, h: 716, blur: 15, bgB: 0.4, red: 0.26, rimCx: 72 });

  // Fysiske afstraffelses- og bortførelsesplader
  await cropZoom("scene_07_boots.webp", "extra_boots_low.webp", 0.06, 0.04, 0.88, 0.96, { b: 0.88, s: 1.06, red: 0.26, sharp: 0.5 });
  await cropZoom("scene_03_knot.webp", "extra_kneel_floor.webp", 0.02, 0.28, 0.68, 0.72, { b: 0.9, s: 1.04, red: 0.1, teal: 0.14, sharp: 0.6 });
  await cropZoom("pov_glove_reach_src.jpg", "extra_glove_closeup.webp", 0.04, 0.0, 0.68, 0.68, { b: 0.9, s: 1.05, red: 0.22, sharp: 0.35 });
  await cropZoom("scene_08_stern.webp", "extra_stern_tight.webp", 0.18, 0.02, 0.64, 0.64, { b: 0.94, s: 1.04, red: 0.12, teal: 0.12, sharp: 0.5 });
  await cropZoom("end_cell_bars.webp", "extra_cell_padlock.webp", 0.29, 0.24, 0.68, 0.68, { b: 0.9, s: 1.04, red: 0.24, sharp: 0.5 });
  await cropZoom("end_chair_close.webp", "extra_chair_belt.webp", 0.10, 0.06, 0.72, 0.72, { b: 0.93, s: 1.04, red: 0.14, teal: 0.08, sharp: 0.5 });
  await cropZoom("end_van_doors.webp", "extra_van_rain_side.webp", 0.16, 0.02, 0.72, 0.9, { b: 0.9, s: 1.03, red: 0.28, teal: 0.06, sharp: 0.5 });
  await cropZoom("end_trunk_pov.webp", "extra_trunk_hands.webp", 0.16, 0.0, 0.80, 0.8, { b: 0.9, s: 1.04, red: 0.2, teal: 0.1, sharp: 0.5 });
  await cropZoom("end_drag_corridor.webp", "extra_dark_corridor.webp", 0.26, 0.14, 0.56, 0.8, { b: 0.72, s: 0.9, red: 0.16, teal: 0.16, sharp: 0.5, q: 74 });
  await cropZoom("scene_02_ropes.webp", "extra_rope_tight.webp", 0.14, 0.1, 0.72, 0.8, { b: 0.9, s: 1.03, red: 0.18, sharp: 0.5 });

  // Kvindefigurer i helkrop over sløret tunnelbaggrund (til "punishment" covers)
  await womanComposite("w_walk_b.webp", "scene_07_boots.webp", "extra_walk_dom.webp", { left: 800, h: 704, blur: 22, bgB: 0.34, red: 0.3, rimCx: 74 });
  await womanComposite("w_walk_a.webp", "end_glove_3p.webp", "extra_stride_dom.webp", { left: 790, h: 708, blur: 22, bgB: 0.36, red: 0.2, teal: 0.1 });
  await womanComposite("w_run_a.webp", "end_drag_corridor.webp", "extra_lunge_dom.webp", { left: 750, h: 718, blur: 16, bgB: 0.36, red: 0.26 });
  await womanComposite("w_run_b.webp", "scene_07_boots.webp", "extra_leap_dom.webp", { left: 760, h: 712, blur: 20, bgB: 0.42, red: 0.16, teal: 0.12, bottomOverlap: 6 });
}

main().catch((e) => { console.error(e); process.exit(1); });
