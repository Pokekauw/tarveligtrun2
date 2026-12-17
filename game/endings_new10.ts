// 10 helt nye afslutninger (#61–#70) — 2 i hver af de 5 strenghedskategorier.
// Nye set pieces: garderobe, lommelygte, overvågningsrum, fragtelevator,
// reb-harness, Polaroid-væg, fragtcontainer, falsk redningsdør, protokollen og den sidste dør.

import n10Coat from "../assets/n10_coat.webp";
import n10CoatStuds from "../assets/n10_coat_studs.webp";
import n10Flash from "../assets/n10_flash.webp";
import n10Cctv from "../assets/n10_cctv.webp";
import n10CctvMonitor from "../assets/n10_cctv_monitor.webp";
import n10Lift from "../assets/n10_lift.webp";
import n10LiftGate from "../assets/n10_lift_gate.webp";
import n10Harness from "../assets/n10_harness.webp";
import n10Polaroid from "../assets/n10_polaroid.webp";
import n10PolaroidWall from "../assets/n10_polaroid_wall.webp";
import n10Container from "../assets/n10_container.webp";
import n10ContainerDark from "../assets/n10_container_dark.webp";
import n10FalseDoor from "../assets/n10_false_door.webp";
import n10FalseHope from "../assets/n10_false_hope.webp";
import n10Ledger from "../assets/n10_ledger.webp";
import n10LedgerClose from "../assets/n10_ledger_close.webp";
import n10LastDoor from "../assets/n10_last_door.webp";
import n10VaultWheel from "../assets/n10_vault_wheel.webp";
import sceneKnot from "../assets/scene_03_knot.webp";
import sceneRopes from "../assets/scene_02_ropes.webp";
import glovePress from "../assets/glove_press.webp";
import endGlove3p from "../assets/end_glove_3p.webp";
import endGlove3pTight from "../assets/end_glove_3p_tight.webp";
import endChairClose from "../assets/end_chair_close.webp";
import extraDarkCorridor from "../assets/extra_dark_corridor.webp";
import extraRopeTight from "../assets/extra_rope_tight.webp";
import extraWalkDom from "../assets/extra_walk_dom.webp";
import endMirrorClose from "../assets/end_mirror_close.webp";
import type {
  ActCaption,
  ActCue,
  ActStruggle,
  AudioCueKind,
  EndingAct,
  EndingDef,
  StruggleKind,
} from "./endings";
import type { ChaseStats } from "./chaseEngine";

const stats = (
  distanceRun: number,
  elapsed: number,
  peakSpeedKmh: number,
  extra: Partial<ChaseStats> = {}
): ChaseStats => ({
  elapsed,
  distanceRun,
  peakSpeedKmh,
  dodged: extra.dodged ?? 6,
  stumbles: extra.stumbles ?? 2,
  steamUsed: extra.steamUsed ?? 0,
  flashesUsed: extra.flashesUsed ?? 0,
  reason: extra.reason ?? "caught",
});

type CueOpts = Partial<Omit<ActCue, "at" | "sfx">>;
const cue = (at: number, sfx?: AudioCueKind, opts: CueOpts = {}): ActCue => ({
  at,
  ...(sfx ? { sfx } : {}),
  ...opts,
});

const cap = (
  from: number,
  to: number,
  speaker: "her" | "you" | "card",
  text: string,
  label?: string,
  tone?: "normal" | "cruel" | "whisper"
): ActCaption => ({ from, to, speaker, text, ...(label ? { label } : {}), ...(tone ? { tone } : {}) });

type ActOpts = Partial<Omit<EndingAct, "status" | "duration" | "img">>;
const act = (status: string, duration: number, img: string, opts: ActOpts = {}): EndingAct => ({
  status,
  duration,
  img,
  bpm: [164, 172],
  breath: "panic",
  strobe: "red",
  fx: "dust",
  ...opts,
});

const str = (
  kind: StruggleKind,
  prompt: string,
  touchPrompt: string,
  capv?: number,
  taunts?: string[],
  air?: [number, number],
  untilFrac?: number
): ActStruggle => ({
  kind,
  prompt,
  touchPrompt,
  ...(capv !== undefined ? { cap: capv } : {}),
  ...(taunts ? { taunts } : {}),
  ...(air ? { airRange: air } : {}),
  ...(untilFrac !== undefined ? { untilFrac } : {}),
});

const COAT_TAUNTS = [
  "Careful. One stud scratches and you start over.",
  "Higher. Keep your arms up while I check the lapels.",
  "That jacket costs more than everything you own.",
];
const FLASH_TAUNTS = [
  "Blink. Let the beam find that panic in your eyes.",
  "You used this to run. Now it belongs to me.",
  "Don't look away from the light.",
];
const CCTV_TAUNTS = [
  "Every camera caught every step. Rewind it.",
  "Look at you sprinting on twelve screens at once.",
  "There was never a corridor without a lens in it.",
];
const LIFT_TAUNTS = [
  "The cage is going down. Not up.",
  "Pull the lattice all you want — it's bolted.",
  "Another fifty meters below the street. Deeper.",
];
const HARNESS_TAUNTS = [
  "Pull once and the ceiling rope takes up the slack.",
  "You're hanging in my workshop now. Be still.",
  "Every strap gets one more knot when you squirm.",
];
const POLAROID_TAUNTS = [
  "Hold that terrified expression. Perfect.",
  "There are fifty-two others on this wall.",
  "Smile. You're in the collection now.",
];
const CONTAINER_TAUNTS = [
  "This container leaves on a ship at dawn.",
  "Bang on the steel. The dock is empty.",
  "Nobody checks the sealed ones.",
];
const DOOR_TAUNTS = [
  "I opened it for you. Just not to let you through.",
  "One more step and I close it on your fingers.",
  "Warm light, cold welcome. That's the joke.",
];
const LEDGER_TAUNTS = [
  "Name. Date. Distance run. Sign the line.",
  "This book has no last page.",
  "You're entry number fifty-three.",
];
const FINAL_TAUNTS = [
  "Turn the wheel and it locks from the outside.",
  "Sixty feet of concrete above your head.",
  "No key. No window. No second chances.",
];

export const NEW_ENDINGS: EndingDef[] = [
  // ========================================================================
  // TIER I · #61–#62
  // ========================================================================
  {
    id: "coat_check",
    code: "61",
    tier: 1,
    strictnessPct: 23,
    title: "The Coat Check",
    headlineTop: "HOLD MY",
    headlineAccent: "JACKET.",
    kicker: "Tier I · Amused · Wardrobe Duty",
    categoryTag: "Humiliation",
    mechanicTag: "Space · Jacket Duty",
    teaser: "Before anything else, she makes you kneel and hold the hanger while she unzips her gold-studded jacket and hands it to you like a servant.",
    unlockHint: "Watch anytime · Tier I (0–164 m)",
    thumb: n10Coat,
    cardImg: n10CoatStuds,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Hundreds of gold domes catch the pendant light as the jacket comes off. You hold the hanger. She decides when you can put it down.",
    verdict: (s, n) =>
      `After ${s.distanceRun} m she made you kneel and hold the hanger for her studded jacket; ${n} polite ${n === 1 ? "attempt" : "attempts"} to lower your arms ended with another order.`,
    previewStats: stats(122, 16, 30, { dodged: 2, stumbles: 3 }),
    acts: [
      act("ONE LAST CHORE", 3.6, n10Coat, {
        wideShot: true, objPos: "50% 30%", motion: "slamSettle", bpm: [136, 144], strobe: "teal",
        cues: [cue(0.15, "grunt", { jolt: 0.55 }), cue(1.4, "heel", { val: 1.7, pan: -0.15 })],
        captions: [
          cap(0.3, 1.9, "her", "Before we deal with your running, hold this."),
          cap(1.95, 3.3, "you", "A coat hanger? Really?"),
        ],
      }),
      act("THE JACKET COMES OFF", 4.8, n10CoatStuds, {
        wideShot: true, objPos: "50% 34%", motion: "pushIn", bpm: [142, 138], strobe: "amber", breath: "slow",
        cues: [cue(0.4, "polishStud"), cue(2.2, "chuckle")],
        captions: [
          cap(0.3, 2.3, "her", "Careful. Every one of these gold studs is polished by hand."),
          cap(2.4, 4.4, "her", "Arms up. Don't let the shoulders crease."),
        ],
      }),
      act("HOLD IT STEADY", 6.4, n10Coat, {
        wideShot: true, objPos: "50% 30%", motion: "panicGlance", bpm: [146, 158], strobe: "amber", fx: "swingBulb",
        struggle: str("polish", "MASH [SPACE] — KEEP THE HANGER STEADY", "TAP FAST — KEEP IT STEADY", 46, COAT_TAUNTS),
        cues: [cue(0.9, "polishStud"), cue(2.4, "polishStud"), cue(3.9, "heel", { val: 2.0 }), cue(5.2, "bootStomp", { jolt: 0.65 })],
        captions: [
          cap(0.3, 2.2, "you", "My arms are shaking — how long do I hold this?"),
          cap(2.3, 4.3, "her", "Until I'm done looking at you kneeling there."),
          cap(4.4, 6.1, "her", "One scratch on a stud and we start again."),
        ],
      }),
      act("HANDS BEHIND YOUR BACK", 4.6, sceneRopes, {
        objPos: "50% 52%", motion: "pushIn", bpm: [150, 142], strobe: "teal", breath: "slow",
        cues: [cue(0.6, "ropePull", { jolt: 0.65, knot: "WRISTS" }), cue(2.2, "ropePull", { jolt: 0.75 })],
        captions: [
          cap(0.3, 2.1, "her", "Good. Now the hanger goes away and your hands go behind your back."),
          cap(2.2, 4.3, "you", "I did exactly what you asked! Let me go!"),
        ],
      }),
      act("CLOCKED OUT", 4.0, extraWalkDom, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", bpm: [140, 126], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.7, stamp: { text: "ON THE CLOCK", at: 2.0 },
        cues: [cue(0.4, "chuckle"), cue(2.4, "heel", { val: 3.4, pan: 0.2 })],
        captions: [cap(0.3, 3.5, "her", "You're not going anywhere tonight. Consider this your first shift.")],
      }),
    ],
  },
  {
    id: "flashlight_confiscation",
    code: "62",
    tier: 1,
    strictnessPct: 32,
    title: "Confiscated Light",
    headlineTop: "NO MORE",
    headlineAccent: "BEAM.",
    kicker: "Tier I · Amused · Torch Confiscated",
    categoryTag: "Light Capture",
    mechanicTag: "Space · Beam Tease",
    teaser: "She plucks your flashlight out of your hand, sweeps the beam across your face, and switches it off — leaving only the red emergency lamp.",
    unlockHint: "Watch anytime · Tier I (0–164 m)",
    thumb: n10Flash,
    cardImg: extraDarkCorridor,
    cardObjPos: "50% 40%",
    cardShiftRight: true,
    cardSubline: "The last white light in the tunnel is now in her gloved hand, and she's in no hurry to give it back.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she took your flashlight and played the beam over your panicked face; ${n} ${n === 1 ? "grab" : "grabs"} for it only made her laugh.`,
    previewStats: stats(148, 19, 31, { dodged: 4, stumbles: 2 }),
    acts: [
      act("THE BEAM IS TAKEN", 3.6, n10Flash, {
        wideShot: true, objPos: "50% 42%", motion: "slamSettle", bpm: [142, 150], strobe: "teal",
        cues: [cue(0.2, "grunt", { jolt: 0.6 }), cue(1.5, "flashlightKick", { jolt: 0.5, dimTo: 0.82 })],
        captions: [
          cap(0.3, 1.9, "her", "Hand it over. You won't need eyes where you're going."),
          cap(2.0, 3.3, "you", "Hey! That's my only light down here!"),
        ],
      }),
      act("LIGHT IN YOUR EYES", 5.4, n10Flash, {
        wideShot: true, objPos: "46% 40%", motion: "dizzySway", bpm: [148, 160], strobe: "teal",
        tunnelRange: [0.05, 0.28],
        struggle: str("glove", "MASH [SPACE] — REACH FOR THE FLASHLIGHT", "TAP FAST — REACH FOR THE FLASHLIGHT", undefined, FLASH_TAUNTS, [100, 62]),
        cues: [cue(0.7, "glovePress", { jolt: 0.7 }), cue(2.0, "heel", { val: 2.0 }), cue(3.6, "chuckle")],
        captions: [
          cap(0.3, 2.1, "you", "Stop pointing it in my face!"),
          cap(2.2, 4.1, "her", "Blink. I want to see exactly how scared you look."),
          cap(4.2, 5.2, "her", "You ran the whole way with this shaking in your hand."),
        ],
      }),
      act("SWITCHED OFF", 4.4, extraDarkCorridor, {
        wideShot: true, objPos: "50% 40%", motion: "pushIn", bpm: [152, 140], strobe: "dim", breath: "slow",
        cues: [cue(0.3, "lightsOut", { dimTo: 0.5 }), cue(1.8, "padlock", { jolt: 0.55 })],
        captions: [
          cap(0.3, 2.2, "her", "Click. Confiscated."),
          cap(2.3, 4.1, "you", "It's pitch black — I can't see my own hands!"),
        ],
      }),
      act("RED LAMP ONLY", 4.8, sceneKnot, {
        objPos: "50% 2%", motion: "panicGlance", bpm: [146, 158], strobe: "red",
        struggle: str("rope", "MASH [SPACE] — FIND THE WALL IN THE DARK", "TAP FAST — FIND THE WALL", 44, FLASH_TAUNTS),
        cues: [cue(0.6, "ropePull", { jolt: 0.7 }), cue(2.4, "ropePull", { jolt: 0.8 })],
        captions: [
          cap(0.3, 2.0, "you", "Where are you?! I can't see anything!"),
          cap(2.1, 4.5, "her", "Right in front of you. I've been here the whole time."),
        ],
      }),
      act("DARKNESS KEPT", 4.2, extraWalkDom, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [140, 124], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.7, stamp: { text: "LIGHTS CONFISCATED", at: 1.9 },
        cues: [cue(0.4, "chuckle"), cue(2.2, "heel", { val: 3.0, pan: 0.25 })],
        captions: [cap(0.3, 3.8, "her", "Sit in the red light until morning. The torch stays in my pocket.")],
      }),
    ],
  },

  // ========================================================================
  // TIER II · #63–#64
  // ========================================================================
  {
    id: "cctv_control_room",
    code: "63",
    tier: 2,
    strictnessPct: 49,
    title: "Twelve Screens of You",
    headlineTop: "EVERY STEP",
    headlineAccent: "RECORDED.",
    kicker: "Tier II · Impatient · Surveillance Room",
    categoryTag: "Imprisoned",
    mechanicTag: "Space · Monitor Wall",
    teaser: "She sits you in front of a wall of CRT monitors and rewinds your entire escape, camera by camera, while pointing out every mistake you made.",
    unlockHint: "Watch anytime · Tier II (165–224 m)",
    thumb: n10Cctv,
    cardImg: n10CctvMonitor,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Cold blue monitor glow, a gloved finger on the frozen frame, and twelve cameras that never once lost sight of you.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she rewound your whole escape on twelve monitors; ${n} ${n === 1 ? "attempt" : "attempts"} to look away were corrected with a tap on the console.`,
    previewStats: stats(196, 23, 34, { dodged: 5, stumbles: 2 }),
    acts: [
      act("BROUGHT TO THE CONSOLE", 3.8, n10Cctv, {
        wideShot: true, objPos: "50% 30%", motion: "march", bpm: [160, 168], strobe: "teal",
        cues: [cue(0.2, "grunt"), cue(1.4, "heel", { val: 1.6 }), cue(2.4, "chairScrape", { jolt: 0.6 })],
        captions: [
          cap(0.3, 2.0, "you", "What is this place? All these screens—"),
          cap(2.1, 3.5, "her", "Sit. I want you to see what I saw."),
        ],
      }),
      act("REWIND", 5.8, n10CctvMonitor, {
        wideShot: true, objPos: "50% 36%", motion: "pushIn", bpm: [166, 158], strobe: "teal", breath: "slow",
        cues: [cue(0.5, "padlock"), cue(1.8, "polishStud"), cue(3.4, "chuckle")],
        captions: [
          cap(0.3, 2.3, "her", "Camera four. That's where you thought you'd lost me."),
          cap(2.4, 4.0, "her", "Camera nine. That's where you actually did."),
          cap(4.1, 5.5, "you", "…you were watching the whole time?"),
        ],
      }),
      act("THE FROZEN FRAME", 6.4, n10Cctv, {
        wideShot: true, objPos: "50% 30%", motion: "panicGlance", bpm: [170, 182], strobe: "red",
        struggle: str("bars", "MASH [SPACE] — LOOK AWAY FROM THE SCREENS", "TAP FAST — LOOK AWAY", 38, CCTV_TAUNTS),
        cues: [cue(0.8, "barRattle"), cue(2.2, "ropeSnap", { jolt: 0.8 }), cue(3.6, "padlock"), cue(5.0, "sternSting")],
        captions: [
          cap(0.3, 2.1, "you", "Please, I get it — you had cameras everywhere!"),
          cap(2.2, 4.2, "her", "You ran past eleven lenses and never saw one of them."),
          cap(4.3, 6.0, "her", "There was never a blind corner. Not one."),
        ],
      }),
      act("WRISTS TO THE CHAIR", 5.2, extraRopeTight, {
        wideShot: true, objPos: "50% 50%", motion: "pushIn", bpm: [174, 182], strobe: "teal",
        struggle: str("rope", "MASH [SPACE] — PULL OFF THE CONSOLE CHAIR", "TAP FAST — PULL FREE", 36, CCTV_TAUNTS),
        cues: [cue(0.7, "ropePull", { jolt: 0.8 }), cue(2.0, "ropeSnap", { jolt: 1.0, flash: true }), cue(3.4, "chairScrape", { jolt: 0.7 })],
        captions: [
          cap(0.3, 2.0, "you", "Let me up! I'm not watching this anymore!"),
          cap(2.1, 4.8, "her", "You are. And afterwards you'll sit here while I decide your tier."),
        ],
      }),
      act("MONITOR 12", 5.0, n10CctvMonitor, {
        wideShot: true, objPos: "50% 36%", motion: "pushIn", bpm: [160, 146], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.72, stamp: { text: "ALWAYS WATCHING", at: 2.2 },
        cues: [cue(0.4, "penScratch"), cue(2.0, "lightsOut", { dimTo: 0.5 })],
        captions: [
          cap(0.3, 2.4, "her", "Monitor twelve shows this room. That's the one I'll be watching you on."),
          cap(2.5, 4.7, "you", "…you're never going to turn them off, are you?"),
        ],
      }),
    ],
  },
  {
    id: "freight_lift_cage",
    code: "64",
    tier: 2,
    strictnessPct: 55,
    title: "Going Down",
    headlineTop: "DEEPER",
    headlineAccent: "STILL.",
    kicker: "Tier II · Impatient · Freight Elevator",
    categoryTag: "Imprisoned",
    mechanicTag: "Space · Lattice Gate",
    teaser: "She pulls the iron lattice gate of the freight lift shut and sends the cage down another fifty metres beneath the street.",
    unlockHint: "Watch anytime · Tier II (165–224 m)",
    thumb: n10Lift,
    cardImg: n10LiftGate,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Rusty cables, a red lamp receding above you, and her gloved hand on the gate lever all the way down.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she locked you in the freight lift and took you lower; ${n} ${n === 1 ? "shake" : "shakes"} of the lattice gate changed nothing.`,
    previewStats: stats(214, 25, 35, { dodged: 6, stumbles: 2 }),
    acts: [
      act("INTO THE CAGE", 3.6, n10Lift, {
        wideShot: true, objPos: "50% 30%", motion: "march", bpm: [164, 172], strobe: "teal",
        cues: [cue(0.2, "grunt"), cue(1.3, "heel", { val: 1.7 }), cue(2.2, "ropePull", { jolt: 0.7 })],
        captions: [
          cap(0.3, 1.9, "you", "An elevator? Where does this go?"),
          cap(2.0, 3.4, "her", "Down. Much further down than you've ever been."),
        ],
      }),
      act("LATTICE SLAMMED", 5.0, n10LiftGate, {
        wideShot: true, objPos: "50% 40%", motion: "slamSettle", bpm: [172, 182], strobe: "red",
        cues: [cue(0.5, "gateSlam", { jolt: 1.25, flash: true }), cue(1.8, "barRattle"), cue(3.0, "padlock", { knot: "GATE LOCKED" })],
        captions: [
          cap(0.3, 2.0, "you", "No— wait, don't close it!"),
          cap(2.1, 4.6, "her", "Too late. This gate has three locks and I hold all three keys."),
        ],
      }),
      act("THE DESCENT", 6.4, n10Lift, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [180, 190], strobe: "red",
        struggle: str("bars", "MASH [SPACE] — FORCE THE LATTICE OPEN", "TAP FAST — FORCE THE LATTICE", 38, LIFT_TAUNTS),
        cues: [cue(0.8, "barRattle"), cue(2.0, "ropeSnap", { jolt: 0.8 }), cue(3.2, "barRattle"), cue(4.6, "gateSlam", { jolt: 0.7 })],
        captions: [
          cap(0.3, 2.1, "you", "We're descending! The lamp just went past us!"),
          cap(2.2, 4.0, "her", "Fifty metres below the street. Then another fifty."),
          cap(4.1, 6.0, "her", "Keep rattling. The cables like the noise."),
        ],
      }),
      act("SUBLEVEL B9", 5.2, extraDarkCorridor, {
        wideShot: true, objPos: "50% 40%", motion: "pullOut", bpm: [176, 184], strobe: "amber",
        struggle: str("bars", "MASH [SPACE] — BOLT OUT OF THE CAGE", "TAP FAST — BOLT OUT", 34, LIFT_TAUNTS),
        cues: [cue(0.6, "gateSlam", { jolt: 1.0 }), cue(1.9, "barRattle"), cue(3.4, "heel", { val: 1.5 })],
        captions: [
          cap(0.3, 2.0, "you", "B9? There are four more levels down here?!"),
          cap(2.1, 4.8, "her", "There are. And not one of them has a way back up."),
        ],
      }),
      act("UNLOADED", 4.8, n10LiftGate, {
        wideShot: true, objPos: "50% 40%", motion: "pushIn", bpm: [164, 148], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.7, stamp: { text: "SUBLEVEL B9", at: 2.0 },
        cues: [cue(0.5, "padlock"), cue(1.8, "ropeSnap", { jolt: 0.8 }), cue(3.0, "lightsOut")],
        captions: [
          cap(0.3, 2.2, "her", "Out you get. Wrists first, then the cell."),
          cap(2.3, 4.5, "you", "…nobody even knows this floor exists…"),
        ],
      }),
    ],
  },

  // ========================================================================
  // TIER III · #65–#66
  // ========================================================================
  {
    id: "rope_harness",
    code: "65",
    tier: 3,
    strictnessPct: 74,
    title: "The Rope Harness",
    headlineTop: "STRUNG",
    headlineAccent: "UP TIGHT.",
    kicker: "Tier III · Strict · Workshop Harness",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space · Harness Struggle",
    teaser: "In her concrete workshop she wraps a full rope harness around your chest and shoulders and anchors it to an overhead pipe, taking up the slack every time you move.",
    unlockHint: "Watch anytime · Tier III (225–274 m)",
    thumb: n10Harness,
    cardImg: extraRopeTight,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Thick hemp across your denim jacket, an anchor above the pendant bulb, and her gloved hand pulling the final strap taut.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she built a full rope harness around you and anchored it to the ceiling; ${n} ${n === 1 ? "pull" : "pulls"} only tightened every strap.`,
    previewStats: stats(240, 28, 36, { dodged: 8, stumbles: 2 }),
    acts: [
      act("INTO THE WORKSHOP", 3.4, n10Harness, {
        wideShot: true, objPos: "50% 40%", motion: "march", bpm: [170, 178], strobe: "amber", fx: "swingBulb",
        cues: [cue(0.2, "grunt"), cue(1.4, "heel", { val: 1.6 }), cue(2.2, "ropePull", { jolt: 0.7 })],
        captions: [
          cap(0.3, 2.0, "you", "What is all this rope for?"),
          cap(2.1, 3.2, "her", "For keeping things exactly where I put them."),
        ],
      }),
      act("STRAPS ACROSS YOUR CHEST", 6.0, extraRopeTight, {
        wideShot: true, objPos: "50% 50%", motion: "pushIn", bpm: [178, 188], strobe: "amber", fx: "swingBulb",
        struggle: str("squirm", "MASH [SPACE] — SHRUG OFF THE STRAPS", "TAP FAST — SHRUG OFF THE STRAPS", undefined, HARNESS_TAUNTS),
        cues: [cue(0.7, "ropePull", { jolt: 0.9 }), cue(2.0, "ropeSnap", { jolt: 1.1, flash: true }), cue(3.4, "grunt"), cue(4.6, "ropeSnap", { jolt: 1.0 })],
        captions: [
          cap(0.3, 2.0, "you", "That's too tight across my ribs—!"),
          cap(2.1, 3.9, "her", "Shoulders, chest, wrists. Each one gets its own knot."),
          cap(4.0, 5.8, "her", "Breathe shallow. It's easier that way."),
        ],
      }),
      act("ANCHORED TO THE PIPE", 6.6, n10Harness, {
        wideShot: true, objPos: "50% 40%", motion: "dizzySway", bpm: [184, 194], strobe: "amber", fx: "swingBulb",
        struggle: str("rope", "MASH [SPACE] — BREAK THE CEILING ANCHOR", "TAP FAST — BREAK THE ANCHOR", 36, HARNESS_TAUNTS),
        cues: [cue(0.8, "ropeSnap", { jolt: 1.0, flash: true }), cue(2.2, "ropePull", { jolt: 0.9 }), cue(3.6, "chairScrape", { jolt: 0.8 }), cue(5.0, "ropeSnap", { jolt: 1.0 })],
        captions: [
          cap(0.3, 2.1, "you", "I can't even sit down! My legs are going numb!"),
          cap(2.2, 4.0, "her", "That's the point. The pipe takes your weight, not your knees."),
          cap(4.1, 6.2, "you", "Please— just one knot looser!"),
        ],
      }),
      act("LAST KNOT", 5.2, sceneRopes, {
        objPos: "50% 52%", motion: "pushIn", bpm: [188, 196], strobe: "red",
        struggle: str("rope", "MASH [SPACE] — REACH THE FINAL KNOT", "TAP FAST — REACH THE KNOT", 32, HARNESS_TAUNTS),
        cues: [cue(0.7, "ropeSnap", { jolt: 1.0 }), cue(2.0, "ropeSnap", { jolt: 1.1, flash: true }), cue(3.4, "ropePull", { jolt: 0.9 })],
        captions: [
          cap(0.3, 2.0, "her", "One more knot, behind your back where you can't reach it."),
          cap(2.1, 4.8, "you", "You can't leave me hanging here all night!"),
        ],
      }),
      act("LEFT HANGING", 4.8, n10Harness, {
        wideShot: true, objPos: "50% 40%", motion: "pullOut", bpm: [168, 138], strobe: "dim", breath: "slow", fadeOutFrom: 0.68, fx: "swingBulb",
        stamp: { text: "HANGING IN B9", at: 2.1 },
        cues: [cue(0.5, "chuckle"), cue(1.8, "lightsOut", { dimTo: 0.36 }), cue(3.0, "heel", { val: 3.4, pan: 0.2 })],
        captions: [
          cap(0.3, 2.2, "her", "I'll check on you when the pendulum bulb burns out."),
          cap(2.3, 4.5, "you", "…don't leave me like this… please…"),
        ],
      }),
    ],
  },
  {
    id: "polaroid_wall",
    code: "66",
    tier: 3,
    strictnessPct: 81,
    title: "The Collection",
    headlineTop: "ENTRY",
    headlineAccent: "N° 53.",
    kicker: "Tier III · Strict · Polaroid Wall",
    categoryTag: "Humiliation",
    mechanicTag: "Space · The Photograph",
    teaser: "She photographs you bound in the chair, waits for the instant film to develop, and pins you to a wall crowded with every runner who came before you.",
    unlockHint: "Watch anytime · Tier III (225–274 m)",
    thumb: n10Polaroid,
    cardImg: n10PolaroidWall,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Dozens of pinned faces, red string between them, and one fresh photograph drying under the pendant bulb — yours.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she added your photograph to her wall of captured runners; ${n} ${n === 1 ? "attempt" : "attempts"} to hide your face made the shot even better.`,
    previewStats: stats(258, 30, 37, { dodged: 9, stumbles: 1 }),
    acts: [
      act("THE WALL", 4.0, n10PolaroidWall, {
        wideShot: true, objPos: "50% 36%", motion: "pushIn", bpm: [168, 176], strobe: "amber", fx: "swingBulb",
        cues: [cue(0.3, "grunt"), cue(1.6, "penScratch"), cue(2.6, "chuckle")],
        captions: [
          cap(0.3, 2.1, "you", "All these photos… who are these people?!"),
          cap(2.2, 3.8, "her", "Everyone who thought they could outrun me."),
        ],
      }),
      act("HOLD STILL FOR THE CAMERA", 6.0, n10Polaroid, {
        wideShot: true, objPos: "50% 30%", motion: "panicGlance", bpm: [178, 188], strobe: "amber", fx: "swingBulb",
        struggle: str("chair", "MASH [SPACE] — TURN YOUR FACE AWAY", "TAP FAST — TURN AWAY", 36, POLAROID_TAUNTS),
        cues: [cue(0.8, "cameraClick", { flash: true, jolt: 0.6 }), cue(2.4, "chairScrape", { jolt: 0.7 }), cue(4.0, "cameraClick", { flash: true, jolt: 0.6 })],
        captions: [
          cap(0.3, 2.0, "you", "Don't take my picture! Let me out of this chair!"),
          cap(2.1, 3.9, "her", "Hold that terrified expression. That's the one I want."),
          cap(4.0, 5.8, "her", "There. Two exposures in case the first one blinks."),
        ],
      }),
      act("WAITING FOR IT TO DEVELOP", 5.4, endChairClose, {
        wideShot: true, objPos: "54% 0%", motion: "pushIn", bpm: [172, 160], strobe: "amber", breath: "slow", fx: "swingBulb",
        cues: [cue(0.5, "polishStud"), cue(2.0, "penScratch"), cue(3.4, "chuckle")],
        captions: [
          cap(0.3, 2.2, "you", "What happens when it develops? What do you do with it?"),
          cap(2.3, 4.0, "her", "I write your distance on the white border. Then I pin it up."),
          cap(4.1, 5.2, "her", "Fifty-two before you. None of them got down."),
        ],
      }),
      act("PINNED TO THE WALL", 6.0, n10PolaroidWall, {
        wideShot: true, objPos: "50% 36%", motion: "pushIn", bpm: [180, 190], strobe: "red",
        struggle: str("chair", "MASH [SPACE] — LUNGE FOR THE WALL", "TAP FAST — LUNGE FOR THE WALL", 32, POLAROID_TAUNTS),
        cues: [cue(0.7, "ropePull", { jolt: 0.8 }), cue(1.9, "penScratch"), cue(3.0, "ropeSnap", { jolt: 1.0, flash: true }), cue(4.2, "cameraClick")],
        captions: [
          cap(0.3, 2.0, "you", "Take it down! I'm not one of your trophies!"),
          cap(2.1, 4.1, "her", "Entry fifty-three. Distance run, time survived, the look on your face."),
          cap(4.2, 5.8, "her", "Look — you're right between the two who almost made the door."),
        ],
      }),
      act("THE RED STRING", 5.2, n10Polaroid, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", bpm: [166, 146], strobe: "dim", breath: "slow", fadeOutFrom: 0.68,
        stamp: { text: "N° 53", at: 2.1 },
        cues: [cue(0.4, "penScratch"), cue(1.6, "ropeSnap", { jolt: 0.7 }), cue(3.0, "lightsOut", { dimTo: 0.4 })],
        captions: [
          cap(0.3, 2.2, "her", "One more red string from your photo to mine. That's how the collection works."),
          cap(2.3, 4.8, "you", "…somebody will come looking for me…"),
        ],
      }),
    ],
  },

  // ========================================================================
  // TIER IV · #67–#68
  // ========================================================================
  {
    id: "shipping_container",
    code: "67",
    tier: 4,
    strictnessPct: 89,
    title: "Sealed Cargo",
    headlineTop: "SHIPPED",
    headlineAccent: "AT DAWN.",
    kicker: "Tier IV · Ruthless · Container Abduction",
    categoryTag: "Kidnapped",
    mechanicTag: "Space · Container Doors",
    teaser: "On a rain-lashed shipping dock she walks you to an open rust-red container, lashes your wrists to the inner rail, and swings the steel doors shut.",
    unlockHint: "Watch anytime · Tier IV (275–314 m)",
    thumb: n10Container,
    cardImg: n10ContainerDark,
    cardObjPos: "50% 40%",
    cardShiftRight: true,
    cardSubline: "A black SUV idling behind you, a floodlight in the pouring rain, and a container that sails at first light.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she loaded you into a sealed shipping container; ${n} ${n === 1 ? "bang" : "bangs"} on the steel answered only with rain and a distant horn.`,
    previewStats: stats(298, 33, 42, { dodged: 12, stumbles: 1 }),
    acts: [
      act("THE RAIN-SLICKED DOCK", 3.8, n10Container, {
        wideShot: true, objPos: "50% 30%", motion: "march", bpm: [176, 184], strobe: "teal", fx: "rain",
        cues: [cue(0.15, "grunt"), cue(0.4, "rainBed", { val: 11.0, pan: 0.24 }), cue(1.4, "thunder"), cue(2.0, "heel", { val: 1.8 })],
        captions: [
          cap(0.3, 2.0, "you", "A shipping dock?! Where are you taking me?!"),
          cap(2.1, 3.5, "her", "Somewhere with no extradition and no visitors."),
        ],
      }),
      act("INTO THE CONTAINER", 5.6, n10ContainerDark, {
        wideShot: true, objPos: "50% 40%", motion: "slamSettle", bpm: [182, 190], strobe: "teal", fx: "rain",
        struggle: str("van", "MASH [SPACE] — BACK OUT OF THE CONTAINER", "TAP FAST — BACK OUT", 36, CONTAINER_TAUNTS),
        cues: [cue(0.8, "ropeSnap", { jolt: 0.9 }), cue(2.0, "trunkSlam", { jolt: 1.0 }), cue(3.4, "ropePull", { jolt: 0.9 })],
        captions: [
          cap(0.3, 2.0, "you", "No! Not in there — it's completely dark!"),
          cap(2.1, 3.9, "her", "Inside. Wrists to the rail. Sit against the steel wall."),
          cap(4.0, 5.4, "her", "This one's loaded onto a ship at dawn."),
        ],
      }),
      act("DOORS SWINGING SHUT", 6.2, n10Container, {
        wideShot: true, objPos: "50% 30%", motion: "panicGlance", bpm: [188, 196], strobe: "red", fx: "rain",
        overlay: "vanDoorsClose", closeWindow: [0.18, 0.84], muffleRange: [0.0, 0.62],
        struggle: str("van", "MASH [SPACE] — STOP THE STEEL DOORS", "TAP FAST — STOP THE DOORS", 34, CONTAINER_TAUNTS),
        cues: [cue(0.8, "ropeSnap", { jolt: 0.9 }), cue(2.4, "trunkSlam", { jolt: 1.0 }), cue(5.1, "vanDoorSlam", { jolt: 1.4, flash: true, knot: "SEALED" })],
        captions: [
          cap(0.3, 2.1, "you", "Wait— the light's getting smaller! Don't shut them!"),
          cap(2.2, 4.0, "her", "Bang on the steel all you like. The dock is empty at this hour."),
          cap(4.1, 5.9, "her", "The locking bar goes down now. Goodnight."),
        ],
      }),
      act("SEALED STEEL", 6.0, n10ContainerDark, {
        wideShot: true, objPos: "50% 40%", brightness: 0.08, motion: "roadBump", bpm: [182, 172], strobe: "none", breath: "muffled",
        overlay: "trunkSealed", muffleRange: [0.82, 0.82], fx: "dark",
        cues: [cue(0.6, "muffledThump", { jolt: 0.8 }), cue(1.8, "muffledThump", { jolt: 0.7 }), cue(2.6, "thunder"), cue(4.0, "muffledThump", { jolt: 0.6 })],
        captions: [
          cap(0.4, 2.6, "you", "Hello?! Somebody! I'm locked in a container!", "You · inside steel"),
          cap(2.7, 5.6, "you", "…it's raining on the roof… is that a ship's horn…?", "You · gasping"),
        ],
      }),
      act("DAWN DEPARTURE", 5.2, endMirrorClose, {
        wideShot: true, objPos: "42% 28%", motion: "roadBump", bpm: [160, 136], strobe: "dim", breath: "slow", fx: "highway",
        fadeOutFrom: 0.72, stamp: { text: "SHIPPED", at: 2.6 },
        cues: [cue(0.2, "rainBed", { val: 5.0, pan: 0.18 }), cue(0.5, "engineDrive", { val: 5.0 }), cue(2.4, "thunder")],
        captions: [
          cap(0.3, 2.4, "her", "By sunrise there'll be an ocean between you and that tunnel."),
          cap(2.5, 4.8, "you", "…nobody's ever going to find this container…", "You · trembling"),
        ],
      }),
    ],
  },
  {
    id: "false_rescue_door",
    code: "68",
    tier: 4,
    strictnessPct: 93,
    title: "The False Rescue",
    headlineTop: "HOPE",
    headlineAccent: "CLOSED.",
    kicker: "Tier IV · Ruthless · The Open Door",
    categoryTag: "Kidnapped",
    mechanicTag: "Space · Reach the Door",
    teaser: "A warm door swings open at the end of the corridor. You crawl toward the light — and she is standing in the doorway, blocking the only exit you ever saw.",
    unlockHint: "Watch anytime · Tier IV (275–314 m)",
    thumb: n10FalseDoor,
    cardImg: n10FalseHope,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Warm light on wet concrete, her silhouette filling the frame, one gloved hand flat on the doorframe. The door was never yours.",
    verdict: (s, n) =>
      `At ${s.distanceRun} m she opened the exit just to stand in it; ${n} ${n === 1 ? "crawl" : "crawls"} toward the warm light ended at her boots.`,
    previewStats: stats(306, 34, 43, { dodged: 13, stumbles: 1 }),
    acts: [
      act("LIGHT AT THE END", 4.2, n10FalseHope, {
        wideShot: true, objPos: "50% 34%", motion: "pullOut", bpm: [168, 152], strobe: "teal", breath: "slow",
        cues: [cue(0.3, "gateSlam", { jolt: 0.6 }), cue(1.6, "heel", { val: 3.0, pan: 0.2 })],
        captions: [
          cap(0.3, 2.2, "you", "A door… an open door! There's light coming through!"),
          cap(2.3, 4.0, "you", "I can make it. I just have to get to the end of the corridor."),
        ],
      }),
      act("CRAWLING TOWARD IT", 6.0, n10FalseDoor, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [176, 188], strobe: "teal",
        struggle: str("van", "MASH [SPACE] — CRAWL TO THE OPEN DOOR", "TAP FAST — CRAWL TO THE DOOR", 36, DOOR_TAUNTS),
        cues: [cue(0.8, "grunt"), cue(2.2, "ropePull", { jolt: 0.8 }), cue(3.6, "grunt"), cue(4.8, "heel", { val: 1.4, pan: 0.1 })],
        captions: [
          cap(0.3, 2.0, "you", "Almost there… just a few more metres…"),
          cap(2.1, 4.0, "her", "Take your time. I'll be right here in the doorway."),
          cap(4.1, 5.8, "you", "…no. No, that's her silhouette…"),
        ],
      }),
      act("SHE OPENS IT WIDER", 5.4, n10FalseHope, {
        wideShot: true, objPos: "50% 34%", motion: "panicGlance", bpm: [184, 194], strobe: "red",
        struggle: str("van", "MASH [SPACE] — LUNGE PAST HER BOOTS", "TAP FAST — LUNGE PAST", 32, DOOR_TAUNTS),
        cues: [cue(0.7, "gateSlam", { jolt: 0.9 }), cue(2.0, "bootStomp", { jolt: 0.9 }), cue(3.4, "ropeSnap", { jolt: 0.9 })],
        captions: [
          cap(0.3, 2.0, "her", "Go on then. Try to squeeze past my heels."),
          cap(2.1, 3.9, "you", "Let me through! That's daylight behind you!"),
          cap(4.0, 5.2, "her", "It's a floodlight and a loading dock. I picked it myself."),
        ],
      }),
      act("GLOVE OVER YOUR MOUTH", 6.2, endGlove3p, {
        wideShot: true, objPos: "44% 34%", motion: "dizzySway", bpm: [190, 140], strobe: "red",
        breath: "muffled", muffleRange: [0.2, 0.6], tunnelRange: [0.12, 0.52], blurRange: [0, 2.5], doubleVision: [0, 0.32],
        struggle: str("glove", "MASH [SPACE] — SHOUT INTO THE LIGHT", "TAP FAST — SHOUT", undefined, DOOR_TAUNTS, [100, 40]),
        cues: [cue(0.7, "glovePress", { jolt: 1.2, flash: true }), cue(1.6, "whisperShh", { val: 1.0 }), cue(3.0, "muffledGasp", { val: 0.8 }), cue(4.6, "glovePress", { jolt: 1.0 })],
        captions: [
          cap(0.3, 2.0, "you", "MMPH—! HELP! MMH—!"),
          cap(2.1, 4.0, "her", "Shh. Nobody out there is coming through this door."),
          cap(4.1, 5.9, "you", "…mmh… the light… it's going away…"),
        ],
      }),
      act("DOOR CLOSED", 5.6, endGlove3pTight, {
        wideShot: true, objPos: "46% 24%", motion: "dizzySway", bpm: [136, 52], strobe: "dim",
        breath: "none", eyelids: "passout", fadeOutFrom: 0.6, muffleRange: [0.6, 1.0], tunnelRange: [0.52, 0.95], blurRange: [2.5, 9.0], heartStopAt: 0.86,
        cues: [cue(0.9, "passOut"), cue(1.8, "gateSlam", { jolt: 1.2, flash: true })],
        captions: [cap(0.3, 3.4, "her", "There. Hope closed, lights out, and you're still mine.")],
      }),
      act("NO EXIT", 3.2, glovePress, {
        kind: "black", noBlinkIn: true, bpm: [0, 0], breath: "none", heartStopAt: 0, strobe: "none", fx: "dark",
        stamp: { text: "FALSE HOPE", at: 0.6 },
        cues: [cue(1.2, "heel", { val: 3.4, pan: 0.2 }), cue(2.1, "heel", { val: 6.0, pan: 0.4 })],
      }),
    ],
  },

  // ========================================================================
  // TIER V · #69–#70
  // ========================================================================
  {
    id: "the_ledger",
    code: "69",
    tier: 5,
    strictnessPct: 98,
    title: "The Ledger",
    headlineTop: "SIGNED",
    headlineAccent: "& FILED.",
    kicker: "Tier V · Merciless · Permanent Record",
    categoryTag: "Extortion",
    mechanicTag: "Space · Sign the Line",
    teaser: "In a concrete records office, she opens a leather ledger full of names and calmly writes yours in — distance run, time survived, and the debt you'll never finish paying.",
    unlockHint: "Watch anytime · Tier V (315+ m)",
    thumb: n10Ledger,
    cardImg: n10LedgerClose,
    cardObjPos: "50% 40%",
    cardShiftRight: true,
    cardSubline: "Fifty-two lines before yours, a fountain pen, a brass key on the desk, and no final page in the book.",
    verdict: (s, n) =>
      `Your ${s.distanceRun} m run earned a permanent line in her ledger; ${n} ${n === 1 ? "refusal" : "refusals"} to sign were noted in the margin as part of the debt.`,
    previewStats: stats(338, 37, 50, { dodged: 16, stumbles: 0 }),
    acts: [
      act("THE RECORDS OFFICE", 3.8, n10Ledger, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [172, 180], strobe: "amber", fx: "swingBulb",
        cues: [cue(0.2, "grunt"), cue(1.3, "chairScrape", { jolt: 0.7 }), cue(2.3, "penScratch")],
        captions: [
          cap(0.3, 2.0, "you", "Why are there so many books down here?"),
          cap(2.1, 3.5, "her", "Because I keep very good records."),
        ],
      }),
      act("FIFTY-TWO ENTRIES", 5.4, n10LedgerClose, {
        wideShot: true, objPos: "50% 44%", motion: "pushIn", bpm: [176, 166], strobe: "amber", breath: "slow", fx: "swingBulb",
        cues: [cue(0.5, "penScratch"), cue(2.2, "polishStud"), cue(3.8, "chuckle")],
        captions: [
          cap(0.3, 2.2, "you", "These are names… and dates… all in the same handwriting."),
          cap(2.3, 4.0, "her", "Name, distance run, time survived, final outcome."),
          cap(4.1, 5.2, "her", "Turn to the last filled page. That's where you come in."),
        ],
      }),
      act("WRITE IT DOWN", 6.2, n10Ledger, {
        wideShot: true, objPos: "50% 30%", motion: "panicGlance", bpm: [182, 192], strobe: "amber", fx: "swingBulb",
        struggle: str("chair", "MASH [SPACE] — KNOCK THE PEN AWAY", "TAP FAST — KNOCK THE PEN AWAY", 34, LEDGER_TAUNTS),
        cues: [cue(0.8, "penScratch"), cue(2.0, "ropeSnap", { jolt: 0.9 }), cue(3.2, "penScratch"), cue(4.6, "bootStomp", { jolt: 0.7 })],
        captions: [
          cap(0.3, 2.0, "you", "Don't write my name in there! I'm not staying!"),
          cap(2.1, 3.9, "her", "The pen doesn't care. Neither does the book."),
          cap(4.0, 5.9, "her", "Distance: " + "three hundred and thirty-eight metres. Best this year."),
        ],
      }),
      act("THE OUTCOME COLUMN", 5.6, n10LedgerClose, {
        wideShot: true, objPos: "50% 44%", motion: "pushIn", bpm: [186, 194], strobe: "red",
        struggle: str("chair", "MASH [SPACE] — TEAR THE PAGE OUT", "TAP FAST — TEAR THE PAGE", 30, LEDGER_TAUNTS),
        cues: [cue(0.7, "penScratch"), cue(1.8, "ropeSnap", { jolt: 1.0, flash: true }), cue(3.2, "penScratch"), cue(4.4, "sternSting")],
        captions: [
          cap(0.3, 2.0, "you", "What does it say under 'outcome'?!"),
          cap(2.1, 3.8, "her", "The same word as every other line. Kept."),
          cap(3.9, 5.3, "you", "…there's no last page in this book…"),
        ],
      }),
      act("THE BRASS KEY", 5.2, n10Ledger, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [172, 154], strobe: "amber", breath: "slow", fx: "swingBulb",
        cues: [cue(0.6, "padlock"), cue(2.0, "penScratch"), cue(3.2, "chuckle")],
        captions: [
          cap(0.3, 2.1, "you", "That key on the desk — is that for the way out?"),
          cap(2.2, 4.8, "her", "It's for your cell. The book and the key stay together, right here."),
        ],
      }),
      act("FILED", 4.8, n10LedgerClose, {
        wideShot: true, objPos: "50% 44%", motion: "pullOut", bpm: [154, 120], strobe: "dim", breath: "slow", fadeOutFrom: 0.68,
        stamp: { text: "ENTRY N° 53", at: 2.0 }, fx: "swingBulb",
        cues: [cue(0.5, "penScratch"), cue(1.8, "padlock"), cue(2.8, "lightsOut", { dimTo: 0.3 })],
        captions: [cap(0.3, 3.6, "her", "Signed and filed. You're officially part of the collection now.")],
      }),
    ],
  },
  {
    id: "the_last_door",
    code: "70",
    tier: 5,
    strictnessPct: 100,
    title: "The Last Door",
    headlineTop: "THE LAST",
    headlineAccent: "DOOR.",
    kicker: "Tier V · Merciless · Ultimate Finale",
    categoryTag: "Full Abduction",
    mechanicTag: "2× Space · Everything",
    teaser: "The longest, strictest conclusion: hauled through the whole facility, silenced under her glove, photographed, entered in the ledger, and walked through a steel vault door that seals behind you forever.",
    unlockHint: "Watch anytime · Tier V (315+ m, flawless run)",
    thumb: n10LastDoor,
    cardImg: n10VaultWheel,
    cardObjPos: "50% 36%",
    cardShiftRight: true,
    cardSubline: "One brass wheel, one red lamp, sixty feet of concrete above your head — and no handle on the inside.",
    verdict: (s, n, gm) =>
      `An unmatched ${s.distanceRun} m run earned her ultimate ending: glove, ledger, container and vault. ${n} struggles (${gm} against her glove) before the wheel turned for the last time.`,
    previewStats: stats(358, 40, 55, { dodged: 18, stumbles: 0, flashesUsed: 2, steamUsed: 2 }),
    acts: [
      act("END OF THE LINE", 3.2, n10LastDoor, {
        wideShot: true, objPos: "50% 30%", motion: "march", bpm: [180, 188], strobe: "red",
        cues: [cue(0.15, "grunt"), cue(1.2, "heel", { val: 1.8 }), cue(2.2, "sternSting")],
        captions: [
          cap(0.3, 1.8, "her", "You ran further than anyone in the book."),
          cap(1.9, 3.0, "her", "So you get the full tour before the last door closes.", "her", "cruel"),
        ],
      }),
      act("THE CAGE DOWN", 4.6, n10LiftGate, {
        wideShot: true, objPos: "50% 40%", motion: "dizzySway", bpm: [184, 192], strobe: "teal",
        struggle: str("bars", "MASH [SPACE] — HOLD THE LATTICE GATE", "TAP FAST — HOLD THE GATE", 34, LIFT_TAUNTS),
        cues: [cue(0.6, "gateSlam", { jolt: 1.1 }), cue(1.8, "barRattle"), cue(3.2, "padlock")],
        captions: [
          cap(0.3, 2.0, "you", "We're going deeper? How many levels are there?!"),
          cap(2.1, 4.3, "her", "Enough that the surface is a rumour to you now."),
        ],
      }),
      act("STRUNG & SILENCED", 6.4, endGlove3p, {
        wideShot: true, objPos: "44% 34%", motion: "dizzySway", bpm: [190, 148], strobe: "red",
        breath: "muffled", muffleRange: [0.2, 0.6], tunnelRange: [0.1, 0.5], blurRange: [0, 2.5], doubleVision: [0, 0.3],
        struggle: str("glove", "MASH [SPACE] — PUSH HER GLOVE OFF!", "TAP FAST — PUSH HER GLOVE OFF!", undefined, FINAL_TAUNTS, [100, 38]),
        cues: [cue(0.7, "glovePress", { jolt: 1.3, flash: true }), cue(1.5, "whisperShh", { val: 1.1 }), cue(2.9, "muffledGasp", { val: 0.8 }), cue(4.2, "glovePress", { jolt: 1.1 }), cue(5.2, "passOut")],
        captions: [
          cap(0.3, 2.0, "you", "MMPH—! MMH—! NN—!"),
          cap(2.1, 3.9, "her", "Shh. Mouth and nose, just like I promised.", "her", "whisper"),
          cap(4.0, 6.0, "you", "…mmh… can't… see…"),
        ],
      }),
      act("ENTRY N° 53", 5.0, n10PolaroidWall, {
        wideShot: true, objPos: "50% 36%", motion: "panicGlance", bpm: [120, 160], strobe: "amber", fx: "swingBulb",
        eyelids: "wakeup", blurRange: [5.0, 0], muffleRange: [0.7, 0.1],
        struggle: str("chair", "MASH [SPACE] — LUNGE FOR THE WALL", "TAP FAST — LUNGE FOR THE WALL", 32, POLAROID_TAUNTS),
        cues: [cue(0.6, "cameraClick", { flash: true }), cue(1.8, "penScratch"), cue(3.0, "ropeSnap", { jolt: 0.9 })],
        captions: [
          cap(0.6, 2.2, "you", "…a photograph of me… on a wall full of them…"),
          cap(2.3, 4.7, "her", "Wake up. I need you awake for your entry in the ledger."),
        ],
      }),
      act("THE LEDGER & THE CONTAINER", 5.8, n10LedgerClose, {
        wideShot: true, objPos: "50% 44%", motion: "pushIn", bpm: [170, 186], strobe: "amber", fx: "swingBulb",
        struggle: str("chair", "MASH [SPACE] — REFUSE TO SIGN", "TAP FAST — REFUSE TO SIGN", 30, LEDGER_TAUNTS),
        cues: [cue(0.7, "penScratch"), cue(1.9, "ropeSnap", { jolt: 1.0 }), cue(3.2, "penScratch"), cue(4.4, "padlock")],
        captions: [
          cap(0.3, 2.0, "you", "I'm not signing anything! Let me out of here!"),
          cap(2.1, 3.8, "her", "Distance, time, outcome. The container sails at dawn either way."),
          cap(3.9, 5.5, "her", "But you're not going on the ship. You're staying with me."),
        ],
      }),
      act("RAIN ON THE DOCK", 5.2, n10Container, {
        wideShot: true, objPos: "50% 30%", motion: "march", bpm: [182, 190], strobe: "teal", fx: "rain",
        cues: [cue(0.2, "rainBed", { val: 6.0, pan: 0.22 }), cue(1.0, "thunder"), cue(2.0, "heel", { val: 1.7, pan: -0.15 }), cue(3.4, "vanDoorSlam", { jolt: 0.8 })],
        captions: [
          cap(0.3, 2.1, "you", "Why bring me out to the rain if I'm staying here?!"),
          cap(2.2, 4.8, "her", "So you could see how far the world outside really is."),
        ],
      }),
      act("THE FALSE DOOR AGAIN", 5.4, n10FalseHope, {
        wideShot: true, objPos: "50% 34%", motion: "pullOut", bpm: [176, 188], strobe: "teal",
        struggle: str("van", "MASH [SPACE] — ONE LAST RUN FOR THE LIGHT", "TAP FAST — RUN FOR THE LIGHT", 28, DOOR_TAUNTS),
        cues: [cue(0.7, "grunt"), cue(2.0, "ropePull", { jolt: 0.9 }), cue(3.4, "bootStomp", { jolt: 0.9 }), cue(4.4, "gateSlam", { jolt: 1.0 })],
        captions: [
          cap(0.3, 2.0, "you", "There's the light again — I can still make it!"),
          cap(2.1, 5.0, "her", "One last door. I open it so you can watch it close.", "her", "cruel"),
        ],
      }),
      act("THE WHEEL TURNS", 6.0, n10VaultWheel, {
        wideShot: true, objPos: "50% 36%", motion: "pushIn", bpm: [186, 194], strobe: "red",
        struggle: str("bars", "MASH [SPACE] — STOP THE BRASS WHEEL", "TAP FAST — STOP THE WHEEL", 26, FINAL_TAUNTS),
        cues: [cue(0.8, "barRattle"), cue(2.0, "ropeSnap", { jolt: 1.0 }), cue(3.2, "gateSlam", { jolt: 1.2, flash: true }), cue(4.4, "padlock")],
        captions: [
          cap(0.3, 2.0, "you", "No— not the vault! Don't turn that wheel!"),
          cap(2.1, 4.0, "her", "Steel, concrete, sixty feet of rock. No handle on the inside."),
          cap(4.1, 5.7, "you", "…please… I'll polish the boots… I'll do anything…"),
        ],
      }),
      act("SILENCED ONE LAST TIME", 5.6, endGlove3pTight, {
        wideShot: true, objPos: "46% 24%", motion: "dizzySway", bpm: [140, 48], strobe: "red",
        breath: "none", eyelids: "passout", fadeOutFrom: 0.6, muffleRange: [0.65, 1.0], tunnelRange: [0.55, 0.96], blurRange: [3.0, 10.0], satRange: [0.9, 0.18], doubleVision: [0.35, 0.9], heartStopAt: 0.86,
        struggle: str("glove", "MASH [SPACE] — STAY AWAKE…", "TAP — STAY AWAKE…", undefined, FINAL_TAUNTS, [40, 0], 0.74),
        cues: [cue(0.6, "glovePress", { jolt: 1.2, flash: true }), cue(1.4, "whisperShh"), cue(2.4, "muffledGasp", { val: 0.35 }), cue(3.6, "passOut")],
        captions: [
          cap(0.3, 2.0, "her", "Shh. Sleep while I close it.", "her", "whisper"),
          cap(2.1, 4.8, "you", "…hh… I can't… hear… the wheel… anymore…"),
        ],
      }),
      act("THE LAST DOOR", 6.0, n10LastDoor, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", bpm: [112, 62], strobe: "dim", breath: "slow", fadeOutFrom: 0.6,
        stamp: { text: "NO HANDLE INSIDE", at: 2.2 }, fx: "dark",
        cues: [cue(0.6, "gateSlam", { jolt: 1.4, flash: true }), cue(1.6, "padlock"), cue(2.6, "lightsOut"), cue(3.8, "heel", { val: 4.0, pan: 0.2 }), cue(4.6, "heel", { val: 7.0, pan: 0.4 })],
        captions: [
          cap(0.3, 2.3, "her", "Goodnight. That was the last door you'll ever see close."),
          cap(2.4, 4.4, "you", "…where… where did the light go…?", "You · fading"),
        ],
      }),
      act("SEALED", 3.0, glovePress, {
        kind: "black", noBlinkIn: true, bpm: [0, 0], breath: "none", heartStopAt: 0, strobe: "none", fx: "dark",
        stamp: { text: "END OF THE LINE", at: 0.5 },
      }),
    ],
  },
];
