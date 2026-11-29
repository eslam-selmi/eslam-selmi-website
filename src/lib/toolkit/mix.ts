/** Tool 27. Reads the user's activities by type and hours and compares the shares with the 70/20/10 reference.
 * Sources read: CCL, "The 70-20-10 Rule for Leadership Development" (https://www.ccl.org/articles/leading-effectively-articles/70-20-10-rule/):
 * a guideline from their Lessons of Experience research, 70% challenging experiences and assignments, 20% developmental relationships, 10% coursework and training.
 * 70:20:10 Institute, "5 myths" (https://www.702010institute.com/5-myths-702010-reference-model/): the numbers are not meant to be taken literally and the ratio is not prescriptive.
 * So the tool shows a distance from the reference. It does not say a plan is wrong. */
import { parseNum } from "./kpi";
export type Kind = "work" | "people" | "formal";
export const KINDS: { id: Kind; ar: string; en: string; ref: number }[] = [
  { id: "work", ar: "تجربة في العمل (مهام وتحديات)", en: "On the job (assignments, challenges)", ref: 70 },
  { id: "people", ar: "التعلم من الآخرين (توجيه، ملاحظة، نقاش)", en: "From others (coaching, feedback, peers)", ref: 20 },
  { id: "formal", ar: "تعلم رسمي (دورات، قراءة، منصات)", en: "Formal (courses, reading, platforms)", ref: 10 },
];
export type Act = { name: string; kind: Kind; hours: string };
export type MixResult = { total: number; shares: Record<Kind, number | null>; hours: Record<Kind, number>; ignored: number; gapPts: Record<Kind, number | null> };
export function computeMix(acts: Act[]): MixResult {
  const hours: Record<Kind, number> = { work: 0, people: 0, formal: 0 }; let ignored = 0;
  for (const a of acts) { if (!a.name.trim() && !a.hours.trim()) continue; const h = parseNum(a.hours); if (h === null || h <= 0) { ignored++; continue; } hours[a.kind] += h; }
  const total = hours.work + hours.people + hours.formal; const r1 = (x: number) => Math.round(x * 10) / 10;
  const shares = { work: null, people: null, formal: null } as MixResult["shares"]; const gapPts = { work: null, people: null, formal: null } as MixResult["gapPts"];
  if (total > 0) for (const k of KINDS) { shares[k.id] = r1((hours[k.id] / total) * 100); gapPts[k.id] = r1(shares[k.id]! - k.ref); }
  return { total, shares, hours, ignored, gapPts };
}
export const MIX_SAMPLE: { ar: Act[]; en: Act[] } = {
  ar: [{ name: "قيادة مشروع تدريبي جديد", kind: "work", hours: "60" }, { name: "جلسات توجيه شهرية مع مدرب أول", kind: "people", hours: "12" }, { name: "دورة تصميم المواد", kind: "formal", hours: "16" }],
  en: [{ name: "Lead a new training project", kind: "work", hours: "60" }, { name: "Monthly coaching with a senior trainer", kind: "people", hours: "12" }, { name: "Materials design course", kind: "formal", hours: "16" }],
};
