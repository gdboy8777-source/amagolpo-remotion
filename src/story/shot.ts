// Per-shot state shared between the video composition and the (pure) scene painters.
// The composition sets it right before an episode chapter renders; scenes only read it.
export type Tone = "day" | "noon" | "dawn" | "dusk" | "night";
export type CowMode = "present" | "absent" | "sale";

export const SHOT: { tone: Tone; cow: CowMode; t0: number } = { tone: "day", cow: "present", t0: 0 };

export interface CowState {
  x: number;
  y: number;
  dir: 1 | -1;
  walk: number; // 0 standing … 1 walking
  look: number; // 0..1 looking back over her shoulder
  head: number; // 0..1 head lowered towards the person
  tethered: boolean;
}

export const COW_HOME = { x: 1665, y: 846 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const cl = (v: number) => Math.max(0, Math.min(1, v));

/** The sale of the cow, in absolute narration seconds (line 72 starts at 352.4s, the cow is gone by ~370s). */
export const SALE = { leave: 352.4, meet: 357.2, partEnd: 362.6, gone: 370.5 };

export function cowAt(t: number): CowState | null {
  const { leave, meet, partEnd, gone } = SALE;
  if (t < leave) return { ...COW_HOME, dir: -1, walk: 0, look: 0, head: 0, tethered: true };
  if (t < meet) {
    const u = ease(cl((t - leave - 0.5) / (meet - leave - 0.5)));
    const walking = u > 0 && u < 1 ? 1 : 0;
    return { x: lerp(COW_HOME.x, 1270, u), y: lerp(COW_HOME.y, 905, u), dir: -1, walk: walking, look: Math.max(0, Math.sin((t - leave) * 1.7)) * 0.9, head: 0, tethered: false };
  }
  if (t < partEnd) {
    const k = cl((t - meet) / 0.8);
    return { x: 1270, y: 905, dir: -1, walk: 0, look: 0, head: k * (1 - cl((t - partEnd + 0.8) / 0.8)), tethered: false };
  }
  if (t < gone) {
    const u = cl((t - partEnd) / (gone - partEnd));
    const ee = u * u * 0.35 + u * 0.65;
    return { x: lerp(1270, -320, ee), y: 905, dir: -1, walk: 1, look: Math.max(0, Math.sin((t - partEnd) * 2.2)) * 0.8 * (1 - u), head: 0, tethered: false };
  }
  return null;
}

export function cowFor(f: number): CowState | null {
  if (SHOT.cow === "absent") return null;
  if (SHOT.cow === "present") return { ...COW_HOME, dir: -1, walk: 0, look: 0, head: 0, tethered: true };
  return cowAt(SHOT.t0 + f / 30);
}
