import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { EpisodeView } from "../engine/Episode";
import { FONT } from "../engine/fonts";
import { CUTAWAYS, CutawayView } from "../story/cutaways";
import { FPS, LINES, NARRATION_SEC, PLACED, TOTAL_FRAMES, timelineFor } from "../story/chapters";
import type { Placed } from "../story/chapters";
import { SHOT } from "../story/shot";

// ─────────── audio mix ───────────
// Measured: narration speech ≈ −22.8 dB RMS, music file ≈ −15.3 dB RMS.
// Music gain 0.0133 puts it ≈ 30 dB under the narration; under speech it is ducked a further ~4 dB (≈ 34 dB below).
export const NARRATION_GAIN = 1;
export const MUSIC_GAIN = 0.0133;
const WINDOWS = LINES.map((l) => [l.s * FPS - 8, l.e * FPS + 12] as const);

export function musicVolume(f: number): number {
  let near = 999;
  for (const [a, b] of WINDOWS) {
    const d = f < a ? a - f : f > b ? f - b : 0;
    if (d < near) near = d;
    if (d === 0) break;
  }
  const duck = 0.63 + 0.37 * Math.min(1, near / 24);
  const fin = interpolate(f, [0, 150], [0, 1], { extrapolateRight: "clamp" });
  const fout = interpolate(f, [TOTAL_FRAMES - 120, TOTAL_FRAMES - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return MUSIC_GAIN * duck * fin * fout;
}

const ChapterView: React.FC<{ c: Placed }> = ({ c }) => {
  const f = useCurrentFrame();
  SHOT.tone = c.tone;
  SHOT.cow = c.cow;
  SHOT.t0 = c.start / FPS;
  const tl = timelineFor(c);
  const len = c.end - c.start;
  const k = f / len;
  const z = 1 + 0.07 * k;
  const px = (c.pan ?? 1) * -26 * k;
  return (
    <AbsoluteFill style={{ background: "#120d1c" }}>
      <AbsoluteFill style={{ transform: `translate(${px}px,${-10 * k}px) scale(${z})`, transformOrigin: "50% 62%" }}>
        {/* Dialogue bubbles inherit the ZIP's fixed visual style and use each spoken cue's exact audio window. */}
        <EpisodeView tl={tl} handheld={0.35} bubbles={true} boil={false} grain={false} debug={false} captions={false} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CutWrap: React.FC<{ i: number; dur: number }> = ({ i, dur }) => {
  const f = useCurrentFrame();
  return <CutawayView cut={CUTAWAYS[i]} f={f} dur={dur} />;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 36], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: a, background: "radial-gradient(ellipse at 50% 45%, #3b2a4a 0%, #120d1c 75%)", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ color: "#fff3df", fontSize: 150, fontWeight: 700, letterSpacing: 2, transform: `translateY(${(1 - a) * 24}px)` }}>আমাগল্প</div>
      <div style={{ color: "#e3a83b", fontSize: 40, fontWeight: 600, marginTop: 6 }}>Amagolpo</div>
    </AbsoluteFill>
  );
};

export const Amagolpo: React.FC = () => {
  const endAt = Math.round(NARRATION_SEC * FPS) + 8;
  return (
    <AbsoluteFill style={{ background: "#120d1c" }}>
      {PLACED.map((c) => (
        <Sequence key={c.key} from={c.start} durationInFrames={c.end - c.start} name={c.key}>
          <ChapterView c={c} />
        </Sequence>
      ))}
      {CUTAWAYS.map((cut, i) => {
        const from = Math.round(cut.from * FPS);
        const dur = Math.round((cut.to - cut.from) * FPS);
        return (
          <Sequence key={"cut" + i} from={from} durationInFrames={dur} name={"cutaway-" + cut.kind}>
            <CutWrap i={i} dur={dur} />
          </Sequence>
        );
      })}
      <Sequence from={endAt} durationInFrames={TOTAL_FRAMES - endAt} name="end-card">
        <EndCard />
      </Sequence>
      <Audio src={staticFile("audio/narration.wav")} volume={NARRATION_GAIN} />
      <Audio src={staticFile("audio/music.mp3")} loop volume={musicVolume} />
    </AbsoluteFill>
  );
};
