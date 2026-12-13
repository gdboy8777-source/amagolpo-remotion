import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { setMeasurer } from "../src/engine/bubbles";
import { runAll } from "../src/engine/qa";

// real-font text measurement in Node (Hind Siliguri, the font used by the renderer)
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-600.ttf", "Hind Siliguri");
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-700.ttf", "Hind Siliguri");
const ctx = createCanvas(16, 16).getContext("2d");
setMeasurer((text, px, weight) => {
  ctx.font = `${weight} ${px}px "Hind Siliguri"`;
  return ctx.measureText(text).width;
});

const seeds = (process.argv[2] ?? "3,7,42,1337,90210").split(",").map(Number);
const only = process.argv[3] ? process.argv[3].split(",").map(Number) : undefined;
const res = runAll(seeds, only);
let bad = 0;
for (const r of res) {
  if (!r.pass) bad++;
  console.log(`${r.pass ? "PASS" : "FAIL"}  test ${r.test}  seed ${r.seed}  C${r.critical} M${r.major}  ${r.title}`);
  if (!r.pass) for (const f of r.failures.slice(0, 6)) console.log("      ✗", f);
}
console.log(`\n${res.length - bad}/${res.length} passed`);
process.exit(bad ? 1 : 0);
