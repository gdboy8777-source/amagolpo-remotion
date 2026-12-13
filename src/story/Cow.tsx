import React from "react";
import { INK } from "../engine/furniture";

/** Our family's black cow (“মা”) – hand-drawn in the engine's ink-outline style. Faces +x, flipped by `dir`. */
export const Cow: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; walk?: number; look?: number; head?: number; s?: number }> = ({ x, y, f, dir = -1, walk = 0, look = 0, head = 0, s = 1 }) => {
  const body = "#2f2d3a";
  const hi = "#4b485a";
  const phase = f * 0.28;
  const breathe = Math.sin(f / 22) * 2.2;
  const bob = walk * Math.abs(Math.sin(phase)) * -5;
  const chew = Math.sin(f / 3.2) * (1 - walk) * 2.2;
  const earFlick = Math.max(0, Math.sin(f / 37)) ** 8 * 18;
  const tail = Math.sin(f / 15 + 1) * 10 + Math.sin(f / 6) * 3;
  const headSwing = Math.sin(f / 70) * 3 * (1 - walk);
  const headRot = 8 + headSwing + head * 22 - look * 30;
  const headLift = head * 26 + look * -10;
  const leg = (lx: number, off: number, front: boolean) => {
    const a = Math.sin(phase + off) * 26 * walk;
    const lift = Math.max(0, Math.cos(phase + off)) * 10 * walk;
    return (
      <g transform={`translate(${lx},-84) rotate(${a})`} key={lx}>
        <path d={`M -10,0 L 10,0 L ${front ? 9 : 7},${72 - lift} L -9,${72 - lift} Z`} fill={body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-10} y={66 - lift} width={20} height={14} rx={4} fill="#1c1a22" stroke={INK} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <ellipse cx={0} cy={2} rx={128} ry={14} fill="#000" opacity={0.18} />
      {/* far legs */}
      <g opacity={0.82}>
        {leg(-54, Math.PI, false)}
        {leg(62, 0, true)}
      </g>
      {/* tail */}
      <g transform={`translate(-108,-150) rotate(${tail})`}>
        <path d="M 0,0 Q -22,34 -14,92" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M 0,0 Q -22,34 -14,92" fill="none" stroke={body} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M -14,86 q -12,12 -6,34 q 10,-6 14,-34 Z" fill="#1c1a22" stroke={INK} strokeWidth={4} />
      </g>
      {/* body */}
      <g transform={`translate(0,${bob})`}>
        <ellipse cx={-2} cy={-120 + breathe * 0.3} rx={118} ry={58 + breathe * 0.4} fill={body} stroke={INK} strokeWidth={5.5} />
        <path d="M -96,-152 Q -10,-182 84,-150" fill="none" stroke={hi} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
        <ellipse cx={-6} cy={-82} rx={78} ry={14} fill="#1f1d27" opacity={0.55} />
        {/* hip + shoulder bumps */}
        <path d="M -88,-150 Q -118,-120 -96,-80" fill="none" stroke={hi} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
        {/* udder */}
        <ellipse cx={-58} cy={-64} rx={20} ry={13} fill="#d9a9a0" stroke={INK} strokeWidth={4} />
        {/* neck + dewlap */}
        <path d={`M 72,-168 Q 118,-170 136,${-138 - headLift * 0.4} L 134,${-96 - headLift * 0.3} Q 100,-86 70,-92 Z`} fill={body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 96,-96 Q 110,-72 126,-96" fill="none" stroke={hi} strokeWidth={4} opacity={0.5} />
        {/* rope loop round neck */}
        <path d="M 104,-100 Q 118,-134 124,-150" fill="none" stroke="#b58a52" strokeWidth={7} strokeLinecap="round" />
        <path d="M 104,-100 Q 118,-134 124,-150" fill="none" stroke={INK} strokeWidth={2} strokeDasharray="3 6" opacity={0.6} />
        {/* head */}
        <g transform={`translate(132,${-138 + headSwing * 0.5 - headLift * 0.35}) rotate(${headRot})`}>
          <g transform={`rotate(${earFlick * 0.5})`}>
            <path d="M -6,-22 Q -46,-42 -52,-20 Q -34,-12 -6,-8 Z" fill={body} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <path d="M -12,-18 Q -34,-28 -40,-18" fill="none" stroke="#d9a9a0" strokeWidth={3} />
          </g>
          <path d="M 4,-28 q -2,-24 -16,-30" fill="none" stroke="#e8dcc8" strokeWidth={9} strokeLinecap="round" />
          <path d="M 4,-28 q -2,-24 -16,-30" fill="none" stroke={INK} strokeWidth={2} opacity={0.4} />
          <path d="M -14,-26 Q 28,-44 60,-20 Q 78,0 70,22 Q 40,44 -2,34 Q -22,14 -14,-26 Z" fill={body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 22,-30 Q 30,-14 34,6" fill="none" stroke="#f1ece4" strokeWidth={9} strokeLinecap="round" opacity={0.95} />
          <ellipse cx={66} cy={18 + chew * 0.5} rx={22} ry={17} fill="#6b5a62" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={74} cy={12} rx={3.4} ry={4.8} fill="#2b1d33" />
          <path d={`M 52,${28 + chew} Q 66,${36 + chew} 80,${27 + chew}`} fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          <ellipse cx={26} cy={-6} rx={7} ry={7.5} fill="#fff3df" stroke={INK} strokeWidth={3} />
          <circle cx={28} cy={-5} r={3.6} fill={INK} />
          <circle cx={29.4} cy={-6.6} r={1.2} fill="#fff" />
        </g>
        {/* near legs */}
        {leg(-76, 0, false)}
        {leg(44, Math.PI, true)}
      </g>
    </g>
  );
};
