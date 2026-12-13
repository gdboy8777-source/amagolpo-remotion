// Face/character gallery: every distinct cast archetype × mouth state, rendered to PNG for visual audit.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { CharacterView, Head, HairBack } from "../src/engine/CharacterView";
import { STORIES } from "../src/engine/stories";

const out = process.argv[2] ?? "/tmp/out/gallery.png";
const mode = process.argv[3] ?? "faces"; // faces | bodies
const seen = new Map<string, any>();
for (const s of STORIES) for (const seed of [7, 42, 1337]) {
  const tl = compile(s.key, seed);
  const fd = frameOf(tl, 30);
  for (const a of fd.actors) {
    const k = a.spec.archetype + "|" + a.spec.hair + "|" + a.spec.beard + "|" + a.spec.outfit + "|" + a.spec.age + "|" + a.spec.glasses;
    if (!seen.has(k)) seen.set(k, a);
  }
}
const actors = [...seen.values()];
console.error("distinct looks:", actors.length);
const states: { n: string; o: any }[] = [
  { n: "rest", o: {} },
  { n: "A", o: { mouth: { shape: "A", speaking: true } } },
  { n: "O", o: { mouth: { shape: "O", speaking: true } } },
  { n: "E", o: { mouth: { shape: "E", speaking: true } } },
  { n: "teeth", o: { mouth: { shape: "teeth", speaking: true } } },
  { n: "laugh", o: { laugh: true } },
  { n: "turn+", o: { turn: 1 } },
  { n: "turn-", o: { turn: -1 } },
];
const cw = 250, ch = 270;
const rows = mode === "faces" ? actors.length : Math.ceil(actors.length / 6);
const cols = mode === "faces" ? states.length : 6;
const W = cw * cols, H = (mode === "faces" ? ch : 420) * rows + 0;
const nodes: React.ReactNode[] = [];
if (mode === "faces") {
  actors.forEach((a, r) => states.forEach((st, c) => {
    const b: any = { ...a, id: "g" + r + "_" + c, x: 0, y: 0, s: 1, sit: 0, moving: false, blink: 0, chew: 0, ...st.o, mouth: st.o.mouth ?? { shape: "closed", speaking: false } };
    nodes.push(
      <g key={r + "-" + c} transform={`translate(${c * cw + cw / 2}, ${r * ch + 125}) scale(0.95)`}>
        <HairBack a={b} />
        <Head a={b} f={7} />
      </g>
    );
  }));
} else {
  actors.forEach((a, i) => {
    const b: any = { ...a, x: 0, y: 0, s: 1 };
    nodes.push(<g key={i} transform={`translate(${(i % 6) * cw + cw / 2}, ${Math.floor(i / 6) * 420 + 380}) scale(0.9)`}><CharacterView a={b} f={7} /></g>);
  });
}
const svg = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}><rect width="100%" height="100%" fill="#e9dcc0" />{nodes}</svg>);
await sharp(Buffer.from(svg)).png().toFile(out);
console.log("wrote", out, W, H);
