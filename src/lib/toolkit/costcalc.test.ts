import { describe, it, expect } from "vitest";
import { EMPTY_PRICE, EMPTY_TURNOVER, PRICE_SAMPLE, TURNOVER_SAMPLE, computePrice, computeTurnover } from "./costcalc";
describe("program price floor", () => {
  it("sample: 22 hours x 100 + 500 = 2700, margin 20 percent of price gives 3375, 337.5 each for 10", () => {
    expect(computePrice(PRICE_SAMPLE)).toMatchObject({ hours: 22, labour: 2200, base: 2700, price: 3375, perPerson: 337.5 });
  });
  it("margin is a share of price, not a markup: base 800 at 20 gives 1000", () => { expect(computePrice({ ...EMPTY_PRICE, delivery: "8", rate: "100", margin: "20" }).price).toBe(1000); });
  it("counterexamples: margin 100 or more, no hours, no rate or a negative number give no price and say why", () => {
    expect(computePrice({ ...PRICE_SAMPLE, margin: "100" })).toMatchObject({ price: null, issues: ["margin-100"] });
    expect(computePrice({ ...PRICE_SAMPLE, prep: "", delivery: "", followup: "" }).price).toBeNull();
    expect(computePrice({ ...PRICE_SAMPLE, rate: "" }).price).toBeNull();
    expect(computePrice({ ...PRICE_SAMPLE, direct: "-5" }).issues).toContain("direct");
  });
  it("zero margin gives the base cost, Arabic-Indic digits parse, no people gives no per person price", () => {
    expect(computePrice({ ...PRICE_SAMPLE, margin: "0" }).price).toBe(2700); expect(computePrice({ ...PRICE_SAMPLE, rate: "١٠٠" }).base).toBe(2700); expect(computePrice({ ...PRICE_SAMPLE, people: "" }).perPerson).toBeNull();
  });
});
describe("turnover cost", () => {
  it("sample: 23000 per departure, 5 a year is 115000, 5 of 60 is 8.3 percent", () => { expect(computeTurnover(TURNOVER_SAMPLE)).toMatchObject({ perDeparture: 23000, annual: 115000, ratePct: 8.3 }); });
  it("empty gives nothing; a bad number is flagged and not counted; zero headcount gives no rate", () => {
    expect(computeTurnover(EMPTY_TURNOVER)).toMatchObject({ perDeparture: 0, annual: null, ratePct: null });
    const r = computeTurnover({ ...TURNOVER_SAMPLE, costs: { ...TURNOVER_SAMPLE.costs, recruit: "abc" } }); expect(r.issues).toEqual(["recruit"]); expect(r.perDeparture).toBe(19000);
    expect(computeTurnover({ ...TURNOVER_SAMPLE, headcount: "0" }).ratePct).toBeNull();
  });
});
