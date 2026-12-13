import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { solveLegs } from "../src/engine/rig";
import { STORIES, LAB_STORIES } from "../src/engine/stories";
const seeds = (process.argv[2] ?? "7").split(",").map(Number);
for (const s of [...STORIES, ...LAB_STORIES]) for (const seed of seeds) {
  const tl = compile(s.key, seed);
  const bad: Record<string, string> = {};
  for (let f = 0; f < tl.duration; f += 6) {
    const fd = frameOf(tl, f);
    for (const a of fd.actors) {
      if (!a.visible || a.sit < 0.95) continue;
      const legs = solveLegs({ d: a.d, px: a.px, P: a.P, sit: a.sit, sitFace: a.sitFace, face: a.face, feet: a.feet });
      const t = a.sitFace;
      for (const l of legs) {
        const fwdFoot = t * (l.foot.x - l.hip.x);
        const fwdKnee = t * (l.knee.x - l.hip.x);
        if (fwdFoot < 10 || fwdKnee < 10 || !l.reachable) { bad[a.id] = `f${f} ${a.spec.outfit} fwdFoot ${fwdFoot.toFixed(0)} fwdKnee ${fwdKnee.toFixed(0)} reach ${l.reachable}`; }
      }
    }
  }
  const e = Object.entries(bad);
  if (e.length) console.log(s.key, seed, e.map(([k, v]) => k + ": " + v).join(" | "));
}
console.log("done");
