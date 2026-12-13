// still-frame QA: npx tsx tools/still.tsx <chapterKey> <localFrame...>  → qa/<key>-<f>.png
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import fs from "node:fs";
import { PLACED, timelineFor } from "../src/story/chapters";
import { frameOf } from "../src/engine/perform";
import { cameraAt } from "../src/engine/camera";
import { CharacterView, PropArt } from "../src/engine/CharacterView";
import { depthScale } from "../src/engine/skeleton";
import { SHOT } from "../src/story/shot";

const [key, ...fr] = process.argv.slice(2);
const c = PLACED.find((p) => p.key === key)!;
const tl = timelineFor(c);
fs.mkdirSync("qa", { recursive: true });
SHOT.tone = c.tone; SHOT.cow = c.cow; SHOT.t0 = c.start / 30;
for (const f of fr.map(Number)) {
  const fd = frameOf(tl, f);
  const cam = cameraAt(tl, f);
  const sc = tl.scene;
  const Back = sc.Back, Over = sc.Overlay, Front = sc.Front;
  const props = fd.props.map((p) => ({ y: p.at.y + 0.5, n: <g transform={`translate(${p.at.x},${p.at.y}) scale(${depthScale(sc, p.at.y)})`}><PropArt kind={p.kind} f={f} floorDy={20} /></g> }));
  const items = [...sc.layers(fd.ctx).map((l) => ({ y: l.y, n: l.node })), ...props, ...fd.actors.filter((a) => a.visible).map((a) => ({ y: a.y, n: <CharacterView a={a} f={f} /> }))].sort((a, b) => a.y - b.y);
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        <Back ctx={fd.ctx} />
        {items.map((it, i) => <g key={i}>{it.n}</g>)}
        {Over && <Over ctx={fd.ctx} />}
      </g>
    </svg>,
  );
  await sharp(Buffer.from(svg)).resize(960, 540).png().toFile(`qa/${key}-${f}.png`);
  console.log("wrote", key, f, "cam", cam.z.toFixed(2));
}
