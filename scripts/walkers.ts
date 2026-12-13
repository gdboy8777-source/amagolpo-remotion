import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
const [key, seed] = process.argv.slice(2);
const tl = compile(key, Number(seed));
const m: Record<string, number[]> = {};
for (let f = 0; f < tl.duration; f += 3) for (const a of frameOf(tl, f).actors) if (a.visible && a.moving) (m[a.id + ":" + a.spec.outfit] ??= []).push(f);
console.log(Object.entries(m).map(([k, v]) => `${k}@${v[0]}..${v[v.length - 1]}(${v.length})`).join("\n"));
