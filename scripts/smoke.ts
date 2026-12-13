import { compile } from "../src/engine/timeline";
import { validate } from "../src/engine/validate";
import { STORIES, LAB_STORIES } from "../src/engine/stories";
const keys = process.argv[2] ? [process.argv[2]] : [...STORIES, ...LAB_STORIES].map((s) => s.key);
const seeds = process.argv[3] ? [Number(process.argv[3])] : [7];
for (const k of keys) for (const seed of seeds) {
  const t0 = Date.now();
  const tl = compile(k, seed);
  const t1 = Date.now();
  const r = validate(tl);
  console.log(`\n== ${k} seed ${seed}: dur ${tl.duration} compile ${t1 - t0}ms validate ${Date.now() - t1}ms  C${r.critical} M${r.major} m${r.minor}`);
  for (const v of r.violations.filter((x) => x.sev !== "minor").slice(0, 12)) console.log(`  [${v.sev}] ${v.check}: ${v.msg}`);
}
