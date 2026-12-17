# SHE NEVER LOSES — Sublevel B5

A high-intensity 3D survival-horror chase built with **React, Three.js, Vite, and TypeScript**.
You flee backwards down a flooded underground concrete tunnel while watching a dangerous platinum-blonde woman in a gold-studded black leather jacket, tight black leather jeans, and over-the-knee heeled leather boots walk, stride, and sprint straight toward you — getting faster and faster until she inevitably catches you.

**Every run starts with a first-person 3D prologue:** you kneel on the wet basement floor in front of her, polishing her gold-studded over-the-knee leather boots with a cloth (mash `Space` / tap) while she laughs down at you. When the polish bar fills, you've had enough — turn your head 90° to the right (hold `→`/`D`, drag right, or let it turn on its own) toward the tunnel and bolt down it; the real 3D chase then takes over. The run lasts **~30–40 seconds** (faster if you stumble into hazards) and ends in one of **80 distinct fully-staged scenes**: 70 standard endings across **5 escalating Strictness Categories** (14 each), plus **10 darker Nightmare endings** (2 per category) with their own **Nightmare** button on the title screen. The Nightmare collection is not picked by the chase RNG — it is a bonus gallery of even crueller scenes. Standard endings are chosen by how far you ran — the further you get, the stricter she becomes when she catches you. The 30 new scenes are primarily **physical punishment of increasing severity** (forced boot polishing, belt discipline, slaps, pinning boots, chokeholds, trunk-lid pinning, strapping to the van wall, collars/leashes, kneeling foreven, plus full abductions). **All 80 scenes can be watched right from the start** via the `Endings (70)` and `Nightmare (10)` buttons on the title screen (and from the archive filters). There is still no way to win.

## Run

```bash
npm install
npm run dev      # local development server
npm run build    # self-contained single-file production bundle -> dist/index.html
npm run preview  # serve the production build
```

## Controls

| Input | Action |
| --- | --- |
| `A` / `D` or `←` / `→` | Dodge drums & live electrical cables |
| `Space` / `W` / `↑` | Vault over low barricades (+ brief speed burst) |
| `S` / `↓` | Slide underneath steel shutters |
| `F` | Camera flash — dazzles her gold studs & slows her briefly the first time |
| `Q` | Steam valve (2 charges) — blasts volumetric steam & buys a beat |
| `M` / `Esc` | Mute / Pause |

On touch devices: drag left/right to dodge, swipe up/down to vault or slide, and tap `FLASH` / `STEAM`.

## Highlights

- **Real 3D WebGL Underground Tunnel (`src/game/chaseEngine.ts`)**: Three.js PBR wet concrete with Sobel normal maps, glossy puddle roughness maps reflecting crimson alarm beacons and teal fluorescent tubes, exposed rusted pipes, steel arches, stencil signage, volumetric billowing steam, electric sparks, and soft circular dust motes.
- **Always-Visible Animated Pursuer**: Four photorealistic keyed studio action poses (alternating walk & full-speed sprint, mirrored dynamically for fluid left/right leg strides), wet floor mirror reflection, grounded contact shadow, dynamic strobe lighting, afterimage motion ghosting in Phase 3–4, and **live additive star-glint sparkles firing off the gold studs** across her leather jacket.
- **Escalating 30–40s Chase**: Progresses through four phases (*Stalking → Closing In → Full Sprint → No Escape*). Even a flawless player using both steam valves and camera flashes cannot outrun her final lockdown surge.
- **80 Scenes Across 5 Strictness Tiers (`src/game/endings.ts`, `endings_extra.ts`, `endings_new10.ts`, `endings_evil.ts`, `src/ui/CaptureSequence.tsx`)**: 70 standard (14 pr. kategori) + 10 Nightmare-scener (2 pr. kategori) med egen knap i menuen. Nye onde set pieces: tilbage ved støvlerne, buret, gaffatape, håndjern, telefonsamtalen, kølerummet, oublietten, "ingen kort kender dette niveau", dybfryseren og den sidste latter. De 30 nye (#31-#60) er primært fysisk afstraffelse i stigende hårdhed: støvlepudsning, bælte-afstraffelse, lussinger, støvle på brystet, kvælertag, bagagerumsklap over fingrene, remme i varevognen, halsbånd/line og fuld bortførelse. 10 helt nye set pieces (#61-#70): garderobe, lommelygte, CCTV-rum, fragtelevator, reb-harness, Polaroid-væg, fragtcontainer, falsk redningsdør, protokollen og den sidste hvelvingsdør. Alle 70 kan ses fra start via arkivet.
  - **Tier I · Amused (0–164 m)**: *#01 Barely a Warm-Up* (20%), *#02 Tripped & Trapped* (28%)
  - **Tier II · Impatient (165–224 m)**: *#03 Cell B5* (46%, marched away & padlocked behind iron bars), *#04 Lights Out* (54%, double-locked + the real 7.2s HTML5 POV glove `<video>`)
  - **Tier III · Strict (225–274 m)**: *#05 Silenced* (72%, third-person & POV leather glove over the bound man's mouth & nose with an impossible dual-meter `Space`-mash blackout), *#06 The Chair* (78%, lashed to a metal chair under a swinging bulb + glove blackout)
  - **Tier IV · Ruthless (275–314 m)**: *#07 In the Trunk* (86%, silenced & waking up inside a closing sedan trunk), *#08 Taken in the Rain* (92%, twin black van doors slamming shut in the rain + highway rearview-mirror drive)
  - **Tier V · Merciless (315+ m)**: *#09 Vanished · No Return* (100%, 10-act ~40s finale combining triple-lock, glove blackout, rainy van abduction, highway drive, and remote safehouse chair)
- **Impossible Interactive Struggles & Cinema FX**: Mash `Space` (or tap on mobile) against ropes, iron bars, the interrogation chair, the slamming trunk lid, twin van doors, and her leather glove (with a shrinking grip ceiling, draining `Air · Consciousness` meter, double-vision, blur, softly feathered drooping eyelids, and real-time low-pass audio muffling). Includes a **Capture Archive** (`src/ui/EndingsArchive.tsx`) tracking unlocked endings in `localStorage` with an optional non-destructive `Preview locked scenes` toggle, plus a live strictness meter on the chase HUD.
- **Procedural Wet-Concrete Horror Audio (`src/game/audio.ts`)**: WebAudio engine with synthetic concrete-tunnel convolution reverb, dynamic cutscene low-pass muffling, accelerating stiletto heel clicks + puddle slaps, panicked male hyperventilation & struggle grunts, harsh rope-snap cinches, boot stomp, kicked flashlight clatter, brass padlock & iron-bar rattle, metal chair scrape, whispered *shh*, glove-press muffling with weakening gasps, descending pass-out sub drop, trunk & twin van-door slams, pouring rain, distant thunder, and car ignition/highway rumble.

## Project Layout

```
src/
  App.tsx                     app shell and screen flow
  game/
    chaseEngine.ts            Three.js 3D tunnel, animated pursuer rig, physics & escalation
    audio.ts                  procedural WebAudio engine + chuckle, glove-muffle & pass-out cues
  ui/
    Screens.tsx               animated hero title screen & controls modal
    Hud.tsx                   minimalist chase HUD, panic distance gauge, touch controls, pause
    CaptureSequence.tsx       data-driven multi-ending player, impossible struggles & cinema FX
    EndingsArchive.tsx        5-tier, 9-ending gallery with unlock tracking & preview toggle
    StrictnessPips.tsx        shared 5-pip strictness indicator
  game/endings_extra.ts       30 ekstra afslutninger (#31-#60), fysisk afstraffelse i samme 5 tiers
  game/endings_new10.ts       10 set-piece-afslutninger (#61-#70)
  game/endings_evil.ts        10 Nightmare-afslutninger (#71-#80) med egen menuknap
  ui/PrologueScene.tsx        first-person Three.js boot-polishing prologue (polish → turn 90° right → run)
    format.ts                 shared time formatter
  assets/                     WebP PBR maps, 4 keyed pursuer sprites, key art & 5 cutscene shots
scripts/
  process-chase-assets.mjs    asset keying, Sobel normal/roughness generation & grading
  build-extra-plates.mjs      nye afledte 16:9-plader til prolog og fysiske afstraffelses-scener
  build-new10-plates.mjs      18 plader til #61-#70
  build-evil-plates.mjs       22 plader til Nightmare-scenerne og first-person prologen
  build-ending-plates.mjs     cinematic ending plates
  build-glove-video.mjs       renders the 7.2s glove pass-out video (sharp frames + ffmpeg VP9/H.264)
```

To regenerate the glove video: `npm i -D @ffmpeg-installer/ffmpeg` then
`node scripts/build-glove-video.mjs` (needs ffmpeg with libvpx + libx264; the
resulting WebM/MP4 files are committed under `src/assets/glove_passout/`, so
neither ffmpeg nor the installer is needed for a normal build or run).
