/** Tool 4. A role's competencies with a typed behaviour indicator per proficiency level. Four levels, as in the GIZ competency matrix manual. */
export type Comp = { name: string; def: string; req: string; ind: [string, string, string, string] };
export type Profile = { role: string; comps: Comp[] };
export const MAX_COMPS = 8;
export const blankComp = (): Comp => ({ name: "", def: "", req: "", ind: ["", "", "", ""] });
export const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
export type CompCheck = { name: string; filled: number; missingLevels: number[]; duplicateLevels: number[]; reqOk: boolean };
/** Our checks, not the manual's: every level has an indicator, no two levels share the same text, a required level 1 to 4 is chosen. */
export function check(p: Profile): { rows: CompCheck[]; complete: number; used: number } {
  const used = p.comps.filter((c) => c.name.trim());
  const rows = used.map((c) => {
    const missingLevels = c.ind.map((x, i) => (x.trim() ? -1 : i + 1)).filter((x) => x > 0);
    const seen = new Map<string, number>(); const dup = new Set<number>();
    c.ind.forEach((x, i) => { const k = norm(x); if (!k) return; if (seen.has(k)) { dup.add(seen.get(k)! + 1); dup.add(i + 1); } else seen.set(k, i); });
    return { name: c.name, filled: 4 - missingLevels.length, missingLevels, duplicateLevels: [...dup].sort(), reqOk: /^[1-4]$/.test(c.req.trim()) };
  });
  return { rows, used: used.length, complete: rows.filter((r) => r.missingLevels.length === 0 && r.duplicateLevels.length === 0 && r.reqOk).length };
}
