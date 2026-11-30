import { describe, it, expect } from "vitest";
import { FIELDS, missing, rows } from "./proposal";
describe("training proposal", () => {
  it("lists the required sections that are still empty", () => { expect(missing({ client: "A", title: " " })).toContain("title"); expect(missing({ client: "A" })).not.toContain("client"); expect(missing({}).length).toBe(FIELDS.filter((f) => f.need).length); });
  it("builds rows only for filled sections and numbers line lists", () => {
    const r = rows({ client: "X", obj: "a\n\nb" }, false);
    expect(r).toEqual([["Client", "X"], ["Objectives", "1. a\n2. b"]]);
  });
  it("uses Arabic labels", () => { expect(rows({ client: "X" }, true)[0][0]).toBe("العميل"); });
});
