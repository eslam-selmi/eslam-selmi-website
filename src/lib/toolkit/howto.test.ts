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
});
