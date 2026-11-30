import { describe, expect, it } from "vitest";
import { EMPTY_PULSE, EXAMPLE_PULSE, PULSE_DIMS, band, defaultQuestions, pulseHasErrors, pulseResultsText, pulseRows, pulseStats, pulseSurveyText, validatePulse } from "./engagementPulse";

describe("engagement pulse (t33)", () => {
  it("has exactly five dimensions with our own wording", () => {
    expect(PULSE_DIMS).toHaveLength(5);
    for (const d of PULSE_DIMS) {
      expect(d.qAr.length).toBeGreaterThan(10);
      expect(d.qEn.length).toBeGreaterThan(10);
    }
  });

  it("empty form needs a team and has no tally errors", () => {
    const issues = validatePulse(EMPTY_PULSE);
    expect(issues.some((i) => i.field === "team" && i.level === "error")).toBe(true);
    expect(issues.some((i) => i.field === "counts")).toBe(false);
  });

  it("requires all five questions to stay filled", () => {
    const f = { ...EXAMPLE_PULSE, questions: ["أ", "ب", "", "د", "هـ"] as typeof EXAMPLE_PULSE.questions };
    const issues = validatePulse(f);
    expect(issues.some((i) => i.field === "questions" && i.level === "error")).toBe(true);
  });

  it("rejects partial tallies and non-numeric counts", () => {
    const partial = { ...EXAMPLE_PULSE, counts: [["0", "1", "2", "0", "0"], ["0", "0", "0", "0", "0"], ["0", "0", "0", "0", "0"], ["0", "0", "0", "0", "0"], ["0", "0", "0", "0", "0"]] as typeof EXAMPLE_PULSE.counts };
    expect(pulseHasErrors(validatePulse(partial))).toBe(true);
    const bad = { ...EXAMPLE_PULSE, counts: EXAMPLE_PULSE.counts.map((r, i) => (i === 0 ? ["x", "0", "0", "0", "0"] : r)) as typeof EXAMPLE_PULSE.counts };
    expect(validatePulse(bad).some((i) => i.field === "counts" && i.level === "error")).toBe(true);
  });

  it("computes means correctly", () => {
    const f = { ...EXAMPLE_PULSE, counts: [["0", "0", "0", "0", "2"], ["0", "0", "0", "0", "0"], ["0", "0", "0", "0", "0"], ["0", "0", "0", "0", "0"], ["0", "0", "0", "0", "0"]] as typeof EXAMPLE_PULSE.counts };
    // partial tally is a validation error but the math stays well-defined
    const s = pulseStats(f);
    expect(s.per[0].n).toBe(2);
    expect(s.per[0].mean).toBe(5);
    expect(s.per[1].mean).toBeNull();
  });

  it("example tallies twelve respondents with an overall mean in range", () => {
    const s = pulseStats(EXAMPLE_PULSE);
    expect(s.per[0].n).toBe(12);
    expect(s.overall).not.toBeNull();
    expect(s.overall!).toBeGreaterThan(1);
    expect(s.overall!).toBeLessThan(5);
    expect(pulseHasErrors(validatePulse(EXAMPLE_PULSE))).toBe(false);
  });

  it("survey text lists the five questions and the scale", () => {
    const txt = pulseSurveyText(EXAMPLE_PULSE, true);
    expect(txt).toContain(EXAMPLE_PULSE.team);
    expect(txt.split("\n").filter((l) => /^\d\./.test(l))).toHaveLength(5);
    const en = pulseSurveyText(EXAMPLE_PULSE, false);
    expect(en).toContain("1 to 5");
  });

  it("results text reads means and names the lowest dimension", () => {
    const txt = pulseResultsText(EXAMPLE_PULSE, true);
    expect(txt).toContain("المتوسط العام");
    expect(txt).toContain("أدنى بُعد");
    expect(txt).toContain("عتباتنا المقترحة");
  });

  it("results text without tally says answers are gathered outside", () => {
    const f = { ...EMPTY_PULSE, team: "فريق" };
    expect(pulseResultsText(f, true)).toContain("خارج الأداة");
  });

  it("bands follow our thresholds", () => {
    expect(band(4.2, true)).toBe("مريح");
    expect(band(3.4, true)).toBe("يحتاج متابعة");
    expect(band(2.1, true)).toBe("أولوية عمل");
  });

  it("export rows include questions and tally sections", () => {
    const rows = pulseRows(EXAMPLE_PULSE, true);
    expect(rows.length).toBeGreaterThan(8);
    expect(rows.some((r) => r[0] === "المتوسط العام")).toBe(true);
  });

  it("default questions differ from Gallup's item text", () => {
    const qs = defaultQuestions().join(" ");
    expect(qs).not.toContain("I know what is expected of me at work.");
    expect(defaultQuestions()).toHaveLength(5);
  });
});
