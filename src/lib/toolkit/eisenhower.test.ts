import { describe, it, expect } from "vitest";
import { groupTasks, quadrantOf } from "./eisenhower";
describe("eisenhower", () => {
  it("maps the four quadrants", () => { expect(quadrantOf({ urgent: true, important: true })).toBe("do"); expect(quadrantOf({ urgent: false, important: true })).toBe("schedule"); expect(quadrantOf({ urgent: true, important: false })).toBe("delegate"); expect(quadrantOf({ urgent: false, important: false })).toBe("drop"); });
  it("groups and skips blank titles", () => { const g = groupTasks([{ id: "1", title: "a", urgent: true, important: true }, { id: "2", title: "  ", urgent: true, important: true }]); expect(g.do.length).toBe(1); expect(g.drop.length).toBe(0); });
});
