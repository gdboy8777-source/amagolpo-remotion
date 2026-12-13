import React from "react";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { LINES, PLACED, timelineFor } from "../src/story/chapters";
import { frameOf, handWorldOf } from "../src/engine/perform";
import { cameraAt } from "../src/engine/camera";
import { CharacterView, PropArt } from "../src/engine/CharacterView";
import { depthScale } from "../src/engine/skeleton";
import { SHOT } from "../src/story/shot";

const OUT = process.argv[2] ?? "public/thumbnails";
const WIDTH = 1280;
const HEIGHT = 720;
const FONT = "Hind Siliguri";
const INK = "#160c18";

GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bengali-700.woff", FONT);

// Ten thumbnail directions for the current story. Scenes and characters come from
// the same code-driven animation engine as the episode; the Bengali hooks are drawn
// with the bundled Hind Siliguri font to keep every title crisp and legible.
const ideas = [
  { key: "p1", frame: 190, badge: "একটা ফোনকল", title: ["মেয়েকে বাঁচাতে", "বেচে দিল শেষ গাই"], accent: 1, footer: "এক রাতেই বদলে গেল সব" },
  { key: "c2", frame: 300, badge: "রাত ২:৩০", title: ["মেয়ের গলা শুনে", "টাকা পাঠাল আব্বা!"], accent: 1, footer: "কিন্তু ফোনটা ছিল অচেনা নম্বর থেকে" },
  { key: "c4", frame: 260, badge: "ভয়ংকর প্রতারণা", title: ["ফোনে কাঁদছিল", "কার গলা?"], accent: 0, footer: "আব্বা বুঝতেই পারেনি…" },
  { key: "c9", frame: 240, badge: "শেষ সিদ্ধান্ত", title: ["‘গাইটারে বেইচা", "দিতে হইবো’"], accent: 1, footer: "আব্বার বুকভাঙা কথা" },
  { key: "s1", frame: 360, badge: "শেষ গরু", title: ["মাত্র ৪৩ হাজারে", "বিক্রি হয়ে গেল!"], accent: 0, footer: "যে গাইটাকে আব্বা ‘মা’ ডাকত" },
  { key: "s2", frame: 430, badge: "বিদায়ের সকাল", title: ["শেষ গাইটা", "পেছনে তাকাল…"], accent: 1, footer: "আব্বা আর চোখে তাকাতে পারল না" },
  { key: "m2", frame: 120, badge: "৫৮,০০০ টাকা", title: ["টাকা পাঠাল", "আব্বা…", "মেয়ে পেল না!"], accent: 1, footer: "একটা ফোনে সর্বনাশ", layout: "right" },
  { key: "d1", frame: 190, badge: "পরদিন বিকেল", title: ["‘আব্বা, আমার", "কিছু হয়নি!’"], accent: 0, footer: "তাহলে রাতে ফোন করেছিল কে?" },
  { key: "d10", frame: 135, badge: "সত্যিটা জানার পর", title: ["‘আমার গলার মতো", "শোনাইছিল?’"], accent: 1, footer: "একটা প্রশ্নে থমকে গেল আব্বা" },
  { key: "k4", frame: 720, badge: "হৃদয় ছোঁয়া গল্প", title: ["একটা ভিডিও কল", "বাঁচাতে পারত সব?"], accent: 0, footer: "আব্বার শেষ গাই · আমাগল্প" },
  { key: "m2", frame: 100, badge: "৫০০ টাকার নোট", title: ["আসল টাকা", "পাঠাল আব্বা", "মেয়ে পেল না!"], accent: 1, footer: "এক ফোনে ৫৮,০০০ টাকা উধাও", layout: "right", money: "500" },
  { key: "m2", frame: 150, badge: "১০০০ টাকার নোট", title: ["৫৮ হাজার টাকা", "গেল কোথায়?"], accent: 1, footer: "প্রতারকের এক ফোনে সব শেষ", layout: "right", money: "1000", header: "একটা ফোনেই ৫৮,০০০ টাকা!" },
  { key: "rope-phone", frame: 120, badge: "আব্বার শেষ গাই", title: ["মেয়ের গলা শুনে", "সব বিক্রি!"], accent: 1, footer: "একটা ফোনেই বদলে গেল সব", layout: "left", rope: true },
] as const;

function wrap(ctx: ReturnType<ReturnType<typeof createCanvas>["getContext"]>, text: string, maxWidth: number, fontSize: number) {
  ctx.font = `700 ${fontSize}px "${FONT}"`;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines;
}

function drawOverlay(idea: (typeof ideas)[number]) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const rightLayout = "layout" in idea && idea.layout === "right";

  // Keep the story subjects clear: thumbnail 07 reserves the open wall at right for type.
  const shade = rightLayout ? ctx.createLinearGradient(WIDTH, 0, 720, 0) : ctx.createLinearGradient(0, 0, 790, 0);
  shade.addColorStop(0, "rgba(14,8,20,0.94)");
  shade.addColorStop(0.64, "rgba(14,8,20,0.78)");
  shade.addColorStop(1, "rgba(14,8,20,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const bottom = ctx.createLinearGradient(0, 500, 0, HEIGHT);
  bottom.addColorStop(0, "rgba(13,8,18,0)");
  bottom.addColorStop(1, "rgba(13,8,18,0.70)");
  ctx.fillStyle = bottom;
  ctx.fillRect(rightLayout ? 740 : 0, 500, rightLayout ? 540 : WIDTH, 220);

  // A clean top strip hides the scene's placeholder shop sign without crossing any faces.
  if ("header" in idea && idea.header) {
    ctx.beginPath();
    ctx.roundRect(28, 22, 792, 92, 16);
    ctx.fillStyle = "rgba(22,12,24,0.92)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffd329";
    ctx.stroke();
    ctx.fillStyle = "#e73342";
    ctx.fillRect(42, 42, 11, 52);
    ctx.font = `700 38px "${FONT}"`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff9ed";
    ctx.fillText(idea.header, 74, 68, 720);
  }

  // Bright channel-style label, with a thick ink outline for phone-size contrast.
  ctx.font = `700 31px "${FONT}"`;
  const badgeText = idea.badge;
  const badgeWidth = Math.min(rightLayout ? 420 : 490, ctx.measureText(badgeText).width + 42);
  const badgeX = rightLayout ? 840 : 58;
  const badgeY = rightLayout ? 198 : 52;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeWidth, 58, 15);
  ctx.fillStyle = "#e73342";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#fff5df";
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(badgeText, badgeX + 20, badgeY + 29);

  // Short yellow accent bar gives each design a consistent visual signature.
  ctx.fillStyle = "#ffd329";
  ctx.beginPath();
  ctx.roundRect(badgeX + 2, badgeY + 80, 112, 10, 5);
  ctx.fill();

  const maxTitleWidth = rightLayout ? 380 : 590;
  const titleFont = rightLayout ? 58 : 78;
  const titleLines = idea.title.flatMap((line) => wrap(ctx, line, maxTitleWidth, titleFont));
  const fontSize = rightLayout ? 58 : titleLines.length > 2 ? 70 : 78;
  const lineHeight = rightLayout ? 72 : titleLines.length > 2 ? 82 : 94;
  const titleX = rightLayout ? 850 : 62;
  ctx.font = `700 ${fontSize}px "${FONT}"`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const startY = rightLayout ? 500 - (titleLines.length - 1) * lineHeight : 490 - (titleLines.length - 1) * lineHeight;
  titleLines.forEach((line, i) => {
    const y = startY + i * lineHeight;
    const fill = i === idea.accent ? "#ffd329" : "#fff9ed";
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.60)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.lineJoin = "round";
    ctx.lineWidth = 15;
    ctx.strokeStyle = INK;
    ctx.strokeText(line, titleX, y, maxTitleWidth);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,248,225,0.72)";
    ctx.strokeText(line, titleX, y, maxTitleWidth);
    ctx.fillStyle = fill;
    ctx.fillText(line, titleX, y, maxTitleWidth);
    ctx.restore();
  });

  // Small, clean hook at the bottom—kept separate from the headline.
  ctx.font = `600 26px "${FONT}"`;
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 6;
  ctx.textAlign = "left";
  ctx.fillText(idea.footer, rightLayout ? 850 : 66, 624, rightLayout ? 380 : 600);

  // Compact channel stamp sits away from the selected thumbnail's characters.
  ctx.shadowBlur = 0;
  ctx.textAlign = rightLayout ? "left" : "right";
  ctx.font = `700 27px "${FONT}"`;
  ctx.fillStyle = "#fff5df";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  const brandX = rightLayout ? 40 : WIDTH - 40;
  ctx.strokeText("আমাগল্প", brandX, HEIGHT - 36);
  ctx.fillText("আমাগল্প", brandX, HEIGHT - 36);
  return canvas.toBuffer("image/png");
}

function ropePhoneChapter(): (typeof PLACED)[number] {
  const base = PLACED.find((chapter) => chapter.key === "k2");
  if (!base) throw new Error("Could not find the empty cowshed scene (k2)");
  return {
    ...base,
    key: "thumb-rope-phone",
    roles: [{ id: "abba", pool: ["abba"], spot: "shed", props: [], hidden: false }],
    beats: [
      { t: "par", actions: [{ t: "narrate", text: LINES[111].text }, { t: "emote", who: "abba", emo: "worried" }] },
      { t: "par", actions: [{ t: "narrate", text: LINES[112].text }, { t: "emote", who: "abba", emo: "worried" }] },
    ],
  } as (typeof PLACED)[number];
}

async function drawMoneyCard(denomination: "500" | "1000") {
  const source = `scripts/assets/bdt-${denomination}-front.jpg`;
  const noteBuffer = await sharp(source).resize(378, 142, { fit: "contain", background: "#e8e1c8" }).png().toBuffer();
  const note = await loadImage(noteBuffer);
  const canvas = createCanvas(410, 180);
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.roundRect(5, 5, 400, 170, 12);
  ctx.fillStyle = "#fff7df";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.drawImage(note, 16, 18, 378, 142);
  ctx.restore();
  return canvas.toBuffer("image/png");
}

async function renderOne(idea: (typeof ideas)[number], index: number) {
  const chapter = idea.key === "rope-phone" ? ropePhoneChapter() : PLACED.find((p) => p.key === idea.key);
  if (!chapter) throw new Error(`Unknown chapter: ${idea.key}`);
  const tl = timelineFor(chapter);
  const frame = Math.min(idea.frame, chapter.end - chapter.start - 1);
  SHOT.tone = chapter.tone;
  SHOT.cow = chapter.cow;
  SHOT.t0 = chapter.start / 30;

  const fd = frameOf(tl, frame);
  const cam = cameraAt(tl, frame);
  const scene = tl.scene;
  const Back = scene.Back;
  const Overlay = scene.Overlay;
  const Front = scene.Front;
  const props = fd.props.map((p) => ({
    y: p.at.y + 0.5,
    node: <g transform={`translate(${p.at.x},${p.at.y}) scale(${depthScale(scene, p.at.y)})`}><PropArt kind={p.kind} f={frame} floorDy={20} /></g>,
  }));
  const items = [
    ...scene.layers(fd.ctx).map((l) => ({ y: l.y, node: l.node })),
    ...props,
    ...fd.actors.filter((a) => a.visible).map((a) => ({ y: a.y, node: <CharacterView a={a} f={frame} /> })),
  ].sort((a, b) => a.y - b.y);
  const abba = fd.actors.find((a) => a.id === "abba" && a.visible);
  const ropeHand = "rope" in idea && idea.rope && abba ? handWorldOf(abba, "R") : null;
  const phoneHand = "rope" in idea && idea.rope && abba ? handWorldOf(abba, "L") : null;
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id={`thumb-vignette-${index}`}>
          <stop offset="58%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#090611" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        <Back ctx={fd.ctx} />
        {items.map((it, i) => <g key={i}>{it.node}</g>)}
        {ropeHand && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M 1524,650 C 1572,678 1568,721 ${ropeHand.x},${ropeHand.y} C ${ropeHand.x + 45},${ropeHand.y + 28} ${ropeHand.x + 58},${ropeHand.y + 70} ${ropeHand.x + 48},${ropeHand.y + 132}`} stroke="#4a2b1f" strokeWidth={14} />
            <path d={`M 1524,650 C 1572,678 1568,721 ${ropeHand.x},${ropeHand.y} C ${ropeHand.x + 45},${ropeHand.y + 28} ${ropeHand.x + 58},${ropeHand.y + 70} ${ropeHand.x + 48},${ropeHand.y + 132}`} stroke="#c39758" strokeWidth={7} />
          </g>
        )}
        {phoneHand && (
          <g transform={`translate(${phoneHand.x - 23},${phoneHand.y - 68}) rotate(-12 23 38)`}>
            <rect x={0} y={0} width={46} height={76} rx={8} fill="#151a28" stroke="#211727" strokeWidth={5} />
            <rect x={6} y={8} width={34} height={54} rx={4} fill="#b8e8e9" stroke="#477b83" strokeWidth={2} />
            <circle cx={23} cy={69} r={3} fill="#f4e9d2" />
            <circle cx={23} cy={34} r={11} fill="#31a978" />
            <path d="M 19,28 q 2,-4 5,-1 l 3,4 q 1,2 -2,3 q 3,5 7,6 q 2,-3 4,-1 l 3,3 q 2,3 -2,5 q -11,2 -22,-13 q -3,-5 4,-6" fill="#fff" transform="translate(-6 -2) scale(.85)" />
          </g>
        )}
        {Overlay && <Overlay ctx={fd.ctx} />}
        {Front && <Front ctx={fd.ctx} />}
      </g>
      <rect width="1920" height="1080" fill={`url(#thumb-vignette-${index})`} />
    </svg>,
  );

  const background = await sharp(Buffer.from(svg))
    .resize(WIDTH, HEIGHT, { fit: "cover" })
    .modulate({ brightness: 1.24, saturation: 1.26 })
    .sharpen({ sigma: 0.8 })
    .png()
    .toBuffer();
  const fileName = `${String(index + 1).padStart(2, "0")}-${idea.key}.jpg`;
  const layers = [{ input: drawOverlay(idea), blend: "over" as const, left: 0, top: 0 }];
  if ("money" in idea && idea.money) layers.push({ input: await drawMoneyCard(idea.money), blend: "over", left: 850, top: 12 });
  await sharp(background)
    .composite(layers)
    .jpeg({ quality: 93, chromaSubsampling: "4:4:4" })
    .toFile(path.join(OUT, fileName));
  console.log(`wrote ${fileName}`);
}

fs.mkdirSync(OUT, { recursive: true });
const expectedImages = new Set(ideas.map((idea, i) => `${String(i + 1).padStart(2, "0")}-${idea.key}.jpg`));
for (const file of fs.readdirSync(OUT)) {
  if (/^\d{2}-[a-z0-9-]+\.jpg$/i.test(file) && !expectedImages.has(file)) fs.unlinkSync(path.join(OUT, file));
}
for (let i = 0; i < ideas.length; i++) await renderOne(ideas[i], i);
fs.writeFileSync(path.join(OUT, "README.txt"), `Amagolpo story thumbnail set — 1280 x 720 JPG\n\n${ideas.map((x, i) => `${String(i + 1).padStart(2, "0")}: ${x.title.join(" / ")}`).join("\n")}\n\nReal banknote-photo references used in thumbnails 11–12:\n500 Taka: https://www.banknoteworld.org/bangladesh-500-taka-2023-p-58m.html\n1000 Taka: https://www.ebay.com/itm/145170874487\n`);
console.log(`Created ${ideas.length} thumbnails in ${OUT}`);
