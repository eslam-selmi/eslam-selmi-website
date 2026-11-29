import { describe, it, expect } from "vitest";
import { SAMPLE_DECK } from "./sampleDeck";
describe("sample deck", () => {
  it("each situation has 3 choices, exactly one worth 3 points, and reasons in both languages", () => {
    for (const d of SAMPLE_DECK) {
      expect(d.choices.length).toBeGreaterThanOrEqual(3);
      expect(d.choices.filter((c) => c.points === 3).length).toBe(1);
      for (const c of d.choices) { expect(c.whyAr.length).toBeGreaterThan(5); expect(c.whyEn.length).toBeGreaterThan(5); }
    }
    expect(new Set(SAMPLE_DECK.map((d) => d.id)).size).toBe(SAMPLE_DECK.length);
  });
});
