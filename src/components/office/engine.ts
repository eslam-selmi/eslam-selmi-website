import { norm } from "./sim";
export { norm };
export type Who = "sara" | "omar" | "cfo" | "sys";
export type Hit = Record<string, boolean>;
export type RubricItem = { id: string; label: string; any: string[]; tip: string };
export type Flaw = { id: string; why: string; sev: number };
export type Seg = { k: "h" | "p" | "row" | "money" | "total"; s: string; cols?: string[]; flaw?: string };
export type Doc = { title: string; segs: Seg[]; quality: number; notes: string[]; file?: string };
export type Carry = Record<string, string | number | boolean>;
export type Outcome = {
  trust: number; qual: number; budget?: number; minutes?: number;
  msgs?: { who: Who; text: string }[];
  out: { kind: "good" | "mid" | "bad"; title: string; lines: string[] };
  carry?: Carry;
};
export type DecideCtx = { rem: string[]; worst: boolean; carry: Carry; classPct: number; orderPct: number; promptScore: number; budget: number };

export type PromptStep = {
  t: "prompt"; title: string; desc: string; placeholder: string; rubric: RubricItem[];
  flaws: Record<string, Flaw>; build: (h: Hit, carry: Carry) => Doc; reply: (score: number) => string; minutes?: number;
};
export type ReviewStep = { t: "review"; title: string; desc: string };
export type ClassifyStep = { t: "classify"; title: string; desc: string; buckets: { id: string; label: string }[]; items: { x: string; b: string; why: string }[] };
export type OrderStep = { t: "order"; title: string; desc: string; items: { x: string; why: string }[] };
export type DecideStep = { t: "decide"; title: string; desc: string; options: { l: string; d: string; minutes: number; run: (c: DecideCtx) => Outcome }[] };
export type Step = PromptStep | ReviewStep | ClassifyStep | OrderStep | DecideStep;

export type FileRef = { name: string; href: string; what: string };
export type Station = {
  id: number; title: string; place: string; deadline: number; // minutes since midnight
  intro: (c: Carry) => { who: Who; text: string }[];
  files: FileRef[];
  steps: Step[];
  learn: (c: Carry) => string[];
};

export function analyzeWith(rubric: RubricItem[], prompt: string) {
  const t = norm(prompt);
  const hit: Hit = {};
  for (const r of rubric) hit[r.id] = r.any.some((k) => t.includes(norm(k)));
  const score = Object.values(hit).filter(Boolean).length;
  return { hit, score, empty: t.trim().length < 6 };
}
export const shuffleSeed = <T,>(a: T[], seed: number): T[] => {
  const r = [...a]; let s = seed;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
export const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
