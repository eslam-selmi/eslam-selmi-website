/** Tools 18 and 38. Plain arithmetic on numbers the user types. No benchmark percentages or prices are built in. */
import { parseNum } from "./kpi";
const n = (s: string) => { const v = parseNum(s); return v !== null && v >= 0 ? v : null; };
const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);

export type PriceForm = { prep: string; delivery: string; followup: string; rate: string; direct: string; margin: string; people: string };
export const EMPTY_PRICE: PriceForm = { prep: "", delivery: "", followup: "", rate: "", direct: "", margin: "", people: "" };
export type PriceResult = { hours: number; labour: number; direct: number; base: number; price: number | null; perPerson: number | null; issues: string[] };
/** Floor price = (hours x your hourly rate + direct costs) / (1 - margin). The margin is a share of the price, not a markup on cost.
 * A 20 percent margin on a base of 800 gives 1000 (200 is 20 percent of 1000). A 20 percent markup would give 960. */
export function computePrice(f: PriceForm): PriceResult {
  const issues: string[] = [];
  for (const [k, v] of Object.entries(f)) if (v.trim() && n(v) === null) issues.push(k);
  const hours = sum([n(f.prep), n(f.delivery), n(f.followup)]); const rate = n(f.rate); const labour = rate === null ? 0 : hours * rate; const direct = sum([n(f.direct)]);
  const m = n(f.margin); const base = labour + direct;
  const okMargin = m !== null && m < 100; if (m !== null && m >= 100) issues.push("margin-100");
  const price = rate !== null && hours > 0 && okMargin ? Math.round((base / (1 - m / 100)) * 100) / 100 : null;
  const p = n(f.people); const perPerson = price !== null && p !== null && p > 0 ? Math.round((price / p) * 100) / 100 : null;
  return { hours, labour, direct, base, price, perPerson, issues };
}
export const PRICE_SAMPLE: PriceForm = { prep: "12", delivery: "8", followup: "2", rate: "100", direct: "500", margin: "20", people: "10" };

export const TURNOVER_KEYS = ["recruit", "interview", "onboard", "vacancy", "ramp", "exit"] as const;
export type TKey = (typeof TURNOVER_KEYS)[number];
export type TurnoverForm = { costs: Record<TKey, string>; departures: string; headcount: string };
export const EMPTY_TURNOVER: TurnoverForm = { costs: { recruit: "", interview: "", onboard: "", vacancy: "", ramp: "", exit: "" }, departures: "", headcount: "" };
export type TurnoverResult = { perDeparture: number; annual: number | null; ratePct: number | null; issues: string[] };
/** Cost of one departure = the sum of the cost lines the user fills. Annual = that x departures per year. Rate = departures / average headcount x 100. */
export function computeTurnover(f: TurnoverForm): TurnoverResult {
  const issues: string[] = [];
  for (const k of TURNOVER_KEYS) if (f.costs[k].trim() && n(f.costs[k]) === null) issues.push(k);
  for (const k of ["departures", "headcount"] as const) if (f[k].trim() && n(f[k]) === null) issues.push(k);
  const perDeparture = sum(TURNOVER_KEYS.map((k) => n(f.costs[k]))); const d = n(f.departures); const h = n(f.headcount);
  return { perDeparture, annual: d !== null && perDeparture > 0 ? perDeparture * d : null, ratePct: d !== null && h !== null && h > 0 ? Math.round((d / h) * 1000) / 10 : null, issues };
}
export const TURNOVER_SAMPLE: TurnoverForm = { costs: { recruit: "4000", interview: "1500", onboard: "3000", vacancy: "6000", ramp: "8000", exit: "500" }, departures: "5", headcount: "60" };
