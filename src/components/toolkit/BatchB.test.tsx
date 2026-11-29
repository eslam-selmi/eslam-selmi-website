// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import WeightedScore from "./WeightedScore";
import PriorityMatrix from "./PriorityMatrix";
import ProgramSchedule from "./ProgramSchedule";
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "en", dir: "ltr" }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
function type(el: HTMLInputElement, v: string) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!; set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); }
async function mount(C: any) { const host = document.createElement("div"); document.body.appendChild(host); const root = createRoot(host); await act(async () => { root.render(<C />); }); return host; }
const clickText = async (host: HTMLElement, txt: string) => { const b = [...host.querySelectorAll("button")].find((x) => x.textContent?.includes(txt))!; await act(async () => { b.click(); }); };
describe("batch B tools", () => {
  it("weighted: example gives 87% and Good", async () => {
    const h = await mount(WeightedScore);
    expect(h.textContent).toContain("Enter goals and weights");
    await clickText(h, "Try an example");
    expect(h.textContent).toContain("87%"); // (50*90+30*100+20*60)/100
    expect(h.textContent).toContain("Good");
  });
  it("weighted: bad weight blocks score and says why", async () => {
    const h = await mount(WeightedScore);
    await act(async () => { type(h.querySelector('input[aria-label="Weight 1"]') as HTMLInputElement, "abc"); type(h.querySelector('input[aria-label="Achieved 1"]') as HTMLInputElement, "50"); });
    expect(h.textContent).toContain("Weight in row 1");
  });
  it("matrix: example places tasks in the four boxes", async () => {
    const h = await mount(PriorityMatrix);
    await clickText(h, "Try an example");
    const box = (name: string) => h.querySelector(`section[aria-label="${name}"]`)!.textContent!;
    expect(box("Do now")).toContain("Prepare the course report");
    expect(box("Schedule")).toContain("Design next year's course");
    expect(box("Delegate")).toContain("Answer a general email");
    expect(box("Drop or defer")).toContain("Tidy old files");
  });
  it("schedule: 12h, 6h/day, 90 min sessions = 8 sessions, 2 days", async () => {
    const h = await mount(ProgramSchedule);
    await clickText(h, "Try an example");
    expect(h.textContent).toContain("2 days");
    expect(h.textContent).toMatch(/Sessions8/);
    expect(h.textContent).toMatch(/Sessions per day \(max\)4/);
    expect(h.textContent).toContain("Session 1: 09:00 - 10:30");
    expect(h.textContent).toContain("Session 2: 10:45 - 12:15");
    expect(h.textContent).toContain("Day 2");
  });
});
