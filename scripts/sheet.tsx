import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { CharacterView } from "../src/engine/CharacterView";
import type { Outfit } from "../src/engine/types";

const outfits: Outfit[] = ["lungi-genji","lungi-shirt","panjabi","shirt-pant","saree","salwar","frock","uniform-boy","uniform-girl","tshirt-pant"];
const [sitKey, sitSeed, sitF, standKey, standSeed, standF, out] = process.argv.slice(2);
const tl1 = compile(sitKey, Number(sitSeed)); const fd1 = frameOf(tl1, Number(sitF));
const sitters = fd1.actors.filter((a) => a.visible && a.sit > 0.9);
const sitA = sitters[0];
const tl2 = compile(standKey, Number(standSeed)); const fd2 = frameOf(tl2, Number(standF));
const standA = fd2.actors.find((a) => a.visible && a.sit < 0.01 && !a.moving)!;
const tweak = (a: any, o: Outfit) => ({ ...a, x: 0, y: 0, s: 1, spec: { ...a.spec, outfit: o, gender: a.spec.gender } });
const cell = 340;
const svg = renderToStaticMarkup(
  <svg xmlns="http://www.w3.org/2000/svg" width={cell * outfits.length / 2 } height={cell * 4} viewBox={`0 0 ${cell * outfits.length / 2} ${cell * 4}`}>
    <rect width="100%" height="100%" fill="#e9dcc0" />
    {outfits.map((o, i) => {
      const cx = (i % 5) * cell + cell / 2; const row = Math.floor(i / 5) * 2;
      return (
        <g key={o}>
          <g transform={`translate(${cx},${row * cell + 280}) scale(0.55)`}><CharacterView a={tweak(standA, o)} f={0} /></g>
          <g transform={`translate(${cx},${(row + 1) * cell + 280}) scale(0.55)`}><CharacterView a={tweak(sitA, o)} f={0} /></g>
          <text x={cx - 50} y={row * cell + 24} fontSize={18} fontFamily="sans-serif">{o}</text>
        </g>
      );
    })}
  </svg>
);
await sharp(Buffer.from(svg)).png().toFile(out);
console.log("ok", sitA.id, standA.id);
