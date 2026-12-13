import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { STORIES, LAB_STORIES } from "../src/engine/stories";
for (const s of [...STORIES, ...LAB_STORIES]) {
  const tl = compile(s.key, 7);
  const seen: Record<string, number[]> = {};
  for (let f = 0; f < tl.duration; f += 2) {
    const fd = frameOf(tl, f);
    for (const a of fd.actors) if (a.visible && a.sit > 0.1 && a.sit < 0.9) (seen[a.id + ":" + a.spec.outfit] ??= []).push(f);
  }
  console.log(s.key, tl.duration, Object.entries(seen).map(([k, v]) => `${k}@${v[0]}-${v[v.length - 1]}`).join(" "));
}
