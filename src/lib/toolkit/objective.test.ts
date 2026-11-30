import { describe, it, expect } from "vitest";
import { LEVELS, EMPTY, sentence, checks, isVague, cellLabel, type Draft } from "./objective";
const d: Draft = { ...EMPTY, lvl: "apply", proc: 1, obj: "a checklist to a candidate answer", aud: "the trainee", cond: "at the end of the workshop", deg: "using all items", know: "C" };
describe("objective writer", () => {
  it("has the six categories and 19 processes of the revised taxonomy", () => {
    expect(LEVELS.length).toBe(6); expect(LEVELS.reduce((n, l) => n + l.procs.length, 0)).toBe(19);
    LEVELS.forEach((l) => l.procs.forEach((p) => expect(p.verbs.length).toBeGreaterThan(0)));
  });
  it("builds the sentence in ABCD order", () => {
    expect(sentence(d, false)).toBe("At the end of the workshop, the trainee will be able to implement a checklist to a candidate answer using all items.");
    expect(sentence({ ...d, aud: "المتدرب", cond: "في نهاية الورشة", obj: "قائمة فحص على إجابة", deg: "بكل بنودها" }, true)).toBe("في نهاية الورشة، سيكون المتدرب قادرًا على أن يطبّق قائمة فحص على إجابة بكل بنودها.");
  });
  it("marks missing parts and vague custom verbs", () => {
    expect(checks(EMPTY)).toEqual(["aud", "obj", "cond", "deg"]);
    expect(checks({ ...d, custom: "يفهمُ".replace("ُ", "") })).toEqual(["vague"]);
    expect(isVague("Understand")).toBe(true); expect(isVague("يصنّف")).toBe(false);
  });
  it("names the taxonomy table cell only when a knowledge type is chosen", () => {
    expect(cellLabel(d, false)).toBe("Apply × Procedural knowledge"); expect(cellLabel({ ...d, know: "" }, false)).toBe("");
  });
});
