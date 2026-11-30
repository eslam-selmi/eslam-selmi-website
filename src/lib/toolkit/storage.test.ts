import { describe, it, expect } from "vitest";
import { DEVICE_SAVING_TOOLS, savesOnDevice, SHELL_NOTICE_TOOLS } from "./storage";
import { TOOL_DEFS } from "./registry";
describe("storage list", () => {
  it("lists only real tool ids, once each", () => {
    const ids = new Set(TOOL_DEFS.map((x) => x.id));
    expect(new Set(DEVICE_SAVING_TOOLS).size).toBe(DEVICE_SAVING_TOOLS.length);
    for (const id of DEVICE_SAVING_TOOLS) expect(ids.has(id)).toBe(true);
    for (const id of SHELL_NOTICE_TOOLS) expect(ids.has(id)).toBe(true);
    expect(savesOnDevice("t14")).toBe(false); expect(savesOnDevice("t12")).toBe(true);
  });
});
