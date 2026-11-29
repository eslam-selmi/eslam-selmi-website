// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import ImpactPlanner from "./ImpactPlanner";
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "en", dir: "ltr" }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
describe("ImpactPlanner UI", () => {
  it("is empty first, then the example fills the plan and timeline", async () => {
    const host = document.createElement("div"); document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(<ImpactPlanner />); });
    expect(host.querySelector("[data-testid=plan-empty]")).not.toBeNull();
    expect(host.querySelector("[data-testid=plan-text]")!.textContent).toContain("required fields");
    await act(async () => { (Array.from(host.querySelectorAll("button")).find((b) => b.textContent!.includes("example")) as HTMLButtonElement).click(); });
    expect(host.querySelector("[data-testid=plan-empty]")).toBeNull();
    const txt = host.querySelector("[data-testid=plan-text]")!.textContent!;
    expect(txt).toContain("Level 3 Behavior"); expect(txt).toContain("60 days after training ends");
    expect(host.querySelectorAll("ol li").length).toBe(4);
    await act(async () => { root.unmount(); });
  });
});
