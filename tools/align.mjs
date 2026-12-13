// Aligns every script line to the narration WAV (master timeline).
// Energy-based pause detection + dynamic programming: each script line is placed between pauses so that the
// speech time of each line matches its text length, preferring long pauses as line boundaries.
// usage: node tools/align.mjs  → writes src/data/cues.json
import fs from "node:fs";

const wav = fs.readFileSync("public/audio/narration.wav");
let p = 12, dataOff = 0, dataLen = 0, rate = 24000;
while (p < wav.length - 8) {
  const id = wav.toString("ascii", p, p + 4), len = wav.readUInt32LE(p + 4);
  if (id === "fmt ") rate = wav.readUInt32LE(p + 12);
  if (id === "data") { dataOff = p + 8; dataLen = Math.min(len, wav.length - dataOff); break; }
  p += 8 + len;
}
const n = dataLen >> 1;
const dur = n / rate;
const hop = Math.round(rate * 0.01), win = hop * 2;
const env = [];
for (let i = 0; i + win <= n; i += hop) {
  let s = 0;
  for (let k = 0; k < win; k++) { const v = wav.readInt16LE(dataOff + (i + k) * 2) / 32768; s += v * v; }
  env.push(Math.sqrt(s / win));
}
const sorted = [...env].sort((a, b) => a - b);
const pk = sorted[Math.floor(sorted.length * 0.97)];
const floor = sorted[Math.floor(sorted.length * 0.05)];
const thr = Math.max(pk * 0.045, floor * 3, 0.002);
console.log({ dur, rate, pk, floor, thr });

const speech = env.map((v) => v >= thr);
const MIN_GAP = 12; // 120 ms
const gaps = [];
let i0 = -1;
for (let i = 0; i <= speech.length; i++) {
  const sil = i === speech.length ? true : !speech[i];
  if (sil && i0 < 0) i0 = i;
  if (!sil && i0 >= 0) { if (i - i0 >= MIN_GAP) gaps.push([i0 * 0.01, i * 0.01]); i0 = -1; }
}
const firstSp = env.findIndex((v) => v >= thr) * 0.01;
let lastSp = 0; for (let i = env.length - 1; i >= 0; i--) if (env[i] >= thr) { lastSp = (i + 1) * 0.01; break; }
const inner = gaps.filter((g) => g[0] > firstSp && g[1] < lastSp);
console.log("gaps", inner.length, "first", firstSp, "last", lastSp);

const silPref = new Float64Array(env.length + 1);
{
  const isGap = new Uint8Array(env.length);
  for (const g of inner) for (let k = Math.round(g[0] / 0.01); k < Math.round(g[1] / 0.01); k++) isGap[k] = 1;
  for (let i = 0; i < env.length; i++) silPref[i + 1] = silPref[i] + (isGap[i] ? 0 : 0.01);
}
const S = (t) => silPref[Math.min(env.length, Math.max(0, Math.round(t / 0.01)))];

const raw = fs.readFileSync("tools/script.txt", "utf8").replace(/^\uFEFF/, "");
const lines = raw.split(/\r?\n\s*\r?\n/).map((s) => s.trim()).filter(Boolean);
const wts = lines.map((l) => Math.max(6, [...l.replace(/[\s।?!,.\-—…"'“”‘’]/g, "")].length));
const N = lines.length, M = inner.length;
const totalSpeech = S(lastSp) - S(firstSp);
const cps = totalSpeech / wts.reduce((a, b) => a + b, 0);
console.log({ N, M, totalSpeech, secPerChar: cps });

const INF = 1e12;
const dp = Array.from({ length: N }, () => new Float64Array(M).fill(INF));
const bk = Array.from({ length: N }, () => new Int32Array(M).fill(-2));
const gapBonus = (g) => -2.2 * Math.min(1, (g[1] - g[0]) / 0.7);
const WIN = 70;
const lineCost = (i, a, b) => {
  const s0 = a < 0 ? firstSp : inner[a][1];
  const s1 = b >= M ? lastSp : inner[b][0];
  const sp = S(s1) - S(s0);
  const exp = wts[i] * cps;
  if (sp < 0.15) return 40;
  const r = Math.log(sp / exp);
  return 6 * r * r;
};
for (let b = 0; b < M; b++) { dp[0][b] = lineCost(0, -1, b) + gapBonus(inner[b]); bk[0][b] = -1; }
for (let i = 1; i < N - 1; i++) {
  for (let b = i; b < M; b++) {
    let best = INF, arg = -2;
    for (let a = Math.max(i - 1, b - WIN); a < b; a++) {
      const v = dp[i - 1][a];
      if (v >= INF) continue;
      const c = v + lineCost(i, a, b);
      if (c < best) { best = c; arg = a; }
    }
    if (arg >= 0) { dp[i][b] = best + gapBonus(inner[b]); bk[i][b] = arg; }
  }
}
let best = INF, bArg = -1;
for (let a = N - 2; a < M; a++) { const v = dp[N - 2][a]; if (v >= INF) continue; const c = v + lineCost(N - 1, a, M); if (c < best) { best = c; bArg = a; } }
const chosen = new Array(N - 1);
let cur = bArg;
for (let i = N - 2; i >= 0; i--) { chosen[i] = cur; cur = bk[i][cur]; }

const out = [];
for (let i = 0; i < N; i++) {
  const s = i === 0 ? firstSp : inner[chosen[i - 1]][1];
  const e = i === N - 1 ? lastSp : inner[chosen[i]][0];
  out.push({ i, text: lines[i], s: +s.toFixed(2), e: +e.toFixed(2) });
}
fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync("src/data/cues.json", JSON.stringify({ duration: +dur.toFixed(2), lines: out }, null, 1));
out.forEach((o) => {
  const d = o.e - o.s;
  const c = [...o.text].length / d;
  console.log(String(o.i).padStart(3), o.s.toFixed(1).padStart(6), d.toFixed(1).padStart(5), c.toFixed(1).padStart(5), o.text.slice(0, 30));
});
