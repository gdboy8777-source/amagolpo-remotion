import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { CUTAWAYS, CutawayView } from "../src/story/cutaways";
const kinds = ["scammer", "photo", "tinbox", "sms", "video", "missed"];
const outs: Buffer[] = [];
for (const k of kinds) {
  const cut = CUTAWAYS.find((c) => c.kind === k)!;
  const html = renderToStaticMarkup(<CutawayView cut={cut} f={60} dur={400} />);
  const svg = html.match(/<svg[\s\S]*<\/svg>/)![0].replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"').replace(/style="[^"]*"/, "");
  outs.push(await sharp(Buffer.from(svg)).resize(640, 360).png().toBuffer());
}
await sharp({ create: { width: 1280, height: 1080, channels: 3, background: "#000" } }).composite(outs.map((b, i) => ({ input: b, left: (i % 2) * 640, top: Math.floor(i / 2) * 360 }))).png().toFile("qa/cuts.png");
console.log("ok");
