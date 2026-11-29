/**
 * eNPS (tool 32). Standard Net Promoter method applied to employees: 0-6 detractors, 7-8 passives, 9-10 promoters.
 * eNPS = % promoters - % detractors, range -100 to +100. Pure logic over responses already collected; this module stores nothing.
 */
export type EnpsResult = { n: number; promoters: number; passives: number; detractors: number; score: number | null; invalid: number };
export function computeEnps(scores: number[]): EnpsResult {
  let p = 0, pa = 0, d = 0, invalid = 0;
  for (const s of scores) {
    if (!Number.isInteger(s) || s < 0 || s > 10) { invalid++; continue; }
    if (s >= 9) p++; else if (s >= 7) pa++; else d++;
  }
  const n = p + pa + d;
  return { n, promoters: p, passives: pa, detractors: d, invalid, score: n === 0 ? null : Math.round(((p - d) / n) * 100) };
}
/** Small groups make the score unstable and can expose individuals; the UI should refuse to show results below this count. */
export const ENPS_MIN_RESPONSES = 5;
