import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
const [key, seed, step] = process.argv.slice(2);
const tl = compile(key, Number(seed));
for (let f = 0; f < tl.duration; f += Number(step ?? 60)) {
  const fd = frameOf(tl, f);
  console.log(f, fd.actors.filter((a) => a.visible).map((a) => `${a.id}:${a.x.toFixed(0)},${a.y.toFixed(0)}${a.moving ? "m" : ""}`).join("  "));
}
