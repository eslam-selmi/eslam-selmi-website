import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import { emptySop, SOP_SAMPLE, sopProblems, sopWarnings, sopSheet, sopSheets, sopSlides } from "./sop";
import { buildWorkbook } from "@/lib/toolkit/export/office";
describe("SOP builder", () => {
  it("flags missing name, purpose, scope and steps", () => {
    expect(sopProblems(emptySop(), false).length).toBe(4);
    const s = { ...emptySop(), name: "X", purpose: "P", scope: "S", steps: [{ action: "Do", who: "", when: "", check: "" }] };
    expect(sopProblems(s, false)).toEqual(["Step 1: who is responsible?"]);
  });
  it("warns on missing check points, summary, responsibilities, review date and records without blocking", () => {
    const s = { ...emptySop(), name: "X", purpose: "P", scope: "S", steps: [{ action: "Do", who: "Y", when: "", check: "" }] };
    expect(sopProblems(s, false)).toEqual([]);
    const w = sopWarnings(s, false);
    expect(w.some((x) => x.includes("check point"))).toBe(true);
    expect(w.some((x) => x.includes("summary"))).toBe(true);
    expect(w.some((x) => x.includes("responsibilities"))).toBe(true);
    expect(w.some((x) => x.includes("review date"))).toBe(true);
    expect(w.some((x) => x.includes("records"))).toBe(true);
  });
  it("sample is valid and warning-free", () => {
    expect(sopProblems(SOP_SAMPLE.ar, true)).toEqual([]);
    expect(sopWarnings(SOP_SAMPLE.ar, true)).toEqual([]);
  });
  it("exports an overview sheet and a numbered steps sheet", async () => {
    const sheets = sopSheets(SOP_SAMPLE.ar, true);
    expect(sheets).toHaveLength(2);
    const buf = await buildWorkbook({ company: "X" }, sheets);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
    expect(wb.worksheets).toHaveLength(2);
    const ws = wb.worksheets[1];
    expect(ws.getCell("A4").value).toBe(1); expect(ws.rowCount).toBe(3 + 4); expect(ws.views[0].rightToLeft).toBe(true);
  });
  it("sopSheet stays the steps sheet for the legacy caller", () => {
    expect(sopSheet(SOP_SAMPLE.ar, true).header).toContain("الخطوة");
  });
  it("slides name the related forms and add a definitions slide", () => {
    const sl = sopSlides(SOP_SAMPLE.en, false);
    expect(sl.length).toBe(3); expect(sl[0].bullets!.join(" ")).toContain("Attendance sheet"); expect(sl[1].table!.rows.length).toBe(4);
    expect(sl[2].bullets!.join(" ")).toContain("Records management");
  });
});
