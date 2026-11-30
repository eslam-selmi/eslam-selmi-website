import { describe, expect, it } from "vitest";
import { EMPTY_REQ, EXAMPLE_REQ, FORMATS, TYPE_LABEL, requestHasErrors, requestRows, requestText, validateRequest } from "./needsRequest";

describe("corporate needs request (t37)", () => {
  it("covers the three request types", () => {
    expect(Object.keys(TYPE_LABEL).sort()).toEqual(["design", "measurement", "training"]);
  });

  it("empty form needs name, email, situation and outcome", () => {
    const issues = validateRequest(EMPTY_REQ);
    for (const field of ["name", "email", "situation", "outcome"]) {
      expect(issues.some((i) => i.field === field && i.level === "error")).toBe(true);
    }
  });

  it("rejects a malformed email and a bad learner count", () => {
    const f = { ...EXAMPLE_REQ, email: "not-an-email", learners: "3.5" };
    const issues = validateRequest(f);
    expect(issues.some((i) => i.field === "email" && i.level === "error")).toBe(true);
    expect(issues.some((i) => i.field === "learners" && i.level === "error")).toBe(true);
  });

  it("measurement type with empty measurement field is an error", () => {
    const f = { ...EXAMPLE_REQ, type: "measurement" as const, measure: "" };
    expect(requestHasErrors(validateRequest(f))).toBe(true);
  });

  it("example passes with no errors", () => {
    expect(requestHasErrors(validateRequest(EXAMPLE_REQ))).toBe(false);
  });

  it("brief text carries the type, requester and impact sections", () => {
    const txt = requestText(EXAMPLE_REQ, true);
    expect(txt).toContain("تدريب");
    expect(txt).toContain("سارة العتيبي");
    expect(txt).toContain("الأثر العملي");
    expect(txt).toContain(EXAMPLE_REQ.outcome);
    const en = requestText(EXAMPLE_REQ, false);
    expect(en).toContain("Training");
    expect(en).toContain("Business impact");
  });

  it("omits empty optional fields from the brief", () => {
    const f = { ...EXAMPLE_REQ, budget: "" };
    expect(requestText(f, true)).not.toContain("الميزانية");
  });

  it("export rows span the three sections", () => {
    const rows = requestRows(EXAMPLE_REQ, true);
    expect(rows.some((r) => r[0] === "مقدم الطلب")).toBe(true);
    expect(rows.some((r) => r[0] === "تفاصيل الطلب")).toBe(true);
    expect(rows.some((r) => r[0] === "الأثر العملي")).toBe(true);
    expect(rows.length).toBe(18);
  });

  it("format options are bilingual", () => {
    expect(FORMATS.length).toBeGreaterThanOrEqual(4);
    for (const f of FORMATS) { expect(f.ar.length).toBeGreaterThan(3); expect(f.en.length).toBeGreaterThan(3); }
  });
});
