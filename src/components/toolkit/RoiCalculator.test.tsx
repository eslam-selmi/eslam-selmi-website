// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import RoiCalculator from "./RoiCalculator";
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "en", dir: "ltr" }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
function type(el: HTMLInputElement, v: string) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!; set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); }
describe("RoiCalculator UI", () => {
  it("shows empty state, then the published example result", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(<RoiCalculator />); });
    expect(host.querySelector("[data-testid=roi-empty]")).not.toBeNull();
    const inputs = Array.from(host.querySelectorAll("input")) as HTMLInputElement[];
    // order: participants, 7 costs (design, delivery, materials,...), benefits, isolation
    await act(async () => { type(inputs[0], "25"); type(inputs[2], "60000"); type(inputs[3], "28000"); type(inputs[8], "230000"); type(inputs[9], "100"); });
    expect(host.querySelector("[data-testid=roi-bcr]")!.textContent).toBe("2.61");
    expect(host.querySelector("[data-testid=roi-pct]")!.textContent).toBe("161.36%");
    await act(async () => { root.unmount(); });
  });
});
