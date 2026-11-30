import { describe, it, expect } from "vitest";
import { evaluate, lineTotal, EMPTY_LINE, type Line } from "./budgetPlan";
const L = (o: Partial<Line>): Line => ({ ...EMPTY_LINE, prog: "A", item: "x", unit: 1, ...o });
describe("annual training budget", () => {
  it("line total is quantity times unit cost, rounded to two decimals", () => { expect(lineTotal(L({ qty: 3, unit: 0.1 }))).toBe(0.3); expect(lineTotal(L({ qty: 20, unit: 12.5 }))).toBe(250); });
  it("groups by month, category and program and totals", () => {
    const r = evaluate([L({ month: 1, qty: 2, unit: 100, cat: "staff" }), L({ month: 1, qty: 1, unit: 50, cat: "venue", prog: "B" }), L({ month: 3, qty: 1, unit: 25, cat: "staff" })], 0);
    expect(r.total).toBe(275); expect(r.byMonth[0].budget).toBe(250); expect(r.byMonth[2].budget).toBe(25);
    expect(r.byCat.get("staff")).toBe(225); expect([...r.byProg.entries()]).toEqual([["A", 225], ["B", 50]]); expect(r.overLimit).toBeNull();
  });
  it("compares actuals only against lines that have one, and the annual limit", () => {
    const r = evaluate([L({ qty: 1, unit: 100, actual: 120 }), L({ qty: 1, unit: 100 })], 150);
    expect(r.actualTotal).toBe(120); expect(r.variance).toBe(20); expect(r.overLimit).toBe(50); expect(r.hasActual).toBe(true);
  });
  it("counts lines missing a program, an item or a unit cost", () => { expect(evaluate([L({ item: "" }), L({ unit: 0 }), L({})], 0).missing).toBe(2); });
});

describe("totals by need served", () => {
  it("groups line totals by the need text and keeps blanks under a dash", () => {
    const L = (need: string | undefined, unit: number) => ({ ...EMPTY_LINE, prog: "p", item: "i", qty: 1, unit, need });
    const r = evaluate([L("skills", 10), L(" skills ", 5), L(undefined, 7)], 0);
    expect([...r.byNeed.entries()]).toEqual([["skills", 15], ["-", 7]]);
  });
});
