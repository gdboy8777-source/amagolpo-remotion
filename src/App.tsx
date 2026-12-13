import React, { useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { Amagolpo } from "./video/Amagolpo";
import { FPS, PLACED, TOTAL_FRAMES } from "./story/chapters";
import { CUTAWAYS } from "./story/cutaways";

const REPO = "https://github.com/gdboy8777-source/amagolpo-remotion";
const mmss = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export default function App() {
  const ref = useRef<PlayerRef>(null);
  const [cur, setCur] = useState(0);
  const go = (frame: number) => {
    ref.current?.seekTo(frame);
    ref.current?.play();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const active = PLACED.findIndex((c) => cur >= c.start && cur < c.end);

  return (
    <div className="min-h-screen bg-[#120d1c] text-[#fff3df]">
      <header className="mx-auto max-w-6xl px-5 pt-8 pb-4">
        <p className="text-sm tracking-widest text-[#e3a83b]">AMAGOLPO · REMOTION 2D</p>
        <h1 className="mt-1 text-3xl font-bold md:text-4xl">আব্বার শেষ গাই — গলার ফাঁদ</h1>
        <p className="mt-2 max-w-3xl text-[#d9cfc0]">
          নেপথ্য-কণ্ঠই মাস্টার টাইমলাইন: {PLACED.length}টি দৃশ্য, {CUTAWAYS.length}টি ক্লোজ-আপ, ১৬৪টি বাক্য — সব নেপথ্যের ঠিক ক্রমে। ১৯২০×১০৮০, ৩০ fps, মোট {mmss(TOTAL_FRAMES)}।
        </p>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16">
        <div className="overflow-hidden rounded-2xl border-4 border-[#2b1d33] bg-black shadow-2xl">
          <Player
            ref={ref}
            component={Amagolpo}
            durationInFrames={TOTAL_FRAMES}
            fps={FPS}
            compositionWidth={1920}
            compositionHeight={1080}
            controls
            clickToPlay
            acknowledgeRemotionLicense
            style={{ width: "100%", aspectRatio: "16 / 9" }}
            initialFrame={0}
            numberOfSharedAudioTags={4}
          />
        </div>
        <PlayerWatcher playerRef={ref} onFrame={setCur} />

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <a href="./amagolpo.srt" download className="rounded-xl border-2 border-[#e3a83b] bg-[#1d1429] p-4 hover:bg-[#2b1d3a]">
            <div className="text-lg font-bold">⬇ amagolpo.srt</div>
            <div className="text-sm text-[#d9cfc0]">নেপথ্যের সাথে সিঙ্ক করা আলাদা সাবটাইটেল (ভিডিওতে বসানো নেই)</div>
          </a>
          <a href={REPO} target="_blank" rel="noreferrer" className="rounded-xl border-2 border-[#2f7f7a] bg-[#1d1429] p-4 hover:bg-[#2b1d3a]">
            <div className="text-lg font-bold">⌥ GitHub: amagolpo-remotion</div>
            <div className="text-sm text-[#d9cfc0]">Remotion সোর্স, স্টোরিবোর্ড ও GitHub Actions রেন্ডার (Actions → Render Amagolpo)</div>
          </a>
          <div className="rounded-xl border-2 border-[#8e5aa8] bg-[#1d1429] p-4">
            <div className="text-lg font-bold">🎚 অডিও মিক্স</div>
            <div className="text-sm text-[#d9cfc0]">নেপথ্য ১০০%। মিউজিক ≈ −৩০ dB, কথার নিচে অটো-ডাকিং ≈ −৩৪ dB। কোনো SFX নেই — ফোনের স্পিকারেও কণ্ঠ পরিষ্কার।</div>
          </div>
        </section>

        <h2 className="mt-10 mb-3 text-2xl font-bold">স্টোরিবোর্ড</h2>
        <ol className="grid gap-2">
          {PLACED.map((c, i) => (
            <li key={c.key}>
              <button onClick={() => go(c.start)} className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2 text-left transition ${i === active ? "border-[#e3a83b] bg-[#2b1d3a]" : "border-[#2b1d33] bg-[#1a1224] hover:border-[#5b4a6b]"}`}>
                <span className="w-14 shrink-0 font-mono text-sm text-[#e3a83b]">{mmss(c.start)}</span>
                <span className="w-24 shrink-0 text-xs uppercase tracking-wide text-[#9fb0d8]">{c.scene} · {c.tone}</span>
                <span className="text-[15px] leading-snug">{c.note}</span>
              </button>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}

const PlayerWatcher: React.FC<{ playerRef: React.RefObject<PlayerRef | null>; onFrame: (f: number) => void }> = ({ playerRef, onFrame }) => {
  React.useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const h = (e: { detail: { frame: number } }) => onFrame(e.detail.frame);
    p.addEventListener("frameupdate", h);
    return () => p.removeEventListener("frameupdate", h);
  }, [playerRef, onFrame]);
  return null;
};
