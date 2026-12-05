import { describe, it, expect } from "vitest";
import { CBI_C, CBI_P, CBI_W, GAD7, PATTERN, PHQ9, SLEEP } from "./burnoutData";
import { EMPTY_ANSWERS, applicableSections, bmiOf, computeResult, scale, type Answers } from "./burnout";

const fill = (items: { id: string }[], v: number) => Object.fromEntries(items.map((i) => [i.id, v]));
const base = (over: Partial<Answers> = {}, r: Record<string, number> = {}): Answers => ({ ...EMPTY_ANSWERS, work: 0, clients: false, r: { ...fill(SLEEP, 0), ...r }, conditions: [], flags: [], stress: [], ...over });

describe("CBI scoring (published rules)", () => {
  it("averages item scores and reverses item 7 of the work scale", () => {
    expect(scale(CBI_P, fill(CBI_P, 75), 3)).toBe(75);
    expect(scale(CBI_W, { ...fill(CBI_W, 0), w7: 0 }, 4)).toBe(14.3);
  });
  it("treats too few answers as non-responder", () => {
    expect(scale(CBI_P, { p1: 100, p2: 100 }, 3)).toBeNull();
    expect(scale(CBI_W, { w1: 1, w2: 1, w3: 1 }, 4)).toBeNull();
  });
  it("client scale scores 0 to 100", () => { expect(scale(CBI_C, fill(CBI_C, 100), 3)).toBe(100); });
});
describe("outcomes", () => {
  const lowAll = { ...fill(CBI_P, 0), ...fill(CBI_W, 0), w7: 100, ...fill(PATTERN, 0), e1: 100, e2: 100 };
  it("no burnout when everything is low", () => { expect(computeResult(base({}, lowAll)).outcome).toBe("no_burnout"); });
  it("work burnout when personal, work and another dimension are high and mood is low", () => {
    const r = computeResult(base({}, { ...fill(CBI_P, 75), ...fill(CBI_W, 75), w7: 0, d1: 75, d2: 75, d3: 75, e1: 0, e2: 0, e3: 75, g1: 50, g2: 50 }));
    expect(r.outcome).toBe("burnout"); expect(r.criteria.count).toBe(3);
  });
  it("burnout overlapping mood when PHQ-9 is 10 or more", () => {
    const r = computeResult(base({}, { ...fill(CBI_P, 75), ...fill(CBI_W, 75), d1: 75, d2: 75, ...fill(PHQ9, 2) }));
    expect(r.phq).toBe(18); expect(r.outcome).toBe("burnout_mood");
  });
  it("exhaustion not tied to work", () => {
    const r = computeResult(base({}, { ...fill(CBI_P, 75), ...fill(CBI_W, 0), w7: 100, ...fill(PATTERN, 0), e1: 100, e2: 100 }));
    expect(r.outcome).toBe("not_work");
  });
  it("not working: exhaustion cannot be called work burnout", () => {
    const r = computeResult(base({ work: 3 }, { ...fill(CBI_P, 75) }));
    expect(r.outcome).toBe("not_work"); expect(r.work).toBeNull();
  });
  it("mood first when exhaustion is low but anxiety is high", () => {
    const r = computeResult(base({}, { ...lowAll, ...fill(GAD7, 2) }));
    expect(r.gad).toBe(14); expect(r.outcome).toBe("mood_first");
  });
  it("early signs for moderate exhaustion only", () => {
    const r = computeResult(base({}, { ...lowAll, ...fill(CBI_P, 50), ...fill(CBI_W, 50), w7: 50 }));
    expect(r.outcome).toBe("early_signs");
  });
  it("PHQ-9 item 9 above zero raises the safety flag whatever the outcome", () => {
    const r = computeResult(base({}, { ...lowAll, q9: 1 }));
    expect(r.safety).toBe(true); expect(r.outcome).toBe("no_burnout");
  });
});
describe("physical block", () => {
  it("BMI needs plausible numbers", () => { expect(bmiOf(180, 81)).toBe(25); expect(bmiOf(10, 80)).toBeNull(); expect(bmiOf(undefined, 80)).toBeNull(); });
  it("flags short sleep and red flags", () => {
    const r = computeResult(base({ flags: ["wl"] }, { s1: 0 }));
    expect(r.domains.find((d) => d.id === "sleep")!.st).toBe(2); expect(r.redFlag).toBe(true); expect(r.doctor).toBe(true);
  });
  it("overweight is flagged from height and weight", () => {
    const r = computeResult(base({ height: 170, weight: 95 }));
    expect(r.bmi).toBe(32.9); expect(r.domains.find((d) => d.id === "body")!.st).toBe(2);
  });
  it("sections skip work blocks when not working", () => {
    expect(applicableSections(base({ work: 3 }))).not.toContain("cbiW");
    expect(applicableSections(base({ work: 0, clients: true }))).toContain("cbiC");
  });
});
