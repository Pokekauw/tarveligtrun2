import endChairCloseUrl from "../assets/end_chair_close.webp";
import endChairRoomUrl from "../assets/end_chair_room.webp";
import endDragCorridorUrl from "../assets/end_drag_corridor.webp";
import endGlove3pTightUrl from "../assets/end_glove_3p_tight.webp";
import endGlove3pUrl from "../assets/end_glove_3p.webp";
import endMirrorCloseUrl from "../assets/end_mirror_close.webp";
import endPolishCloseUrl from "../assets/end_polish_close.webp";
import endPolishStudsUrl from "../assets/end_polish_studs.webp";
import endTrunkPovUrl from "../assets/end_trunk_pov.webp";
import endVanDoorsUrl from "../assets/end_van_doors.webp";
import endVanDriveUrl from "../assets/end_van_drive.webp";
import extraBootsLowUrl from "../assets/extra_boots_low.webp";
import extraChairBeltUrl from "../assets/extra_chair_belt.webp";
import extraDarkCorridorUrl from "../assets/extra_dark_corridor.webp";
import extraGloveCloseupUrl from "../assets/extra_glove_closeup.webp";
import extraKneelFloorUrl from "../assets/extra_kneel_floor.webp";
import extraLungeDomUrl from "../assets/extra_lunge_dom.webp";
import extraRopeTightUrl from "../assets/extra_rope_tight.webp";
import extraSternTightUrl from "../assets/extra_stern_tight.webp";
import extraStrideDomUrl from "../assets/extra_stride_dom.webp";
import extraTrunkHandsUrl from "../assets/extra_trunk_hands.webp";
import extraVanRainSideUrl from "../assets/extra_van_rain_side.webp";
import extraWalkDomUrl from "../assets/extra_walk_dom.webp";
import glovePressUrl from "../assets/glove_press.webp";
import prologuePolishUrl from "../assets/prologue_polish.webp";
import sceneBootsUrl from "../assets/scene_07_boots.webp";
import sceneGrabUrl from "../assets/scene_01_grab.webp";
import type { EndingDef } from "./endings";
import type { ChaseStats } from "./chaseEngine";

const makePreviewStats = (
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

// 30 additional endings (#31-#60): physical punishment themes in the same 5 strictness tiers.
// All scenes are open to watch from the start via the Endings archive.
export const EXTRA_ENDINGS: EndingDef[] = [
  {
    code: "31",
    id: "boot_polish_duty",
    tier: 1,
    strictnessPct: 22,
    title: "Boot Polish: Floor Duty",
    headlineTop: "POLISH",
    headlineAccent: "MY BOOTS.",
    kicker: "Tier I \u00b7 Amused \u00b7 Forced Boot Duty",
    categoryTag: "Humiliation",
    mechanicTag: "Space \u00b7 Boot Cloth",
    teaser: "She plants her glossy over-the-knee boot in front of your face and snaps her fingers. Down on your knees to polish until she says stop.",
    unlockHint: "Reach Tier I \u00b7 Amused \u00b7 Forced Boot Duty by running past 118 in the chase, or watch this scene right now from the archive.",
    thumb: extraBootsLowUrl,
    cardImg: extraBootsLowUrl,
    cardObjPos: "50% 46%",
    cardShiftRight: true,
    cardSubline: "Her polished leather boots inches from your eyes, darkening with every smudge you miss.",
    verdict: (s, _str) => `forced you onto your knees polishing her glossy boots with a cloth for ${Math.round(s.elapsed)}s before she finally let you look up`,
    previewStats: makePreviewStats(118, 16, 30, {"stumbles": 3, "dodged": 1}),
    acts: [
{
          "status": "DOWN ON THE FLOOR",
          "duration": 3.4,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "slamSettle",
          "bpm": [138, 144],
          "strobe": "teal",
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.6
            },
            {
              "at": 1.4,
              "sfx": "heel",
              "val": 1.6,
              "pan": -0.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "On your knees — or would you rather run so I can chase you again?"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "CLOTH IN HAND",
          "duration": 4.0,
          "img": prologuePolishUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [142, 136],
          "breath": "slow",
          "strobe": "teal",
          "wideShot": true,
          "cues": [
            {
              "at": 0.3,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Here's the cloth. You're going to polish this leather until it mirrors my face."
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "you",
              "text": "You can't keep me here on my knees forever!"
            }
          ],
          "fx": "dust"
        },
{
          "status": "POLISHING HER BOOT",
          "duration": 6.4,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "panicGlance",
          "bpm": [146, 160],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "polish",
            "prompt": "MASH [SPACE] — POLISH HER BOOT",
            "touchPrompt": "TAP FAST — POLISH HER BOOT",
            "cap": 45,
            "taunts": ["Faster. Every single stud.", "Miss a spot and I start with the belt.", "Look how they gleam. Much better.", "Keep rubbing. You owe me."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "polishStud"
            },
            {
              "at": 2.2,
              "sfx": "polishStud"
            },
            {
              "at": 3.7,
              "sfx": "polishStud"
            },
            {
              "at": 5.0,
              "sfx": "bootStomp",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.3,
              "speaker": "you",
              "text": "Fine! I'm polishing! Just stop standing over me!"
            },
            {
              "from": 2.4,
              "to": 6.0,
              "speaker": "her",
              "text": "Every single scuff. Along the heel and up the shaft. Don't rush."
            }
          ],
          "breath": "panic"
        },
{
          "status": "THE HEEL INSPECTION",
          "duration": 4.4,
          "img": sceneBootsUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [142, 132],
          "breath": "slow",
          "strobe": "teal",
          "stamp": {
            "text": "SHINE APPROVED",
            "at": 2.3
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.5,
              "sfx": "heel",
              "val": 2.2
            },
            {
              "at": 2.2,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Better. But you're still on the floor — and I'm still not done."
            },
            {
              "from": 2.2,
              "to": 4.2,
              "speaker": "her",
              "text": "Start on the other boot. You've got all night."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "32",
    id: "belt_warning",
    tier: 1,
    strictnessPct: 26,
    title: "The Belt Snap",
    headlineTop: "WARNED",
    headlineAccent: "ONCE.",
    kicker: "Tier I \u00b7 Amused \u00b7 Belt Warning",
    categoryTag: "Physical Warning",
    mechanicTag: "Space \u00b7 Belt Ropes",
    teaser: "She unclasps the leather belt from her black jeans, folds it once in her gloved hand, and snaps it beside your ear. Only a warning \u2014 for now.",
    unlockHint: "Reach Tier I \u00b7 Amused \u00b7 Belt Warning by running past 126 in the chase, or watch this scene right now from the archive.",
    thumb: extraRopeTightUrl,
    cardImg: extraWalkDomUrl,
    cardObjPos: "50% 34%",
    cardShiftRight: true,
    cardSubline: "The crack of folded leather across the wet concrete makes your shoulders jump before she even touches you.",
    verdict: (_s, str) => `snapped her folded belt across the concrete until ${str} flinches forced your hands still — and called it a warning`,
    previewStats: makePreviewStats(126, 17, 31, {"stumbles": 2, "dodged": 2}),
    acts: [
{
          "status": "CAUGHT BY THE COLLAR",
          "duration": 3.2,
          "img": sceneGrabUrl,
          "objPos": "50% 0%",
          "motion": "slamSettle",
          "bpm": [144, 150],
          "strobe": "teal",
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt"
            },
            {
              "at": 1.5,
              "sfx": "ropePull",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "You ran half a corridor before I caught your collar. That deserves a lesson."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "BELT IN HAND",
          "duration": 3.8,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [148, 142],
          "breath": "slow",
          "strobe": "teal",
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            },
            {
              "at": 2.2,
              "sfx": "ropeSnap",
              "jolt": 0.8,
              "flash": false
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "What are you doing with that belt?! Put it down!"
            },
            {
              "from": 2.2,
              "to": 3.6,
              "speaker": "her",
              "text": "I'm giving you a warning. One warning."
            }
          ],
          "fx": "dust"
        },
{
          "status": "FIRST SNAP",
          "duration": 4.8,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "panicGlance",
          "bpm": [152, 164],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "squirm",
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0,
              "flash": true
            },
            {
              "at": 2.4,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 3.8,
              "sfx": "bootStomp",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "Ow— stop! I get it, I get it!"
            },
            {
              "from": 2.3,
              "to": 4.6,
              "speaker": "her",
              "text": "That one only caught your jacket. Next one lands on bare skin."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "WARNING DELIVERED",
          "duration": 3.8,
          "img": extraSternTightUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [146, 134],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "LAST WARNING",
            "at": 2.0
          },
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.4,
              "speaker": "her",
              "text": "Next time you run, I won't bother with the belt. I'll use my hands."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "33",
    id: "kneel_wet_puddle",
    tier: 1,
    strictnessPct: 24,
    title: "Kneel in the Puddle",
    headlineTop: "STAY",
    headlineAccent: "KNEELING.",
    kicker: "Tier I \u00b7 Amused \u00b7 Wet Concrete",
    categoryTag: "Humiliation",
    mechanicTag: "Space \u00b7 Knee Push",
    teaser: "A hand on your shoulder keeps pushing you back down into the freezing water. Every time you try to rise, she makes you kneel again.",
    unlockHint: "Reach Tier I \u00b7 Amused \u00b7 Wet Concrete by running past 132 in the chase, or watch this scene right now from the archive.",
    thumb: extraKneelFloorUrl,
    cardImg: extraBootsLowUrl,
    cardObjPos: "50% 46%",
    cardShiftRight: true,
    cardSubline: "Cold water seeps through your trousers as her boot stays planted beside your bare knees.",
    verdict: (_s, str) => `made you kneel in the freezing puddle until your legs shook — ${str} attempts to stand were pushed straight back down`,
    previewStats: makePreviewStats(132, 18, 30, {"stumbles": 3, "dodged": 2}),
    acts: [
{
          "status": "PUSHED DOWN",
          "duration": 3.3,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "slamSettle",
          "bpm": [136, 142],
          "strobe": "teal",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.6
            },
            {
              "at": 1.4,
              "sfx": "bootStomp",
              "pan": -0.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.0,
              "speaker": "her",
              "text": "Knees in the water. All the way down."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "TRYING TO RISE",
          "duration": 5.6,
          "img": prologuePolishUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [146, 158],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "squirm",
            "prompt": "MASH [SPACE] — PUSH YOURSELF UP",
            "touchPrompt": "TAP FAST — PUSH YOURSELF UP",
            "taunts": ["Easy. Don't make me actually try.", "Hold still — I'm being nice right now."]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "grunt"
            },
            {
              "at": 2.4,
              "sfx": "grunt"
            },
            {
              "at": 3.9,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.4,
              "speaker": "you",
              "text": "I'm not staying down here in this puddle!"
            },
            {
              "from": 2.5,
              "to": 5.2,
              "speaker": "her",
              "text": "Then I'll keep pushing you back down. Again. And again."
            }
          ],
          "breath": "panic"
        },
{
          "status": "HER BOOT BESIDE YOU",
          "duration": 4.4,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "pushIn",
          "bpm": [148, 140],
          "breath": "slow",
          "strobe": "amber",
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "heel",
              "val": 2.0
            },
            {
              "at": 2.2,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Look how clean my boots stay with you down there."
            },
            {
              "from": 2.2,
              "to": 4.1,
              "speaker": "her",
              "text": "Maybe if you kneel nicely enough, I'll only tie your wrists."
            }
          ],
          "fx": "dust"
        },
{
          "status": "DISMISSED",
          "duration": 4.2,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pullOut",
          "fadeOutFrom": 0.7,
          "bpm": [142, 128],
          "breath": "slow",
          "strobe": "dim",
          "stamp": {
            "text": "STILL KNEELING",
            "at": 2.1
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.9,
              "speaker": "her",
              "text": "You stay on those knees until I come back. Not a single inch."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "34",
    id: "collar_grab",
    tier: 1,
    strictnessPct: 28,
    title: "Snatched by the Collar",
    headlineTop: "COLLAR",
    headlineAccent: "GRABBED.",
    kicker: "Tier I \u00b7 Amused \u00b7 Dragged Back",
    categoryTag: "Physical Restraint",
    mechanicTag: "Space \u00b7 Collar Grip",
    teaser: "A handful of denim at your neck jerks you off your feet. She drags you backwards across the wet floor like luggage.",
    unlockHint: "Reach Tier I \u00b7 Amused \u00b7 Dragged Back by running past 138 in the chase, or watch this scene right now from the archive.",
    thumb: endDragCorridorUrl,
    cardImg: extraRopeTightUrl,
    cardObjPos: "50% 52%",
    cardShiftRight: true,
    cardSubline: "Your collar digs in as she hauls you across the concrete, boots squeaking behind you.",
    verdict: (_s, str) => `snatched the back of your collar and hauled you backwards across the floor through ${str} useless struggles`,
    previewStats: makePreviewStats(138, 18, 32, {"stumbles": 2, "dodged": 3}),
    acts: [
{
          "status": "GRABBED FROM BEHIND",
          "duration": 3.0,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "march",
          "bpm": [146, 152],
          "strobe": "teal",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.9
            },
            {
              "at": 1.5,
              "sfx": "ropePull",
              "jolt": 0.6
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "Where do you think you're going? I didn't say you could leave."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "DRAGGED BACKWARDS",
          "duration": 5.4,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "march",
          "bpm": [154, 166],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — PULL OUT OF HER GRIP",
            "touchPrompt": "TAP FAST — PULL OUT OF HER GRIP",
            "cap": 46,
            "taunts": ["Oh, relax. You're not going anywhere.", "Cute effort. Still a no.", "Careful, you'll tire yourself out."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 0.8
            },
            {
              "at": 2.2,
              "sfx": "grunt"
            },
            {
              "at": 3.8,
              "sfx": "ropePull",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.3,
              "speaker": "you",
              "text": "My jacket— you're choking me with my own collar!"
            },
            {
              "from": 2.4,
              "to": 5.0,
              "speaker": "her",
              "text": "Then stop squirming. The collar stays in my fist until I'm done with you."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "HANDS PINNED",
          "duration": 4.2,
          "img": extraChairBeltUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [158, 168],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.4,
              "sfx": "ropeSnap",
              "jolt": 1.1
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "There. One wrist in my hand, the other behind your back."
            },
            {
              "from": 2.2,
              "to": 3.9,
              "speaker": "you",
              "text": "Let go— I promise I won't run again!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "MARCHED AHEAD",
          "duration": 3.8,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "march",
          "fadeOutFrom": 0.7,
          "bpm": [150, 138],
          "breath": "slow",
          "strobe": "dim",
          "stamp": {
            "text": "CAUGHT BY THE COLLAR",
            "at": 1.9
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "heel",
              "val": 2.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.5,
              "speaker": "her",
              "text": "Walk. And don't look back, or I'll pull tighter."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "35",
    id: "cheek_squeeze",
    tier: 1,
    strictnessPct: 30,
    title: "Cheek Squeeze",
    headlineTop: "LOOK AT",
    headlineAccent: "ME.",
    kicker: "Tier I \u00b7 Amused \u00b7 Humiliating Grip",
    categoryTag: "Humiliation",
    mechanicTag: "Space \u00b7 Face Grip",
    teaser: "Her leather fingers clamp your jaw and force your face up toward hers. She wants you to look at her while she decides what to do.",
    unlockHint: "Reach Tier I \u00b7 Amused \u00b7 Humiliating Grip by running past 146 in the chase, or watch this scene right now from the archive.",
    thumb: extraSternTightUrl,
    cardImg: extraKneelFloorUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Her gloved thumb presses your cheek hard enough to leave a mark while her cold eyes bore into yours.",
    verdict: (_s, str) => `gripped your jaw with her leather gloves and forced you to look up at her through ${str} attempts to pull free`,
    previewStats: makePreviewStats(146, 19, 31, {"stumbles": 2, "dodged": 4}),
    acts: [
{
          "status": "FINGERS ON YOUR JAW",
          "duration": 3.2,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [142, 148],
          "strobe": "teal",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.3,
              "sfx": "glovePress",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Eyes up here. Look at me when I'm speaking to you."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SPEAK TO ME",
          "duration": 5.6,
          "img": extraSternTightUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [148, 160],
          "strobe": "amber",
          "struggle": {
            "kind": "squirm",
            "prompt": "MASH [SPACE] — PULL HER HAND OFF",
            "touchPrompt": "TAP FAST — PULL HER HAND OFF",
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "glovePress",
              "jolt": 0.8
            },
            {
              "at": 2.4,
              "sfx": "ropePull",
              "jolt": 0.7
            },
            {
              "at": 4.0,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.3,
              "speaker": "you",
              "text": "You're hurting my jaw— let go!"
            },
            {
              "from": 2.4,
              "to": 5.1,
              "speaker": "her",
              "text": "I said look at me. Not my boots. Not the floor. Me."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SLAPPED WARNING",
          "duration": 5.0,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [156, 168],
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — SHIELD YOUR FACE",
            "touchPrompt": "TAP FAST — SHIELD YOUR FACE",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [92, 20]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "glovePress",
              "jolt": 1.0,
              "flash": true
            },
            {
              "at": 2.2,
              "sfx": "glovePress",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 3.8,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Hands down! Or do I have to hold your face still for the slap?"
            },
            {
              "from": 2.3,
              "to": 4.5,
              "speaker": "you",
              "text": "No— wait— I'm looking, I'm looking!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "GOOD BOY",
          "duration": 3.6,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [150, 138],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "OBEDIENT",
            "at": 1.8
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "Good. Now kneel down again and smile for me."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "36",
    id: "boot_on_your_back",
    tier: 1,
    strictnessPct: 34,
    title: "Boot on Your Back",
    headlineTop: "PINNED",
    headlineAccent: "UNDERFOOT.",
    kicker: "Tier I \u00b7 Amused \u00b7 Boot Pin",
    categoryTag: "Physical Restraint",
    mechanicTag: "Space \u00b7 Back Pin",
    teaser: "You're face-down on the wet floor while her over-the-knee boot rests across your shoulder blades. One push of her heel and you're flat again.",
    unlockHint: "Reach Tier I \u00b7 Amused \u00b7 Boot Pin by running past 154 in the chase, or watch this scene right now from the archive.",
    thumb: extraKneelFloorUrl,
    cardImg: extraBootsLowUrl,
    cardObjPos: "50% 46%",
    cardShiftRight: true,
    cardSubline: "The hard heel presses between your shoulder blades, keeping your chest against the wet concrete while she decides what to do.",
    verdict: (_s, str) => `kept her tall boot pressed between your shoulder blades, forcing you flat against the wet floor through ${str} struggles`,
    previewStats: makePreviewStats(154, 20, 33, {"stumbles": 2, "dodged": 4}),
    acts: [
{
          "status": "FACE DOWN",
          "duration": 3.4,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "slamSettle",
          "bpm": [146, 154],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.4,
              "sfx": "bootStomp",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.0,
              "speaker": "her",
              "text": "Stay down. You've already made me run."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "HEEL BETWEEN YOUR SHOULDERS",
          "duration": 6.0,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "bpm": [156, 168],
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — THROW HER BOOT OFF",
            "touchPrompt": "TAP FAST — THROW HER BOOT OFF",
            "cap": 40,
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 0.9
            },
            {
              "at": 2.4,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 4.0,
              "sfx": "heel",
              "val": 1.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.3,
              "speaker": "you",
              "text": "Get your boot off my back! I can't breathe!"
            },
            {
              "from": 2.4,
              "to": 5.6,
              "speaker": "her",
              "text": "Every time you push up, I just lean a little harder. Try it again."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "CHEEK TO CONCRETE",
          "duration": 4.2,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "pullOut",
          "bpm": [158, 168],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 36,
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 0.8
            },
            {
              "at": 2.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Now both wrists behind your back. I'll keep my boot there while you behave."
            },
            {
              "from": 2.2,
              "to": 4.0,
              "speaker": "you",
              "text": "Please— my arms are already going numb!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "MESSAGE RECEIVED",
          "duration": 3.8,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [152, 138],
          "breath": "slow",
          "strobe": "red",
          "stamp": {
            "text": "UNDERFOOT",
            "at": 1.9
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.5,
              "speaker": "her",
              "text": "Next time you think about running, remember how heavy my boot feels."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "37",
    id: "boot_pin_chest",
    tier: 2,
    strictnessPct: 46,
    title: "Boot on Your Chest",
    headlineTop: "PINNED",
    headlineAccent: "BREATHLESS.",
    kicker: "Tier II \u00b7 Impatient \u00b7 Chest Pin",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Chest Pressure",
    teaser: "She plants her glossy heel on your chest and leans her weight onto it. You can only draw shallow, ragged breaths while she looks down at you.",
    unlockHint: "Reach Tier II \u00b7 Impatient \u00b7 Chest Pin by running past 182 in the chase, or watch this scene right now from the archive.",
    thumb: extraBootsLowUrl,
    cardImg: extraKneelFloorUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "The stiletto heel rests right over your sternum, rising and falling with every fight you put up.",
    verdict: (_s, str) => `stood with her full weight on your chest in that stiletto heel while you fought for air across ${str} desperate struggles`,
    previewStats: makePreviewStats(182, 22, 33, {"stumbles": 2, "dodged": 5}),
    acts: [
{
          "status": "STAMPED DOWN",
          "duration": 3.2,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "slamSettle",
          "bpm": [160, 168],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 1.3,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "On your back. This heel isn't moving until you learn."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "WEIGHT ON YOUR RIBS",
          "duration": 6.2,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "tunnelRange": [0.1, 0.5],
          "bpm": [168, 120],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — LIFT HER HEEL OFF!",
            "touchPrompt": "TAP FAST — LIFT HER HEEL OFF!",
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."],
            "airRange": [96, 34]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 2.3,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 4.0,
              "sfx": "heel",
              "val": 1.6
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "I can't— get off my chest! I can't breathe!"
            },
            {
              "from": 2.3,
              "to": 5.8,
              "speaker": "her",
              "text": "Shallow breaths, sweetheart. That's all you get while I'm standing on you."
            }
          ],
          "fx": "dust"
        },
{
          "status": "PRESSED DEEPER",
          "duration": 5.4,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "tunnelRange": [0.4, 0.8],
          "bpm": [150, 80],
          "breath": "panic",
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."],
            "airRange": [34, 10]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 1.1
            },
            {
              "at": 2.4,
              "sfx": "ropeSnap",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Still squirming? Then I'll put my other foot down too."
            },
            {
              "from": 2.2,
              "to": 5.0,
              "speaker": "you",
              "text": "Okay— okay! Just let me breathe!"
            }
          ],
          "fx": "dust"
        },
{
          "status": "PERMISSION TO BREATHE",
          "duration": 4.0,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "pullOut",
          "fadeOutFrom": 0.7,
          "bpm": [130, 115],
          "breath": "slow",
          "strobe": "dim",
          "stamp": {
            "text": "CRUSHED",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.6,
              "speaker": "her",
              "text": "Hands behind your back. You breathe when I let you breathe."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "38",
    id: "belt_punishment",
    tier: 2,
    strictnessPct: 48,
    title: "Leather Belt Punishment",
    headlineTop: "THE BELT",
    headlineAccent: "LANDS.",
    kicker: "Tier II \u00b7 Impatient \u00b7 Belt Discipline",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Shield & Endure",
    teaser: "This time she doesn't stop at a warning. She folds her belt and brings it down again and again across your bound back while you curl up on the wet floor.",
    unlockHint: "Reach Tier II \u00b7 Impatient \u00b7 Belt Discipline by running past 186 in the chase, or watch this scene right now from the archive.",
    thumb: extraRopeTightUrl,
    cardImg: extraChairBeltUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Every crack of folded leather across your jacket makes your whole body flinch; she counts them out loud, cold and unhurried.",
    verdict: (_s, str) => `struck you time and again with her folded leather belt until you curled up on the floor and lost count after ${str} struggles`,
    previewStats: makePreviewStats(186, 23, 35, {"stumbles": 2, "dodged": 6}),
    acts: [
{
          "status": "YOU EARNED THIS",
          "duration": 3.0,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "march",
          "bpm": [162, 170],
          "strobe": "amber",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt"
            },
            {
              "at": 1.4,
              "sfx": "ropeSnap",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "You ran from me. You know exactly what happens now."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "STRUCK ACROSS THE BACK",
          "duration": 6.2,
          "img": extraChairBeltUrl,
          "objPos": "50% 50%",
          "motion": "panicGlance",
          "bpm": [172, 184],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — CURL AWAY FROM THE BELT",
            "touchPrompt": "TAP FAST — CURL AWAY FROM THE BELT",
            "cap": 40,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 1.9,
              "sfx": "ropeSnap",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 3.1,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 4.4,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "Ow! Stop— I'm sorry, alright?!"
            },
            {
              "from": 2.2,
              "to": 4.2,
              "speaker": "her",
              "text": "I don't want sorry. I want you to hold still and count."
            },
            {
              "from": 4.3,
              "to": 6.0,
              "speaker": "you",
              "text": "That's four— wait, not again—!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "BELT LOOPED ONTO YOUR WRISTS",
          "duration": 5.2,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [176, 186],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 36,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 2.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 3.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Good. Now the belt doubles as your newest restraint."
            },
            {
              "from": 2.2,
              "to": 4.8,
              "speaker": "you",
              "text": "You can't keep hitting me— somebody help!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THANK ME FOR THAT",
          "duration": 4.4,
          "img": extraSternTightUrl,
          "objPos": "50% 44%",
          "motion": "pushIn",
          "bpm": [162, 146],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "ENDURED 6",
            "at": 2.0
          },
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "You took six without passing out. Better than the last one."
            },
            {
              "from": 2.3,
              "to": 4.1,
              "speaker": "her",
              "text": "Now thank me, and I might stop counting."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "39",
    id: "hard_slap",
    tier: 2,
    strictnessPct: 50,
    title: "Hard Slap",
    headlineTop: "HARD",
    headlineAccent: "SLAP.",
    kicker: "Tier II \u00b7 Impatient \u00b7 Palm Strike",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Turn Away",
    teaser: "She grabs your chin, turns your face sideways, and delivers a single ringing open-handed slap that sends your ears screaming and your knees buckling.",
    unlockHint: "Reach Tier II \u00b7 Impatient \u00b7 Palm Strike by running past 190 in the chase, or watch this scene right now from the archive.",
    thumb: extraGloveCloseupUrl,
    cardImg: extraSternTightUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "The sharp crack echoes down the tunnel; your cheek burns and a bright white ring replaces every sound for several seconds.",
    verdict: (_s, str) => `held your face still and delivered one ringing open-handed slap that left your ears screaming and your legs collapsing through ${str} struggles`,
    previewStats: makePreviewStats(190, 23, 35, {"stumbles": 2, "dodged": 6}),
    acts: [
{
          "status": "FACE HELD STILL",
          "duration": 3.2,
          "img": extraSternTightUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [164, 172],
          "strobe": "amber",
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.3,
              "sfx": "glovePress",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Look at your reflection in my boots. Now look at me."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "ONE RINGING SLAP",
          "duration": 5.0,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "blurRange": [0, 4.5],
          "doubleVision": [0, 0.5],
          "tunnelRange": [0.1, 0.55],
          "bpm": [180, 120],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — TURN YOUR FACE AWAY",
            "touchPrompt": "TAP FAST — TURN YOUR FACE AWAY",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [95, 25]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "glovePress",
              "jolt": 1.4,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "whisperShh",
              "val": 0.8
            },
            {
              "at": 3.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Wait— no—!"
            },
            {
              "from": 2.1,
              "to": 4.8,
              "speaker": "her",
              "text": "I said look at me. That hand isn't coming back down until you do."
            }
          ],
          "fx": "dust"
        },
{
          "status": "EARS RINGING",
          "duration": 4.4,
          "img": extraDarkCorridorUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [4.5, 9.0],
          "doubleVision": [0.5, 0.9],
          "tunnelRange": [0.5, 0.9],
          "bpm": [95, 52],
          "breath": "slow",
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "heel",
              "val": 2.4
            },
            {
              "at": 2.2,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.4,
              "to": 2.2,
              "speaker": "you",
              "text": "…my ear… I can't hear… anything…"
            },
            {
              "from": 2.3,
              "to": 4.2,
              "speaker": "her",
              "text": "One good slap was all it took. Down you go."
            }
          ],
          "fx": "dust"
        },
{
          "status": "STARS IN YOUR VISION",
          "duration": 3.6,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "fadeOutFrom": 0.7,
          "bpm": [118, 96],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "EARS RINGING",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.4,
              "speaker": "her",
              "text": "Sit there and let it ring. Next time I'll use the back of my hand."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "40",
    id: "collar_drag",
    tier: 2,
    strictnessPct: 47,
    title: "Hauled by the Collar",
    headlineTop: "DRAGGED",
    headlineAccent: "ON YOUR BACK.",
    kicker: "Tier II \u00b7 Impatient \u00b7 Floor Pull",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Resist the Pull",
    teaser: "Fist knotted in your denim collar, she hauls you across the wet concrete like a sack of laundry while your boots skid uselessly beside her heels.",
    unlockHint: "Reach Tier II \u00b7 Impatient \u00b7 Floor Pull by running past 192 in the chase, or watch this scene right now from the archive.",
    thumb: endDragCorridorUrl,
    cardImg: extraRopeTightUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Your collar tightens against your throat as she drags you backwards across the wet floor without so much as breaking her stride.",
    verdict: (_s, str) => `dragged you across half the sublevel by your denim collar and left you pinched against the wall through ${str} attempts to dig in`,
    previewStats: makePreviewStats(192, 24, 35, {"stumbles": 2, "dodged": 7}),
    acts: [
{
          "status": "FIST IN YOUR COLLAR",
          "duration": 3.2,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "march",
          "bpm": [166, 174],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.4,
              "sfx": "ropePull",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "No more running. We're going somewhere quieter where I can deal with you."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "DRAGGED ON WET CONCRETE",
          "duration": 6.0,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "march",
          "bpm": [176, 186],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — DIG YOUR HEELS IN",
            "touchPrompt": "TAP FAST — DIG YOUR HEELS IN",
            "cap": 40,
            "taunts": ["Cute. Try pulling again.", "Every tug just locks it tighter.", "Stop squirming. You're pathetic.", "Save your breath. Nobody hears you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 0.8
            },
            {
              "at": 2.2,
              "sfx": "grunt"
            },
            {
              "at": 3.6,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 4.8,
              "sfx": "bootStomp",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "You're tearing my jacket— my collar's choking me!"
            },
            {
              "from": 2.3,
              "to": 4.2,
              "speaker": "her",
              "text": "Then crawl nicely and it won't have to."
            },
            {
              "from": 4.3,
              "to": 5.8,
              "speaker": "you",
              "text": "Somebody— help me!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THROWN AGAINST THE WALL",
          "duration": 5.0,
          "img": extraDarkCorridorUrl,
          "objPos": "50% 46%",
          "motion": "slamSettle",
          "bpm": [180, 190],
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 38,
            "taunts": ["Cute. Try pulling again.", "Every tug just locks it tighter.", "Stop squirming. You're pathetic.", "Save your breath. Nobody hears you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 2.3,
              "sfx": "grunt"
            },
            {
              "at": 3.6,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Up against the wall. Arms behind your back, right now."
            },
            {
              "from": 2.3,
              "to": 4.6,
              "speaker": "you",
              "text": "Okay— okay, just stop pulling my collar!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "WRISTS TIED TIGHT",
          "duration": 4.6,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [172, 182],
          "strobe": "amber",
          "stamp": {
            "text": "BOUND",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.7,
              "sfx": "ropePull",
              "jolt": 0.8
            },
            {
              "at": 1.9,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "That's the third knot. Try anything now and I drag you by your feet."
            },
            {
              "from": 2.2,
              "to": 4.3,
              "speaker": "you",
              "text": "I won't— I can't even move my arms!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        }
    ],
  },
  {
    code: "41",
    id: "pillar_slam",
    tier: 2,
    strictnessPct: 54,
    title: "Slammed Into Concrete",
    headlineTop: "INTO THE",
    headlineAccent: "WALL.",
    kicker: "Tier II \u00b7 Impatient \u00b7 Concrete Slam",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Brace Yourself",
    teaser: "A hand pins your shoulder and throws you against the damp concrete pillar. The back of your head rebounds, your vision swims, and she's already stepping closer.",
    unlockHint: "Reach Tier II \u00b7 Impatient \u00b7 Concrete Slam by running past 196 in the chase, or watch this scene right now from the archive.",
    thumb: extraDarkCorridorUrl,
    cardImg: extraGloveCloseupUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Your shoulder slams concrete; dust rains down as she presses her forearm across your collarbone to keep you upright.",
    verdict: (_s, str) => `slammed you back-first into a damp concrete pillar and kept her forearm across your chest until you slid down through ${str} struggles`,
    previewStats: makePreviewStats(196, 24, 36, {"stumbles": 2, "dodged": 7}),
    acts: [
{
          "status": "SHOVED",
          "duration": 3.0,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "slamSettle",
          "bpm": [168, 176],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "You're going so fast — let's see how well you bounce."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SLAMMED INTO THE PILLAR",
          "duration": 5.4,
          "img": extraDarkCorridorUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "blurRange": [0, 5.5],
          "doubleVision": [0, 0.65],
          "tunnelRange": [0.05, 0.45],
          "bpm": [184, 196],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — KEEP YOUR FEET UNDER YOU",
            "touchPrompt": "TAP FAST — KEEP YOUR FEET UNDER YOU",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [95, 30]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "glovePress",
              "jolt": 1.5,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "grunt"
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 4.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Hkk—! My head—!"
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "her",
              "text": "That concrete's harder than you. Try standing up straight."
            },
            {
              "from": 4.1,
              "to": 5.3,
              "speaker": "you",
              "text": "I can't— the room's spinning…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "FOREARM ACROSS YOUR CHEST",
          "duration": 5.2,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [5.0, 8.5],
          "tunnelRange": [0.45, 0.8],
          "bpm": [140, 85],
          "breath": "slow",
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [30, 8]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "glovePress",
              "jolt": 1.0
            },
            {
              "at": 2.4,
              "sfx": "whisperShh",
              "val": 0.9
            },
            {
              "at": 3.8,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Shh. Don't fight it. Your knees are already folding."
            },
            {
              "from": 2.3,
              "to": 5.0,
              "speaker": "you",
              "text": "…no… can't… stay awake…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "SLUMPED AGAINST THE WALL",
          "duration": 4.0,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "fadeOutFrom": 0.7,
          "bpm": [110, 95],
          "breath": "slow",
          "strobe": "dim",
          "stamp": {
            "text": "SWIMMING VISION",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "heel",
              "val": 2.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.6,
              "speaker": "her",
              "text": "Sleep against the wall. The concrete will still be here when you wake."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "42",
    id: "side_kick_ribs",
    tier: 2,
    strictnessPct: 52,
    title: "Boot to the Ribs",
    headlineTop: "CURL",
    headlineAccent: "UP.",
    kicker: "Tier II \u00b7 Impatient \u00b7 Rib Kick",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Curl and Protect",
    teaser: "You're on your hands and knees on the wet floor when the toe of her over-the-knee boot drives into your side. You curl up tight, gasping in the puddle.",
    unlockHint: "Reach Tier II \u00b7 Impatient \u00b7 Rib Kick by running past 198 in the chase, or watch this scene right now from the archive.",
    thumb: extraKneelFloorUrl,
    cardImg: extraBootsLowUrl,
    cardObjPos: "50% 46%",
    cardShiftRight: true,
    cardSubline: "The world goes white for a second as her boot catches your ribs; she watches you curl up with a cold, patient interest.",
    verdict: (_s, str) => `drove her size-nine boot into your side until you curled up gasping in the puddle through ${str} desperate attempts to brace`,
    previewStats: makePreviewStats(198, 24, 36, {"stumbles": 2, "dodged": 8}),
    acts: [
{
          "status": "ON YOUR HANDS & KNEES",
          "duration": 3.2,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "slamSettle",
          "bpm": [166, 174],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.7
            },
            {
              "at": 1.4,
              "sfx": "heel",
              "val": 1.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Hands on the floor. Crawl, if that's all you can manage."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THE BOOT CATCHES YOU",
          "duration": 5.4,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "blurRange": [0, 4.8],
          "tunnelRange": [0.05, 0.48],
          "bpm": [180, 192],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — CURL UP TIGHT!",
            "touchPrompt": "TAP FAST — CURL UP TIGHT!",
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."],
            "airRange": [96, 36]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "bootStomp",
              "jolt": 1.3,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "grunt"
            },
            {
              "at": 2.2,
              "sfx": "bootStomp",
              "jolt": 1.1
            },
            {
              "at": 3.8,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Agh—! My ribs—!"
            },
            {
              "from": 2.1,
              "to": 4.2,
              "speaker": "her",
              "text": "Get up. Oh — you can't. Good."
            },
            {
              "from": 4.3,
              "to": 5.3,
              "speaker": "you",
              "text": "…I… can't… breathe…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "CURLED IN THE PUDDLE",
          "duration": 5.0,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [4.5, 8.0],
          "tunnelRange": [0.48, 0.85],
          "bpm": [130, 80],
          "breath": "slow",
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."],
            "airRange": [36, 10]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 0.9
            },
            {
              "at": 2.3,
              "sfx": "whisperShh",
              "val": 0.8
            },
            {
              "at": 3.6,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "One kick and you're a shivering ball on the floor."
            },
            {
              "from": 2.3,
              "to": 4.8,
              "speaker": "her",
              "text": "Stay curled up. I'll decide when you can uncurl."
            }
          ],
          "fx": "dust"
        },
{
          "status": "WHEEZING ON CONCRETE",
          "duration": 4.0,
          "img": extraWalkDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "fadeOutFrom": 0.7,
          "bpm": [112, 96],
          "breath": "slow",
          "strobe": "dim",
          "stamp": {
            "text": "RIBS HURTING",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "heel",
              "val": 2.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.6,
              "speaker": "her",
              "text": "That's what a boot feels like when it's not just walking behind you."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "43",
    id: "belt_around_neck",
    tier: 3,
    strictnessPct: 68,
    title: "Leather Belt Garrote",
    headlineTop: "THE BELT",
    headlineAccent: "OF FEAR.",
    kicker: "Tier III \u00b7 Strict \u00b7 Neck Restraint",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Fight the Belt",
    teaser: "She loops her folded leather belt once around your throat and draws it snug behind you. Every pull on the loose end steals another sliver of air.",
    unlockHint: "Reach Tier III \u00b7 Strict \u00b7 Neck Restraint by running past 244 in the chase, or watch this scene right now from the archive.",
    thumb: endGlove3pUrl,
    cardImg: endGlove3pTightUrl,
    cardObjPos: "62% 20%",
    cardShiftRight: true,
    cardSubline: "The leather creaks as she takes up the slack; your fingers claw uselessly at the edge of it while her eyes stay fixed on yours.",
    verdict: (_s, str) => `looped her leather belt tight around your throat and crouched over you until the darkness took over after ${str} fights for air`,
    previewStats: makePreviewStats(244, 28, 35, {"dodged": 7, "stumbles": 2}),
    acts: [
{
          "status": "BELT UNCLASPED",
          "duration": 3.0,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [172, 180],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.4,
              "sfx": "ropeSnap",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "You're too loud. Let's try something that keeps your throat quiet."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "LOOP AROUND YOUR THROAT",
          "duration": 6.2,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0, 2.0],
          "satRange": [1, 0.85],
          "doubleVision": [0, 0.3],
          "tunnelRange": [0.08, 0.42],
          "bpm": [184, 145],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — LOOSEN HER BELT!",
            "touchPrompt": "TAP FAST — LOOSEN HER BELT!",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 45]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "ropeSnap",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 1.6,
              "sfx": "muffledGasp",
              "val": 0.9
            },
            {
              "at": 3.0,
              "sfx": "ropeSnap",
              "jolt": 1.1
            },
            {
              "at": 4.4,
              "sfx": "whisperShh",
              "val": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "Kkh—! Not my throat—!"
            },
            {
              "from": 2.2,
              "to": 4.3,
              "speaker": "her",
              "text": "Every breath you waste fighting this belt is one you don't get back."
            },
            {
              "from": 4.4,
              "to": 6.0,
              "speaker": "you",
              "text": "I can't— breathe—"
            }
          ],
          "fx": "dust"
        },
{
          "status": "PULLED TIGHT",
          "duration": 5.6,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [2.0, 6.5],
          "satRange": [0.85, 0.4],
          "doubleVision": [0.3, 0.75],
          "tunnelRange": [0.42, 0.82],
          "bpm": [140, 72],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [45, 8]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 2.3,
              "sfx": "muffledGasp",
              "val": 0.5
            },
            {
              "at": 3.8,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Eyes getting glassy. There it is."
            },
            {
              "from": 2.2,
              "to": 5.0,
              "speaker": "you",
              "text": "…hhh… can't… feel…. my… fingers…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "SLUMPED",
          "duration": 4.4,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "fadeOutFrom": 0.55,
          "eyelids": "passout",
          "muffleRange": [0.8, 1.0],
          "bpm": [72, 28],
          "breath": "none",
          "heartStopAt": 0.85,
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 1.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.8,
              "speaker": "her",
              "text": "That's it. Down against the wall. Sweet dreams."
            }
          ],
          "fx": "dust"
        },
{
          "status": "BLACKOUT",
          "duration": 2.8,
          "img": glovePressUrl,
          "bpm": [0, 0],
          "breath": "none",
          "heartStopAt": 0,
          "strobe": "none",
          "fx": "dark",
          "stamp": {
            "text": "LIGHTS OUT",
            "at": 0.5
          },
          "noBlinkIn": true,
          "cues": [
            {
              "at": 1.0,
              "sfx": "heel",
              "val": 3.2,
              "pan": 0.2
            },
            {
              "at": 1.9,
              "sfx": "heel",
              "val": 5.6,
              "pan": 0.38
            }
          ],
          "kind": "black"
        }
    ],
  },
  {
    code: "44",
    id: "knee_chest_glove",
    tier: 3,
    strictnessPct: 70,
    title: "Knee on Chest & Glove",
    headlineTop: "KNEE",
    headlineAccent: "ON BONE.",
    kicker: "Tier III \u00b7 Strict \u00b7 Pinned & Silenced",
    categoryTag: "Glove Blackout",
    mechanicTag: "Space \u00b7 Impossible Smother",
    teaser: "Her knee pins your chest to the concrete while her black leather glove closes over your mouth and nose. You can't draw breath and you can't throw her off.",
    unlockHint: "Reach Tier III \u00b7 Strict \u00b7 Pinned & Silenced by running past 238 in the chase, or watch this scene right now from the archive.",
    thumb: endGlove3pUrl,
    cardImg: endGlove3pTightUrl,
    cardObjPos: "62% 20%",
    cardShiftRight: true,
    cardSubline: "Her full weight rests on one knee on your sternum; the leather glove seals your face while her cold eyes drink in every second.",
    verdict: (_s, str) => `knelt with her full weight on your chest while her leather glove sealed your mouth and nose until the dark closed in after ${str} attempts to get air`,
    previewStats: makePreviewStats(238, 27, 36, {"dodged": 7, "stumbles": 2}),
    acts: [
{
          "status": "PRESSED DOWN & STROKED",
          "duration": 3.4,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "slamSettle",
          "bpm": [170, 178],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 1.3,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.0,
              "speaker": "her",
              "text": "Down on the concrete. Now keep those hands empty."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "KNEE ON CHEST",
          "duration": 5.8,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "tunnelRange": [0.05, 0.38],
          "bpm": [182, 190],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — LIFT HER KNEE OFF",
            "touchPrompt": "TAP FAST — LIFT HER KNEE OFF",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 50]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 1.1
            },
            {
              "at": 2.3,
              "sfx": "glovePress",
              "jolt": 1.2
            },
            {
              "at": 3.9,
              "sfx": "muffledGasp",
              "val": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "Get off— I can't take a deep breath!"
            },
            {
              "from": 2.2,
              "to": 4.1,
              "speaker": "her",
              "text": "You don't need deep breaths. Just the little ones."
            },
            {
              "from": 4.2,
              "to": 5.6,
              "speaker": "you",
              "text": "Please— your knee—!"
            }
          ],
          "fx": "dust"
        },
{
          "status": "GLOVE OVER MOUTH & NOSE",
          "duration": 6.4,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0.5, 3.0],
          "satRange": [1, 0.7],
          "doubleVision": [0.1, 0.4],
          "tunnelRange": [0.38, 0.64],
          "muffleRange": [0.2, 0.55],
          "bpm": [188, 138],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [50, 18]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.3,
              "flash": true
            },
            {
              "at": 1.6,
              "sfx": "whisperShh"
            },
            {
              "at": 3.0,
              "sfx": "muffledGasp",
              "val": 0.6
            },
            {
              "at": 4.6,
              "sfx": "glovePress",
              "jolt": 1.1
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "MMPH—! MMH—! Hhh—"
            },
            {
              "from": 2.2,
              "to": 4.1,
              "speaker": "her",
              "text": "Knee on your chest, hand over your face. Try to find air."
            },
            {
              "from": 4.2,
              "to": 6.0,
              "speaker": "you",
              "text": "…mphh… no… air…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "BLACKING OUT",
          "duration": 5.4,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "fadeOutFrom": 0.6,
          "eyelids": "passout",
          "blurRange": [3.0, 9.0],
          "tunnelRange": [0.64, 0.95],
          "muffleRange": [0.75, 1.0],
          "bpm": [134, 62],
          "breath": "none",
          "heartStopAt": 0.85,
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 0.9,
              "sfx": "muffledGasp",
              "val": 0.35
            },
            {
              "at": 2.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.4,
              "speaker": "her",
              "text": "That's it. Let your eyes close."
            },
            {
              "from": 2.5,
              "to": 4.8,
              "speaker": "you",
              "text": "…can't… see…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "STILL & SILENT",
          "duration": 2.8,
          "img": glovePressUrl,
          "bpm": [0, 0],
          "breath": "none",
          "heartStopAt": 0,
          "strobe": "none",
          "fx": "dark",
          "stamp": {
            "text": "OUT COLD",
            "at": 0.5
          },
          "noBlinkIn": true,
          "kind": "black"
        }
    ],
  },
  {
    code: "45",
    id: "forearm_wall_choke",
    tier: 3,
    strictnessPct: 74,
    title: "Forearm on Windpipe",
    headlineTop: "PINNED",
    headlineAccent: "TO THE WALL.",
    kicker: "Tier III \u00b7 Strict \u00b7 Wall Choke",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Fight the Forearm",
    teaser: "She drives a forearm across your windpipe and pins you upright against the wet concrete wall, leaning her weight in until the edges of your vision sparkle.",
    unlockHint: "Reach Tier III \u00b7 Strict \u00b7 Wall Choke by running past 242 in the chase, or watch this scene right now from the archive.",
    thumb: extraGloveCloseupUrl,
    cardImg: extraDarkCorridorUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "The concrete is cold against your back, her forearm is iron across your throat, and her face is inches from yours, calm and patient.",
    verdict: (_s, str) => `pinned you against the wet wall with her forearm across your windpipe and watched you slide down through ${str} weakening struggles`,
    previewStats: makePreviewStats(242, 27, 36, {"dodged": 8, "stumbles": 1}),
    acts: [
{
          "status": "HIT THE WALL",
          "duration": 3.0,
          "img": extraDarkCorridorUrl,
          "objPos": "50% 46%",
          "motion": "slamSettle",
          "bpm": [172, 180],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.9
            },
            {
              "at": 1.3,
              "sfx": "ropeSnap",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "Wall. Back against it. Don't drop your chin."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "FOREARM ACROSS THROAT",
          "duration": 6.2,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "blurRange": [0, 2.5],
          "satRange": [1, 0.82],
          "doubleVision": [0, 0.35],
          "tunnelRange": [0.06, 0.42],
          "bpm": [186, 140],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — PUSH HER FOREARM AWAY",
            "touchPrompt": "TAP FAST — PUSH HER FOREARM AWAY",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 40]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 1.8,
              "sfx": "muffledGasp",
              "val": 0.9
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 4.6,
              "sfx": "whisperShh",
              "val": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "Kkh—! Get your arm off—!"
            },
            {
              "from": 2.2,
              "to": 4.2,
              "speaker": "her",
              "text": "My forearm stays right there. You can stop clawing at it whenever you like."
            },
            {
              "from": 4.3,
              "to": 6.0,
              "speaker": "you",
              "text": "I can't— breathe—!"
            }
          ],
          "fx": "dust"
        },
{
          "status": "SPARKLING VISION",
          "duration": 5.6,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [2.5, 7.0],
          "satRange": [0.82, 0.35],
          "doubleVision": [0.35, 0.8],
          "tunnelRange": [0.42, 0.85],
          "muffleRange": [0.5, 0.85],
          "bpm": [136, 68],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [40, 6]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.3,
              "sfx": "muffledGasp",
              "val": 0.4
            },
            {
              "at": 3.8,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "There. Your eyes are glazing over."
            },
            {
              "from": 2.2,
              "to": 5.0,
              "speaker": "you",
              "text": "…hkk… everything's… going… grey…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "SLIDE DOWN THE WALL",
          "duration": 4.2,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "pullOut",
          "fadeOutFrom": 0.55,
          "eyelids": "passout",
          "blurRange": [7.0, 11.0],
          "bpm": [80, 32],
          "breath": "none",
          "heartStopAt": 0.85,
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 1.2,
              "sfx": "grunt"
            },
            {
              "at": 2.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.0,
              "speaker": "her",
              "text": "Down you slide. Keep your chin up — there we go."
            }
          ],
          "fx": "dust"
        },
{
          "status": "BLACKOUT",
          "duration": 2.8,
          "img": glovePressUrl,
          "bpm": [0, 0],
          "breath": "none",
          "heartStopAt": 0,
          "strobe": "none",
          "fx": "dark",
          "stamp": {
            "text": "HANDS FALL",
            "at": 0.5
          },
          "noBlinkIn": true,
          "kind": "black"
        }
    ],
  },
  {
    code: "46",
    id: "arm_lock_march",
    tier: 3,
    strictnessPct: 78,
    title: "Bent Arm Lock",
    headlineTop: "BENT",
    headlineAccent: "BEHIND.",
    kicker: "Tier III \u00b7 Strict \u00b7 Wrist Lock",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Fight the Lock",
    teaser: "She twists your arm up behind your back until your shoulder screams, then marches you down the corridor by the wrist \u2014 one inch higher every time you resist.",
    unlockHint: "Reach Tier III \u00b7 Strict \u00b7 Wrist Lock by running past 248 in the chase, or watch this scene right now from the archive.",
    thumb: extraRopeTightUrl,
    cardImg: extraChairBeltUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Your wrist is knotted in her gloved hand high behind your back; every step she pushes it a fraction higher until your eyes water.",
    verdict: (_s, str) => `twisted your arm up behind your back and marched you down the tunnel by it, ratcheting the lock higher through ${str} useless struggles`,
    previewStats: makePreviewStats(248, 29, 36, {"dodged": 8, "stumbles": 2}),
    acts: [
{
          "status": "WRIST TAKEN",
          "duration": 3.2,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "march",
          "bpm": [168, 176],
          "strobe": "amber",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt"
            },
            {
              "at": 1.4,
              "sfx": "ropePull",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Give me that wrist. And the other one. Now."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THE LOCK TIGHTENS",
          "duration": 6.0,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [180, 190],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — RELAX YOUR SHOULDER",
            "touchPrompt": "TAP FAST — RELAX YOUR SHOULDER",
            "cap": 38,
            "taunts": ["Cute. Try pulling again.", "Every tug just locks it tighter.", "Stop squirming. You're pathetic.", "Save your breath. Nobody hears you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0,
              "flash": true
            },
            {
              "at": 2.2,
              "sfx": "ropePull",
              "jolt": 1.0
            },
            {
              "at": 3.6,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 4.9,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "My shoulder— you're going to tear it!"
            },
            {
              "from": 2.2,
              "to": 4.2,
              "speaker": "her",
              "text": "Then stop pulling against the lock. Relax, and it won't have to hurt."
            },
            {
              "from": 4.3,
              "to": 5.8,
              "speaker": "her",
              "text": "Higher, then. There. Walk."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "MARCHED DOWN THE TUNNEL",
          "duration": 5.4,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "march",
          "bpm": [184, 192],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 36,
            "taunts": ["Cute. Try pulling again.", "Every tug just locks it tighter.", "Stop squirming. You're pathetic.", "Save your breath. Nobody hears you."]
          },
          "cues": [
            {
              "at": 0.6,
              "sfx": "heel",
              "val": 1.7,
              "pan": -0.15
            },
            {
              "at": 1.6,
              "sfx": "heel",
              "val": 1.6
            },
            {
              "at": 2.8,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 3.9,
              "sfx": "heel",
              "val": 1.8,
              "pan": 0.15
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Where— where are we going?!"
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "her",
              "text": "Somewhere with less room to run."
            },
            {
              "from": 4.1,
              "to": 5.2,
              "speaker": "you",
              "text": "People will come looking for me!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "CHIN UP",
          "duration": 5.0,
          "img": extraChairBeltUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [178, 186],
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 34,
            "taunts": ["Cute. Try pulling again.", "Every tug just locks it tighter.", "Stop squirming. You're pathetic.", "Save your breath. Nobody hears you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.2,
              "sfx": "grunt"
            },
            {
              "at": 3.6,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Eyes forward. Shoulders square. Don't trip."
            },
            {
              "from": 2.3,
              "to": 4.6,
              "speaker": "you",
              "text": "I'm going— I'm going, just ease up on the arm!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "LOCKED & LOCKED AWAY",
          "duration": 4.6,
          "img": endChairRoomUrl,
          "objPos": "52% 0%",
          "motion": "slamSettle",
          "bpm": [170, 182],
          "strobe": "amber",
          "stamp": {
            "text": "ARM LOCKED",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "chairScrape",
              "jolt": 0.8
            },
            {
              "at": 1.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 3.0,
              "sfx": "sternSting"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Sit. You can have your arm back when you learn to behave."
            },
            {
              "from": 2.2,
              "to": 4.2,
              "speaker": "you",
              "text": "Please— it's still twisted behind the chair!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        }
    ],
  },
  {
    code: "47",
    id: "floor_sleeper_hold",
    tier: 3,
    strictnessPct: 80,
    title: "Floor Sleeper Hold",
    headlineTop: "SLOW",
    headlineAccent: "SQUEEZE.",
    kicker: "Tier III \u00b7 Strict \u00b7 Sleeper Hold",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Fight the Sleep",
    teaser: "On the wet floor, she wraps her black-studded arm around your neck from behind and locks your head in the crook of her elbow. She squeezes slowly, humming.",
    unlockHint: "Reach Tier III \u00b7 Strict \u00b7 Sleeper Hold by running past 246 in the chase, or watch this scene right now from the archive.",
    thumb: endGlove3pUrl,
    cardImg: endGlove3pTightUrl,
    cardObjPos: "62% 20%",
    cardShiftRight: true,
    cardSubline: "Her other hand presses against the back of your head, burying you deeper into the hold, while her cheek rests beside your ear.",
    verdict: (_s, str) => `locked your head in the crook of her studded arm on the corridor floor and squeezed until your feet stopped kicking after ${str} attempts to pull free`,
    previewStats: makePreviewStats(246, 28, 36, {"dodged": 8, "stumbles": 2}),
    acts: [
{
          "status": "PULLED ONTO YOUR BACK",
          "duration": 3.2,
          "img": sceneGrabUrl,
          "objPos": "50% 0%",
          "motion": "slamSettle",
          "bpm": [170, 178],
          "strobe": "red",
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.4,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Let's see how long you last in a proper hold."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "HEAD LOCKED IN HER ARM",
          "duration": 6.0,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0, 2.0],
          "doubleVision": [0, 0.3],
          "tunnelRange": [0.06, 0.38],
          "bpm": [184, 186],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — PULL HER ARM DOWN",
            "touchPrompt": "TAP FAST — PULL HER ARM DOWN",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 44]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 1.7,
              "sfx": "muffledGasp",
              "val": 0.8
            },
            {
              "at": 3.0,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 4.3,
              "sfx": "whisperShh",
              "val": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "Nngh— get your arm off my neck!"
            },
            {
              "from": 2.2,
              "to": 4.2,
              "speaker": "her",
              "text": "No. And the more you kick, the faster your own blood gives up."
            },
            {
              "from": 4.3,
              "to": 5.8,
              "speaker": "you",
              "text": "…can't— get— any— air—!"
            }
          ],
          "fx": "dust"
        },
{
          "status": "SLOWLY SINKING",
          "duration": 5.6,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [2.0, 6.5],
          "satRange": [1, 0.4],
          "doubleVision": [0.3, 0.8],
          "tunnelRange": [0.38, 0.82],
          "muffleRange": [0.45, 0.85],
          "bpm": [140, 72],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [44, 6]
          },
          "cues": [
            {
              "at": 0.9,
              "sfx": "ropeSnap",
              "jolt": 1.1
            },
            {
              "at": 2.2,
              "sfx": "muffledGasp",
              "val": 0.45
            },
            {
              "at": 3.6,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Shh. Count backwards from ten for me."
            },
            {
              "from": 2.2,
              "to": 5.0,
              "speaker": "you",
              "text": "ten… nine… eight… I… can't…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "FADED TO BLACK",
          "duration": 4.6,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "fadeOutFrom": 0.5,
          "eyelids": "passout",
          "blurRange": [6.5, 11.0],
          "bpm": [70, 26],
          "breath": "none",
          "heartStopAt": 0.85,
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 1.2,
              "sfx": "grunt"
            },
            {
              "at": 2.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "There. Out like a light on my floor."
            }
          ],
          "fx": "dust"
        },
{
          "status": "DOWN & OUT",
          "duration": 2.8,
          "img": glovePressUrl,
          "bpm": [0, 0],
          "breath": "none",
          "heartStopAt": 0,
          "strobe": "none",
          "fx": "dark",
          "stamp": {
            "text": "SLEEPING",
            "at": 0.5
          },
          "noBlinkIn": true,
          "kind": "black"
        }
    ],
  },
  {
    code: "48",
    id: "ear_slap_knockout",
    tier: 3,
    strictnessPct: 82,
    title: "Ringing Knockout",
    headlineTop: "RINGING",
    headlineAccent: "IN YOUR EARS.",
    kicker: "Tier III \u00b7 Strict \u00b7 Ears Ringing",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Stay Awake",
    teaser: "She hooks her hand behind your neck, pulls you forward, and lands a thunderous palm strike across your ear. The corridor spins and sound collapses into a thin white ring.",
    unlockHint: "Reach Tier III \u00b7 Strict \u00b7 Ears Ringing by running past 254 in the chase, or watch this scene right now from the archive.",
    thumb: extraGloveCloseupUrl,
    cardImg: extraDarkCorridorUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "White light bursts behind your eyes; her face floats above you while your legs turn to rubber and the floor rises up.",
    verdict: (_s, str) => `pulled you forward by the neck and landed a thunderous palm strike across your ear that left you swaying and gone after ${str} weak struggles`,
    previewStats: makePreviewStats(254, 29, 37, {"dodged": 8, "stumbles": 3}),
    acts: [
{
          "status": "NECK HELD",
          "duration": 3.2,
          "img": extraSternTightUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [170, 178],
          "strobe": "amber",
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.3,
              "sfx": "glovePress",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Stay right there. I'm not done with you."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "PALM STRIKE TO THE EAR",
          "duration": 5.6,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "blurRange": [0, 6.0],
          "satRange": [1, 0.6],
          "doubleVision": [0, 0.7],
          "tunnelRange": [0.08, 0.6],
          "bpm": [184, 130],
          "breath": "panic",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — KEEP YOUR BALANCE",
            "touchPrompt": "TAP FAST — KEEP YOUR BALANCE",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [96, 24]
          },
          "cues": [
            {
              "at": 0.6,
              "sfx": "glovePress",
              "jolt": 1.5,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "heel",
              "val": 2.2
            },
            {
              "at": 3.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 1.9,
              "speaker": "you",
              "text": "Wait— what are you—?!"
            },
            {
              "from": 2.0,
              "to": 3.9,
              "speaker": "her",
              "text": "Crack. There it is — your ears are ringing already."
            },
            {
              "from": 4.0,
              "to": 5.5,
              "speaker": "you",
              "text": "I can't— hear— my legs won't—"
            }
          ],
          "fx": "dust"
        },
{
          "status": "CORRIDOR SPINNING",
          "duration": 5.8,
          "img": extraDarkCorridorUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [6.0, 11.0],
          "satRange": [0.6, 0.2],
          "doubleVision": [0.7, 1.0],
          "tunnelRange": [0.6, 0.93],
          "muffleRange": [0.35, 0.85],
          "bpm": [126, 62],
          "breath": "slow",
          "heartStopAt": 0.82,
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 0.8,
              "sfx": "heel",
              "val": 2.4
            },
            {
              "at": 2.2,
              "sfx": "whisperShh",
              "val": 0.8
            },
            {
              "at": 3.6,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "You're swaying on your feet. There's no shame in dropping."
            },
            {
              "from": 2.3,
              "to": 5.2,
              "speaker": "you",
              "text": "…the walls… won't… stop… turning…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "COLLAPSED IN THE DARK",
          "duration": 4.2,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "pullOut",
          "fadeOutFrom": 0.5,
          "eyelids": "passout",
          "blurRange": [11.0, 13.0],
          "bpm": [95, 38],
          "breath": "none",
          "heartStopAt": 0.8,
          "strobe": "dim",
          "wideShot": true,
          "cues": [
            {
              "at": 1.0,
              "sfx": "grunt"
            },
            {
              "at": 2.2,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "Down on the concrete. The ringing will fade — the lesson won't."
            }
          ],
          "fx": "dust"
        },
{
          "status": "OUT",
          "duration": 2.8,
          "img": glovePressUrl,
          "bpm": [0, 0],
          "breath": "none",
          "heartStopAt": 0,
          "strobe": "none",
          "fx": "dark",
          "stamp": {
            "text": "RINGING",
            "at": 0.5
          },
          "noBlinkIn": true,
          "kind": "black"
        }
    ],
  },
  {
    code: "49",
    id: "garage_hood_slam",
    tier: 4,
    strictnessPct: 86,
    title: "Garage Takedown",
    headlineTop: "HOOD",
    headlineAccent: "OF THE CAR.",
    kicker: "Tier IV \u00b7 Ruthless \u00b7 Parking Garage",
    categoryTag: "Kidnapped",
    mechanicTag: "Space \u00b7 Resist the Takedown",
    teaser: "She tackles you across the hood of a black sedan in the underground garage, pins your face to the cold metal, and wrenches your arms back.",
    unlockHint: "Reach Tier IV \u00b7 Ruthless \u00b7 Parking Garage by running past 296 in the chase, or watch this scene right now from the archive.",
    thumb: endTrunkPovUrl,
    cardImg: extraStrideDomUrl,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "The hood dents slightly under your ribs; the rain-slick metal smells of oil and cold, and her knee is planted firmly in the small of your back.",
    verdict: (_s, str) => `tackled you across the hood of her black sedan in the parking garage and pinned you there with her knee through ${str} frantic struggles`,
    previewStats: makePreviewStats(296, 33, 42, {"dodged": 11, "stumbles": 1}),
    acts: [
{
          "status": "RUN TO THE EXIT — TACKLED",
          "duration": 3.2,
          "img": endTrunkPovUrl,
          "objPos": "50% 18%",
          "motion": "slamSettle",
          "bpm": [176, 184],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.9
            },
            {
              "at": 1.3,
              "sfx": "trunkSlam",
              "jolt": 1.1,
              "flash": true
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "You made it all the way to the garage. So close, huh?"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "PINNED ON THE CAR HOOD",
          "duration": 6.0,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "dizzySway",
          "bpm": [186, 196],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "trunk",
            "prompt": "MASH [SPACE] — THROW HER OFF YOUR BACK",
            "touchPrompt": "TAP FAST — THROW HER OFF YOUR BACK",
            "cap": 38,
            "taunts": ["Hands down. Stay inside.", "You are NOT getting out of this trunk.", "Nice try. Down you go."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "bootStomp",
              "jolt": 0.9
            },
            {
              "at": 3.2,
              "sfx": "ropePull",
              "jolt": 1.0
            },
            {
              "at": 4.4,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Get off me— let me up!"
            },
            {
              "from": 2.1,
              "to": 3.6,
              "speaker": "her",
              "text": "Face down on the hood. Arms behind your back."
            },
            {
              "from": 3.7,
              "to": 5.6,
              "speaker": "her",
              "text": "You're not fast enough to make it to the exit in time."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "ARMS WRENCHED BACK",
          "duration": 5.2,
          "img": extraTrunkHandsUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [178, 188],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "trunk",
            "cap": 34,
            "taunts": ["Hands down. Stay inside.", "You are NOT getting out of this trunk.", "Nice try. Down you go."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.2,
              "sfx": "grunt"
            },
            {
              "at": 3.6,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Both wrists together now — one more twist and I'll pull them higher."
            },
            {
              "from": 2.3,
              "to": 4.8,
              "speaker": "you",
              "text": "Ow— okay! They're together, they're together!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "LIFTED & MARCHED OFF",
          "duration": 5.0,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "march",
          "bpm": [180, 190],
          "strobe": "amber",
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "heel",
              "val": 1.8
            },
            {
              "at": 1.8,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 3.0,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Up. And don't look back at the exit. That's not for you anymore."
            },
            {
              "from": 2.3,
              "to": 4.6,
              "speaker": "you",
              "text": "Wait— where are you taking me?!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "VAN DOORS WAITING",
          "duration": 5.0,
          "img": endVanDoorsUrl,
          "objPos": "52% 14%",
          "motion": "pushIn",
          "bpm": [172, 182],
          "strobe": "red",
          "fx": "rain",
          "stamp": {
            "text": "TAKEN IN THE GARAGE",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 5.0
            },
            {
              "at": 1.0,
              "sfx": "thunder"
            },
            {
              "at": 2.3,
              "sfx": "vanDoorSlam",
              "jolt": 1.1,
              "flash": true
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "In the van. Now you'll see where all that running leads."
            },
            {
              "from": 2.2,
              "to": 4.6,
              "speaker": "you",
              "text": "No— I don't want to get in— let go!"
            }
          ],
          "breath": "panic"
        }
    ],
  },
  {
    code: "50",
    id: "van_choke_drag",
    tier: 4,
    strictnessPct: 88,
    title: "Choked Into the Van",
    headlineTop: "DRAGGED",
    headlineAccent: "TO THE VAN.",
    kicker: "Tier IV \u00b7 Ruthless \u00b7 Rain & Choke",
    categoryTag: "Kidnapped",
    mechanicTag: "Space \u00b7 Choke & Van",
    teaser: "In the pouring rain, her studded arm snakes around your throat from behind while she drags you backwards toward the open van. The doors are already waiting.",
    unlockHint: "Reach Tier IV \u00b7 Ruthless \u00b7 Rain & Choke by running past 300 in the chase, or watch this scene right now from the archive.",
    thumb: endVanDoorsUrl,
    cardImg: extraGloveCloseupUrl,
    cardObjPos: "50% 50%",
    cardShiftRight: true,
    cardSubline: "Rain plasters your hair to your face as she drags you backwards by the neck, her heels clicking calmly on the loading dock.",
    verdict: (_s, str) => `locked her arm around your throat on the rainy loading dock and dragged you backwards into the van while the air bled out of you through ${str} struggles`,
    previewStats: makePreviewStats(300, 33, 42, {"dodged": 12, "stumbles": 1}),
    acts: [
{
          "status": "CAUGHT ON THE LOADING DOCK",
          "duration": 3.2,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "march",
          "bpm": [176, 184],
          "strobe": "red",
          "fx": "rain",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt"
            },
            {
              "at": 0.8,
              "sfx": "rainBed",
              "val": 10.0
            },
            {
              "at": 1.2,
              "sfx": "thunder"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "Out of the tunnel. Into the rain. Straight to the van."
            }
          ],
          "breath": "panic"
        },
{
          "status": "ARM AROUND THROAT",
          "duration": 6.0,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "blurRange": [0, 2.0],
          "doubleVision": [0, 0.3],
          "tunnelRange": [0.06, 0.42],
          "bpm": [188, 196],
          "breath": "panic",
          "strobe": "red",
          "fx": "rain",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — BREAK HER ARM LOCK",
            "touchPrompt": "TAP FAST — BREAK HER ARM LOCK",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 40]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 1.7,
              "sfx": "muffledGasp",
              "val": 0.8
            },
            {
              "at": 3.0,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 4.2,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "you",
              "text": "Khh—! Let go of my neck—!"
            },
            {
              "from": 2.2,
              "to": 4.1,
              "speaker": "her",
              "text": "Walk backwards. Into the van. My arm stays right where it is."
            },
            {
              "from": 4.2,
              "to": 5.8,
              "speaker": "you",
              "text": "I can't— breathe—!"
            }
          ]
        },
{
          "status": "PULLED INSIDE",
          "duration": 5.4,
          "img": extraGloveCloseupUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "eyelids": "passout",
          "blurRange": [2.0, 8.0],
          "satRange": [1, 0.35],
          "doubleVision": [0.3, 0.8],
          "tunnelRange": [0.42, 0.88],
          "bpm": [140, 72],
          "breath": "none",
          "strobe": "red",
          "fx": "rain",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [40, 4]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.0,
              "sfx": "muffledGasp",
              "val": 0.4
            },
            {
              "at": 3.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Over the cargo lip you go. Lie still on the metal floor."
            },
            {
              "from": 2.1,
              "to": 4.8,
              "speaker": "you",
              "text": "…I'm… on the van floor… can't… move…"
            }
          ]
        },
{
          "status": "DOORS SLAMMING",
          "duration": 4.8,
          "img": endVanDoorsUrl,
          "objPos": "50% 18%",
          "motion": "dizzySway",
          "eyelids": "passout",
          "muffleRange": [0.7, 0.9],
          "bpm": [138, 158],
          "breath": "none",
          "strobe": "red",
          "fx": "rain",
          "overlay": "vanDoorsClose",
          "closeWindow": [0.2, 0.72],
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 6.0
            },
            {
              "at": 2.4,
              "sfx": "vanDoorSlam",
              "jolt": 1.4,
              "flash": true
            },
            {
              "at": 3.2,
              "sfx": "engineDrive",
              "val": 5.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "Doors shut. Bolt locked. Nobody's seeing you get in."
            }
          ]
        },
{
          "status": "GONE INTO THE NIGHT",
          "duration": 5.2,
          "img": endVanDriveUrl,
          "objPos": "50% 24%",
          "motion": "roadBump",
          "fadeOutFrom": 0.74,
          "bpm": [148, 128],
          "breath": "slow",
          "strobe": "dim",
          "fx": "highway",
          "stamp": {
            "text": "ABDUCTED",
            "at": 3.1
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 5.2
            },
            {
              "at": 0.4,
              "sfx": "engineDrive",
              "val": 5.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.0,
              "speaker": "her",
              "text": "Sleep against the wheel well. It's a long drive."
            }
          ]
        }
    ],
  },
  {
    code: "51",
    id: "trunk_lid_pin",
    tier: 4,
    strictnessPct: 90,
    title: "Trunk Lid Pin",
    headlineTop: "CAUGHT",
    headlineAccent: "UNDER LID.",
    kicker: "Tier IV \u00b7 Ruthless \u00b7 Hands Trapped",
    categoryTag: "Kidnapped",
    mechanicTag: "Space \u00b7 Pull Your Hands Out",
    teaser: "You jam your fingers into the gap of her closing trunk lid \u2014 and she leans her whole weight on it, pressing your hands down as the darkness seals shut.",
    unlockHint: "Reach Tier IV \u00b7 Ruthless \u00b7 Hands Trapped by running past 302 in the chase, or watch this scene right now from the archive.",
    thumb: extraTrunkHandsUrl,
    cardImg: endTrunkPovUrl,
    cardObjPos: "50% 18%",
    cardShiftRight: true,
    cardSubline: "The cold rim of the trunk bites into your fingers as she leans on the lid, her studded jacket sleeve filling the narrowing strip of light.",
    verdict: (_s, str) => `leaned her weight onto the closing trunk lid over your trapped fingers until it sealed completely and carried you off through ${str} desperate attempts to push it up`,
    previewStats: makePreviewStats(302, 34, 43, {"dodged": 12, "stumbles": 2}),
    acts: [
{
          "status": "THROWN INTO THE TRUNK",
          "duration": 3.2,
          "img": endTrunkPovUrl,
          "objPos": "50% 18%",
          "motion": "slamSettle",
          "bpm": [178, 186],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.4,
              "sfx": "trunkSlam",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "There you are. Let's close this up."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "HANDS IN THE GAP",
          "duration": 6.0,
          "img": extraTrunkHandsUrl,
          "objPos": "50% 50%",
          "motion": "panicGlance",
          "bpm": [188, 196],
          "strobe": "amber",
          "overlay": "trunkClose",
          "closeWindow": [0.18, 0.82],
          "wideShot": true,
          "struggle": {
            "kind": "trunk",
            "prompt": "MASH [SPACE] — FORCE THE LID UP!",
            "touchPrompt": "TAP FAST — FORCE THE LID UP!",
            "cap": 38,
            "taunts": ["Hands down. Stay inside.", "You are NOT getting out of this trunk.", "Nice try. Down you go."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 0.9
            },
            {
              "at": 2.0,
              "sfx": "trunkSlam",
              "jolt": 1.0
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "My fingers— you're crushing my fingers!"
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "her",
              "text": "Then pull them out and I'll shut it properly."
            },
            {
              "from": 3.9,
              "to": 5.6,
              "speaker": "her",
              "text": "Or leave them there. I don't mind."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "LID LOCKED ON YOUR FINGERS",
          "duration": 5.4,
          "img": extraTrunkHandsUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [180, 190],
          "strobe": "amber",
          "overlay": "trunkClose",
          "closeWindow": [0.05, 0.92],
          "wideShot": true,
          "cues": [
            {
              "at": 1.2,
              "sfx": "trunkSlam",
              "jolt": 1.5,
              "flash": true
            },
            {
              "at": 2.4,
              "sfx": "muffledGasp",
              "val": 0.6
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Down it goes. All the way. Good."
            },
            {
              "from": 2.2,
              "to": 4.8,
              "speaker": "you",
              "text": "Agh—! Let go— let go of the lid!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SEALED IN DARKNESS",
          "duration": 5.4,
          "img": endTrunkPovUrl,
          "objPos": "50% 18%",
          "motion": "roadBump",
          "muffleRange": [0.78, 0.84],
          "bpm": [180, 172],
          "breath": "panic",
          "strobe": "none",
          "fx": "dark",
          "overlay": "trunkSealed",
          "wideShot": true,
          "cues": [
            {
              "at": 0.5,
              "sfx": "muffledThump",
              "jolt": 0.8
            },
            {
              "at": 1.5,
              "sfx": "engineDrive",
              "val": 8.0
            }
          ],
          "captions": [
            {
              "from": 0.4,
              "to": 3.0,
              "speaker": "you",
              "text": "I can't see anything— it's completely black!"
            },
            {
              "from": 3.1,
              "to": 5.2,
              "speaker": "you",
              "text": "…the car's moving… she's driving away with me…"
            }
          ]
        },
{
          "status": "INTO THE NIGHT",
          "duration": 4.6,
          "img": endVanDriveUrl,
          "objPos": "50% 24%",
          "motion": "roadBump",
          "fadeOutFrom": 0.72,
          "bpm": [152, 130],
          "breath": "slow",
          "strobe": "dim",
          "fx": "highway",
          "stamp": {
            "text": "LOCKED IN THE DARK",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 4.5
            },
            {
              "at": 0.4,
              "sfx": "engineDrive",
              "val": 4.5
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.6,
              "speaker": "her",
              "text": "Fingers out of my trunk. It's a long ride."
            }
          ]
        }
    ],
  },
  {
    code: "52",
    id: "cargo_wall_straps",
    tier: 4,
    strictnessPct: 92,
    title: "Strapped to the Cargo Wall",
    headlineTop: "BUCKLED",
    headlineAccent: "TO THE STEEL.",
    kicker: "Tier IV \u00b7 Ruthless \u00b7 Belt Restraints",
    categoryTag: "Kidnapped",
    mechanicTag: "Space \u00b7 Strain the Belts",
    teaser: "Inside the speeding van, she pulls her own leather belts through the steel cargo rails and buckles your wrists and shoulders flat to the wall.",
    unlockHint: "Reach Tier IV \u00b7 Ruthless \u00b7 Belt Restraints by running past 304 in the chase, or watch this scene right now from the archive.",
    thumb: extraVanRainSideUrl,
    cardImg: endVanDriveUrl,
    cardObjPos: "50% 24%",
    cardShiftRight: true,
    cardSubline: "Every pothole slams your shoulders against the corrugated steel wall while the belts creak but never give a millimeter.",
    verdict: (_s, str) => `buckled her own leather belts through the cargo rails and strapped you shoulder-first to the van wall for a ride full of potholes through ${str} useless strains`,
    previewStats: makePreviewStats(304, 34, 44, {"dodged": 13, "stumbles": 1}),
    acts: [
{
          "status": "SHOVED INTO THE CARGO HOLD",
          "duration": 3.6,
          "img": endVanDoorsUrl,
          "objPos": "52% 14%",
          "motion": "slamSettle",
          "bpm": [178, 186],
          "strobe": "red",
          "fx": "rain",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.2,
              "sfx": "vanDoorSlam",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 1.8,
              "sfx": "engineDrive",
              "val": 10.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "Inside. Against the wall. You'll ride better standing than rolling around."
            }
          ],
          "breath": "panic"
        },
{
          "status": "BELTS THROUGH THE RAILS",
          "duration": 6.0,
          "img": extraVanRainSideUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [188, 196],
          "strobe": "red",
          "fx": "highway",
          "wideShot": true,
          "struggle": {
            "kind": "van",
            "prompt": "MASH [SPACE] — PULL THE BELTS OUT",
            "touchPrompt": "TAP FAST — PULL THE BELTS OUT",
            "cap": 38,
            "taunts": ["Back inside. Now.", "Too slow. Those doors are mine.", "Don't even think about it."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 2.0,
              "sfx": "ropeSnap",
              "jolt": 1.0,
              "flash": true
            },
            {
              "at": 3.2,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 4.4,
              "sfx": "vanDoorSlam",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Are those— my wrists— are you strapping me to the wall?!"
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "her",
              "text": "Both wrists behind you, shoulder belt through the rail. Tight."
            },
            {
              "from": 3.9,
              "to": 5.6,
              "speaker": "you",
              "text": "You can't just transport me like cargo!"
            }
          ],
          "breath": "panic"
        },
{
          "status": "EVERY BUMP IN THE ROAD",
          "duration": 6.2,
          "img": endVanDriveUrl,
          "objPos": "50% 24%",
          "motion": "roadBump",
          "bpm": [190, 196],
          "strobe": "red",
          "fx": "highway",
          "wideShot": true,
          "struggle": {
            "kind": "van",
            "cap": 36,
            "taunts": ["Back inside. Now.", "Too slow. Those doors are mine.", "Don't even think about it."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "muffledThump",
              "jolt": 0.8
            },
            {
              "at": 2.2,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 3.6,
              "sfx": "muffledThump",
              "jolt": 0.9
            },
            {
              "at": 5.0,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Feel that? Every bump shoves you into steel."
            },
            {
              "from": 2.2,
              "to": 4.0,
              "speaker": "you",
              "text": "My shoulder— the belt's cutting into it!"
            },
            {
              "from": 4.1,
              "to": 5.8,
              "speaker": "her",
              "text": "Good. Maybe you'll learn not to make me drive so far."
            }
          ],
          "breath": "panic"
        },
{
          "status": "HER EYES IN THE MIRROR",
          "duration": 5.4,
          "img": endMirrorCloseUrl,
          "objPos": "42% 28%",
          "motion": "roadBump",
          "bpm": [180, 176],
          "breath": "slow",
          "strobe": "dim",
          "fx": "highway",
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "engineDrive",
              "val": 5.0
            },
            {
              "at": 0.6,
              "sfx": "rainBed",
              "val": 5.0
            },
            {
              "at": 2.4,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Nobody can see inside the back of a black van. Remember that."
            },
            {
              "from": 2.3,
              "to": 5.0,
              "speaker": "you",
              "text": "Please— just pull over and let me out…"
            }
          ]
        },
{
          "status": "CAGED FAR FROM HOME",
          "duration": 4.6,
          "img": endVanDriveUrl,
          "objPos": "50% 24%",
          "motion": "roadBump",
          "fadeOutFrom": 0.72,
          "bpm": [160, 136],
          "breath": "slow",
          "strobe": "dim",
          "fx": "highway",
          "stamp": {
            "text": "CARGO",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 4.2
            },
            {
              "at": 0.4,
              "sfx": "engineDrive",
              "val": 4.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.5,
              "speaker": "her",
              "text": "We'll reach my place long before you're missed. Sleep if you can."
            }
          ]
        }
    ],
  },
  {
    code: "53",
    id: "last_lunge_takedown",
    tier: 4,
    strictnessPct: 94,
    title: "The Last Lunge",
    headlineTop: "CAUGHT",
    headlineAccent: "MID-AIR.",
    kicker: "Tier IV \u00b7 Ruthless \u00b7 The Final Grab",
    categoryTag: "Kidnapped",
    mechanicTag: "Space \u00b7 One Last Lunge",
    teaser: "You see the open city door beyond the loading dock and bolt for it \u2014 but she catches you mid-stride by the jacket, hauls you back, and clamps her hand over your mouth as the van doors close.",
    unlockHint: "Reach Tier IV \u00b7 Ruthless \u00b7 The Final Grab by running past 308 in the chase, or watch this scene right now from the archive.",
    thumb: extraLungeDomUrl,
    cardImg: endGlove3pUrl,
    cardObjPos: "62% 20%",
    cardShiftRight: true,
    cardSubline: "Halfway through your last step, her hand closes on your collar and pulls you off your feet; the open door ahead vanishes behind the van doors.",
    verdict: (_s, str) => `caught you mid-stride one step from the open city door, dragged you back with her hand clamped over your mouth, and drove you off through ${str} desperate struggles`,
    previewStats: makePreviewStats(308, 35, 44, {"dodged": 13, "stumbles": 1}),
    acts: [
{
          "status": "THE OPEN DOOR",
          "duration": 3.0,
          "img": endDragCorridorUrl,
          "objPos": "48% 40%",
          "motion": "march",
          "bpm": [178, 186],
          "strobe": "red",
          "fx": "rain",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 0.8,
              "sfx": "rainBed",
              "val": 10.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "Go on. The door's right there. Run for it."
            }
          ],
          "breath": "panic"
        },
{
          "status": "MID-STRIDE GRAB",
          "duration": 5.6,
          "img": extraLungeDomUrl,
          "objPos": "50% 30%",
          "motion": "slamSettle",
          "bpm": [188, 196],
          "strobe": "amber",
          "fx": "rain",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — TEAR FREE FROM HER GRIP",
            "touchPrompt": "TAP FAST — TEAR FREE FROM HER GRIP",
            "cap": 36,
            "taunts": ["Cute. Try pulling again.", "Every tug just locks it tighter.", "Stop squirming. You're pathetic.", "Save your breath. Nobody hears you."]
          },
          "cues": [
            {
              "at": 0.6,
              "sfx": "grunt",
              "jolt": 1.0
            },
            {
              "at": 1.6,
              "sfx": "ropeSnap",
              "jolt": 1.0,
              "flash": true
            },
            {
              "at": 2.8,
              "sfx": "ropePull",
              "jolt": 1.0
            },
            {
              "at": 4.0,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "I'm through— I'm through—!"
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "her",
              "text": "No you're not. I caught your jacket."
            },
            {
              "from": 3.9,
              "to": 5.4,
              "speaker": "her",
              "text": "One step from the door. That's all you got."
            }
          ],
          "breath": "panic"
        },
{
          "status": "HAND OVER YOUR MOUTH",
          "duration": 5.6,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0, 2.0],
          "doubleVision": [0, 0.25],
          "tunnelRange": [0.1, 0.45],
          "muffleRange": [0.18, 0.5],
          "bpm": [190, 160],
          "breath": "muffled",
          "strobe": "amber",
          "fx": "rain",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — SHOUT FOR HELP",
            "touchPrompt": "TAP FAST — SHOUT FOR HELP",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 50]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.3,
              "flash": true
            },
            {
              "at": 1.6,
              "sfx": "whisperShh",
              "val": 1.0
            },
            {
              "at": 3.0,
              "sfx": "muffledGasp",
              "val": 0.8
            },
            {
              "at": 4.4,
              "sfx": "glovePress",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "MMPH—! H-HMM—!"
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "her",
              "text": "Shh. Nobody out there is listening in this rain."
            },
            {
              "from": 4.1,
              "to": 5.5,
              "speaker": "you",
              "text": "…mmh… nngh…"
            }
          ]
        },
{
          "status": "PULLED BACK INTO THE VAN",
          "duration": 5.2,
          "img": endVanDoorsUrl,
          "objPos": "52% 14%",
          "motion": "dizzySway",
          "muffleRange": [0.3, 0.55],
          "bpm": [172, 184],
          "breath": "muffled",
          "strobe": "red",
          "fx": "rain",
          "overlay": "vanDoorsClose",
          "closeWindow": [0.2, 0.78],
          "wideShot": true,
          "cues": [
            {
              "at": 1.2,
              "sfx": "vanDoorSlam",
              "jolt": 1.4,
              "flash": true
            },
            {
              "at": 2.2,
              "sfx": "engineDrive",
              "val": 5.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.3,
              "speaker": "you",
              "text": "Mmh—! Let— go of me!"
            },
            {
              "from": 2.4,
              "to": 4.9,
              "speaker": "her",
              "text": "Back inside. The city door was never yours to walk through."
            }
          ]
        },
{
          "status": "GONE",
          "duration": 5.0,
          "img": endVanDriveUrl,
          "objPos": "50% 24%",
          "motion": "roadBump",
          "fadeOutFrom": 0.72,
          "bpm": [150, 128],
          "breath": "slow",
          "strobe": "dim",
          "fx": "highway",
          "stamp": {
            "text": "TAKEN",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 6.0
            },
            {
              "at": 0.4,
              "sfx": "engineDrive",
              "val": 5.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.6,
              "speaker": "her",
              "text": "You almost made it. I'll remember that. Now sleep."
            }
          ]
        }
    ],
  },
  {
    code: "54",
    id: "billing_under_pressure",
    tier: 4,
    strictnessPct: 86,
    title: "Paying Under Pressure",
    headlineTop: "HELD DOWN,",
    headlineAccent: "PAYING UP.",
    kicker: "Tier IV \u00b7 Ruthless \u00b7 Forced Payment",
    categoryTag: "Extortion",
    mechanicTag: "Space \u00b7 Resist the Hold",
    teaser: "She pins you face-down across the hood of her car and holds her palm flat between your shoulder blades while making you repeat every cost of your capture out loud.",
    unlockHint: "Reach Tier IV \u00b7 Ruthless \u00b7 Forced Payment by running past 306 in the chase, or watch this scene right now from the archive.",
    thumb: extraLungeDomUrl,
    cardImg: endChairRoomUrl,
    cardObjPos: "58% 16%",
    cardShiftRight: true,
    cardSubline: "Your cheek is squashed against cold wet metal as you gasp out the itemized bill of her fuel, her boots, and her wasted night.",
    verdict: (_s, str) => `pinned you face-down across the hood and made you repeat every cost of the chase out loud before signing it away through ${str} attempts to push up`,
    previewStats: makePreviewStats(306, 34, 43, {"dodged": 12, "stumbles": 1}),
    acts: [
{
          "status": "FORCED ONTO THE HOOD",
          "duration": 3.2,
          "img": endTrunkPovUrl,
          "objPos": "50% 18%",
          "motion": "slamSettle",
          "bpm": [176, 184],
          "strobe": "amber",
          "wideShot": true,
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.3,
              "sfx": "trunkSlam",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "You owe me for tonight. Let's hear you say it out loud."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "PALM BETWEEN YOUR SHOULDERS",
          "duration": 5.8,
          "img": extraLungeDomUrl,
          "objPos": "50% 30%",
          "motion": "dizzySway",
          "bpm": [186, 194],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — PUSH UP OFF THE HOOD",
            "touchPrompt": "TAP FAST — PUSH UP OFF THE HOOD",
            "cap": 36,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.0,
              "sfx": "grunt"
            },
            {
              "at": 3.2,
              "sfx": "bootStomp",
              "jolt": 0.8
            },
            {
              "at": 4.4,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Repeat it after me: fuel for the car."
            },
            {
              "from": 2.1,
              "to": 3.7,
              "speaker": "you",
              "text": "Fuel… for the car…"
            },
            {
              "from": 3.8,
              "to": 5.5,
              "speaker": "her",
              "text": "The new rope. The scuffed boots. My wasted time. Louder."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THE TOTAL",
          "duration": 5.2,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [178, 188],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 34,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.2,
              "sfx": "chuckle"
            },
            {
              "at": 3.4,
              "sfx": "bootStomp",
              "jolt": 0.7
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "Say the total. Every digit. Or you don't get up."
            },
            {
              "from": 2.2,
              "to": 4.8,
              "speaker": "you",
              "text": "I… I'll pay it! I'll pay all of it — just let me up!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "MADE TO SIGN",
          "duration": 4.8,
          "img": extraChairBeltUrl,
          "objPos": "50% 50%",
          "motion": "panicGlance",
          "bpm": [170, 182],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 32,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "grunt"
            },
            {
              "at": 1.9,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Then sign with your bound hands. There. Now you're coming with me to clear the balance."
            },
            {
              "from": 2.3,
              "to": 4.5,
              "speaker": "you",
              "text": "Coming with you—? No, wait— you said you'd let me up!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THROWN INTO THE BACK",
          "duration": 5.0,
          "img": endVanDoorsUrl,
          "objPos": "52% 14%",
          "motion": "pushIn",
          "bpm": [176, 186],
          "strobe": "red",
          "fx": "rain",
          "stamp": {
            "text": "IN DEBT & TAKEN",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.3,
              "sfx": "rainBed",
              "val": 5.0
            },
            {
              "at": 1.2,
              "sfx": "grunt"
            },
            {
              "at": 2.3,
              "sfx": "vanDoorSlam",
              "jolt": 1.3,
              "flash": true
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "I meant I'd let you up off the hood. I never said you could walk away."
            },
            {
              "from": 2.2,
              "to": 4.6,
              "speaker": "you",
              "text": "That's not fair— you tricked me!"
            }
          ],
          "breath": "panic"
        }
    ],
  },
  {
    code: "55",
    id: "vault_triple_choke",
    tier: 5,
    strictnessPct: 96,
    title: "Choked Into Custody",
    headlineTop: "NO",
    headlineAccent: "MERCY LEFT.",
    kicker: "Tier V \u00b7 Merciless \u00b7 Triple Choke",
    categoryTag: "Full Abduction",
    mechanicTag: "Space \u00b7 Total Restraint",
    teaser: "Three times you try to call for help; three times her leather glove cuts you off. Then she wraps her arms around your neck and drags you into the vault while you fade.",
    unlockHint: "Reach Tier V \u00b7 Merciless \u00b7 Triple Choke by running past 336 in the chase, or watch this scene right now from the archive.",
    thumb: endGlove3pUrl,
    cardImg: endChairCloseUrl,
    cardObjPos: "62% 20%",
    cardShiftRight: true,
    cardSubline: "Bound, gagged with her glove, then choked into silence, you are dragged into the safehouse as the heavy door starts to close.",
    verdict: (_s, str) => `silenced you with her leather glove, then wrapped her arm around your throat and dragged you through the safehouse gate through ${str} weakening struggles`,
    previewStats: makePreviewStats(336, 37, 50, {"dodged": 15, "stumbles": 1}),
    acts: [
{
          "status": "THE VAULT DOOR",
          "duration": 3.0,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [180, 188],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.2,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.7,
              "speaker": "her",
              "text": "All the way to the safehouse. And you're barely awake for it."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SILENCED — MOUTH & NOSE",
          "duration": 6.0,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0, 2.5],
          "doubleVision": [0, 0.3],
          "tunnelRange": [0.1, 0.45],
          "muffleRange": [0.2, 0.55],
          "bpm": [190, 146],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — SCREAM FOR HELP!",
            "touchPrompt": "TAP FAST — SCREAM FOR HELP!",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 40]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 1.6,
              "sfx": "whisperShh"
            },
            {
              "at": 3.0,
              "sfx": "muffledGasp",
              "val": 0.8
            },
            {
              "at": 4.3,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "MMPH—! HMM! MMH—!"
            },
            {
              "from": 2.1,
              "to": 4.1,
              "speaker": "her",
              "text": "Shh. Not a single sound gets out of this corridor."
            },
            {
              "from": 4.2,
              "to": 5.8,
              "speaker": "you",
              "text": "…mmh… no…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "ARM AROUND YOUR NECK",
          "duration": 6.2,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "eyelids": "droop",
          "blurRange": [2.5, 7.5],
          "satRange": [1, 0.32],
          "doubleVision": [0.3, 0.85],
          "tunnelRange": [0.45, 0.86],
          "muffleRange": [0.5, 0.9],
          "bpm": [150, 68],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [40, 4]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1
            },
            {
              "at": 2.0,
              "sfx": "muffledGasp",
              "val": 0.5
            },
            {
              "at": 3.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Arm around your throat. Down to your knees. There."
            },
            {
              "from": 2.1,
              "to": 5.2,
              "speaker": "you",
              "text": "…hhk… I can't… stay… awake…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "DRAGGED OVER THE THRESHOLD",
          "duration": 5.6,
          "img": endChairRoomUrl,
          "objPos": "52% 0%",
          "motion": "pullOut",
          "eyelids": "wakeup",
          "blurRange": [6.0, 2.0],
          "muffleRange": [0.75, 0.4],
          "bpm": [128, 84],
          "breath": "slow",
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "heel",
              "val": 2.8,
              "pan": -0.2
            },
            {
              "at": 1.0,
              "sfx": "gateSlam",
              "jolt": 1.3
            },
            {
              "at": 1.8,
              "sfx": "lightsOut"
            },
            {
              "at": 3.0,
              "sfx": "chairScrape",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "…the vault… she dragged me all the way inside…"
            },
            {
              "from": 2.3,
              "to": 5.2,
              "speaker": "her",
              "text": "Welcome to your safehouse. This door only opens from the outside."
            }
          ]
        },
{
          "status": "BOLTED IN",
          "duration": 4.4,
          "img": endChairRoomUrl,
          "objPos": "52% 0%",
          "motion": "pushIn",
          "bpm": [156, 130],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "IN CUSTODY",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 0.9
            },
            {
              "at": 2.4,
              "sfx": "sternSting"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.9,
              "speaker": "her",
              "text": "You're tied, tired, and completely mine. Welcome home."
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "56",
    id: "vault_interrogation_belt",
    tier: 5,
    strictnessPct: 97,
    title: "Vault Interrogation",
    headlineTop: "STRAPPED &",
    headlineAccent: "TAUGHT.",
    kicker: "Tier V \u00b7 Merciless \u00b7 Belt Discipline",
    categoryTag: "Physical Punishment",
    mechanicTag: "Space \u00b7 Endure the Belt",
    teaser: "Bound in the steel interrogation chair, she circles you slowly with her leather belt folded in her gloved hand, making sure every crack across your shoulders is felt before she finally leaves you.",
    unlockHint: "Reach Tier V \u00b7 Merciless \u00b7 Belt Discipline by running past 340 in the chase, or watch this scene right now from the archive.",
    thumb: extraChairBeltUrl,
    cardImg: endChairRoomUrl,
    cardObjPos: "50% 0%",
    cardShiftRight: true,
    cardSubline: "The belt lands across your bound chest and arms again and again, while the swinging bulb throws her shadow across the concrete walls.",
    verdict: (_s, str) => `strapped you to her steel chair and brought her folded belt down across your bound chest through ${str} shameful counts until her glove put you under`,
    previewStats: makePreviewStats(340, 38, 51, {"dodged": 16, "stumbles": 0}),
    acts: [
{
          "status": "STRAPPED TO THE CHAIR",
          "duration": 3.6,
          "img": endChairRoomUrl,
          "objPos": "52% 0%",
          "motion": "slamSettle",
          "bpm": [174, 182],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "squirm",
            "taunts": ["Sit. Still.", "Rock that chair again and I'll tighten every knot.", "You're not tipping it. Give up."]
          },
          "cues": [
            {
              "at": 0.3,
              "sfx": "chairScrape",
              "jolt": 0.8
            },
            {
              "at": 1.4,
              "sfx": "ropeSnap",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "All those knots look good on you. Now let's make sure you remember them."
            }
          ],
          "breath": "panic"
        },
{
          "status": "THE BELT ACROSS YOUR CHEST",
          "duration": 6.4,
          "img": extraChairBeltUrl,
          "objPos": "50% 50%",
          "motion": "panicGlance",
          "bpm": [186, 194],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — PULL AGAINST THE BONDS",
            "touchPrompt": "TAP FAST — PULL AGAINST THE BONDS",
            "cap": 36,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "ropeSnap",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 4.4,
              "sfx": "bootStomp",
              "jolt": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "One. Two. Three. Count them for me."
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "you",
              "text": "Ow— stop— I'm counting, I'm counting—"
            },
            {
              "from": 3.9,
              "to": 5.8,
              "speaker": "her",
              "text": "Louder. I can't hear you."
            }
          ],
          "breath": "panic"
        },
{
          "status": "TEN MORE",
          "duration": 5.6,
          "img": endChairCloseUrl,
          "objPos": "54% 0%",
          "motion": "dizzySway",
          "bpm": [190, 196],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 32,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1
            },
            {
              "at": 2.0,
              "sfx": "ropeSnap",
              "jolt": 1.2,
              "flash": true
            },
            {
              "at": 3.4,
              "sfx": "ropeSnap",
              "jolt": 1.1
            },
            {
              "at": 4.6,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Please— I can't take any more!"
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "her",
              "text": "You can. You will. And when we're done, you'll thank me."
            },
            {
              "from": 4.1,
              "to": 5.4,
              "speaker": "you",
              "text": "…thank you… thank you…"
            }
          ],
          "breath": "panic"
        },
{
          "status": "SILENCED BY HER GLOVE",
          "duration": 6.0,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "fadeOutFrom": 0.68,
          "eyelids": "passout",
          "blurRange": [0.5, 8.5],
          "satRange": [0.95, 0.2],
          "doubleVision": [0.1, 0.8],
          "tunnelRange": [0.3, 0.92],
          "muffleRange": [0.3, 0.95],
          "bpm": [170, 46],
          "breath": "muffled",
          "strobe": "amber",
          "fx": "dark",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [80, 0],
            "untilFrac": 0.76
          },
          "cues": [
            {
              "at": 0.2,
              "sfx": "glovePress",
              "jolt": 1.3,
              "flash": true
            },
            {
              "at": 0.8,
              "sfx": "whisperShh"
            },
            {
              "at": 1.8,
              "sfx": "muffledGasp",
              "val": 0.7
            },
            {
              "at": 3.2,
              "sfx": "muffledGasp",
              "val": 0.4
            },
            {
              "at": 4.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "Mmph—! No— mmh—!"
            },
            {
              "from": 2.1,
              "to": 4.6,
              "speaker": "her",
              "text": "Shh. You've had enough lessons for one night. Sleep."
            }
          ]
        },
{
          "status": "LEFT IN THE DARK",
          "duration": 5.0,
          "img": endChairRoomUrl,
          "objPos": "52% 0%",
          "motion": "pullOut",
          "fadeOutFrom": 0.56,
          "eyelids": "wakeup",
          "blurRange": [7.0, 3.5],
          "muffleRange": [0.8, 0.5],
          "bpm": [98, 70],
          "breath": "none",
          "strobe": "dim",
          "fx": "swingBulb",
          "stamp": {
            "text": "LESSON LEARNED",
            "at": 2.2
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.8,
              "sfx": "lightsOut"
            },
            {
              "at": 1.6,
              "sfx": "heel",
              "val": 2.8
            },
            {
              "at": 2.6,
              "sfx": "gateSlam",
              "jolt": 1.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.4,
              "speaker": "you",
              "text": "…my arms… I'm still tied to the chair…"
            },
            {
              "from": 2.5,
              "to": 4.8,
              "speaker": "her",
              "text": "Still here. Still mine. Goodnight."
            }
          ]
        }
    ],
  },
  {
    code: "57",
    id: "collared_servant",
    tier: 5,
    strictnessPct: 98,
    title: "Collared & Kept",
    headlineTop: "COLLARED",
    headlineAccent: "FOR LIFE.",
    kicker: "Tier V \u00b7 Merciless \u00b7 Belt Leash",
    categoryTag: "Humiliation",
    mechanicTag: "Space \u00b7 Belt Collar",
    teaser: "A loop of her leather belt sits tight around your neck like a collar, the end of it wrapped around her gloved fist. Every tug pulls you back to your knees beside her boots.",
    unlockHint: "Reach Tier V \u00b7 Merciless \u00b7 Belt Leash by running past 344 in the chase, or watch this scene right now from the archive.",
    thumb: endPolishStudsUrl,
    cardImg: extraStrideDomUrl,
    cardObjPos: "50% 30%",
    cardShiftRight: true,
    cardSubline: "You're on your knees on the wet basement floor, polishing the gold studs of her jacket with the belt still tight around your neck.",
    verdict: (_s, str) => `locked her leather belt around your neck like a collar and kept you on your knees polishing every gold stud for good through ${str} futile struggles`,
    previewStats: makePreviewStats(344, 38, 52, {"dodged": 17, "stumbles": 0}),
    acts: [
{
          "status": "THE COLLAR GOES ON",
          "duration": 3.8,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [178, 186],
          "strobe": "amber",
          "wideShot": true,
          "cues": [
            {
              "at": 0.3,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 1.6,
              "sfx": "ropeSnap",
              "jolt": 0.9,
              "flash": true
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.4,
              "speaker": "her",
              "text": "This belt is going around your neck now. It only comes off when I say so."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "YANKED TO YOUR KNEES",
          "duration": 5.8,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "bpm": [186, 196],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — LOOSEN THE BELT COLLAR",
            "touchPrompt": "TAP FAST — LOOSEN THE BELT COLLAR",
            "cap": 36,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 1.0
            },
            {
              "at": 2.0,
              "sfx": "bootStomp",
              "jolt": 0.9
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 4.4,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "You're pulling it tight— I can't breathe!"
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "her",
              "text": "Knees. Right beside my boots. There you belong."
            },
            {
              "from": 3.9,
              "to": 5.6,
              "speaker": "her",
              "text": "Now stay there while I decide what else you can do for me."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "POLISHING UNDER THE COLLAR",
          "duration": 6.6,
          "img": endPolishStudsUrl,
          "objPos": "50% 20%",
          "motion": "panicGlance",
          "bpm": [188, 196],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "polish",
            "prompt": "MASH [SPACE] — POLISH HER JACKET STUDS",
            "touchPrompt": "TAP FAST — POLISH HER JACKET STUDS",
            "cap": 40,
            "taunts": ["Faster. Every single stud.", "Miss a spot and I start with the belt.", "Look how they gleam. Much better.", "Keep rubbing. You owe me."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "polishStud"
            },
            {
              "at": 2.0,
              "sfx": "polishStud"
            },
            {
              "at": 3.3,
              "sfx": "ropePull",
              "jolt": 0.8
            },
            {
              "at": 4.6,
              "sfx": "polishStud"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Every gold stud on my jacket. Start with the sleeve."
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "you",
              "text": "I'm polishing— I'm polishing, please don't pull the collar!"
            },
            {
              "from": 4.1,
              "to": 6.2,
              "speaker": "her",
              "text": "Slower. You're not done until I say you're done."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "A TUG OF REMINDER",
          "duration": 5.4,
          "img": endPolishCloseUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [186, 194],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "polish",
            "cap": 36,
            "taunts": ["Faster. Every single stud.", "Miss a spot and I start with the belt.", "Look how they gleam. Much better.", "Keep rubbing. You owe me."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 2.0,
              "sfx": "polishStud"
            },
            {
              "at": 3.4,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 4.6,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Pull. Feel that? That's your reminder to keep working."
            },
            {
              "from": 2.1,
              "to": 4.8,
              "speaker": "you",
              "text": "I'm still polishing! Look— they're gleaming already!"
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SERVANT'S OATH",
          "duration": 5.0,
          "img": extraStrideDomUrl,
          "objPos": "50% 30%",
          "motion": "pushIn",
          "bpm": [170, 158],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "KEPT",
            "at": 2.0
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "chuckle"
            },
            {
              "at": 2.2,
              "sfx": "sternSting"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "Say it. Tell me who you belong to."
            },
            {
              "from": 2.3,
              "to": 4.6,
              "speaker": "you",
              "text": "…I belong to you… I'll polish them every day…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "FOREVER ON YOUR KNEES",
          "duration": 5.4,
          "img": endPolishStudsUrl,
          "objPos": "50% 20%",
          "motion": "pullOut",
          "fadeOutFrom": 0.62,
          "bpm": [150, 128],
          "breath": "slow",
          "strobe": "dim",
          "stamp": {
            "text": "NO WAY OUT",
            "at": 2.4
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "polishStud"
            },
            {
              "at": 1.8,
              "sfx": "polishStud"
            },
            {
              "at": 3.0,
              "sfx": "lightsOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.4,
              "speaker": "her",
              "text": "That's what I thought. Keep going. The night is long."
            },
            {
              "from": 3.5,
              "to": 5.1,
              "speaker": "you",
              "text": "…nobody's ever going to find me here…"
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "58",
    id: "safehouse_blackout",
    tier: 5,
    strictnessPct: 99,
    title: "No Way Out",
    headlineTop: "OUT",
    headlineAccent: "FOR GOOD.",
    kicker: "Tier V \u00b7 Merciless \u00b7 Final Blackout",
    categoryTag: "Glove Blackout",
    mechanicTag: "Space \u00b7 Last Smother",
    teaser: "Tied tight in the safehouse, her boot on your chest and her leather glove over your face, she waits calmly for your breathing to stop before the chain goes on.",
    unlockHint: "Reach Tier V \u00b7 Merciless \u00b7 Final Blackout by running past 342 in the chase, or watch this scene right now from the archive.",
    thumb: endGlove3pUrl,
    cardImg: endChairCloseUrl,
    cardObjPos: "62% 20%",
    cardShiftRight: true,
    cardSubline: "Her face is calm as stone as she kneels over you, one hand sealed across your mouth and nose, her other hand resting lightly on your chest.",
    verdict: (_s, str) => `pinned you under her boot and sealed your mouth and nose with her leather glove until everything went dark, then chained you in the safehouse through ${str} last struggles`,
    previewStats: makePreviewStats(342, 38, 52, {"dodged": 16, "stumbles": 0}),
    acts: [
{
          "status": "BROUGHT INTO THE SAFEHOUSE",
          "duration": 3.6,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "march",
          "bpm": [178, 186],
          "strobe": "red",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt"
            },
            {
              "at": 1.4,
              "sfx": "heel",
              "val": 1.6
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "In here. The door doesn't open again until I'm satisfied."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "BOOT PIN & GLOVE",
          "duration": 6.4,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0, 2.5],
          "doubleVision": [0, 0.3],
          "tunnelRange": [0.12, 0.5],
          "muffleRange": [0.2, 0.55],
          "bpm": [190, 150],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — THROW HER OFF!",
            "touchPrompt": "TAP FAST — THROW HER OFF!",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 42]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.3,
              "flash": true
            },
            {
              "at": 1.6,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 3.0,
              "sfx": "whisperShh"
            },
            {
              "at": 4.3,
              "sfx": "muffledGasp",
              "val": 0.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "MMPH—! MMH—! Hh—"
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "her",
              "text": "I told you. Tied up and no way out."
            },
            {
              "from": 4.1,
              "to": 6.0,
              "speaker": "you",
              "text": "…mmh… I can't… breathe…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "BLACKOUT",
          "duration": 6.2,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "fadeOutFrom": 0.62,
          "eyelids": "passout",
          "blurRange": [2.5, 9.5],
          "satRange": [1, 0.25],
          "doubleVision": [0.3, 0.9],
          "tunnelRange": [0.5, 0.96],
          "muffleRange": [0.6, 1.0],
          "bpm": [146, 60],
          "breath": "none",
          "heartStopAt": 0.86,
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [42, 0],
            "untilFrac": 0.74
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "glovePress",
              "jolt": 1.1
            },
            {
              "at": 2.0,
              "sfx": "muffledGasp",
              "val": 0.4
            },
            {
              "at": 3.6,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.1,
              "speaker": "her",
              "text": "There. Eyes closed. Breathing slow."
            },
            {
              "from": 2.2,
              "to": 5.2,
              "speaker": "you",
              "text": "…can't… stay… awake…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "CHAINED WHILE YOU SLEEP",
          "duration": 5.4,
          "img": extraChairBeltUrl,
          "objPos": "50% 50%",
          "motion": "pullOut",
          "muffleRange": [0.85, 0.75],
          "bpm": [86, 48],
          "breath": "none",
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "ropePull",
              "jolt": 0.7
            },
            {
              "at": 1.6,
              "sfx": "ropeSnap",
              "jolt": 0.9
            },
            {
              "at": 2.8,
              "sfx": "ropeSnap",
              "jolt": 0.9
            },
            {
              "at": 3.8,
              "sfx": "chuckle"
            }
          ],
          "captions": [
            {
              "from": 0.4,
              "to": 2.4,
              "speaker": "her",
              "text": "Sleep. I'll be right here when you open your eyes."
            },
            {
              "from": 2.5,
              "to": 5.0,
              "speaker": "you",
              "text": "…mmh… my wrists… they're chained…"
            }
          ]
        },
{
          "status": "EYES OPEN — NO WAY OUT",
          "duration": 5.0,
          "img": endChairCloseUrl,
          "objPos": "54% 0%",
          "motion": "pullOut",
          "fadeOutFrom": 0.64,
          "eyelids": "wakeup",
          "blurRange": [7.5, 2.0],
          "muffleRange": [0.7, 0.25],
          "bpm": [140, 104],
          "breath": "slow",
          "strobe": "amber",
          "stamp": {
            "text": "WELCOME BACK",
            "at": 2.4
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.8,
              "sfx": "sternSting"
            },
            {
              "at": 2.0,
              "sfx": "lightsOut"
            },
            {
              "at": 3.0,
              "sfx": "gateSlam",
              "jolt": 1.2
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "Where… where am I? Why can't I move?!"
            }
          ],
          "fx": "dust"
        }
    ],
  },
  {
    code: "59",
    id: "kneel_forever",
    tier: 5,
    strictnessPct: 100,
    title: "Kneel Forever",
    headlineTop: "STAY ON",
    headlineAccent: "THE CONCRETE.",
    kicker: "Tier V \u00b7 Merciless \u00b7 Eternal Kneeling",
    categoryTag: "Humiliation",
    mechanicTag: "Space \u00b7 Broken & Bound",
    teaser: "On the cold concrete of the safehouse floor, she leaves you kneeling with your wrists tied behind you, her heel on your back every time you begin to sway.",
    unlockHint: "Reach Tier V \u00b7 Merciless \u00b7 Eternal Kneeling by running past 340 in the chase, or watch this scene right now from the archive.",
    thumb: endPolishStudsUrl,
    cardImg: endChairRoomUrl,
    cardObjPos: "52% 0%",
    cardShiftRight: true,
    cardSubline: "The ragged concrete cuts into your knees while her tall boots pace around you, a soft smile on her lips as she watches you fight to stay upright.",
    verdict: (_s, str) => `kept you kneeling on the raw concrete of the safehouse floor with your wrists bound behind you through ${str} desperate attempts to stay upright, all night long`,
    previewStats: makePreviewStats(340, 38, 52, {"dodged": 16, "stumbles": 0}),
    acts: [
{
          "status": "KNEELING ON STONE",
          "duration": 4.0,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "slamSettle",
          "bpm": [176, 184],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.4,
              "sfx": "bootStomp",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.6,
              "speaker": "her",
              "text": "On your knees. Not on the concrete — on the broken corner where it hurts."
            }
          ],
          "breath": "panic"
        },
{
          "status": "SWAYING ON RAW KNEES",
          "duration": 6.2,
          "img": extraBootsLowUrl,
          "objPos": "50% 46%",
          "motion": "dizzySway",
          "bpm": [184, 192],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — STAY UPRIGHT",
            "touchPrompt": "TAP FAST — STAY UPRIGHT",
            "cap": 36,
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 2.0,
              "sfx": "bootStomp",
              "jolt": 1.0
            },
            {
              "at": 3.2,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 4.4,
              "sfx": "grunt"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "My knees— I can't stay like this!"
            },
            {
              "from": 2.1,
              "to": 3.8,
              "speaker": "her",
              "text": "Then fall. I'll just put my heel on your back until you kneel up again."
            },
            {
              "from": 3.9,
              "to": 5.8,
              "speaker": "her",
              "text": "Every time you drop, it starts over."
            }
          ],
          "breath": "panic"
        },
{
          "status": "THE HEEL ON YOUR BACK",
          "duration": 5.6,
          "img": extraKneelFloorUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [190, 196],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 32,
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "bootStomp",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "ropeSnap",
              "jolt": 0.9
            },
            {
              "at": 3.4,
              "sfx": "bootStomp",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Up. You don't get to rest on my floor like that unless I put you there."
            },
            {
              "from": 2.1,
              "to": 5.2,
              "speaker": "you",
              "text": "I'm trying— my knees are bleeding— I can't stay on them!"
            }
          ],
          "breath": "panic"
        },
{
          "status": "HANDS BOUND BEHIND YOU",
          "duration": 5.2,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "pushIn",
          "bpm": [182, 190],
          "strobe": "amber",
          "fx": "swingBulb",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "cap": 30,
            "taunts": ["Lift your chin. Or I press harder.", "Look at me while you kneel.", "This is where you belong now.", "Keep whimpering. I like the sound."]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "ropePull",
              "jolt": 0.9
            },
            {
              "at": 1.9,
              "sfx": "ropeSnap",
              "jolt": 1.0,
              "flash": true
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Wrists behind you. Tighter than the last time. Kneel."
            },
            {
              "from": 2.1,
              "to": 4.8,
              "speaker": "you",
              "text": "Okay— okay! I'm on my knees, I'm staying down!"
            }
          ],
          "breath": "panic"
        },
{
          "status": "THE NIGHT PASSES ON YOUR KNEES",
          "duration": 5.4,
          "img": extraDarkCorridorUrl,
          "objPos": "50% 46%",
          "motion": "pullOut",
          "fadeOutFrom": 0.62,
          "bpm": [160, 132],
          "breath": "slow",
          "strobe": "dim",
          "fx": "dark",
          "stamp": {
            "text": "STILL KNEELING",
            "at": 2.4
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "heel",
              "val": 2.8
            },
            {
              "at": 1.8,
              "sfx": "lightsOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 3.2,
              "speaker": "her",
              "text": "Stay there until morning. And the morning after that."
            },
            {
              "from": 3.3,
              "to": 5.0,
              "speaker": "you",
              "text": "…I can't feel my legs… nobody's coming for me…"
            }
          ]
        }
    ],
  },
  {
    code: "60",
    id: "ultimate_vanishing",
    tier: 5,
    strictnessPct: 100,
    title: "Vanished Without a Trace",
    headlineTop: "VANISHED",
    headlineAccent: "FOREVER.",
    kicker: "Tier V \u00b7 Merciless \u00b7 The Ultimate Ending",
    categoryTag: "Full Abduction",
    mechanicTag: "Space \u00b7 Everything She Has",
    teaser: "The complete punishment. Her belt, her chokehold, her glove over your mouth and nose, the trunk, the long drive, and the vault door bolting shut behind you. This is where you belong now.",
    unlockHint: "Reach Tier V \u00b7 Merciless \u00b7 The Ultimate Ending by running past 356 in the chase, or watch this scene right now from the archive.",
    thumb: endGlove3pUrl,
    cardImg: endChairCloseUrl,
    cardObjPos: "54% 0%",
    cardShiftRight: true,
    cardSubline: "You will never see the sky again. You are hers completely, in her safehouse sixty feet below the ground, until the end of your days.",
    verdict: (_s, str) => `gave you her complete punishment — belt, glove, chokehold, trunk, highway and vault — and vanished you without a trace after ${str} last desperate struggles`,
    previewStats: makePreviewStats(356, 40, 54, {"dodged": 18, "stumbles": 0}),
    acts: [
{
          "status": "THE END OF THE RUN",
          "duration": 3.2,
          "img": sceneGrabUrl,
          "objPos": "50% 0%",
          "motion": "slamSettle",
          "bpm": [182, 190],
          "strobe": "red",
          "cues": [
            {
              "at": 0.15,
              "sfx": "grunt",
              "jolt": 0.8
            },
            {
              "at": 1.2,
              "sfx": "heel",
              "val": 1.8
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.9,
              "speaker": "her",
              "text": "You made it so far, too. That's what makes this so satisfying."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "THE BELT PULLS TIGHT",
          "duration": 5.6,
          "img": extraRopeTightUrl,
          "objPos": "50% 50%",
          "motion": "dizzySway",
          "bpm": [190, 196],
          "strobe": "amber",
          "wideShot": true,
          "struggle": {
            "kind": "rope",
            "prompt": "MASH [SPACE] — FIGHT THE BELT",
            "touchPrompt": "TAP FAST — FIGHT THE BELT",
            "cap": 34,
            "taunts": ["One more word and I use this belt.", "I warned you to hold still.", "That was a love tap. Want another?", "Next one lands until you say thank you."]
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 2.0,
              "sfx": "ropePull",
              "jolt": 1.0
            },
            {
              "at": 3.2,
              "sfx": "ropeSnap",
              "jolt": 1.1,
              "flash": true
            },
            {
              "at": 4.4,
              "sfx": "bootStomp",
              "jolt": 0.9
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Belt around your wrists first. Then behind your back."
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "you",
              "text": "You can't— you can't just keep doing this!"
            },
            {
              "from": 4.1,
              "to": 5.5,
              "speaker": "her",
              "text": "I can. Because I always win."
            }
          ],
          "breath": "panic",
          "fx": "dust"
        },
{
          "status": "SILENCED — MOUTH & NOSE",
          "duration": 6.2,
          "img": endGlove3pUrl,
          "objPos": "44% 34%",
          "motion": "dizzySway",
          "blurRange": [0, 2.5],
          "doubleVision": [0, 0.3],
          "tunnelRange": [0.12, 0.5],
          "muffleRange": [0.2, 0.55],
          "bpm": [192, 148],
          "breath": "muffled",
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "prompt": "MASH [SPACE] — PUSH HER GLOVE OFF!",
            "touchPrompt": "TAP FAST — PUSH HER GLOVE OFF!",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [100, 40]
          },
          "cues": [
            {
              "at": 0.7,
              "sfx": "glovePress",
              "jolt": 1.3,
              "flash": true
            },
            {
              "at": 1.5,
              "sfx": "whisperShh"
            },
            {
              "at": 2.9,
              "sfx": "muffledGasp",
              "val": 0.8
            },
            {
              "at": 4.2,
              "sfx": "glovePress",
              "jolt": 1.1
            },
            {
              "at": 5.0,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "you",
              "text": "MMPH—! MMH—! HNN—!"
            },
            {
              "from": 2.1,
              "to": 4.0,
              "speaker": "her",
              "text": "Shh. There's nobody left to hear you."
            },
            {
              "from": 4.1,
              "to": 5.8,
              "speaker": "you",
              "text": "…mmh… can't…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "ARM AROUND YOUR THROAT",
          "duration": 6.0,
          "img": endGlove3pTightUrl,
          "objPos": "46% 24%",
          "motion": "dizzySway",
          "fadeOutFrom": 0.6,
          "eyelids": "passout",
          "blurRange": [2.5, 10.0],
          "satRange": [1, 0.2],
          "doubleVision": [0.3, 0.9],
          "tunnelRange": [0.55, 0.96],
          "muffleRange": [0.6, 1.0],
          "bpm": [140, 52],
          "breath": "none",
          "heartStopAt": 0.88,
          "strobe": "red",
          "wideShot": true,
          "struggle": {
            "kind": "glove",
            "taunts": ["Shh. Don't waste what little air you have.", "Still fighting? I'll press harder.", "Nowhere for that breath to go.", "Every squirm just puts you under faster.", "Your hands are fading. Give up.", "That's it… stop struggling. Sleep."],
            "airRange": [40, 0],
            "untilFrac": 0.72
          },
          "cues": [
            {
              "at": 0.8,
              "sfx": "ropeSnap",
              "jolt": 1.1
            },
            {
              "at": 2.0,
              "sfx": "muffledGasp",
              "val": 0.35
            },
            {
              "at": 3.4,
              "sfx": "passOut"
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "One last squeeze. There you go — completely limp."
            },
            {
              "from": 2.1,
              "to": 5.2,
              "speaker": "you",
              "text": "…hhh… I can't… see anything…"
            }
          ],
          "fx": "dust"
        },
{
          "status": "STUFFED INTO THE TRUNK",
          "duration": 4.8,
          "img": endTrunkPovUrl,
          "objPos": "50% 18%",
          "motion": "slamSettle",
          "bpm": [118, 148],
          "breath": "none",
          "strobe": "red",
          "overlay": "trunkClose",
          "closeWindow": [0.2, 0.85],
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "grunt"
            },
            {
              "at": 1.6,
              "sfx": "trunkSlam",
              "jolt": 1.5,
              "flash": true
            },
            {
              "at": 2.8,
              "sfx": "engineDrive",
              "val": 6.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.0,
              "speaker": "her",
              "text": "Out cold on the concrete, then loaded into the trunk."
            },
            {
              "from": 2.1,
              "to": 4.6,
              "speaker": "her",
              "text": "You never even woke up for the drive."
            }
          ],
          "fx": "dust"
        },
{
          "status": "THE LONG DRIVE",
          "duration": 6.2,
          "img": endMirrorCloseUrl,
          "objPos": "42% 28%",
          "motion": "roadBump",
          "bpm": [128, 96],
          "breath": "slow",
          "strobe": "dim",
          "fx": "highway",
          "wideShot": true,
          "cues": [
            {
              "at": 0.2,
              "sfx": "rainBed",
              "val": 6.2
            },
            {
              "at": 0.5,
              "sfx": "engineDrive",
              "val": 6.0
            },
            {
              "at": 2.4,
              "sfx": "trunkSlam",
              "jolt": 0.5
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "…I wake up to rain on the roof… and the hum of the engine…"
            },
            {
              "from": 2.3,
              "to": 5.8,
              "speaker": "her",
              "text": "Don't bother kicking. I told you — it's a very long drive."
            }
          ]
        },
{
          "status": "DRAGGED INTO THE VAULT",
          "duration": 5.8,
          "img": endChairRoomUrl,
          "objPos": "52% 0%",
          "motion": "pullOut",
          "fadeOutFrom": 0.74,
          "eyelids": "wakeup",
          "blurRange": [6.0, 2.0],
          "bpm": [130, 88],
          "breath": "slow",
          "strobe": "amber",
          "fx": "swingBulb",
          "stamp": {
            "text": "SAFEHOUSE",
            "at": 2.6
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.4,
              "sfx": "grunt"
            },
            {
              "at": 1.0,
              "sfx": "chairScrape",
              "jolt": 0.8
            },
            {
              "at": 2.0,
              "sfx": "ropeSnap",
              "jolt": 1.0
            },
            {
              "at": 2.8,
              "sfx": "ropeSnap",
              "jolt": 1.0
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "you",
              "text": "…where… where is this place…?"
            },
            {
              "from": 2.3,
              "to": 5.4,
              "speaker": "her",
              "text": "Tied tight to steel, sixty feet underground. You're home now."
            }
          ]
        },
{
          "status": "NO WAY OUT",
          "duration": 6.0,
          "img": endChairCloseUrl,
          "objPos": "54% 0%",
          "motion": "pushIn",
          "fadeOutFrom": 0.55,
          "bpm": [140, 80],
          "breath": "slow",
          "strobe": "amber",
          "fx": "swingBulb",
          "stamp": {
            "text": "VANISHED",
            "at": 2.3
          },
          "wideShot": true,
          "cues": [
            {
              "at": 0.6,
              "sfx": "glovePress",
              "jolt": 1.0
            },
            {
              "at": 1.4,
              "sfx": "whisperShh"
            },
            {
              "at": 2.3,
              "sfx": "sternSting"
            },
            {
              "at": 3.6,
              "sfx": "lightsOut"
            },
            {
              "at": 4.4,
              "sfx": "gateSlam",
              "jolt": 1.4
            }
          ],
          "captions": [
            {
              "from": 0.3,
              "to": 2.2,
              "speaker": "her",
              "text": "No one is looking for you. And if they were, they'd never find this room."
            },
            {
              "from": 2.3,
              "to": 4.2,
              "speaker": "you",
              "text": "…please… don't leave me down here…"
            },
            {
              "from": 4.3,
              "to": 5.8,
              "speaker": "her",
              "text": "Goodnight. You belong to me now — forever."
            }
          ]
        },
{
          "status": "VANISHED WITHOUT A TRACE",
          "duration": 3.2,
          "img": glovePressUrl,
          "bpm": [0, 0],
          "breath": "none",
          "heartStopAt": 0,
          "strobe": "none",
          "fx": "dark",
          "stamp": {
            "text": "END OF THE LINE",
            "at": 0.6
          },
          "noBlinkIn": true,
          "cues": [
            {
              "at": 1.4,
              "sfx": "heel",
              "val": 4.0,
              "pan": 0.2
            },
            {
              "at": 2.2,
              "sfx": "heel",
              "val": 7.0,
              "pan": 0.4
            }
          ],
          "kind": "black"
        }
    ],
  },
];