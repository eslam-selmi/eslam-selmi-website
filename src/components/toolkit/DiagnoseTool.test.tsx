// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import DiagnoseTool from "./DiagnoseTool";
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "en", dir: "ltr" }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
describe("DiagnoseTool UI", () => {
  it("starts incomplete, example gives a non-training verdict and a brief", async () => {
    const host = document.createElement("div"); document.body.appendChild(host); const root = createRoot(host);
    await act(async () => { root.render(<DiagnoseTool />); });
    expect(host.querySelector("[data-testid=diag-verdict]")!.textContent).toContain("Answer every question");
    expect(host.querySelector("[data-testid=diag-brief]")).toBeNull();
    await act(async () => { (Array.from(host.querySelectorAll("button")).find((b) => b.textContent!.includes("example")) as HTMLButtonElement).click(); });
    expect(host.querySelector("[data-testid=diag-verdict]")!.textContent).toContain("Not a training problem");
    expect(host.querySelector("[data-testid=diag-brief]")!.textContent).toContain("Unclear expectations");
    await act(async () => { root.unmount(); });
  });
});
