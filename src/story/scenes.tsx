import React from "react";
import type { SceneDef, Spot, Layer } from "../engine/types";
import { courtyard } from "../engine/scenes/courtyard";
import { Bench, Cot, Counter, INK, Sign, Stool, TinRoof } from "../engine/furniture";
import { frand } from "../engine/math";
import { Cow } from "./Cow";
import { cowFor, SHOT } from "./shot";

const all = ["*"];
const stand = (id: string, x: number, y: number, face: 1 | -1, why: string, extra: Partial<Spot> = {}): Spot => ({ id, kind: "stand", x, y, face, why, roles: all, ...extra });
const sit = (id: string, x: number, y: number, seatH: number, face: 1 | -1, why: string): Spot => ({ id, kind: "sit", x, y, seatH, face, why, roles: all });

// ═════════════════════ HOME (our village house + cow shed) ═════════════════════
const Shed: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {/* ground inside the shed */}
    <rect x={1480} y={780} width={470} height={34} fill="#8a6a47" stroke={INK} strokeWidth={4} />
    {/* back wall of bamboo + mud */}
    <rect x={1490} y={470} width={450} height={320} fill="#b99a6a" stroke={INK} strokeWidth={5} />
    <g stroke={INK} strokeOpacity={0.3} strokeWidth={3}>
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={1510 + i * 28} y1={474} x2={1510 + i * 28} y2={786} />
      ))}
      {[540, 620, 700].map((y) => (
        <line key={y} x1={1490} x2={1940} y1={y} y2={y} />
      ))}
    </g>
    {/* hay stack at the back right */}
    <g>
      <path d="M 1790,790 Q 1800,690 1870,670 Q 1930,690 1940,790 Z" fill="#d8b95a" stroke={INK} strokeWidth={5} />
      <g stroke="#a98a34" strokeWidth={3} opacity={0.8}>
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M ${1810 + i * 10},${780 - (i % 4) * 12} l ${i % 2 ? 14 : -12},-${40 + (i % 3) * 14}`} fill="none" />
        ))}
      </g>
    </g>
    {/* manger (trough) */}
    <g>
      <path d="M 1500,748 L 1620,748 L 1606,790 L 1514,790 Z" fill="#9a6a43" stroke={INK} strokeWidth={5} />
      <path d="M 1506,748 Q 1560,728 1614,748" fill="#cdb26a" stroke={INK} strokeWidth={3.5} />
    </g>
    {/* tether post */}
    <rect x={1514} y={560} width={20} height={236} rx={6} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    {/* roof */}
    <TinRoof x={1470} y={400} w={470} h={110} slope={34} color="#b08a6e" />
    {/* front posts */}
    <rect x={1470} y={500} width={24} height={310} rx={6} fill="#b99a5a" stroke={INK} strokeWidth={5} />
    <rect x={1932} y={500} width={24} height={310} rx={6} fill="#b99a5a" stroke={INK} strokeWidth={5} />
    {/* hanging bell + cobweb-ish details */}
    <g transform={`translate(1700,520) rotate(${Math.sin(f / 40) * 2})`}>
      <line x1={0} y1={0} x2={0} y2={34} stroke={INK} strokeWidth={3} />
      <path d="M -14,34 Q 0,18 14,34 Z" fill="#d6a84a" stroke={INK} strokeWidth={3.5} />
    </g>
  </g>
);

const HomeBack: SceneDef["Back"] = ({ ctx }) => (
  <g>
    <courtyard.Back ctx={ctx} />
    <Shed f={ctx.f} />
  </g>
);

const homeLayers: SceneDef["layers"] = (ctx) => {
  const base = courtyard.layers(ctx).filter((l) => l.key !== "goat");
  const cow = cowFor(ctx.f);
  const out: Layer[] = [...base];
  if (cow) {
    out.push({
      key: "cow",
      y: cow.y + 1,
      node: (
        <g>
          {cow.tethered && <path d={`M 1524,640 Q 1580,720 ${cow.x - 120},${cow.y - 130}`} fill="none" stroke="#b58a52" strokeWidth={6} strokeLinecap="round" />}
          <Cow x={cow.x} y={cow.y} f={ctx.f} dir={cow.dir} walk={cow.walk} look={cow.look} head={cow.head} s={cow.y > 880 ? 1.06 : 1} />
          {!cow.tethered && cow.walk + cow.head > 0 && <path d={`M ${cow.x - 130 * cow.dir},${cow.y - 112} q ${-30 * cow.dir},60 ${-70 * cow.dir},${86}`} fill="none" stroke="#b58a52" strokeWidth={5} strokeLinecap="round" />}
        </g>
      ),
    });
  } else if (SHOT.cow === "absent" || SHOT.cow === "sale") {
    // the empty tether post: a rope end hangs there – the cow is gone
    out.push({
      key: "rope-end",
      y: 840,
      node: <path d={`M 1526,650 q 14,50 6,96 q -6,18 -2,30`} fill="none" stroke="#b58a52" strokeWidth={6} strokeLinecap="round" />,
    });
  }
  return out;
};

const TONES: Record<string, string> = { dawn: "#ffc7b8", dusk: "#ffb480", night: "#4b5a9e" };

const HomeOverlay: SceneDef["Overlay"] = ({ ctx }) => {
  const t = SHOT.tone;
  if (t === "day" || t === "noon") return t === "noon" ? <rect x={-400} y={-300} width={2720} height={1700} fill="#fff4c4" opacity={0.12} style={{ mixBlendMode: "screen" }} /> : null;
  const f = ctx.f;
  const flick = 1 + Math.sin(f / 5.3) * 0.04 + Math.sin(f / 2.1) * 0.02;
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1700} fill={TONES[t]} opacity={t === "night" ? 0.86 : 0.8} style={{ mixBlendMode: "multiply" }} />
      {t === "night" && (
        <g>
          <defs>
            <radialGradient id="moon-g">
              <stop offset="0" stopColor="#fff6d6" stopOpacity={0.65} />
              <stop offset="1" stopColor="#fff6d6" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="lamp-g">
              <stop offset="0" stopColor="#ffc46a" stopOpacity={0.62} />
              <stop offset="0.55" stopColor="#ffb04a" stopOpacity={0.2} />
              <stop offset="1" stopColor="#ffb04a" stopOpacity={0} />
            </radialGradient>
          </defs>
          {Array.from({ length: 34 }).map((_, i) => (
            <circle key={i} cx={-300 + frand("st", i) * 2500} cy={-200 + frand("sty", i) * 500} r={1.6 + frand("str", i) * 2.2} fill="#fff6d6" opacity={0.55 + 0.4 * Math.sin(f / 18 + i)} />
          ))}
          <circle cx={1330} cy={150} r={170} fill="url(#moon-g)" />
          <circle cx={1330} cy={150} r={52} fill="#fff6d6" stroke="#e9dcae" strokeWidth={3} />
          <circle cx={1314} cy={140} r={9} fill="#e9dcae" opacity={0.7} />
          <circle cx={1346} cy={168} r={6} fill="#e9dcae" opacity={0.7} />
          <ellipse cx={590} cy={720} rx={330 * flick} ry={300 * flick} fill="url(#lamp-g)" style={{ mixBlendMode: "screen" }} />
          <ellipse cx={1660} cy={700} rx={190} ry={170} fill="url(#lamp-g)" opacity={0.35} style={{ mixBlendMode: "screen" }} />
          {/* hurricane lantern by the door */}
          <g transform="translate(470,742)">
            <path d="M -14,0 L 14,0 L 12,-44 L -12,-44 Z" fill="#fff0b0" opacity={0.85} stroke={INK} strokeWidth={4} />
            <rect x={-16} y={-52} width={32} height={9} rx={3} fill="#4a4350" stroke={INK} strokeWidth={3} />
            <rect x={-16} y={0} width={32} height={9} rx={3} fill="#4a4350" stroke={INK} strokeWidth={3} />
          </g>
        </g>
      )}
      {t === "dusk" && <ellipse cx={400} cy={640} rx={900} ry={260} fill="#ff9a4a" opacity={0.16} style={{ mixBlendMode: "screen" }} />}
    </g>
  );
};

export const home: SceneDef = {
  ...courtyard,
  id: "home",
  name: "আমাদের বাড়ি",
  en: "Our house at the end of the village",
  blurb: "টিনের চালের ঘর, উঠান আর গোয়ালঘর",
  spots: [
    sit("pidi", 690, 895, 46, 1, "বারান্দার সামনে পিঁড়িতে বসে আছে"),
    sit("mat", 880, 940, 22, 1, "উঠানে মাদুরে বসেছে"),
    stand("door-step", 585, 818, 1, "ঘরের দরজায়"),
    stand("yard-left", 860, 960, 1, "উঠানের বাঁ-দিকে"),
    stand("yard-center", 1020, 935, -1, "উঠানের মাঝখানে"),
    stand("yard-right", 1340, 955, -1, "উঠানের ডানদিকে"),
    stand("shed", 1470, 905, 1, "গোয়ালঘরের সামনে গাইয়ের পাশে"),
    stand("meet-A", 1085, 908, 1, "গাইকে বিদায় দেওয়ার জায়গা"),
    stand("meet-B", 1460, 945, -1, "বেপারি গাইয়ের দড়ি ধরে"),
    stand("exit-left", -200, 960, -1, "উঠান ছেড়ে বেরিয়ে যাচ্ছে"),
  ],
  blocked: [
    { x: -120, y: 380, w: 880, h: 420 },
    { x: 1520, y: 640, w: 420, h: 190 },
    { x: 1250, y: 640, w: 60, h: 160 },
    { x: 1430, y: 790, w: 80, h: 58 },
  ],
  points: { door: { x: 590, y: 600 }, shed: { x: 1660, y: 740 }, cow: { x: 1660, y: 760 }, sky: { x: 1000, y: 200 }, hens: { x: 1100, y: 940 }, path: { x: 1960, y: 900 } },
  entrances: { right: { x: 2040, y: 960 }, left: { x: -140, y: 960 }, door: { x: 590, y: 812 } },
  Back: HomeBack,
  layers: homeLayers,
  Overlay: HomeOverlay,
  Front: courtyard.Front,
};

// ═════════════════════ generic rooms ═════════════════════
type Room = { wall: string; wall2: string; floor: string; floor2: string; ceil?: string; dark: number; warm: string };

const roomBase = (_id: string, r: Room, decor: (f: number) => React.ReactNode) => {
  const B: SceneDef["Back"] = ({ ctx }) => (
    <g>
      <rect x={-400} y={-300} width={2720} height={1100} fill={r.wall} />
      <rect x={-400} y={560} width={2720} height={240} fill={r.wall2} />
      <rect x={-400} y={556} width={2720} height={10} fill={INK} opacity={0.35} />
      <rect x={-400} y={800} width={2720} height={600} fill={r.floor} />
      <g stroke={INK} strokeOpacity={0.14} strokeWidth={3}>
        {[850, 915, 1000, 1110].map((y) => (
          <line key={y} x1={-400} x2={2320} y1={y} y2={y} />
        ))}
      </g>
      <line x1={-400} x2={2320} y1={800} y2={800} stroke={INK} strokeWidth={6} />
      {decor(ctx.f)}
    </g>
  );
  return B;
};

const Fan: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x},${y})`}>
    <line x1={0} y1={-60} x2={0} y2={0} stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${(f * 28) % 360})`}>
      {[0, 120, 240].map((a) => (
        <ellipse key={a} cx={0} cy={-62} rx={16} ry={64} transform={`rotate(${a})`} fill="#e8e2d2" stroke={INK} strokeWidth={4} opacity={0.9} />
      ))}
    </g>
    <circle r={14} fill="#8a8a92" stroke={INK} strokeWidth={4} />
  </g>
);

const Bulb: React.FC<{ x: number; y: number; f: number; r?: number }> = ({ x, y, f, r = 420 }) => {
  const fl = 1 + Math.sin(f / 7) * 0.02;
  return (
    <g>
      <defs>
        <radialGradient id={`bulb-${x}`}>
          <stop offset="0" stopColor="#ffd98a" stopOpacity={0.6} />
          <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y + 60} rx={r * fl} ry={r * 0.85 * fl} fill={`url(#bulb-${x})`} style={{ mixBlendMode: "screen" }} />
      <line x1={x} y1={-40} x2={x} y2={y - 22} stroke={INK} strokeWidth={4} />
      <circle cx={x} cy={y} r={20} fill="#fff1b8" stroke={INK} strokeWidth={4.5} />
    </g>
  );
};

const flag = (x: number, y: number) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={0} y={0} width={230} height={140} fill="#006a4e" stroke={INK} strokeWidth={5} />
    <circle cx={102} cy={70} r={44} fill="#f42a41" />
    <rect x={-8} y={-6} width={10} height={300} rx={4} fill="#8a5a38" stroke={INK} strokeWidth={4} />
  </g>
);

const stdBlocked = [{ x: 0, y: 0, w: 0, h: 0 }];

// ── bedsit: Apa's rented room in the city ──
const bedsitBack = roomBase("bedsit", { wall: "#cdbf9f", wall2: "#bfae8a", floor: "#8d7b66", floor2: "#7a6954", dark: 0.38, warm: "rgba(255,200,120,0.14)" }, (f) => (
  <g>
    <rect x={-400} y={40} width={2720} height={26} fill="#7a6a54" stroke={INK} strokeWidth={4} />
    <Bulb x={900} y={160} f={f} />
    {/* window with night */}
    <g>
      <rect x={1300} y={170} width={230} height={290} fill="#1d2748" stroke={INK} strokeWidth={8} />
      <path d="M 1415,170 V 460 M 1300,315 H 1530" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={1316 + i * 38} y={380 - (i % 3) * 30} width={22} height={80} fill="#2d3a63" />
      ))}
      <circle cx={1360} cy={236} r={14} fill="#fff6d6" />
    </g>
    {/* clothesline */}
    <path d="M 60,270 Q 380,330 700,270" fill="none" stroke={INK} strokeWidth={3} />
    <g stroke={INK} strokeWidth={3.5}>
      <path d="M 180,290 l -8,90 h 74 l -8,-90 Z" fill="#d9708a" />
      <path d="M 330,300 l -4,110 h 60 l -4,-110 Z" fill="#6aa5c8" />
      <path d="M 480,296 l -10,72 h 80 l -10,-72 Z" fill="#e3a83b" />
    </g>
    {/* calendar + mirror */}
    <rect x={1010} y={120} width={110} height={150} rx={5} fill="#f6efe2" stroke={INK} strokeWidth={4} />
    <rect x={1010} y={120} width={110} height={34} fill="#c9573b" stroke={INK} strokeWidth={4} />
    <rect x={1620} y={200} width={130} height={200} rx={64} fill="#bcd6dc" stroke={INK} strokeWidth={6} />
  </g>
));
const bedsitLayers: SceneDef["layers"] = () => [
  { key: "cot", y: 850, node: <Cot x={400} y={850} w={520} mattress="#e9d8c4" /> },
  { key: "trunk", y: 900, node: (
    <g transform="translate(1500,900)">
      <rect x={-110} y={-110} width={220} height={110} rx={8} fill="#6f8a9a" stroke={INK} strokeWidth={5} />
      <rect x={-110} y={-110} width={220} height={26} fill="#5d7684" stroke={INK} strokeWidth={5} />
      <rect x={-14} y={-96} width={28} height={30} fill="#d6b14e" stroke={INK} strokeWidth={3} />
    </g>
  ) },
  { key: "stove", y: 880, node: (
    <g transform="translate(1180,880)">
      <rect x={-80} y={-86} width={160} height={86} fill="#8a5a38" stroke={INK} strokeWidth={5} />
      <path d="M -50,-86 h 100 l -10,-30 h -80 Z" fill="#b9b2a8" stroke={INK} strokeWidth={4} />
      <circle cx={-30} cy={-62} r={10} fill="#e8e2d2" stroke={INK} strokeWidth={3} />
    </g>
  ) },
];
export const bedsit: SceneDef = {
  id: "bedsit", name: "আপার ভাড়া ঘর", en: "Apa's rented room", blurb: "শহরের ছোট ভাড়া ঘর", time: "রাত",
  floor: { y0: 800, y1: 1020, s0: 0.92, s1: 1.06 }, bounds: { x0: 0, x1: 1920 },
  spots: [sit("cot-sit", 440, 905, 74, 1, "খাটের কিনারায় বসে ফোনে কথা বলছে"), stand("room-mid", 860, 965, 1, "ঘরের মাঝখানে"), stand("room-right", 1260, 965, -1, "জানালার পাশে")],
  blocked: [{ x: 160, y: 760, w: 520, h: 110 }, { x: 1390, y: 790, w: 220, h: 110 }, { x: 1100, y: 794, w: 160, h: 90 }],
  points: { window: { x: 1415, y: 320 }, door: { x: 160, y: 500 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Back: bedsitBack, layers: bedsitLayers, grade: { warm: "rgba(255,200,120,0.14)", dark: 0.38 },
};

// ── bedroom: our village bedroom at night ──
const bedroomBack = roomBase("bedroom", { wall: "#cdb18a", wall2: "#b99a73", floor: "#8e7150", floor2: "#7a5f43", dark: 0.4, warm: "rgba(255,190,110,0.16)" }, (f) => (
  <g>
    <g stroke={INK} strokeOpacity={0.14} strokeWidth={3}>
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1={-300 + i * 100} x2={-300 + i * 100} y1={-300} y2={800} />
      ))}
    </g>
    <rect x={-400} y={40} width={2720} height={30} fill="#6b4a2e" stroke={INK} strokeWidth={5} />
    {/* shutter window with moonlight */}
    <g>
      <rect x={1280} y={150} width={240} height={300} fill="#202b52" stroke={INK} strokeWidth={8} />
      <circle cx={1400} cy={250} r={34} fill="#fff6d6" />
      <path d="M 1280,150 L 1230,170 L 1230,460 L 1280,450 Z" fill="#7a6a4a" stroke={INK} strokeWidth={5} />
    </g>
    {/* hurricane lamp glow */}
    <g>
      <defs>
        <radialGradient id="hl-g">
          <stop offset="0" stopColor="#ffc46a" stopOpacity={0.6} />
          <stop offset="1" stopColor="#ffc46a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={420} cy={400} rx={420 + Math.sin(f / 6) * 8} ry={360} fill="url(#hl-g)" style={{ mixBlendMode: "screen" }} />
      <rect x={400} y={300} width={12} height={20} fill={INK} />
      <path d="M 392,370 L 420,370 L 418,322 L 394,322 Z" fill="#fff0b0" stroke={INK} strokeWidth={4} />
    </g>
    <rect x={640} y={150} width={150} height={190} rx={6} fill="#f6efe2" stroke={INK} strokeWidth={5} />
  </g>
));
const bedroomLayers: SceneDef["layers"] = () => [
  { key: "cot", y: 860, node: <Cot x={900} y={860} w={560} mattress="#efe3d0" /> },
  { key: "net", y: 400, node: <path d="M 640,300 L 1160,300 L 1180,860 L 620,860 Z" fill="#fff" opacity={0.12} stroke="#fff" strokeOpacity={0.3} strokeWidth={3} /> },
  { key: "trunk", y: 905, node: (
    <g transform="translate(1560,905)">
      <rect x={-100} y={-100} width={200} height={100} rx={8} fill="#6f8a9a" stroke={INK} strokeWidth={5} />
      <rect x={-12} y={-84} width={24} height={26} fill="#d6b14e" stroke={INK} strokeWidth={3} />
    </g>
  ) },
];
export const bedroom: SceneDef = {
  id: "bedroom", name: "গ্রামের শোবার ঘর", en: "Village bedroom", blurb: "রাতের ঘর, হারিকেনের আলো", time: "মাঝরাত",
  floor: { y0: 800, y1: 1020, s0: 0.92, s1: 1.06 }, bounds: { x0: 0, x1: 1920 },
  spots: [sit("cot-edge", 760, 905, 72, -1, "খাটের কিনারায় উঠে বসেছে"), stand("bed-mid", 1120, 975, -1, "ঘরের মাঝখানে"), stand("bed-left", 420, 975, 1, "হারিকেনের পাশে")],
  blocked: [{ x: 620, y: 760, w: 560, h: 120 }, { x: 1460, y: 800, w: 200, h: 100 }],
  points: { window: { x: 1400, y: 300 }, lamp: { x: 405, y: 340 }, door: { x: 160, y: 500 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Back: bedroomBack, layers: bedroomLayers, grade: { warm: "rgba(255,190,110,0.16)", dark: 0.42 },
};

// ── factory: garment factory floor ──
const machineRow = (y: number, s: number, key: string) => (
  <g key={key} transform={`translate(0,${y}) scale(1,${s})`}>
    {Array.from({ length: 9 }).map((_, i) => (
      <g key={i} transform={`translate(${120 + i * 210},0)`}>
        <rect x={-70} y={-30} width={140} height={14} fill="#9a8a72" stroke={INK} strokeWidth={4} />
        <rect x={-56} y={-82} width={96} height={52} rx={8} fill="#5d7a8f" stroke={INK} strokeWidth={4} />
        <rect x={34} y={-100} width={14} height={72} fill="#7d96a8" stroke={INK} strokeWidth={4} />
        <rect x={-48} y={-36} width={84} height={8} fill={["#d9708a", "#e3a83b", "#6aa5c8", "#8fb361"][i % 4]} />
      </g>
    ))}
  </g>
);
const factoryBack = roomBase("factory", { wall: "#cfd8d2", wall2: "#bac6be", floor: "#9aa3a0", floor2: "#8a9390", dark: 0.34, warm: "rgba(220,255,240,0.1)" }, (f) => (
  <g>
    <rect x={-400} y={40} width={2720} height={26} fill="#7e8a86" stroke={INK} strokeWidth={4} />
    {[260, 760, 1260, 1760].map((x, i) => (
      <g key={x}>
        <rect x={x - 130} y={70} width={260} height={16} rx={6} fill={Math.sin(f / (11 + i)) > -0.97 ? "#f4fff0" : "#cfd8c4"} stroke={INK} strokeWidth={4} />
        <ellipse cx={x} cy={240} rx={300} ry={190} fill="#eaffe6" opacity={0.18} style={{ mixBlendMode: "screen" }} />
      </g>
    ))}
    {/* window row high up */}
    <rect x={-100} y={150} width={2100} height={130} fill="#27325a" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={i} x1={80 + i * 210} x2={80 + i * 210} y1={150} y2={280} stroke={INK} strokeWidth={5} />
    ))}
    {machineRow(690, 0.9, "r1")}
    {machineRow(760, 1, "r2")}
    {/* hanging garment rack */}
    <g>
      <rect x={1380} y={380} width={500} height={10} fill="#6a6a72" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${1410 + i * 52},392 l -16,10 l 6,70 h 52 l 6,-70 l -16,-10 Z`} fill={["#d9503f", "#3b6ea5", "#e3a83b", "#8fb361", "#d9708a"][i % 5]} stroke={INK} strokeWidth={3.5} />
      ))}
    </g>
    {/* clock + notice */}
    <circle cx={1010} cy={340} r={54} fill="#f6efe2" stroke={INK} strokeWidth={6} />
    <line x1={1010} y1={340} x2={1010} y2={300} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <line x1={1010} y1={340} x2={1034} y2={352} stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
));
const factoryLayers: SceneDef["layers"] = () => [
  { key: "table", y: 905, node: (
    <g transform="translate(900,905)">
      <rect x={-170} y={-96} width={340} height={20} rx={5} fill="#b88459" stroke={INK} strokeWidth={5} />
      <rect x={-150} y={-76} width={12} height={76} fill="#8a5a38" stroke={INK} strokeWidth={4} />
      <rect x={138} y={-76} width={12} height={76} fill="#8a5a38" stroke={INK} strokeWidth={4} />
      <rect x={-60} y={-168} width={140} height={74} rx={10} fill="#5d7a8f" stroke={INK} strokeWidth={5} />
      <rect x={60} y={-190} width={18} height={100} fill="#7d96a8" stroke={INK} strokeWidth={4} />
      <rect x={-100} y={-116} width={92} height={22} fill="#d9708a" stroke={INK} strokeWidth={3} />
    </g>
  ) },
  { key: "lockers", y: 840, node: (
    <g transform="translate(1560,840)">
      {Array.from({ length: 4 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 84},0)`}>
          <rect x={0} y={-330} width={80} height={330} fill="#6f8aa6" stroke={INK} strokeWidth={5} />
          <rect x={10} y={-310} width={60} height={10} fill="#4a6078" />
          <rect x={10} y={-290} width={60} height={10} fill="#4a6078" />
          <circle cx={62} cy={-160} r={5} fill="#e8e2d2" stroke={INK} strokeWidth={2} />
        </g>
      ))}
    </g>
  ) },
  { key: "stool", y: 905, node: <Stool x={740} y={905} h={58} color="#8a5a38" /> },
];
export const factory: SceneDef = {
  id: "factory", name: "পোশাক কারখানা", en: "Garment factory", blurb: "সারি সারি সেলাই মেশিন", time: "রাত",
  floor: { y0: 800, y1: 1020, s0: 0.92, s1: 1.06 }, bounds: { x0: 0, x1: 1920 },
  spots: [sit("machine", 745, 905, 58, 1, "সেলাই মেশিনে কাজ করছে"), stand("locker", 1500, 940, -1, "লকারের সামনে", { }), stand("floor-mid", 1100, 975, 1, "কারখানার মেঝেতে")],
  blocked: [{ x: 730, y: 740, w: 340, h: 170 }, { x: 1560, y: 510, w: 336, h: 330 }],
  points: { locker: { x: 1700, y: 700 }, clock: { x: 1010, y: 340 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Back: factoryBack, layers: factoryLayers, grade: { warm: "rgba(220,255,240,0.1)", dark: 0.34 },
};

// ── thana: police station ──
const thanaBack = roomBase("thana", { wall: "#d6d0b4", wall2: "#c3bd9f", floor: "#8d8670", floor2: "#7a7460", dark: 0.34, warm: "rgba(255,230,170,0.12)" }, (f) => (
  <g>
    <rect x={-400} y={40} width={2720} height={26} fill="#8a8470" stroke={INK} strokeWidth={4} />
    {flag(280, 120)}
    <Sign x={960} y={170} w={300} h={90} text="থানা" bg="#2f4a7a" fg="#fff3df" size={58} />
    <rect x={1400} y={150} width={330} height={250} fill="#a98259" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={1424 + (i % 3) * 100} y={174 + Math.floor(i / 3) * 110} width={84} height={90} fill="#f6efe2" stroke={INK} strokeWidth={3.5} transform={`rotate(${(i % 2 ? 1 : -1) * 2},${1466 + (i % 3) * 100},${220 + Math.floor(i / 3) * 110})`} />
    ))}
    <Fan x={960} y={50} f={f} />
    <rect x={720} y={290} width={160} height={200} rx={6} fill="#bcd6dc" stroke={INK} strokeWidth={6} opacity={0.9} />
  </g>
));
const thanaLayers: SceneDef["layers"] = () => [
  { key: "desk", y: 905, node: (
    <g>
      <Counter x={1130} y={905} w={520} h={130} color="#6f4a2e" top="#8a5a38" />
      <g transform="translate(1000,764)">
        <rect x={0} y={0} width={110} height={10} fill="#f6efe2" stroke={INK} strokeWidth={3} transform="rotate(-4)" />
        <rect x={20} y={-8} width={110} height={10} fill="#e9e1d3" stroke={INK} strokeWidth={3} transform="rotate(3)" />
      </g>
      <g transform={`translate(1290,760)`}>
        <rect x={-18} y={-12} width={36} height={14} rx={4} fill="#3a3a3f" stroke={INK} strokeWidth={3} />
        <rect x={-6} y={-40} width={12} height={28} fill="#d9a53b" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  ) },
  { key: "bench", y: 900, node: <Bench x={330} y={900} w={360} /> },
  { key: "cab", y: 840, node: (
    <g transform="translate(1720,840)">
      <rect x={-70} y={-300} width={140} height={300} fill="#6f8aa6" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <rect key={i} x={-56} y={-280 + i * 90} width={112} height={74} fill="#5d7690" stroke={INK} strokeWidth={3.5} />)}
    </g>
  ) },
];
export const thana: SceneDef = {
  id: "thana", name: "থানা", en: "Police station", blurb: "পুলিশ স্টেশনের ডেস্ক", time: "সকাল",
  floor: { y0: 800, y1: 1020, s0: 0.92, s1: 1.06 }, bounds: { x0: 0, x1: 1920 },
  spots: [stand("desk", 1130, 826, -1, "ডেস্কের পেছনে বসে কাগজ দেখছে", { counter: true }), stand("front", 760, 965, 1, "ডেস্কের সামনে দাঁড়িয়ে"), stand("door-in", 400, 990, 1, "থানার দরজায়")],
  blocked: [{ x: 860, y: 770, w: 540, h: 140 }, { x: 160, y: 820, w: 380, h: 90 }],
  points: { desk: { x: 1130, y: 760 }, flag: { x: 395, y: 200 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Back: thanaBack, layers: thanaLayers, grade: { warm: "rgba(255,230,170,0.12)", dark: 0.34 },
};

// ── shop: mobile banking booth in the bazaar ──
const shopBack = roomBase("shop", { wall: "#e6b9c6", wall2: "#d9a3b3", floor: "#9a8a7a", floor2: "#7a6a5a", dark: 0.3, warm: "rgba(255,210,220,0.12)" }, (f) => (
  <g>
    <rect x={-400} y={40} width={2720} height={26} fill="#a46a80" stroke={INK} strokeWidth={4} />
    <Sign x={960} y={170} w={720} h={110} text="মোবাইল ব্যাংকিং • ক্যাশ ইন / আউট" bg="#c2185b" fg="#fff3df" size={40} />
    {/* shelves with recharge cards */}
    <rect x={160} y={260} width={520} height={330} fill="#c9a064" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((r) => (
      <g key={r}>
        <rect x={160} y={330 + r * 100} width={520} height={10} fill="#8a5a38" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={180 + i * 62} y={280 + r * 100 + (i % 2) * 6} width={46} height={46} fill={["#d9503f", "#3b6ea5", "#e3a83b", "#2f7f7a"][(i + r) % 4]} stroke={INK} strokeWidth={3} />
        ))}
      </g>
    ))}
    {/* posters */}
    <rect x={1400} y={250} width={150} height={210} fill="#fff3df" stroke={INK} strokeWidth={5} />
    <rect x={1440} y={300} width={70} height={110} rx={10} fill="#2b3a5c" stroke={INK} strokeWidth={4} />
    <rect x={1600} y={250} width={150} height={210} fill="#ffe08a" stroke={INK} strokeWidth={5} />
    <circle cx={1675} cy={350} r={42} fill="#d9503f" stroke={INK} strokeWidth={4} />
    <Fan x={1000} y={50} f={f} />
  </g>
));
const shopLayers: SceneDef["layers"] = () => [
  { key: "counter", y: 905, node: (
    <g>
      <Counter x={1080} y={905} w={620} h={140} color="#c2185b" top="#e5a3b8" />
      <rect x={800} y={742} width={560} height={84} fill="#cfe9f0" opacity={0.45} stroke={INK} strokeWidth={4} transform="translate(0,0)" />
      <g transform="translate(900,764)">
        <rect x={-30} y={-40} width={60} height={42} rx={6} fill="#2b3a5c" stroke={INK} strokeWidth={4} />
        <rect x={-22} y={-32} width={44} height={22} fill="#9fe0c8" />
      </g>
    </g>
  ) },
];
export const shop: SceneDef = {
  id: "shop", name: "মোবাইল ব্যাংকিংয়ের দোকান", en: "Mobile banking booth", blurb: "বাজারের ছোট দোকান", time: "সকাল",
  floor: { y0: 800, y1: 1020, s0: 0.92, s1: 1.06 }, bounds: { x0: 0, x1: 1920 },
  spots: [stand("counter", 1080, 826, -1, "কাউন্টারের পেছনে", { counter: true }), stand("front", 700, 965, 1, "কাউন্টারের সামনে", {}), stand("door", 1500, 965, -1, "দোকানের দরজায়")],
  blocked: [{ x: 760, y: 770, w: 640, h: 140 }],
  points: { counter: { x: 1080, y: 760 }, sign: { x: 960, y: 170 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Back: shopBack, layers: shopLayers, grade: { warm: "rgba(255,210,220,0.12)", dark: 0.3 },
};
void stdBlocked;
