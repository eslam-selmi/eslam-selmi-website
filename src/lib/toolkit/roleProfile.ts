/** Tool 4. A role's competencies with a typed behaviour indicator per proficiency level. Four levels as in the GIZ competency matrix manual, or five. */
export type Comp = { name: string; def: string; req: string; ind: string[] };
/** levels: 5 keeps the registry scope (the fifth level is ours, not from the manual); 4 is the manual's own scale. */
export type Profile = { role: string; levels: 4 | 5; comps: Comp[] };
export const MAX_COMPS = 8;
export const blankComp = (): Comp => ({ name: "", def: "", req: "", ind: ["", "", "", "", ""] });
export const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
/** Our heuristic, not the manual's: an indicator that opens with an inner-state verb (knows, understands, is aware) is not observable behavior. Warning only, never an error. */
const VAGUE_AR = /^(يفهم|يعرف|يدرك|يقدّر|يقدر|يتمتع|يمتلك|يلمّ|يلم\s|يكون قادر)/;
const VAGUE_EN = /^(knows?\b|understands?\b|is aware\b|be aware\b|appreciates?\b|is able\b|has knowledge\b|familiar with\b)/i;
export const vagueIndicator = (x: string): boolean => { const s = x.trim(); return !!s && (VAGUE_AR.test(s) || VAGUE_EN.test(s)); };
export type CompCheck = { name: string; filled: number; missingLevels: number[]; duplicateLevels: number[]; reqOk: boolean };
/** Our checks, not the manual's: every level has an indicator, no two levels share the same text, a required level within the chosen number of levels is chosen. */
export function check(p: Profile): { rows: CompCheck[]; complete: number; used: number } {
  const used = p.comps.filter((c) => c.name.trim());
  const n = p.levels;
  const rows = used.map((c) => {
    const ind = c.ind.slice(0, n);
    const missingLevels = ind.map((x, i) => (x.trim() ? -1 : i + 1)).filter((x) => x > 0);
    const seen = new Map<string, number>(); const dup = new Set<number>();
    ind.forEach((x, i) => { const k = norm(x); if (!k) return; if (seen.has(k)) { dup.add(seen.get(k)! + 1); dup.add(i + 1); } else seen.set(k, i); });
    return { name: c.name, filled: n - missingLevels.length, missingLevels, duplicateLevels: [...dup].sort(), reqOk: new RegExp(`^[1-${n}]$`).test(c.req.trim()) };
  });
  return { rows, used: used.length, complete: rows.filter((r) => r.missingLevels.length === 0 && r.duplicateLevels.length === 0 && r.reqOk).length };
}
