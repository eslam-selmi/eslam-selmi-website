// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import KpiDesigner from "./KpiDesigner";
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "en", dir: "ltr" }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
describe("KpiDesigner UI", () => {
  it("renders, loads the example and shows a card", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(<KpiDesigner />); });
    const before = host.textContent!.length;
    const btn = Array.from(host.querySelectorAll("button")).find((b) => /example/i.test(b.textContent!)) as HTMLButtonElement;
    expect(btn).toBeTruthy();
    await act(async () => { btn.click(); });
    expect(host.textContent!.length).toBeGreaterThan(before);
    expect(Array.from(host.querySelectorAll("input")).some((i) => (i as HTMLInputElement).value.length > 3)).toBe(true);
    await act(async () => { root.unmount(); });
  });
  it("prefills from the metrics library and names the source", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(<KpiDesigner />); });
    const sel = host.querySelector("[data-testid=kpi-lib-pick]") as HTMLSelectElement;
    expect(sel).toBeTruthy();
    await act(async () => {
      sel.value = "participation";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const inputs = Array.from(host.querySelectorAll("input")) as HTMLInputElement[];
    expect(inputs.some((i) => i.value === "Training participation rate")).toBe(true);
    expect(host.textContent).toContain("World Bank");
    await act(async () => { root.unmount(); });
  });
});
