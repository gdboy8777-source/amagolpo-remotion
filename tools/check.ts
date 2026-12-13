import { PLACED, timelineFor, TOTAL_FRAMES } from "../src/story/chapters";
let bad = 0;
for (const c of PLACED) {
  try {
    const tl = timelineFor(c);
    const used = tl.lines.length + tl.narr.length;
    const want = c.b - c.a + 1;
    const iss = tl.issues.filter((i) => i.level === "error" || process.argv[2] === "all");
    const drift = tl.sync.filter((s) => Math.abs(s.drift) > 12).map((s) => s.what + ":" + s.drift);
    if (used !== want || iss.length || drift.length) { bad++; console.log(c.key, "lines", used, "/", want, "dur", tl.duration, "vs", c.end - c.start, iss.map((i) => i.msg), drift.slice(0, 3)); }
  } catch (e) { bad++; console.log(c.key, "THROW", (e as Error).message.slice(0, 200)); }
}
console.log("chapters", PLACED.length, "problem", bad, "total frames", TOTAL_FRAMES);
