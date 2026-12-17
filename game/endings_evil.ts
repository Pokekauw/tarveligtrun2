// 10 "Nightmare" endings (#71–#80) — 2 i hver strenghedskategori.
// De har egen knap i menuen og er ikke en del af den tilfældige jagt-udvælgelse.
// Nye set pieces: tilbage ved støvlerne, buret, gaffatape, håndjern, telefonsamtalen,
// kølerummet, oublietten, "ingen kort kender dette niveau", dybfryseren og den sidste latter.

import prologPov from "../assets/prolog_pov.webp";
import prologPovHand from "../assets/prolog_pov_hand.webp";
import prologPovFace from "../assets/prolog_pov_face.webp";
import evilCage from "../assets/evil_cage.webp";
import evilCageBars from "../assets/evil_cage_bars.webp";
import evilCageBoot from "../assets/evil_cage_boot.webp";
import evilTape from "../assets/evil_tape.webp";
import evilTapeMouth from "../assets/evil_tape_mouth.webp";
import evilTapeHands from "../assets/evil_tape_hands.webp";
import evilCold from "../assets/evil_cold.webp";
import evilColdFace from "../assets/evil_cold_face.webp";
import evilColdFrost from "../assets/evil_cold_frost.webp";
import evilPhone from "../assets/evil_phone.webp";
import evilPhoneFace from "../assets/evil_phone_face.webp";
import evilPhoneHand from "../assets/evil_phone_hand.webp";
import evilCuffed from "../assets/evil_cuffed.webp";
import evilCuffedChain from "../assets/evil_cuffed_chain.webp";
import evilCuffedWalk from "../assets/evil_cuffed_walk.webp";
import evilOubliette from "../assets/evil_oubliette.webp";
import evilOublietteGrate from "../assets/evil_oubliette_grate.webp";
import evilOublietteDark from "../assets/evil_oubliette_dark.webp";
import n10LiftGate from "../assets/n10_lift_gate.webp";
import n10Ledger from "../assets/n10_ledger.webp";
import extraDarkCorridor from "../assets/extra_dark_corridor.webp";
import endDragCorridor from "../assets/end_drag_corridor.webp";
import sceneGrab from "../assets/scene_01_grab.webp";
import glovePress from "../assets/glove_press.webp";
import type { ActCaption, ActCue, ActStruggle, AudioCueKind, EndingAct, EndingDef, StruggleKind } from "./endings";
import type { ChaseStats } from "./chaseEngine";

const mkStats = (
  distanceRun: number,
  elapsed: number,
  peakSpeedKmh: number,
  extra: Partial<ChaseStats> = {}
): ChaseStats => ({
  elapsed,
  distanceRun,
  peakSpeedKmh,
  dodged: extra.dodged ?? 8,
  stumbles: extra.stumbles ?? 2,
  steamUsed: extra.steamUsed ?? 0,
  flashesUsed: extra.flashesUsed ?? 0,
  reason: extra.reason ?? "caught",
});

type CueOpts = Partial<Omit<ActCue, "at" | "sfx">>;
const q = (at: number, sfx?: AudioCueKind, opts: CueOpts = {}): ActCue => ({
  at,
  ...(sfx ? { sfx } : {}),
  ...opts,
});

const c = (
  from: number,
  to: number,
  speaker: "her" | "you" | "card",
  text: string,
  label?: string,
  tone?: "normal" | "cruel" | "whisper"
): ActCaption => ({ from, to, speaker, text, ...(label ? { label } : {}), ...(tone ? { tone } : {}) });

type ActOpts = Partial<Omit<EndingAct, "status" | "duration" | "img">>;
const a = (status: string, duration: number, img: string, opts: ActOpts = {}): EndingAct => ({
  status,
  duration,
  img,
  bpm: [170, 178],
  breath: "panic",
  strobe: "red",
  fx: "dust",
  ...opts,
});

const s = (
  kind: StruggleKind,
  prompt: string,
  touchPrompt: string,
  capv?: number,
  taunts?: string[],
  air?: [number, number]
): ActStruggle => ({
  kind,
  prompt,
  touchPrompt,
  ...(capv !== undefined ? { cap: capv } : {}),
  ...(taunts ? { taunts } : {}),
  ...(air ? { airRange: air } : {}),
});

const LAUGH = ["That's it. Right where you belong.", "HAHAHA— you actually thought you'd leave?", "Keep polishing. I'm enjoying this."];
const CAGE_T = ["It's a cage. For a pet. Shake it all you like.", "Every rattle is music to me.", "Small, isn't it? Four steel walls and no door you can reach."];
const TAPE_T = ["Mmph? Can't talk with tape over your mouth?", "One more layer for luck.", "The pipes are sturdier than you."];
const CUFF_T = ["That cuff's around my wrist — and yours.", "Pull all you want, you'll only drag me closer.", "Steel doesn't care how hard you try."];
const CALL_T = ["Say you're fine. Smile while you say it.", "Tell them not to wait up.", "One wrong word and I hang up for you."];
const COLD_T = ["Cold yet? It gets colder.", "Frost shouldn't bother you. You won't be here long.", "Pound on the door. Nobody's on this floor."];
const PIT_T = ["Look up. I'm the last thing you'll see for a while.", "Claw the walls all you want. Brick wins.", "No ladder. No rope. No way up."];
const DEEP_T = ["Deeper than the maps, deeper than help.", "Listen. Nothing. That's what's around you now.", "Every level down, your name fades a little more."];
const FREEZE_T = ["Shh. Feel the cold setting in?", "Don't fall asleep. Actually — go ahead.", "The door only opens from outside."];
const LAST_T = ["Tap all you like. Nobody's left to hear.", "You were the best chase I've had. That's why you stay.", "Goodnight. Forever this time."];

export const EVIL_ENDINGS: EndingDef[] = [
  // ===================== TIER I · AMUSED =====================
  {
    id: "evil_laughing_servant",
    code: "71",
    tier: 1,
    strictnessPct: 34,
    title: "Back on Your Knees",
    headlineTop: "SAME",
    headlineAccent: "KNEES.",
    kicker: "Tier I · Amused · Back to the Boots",
    categoryTag: "Humiliation",
    mechanicTag: "Space · Endless Polish",
    teaser: "Running changed nothing. She walked you right back to her boots, laughing, and put the cloth back in your hand.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: prologPov,
    cardImg: prologPov,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Back on your knees on the wet floor, polishing the studded leather while she laughs above you. Exactly where you started.",
    verdict: (st, n) =>
      `After ${st.distanceRun} m of running she dragged you back to the boots. ${n} ${n === 1 ? "attempt" : "attempts"} to make the studs shine — and she laughed harder each time.`,
    previewStats: mkStats(128, 16, 30),
    collection: "evil",
    acts: [
      a("WALKED BACK", 3.4, endDragCorridor, {
        wideShot: true, objPos: "48% 18%", motion: "march", bpm: [146, 152], strobe: "teal",
        cues: [q(0.2, "grunt"), q(0.9, "laugh"), q(2.0, "heel", { val: 1.6, pan: -0.15 })],
        captions: [
          c(0.3, 1.9, "her", "Did you really think running would change anything? HAHAHA."),
          c(2.0, 3.2, "you", "No— wait, I'm not going back down there!"),
        ],
      }),
      a("ON YOUR KNEES AGAIN", 4.6, prologPov, {
        wideShot: true, objPos: "50% 30%", motion: "slamSettle", bpm: [150, 144], strobe: "amber", fx: "swingBulb",
        cues: [q(0.2, "laugh"), q(1.4, "polishStud"), q(2.6, "heel", { val: 2.2 })],
        captions: [
          c(0.3, 2.0, "her", "Same floor. Same boots. Same knees. It's like you never left.", undefined, "cruel"),
          c(2.1, 4.3, "you", "This isn't funny! Let me up!"),
        ],
      }),
      a("EVERY STUD, AGAIN", 6.6, prologPovHand, {
        wideShot: true, objPos: "50% 48%", motion: "panicGlance", bpm: [156, 168], strobe: "amber", fx: "swingBulb",
        struggle: s("polish", "MASH [SPACE] — POLISH THE STUDDED LEATHER", "TAP FAST — POLISH THE STUDDED LEATHER", 44, LAUGH),
        cues: [q(0.8, "polishStud"), q(1.8, "laugh"), q(3.0, "polishStud"), q(4.2, "bootStomp", { jolt: 0.7 }), q(5.2, "polishStud")],
        captions: [
          c(0.3, 2.2, "her", "Every gold dome on that boot. Either side. And no, you don't get to say when."),
          c(2.3, 4.2, "you", "It's already shining! What more do you want from me?!"),
          c(4.3, 6.2, "her", "Harder. HAHAHA. I could watch you down there for hours."),
        ],
      }),
      a("SHE NEVER STOPS LAUGHING", 5.0, prologPovFace, {
        wideShot: true, objPos: "50% 28%", motion: "pushIn", bpm: [152, 140], strobe: "amber", breath: "slow", fx: "swingBulb",
        cues: [q(0.3, "laugh"), q(2.0, "chuckle"), q(3.4, "polishStud")],
        captions: [
          c(0.3, 2.2, "her", "Look up. No — higher. I want you to see exactly how much I'm enjoying this.", undefined, "cruel"),
          c(2.3, 4.7, "you", "…please… just tell me when it's over…"),
        ],
      }),
      a("BACK WHERE YOU STARTED", 4.2, prologPov, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", bpm: [140, 126], strobe: "amber", breath: "slow",
        fadeOutFrom: 0.66, stamp: { text: "STILL POLISHING", at: 2.0 }, fx: "swingBulb",
        cues: [q(0.4, "laugh"), q(1.8, "polishStud"), q(3.0, "laugh")],
        captions: [
          c(0.3, 3.8, "her", "And when you're done, you start again. That's all a night is now."),
        ],
      }),
    ],
  },
  {
    id: "evil_caged_pet",
    code: "72",
    tier: 1,
    strictnessPct: 37,
    title: "Caged Like a Pet",
    headlineTop: "GOOD",
    headlineAccent: "PET.",
    kicker: "Tier I · Amused · Basement Cage",
    categoryTag: "Imprisoned",
    mechanicTag: "Space · Cage Bars",
    teaser: "She's tired of running. There's a low steel-barred cage in the basement with your name on it, and she rests her boot on the roof while you test the lock.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilCage,
    cardImg: evilCageBars,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "A low steel cage on the wet floor, her boot resting on the top bars, and a blanket tossed over the door when you've had enough.",
    verdict: (st, n) =>
      `Caught at ${st.distanceRun} m and put in her basement cage. ${n} ${n === 1 ? "clash" : "clashes"} with the steel bars and not a single lock gave way.`,
    previewStats: mkStats(136, 17, 31),
    collection: "evil",
    acts: [
      a("NO MORE RUNNING", 3.4, sceneGrab, {
        objPos: "50% 0%", motion: "slamSettle", bpm: [148, 154], strobe: "teal",
        cues: [q(0.15, "grunt", { jolt: 0.6 }), q(1.3, "ropePull", { jolt: 0.7, knot: "WRISTS" })],
        captions: [
          c(0.3, 1.9, "her", "I've decided to keep you somewhere smaller."),
          c(2.0, 3.2, "you", "What do you mean — smaller?"),
        ],
      }),
      a("THE CAGE", 5.6, evilCage, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [156, 166], strobe: "amber", fx: "swingBulb",
        struggle: s("bars", "MASH [SPACE] — PRY THE CAGE BARS", "TAP FAST — PRY THE BARS", 42, CAGE_T),
        cues: [q(0.6, "barRattle"), q(1.8, "padlock", { knot: "PADLOCKED" }), q(3.0, "barRattle"), q(4.4, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "A cage?! You can't put a person in a cage!"),
          c(2.1, 3.9, "her", "It's bolted to the floor. The padlock is older than you."),
          c(4.0, 5.4, "her", "Keep rattling. I like the noise."),
        ],
      }),
      a("BOOT ON THE ROOF", 5.0, evilCageBoot, {
        wideShot: true, objPos: "50% 34%", motion: "dizzySway", bpm: [164, 174], strobe: "amber", fx: "swingBulb",
        struggle: s("bars", "MASH [SPACE] — PUSH AGAINST THE ROOF", "TAP FAST — PUSH THE ROOF", 36, CAGE_T),
        cues: [q(0.6, "bootStomp", { jolt: 0.9 }), q(1.8, "heel", { val: 2.0 }), q(3.2, "chuckle"), q(4.0, "bootStomp", { jolt: 0.7 })],
        captions: [
          c(0.3, 2.1, "you", "Get your boot off the top of the cage! I can't even stand up!"),
          c(2.2, 4.8, "her", "Sixty-four kilos on a steel grille. Try the bars again. I'll wait.", undefined, "cruel"),
        ],
      }),
      a("A BLANKET OVER THE BARS", 5.2, evilCage, {
        wideShot: true, objPos: "50% 30%", motion: "slamSettle", brightness: 0.62, bpm: [158, 148], strobe: "amber", fx: "swingBulb",
        cues: [q(0.5, "grunt"), q(1.6, "chuckle"), q(3.0, "barRattle")],
        captions: [
          c(0.3, 2.0, "her", "Here. A blanket. So you don't catch a chill before I'm ready."),
          c(2.1, 5.0, "you", "…I'm not a dog… you can't keep me in here…"),
        ],
      }),
      a("GOODNIGHT, PET", 4.6, evilCageBars, {
        wideShot: true, objPos: "50% 34%", motion: "pullOut", bpm: [142, 124], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.66, stamp: { text: "CAGED", at: 2.0 },
        cues: [q(0.4, "chuckle"), q(2.0, "lightsOut"), q(3.0, "heel", { val: 3.4, pan: 0.25 })],
        captions: [
          c(0.3, 4.0, "her", "Sleep. Tomorrow I'll add a water bowl and you can thank me for that."),
        ],
      }),
    ],
  },

  // ===================== TIER II · IMPATIENT =====================
  {
    id: "evil_taped_pipes",
    code: "73",
    tier: 2,
    strictnessPct: 49,
    title: "Taped to the Pipes",
    headlineTop: "TAPED",
    headlineAccent: "& TIED.",
    kicker: "Tier II · Impatient · Duct Tape",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space · Tape Struggle",
    teaser: "She pulls a roll of silver duct tape around you and the old service pipes, then smooths a strip over your mouth with a gloved thumb.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilTape,
    cardImg: evilTapeMouth,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Duct tape binding you to the rusted pipes, your mouth sealed, and her cold smile watching you try to shout.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she taped you to the pipes with a whole roll of silver tape; ${n} ${n === 1 ? "shout" : "shouts"} only came out as a muffled hum.`,
    previewStats: mkStats(188, 22, 33),
    collection: "evil",
    acts: [
      a("THE ROLL OF TAPE", 3.8, evilTape, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [162, 170], strobe: "teal",
        cues: [q(0.4, "tapeRip", { jolt: 0.5 }), q(1.8, "heel", { val: 1.8 })],
        captions: [
          c(0.3, 2.0, "her", "Hold still. The tape goes on better when you hold still."),
          c(2.1, 3.6, "you", "What are you going to do with that tape?!"),
        ],
      }),
      a("WRAPPED TO THE PIPES", 6.2, evilTapeHands, {
        wideShot: true, objPos: "50% 48%", motion: "dizzySway", bpm: [172, 182], strobe: "amber", fx: "swingBulb",
        struggle: s("rope", "MASH [SPACE] — PULL FREE OF THE TAPE", "TAP FAST — PULL FREE", 38, TAPE_T),
        cues: [q(0.7, "tapeRip", { jolt: 0.8 }), q(1.8, "tapeRip", { jolt: 0.9, flash: true }), q(3.0, "ropeSnap", { jolt: 0.9 }), q(4.2, "tapeRip", { jolt: 0.8 })],
        captions: [
          c(0.3, 2.0, "you", "That's too tight around my chest—!"),
          c(2.1, 3.9, "her", "Round and round. Every pipe behind your back gets a turn."),
          c(4.0, 5.8, "her", "One more pass for the shoulders. There."),
        ],
      }),
      a("TAPE ACROSS YOUR MOUTH", 5.2, evilTapeMouth, {
        wideShot: true, objPos: "50% 26%", motion: "pushIn", muffleRange: [0.15, 0.6], blurRange: [0, 1.5], bpm: [178, 188], strobe: "amber",
        cues: [q(0.6, "tapeRip", { flash: true, jolt: 0.6 }), q(1.8, "muffledGasp", { val: 0.8 }), q(3.2, "chuckle")],
        captions: [
          c(0.3, 1.8, "her", "And now, quiet."),
          c(1.9, 3.4, "you", "MMPH—! MMMH—! NNNGH—!", "You · muffled"),
          c(3.5, 5.0, "her", "Try again. I can hear you trying. That's the best part."),
        ],
      }),
      a("ONE MORE LAYER", 5.0, evilTape, {
        wideShot: true, objPos: "50% 30%", motion: "panicGlance", muffleRange: [0.4, 0.7], bpm: [184, 192], strobe: "amber",
        struggle: s("rope", "MASH [SPACE] — TWIST UNDER THE TAPE", "TAP FAST — TWIST FREE", 34, TAPE_T),
        cues: [q(0.7, "tapeRip", { jolt: 0.8 }), q(1.8, "grunt"), q(2.8, "tapeRip", { jolt: 0.9, flash: true }), q(4.0, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "Mmph! Mmmh!", "You · muffled"),
          c(2.1, 4.6, "her", "Ankles next. Then you can stop pretending you'll get loose."),
        ],
      }),
      a("LEFT FOR LATER", 4.8, evilTapeHands, {
        wideShot: true, objPos: "50% 48%", motion: "pullOut", muffleRange: [0.5, 0.75], bpm: [170, 150], strobe: "dim", breath: "muffled",
        fadeOutFrom: 0.68, stamp: { text: "TAPED TIGHT", at: 2.0 },
        cues: [q(0.4, "heel", { val: 2.6, pan: 0.2 }), q(1.4, "heel", { val: 4.2, pan: 0.35 }), q(2.6, "muffledGasp", { val: 0.5 })],
        captions: [
          c(0.3, 2.2, "her", "I'll be back when I want to peel you off this wall myself."),
          c(2.3, 4.4, "you", "…mmph… mmh…", "You · muffled"),
        ],
      }),
    ],
  },
  {
    id: "evil_handcuffed",
    code: "74",
    tier: 2,
    strictnessPct: 56,
    title: "Handcuffed to Her",
    headlineTop: "ONE WRIST",
    headlineAccent: "EACH.",
    kicker: "Tier II · Impatient · Steel Cuffs",
    categoryTag: "Restrained",
    mechanicTag: "Space · Steel Cuff",
    teaser: "A steel cuff closes around your rope-bound wrist — and the other end snaps around her own leather-gloved wrist. Where she goes, you go.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilCuffed,
    cardImg: evilCuffedChain,
    cardObjPos: "50% 44%",
    cardShiftRight: true,
    cardSubline: "Steel links from her gloved wrist to your bound hands, and every stumble drags you up again by her arm.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she cuffed you to her own wrist; ${n} ${n === 1 ? "tug" : "tugs"} against the steel only pulled her closer.`,
    previewStats: mkStats(204, 24, 34),
    collection: "evil",
    acts: [
      a("CLICK", 3.6, evilCuffedChain, {
        wideShot: true, objPos: "50% 44%", motion: "slamSettle", bpm: [164, 172], strobe: "amber",
        cues: [q(0.2, "grunt"), q(1.2, "padlock", { jolt: 0.6, flash: true, knot: "CUFFED" }), q(2.4, "chuckle")],
        captions: [
          c(0.3, 1.9, "her", "One cuff, your wrist. The other, mine."),
          c(2.0, 3.4, "you", "You're chaining yourself to me?! Let go!"),
        ],
      }),
      a("ONE WRIST EACH", 5.8, evilCuffed, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [174, 184], strobe: "amber", fx: "swingBulb",
        struggle: s("rope", "MASH [SPACE] — PULL HER TO THE FLOOR", "TAP FAST — PULL HER DOWN", 38, CUFF_T),
        cues: [q(0.7, "ropePull", { jolt: 0.8 }), q(1.8, "grunt"), q(2.8, "ropeSnap", { jolt: 0.9 }), q(4.0, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "If I fall, you fall with me!"),
          c(2.1, 3.9, "her", "I don't fall. I step. Now get up — you're coming with me."),
          c(4.0, 5.6, "her", "Every pull just reminds you who's on the shorter end."),
        ],
      }),
      a("A LONG WALK", 6.2, evilCuffedWalk, {
        wideShot: true, objPos: "50% 40%", motion: "march", bpm: [178, 188], strobe: "amber",
        cues: [q(0.5, "heel", { val: 1.7, pan: -0.15 }), q(1.5, "heel", { val: 1.6 }), q(2.5, "grunt"), q(3.4, "heel", { val: 1.8, pan: 0.1 }), q(4.4, "ropePull", { jolt: 0.8 })],
        captions: [
          c(0.3, 2.0, "her", "Keep up. If you trip, I'll just drag you by the cuff."),
          c(2.1, 4.0, "you", "Where are we going?! My legs are tied—"),
          c(4.1, 6.0, "her", "Somewhere far from the last light you saw."),
        ],
      }),
      a("THE STEEL BITES", 5.2, evilCuffedChain, {
        wideShot: true, objPos: "50% 44%", motion: "dizzySway", bpm: [182, 190], strobe: "amber",
        struggle: s("rope", "MASH [SPACE] — SLIP THE CUFF", "TAP FAST — SLIP THE CUFF", 32, CUFF_T),
        cues: [q(0.8, "ropeSnap", { jolt: 1.0, flash: true }), q(2.0, "grunt"), q(3.2, "padlock"), q(4.2, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "It's cutting into my wrist— take it off!"),
          c(2.1, 5.0, "her", "Steel doesn't care how hard you pull. It only cares that I have the key."),
        ],
      }),
      a("WHERE SHE WANTS YOU", 4.8, evilCuffedWalk, {
        wideShot: true, objPos: "50% 40%", motion: "pullOut", bpm: [170, 150], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.68, stamp: { text: "CUFFED", at: 2.0 },
        cues: [q(0.4, "heel", { val: 2.0 }), q(1.8, "chuckle"), q(3.0, "gateSlam", { jolt: 1.0 })],
        captions: [
          c(0.3, 2.2, "her", "There. And I think I'll keep this cuff on all night. So you don't get lonely."),
          c(2.3, 4.4, "you", "…you're really never taking it off…"),
        ],
      }),
    ],
  },

  // ===================== TIER III · STRICT =====================
  {
    id: "evil_phone_call",
    code: "75",
    tier: 3,
    strictnessPct: 76,
    title: "The Phone Call",
    headlineTop: "SAY",
    headlineAccent: "GOODBYE.",
    kicker: "Tier III · Strict · One Last Call",
    categoryTag: "Psychological",
    mechanicTag: "Space · Forced Call",
    teaser: "She holds a mobile phone to your ear with her gloved hand, her other hand resting on your throat, and makes you tell them you're fine and not coming home.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilPhone,
    cardImg: evilPhoneFace,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "A phone pressed to your cheek, her fingers on your windpipe, and every word to your family rehearsed under her cold stare.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she made you speak on the phone with her hand on your throat; ${n} ${n === 1 ? "hesitation" : "hesitations"} were met with a little more pressure.`,
    previewStats: mkStats(232, 27, 36),
    collection: "evil",
    acts: [
      a("THE PHONE RINGS", 4.0, evilPhone, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [172, 180], strobe: "teal",
        cues: [q(0.3, "phoneRing"), q(1.4, "phoneRing"), q(2.4, "chuckle")],
        captions: [
          c(0.3, 2.0, "her", "Someone's calling you. Isn't that lucky?"),
          c(2.1, 3.7, "you", "Don't— give it to me!"),
        ],
      }),
      a("SAY YOU'RE FINE", 6.0, evilPhoneFace, {
        wideShot: true, objPos: "50% 32%", motion: "dizzySway", bpm: [180, 188], strobe: "amber", fx: "swingBulb",
        struggle: s("chair", "MASH [SPACE] — TURN YOUR HEAD FROM THE PHONE", "TAP FAST — TURN AWAY", 36, CALL_T),
        cues: [q(0.8, "phoneRing"), q(1.8, "ropeSnap", { jolt: 0.9 }), q(3.0, "chuckle"), q(4.4, "grunt")],
        captions: [
          c(0.3, 2.0, "her", "Say it. Tell them you're fine and you won't be home tonight.", undefined, "cruel"),
          c(2.1, 4.0, "you", "…I'm fine… I'm fine, I just… I can't talk long…"),
          c(4.1, 5.8, "her", "Good boy. Now tell them not to wait up."),
        ],
      }),
      a("DON'T SAY WHERE YOU ARE", 5.4, evilPhoneHand, {
        wideShot: true, objPos: "50% 48%", motion: "pushIn", bpm: [184, 192], strobe: "amber", fx: "swingBulb",
        struggle: s("chair", "MASH [SPACE] — PULL AWAY FROM HER HAND", "TAP FAST — PULL AWAY", 32, CALL_T),
        cues: [q(0.7, "glovePress", { jolt: 0.9 }), q(1.8, "grunt"), q(2.8, "glovePress", { jolt: 1.0, flash: true }), q(4.0, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "I'm somewhere under— mmh!"),
          c(2.1, 3.9, "her", "One more word like that and I end the call with my hand."),
          c(4.0, 5.3, "her", "They're not coming for you. Repeat it back to me."),
        ],
      }),
      a("THE LINE GOES DEAD", 5.2, evilPhone, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", muffleRange: [0, 0.2], bpm: [172, 160], strobe: "amber", breath: "slow",
        cues: [q(0.5, "phoneRing"), q(1.6, "chuckle"), q(3.0, "sternSting")],
        captions: [
          c(0.3, 2.2, "her", "Call over. And you know what the worst part is? They believed you."),
          c(2.3, 5.0, "you", "…they won't even know I'm missing…"),
        ],
      }),
      a("NOBODY IS COMING", 4.6, evilPhoneFace, {
        wideShot: true, objPos: "50% 32%", motion: "pullOut", bpm: [154, 134], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.66, stamp: { text: "CALL ENDED", at: 2.0 },
        cues: [q(0.4, "glovePress"), q(1.8, "padlock"), q(3.0, "chuckle")],
        captions: [
          c(0.3, 2.2, "her", "Now nobody's phone will ring for you again. Isn't that peaceful?"),
          c(2.3, 4.4, "her", "Say goodnight to them in your head. It's the last time you get to.", undefined, "cruel"),
        ],
      }),
    ],
  },
  {
    id: "evil_cold_storage",
    code: "76",
    tier: 3,
    strictnessPct: 83,
    title: "Cold Storage",
    headlineTop: "ZERO",
    headlineAccent: "DEGREES.",
    kicker: "Tier III · Strict · Sub-Zero Room",
    categoryTag: "Imprisoned",
    mechanicTag: "Space · Frozen Door",
    teaser: "She locks you in a sub-zero concrete store room. Through the frosted window in the steel door, her cold eyes watch your breath turn to fog.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilCold,
    cardImg: evilColdFace,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Frost creeping across the little door window, her gloved hand pressed flat against the glass, and your breath hanging in the frozen air.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she shoved you into the freezing store room; ${n} ${n === 1 ? "hit" : "hits"} on the steel door froze in the air and went nowhere.`,
    previewStats: mkStats(252, 29, 37),
    collection: "evil",
    acts: [
      a("THE COLD ROOM", 4.0, evilCold, {
        wideShot: true, objPos: "50% 30%", motion: "slamSettle", bpm: [170, 178], strobe: "teal",
        cues: [q(0.2, "grunt"), q(1.4, "freezer", { jolt: 1.0, flash: true }), q(2.4, "rainBed", { val: 5.0, pan: 0.1 })],
        captions: [
          c(0.3, 2.0, "you", "It's freezing in here! Let me out!"),
          c(2.1, 3.6, "her", "That's the idea. Cold keeps things fresh."),
        ],
      }),
      a("FROST ON THE WINDOW", 6.0, evilColdFace, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [180, 188], strobe: "teal",
        struggle: s("bars", "MASH [SPACE] — POUND ON THE DOOR", "TAP FAST — POUND ON THE DOOR", 38, COLD_T),
        cues: [q(0.7, "trunkSlam", { jolt: 1.0 }), q(1.8, "freezer"), q(3.0, "trunkSlam", { jolt: 0.9 }), q(4.2, "chuckle")],
        captions: [
          c(0.3, 2.0, "her", "Look at me through the glass. There. Don't look away."),
          c(2.1, 3.9, "you", "Open the door! I'm already shaking!"),
          c(4.0, 5.8, "her", "Your breath is fogging my window. Try to keep it down."),
        ],
      }),
      a("THE LOCK TURNS", 5.2, evilColdFrost, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [184, 192], strobe: "teal",
        struggle: s("bars", "MASH [SPACE] — KEEP AT THE DOOR", "TAP FAST — KEEP AT THE DOOR", 34, COLD_T),
        cues: [q(0.7, "padlock", { knot: "LOCKED" }), q(1.8, "trunkSlam", { jolt: 0.9 }), q(3.2, "chuckle"), q(4.2, "freezer")],
        captions: [
          c(0.3, 2.0, "you", "I can hear the lock turning— please!"),
          c(2.1, 3.9, "her", "Double bolt. And a chain, for when you stop feeling your fingers."),
          c(4.0, 5.0, "her", "Pound away. The door only opens from my side."),
        ],
      }),
      a("SHE WAVES", 5.0, evilColdFace, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", brightness: 0.8, bpm: [178, 166], strobe: "teal",
        cues: [q(0.5, "chuckle"), q(1.8, "freezer"), q(3.2, "laugh")],
        captions: [
          c(0.3, 2.1, "her", "Cold yet? It gets colder.", undefined, "cruel"),
          c(2.2, 4.8, "you", "…my hands are going white… please… I'll do anything…"),
        ],
      }),
      a("GLASS TURNS WHITE", 5.2, evilColdFrost, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", brightness: 0.78, fadeOutFrom: 0.66, bpm: [160, 132], strobe: "dim", breath: "slow",
        stamp: { text: "COLD STORAGE", at: 2.0 },
        cues: [q(0.4, "freezer"), q(2.0, "heel", { val: 3.6, pan: 0.25 }), q(3.0, "chuckle")],
        captions: [
          c(0.3, 2.2, "her", "I'll come back when the frost covers the window."),
          c(2.3, 5.0, "you", "…please don't leave me in the cold…"),
        ],
      }),
    ],
  },

  // ===================== TIER IV · RUTHLESS =====================
  {
    id: "evil_oubliette",
    code: "77",
    tier: 4,
    strictnessPct: 91,
    title: "The Oubliette",
    headlineTop: "NO WAY",
    headlineAccent: "UP.",
    kicker: "Tier IV · Ruthless · The Pit",
    categoryTag: "Imprisoned",
    mechanicTag: "Space · Pit Walls",
    teaser: "A narrow brick shaft, a hatch high above, and her face looking down through the iron grate. There's no ladder, no rope, and no bottom you can climb from.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilOubliette,
    cardImg: evilOublietteGrate,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "A thin shaft of light from the grate high above, her cold smile between the iron bars, and wet brick on every side.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she dropped you into the old brick pit; ${n} ${n === 1 ? "scrabble" : "scrabbles"} at the wet walls got you no higher than the first ring of stone.`,
    previewStats: mkStats(286, 32, 41),
    collection: "evil",
    acts: [
      a("A LONG WAY DOWN", 3.8, evilOublietteDark, {
        wideShot: true, objPos: "50% 30%", motion: "slamSettle", bpm: [176, 184], strobe: "dim",
        cues: [q(0.2, "grunt"), q(1.2, "trunkSlam", { jolt: 1.2 }), q(2.2, "grunt")],
        captions: [
          c(0.3, 2.0, "her", "Down you go. Mind the walls."),
          c(2.1, 3.5, "you", "Wh— where am I?! It's so narrow I can touch both sides!"),
        ],
      }),
      a("STARING UP", 6.0, evilOublietteGrate, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [184, 192], strobe: "dim",
        struggle: s("bars", "MASH [SPACE] — CLIMB THE PIT WALLS", "TAP FAST — CLIMB THE WALLS", 36, PIT_T),
        cues: [q(0.7, "barRattle"), q(1.8, "grunt"), q(2.8, "barRattle"), q(4.0, "chuckle")],
        captions: [
          c(0.3, 2.0, "her", "Look up. I'm the last thing you'll see for a long while."),
          c(2.1, 3.9, "you", "There's a grate up there— let me out!"),
          c(4.0, 5.8, "her", "Brick's damp and there's nothing to hold. Try again anyway."),
        ],
      }),
      a("LOOK AT ME", 5.4, evilOubliette, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [186, 194], strobe: "dim",
        struggle: s("bars", "MASH [SPACE] — REACH THE GRATE", "TAP FAST — REACH THE GRATE", 30, PIT_T),
        cues: [q(0.7, "barRattle"), q(1.8, "grunt"), q(2.8, "chuckle"), q(3.8, "sternSting")],
        captions: [
          c(0.3, 2.0, "her", "No ladder. No rope. No way up. I had this shaft picked out for you before you even ran."),
          c(2.1, 5.0, "you", "You can't leave me down here in the dark!"),
        ],
      }),
      a("THE GRATE CLOSES", 5.0, evilOublietteDark, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", brightness: 0.6, fadeOutFrom: 0.62, bpm: [166, 138], strobe: "dim", breath: "slow",
        stamp: { text: "NO WAY UP", at: 2.0 },
        cues: [q(0.5, "gateSlam", { jolt: 1.2 }), q(1.8, "padlock"), q(3.0, "laugh"), q(3.8, "lightsOut", { dimTo: 0.3 })],
        captions: [
          c(0.3, 2.2, "her", "The grate stays shut until I want to look at you again."),
          c(2.3, 5.0, "you", "…it's getting dark… I can't see the top anymore…"),
        ],
      }),
      a("NOT ON ANY MAP", 4.4, glovePress, {
        kind: "black", noBlinkIn: true, bpm: [0, 0], breath: "none", heartStopAt: 0, strobe: "none", fx: "dark",
        timeCard: { top: "BELOW SUBLEVEL B9", main: "NO MAP SHOWS THIS PLACE" },
      }),
    ],
  },
  {
    id: "evil_deeper_than_maps",
    code: "78",
    tier: 4,
    strictnessPct: 95,
    title: "No Map Has This Floor",
    headlineTop: "DEEPER",
    headlineAccent: "THAN MAPS.",
    kicker: "Tier IV · Ruthless · Below B9",
    categoryTag: "Kidnapped",
    mechanicTag: "Space · Cuffed Descent",
    teaser: "Handcuffed to her wrist, you're taken down in the freight lift — past B9, past the last numbered level, into levels that were never on any plan.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: n10LiftGate,
    cardImg: n10LiftGate,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Down and down in a rattling freight cage, her cuff on your wrist, the level numbers vanishing one by one.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she took you below every numbered level; ${n} ${n === 1 ? "yank" : "yanks"} on the cuff only pulled her hand tighter around your wrist.`,
    previewStats: mkStats(302, 34, 43),
    collection: "evil",
    acts: [
      a("THE LIFT AGAIN", 3.6, n10LiftGate, {
        wideShot: true, objPos: "50% 40%", motion: "slamSettle", bpm: [176, 184], strobe: "amber",
        cues: [q(0.2, "gateSlam", { jolt: 1.1 }), q(1.4, "barRattle"), q(2.2, "heel", { val: 1.7 })],
        captions: [
          c(0.3, 1.9, "her", "You know the lift by now. Down again."),
          c(2.0, 3.4, "you", "How many levels are there?!"),
        ],
      }),
      a("CUFFED TO THE RAIL", 6.0, evilCuffedChain, {
        wideShot: true, objPos: "50% 44%", motion: "dizzySway", bpm: [184, 192], strobe: "amber",
        struggle: s("bars", "MASH [SPACE] — PULL THE CUFF OFF THE RAIL", "TAP FAST — PULL AT THE RAIL", 36, DEEP_T),
        cues: [q(0.7, "ropePull", { jolt: 0.8 }), q(1.8, "padlock"), q(2.8, "ropeSnap", { jolt: 0.9 }), q(4.0, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "You cuffed me to the lift rail?! Undo it!"),
          c(2.1, 3.9, "her", "The cage only opens at the level I choose."),
          c(4.0, 5.8, "her", "And I haven't chosen yet."),
        ],
      }),
      a("ANOTHER FIFTY METRES", 5.2, n10LiftGate, {
        wideShot: true, objPos: "50% 40%", motion: "dizzySway", bpm: [188, 196], strobe: "amber",
        struggle: s("bars", "MASH [SPACE] — SHAKE THE LATTICE", "TAP FAST — SHAKE THE LATTICE", 32, DEEP_T),
        cues: [q(0.7, "barRattle"), q(1.8, "gateSlam", { jolt: 0.9 }), q(3.0, "barRattle"), q(4.0, "chuckle")],
        captions: [
          c(0.3, 2.0, "you", "There are no numbers on the buttons anymore!"),
          c(2.1, 4.8, "her", "Numbers stop at B9. We didn't."),
        ],
      }),
      a("NO MAP GOES THIS DEEP", 5.0, extraDarkCorridor, {
        wideShot: true, objPos: "50% 40%", motion: "pushIn", brightness: 0.8, bpm: [180, 190], strobe: "dim",
        struggle: s("bars", "MASH [SPACE] — FORCE THE GATE", "TAP FAST — FORCE THE GATE", 28, DEEP_T),
        cues: [q(0.8, "gateSlam", { jolt: 1.0 }), q(2.0, "barRattle"), q(3.4, "heel", { val: 2.2 })],
        captions: [
          c(0.3, 2.0, "her", "Listen. Nothing at all. That's what's around you now."),
          c(2.1, 4.7, "you", "…there's no sound down here. No pipes, no traffic. Nothing."),
        ],
      }),
      a("FILED UNDER MISSING", 4.8, n10Ledger, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [176, 160], strobe: "amber", breath: "slow", fx: "swingBulb",
        fadeOutFrom: 0.68, stamp: { text: "BELOW B9", at: 2.0 },
        cues: [q(0.5, "penScratch"), q(1.8, "padlock"), q(2.8, "lightsOut", { dimTo: 0.4 })],
        captions: [
          c(0.3, 2.2, "her", "Every level below B9 has one room. And every room is yours."),
          c(2.3, 4.4, "you", "…at least put my name somewhere they can find it…"),
        ],
      }),
    ],
  },

  // ===================== TIER V · MERCILESS =====================
  {
    id: "evil_deep_freeze",
    code: "79",
    tier: 5,
    strictnessPct: 98,
    title: "The Deep Freeze",
    headlineTop: "NO",
    headlineAccent: "THAW.",
    kicker: "Tier V · Merciless · Left in the Cold",
    categoryTag: "Imprisoned",
    mechanicTag: "Space · Enduring Cold",
    teaser: "Taped to a steel bench in her deep-freeze store, you watch her gloved hand fog the little window as the cold slowly steals the feeling from your fingers.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilColdFrost,
    cardImg: evilColdFace,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "Frost on your lashes, tape around your wrists, her calm face behind the frosted glass, and a cold that only goes one way.",
    verdict: (st, n) =>
      `At ${st.distanceRun} m she left you taped in the deep-freeze; ${n} ${n === 1 ? "shudder" : "shudders"} against the bench were the last movements your hands made.`,
    previewStats: mkStats(338, 37, 49),
    collection: "evil",
    acts: [
      a("TAPE & COLD STEEL", 4.4, evilColdFrost, {
        wideShot: true, objPos: "50% 30%", motion: "slamSettle", bpm: [176, 184], strobe: "teal",
        cues: [q(0.3, "tapeRip", { jolt: 0.7 }), q(1.4, "freezer", { jolt: 1.0, flash: true }), q(2.6, "chuckle")],
        captions: [
          c(0.3, 2.0, "her", "Taped to the bench, door locked from my side. Cozy."),
          c(2.1, 4.0, "you", "It's freezing— you can't leave me taped in here!"),
        ],
      }),
      a("SHE WATCHES YOU SHIVER", 5.8, evilColdFace, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [182, 190], strobe: "teal",
        struggle: s("rope", "MASH [SPACE] — KEEP WARM, KEEP AWAKE", "TAP FAST — STAY AWAKE", 34, FREEZE_T),
        cues: [q(0.7, "freezer"), q(1.8, "tapeRip", { jolt: 0.8 }), q(3.0, "chuckle"), q(4.0, "trunkSlam", { jolt: 0.8 })],
        captions: [
          c(0.3, 2.0, "her", "Look at me. Let me see your teeth chatter.", undefined, "cruel"),
          c(2.1, 3.9, "you", "…I can't feel my fingers… please…"),
          c(4.0, 5.6, "her", "Frost on your lashes already. That was quick."),
        ],
      }),
      a("FROST ON YOUR LASHES", 6.0, evilCold, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [184, 192], strobe: "teal",
        struggle: s("rope", "MASH [SPACE] — STAY CONSCIOUS", "TAP FAST — STAY CONSCIOUS", 28, FREEZE_T),
        cues: [q(0.7, "grunt"), q(1.8, "tapeRip", { jolt: 0.8 }), q(3.0, "chuckle"), q(4.0, "freezer")],
        captions: [
          c(0.3, 2.0, "her", "Every breath you blow into the air is one less you get back."),
          c(2.1, 4.0, "you", "…the tape… the tape is freezing to my wrists…"),
          c(4.1, 5.8, "her", "Shh. Don't fall asleep. Actually — go ahead."),
        ],
      }),
      a("THE WHITE GLASS", 5.4, evilColdFace, {
        wideShot: true, objPos: "50% 30%", motion: "pullOut", brightness: 0.8, bpm: [170, 150], strobe: "dim", breath: "slow",
        cues: [q(0.4, "freezer"), q(1.8, "chuckle"), q(3.0, "laugh")],
        captions: [
          c(0.3, 2.2, "her", "The glass is going white. Soon I won't see you at all."),
          c(2.3, 5.0, "you", "…cold… so cold… please, I'm sorry…"),
        ],
      }),
      a("NO THAW", 5.2, evilColdFrost, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", brightness: 0.7, fadeOutFrom: 0.62, bpm: [150, 104], strobe: "dim", breath: "none",
        stamp: { text: "NO THAW", at: 2.0 },
        cues: [q(0.5, "freezer"), q(1.8, "heel", { val: 3.8, pan: 0.25 }), q(2.8, "lightsOut", { dimTo: 0.25 })],
        captions: [
          c(0.3, 2.2, "her", "Nobody thaws you out. That door doesn't open for anyone but me."),
          c(2.3, 5.0, "you", "…it's so quiet… and white…", "You · fading"),
        ],
      }),
      a("FROZEN STILL", 3.4, evilCold, {
        kind: "black", noBlinkIn: true, bpm: [0, 0], breath: "none", heartStopAt: 0, strobe: "none", fx: "dark",
        stamp: { text: "DEEP FREEZE", at: 0.5 },
      }),
    ],
  },
  {
    id: "evil_last_laugh",
    code: "80",
    tier: 5,
    strictnessPct: 100,
    title: "The Last Laugh",
    headlineTop: "THE LAST",
    headlineAccent: "LAUGH.",
    kicker: "Tier V · Merciless · The Nightmare Finale",
    categoryTag: "Full Abduction",
    mechanicTag: "4× Space · Everything At Once",
    teaser: "Every nightmare she has, in order: the tape, the phone, the cage, the cold, the cuff, the pit — and then her face looking down as she laughs for the last time.",
    unlockHint: "Nightmare scene · watch anytime",
    thumb: evilOublietteGrate,
    cardImg: prologPovFace,
    cardObjPos: "50% 28%",
    cardShiftRight: true,
    cardSubline: "Taped, called, caged, frozen, cuffed, dropped — and through it all, that laugh follows you down into the dark.",
    verdict: (st, n) =>
      `A ${st.distanceRun} m run ended in every nightmare at once. ${n} ${n === 1 ? "struggle" : "struggles"} — tape, cage, cold, cuffs and pit — before her laugh was the last thing you heard.`,
    previewStats: mkStats(352, 39, 54),
    collection: "evil",
    acts: [
      a("THE LAST RUN ENDS", 3.2, sceneGrab, {
        objPos: "50% 0%", motion: "slamSettle", bpm: [180, 188], strobe: "red",
        cues: [q(0.12, "grunt", { jolt: 0.8 }), q(1.2, "laugh")],
        captions: [
          c(0.3, 1.8, "her", "You were the best chase I've ever had. That's why I'm keeping you."),
          c(1.9, 3.0, "you", "No— no, not again—!"),
        ],
      }),
      a("TAPE & PIPES", 5.6, evilTape, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [184, 192], strobe: "amber",
        struggle: s("rope", "MASH [SPACE] — TEAR AT THE TAPE", "TAP FAST — TEAR AT THE TAPE", 36, LAST_T),
        cues: [q(0.7, "tapeRip", { jolt: 0.8 }), q(1.8, "tapeRip", { jolt: 0.9, flash: true }), q(3.2, "chuckle"), q(4.2, "tapeRip")],
        captions: [
          c(0.3, 2.0, "her", "Round one: tape, pipes, and a mouth that finally shuts up."),
          c(2.1, 5.2, "you", "You can't keep doing this to me!"),
        ],
      }),
      a("THE PHONE CALL", 5.6, evilPhoneFace, {
        wideShot: true, objPos: "50% 32%", motion: "pushIn", bpm: [186, 194], strobe: "amber", fx: "swingBulb",
        struggle: s("chair", "MASH [SPACE] — DON'T SAY IT", "TAP FAST — DON'T SAY IT", 34, CALL_T),
        cues: [q(0.7, "phoneRing"), q(1.8, "chuckle"), q(3.0, "glovePress", { jolt: 0.9 }), q(4.4, "phoneRing")],
        captions: [
          c(0.3, 2.0, "her", "Round two. Tell them you're fine. Use your nice voice."),
          c(2.1, 4.0, "you", "…hello? I'm… I'm fine… I'm not coming home…"),
          c(4.1, 5.6, "her", "Perfect. They won't even file a report."),
        ],
      }),
      a("THE CAGE", 5.4, evilCage, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [188, 196], strobe: "amber", fx: "swingBulb",
        struggle: s("bars", "MASH [SPACE] — SHAKE THE CAGE", "TAP FAST — SHAKE THE CAGE", 32, LAST_T),
        cues: [q(0.7, "barRattle"), q(1.8, "padlock"), q(3.0, "barRattle"), q(4.2, "chuckle")],
        captions: [
          c(0.3, 2.0, "her", "Round three. A steel box for a man who thought he could run."),
          c(2.1, 5.0, "you", "Let me out of this cage! I can't stand up straight!"),
        ],
      }),
      a("THE COLD ROOM", 5.8, evilColdFrost, {
        wideShot: true, objPos: "50% 30%", motion: "dizzySway", bpm: [188, 196], strobe: "teal",
        struggle: s("rope", "MASH [SPACE] — DON'T FREEZE", "TAP FAST — DON'T FREEZE", 28, LAST_T),
        cues: [q(0.6, "freezer", { jolt: 1.0, flash: true }), q(1.8, "trunkSlam", { jolt: 0.9 }), q(3.2, "chuckle"), q(4.4, "freezer")],
        captions: [
          c(0.3, 2.0, "her", "Round four. Frost on the window, ice in your lungs."),
          c(2.1, 3.9, "you", "…it's so c-cold… I can't f-feel my hands…"),
          c(4.0, 5.4, "her", "Good. You won't need them where you're going."),
        ],
      }),
      a("HANDCUFFED TO HER", 5.4, evilCuffedChain, {
        wideShot: true, objPos: "50% 44%", motion: "dizzySway", bpm: [186, 194], strobe: "amber",
        struggle: s("rope", "MASH [SPACE] — PULL THE CUFF", "TAP FAST — PULL THE CUFF", 26, LAST_T),
        cues: [q(0.7, "padlock"), q(1.8, "ropePull", { jolt: 0.9 }), q(3.0, "ropeSnap", { jolt: 1.0 }), q(4.2, "chuckle")],
        captions: [
          c(0.3, 2.0, "her", "Round five. One cuff, my wrist, your wrist. You're not getting away from me now."),
          c(2.1, 5.0, "you", "…why won't it come off… why won't it…"),
        ],
      }),
      a("THE OUBLIETTE", 6.0, evilOublietteGrate, {
        wideShot: true, objPos: "50% 30%", motion: "pushIn", bpm: [184, 196], strobe: "dim",
        struggle: s("bars", "MASH [SPACE] — CLIMB TO THE GRATE", "TAP FAST — CLIMB TO THE GRATE", 24, LAST_T),
        cues: [q(0.7, "barRattle"), q(1.8, "grunt"), q(3.0, "barRattle"), q(4.2, "chuckle"), q(5.0, "laugh")],
        captions: [
          c(0.3, 2.0, "her", "Round six. Look up. I want you to see me when the grate closes."),
          c(2.1, 4.0, "you", "Please— I'll do anything— just don't leave me down here!"),
          c(4.1, 5.8, "her", "You'll do anything anyway. That's why this is so easy."),
        ],
      }),
      a("THE LAST LAUGH", 5.6, prologPovFace, {
        wideShot: true, objPos: "50% 28%", motion: "pullOut", bpm: [176, 150], strobe: "dim", breath: "slow",
        fadeOutFrom: 0.62, stamp: { text: "SHE ALWAYS WINS", at: 2.2 },
        cues: [q(0.3, "laugh"), q(1.6, "laugh"), q(3.2, "gateSlam", { jolt: 1.2 }), q(4.2, "laugh")],
        captions: [
          c(0.3, 2.4, "her", "Goodnight. I'll come back to look at you when I want a laugh.", undefined, "cruel"),
          c(2.5, 5.2, "you", "…the grate… the light… it's closing…"),
        ],
      }),
      a("GAME OVER", 3.4, glovePress, {
        kind: "black", noBlinkIn: true, bpm: [0, 0], breath: "none", heartStopAt: 0, strobe: "none", fx: "dark",
        stamp: { text: "NO WAY OUT", at: 0.6 },
      }),
    ],
  },
];
