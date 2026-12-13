// Rendered-frame inspection: draws a frame as pure SVG (camera as an SVG transform) → PNG via sharp.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { cameraAt } from "../src/engine/camera";
import { CharacterView } from "../src/engine/CharacterView";
import { layoutBubbles, setMeasurer } from "../src/engine/bubbles";

GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-600.ttf", "Hind Siliguri");
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-700.ttf", "Hind Siliguri");
const c2 = createCanvas(8, 8).getContext("2d");
setMeasurer((t, px, w) => ((c2.font = `${w} ${px}px "Hind Siliguri"`), c2.measureText(t).width));

const [key, seed, ...fr] = process.argv.slice(2);
const tl = compile(key, Number(seed));
for (const f of fr.map(Number)) {
  const fd = frameOf(tl, f);
  const cam = cameraAt(tl, f);
  const Back = tl.scene.Back;
  const items = [...tl.scene.layers(fd.ctx).map((l) => ({ y: l.y, n: l.node })), ...fd.actors.filter((a) => a.visible).map((a) => ({ y: a.y, n: <CharacterView a={a} f={f} /> }))].sort((a, b) => a.y - b.y);
  const project = (p: { x: number; y: number }) => ({ x: 960 + (p.x - cam.cx) * cam.z, y: 540 + (p.y - cam.cy) * cam.z });
  const lay = layoutBubbles(tl, fd, project, cam.z, 30);
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        <Back ctx={fd.ctx} />
        {items.map((it, i) => <g key={i}>{it.n}</g>)}
      </g>
      {lay.placed.map((b) => (
        <g key={b.lineId}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill="#fffaf0" stroke="#2b1d33" strokeWidth={5} />
          <path d={`M ${b.tail.bx - 26},${b.y + b.h - 2} L ${b.tail.tx},${b.tail.ty} L ${b.tail.bx + 26},${b.y + b.h - 2} Z`} fill="#fffaf0" stroke="#2b1d33" strokeWidth={5} />
          {b.lines.map((l, i) => <text key={i} x={b.x + 29} y={b.y + 80 + i * 55} fontFamily="Hind Siliguri" fontSize={38} fontWeight={600} fill="#2b1d33">{l}</text>)}
        </g>
      ))}
    </svg>
  );
  await sharp(Buffer.from(svg)).png().toFile(`/tmp/frame-${key}-${f}.png`);
  console.log("wrote", `/tmp/frame-${key}-${f}.png`, "bubbles", lay.placed.length);
}
