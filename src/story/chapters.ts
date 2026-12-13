import cues from "../data/cues.json";
import { STORY_BY_KEY } from "../engine/stories";
import { compile } from "../engine/timeline";
import type { Timeline } from "../engine/timeline";
import type { Action, Emotion, GestureName, PropKind, RoleSlot, SceneId, Story } from "../engine/types";
import type { CowMode, Tone } from "./shot";

export const FPS = 30;
export const SEED = 7;
export const TAIL_SEC = 4; // end card after the last spoken word
export const LINES = cues.lines as { i: number; text: string; s: number; e: number }[];
export const NARRATION_SEC = cues.duration;
export const TOTAL_FRAMES = Math.ceil((NARRATION_SEC + TAIL_SEC) * FPS);

// ───────── tiny story DSL ─────────
type Who = "abba" | "amma" | "apa" | "boy" | "bepari" | "shopkeeper" | "officer";
const T = (i: number) => LINES[i].text;
const n = (i: number): Action => ({ t: "narrate", text: T(i) });
const s = (i: number, who: Who, to: Who | Who[] | undefined, emo?: Emotion, g?: GestureName): Action => ({ t: "say", who, to, text: T(i), emo, g });
const par = (...actions: Action[]): Action => ({ t: "par", actions });
const seq = (...actions: Action[]): Action => ({ t: "seq", actions });
const emo = (who: Who, e: Emotion): Action => ({ t: "emote", who, emo: e });
const walk = (who: Who, to: string | { near: string; gap?: number } | { x: number; y: number }): Action => ({ t: "walk", who, to: to as never });
const enter = (who: Who, from: string, to: string | { near: string; gap?: number }): Action => ({ t: "enter", who, from, to });
const look = (who: Who, at: string, dur = 60): Action => ({ t: "look", who, at, dur });
const R = (id: Who, spot: string, props: PropKind[] = [], hidden = false): RoleSlot => ({ id, pool: [id], spot, props, hidden });

export interface Chapter {
  key: string;
  scene: SceneId;
  tone: Tone;
  cow: CowMode;
  a: number; // first script line
  b: number; // last script line (inclusive)
  roles: RoleSlot[];
  beats: Action[];
  note: string; // storyboard text
  pan?: number; // slow camera push direction (-1 left … 1 right)
}

const C = (key: string, scene: SceneId, tone: Tone, cow: CowMode, a: number, b: number, note: string, roles: RoleSlot[], beats: Action[], pan = 1): Chapter => ({ key, scene, tone, cow, a, b, note, roles, beats, pan });

const EXIT_L = "exit-left";

export const CHAPTERS: Chapter[] = [];
const add = (c: Chapter) => CHAPTERS.push(c);

// ═══════════ PROLOGUE ═══════════
add(C("p1", "home", "night", "present", 0, 1, "রাত আড়াইটা — আব্বা ছোট ভাইকে জাগায়, তারপর গোয়ালঘরের কালো গাইয়ের দিকে তাকিয়ে থাকে।", [R("boy", "door-step"), R("abba", "yard-left")], [
  par(s(0, "abba", "boy", "worried", "explain"), emo("boy", "tired")),
  par(n(1), seq(walk("abba", "shed"), look("abba", "cow", 90))),
], 1));
add(C("p2", "home", "day", "absent", 2, 2, "পরদিন সকাল — আপার ফোন, আব্বা পাথরের মতো বসে।", [R("abba", "pidi", ["phone"]), R("boy", "mat"), R("amma", "door-step")], [par(n(2), emo("abba", "disbelief"))], -1));

// ═══════════ OUR HOME ═══════════
add(C("h1", "home", "day", "present", 3, 5, "অভাবের সংসার, গ্রামের শেষ মাথার টিনের ঘর, তিন কাঠা ভিটা।", [R("abba", "yard-center"), R("amma", "door-step"), R("boy", "pidi")], [
  par(n(3), emo("abba", "tired")),
  par(n(4), walk("abba", "yard-left")),
  par(n(5), walk("abba", "yard-right")),
], 1));
add(C("h2", "home", "day", "present", 6, 7, "কালো গাই — আব্বা তাকে 'মা' বলে ডাকে। দুধ দোয়ানো।", [R("abba", "shed"), R("amma", "yard-center", ["bowl"])], [
  par(n(6), emo("abba", "happy")),
  par(n(7), walk("amma", { near: "abba", gap: 210 })),
], -1));
add(C("f1", "factory", "night", "absent", 8, 8, "শহরের পোশাক কারখানায় আপা সেলাই মেশিনে।", [R("apa", "machine")], [par(n(8), emo("apa", "tired"))], 1));
add(C("a0", "bedsit", "night", "absent", 9, 9, "আপা ফোনে: 'তুমি আর জমিতে কাম কইরো না।'", [R("apa", "cot-sit", ["phone"])], [s(9, "apa", undefined, "happy", "explain")], -1));
add(C("a1", "home", "day", "present", 10, 11, "আব্বা হাসে: 'আগে নিজের শরীরের দিকে খেয়াল রাখ মা।'", [R("abba", "pidi", ["phone"]), R("amma", "door-step")], [par(n(10), emo("abba", "laugh")), s(11, "abba", undefined, "happy", "explain")], 1));
add(C("a2", "home", "day", "present", 12, 12, "আপার টাকায় ছোট ভাইয়ের স্কুলের বেতন, বই-খাতা, ঘরের চালডাল।", [R("boy", "pidi", ["book"]), R("amma", "door-step", ["bowl"]), R("abba", "yard-center")], [par(n(12), emo("boy", "happy"), emo("abba", "happy"))], -1));
add(C("a3", "bedsit", "night", "absent", 13, 14, "প্রতি সপ্তাহে রাতে আপার ফোন: 'তুই ভালো কইরা পড়।'", [R("apa", "cot-sit", ["phone"])], [par(n(13), emo("apa", "happy")), s(14, "apa", undefined, "worried", "explain")], 1));
add(C("a4", "home", "night", "present", 15, 17, "ফোন শেষে আব্বা অনেকক্ষণ স্ক্রিনের দিকে চেয়ে থাকে।", [R("abba", "pidi", ["phone"]), R("boy", "mat")], [par(n(15), emo("abba", "tired")), s(16, "boy", "abba", "neutral"), s(17, "abba", "boy", "sad")], -1));
add(C("a5", "home", "night", "present", 18, 18, "মোবাইলের স্ক্রিনে আপার পুরোনো ছবি — উঠানে হাসছে, পেছনে গোয়ালঘর আর গাই।", [R("abba", "pidi", ["phone"]), R("boy", "mat")], [par(n(18), emo("abba", "happy"))], 1));
add(C("a6", "home", "dusk", "present", 19, 19, "ঘটনার আগের দিন সন্ধ্যা।", [R("abba", "pidi", ["phone"]), R("boy", "mat")], [n(19)], -1));
add(C("a7", "bedsit", "night", "absent", 20, 20, "আপা: 'এই মাসে টাকা একটু কম পাঠামু — ওভারটাইম বন্ধ।'", [R("apa", "cot-sit", ["phone"])], [s(20, "apa", undefined, "worried", "open")], 1));
add(C("a8", "home", "dusk", "present", 21, 22, "আব্বা: 'টাকা পাঠানো লাগবো না মা।'", [R("abba", "pidi", ["phone"]), R("boy", "mat")], [s(21, "abba", undefined, "happy", "open"), n(22)], 1));
add(C("a9", "home", "dusk", "present", 23, 27, "আব্বা নতুন ছবি দেখে: 'মেয়েটা ঠিকমতো খায় না মনে হয়।'", [R("abba", "pidi"), R("boy", "mat", ["phone"])], [
  par(n(23), { t: "give", from: "boy", to: "abba", prop: "phone", by: "none" }),
  s(24, "abba", "boy", "worried"),
  s(25, "boy", "abba", "laugh"),
  par(n(26), emo("abba", "sad")),
  n(27),
], -1));

// ═══════════ THE CALL ═══════════
add(C("c1", "home", "night", "present", 28, 29, "রাত আড়াইটা — অচেনা নম্বরের ফোন।", [R("abba", "door-step", ["phone"]), R("boy", "yard-center")], [n(28), par(n(29), emo("abba", "worried"))], 1));
add(C("c2", "home", "night", "present", 30, 33, "অচেনা পুরুষের গলা: 'আপনার মেয়ের বড় বিপদ।'", [R("abba", "door-step", ["phone"]), R("boy", "yard-center")], [n(30), s(31, "abba", "boy", "worried"), par(n(32), emo("abba", "surprised")), s(33, "abba", undefined, "worried")], -1));
add(C("c3", "home", "night", "present", 34, 37, "ফোনে কান্নার শব্দ — আব্বার মুখ সাদা হয়ে যায়।", [R("abba", "door-step", ["phone"]), R("boy", "yard-center")], [n(34), n(35), par(n(36), emo("abba", "disbelief")), par(n(37), emo("abba", "sad"))], 1));
add(C("c4", "home", "night", "present", 38, 42, "'মা, তুই কই আছস?' — কান্না, হুমকি, লাইন কেটে যায়।", [R("abba", "door-step", ["phone"]), R("boy", "yard-center")], [s(38, "abba", undefined, "worried", "open"), n(39), n(40), par(n(41), emo("abba", "worried")), par(n(42), emo("abba", "sad"))], -1));
add(C("c5", "home", "night", "present", 43, 49, "আপার নম্বর — বন্ধ। আবার — বন্ধ।", [R("abba", "door-step", ["phone"]), R("boy", "yard-center")], [n(43), n(44), n(45), n(46), s(47, "abba", "boy", "worried"), s(48, "boy", "abba", "worried"), par(n(49), emo("abba", "sad"))], 1));
add(C("c6", "home", "night", "present", 50, 52, "উঠান-ঘর-গোয়ালঘর — আব্বার পায়চারি। আম্মা জেগে ওঠে।", [R("abba", "yard-center", ["phone"]), R("amma", "door-step", [], true), R("boy", "yard-right")], [
  par(n(50), seq(walk("abba", "yard-left"), walk("abba", "shed"))),
  par(n(51), enter("amma", "door", { near: "abba", gap: 260 })),
  s(52, "abba", "amma", "worried"),
], -1));
add(C("c7", "home", "night", "present", 53, 56, "আম্মা: 'গলা শুনছো, কিন্তু মেয়েটারে দেখছো?'", [R("abba", "yard-left", ["phone"]), R("amma", "yard-center")], [s(53, "amma", "abba", "worried", "explain"), s(54, "abba", "amma", "angry", "chest"), s(55, "amma", "abba", "sad"), par(n(56), emo("abba", "sad"))], 1));
add(C("c8", "home", "night", "present", 57, 61, "আবার ফোন — আটান্ন হাজার, সকাল দশটার আগে। ঘরে আছে মাত্র পনেরো হাজার।", [R("abba", "door-step", ["phone"]), R("boy", "yard-center")], [n(57), n(58), s(59, "abba", undefined, "worried"), n(60), par(n(61), emo("abba", "sad"))], -1));
add(C("c9", "home", "night", "present", 62, 65, "টিনের বাক্সের টাকা। 'গাইটারে বেইচা দিতে হইবো।'", [R("abba", "yard-left"), R("amma", "yard-center")], [par(n(62), emo("abba", "tired")), s(63, "abba", "amma", "sad", "open"), s(64, "amma", "abba", "worried", "open"), s(65, "abba", "amma", "restrained-anger", "chest")], 1));

// ═══════════ THE SALE ═══════════
add(C("s1", "home", "dawn", "present", 66, 71, "ফজরের আজান — গরুর বেপারি এসে ৪৩ হাজার বলে। আব্বা দরদাম করে না।", [R("abba", "yard-left"), R("bepari", "yard-center", [], true), R("amma", "door-step"), R("boy", "yard-right")], [
  par(n(66), enter("bepari", "left", { near: "abba", gap: 200 })),
  n(67), n(68), n(69),
  s(70, "bepari", "abba", "surprised", "open"),
  s(71, "abba", "bepari", "tired", "open"),
], 1));
add(C("s2", "home", "dawn", "sale", 72, 76, "গাই গোয়ালঘর ছেড়ে বেরোয়, বারবার পিছনে তাকায়। আব্বা মাথায় হাত বুলায়। গোয়ালঘর ফাঁকা।", [R("abba", "yard-left"), R("bepari", "yard-center"), R("amma", "door-step"), R("boy", "yard-right")], [
  par(n(72), walk("abba", "meet-A"), walk("bepari", "meet-B")),
  s(73, "abba", undefined, "sad", "open"),
  par(seq(n(74), n(75), par(n(76), walk("abba", "shed"))), walk("bepari", EXIT_L)),
], 1));

// ═══════════ MONEY ═══════════
add(C("m1", "bazaar", "day", "absent", 77, 77, "আব্বা টাকা নিয়ে বাজারে।", [R("abba", "cust-B", ["money"], true), R("shopkeeper", "veg-stall")], [par(n(77), enter("abba", "left", "cust-B"))], 1));
add(C("m2", "shop", "day", "absent", 78, 79, "মোবাইল ব্যাংকিংয়ের দোকান — আটান্ন হাজার পাঠানো হয়।", [R("shopkeeper", "counter"), R("abba", "front", ["money"])], [
  par(n(78), seq({ t: "give", from: "abba", to: "shopkeeper", prop: "money", by: "none" }, { t: "use", who: "shopkeeper", kind: "count" })),
  par(n(79), emo("abba", "worried")),
], -1));
add(C("r1", "home", "day", "absent", 80, 85, "স্বস্তির নিশ্বাস — মেসেজ: 'টাকা পাইছি। এখন অপেক্ষা করেন।'", [R("abba", "pidi", ["phone"]), R("boy", "mat"), R("amma", "door-step")], [par(n(80), emo("abba", "relieved")), n(81), n(82), s(83, "abba", "boy", "relieved"), s(84, "boy", "abba", "neutral"), s(85, "abba", ["boy", "amma"], "relieved", "chest")], 1));
add(C("w1", "home", "noon", "absent", 86, 89, "দুপুর — খবর নেই। আব্বা বারবার ফোনের দিকে তাকায়, জমিতে যায় না।", [R("abba", "pidi", ["phone"]), R("amma", "door-step")], [par(n(86), emo("abba", "worried")), par(n(87), emo("abba", "nervous")), s(88, "abba", "amma", "worried"), par(n(89), emo("abba", "tired"))], -1));

// ═══════════ THE REAL CALL ═══════════
type Side = "H" | "A";
const SPK: Record<number, [Who, Emotion, GestureName?]> = {
  92: ["abba", "worried", "open"], 93: ["apa", "surprised"], 95: ["abba", "worried"], 96: ["apa", "disbelief"], 97: ["abba", "nervous"], 98: ["apa", "worried", "explain"],
  99: ["abba", "sad"], 101: ["abba", "sad", "explain"], 102: ["abba", "sad"], 104: ["apa", "sad"], 105: ["abba", "sad"], 106: ["apa", "restrained-anger"],
};
const SILENT: Record<number, [Who, Emotion]> = {
  90: ["abba", "worried"], 91: ["abba", "surprised"], 94: ["abba", "nervous"], 100: ["apa", "disbelief"], 103: ["apa", "sad"], 107: ["abba", "sad"], 108: ["apa", "sad"], 109: ["abba", "sad"],
};
const dlg = (key: string, a: number, b: number, side: Side, note: string, pan = 1): Chapter => {
  const beats: Action[] = [];
  for (let i = a; i <= b; i++) {
    const sp = SPK[i];
    if (sp) beats.push(s(i, sp[0], undefined, sp[1], sp[2]));
    else {
      const si = SILENT[i];
      beats.push(par(n(i), emo(si[0], si[1])));
    }
  }
  const roles = side === "H" ? [R("abba", "pidi", ["phone"]), R("amma", "door-step"), R("boy", "mat")] : [R("apa", "cot-sit", ["phone"])];
  return C(key, side === "H" ? "home" : "bedsit", side === "H" ? "dusk" : "night", "absent", a, b, note, roles, beats, pan);
};
add(dlg("d1", 90, 92, "H", "বিকেলে আপার নম্বর থেকে ফোন। আব্বা: 'মা, তুই ভালো আছস?'", -1));
add(dlg("d2", 93, 93, "A", "আপা অবাক: 'হ আব্বা। কী হইছে?'"));
add(dlg("d3", 94, 95, "H", "আব্বা: 'তোর কিছু হয় নাই মা?'"));
add(dlg("d4", 96, 96, "A", "আপা: 'না তো। আমার কী হইবো?'", -1));
add(dlg("d5", 97, 97, "H", "'কাল রাতে তুই ফোন দিছিলি না?'"));
add(dlg("d6", 98, 98, "A", "'আমি তো সারারাত কারখানায় ওভারটাইম করছি।'", -1));
add(dlg("d7", 99, 99, "H", "'তাইলে রাতে যে তুই কান্দতেছিলি?'"));
add(dlg("d8", 100, 100, "A", "আপা কিছু বুঝতে পারে না।"));
add(dlg("d9", 101, 102, "H", "আব্বা সব বলে — টাকা, গাই, কণ্ঠস্বর।", -1));
add(dlg("d10", 103, 104, "A", "আপা অনেকক্ষণ চুপ: 'আমার গলার মতো শোনাইছিল?'"));
add(dlg("d11", 105, 105, "H", "'হ মা। একদম তোর মতো।'", -1));
add(dlg("d12", 106, 106, "A", "'আমার গলা দিয়া কেউ তোমারে টাকা চাইছে?'"));
add(dlg("d13", 107, 107, "H", "আব্বা উত্তর দেয় না।", -1));
add(dlg("d14", 108, 108, "A", "আপা কাঁদতে শুরু করে।"));
add(dlg("d15", 109, 109, "H", "এইবার আব্বা ফোনটা কাটে না।"));

// ═══════════ AFTER ═══════════
add(C("k1", "factory", "night", "absent", 110, 110, "কারখানায় লকার থেকে ফোন বের করে আপা — অনেকগুলো মিসড কল।", [R("apa", "locker", ["phone"])], [par(n(110), emo("apa", "worried"))], -1));
add(C("k2", "home", "dusk", "absent", 111, 112, "কয়েক ঘণ্টায় হারানো সবচেয়ে দরকারি জিনিস — আমাদের গাইটা।", [R("abba", "shed"), R("amma", "door-step")], [n(111), par(n(112), emo("abba", "sad"), look("abba", "cow", 90))], 1));
add(C("k3", "home", "dusk", "absent", 113, 119, "আপা বিকেলের বাসে বাড়ি ফেরে, ফাঁকা গোয়ালঘরের সামনে দাঁড়ায়।", [R("apa", "yard-left", ["bag"], true), R("amma", "door-step"), R("abba", "pidi")], [
  par(n(113), enter("apa", "left", "yard-left")),
  par(n(114), walk("apa", "shed")),
  par(n(115), look("apa", "cow", 60), walk("amma", { near: "apa", gap: 230 })),
  s(116, "apa", "amma", "worried", "open"),
  s(117, "amma", "apa", "sad"),
  s(118, "apa", "amma", "disbelief"),
  par(n(119), emo("amma", "sad")),
], -1));
add(C("k4", "home", "dusk", "absent", 120, 128, "আপা আব্বার পাশে বসে: 'ভিডিও কলে দেখতে চাইতা, তাইলে কি গাই বেচতে হইতো?'", [R("abba", "pidi"), R("apa", "yard-center"), R("amma", "door-step"), R("boy", "yard-right")], [
  par(n(120), emo("abba", "sad")),
  par(n(121), walk("apa", { near: "abba", gap: 170 })),
  s(122, "apa", "abba", "sad", "open"),
  s(123, "abba", "apa", "sad"),
  par(n(124), { t: "sit", who: "apa", spot: "mat" }),
  n(125),
  s(126, "apa", "abba", "sad", "explain"),
  par(n(127), emo("abba", "sad")),
  n(128),
], 1));
add(C("t1", "thana", "day", "absent", 129, 134, "থানা — নম্বর, হিসাব, কাগজ। হারানো টাকার খবর নেই। আরও অনেকে প্রতারিত।", [R("officer", "desk", ["notebook", "pen"]), R("apa", "front", [], true)], [
  par(n(129), enter("apa", "left", "front")),
  par(n(130), { t: "write", who: "officer", dur: 80 }),
  n(131), n(132), n(133), n(134),
], 1));
add(C("u1", "home", "day", "absent", 135, 137, "অনেক দিন কেটে গেল — আপা শহরে, আমি স্কুলে। বাড়ির কিছু আর আগের মতো নেই।", [R("apa", "yard-center", ["bag"]), R("boy", "door-step"), R("abba", "pidi")], [
  n(135),
  par(n(136), walk("apa", EXIT_L)),
  par(n(137), emo("abba", "sad")),
], -1));
add(C("u2", "home", "dusk", "absent", 138, 141, "গাইটা যেখানে বাঁধা থাকত, আব্বা ওখানে আর কিছু রাখে না। দড়িটা ভাঁজ করে টিনের বাক্সে।", [R("abba", "shed"), R("boy", "yard-left")], [
  par(n(138), look("abba", "cow", 120)),
  par(n(139), emo("abba", "sad")),
  s(140, "boy", "abba", "worried"),
  s(141, "abba", "boy", "sad"),
], 1));
add(C("v1", "home", "dusk", "absent", 142, 143, "আরেকদিন আপার ফোন — 'মা, তুই খাইছস?'", [R("abba", "pidi", ["phone"])], [n(142), s(143, "abba", undefined, "happy", "open")], -1));
add(C("v2", "bedsit", "night", "absent", 144, 144, "আপা: 'হ আব্বা।'", [R("apa", "cot-sit", ["phone"])], [s(144, "apa", undefined, "happy")], 1));
add(C("v3", "home", "dusk", "absent", 145, 145, "'এখন থেকে ফোন দিলে ভিডিও কল দিস।'", [R("abba", "pidi", ["phone"])], [s(145, "abba", undefined, "neutral", "explain")], -1));
add(C("v4", "bedsit", "night", "absent", 146, 147, "আপা হাসে: 'দিমু আব্বা।'", [R("apa", "cot-sit", ["phone"])], [par(n(146), emo("apa", "happy")), s(147, "apa", undefined, "happy")], 1));
add(C("e1", "home", "day", "absent", 148, 150, "আপা গরু কেনার টাকা পাঠায়। আব্বা কিনে না: 'এখন ওই গোয়ালঘরটা খালি থাকুক।'", [R("abba", "shed"), R("amma", "door-step")], [par(n(148), emo("abba", "neutral")), par(n(149), look("abba", "cow", 90)), s(150, "abba", "amma", "sad", "open")], 1));
add(C("e2", "bedroom", "night", "absent", 151, 154, "মাঝরাতে ফোন বাজলে আব্বা ঘুম থেকে উঠে বসে: 'কে? … তুই নাকি? … একটু মুখটা দেখাইস।'", [R("abba", "cot-edge", ["phone"])], [par(n(151), emo("abba", "surprised")), s(152, "abba", undefined, "worried", "open"), s(153, "abba", undefined, "worried"), s(154, "abba", undefined, "sad", "open")], -1));
add(C("e3", "home", "night", "absent", 155, 156, "আমি মাঝে মাঝে ভাবি — আব্বা কি মেয়ের গলা শুনছিল, নাকি বাবার সবচেয়ে বড় ভয়টা?", [R("abba", "pidi", ["phone"]), R("boy", "door-step")], [par(n(155), emo("abba", "sad")), n(156)], 1));
add(C("e4", "home", "night", "absent", 157, 158, "গাইটার দড়ি এখনো টিনের বাক্সে। টাকা আর ফেরেনি, গাইও ফিরবে না।", [R("abba", "shed")], [par(n(157), look("abba", "cow", 100)), par(n(158), emo("abba", "sad"))], -1));
add(C("e5", "home", "dusk", "absent", 159, 161, "ফোন রাখার আগে আব্বা বলে: 'মা, ভালো আছস তো?' আপার গলা আগের মতোই — আব্বা আর আগের মতো নেই।", [R("abba", "pidi", ["phone"]), R("amma", "door-step")], [s(159, "abba", undefined, "happy", "open"), par(n(160), emo("abba", "relieved")), par(n(161), emo("abba", "sad"))], 1));
add(C("z1", "home", "night", "absent", 162, 163, "আপনার পরিবারের কেউ কি একটা ফোনের অপেক্ষায়? সময় থাকতে একবার ফোন দিয়েন।", [R("abba", "pidi", ["phone"]), R("amma", "door-step"), R("boy", "mat")], [n(162), n(163)], -1));

// ═══════════ timing + compile ═══════════
export interface Placed extends Chapter {
  start: number; // frame
  end: number;
  idx: number;
}
export const PLACED: Placed[] = CHAPTERS.map((c, idx) => {
  const startSec = idx === 0 ? 0 : (LINES[c.a - 1].e + LINES[c.a].s) / 2;
  return { ...c, idx, start: Math.round(startSec * FPS), end: 0 };
});
PLACED.forEach((c, i) => (c.end = i === PLACED.length - 1 ? TOTAL_FRAMES : PLACED[i + 1].start));

const cache = new Map<string, Timeline>();
export function timelineFor(c: Placed): Timeline {
  const hit = cache.get(c.key);
  if (hit) return hit;
  const story: Story = {
    key: "ag-" + c.key,
    title: c.key,
    en: c.note,
    scene: c.scene,
    logline: c.note,
    roles: c.roles,
    beats: c.beats,
  };
  STORY_BY_KEY[story.key] = story;
  const lines = LINES.slice(c.a, c.b + 1);
  const tl = compile(story.key, SEED, {
    audio: {
      durationFrames: c.end - c.start,
      cues: lines.map((l) => ({ start: Math.max(0, Math.round(l.s * FPS) - c.start), end: Math.round(l.e * FPS) - c.start })),
    },
  });
  cache.set(c.key, tl);
  return tl;
}
