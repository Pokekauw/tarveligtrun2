// Konverterer de 8 nye filmstills + laver ekstra nærbilleder til de 10 nye scener.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const D = "src/assets";
const S = (n) => path.join(D, n);
const W = 1280, H = 720;

const vig = (red = 0.12, teal = 0.0) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="v" cx="50%" cy="46%" r="72%">
        <stop offset="40%" stop-color="#000" stop-opacity="0"/>
        <stop offset="84%" stop-color="#040505" stop-opacity="0.56"/>
        <stop offset="100%" stop-color="#020303" stop-opacity="0.9"/>
      </radialGradient>
      <radialGradient id="r" cx="78%" cy="30%" r="52%">
        <stop offset="0" stop-color="#ff2c1e" stop-opacity="${red}"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="t" cx="30%" cy="10%" r="52%">
        <stop offset="0" stop-color="#8be6ef" stop-opacity="${teal}"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#v)"/>
    <rect width="${W}" height="${H}" fill="url(#r)"/>
    <rect width="${W}" height="${H}" fill="url(#t)"/>
  </svg>`);

async function full(src, out, opts = {}) {
  await sharp(S(src))
    .resize(W, H, { fit: "cover", kernel: "lanczos3" })
    .modulate({ brightness: opts.b ?? 0.95, saturation: opts.s ?? 1.03 })
    .composite([{ input: vig(opts.red ?? 0.12, opts.teal ?? 0), left: 0, top: 0 }])
    .webp({ quality: opts.q ?? 78, effort: 5 })
    .toFile(S(out));
  console.log(out.padEnd(24), (fs.statSync(S(out)).size / 1024).toFixed(0) + "KB");
}

async function crop(src, out, fx, fy, fw, fh, opts = {}) {
  const m = await sharp(S(src)).metadata();
  const left = Math.round(fx * m.width), top = Math.round(fy * m.height);
  const width = Math.min(m.width - left, Math.round(fw * m.width));
  const height = Math.min(m.height - top, Math.round(fh * m.height));
  await sharp(S(src))
    .extract({ left, top, width, height })
    .resize(W, H, { fit: "cover", kernel: "lanczos3" })
    .sharpen({ sigma: 0.7 })
    .modulate({ brightness: opts.b ?? 0.94, saturation: opts.s ?? 1.04 })
    .composite([{ input: vig(opts.red ?? 0.14, opts.teal ?? 0), left: 0, top: 0 }])
    .webp({ quality: 78, effort: 5 })
    .toFile(S(out));
  console.log(out.padEnd(24), `crop ${width}x${height} ->`, (fs.statSync(S(out)).size / 1024).toFixed(0) + "KB");
}

async function main() {
  // 8 helt nye hovedplader
  await full("new_coat_src.jpg", "n10_coat.webp", { b: 0.96, teal: 0.05 });
  await full("new_cctv_src.jpg", "n10_cctv.webp", { b: 0.96, s: 1.02, teal: 0.12 });
  await full("new_lift_src.jpg", "n10_lift.webp", { b: 0.95, teal: 0.08, red: 0.18 });
  await full("new_polaroid_src.jpg", "n10_polaroid.webp", { b: 0.95, red: 0.16 });
  await full("new_container_src.jpg", "n10_container.webp", { b: 0.96, teal: 0.05 });
  await full("new_false_door_src.jpg", "n10_false_door.webp", { b: 0.96, teal: 0.08, red: 0.12 });
  await full("new_ledger_src.jpg", "n10_ledger.webp", { b: 0.95, red: 0.14 });
  await full("new_last_door_src.jpg", "n10_last_door.webp", { b: 0.94, red: 0.18 });

  // Tætte beskæringer til akt 2/3 af de nye scener
  await crop("new_cctv_src.jpg", "n10_cctv_monitor.webp", 0.55, 0.06, 0.44, 0.6, { teal: 0.16 });
  await crop("new_lift_src.jpg", "n10_lift_gate.webp", 0.28, 0.0, 0.48, 0.72, { teal: 0.1 });
  await crop("new_coat_src.jpg", "n10_coat_studs.webp", 0.36, 0.12, 0.5, 0.7, { b: 0.92, red: 0.1 });
  await crop("new_polaroid_src.jpg", "n10_polaroid_wall.webp", 0.48, 0.06, 0.5, 0.66, { red: 0.12 });
  await crop("new_container_src.jpg", "n10_container_dark.webp", 0.36, 0.04, 0.5, 0.75, { b: 0.78 });
  await crop("new_false_door_src.jpg", "n10_false_hope.webp", 0.38, 0.0, 0.4, 0.78, { b: 1.02, teal: 0.12 });
  await crop("new_ledger_src.jpg", "n10_ledger_close.webp", 0.12, 0.28, 0.6, 0.62, { b: 0.96 });
  await crop("new_last_door_src.jpg", "n10_vault_wheel.webp", 0.3, 0.16, 0.46, 0.68, { red: 0.16 });

  // Afledte plader til de to scener uden AI-still: lommelygte & reb-harness
  await crop("pov_glove_press_src.jpg", "n10_flash.webp", 0.0, 0.1, 0.74, 0.76, { b: 0.7, teal: 0.14 });
  await crop("pov_glove_reach_src.jpg", "n10_harness.webp", 0.12, 0.08, 0.62, 0.8, { b: 0.82, teal: 0.1 });

  // Fjern de store rå kildefiler
  for (const f of ["new_coat_src.jpg", "new_cctv_src.jpg", "new_lift_src.jpg", "new_polaroid_src.jpg", "new_container_src.jpg", "new_false_door_src.jpg", "new_ledger_src.jpg", "new_last_door_src.jpg"]) {
    if (fs.existsSync(S(f))) fs.unlinkSync(S(f));
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
