// Narration-synchronised subtitles (separate .srt, never burned in) – timings come from the aligned narration cues.
import fs from "node:fs";
import cues from "../src/data/cues.json";

const ts = (sec: number) => {
  const ms = Math.round(sec * 1000);
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};
const rows: { s: number; e: number; t: string }[] = [];
for (const l of cues.lines) {
  // split into sentences / clauses so every subtitle stays short and readable
  const parts = (l.text.match(/[^।?!]+[।?!]*/g) ?? [l.text]).map((x) => x.trim()).filter(Boolean);
  const chunks: string[] = [];
  for (const p of parts) {
    if ([...p].length <= 60) chunks.push(p);
    else {
      const words = p.split(" ");
      let cur = "";
      for (const w of words) {
        if ([...(cur + " " + w)].length > 48 && cur) { chunks.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
      }
      if (cur) chunks.push(cur);
    }
  }
  const tot = chunks.reduce((n, c) => n + [...c].length, 0);
  let t = l.s;
  for (const c of chunks) {
    const d = ((l.e - l.s) * [...c].length) / tot;
    rows.push({ s: t, e: t + d - 0.02, t: c });
    t += d;
  }
}
const srt = rows.map((r, i) => `${i + 1}\n${ts(r.s)} --> ${ts(r.e)}\n${r.t}\n`).join("\n");
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/amagolpo.srt", srt);
console.log("subtitles:", rows.length);
