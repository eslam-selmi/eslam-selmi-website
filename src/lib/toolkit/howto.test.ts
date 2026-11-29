import { describe, it, expect } from "vitest";
import { HOWTO } from "./howto";
import { TOOL_DEFS } from "./registry";
import { IMPLEMENTED } from "@/components/toolkit/implemented";
describe("guide how-to", () => {
  it("has an entry for every tool that opens", () => {
    const missing = TOOL_DEFS.filter((d) => d.id in IMPLEMENTED && !HOWTO[d.id]).map((d) => d.id);
    expect(missing).toEqual([]);
  });
  it("has no entry for a tool that does not open", () => {
    expect(Object.keys(HOWTO).filter((id) => !(id in IMPLEMENTED))).toEqual([]);
  });
  it("has ordered steps, a worked example and a named source in both languages", () => {
    for (const [id, h] of Object.entries(HOWTO)) {
      expect(h.steps.ar.length, id).toBeGreaterThanOrEqual(3);
      expect(h.steps.ar.length, id).toBe(h.steps.en.length);
      expect(h.example.ar.length, id).toBeGreaterThan(40);
      expect(h.example.en.length, id).toBeGreaterThan(40);
      expect(h.source.ar && h.source.en, id).toBeTruthy();
    }
  });
});
