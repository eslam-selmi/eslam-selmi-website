import { describe, it, expect } from "vitest";
import { TOOL_DEFS } from "./registry";
import { DEFAULT_TOOLKIT, orderedTools, parseToolkit, publicTools, settingOf } from "./config";

describe("tools registry", () => {
  it("holds exactly the 42 researched tools with unique ids and both languages", () => {
    expect(TOOL_DEFS).toHaveLength(42);
    expect(new Set(TOOL_DEFS.map((t) => t.id)).size).toBe(42);
    for (const t of TOOL_DEFS) { expect(t.ar.length).toBeGreaterThan(2); expect(t.en.length).toBeGreaterThan(2); expect(t.descAr).toBeTruthy(); expect(t.descEn).toBeTruthy(); }
  });
  it("marks 40 and 42 as needing research first", () => {
    expect(TOOL_DEFS.filter((t) => t.needsResearch).map((t) => t.n)).toEqual([40, 42]);
  });
});
describe("tools config", () => {
  it("defaults: visible and free, nothing saved", () => {
    expect(parseToolkit(null)).toBe(DEFAULT_TOOLKIT);
    expect(settingOf(DEFAULT_TOOLKIT, "t7")).toEqual({ visible: true, access: "free" });
  });
  it("ignores unknown ids and bad values", () => {
    const c = parseToolkit({ settings: { nope: { visible: false }, t7: { visible: false, access: "gold" } }, order: ["t9", "zzz", "t9"] });
    expect(Object.keys(c.settings)).toEqual(["t7"]);
    expect(c.settings["t7"]).toEqual({ visible: false, access: "free" });
    expect(c.order).toEqual(["t9"]);
  });
  it("puts saved order first then the rest", () => {
    const ids = orderedTools({ settings: {}, order: ["t3", "t1"] }).map((t) => t.id);
    expect(ids.slice(0, 3)).toEqual(["t3", "t1", "t2"]);
    expect(ids).toHaveLength(42);
  });
  it("never shows planned tools to visitors", () => {
    expect(publicTools(DEFAULT_TOOLKIT).every((t) => t.status === "ready")).toBe(true);
  });
});
