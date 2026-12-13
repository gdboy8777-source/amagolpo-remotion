import sharp from "sharp";
const keys = process.argv.slice(2);
const W = 640, H = 360;
const comps = await Promise.all(keys.map(async (k, i) => ({ input: await sharp(`qa/${k}.png`).resize(W, H).toBuffer(), left: (i % 2) * W, top: Math.floor(i / 2) * H })));
await sharp({ create: { width: W * 2, height: H * Math.ceil(keys.length / 2), channels: 3, background: "#000" } }).composite(comps).png().toFile("qa/sheet.png");
