import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { CharacterView } from "../src/engine/CharacterView";
const [key, seed, who, out, outfit, ...frs] = process.argv.slice(2);
const tl = compile(key, Number(seed));
const cell = 300;
const fr = frs.map(Number);
const svg = renderToStaticMarkup(
  <svg xmlns="http://www.w3.org/2000/svg" width={cell * fr.length} height={380} viewBox={`0 0 ${cell * fr.length} 380`}>
    <rect width="100%" height="100%" fill="#e9dcc0" />
    {fr.map((f, i) => {
      const a: any = frameOf(tl, f).actors.find((x) => x.id === who)!;
      const b = { ...a, x: 0, y: 0, s: 1, spec: { ...a.spec, outfit: outfit === "-" ? a.spec.outfit : outfit } };
      return (<g key={f} transform={`translate(${i * cell + 130},330) scale(0.62)`}><CharacterView a={b} f={f} /><text x={-60} y={20} fontSize={26} transform="scale(1.6)">{f} s{a.sit.toFixed(2)}</text></g>);
    })}
  </svg>
);
await sharp(Buffer.from(svg)).png().toFile(out);
console.log("ok");
