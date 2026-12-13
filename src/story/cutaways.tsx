import React from "react";
import { interpolate } from "remotion";
import { INK } from "../engine/furniture";
import { FONT } from "../engine/fonts";
import { Cow } from "./Cow";

export type CutKind = "ring" | "unknown" | "scammer" | "girl" | "off" | "clock" | "money" | "tinbox" | "rope" | "sms" | "transfer" | "missed" | "photo" | "video";
export interface Cut {
  from: number; // seconds (absolute narration time)
  to: number;
  kind: CutKind;
  text?: string;
  sub?: string;
}

// timings follow the narration cues (see src/data/cues.json)
export const CUTAWAYS: Cut[] = [
  { from: 13.0, to: 18.2, kind: "ring", text: "আপা", sub: "ইনকামিং কল…" },
  { from: 114.4, to: 123.7, kind: "photo" },
  { from: 161.8, to: 166.4, kind: "unknown", text: "অচেনা নম্বর", sub: "রাত ২:৩০" },
  { from: 167.3, to: 173.4, kind: "scammer", text: "অচেনা পুরুষের গলা" },
  { from: 178.3, to: 185.6, kind: "scammer", text: "অচেনা পুরুষের গলা" },
  { from: 199.2, to: 207.4, kind: "girl", text: "…মেয়ের গলা?" },
  { from: 236.6, to: 241.4, kind: "off", text: "নম্বরটি বন্ধ আছে" },
  { from: 287.0, to: 292.0, kind: "clock", text: "সকাল ১০টার আগে" },
  { from: 295.2, to: 299.3, kind: "money", text: "৫৮,০০০ টাকা" },
  { from: 301.0, to: 309.8, kind: "tinbox", text: "১৫,০০০", sub: "বর্ষার আগে ঘরের চাল মেরামত" },
  { from: 384.2, to: 386.7, kind: "transfer", text: "৫৮,০০০" },
  { from: 397.0, to: 401.2, kind: "sms", text: "টাকা পাইছি। এখন অপেক্ষা করেন।", sub: "অচেনা নম্বর" },
  { from: 425.4, to: 429.7, kind: "ring", text: "আপা", sub: "ইনকামিং কল…" },
  { from: 508.0, to: 516.2, kind: "missed", text: "১৭টি মিসড কল", sub: "আব্বা" },
  { from: 635.8, to: 640.8, kind: "rope", text: "গাইটার পুরোনো দড়ি" },
  { from: 669.6, to: 674.3, kind: "sms", text: "আব্বা, একটা গরু কিনে নিও।", sub: "আপা" },
  { from: 695.3, to: 698.0, kind: "video", text: "আপা", sub: "ভিডিও কল" },
  { from: 713.2, to: 716.6, kind: "rope", text: "দড়িটা এখনো টিনের বাক্সে" },
];

const T: React.FC<React.SVGProps<SVGTextElement> & { children: React.ReactNode }> = ({ children, ...p }) => (
  <text fontFamily={FONT} textAnchor="middle" fontWeight={700} {...p}>
    {children}
  </text>
);

const wrap = (t: string, max: number) => {
  const out: string[] = [];
  let cur = "";
  for (const w of t.split(" ")) {
    if ([...(cur + " " + w)].length > max && cur) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  return out;
};

const Bg: React.FC<{ f: number; tint: string }> = ({ f, tint }) => (
  <g>
    <defs>
      <radialGradient id="cut-bg" cx="0.5" cy="0.45" r="0.8">
        <stop offset="0" stopColor={tint} />
        <stop offset="1" stopColor="#120d1c" />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#cut-bg)" />
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={(i * 313 + f * (0.3 + (i % 4) * 0.12)) % 2100 - 90} cy={140 + ((i * 197) % 800)} r={14 + (i % 5) * 9} fill="#fff3df" opacity={0.035 + (i % 3) * 0.015} />
    ))}
  </g>
);

const Phone: React.FC<{ f: number; children: React.ReactNode; screen?: string; tilt?: number }> = ({ f, children, screen = "#101828", tilt = -3 }) => (
  <g transform={`translate(960,${548 + Math.sin(f / 26) * 6}) rotate(${tilt + Math.sin(f / 38) * 0.8}) scale(1.28)`}>
    <rect x={-188} y={-352} width={376} height={704} rx={50} fill="#000" opacity={0.35} transform="translate(12,16)" />
    <rect x={-188} y={-352} width={376} height={704} rx={50} fill="#242030" stroke={INK} strokeWidth={7} />
    <clipPath id="scr">
      <rect x={-166} y={-326} width={332} height={652} rx={34} />
    </clipPath>
    <rect x={-166} y={-326} width={332} height={652} rx={34} fill={screen} />
    <g clipPath="url(#scr)">{children}</g>
    <rect x={-44} y={-326} width={88} height={22} rx={11} fill="#0a0810" />
  </g>
);

const Avatar: React.FC<{ y: number; ch: string; color: string; pulse?: number }> = ({ y, ch, color, pulse = 0 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const t = (pulse / 50 + i / 3) % 1;
      return <circle key={i} cx={0} cy={y} r={52 + t * 90} fill="none" stroke={color} strokeWidth={4} opacity={(1 - t) * 0.55} />;
    })}
    <circle cx={0} cy={y} r={56} fill={color} stroke="#fff3df" strokeWidth={4} />
    <T x={0} y={y + 20} fontSize={60} fill="#fff3df">
      {ch}
    </T>
  </g>
);

const CallButtons: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <circle cx={-80} cy={250} r={38} fill="#d9503f" />
    <rect x={-100} y={246} width={40} height={9} rx={4} fill="#fff" />
    <g transform={`translate(80,${250 + Math.sin(f / 4) * 5})`}>
      <circle r={38} fill="#3ba55d" />
      <path d="M -12,-14 q -2,24 24,24 l 6,-8 l -12,-10 l -6,6 q -8,-4 -10,-12 l 6,-6 l -10,-12 Z" fill="#fff" />
    </g>
  </g>
);

const Wave: React.FC<{ f: number; color: string; n?: number; amp?: number }> = ({ f, color, n = 22, amp = 70 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const h = 8 + Math.abs(Math.sin(f / 4 + i * 0.7) * Math.sin(f / 9 + i * 1.3)) * amp;
      return <rect key={i} x={-150 + i * (300 / n)} y={-h / 2} width={(300 / n) * 0.6} height={h} rx={4} fill={color} />;
    })}
  </g>
);

const Banknotes: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 14},${-i * 12})`}>
        <rect x={-120} y={-56} width={240} height={112} rx={8} fill={["#9ccf8a", "#8fc27c", "#a8d896"][i]} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={0} r={32} fill="none" stroke="#4f8a4a" strokeWidth={5} />
        <rect x={-100} y={-40} width={30} height={14} fill="#4f8a4a" opacity={0.6} />
        <rect x={70} y={26} width={30} height={14} fill="#4f8a4a" opacity={0.6} />
      </g>
    ))}
  </g>
);

const Face: React.FC<{ f: number; sad?: boolean }> = ({ f, sad }) => {
  const blink = f % 90 > 84 ? 0.15 : 1;
  return (
    <g>
      <path d="M -92,40 Q -100,-120 0,-130 Q 100,-120 92,40 Q 80,100 0,110 Q -80,100 -92,40 Z" fill="#1d1520" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={4} rx={74} ry={92} fill="#c9996d" stroke={INK} strokeWidth={5} />
      <path d="M -76,-30 Q -20,-110 0,-86 Q 20,-110 76,-30 Q 40,-70 0,-60 Q -40,-70 -76,-30 Z" fill="#1d1520" />
      <ellipse cx={-28} cy={-4} rx={11} ry={13 * blink} fill="#fff" stroke={INK} strokeWidth={3} />
      <ellipse cx={28} cy={-4} rx={11} ry={13 * blink} fill="#fff" stroke={INK} strokeWidth={3} />
      <circle cx={-26} cy={-3} r={5.5 * blink} fill={INK} />
      <circle cx={30} cy={-3} r={5.5 * blink} fill={INK} />
      <path d="M -40,-24 q 14,-10 26,-2 M 14,-26 q 14,-8 26,2" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d={sad ? "M -26,52 q 26,-18 52,0" : "M -28,44 q 28,30 56,0"} fill={sad ? "none" : "#fff"} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={-48} cy={30} r={13} fill="#e58a7a" opacity={0.45} />
      <circle cx={48} cy={30} r={13} fill="#e58a7a" opacity={0.45} />
    </g>
  );
};

const Scene: React.FC<{ cut: Cut; f: number }> = ({ cut, f }) => {
  switch (cut.kind) {
    case "ring":
    case "unknown":
      return (
        <>
          <Bg f={f} tint={cut.kind === "ring" ? "#3b2a4a" : "#3a2330"} />
          <Phone f={f} screen="#18213a">
            <T x={0} y={-230} fontSize={26} fill="#9fb0d8">{cut.sub}</T>
            <Avatar y={-110} ch={cut.kind === "ring" ? "আ" : "?"} color={cut.kind === "ring" ? "#2f7f7a" : "#6b6478"} pulse={f} />
            <T x={0} y={20} fontSize={46} fill="#fff3df">{cut.text}</T>
            <T x={0} y={64} fontSize={24} fill="#9fb0d8">{cut.kind === "ring" ? "মোবাইল" : "+৮৮০ ১৭•• ••• •••"}</T>
            <CallButtons f={f} />
          </Phone>
        </>
      );
    case "scammer":
    case "girl": {
      const col = cut.kind === "scammer" ? "#d9503f" : "#d9708a";
      return (
        <>
          <Bg f={f} tint={cut.kind === "scammer" ? "#3a1f2a" : "#40243a"} />
          <Phone f={f} screen="#161320">
            <T x={0} y={-262} fontSize={24} fill="#9a95aa">চলমান কল • {String(Math.floor(f / 30) + 8).padStart(2, "0")}s</T>
            {/* faceless silhouette */}
            <g transform="translate(0,-110)">
              <circle r={70} fill={cut.kind === "scammer" ? "#2a2633" : "#33283a"} stroke={col} strokeWidth={4} />
              <path d="M -72,6 Q -80,-84 0,-86 Q 80,-84 72,6 Q 40,-20 0,-20 Q -40,-20 -72,6 Z" fill="#0f0c16" />
              <ellipse cx={0} cy={10} rx={38} ry={44} fill="#0f0c16" opacity={0.85} />
              {cut.kind === "girl" && <path d={`M 62,60 q 8,22 0,34 q -8,-12 0,-34 Z`} fill="#9fd0ea" opacity={0.7 + Math.sin(f / 5) * 0.3} />}
            </g>
            <g transform="translate(0,70)"><Wave f={f} color={col} amp={cut.kind === "girl" ? 80 : 56} /></g>
            <T x={0} y={190} fontSize={28} fill="#fff3df">{cut.text}</T>
          </Phone>
        </>
      );
    }
    case "off":
      return (
        <>
          <Bg f={f} tint="#2a2a3c" />
          <Phone f={f} screen="#0e0e14">
            <T x={0} y={-80} fontSize={60} fill="#6a6a7c">⏻</T>
            <T x={0} y={0} fontSize={34} fill="#c9c9d8">{cut.text}</T>
            <T x={0} y={50} fontSize={26} fill="#7a7a8c">সুইচড অফ</T>
            <circle cx={0} cy={-100} r={64} fill="none" stroke="#d9503f" strokeWidth={6} opacity={0.5 + Math.sin(f / 5) * 0.3} />
            <line x1={-45} y1={-145} x2={45} y2={-55} stroke="#d9503f" strokeWidth={6} opacity={0.6} />
          </Phone>
        </>
      );
    case "clock": {
      const a = (f * 0.8) % 360;
      return (
        <>
          <Bg f={f} tint="#4a2d3a" />
          <g transform="translate(960,470)">
            <circle r={230} fill="#f6efe2" stroke={INK} strokeWidth={10} />
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1={0} y1={-200} x2={0} y2={-176} stroke={INK} strokeWidth={i % 3 ? 5 : 10} transform={`rotate(${i * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-120} stroke={INK} strokeWidth={14} strokeLinecap="round" transform="rotate(300)" />
            <line x1={0} y1={0} x2={0} y2={-180} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} />
            <circle r={14} fill="#d9503f" />
          </g>
          <T x={960} y={850} fontSize={74} fill="#fff3df">{cut.text}</T>
        </>
      );
    }
    case "money":
      return (
        <>
          <Bg f={f} tint="#2c3a2a" />
          <Banknotes x={960} y={470} s={1.9} rot={-4 + Math.sin(f / 20) * 1.5} />
          <T x={960} y={850} fontSize={96} fill="#fff3df">{cut.text}</T>
        </>
      );
    case "tinbox":
    case "rope": {
      const rope = cut.kind === "rope";
      return (
        <>
          <Bg f={f} tint="#3b2a2a" />
          <g transform="translate(960,640)">
            <rect x={-300} y={-150} width={600} height={260} rx={14} fill="#8d9aa6" stroke={INK} strokeWidth={9} />
            <rect x={-300} y={-150} width={600} height={46} fill="#a9b6c2" stroke={INK} strokeWidth={9} />
            <path d="M -300,-150 L -250,-300 L 250,-300 L 300,-150 Z" fill="#7d8a96" stroke={INK} strokeWidth={9} transform="translate(0,-6)" />
            <rect x={-30} y={-170} width={60} height={46} fill="#d6b14e" stroke={INK} strokeWidth={6} />
            {rope ? (
              <g transform={`translate(0,-190) rotate(${Math.sin(f / 30) * 1.5})`}>
                {[0, 1, 2, 3].map((i) => (
                  <ellipse key={i} cx={0} cy={-i * 10} rx={140 - i * 14} ry={46 - i * 5} fill="none" stroke="#b58a52" strokeWidth={14} />
                ))}
                <path d="M 120,-10 q 70,-60 150,-20" fill="none" stroke="#b58a52" strokeWidth={14} strokeLinecap="round" />
              </g>
            ) : (
              <Banknotes x={-20} y={-196} s={1.2} rot={-3} />
            )}
          </g>
          <T x={960} y={190} fontSize={cut.sub ? 110 : 70} fill="#fff3df">{cut.text}</T>
          {cut.sub && <T x={960} y={270} fontSize={44} fill="#e3a83b">{cut.sub}</T>}
        </>
      );
    }
    case "sms":
      return (
        <>
          <Bg f={f} tint="#243a44" />
          <Phone f={f} screen="#eef2f4">
            <rect x={-166} y={-326} width={332} height={80} fill="#2f7f7a" />
            <T x={0} y={-276} fontSize={30} fill="#fff3df">{cut.sub}</T>
            <g transform={`translate(0,${interpolate(f, [8, 22], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`} opacity={interpolate(f, [8, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
              <rect x={-146} y={-170} width={250} height={150} rx={24} fill="#fff" stroke="#c9d3d8" strokeWidth={3} />
              {wrap(cut.text ?? "", 13).map((ln, i) => (
                <text key={i} x={-130} y={-124 + i * 40} fontFamily={FONT} fontWeight={600} fontSize={30} fill="#2b1d33">{ln}</text>
              ))}
            </g>
          </Phone>
        </>
      );
    case "transfer":
      return (
        <>
          <Bg f={f} tint="#25402f" />
          <Phone f={f} screen="#f4f8f2">
            <circle cx={0} cy={-130} r={70} fill="#3ba55d" />
            <path d={`M -32,-130 l 22,24 l 44,-50`} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={140} strokeDashoffset={interpolate(f, [4, 20], [140, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
            <T x={0} y={0} fontSize={32} fill="#2b3a2f">টাকা পাঠানো সফল</T>
            <T x={0} y={90} fontSize={78} fill="#1f5a3a">৳ {cut.text}</T>
          </Phone>
        </>
      );
    case "missed":
      return (
        <>
          <Bg f={f} tint="#40262a" />
          <Phone f={f} screen="#15121c">
            <T x={0} y={-256} fontSize={44} fill="#ff8a7a">{cut.text}</T>
            {Array.from({ length: 6 }).map((_, i) => (
              <g key={i} transform={`translate(0,${-180 + i * 66})`} opacity={interpolate(f, [i * 7, i * 7 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                <rect x={-150} y={-26} width={300} height={54} rx={14} fill="#241f30" />
                <circle cx={-118} cy={0} r={16} fill="#d9503f" />
                <T x={-30} y={9} fontSize={26} fill="#fff3df">{cut.sub}</T>
                <T x={100} y={9} fontSize={22} fill="#9a95aa">{`${i % 2 ? "০৩:১০" : "০২:৫০"}`}</T>
              </g>
            ))}
          </Phone>
        </>
      );
    case "photo":
      return (
        <>
          <Bg f={f} tint="#4a3a2a" />
          <Phone f={f} screen="#bfe3f2" tilt={2}>
            <rect x={-166} y={-326} width={332} height={440} fill="#bfe3f2" />
            <rect x={-166} y={20} width={332} height={300} fill="#cfae80" />
            <g transform="translate(-170,-120)">
              <rect x={0} y={60} width={200} height={120} fill="#c9a57a" stroke={INK} strokeWidth={4} />
              <path d="M -20,70 L 100,10 L 220,70 Z" fill="#b3a9a0" stroke={INK} strokeWidth={4} />
              <rect x={150} y={100} width={34} height={80} fill="#241d2b" />
            </g>
            <g transform="translate(70,150) scale(0.62)"><Cow x={0} y={0} f={f} dir={-1} /></g>
            {/* Apa in the yard */}
            <g transform="translate(-60,210)">
              <path d="M -30,0 L 30,0 L 40,-110 L -40,-110 Z" fill="#2f7f7a" stroke={INK} strokeWidth={4} />
              <rect x={-26} y={-6} width={22} height={64} fill="#f2ece0" stroke={INK} strokeWidth={3} />
              <rect x={4} y={-6} width={22} height={64} fill="#f2ece0" stroke={INK} strokeWidth={3} />
              <path d="M -40,-100 Q -62,-60 -46,-30" fill="none" stroke="#c9996d" strokeWidth={14} strokeLinecap="round" />
              <path d="M 40,-100 Q 62,-130 52,-150" fill="none" stroke="#c9996d" strokeWidth={14} strokeLinecap="round" />
              <circle cx={0} cy={-150} r={40} fill="#c9996d" stroke={INK} strokeWidth={4} />
              <path d="M -40,-156 Q -30,-200 0,-196 Q 34,-200 40,-156 Q 10,-176 -40,-156 Z" fill="#1d1520" />
              <path d="M 36,-170 q 24,40 8,96" fill="none" stroke="#1d1520" strokeWidth={14} strokeLinecap="round" />
              <circle cx={-14} cy={-150} r={4} fill={INK} />
              <circle cx={14} cy={-150} r={4} fill={INK} />
              <path d="M -14,-132 q 14,14 28,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>
            <rect x={-166} y={110} width={332} height={216} fill="#000" opacity={0} />
          </Phone>
        </>
      );
    case "video":
      return (
        <>
          <Bg f={f} tint="#2f3f4a" />
          <Phone f={f} screen="#25303a">
            <T x={0} y={-270} fontSize={26} fill="#cfe3ea">{cut.sub} • {cut.text}</T>
            <g transform="translate(0,-40) scale(1.5)"><Face f={f} /></g>
            <circle cx={0} cy={250} r={34} fill="#d9503f" />
          </Phone>
        </>
      );
  }
};

export const CutawayView: React.FC<{ cut: Cut; f: number; dur: number }> = ({ cut, f, dur }) => {
  const a = interpolate(f, [0, 9, dur - 9, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const z = 1.05 - 0.05 * Math.min(1, f / 40) + (f / dur) * 0.025;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, background: "#120d1c", overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ transform: `scale(${z})`, transformOrigin: "50% 50%" }}>
        <Scene cut={cut} f={f} />
      </svg>
    </div>
  );
};
