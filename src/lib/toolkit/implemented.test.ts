import { describe, it, expect } from "vitest";
import { TOOL_DEFS } from "./registry";
import { IMPLEMENTED } from "@/components/toolkit/implemented";
describe("ready tools are really implemented", () => {
  it("every ready tool has a component and every component is marked ready", () => {
    const ready = TOOL_DEFS.filter((t) => t.status === "ready").map((t) => t.id).sort();
    expect(Object.keys(IMPLEMENTED).sort()).toEqual(ready);
  });
});
