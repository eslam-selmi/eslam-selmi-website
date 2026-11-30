import { describe, it, expect } from "vitest";
import { TOOL_DEFS } from "./registry";
import { DEFAULT_TOOLKIT, orderedTools, parseToolkit, publicTools, settingOf } from "./config";

describe("tools registry", () => {
  it("holds exactly the 42 researched tools with unique ids and both languages", () => {
    expect(TOOL_DEFS).toHaveLength(42);
    expect(new Set(TOOL_DEFS.map((t) => t.id)).size).toBe(42);
    for (const t of TOOL_DEFS) { expect(t.ar.length).toBeGreaterThan(2); expect(t.en.length).toBeGreaterThan(2); expect(t.descAr).toBeTruthy(); expect(t.descEn).toBeTruthy(); }
  });
  it("marks only 40 as still needing research (42 was researched and built)", () => {
    expect(TOOL_DEFS.filter((t) => t.needsResearch).map((t) => t.n)).toEqual([40]);
  });
});
describe("tools config", () => {
  it("defaults: visible and free, nothing saved", () => {
    expect(parseToolkit(null)).toBe(DEFAULT_TOOLKIT);
    expect(settingOf(DEFAULT_TOOLKIT, "t7")).toEqual({ visible: true, access: "free" });
  });
  it("ignores unknown ids and bad values", () => {
    const c = parseToolkit({ settings: { nope: { visible: false }, t7: { visible: false, access: "gold" } }, order: ["t16", "zzz", "t16"] });
    expect(Object.keys(c.settings)).toEqual(["t7"]);
    expect(c.settings["t7"]).toEqual({ visible: false, access: "free" });
    expect(c.order).toEqual(["t16"]);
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
import { effectiveState, hubTools, priceLabel } from "./config";
describe("tools states and prices", () => {
  it("hub lists all 42 by default and planned tools are coming soon", () => {
    const l = hubTools(DEFAULT_TOOLKIT);
    expect(l).toHaveLength(42);
    for (const t of l) if (t.status !== "ready") expect(effectiveState(DEFAULT_TOOLKIT, t)).toBe("coming_soon");
  });
  it("a planned tool cannot be forced open", () => {
    const c = parseToolkit({ settings: { t40: { state: "open" } } });
    const syntheticPlanned = { ...TOOL_DEFS.find((t) => t.id === "t40")!, status: "planned" as const };
    expect(effectiveState(c, syntheticPlanned)).toBe("coming_soon");
  });
  it("ready tool respects admin state, default open", () => {
    const t7 = TOOL_DEFS.find((t) => t.id === "t7")!;
    expect(effectiveState(DEFAULT_TOOLKIT, t7)).toBe("open");
    expect(effectiveState(parseToolkit({ settings: { t7: { state: "closed" } } }), t7)).toBe("closed");
  });
  it("price is never invented", () => {
    expect(priceLabel({ visible: true, access: "free" }).kind).toBe("free");
    expect(priceLabel({ visible: true, access: "paid" }).kind).toBe("unpriced");
    expect(priceLabel({ visible: true, access: "paid", price: 50 })).toEqual({ kind: "priced", text: "50" });
    expect(priceLabel({ visible: true, access: "paid", price: 50, currency: "SAR" }).text).toBe("50 SAR");
  });
  it("hidden tools leave the hub and bad price is dropped", () => {
    const c = parseToolkit({ settings: { t3: { visible: false }, t7: { price: -4, state: "weird" } } });
    expect(hubTools(c)).toHaveLength(41);
    expect(c.settings["t7"]).toEqual({ visible: true, access: "free" });
  });
});
