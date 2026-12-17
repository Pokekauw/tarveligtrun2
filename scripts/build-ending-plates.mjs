// Builds 4 additional cinematic ending plates from the existing photorealistic
// WebP assets so the extended 9-act capture finale feels rich, varied, and brutal.
// Run with: node scripts/build-ending-plates.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const DIR = "src/assets";
const src = (n) => path.join(DIR, n);

async function makeVignette(w, h, innerOpacity = 0, midStop = 0.42, outerOpacity = 0.94, redGlow = null) {
  const red = redGlow
    ? `<radialGradient id="rg" cx="${redGlow.cx}" cy="${redGlow.cy}" r="${redGlow.r}">
         <stop offset="0" stop-color="#ff2818" stop-opacity="${redGlow.a}"/>
         <stop offset="0.5" stop-color="#8b0e0e" stop-opacity="${(redGlow.a * 0.28).toFixed(2)}"/>
         <stop offset="1" stop-color="#000" stop-opacity="0"/>
       </radialGradient>`
    : "";
  const redRect = redGlow ? `<rect width="${w}" height="${h}" fill="url(#rg)"/>` : "";
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs>
        ${red}
        <radialGradient id="vg" cx="50%" cy="48%" r="68%">
          <stop offset="${midStop}" stop-color="#000" stop-opacity="${innerOpacity}"/>
          <stop offset="0.82" stop-color="#050404" stop-opacity="${(outerOpacity * 0.72).toFixed(2)}"/>
          <stop offset="1" stop-color="#030303" stop-opacity="${outerOpacity}"/>
        </radialGradient>
      </defs>
      ${redRect}
      <rect width="${w}" height="${h}" fill="url(#vg)"/>
    </svg>`
  );
}

async function main() {
  const W = 1280, H = 720;

  // 1. scene_06_knot_macro.webp — intense macro close-up of the thick braided rope
  //    knot & her dark-red nails + gold-studded leather cuff wrenching it double-tight.
  {
    const vig = await makeVignette(W, H, 0, 0.36, 0.95, { cx: "76%", cy: "22%", r: "52%", a: 0.48 });
    const buf = await sharp(src("scene_02_ropes.webp"))
      .extract({ left: 260, top: 150, width: 760, height: 428 })
      .resize(W, H, { kernel: "lanczos3" })
      .sharpen({ sigma: 1.15 })
      .modulate({ brightness: 0.9, saturation: 1.12 })
      .composite([{ input: vig, left: 0, top: 0 }])
      .webp({ quality: 82 })
      .toBuffer();
    fs.writeFileSync(src("scene_06_knot_macro.webp"), buf);
    await sharp(buf).jpeg({ quality: 86 }).toFile("scripts/_p_knot_macro.jpg");
    console.log("scene_06_knot_macro.webp", (buf.length / 1024).toFixed(0) + "KB");
  }

  // 2. scene_07_boots.webp — dramatic wet-floor low-angle close-up on her glossy
  //    over-the-knee heeled leather boots towering above the trapped man.
  {
    const vig = await makeVignette(W, H, 0, 0.34, 0.96, { cx: "82%", cy: "36%", r: "56%", a: 0.52 });
    const buf = await sharp(src("scene_03_knot.webp"))
      .extract({ left: 220, top: 185, width: 840, height: 472 })
      .resize(W, H, { kernel: "lanczos3" })
      .sharpen({ sigma: 0.9 })
      .modulate({ brightness: 0.86, saturation: 1.06 })
      .composite([{ input: vig, left: 0, top: 0 }])
      .webp({ quality: 82 })
      .toBuffer();
    fs.writeFileSync(src("scene_07_boots.webp"), buf);
    await sharp(buf).jpeg({ quality: 86 }).toFile("scripts/_p_boots.jpg");
    console.log("scene_07_boots.webp     ", (buf.length / 1024).toFixed(0) + "KB");
  }

  // 3. scene_08_stern.webp — razor-cold, strict, stern glare close-up composited
  //    from w_walk_a.webp (her coldest, most piercing expression) inside the dark
  //    blurred crimson-and-teal tunnel with dramatic split chiaroscuro lighting.
  {
    const bg = await sharp(src("hero_chase.webp"))
      .extract({ left: 320, top: 0, width: 1280, height: 720 })
      .blur(16)
      .modulate({ brightness: 0.34, saturation: 1.25 })
      .toBuffer();

    const meta = await sharp(src("w_walk_a.webp")).metadata();
    const sw = meta.width, sh = meta.height; // 520x748
    // Crop tightly around her head, icy piercing eyes, hair, and gold-studded jacket collar/shoulders
    const cw = Math.round(sw * 0.72);
    const ch = Math.round(sh * 0.34);
    const cl = Math.round((sw - cw) / 2);
    const ct = Math.round(sh * 0.005);

    // Keep real skin tone, deep red lipstick, and gleaming gold studs (no grayscale tint!)
    const fg = await sharp(src("w_walk_a.webp"))
      .extract({ left: cl, top: ct, width: cw, height: ch })
      .resize({ width: 920, height: 680, fit: "cover", position: "north", kernel: "lanczos3" })
      .sharpen({ sigma: 1.0 })
      .modulate({ brightness: 0.74, saturation: 1.08 })
      .png()
      .toBuffer();

    // Dramatic split shadow across left side of face + cold crimson rim on the right
    const lighting = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <defs>
          <linearGradient id="split" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#030404" stop-opacity="0.96"/>
            <stop offset="30%" stop-color="#040505" stop-opacity="0.72"/>
            <stop offset="50%" stop-color="#000000" stop-opacity="0.06"/>
            <stop offset="76%" stop-color="#080303" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#030303" stop-opacity="0.95"/>
          </linearGradient>
          <radialGradient id="crimsonRim" cx="76%" cy="28%" r="46%">
            <stop offset="0" stop-color="#ff2b1c" stop-opacity="0.54"/>
            <stop offset="0.5" stop-color="#9e120e" stop-opacity="0.16"/>
            <stop offset="1" stop-color="#000" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="topCold" cx="50%" cy="6%" r="48%">
            <stop offset="0" stop-color="#a8e2ea" stop-opacity="0.22"/>
            <stop offset="1" stop-color="#000" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="botFade" x1="0%" y1="68%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#040404" stop-opacity="0"/>
            <stop offset="100%" stop-color="#040404" stop-opacity="0.96"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#split)"/>
        <rect width="${W}" height="${H}" fill="url(#crimsonRim)"/>
        <rect width="${W}" height="${H}" fill="url(#topCold)"/>
        <rect width="${W}" height="${H}" fill="url(#botFade)"/>
      </svg>`
    );

    const buf = await sharp(bg)
      .composite([
        { input: fg, left: Math.round((W - 920) / 2) + 12, top: 40 },
        { input: lighting, left: 0, top: 0 },
      ])
      .webp({ quality: 82 })
      .toBuffer();
    fs.writeFileSync(src("scene_08_stern.webp"), buf);
    await sharp(buf).jpeg({ quality: 86 }).toFile("scripts/_p_stern.jpg");
    console.log("scene_08_stern.webp     ", (buf.length / 1024).toFixed(0) + "KB");
  }

  // 4. scene_09_dark_cell.webp — oppressive, near-blackout version of the locked
  //    tunnel from the bound man's floor POV after she slams the breaker switch off.
  {
    const darkOverlay = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
        <defs>
          <radialGradient id="dyingRed" cx="76%" cy="32%" r="36%">
            <stop offset="0" stop-color="#ff2014" stop-opacity="0.48"/>
            <stop offset="0.45" stop-color="#6e0a06" stop-opacity="0.16"/>
            <stop offset="1" stop-color="#000" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="crush" cx="50%" cy="48%" r="58%">
            <stop offset="0.18" stop-color="#000" stop-opacity="0.35"/>
            <stop offset="0.68" stop-color="#030303" stop-opacity="0.88"/>
            <stop offset="1" stop-color="#010101" stop-opacity="0.99"/>
          </radialGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#crush)"/>
        <rect width="${W}" height="${H}" fill="url(#dyingRed)"/>
      </svg>`
    );
    const buf = await sharp(src("scene_03_knot.webp"))
      .resize(W, H, { fit: "cover" })
      .modulate({ brightness: 0.46, saturation: 0.62 })
      .composite([{ input: darkOverlay, left: 0, top: 0 }])
      .webp({ quality: 80 })
      .toBuffer();
    fs.writeFileSync(src("scene_09_dark_cell.webp"), buf);
    await sharp(buf).jpeg({ quality: 86 }).toFile("scripts/_p_dark_cell.jpg");
    console.log("scene_09_dark_cell.webp ", (buf.length / 1024).toFixed(0) + "KB");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
