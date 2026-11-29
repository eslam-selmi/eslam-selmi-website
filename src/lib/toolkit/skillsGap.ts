/** Tool 3. Required level per skill and current level per person on the 0 to 4 scale; gap = required minus current. */
export type SkillRow = { name: string; req: string };
export type PersonRow = { name: string; lv: string[] };
export type Matrix = { skills: SkillRow[]; people: PersonRow[] };
export const MAX_LEVEL = 4;
export const MAX_SKILLS = 12;
export const MAX_PEOPLE = 15;
export type CellState = "empty" | "ok" | "gap1" | "gap2";

export function level(v: string): number | null {
  const s = v.trim();
  if (!/^[0-4]$/.test(s)) return null;
  return Number(s);
}
export function cellGap(req: string, cur: string): number | null {
  const r = level(req), c = level(cur);
  if (r === null || c === null) return null;
  return r - c;
}
/** Colour rule is ours: no gap or above required is ok, one level below is amber, two or more is red. */
export function cellState(req: string, cur: string): CellState {
  const g = cellGap(req, cur);
  if (g === null) return "empty";
  return g <= 0 ? "ok" : g === 1 ? "gap1" : "gap2";
}
export type PersonResult = { name: string; totalGap: number; coverage: number | null; below: number; rated: number };
export type SkillResult = { name: string; req: number | null; below: number; rated: number; totalGap: number };
export function compute(m: Matrix): { people: PersonResult[]; skills: SkillResult[]; priority: SkillResult[]; overall: number | null; issues: string[] } {
  const people: PersonResult[] = m.people.filter((p) => p.name.trim()).map((p) => {
    let totalGap = 0, have = 0, need = 0, below = 0, rated = 0;
    m.skills.forEach((s, i) => {
      const g = cellGap(s.req, p.lv[i] ?? "");
      if (g === null) return;
      const r = level(s.req) as number;
      rated++;
      if (g > 0) { totalGap += g; below++; }
      if (r > 0) { need += r; have += Math.min(level(p.lv[i]) as number, r); }
    });
    return { name: p.name, totalGap, coverage: need > 0 ? Math.round((have / need) * 1000) / 10 : null, below, rated };
  });
  const named = m.people.filter((p) => p.name.trim());
  const skills: SkillResult[] = m.skills.map((s, i) => {
    let below = 0, rated = 0, totalGap = 0;
    named.forEach((p) => { const g = cellGap(s.req, p.lv[i] ?? ""); if (g === null) return; rated++; if (g > 0) { below++; totalGap += g; } });
    return { name: s.name, req: level(s.req), below, rated, totalGap };
  }).filter((s) => s.name.trim());
  const priority = skills.filter((s) => s.below > 0).sort((a, b) => b.below - a.below || b.totalGap - a.totalGap);
  let have = 0, need = 0;
  named.forEach((p) => m.skills.forEach((s, i) => { const g = cellGap(s.req, p.lv[i] ?? ""); if (g === null) return; const r = level(s.req) as number; if (r > 0) { need += r; have += Math.min(level(p.lv[i]) as number, r); } }));
  const issues: string[] = [];
  m.skills.forEach((s, i) => { if (s.name.trim() && s.req.trim() && level(s.req) === null) issues.push(`s${i}`); });
  return { people, skills, priority, overall: need > 0 ? Math.round((have / need) * 1000) / 10 : null, issues };
}
