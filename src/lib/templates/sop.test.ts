import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import { emptySop, SOP_SAMPLE, sopProblems, sopSheet, sopSlides } from "./sop";
import { buildWorkbook } from "@/lib/toolkit/export/office";
describe("SOP builder", () => {
  it("flags missing name, steps and owners", () => {
    expect(sopProblems(emptySop(), false).length).toBe(2);
    const s = { ...emptySop(), name: "X", steps: [{ action: "Do", who: "", when: "", check: "" }] };
    expect(sopProblems(s, false)).toEqual(["Step 1: who is responsible?"]);
  });
  it("sample is valid and exports to Excel with numbered steps", async () => {
    expect(sopProblems(SOP_SAMPLE.ar, true)).toEqual([]);
    const buf = await buildWorkbook({ company: "X" }, [sopSheet(SOP_SAMPLE.ar, true)]);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
    expect(ws.getCell("A4").value).toBe(1); expect(ws.rowCount).toBe(3 + 4); expect(ws.views[0].rightToLeft).toBe(true);
  });
  it("slides name the attached forms from the template library", () => {
    const sl = sopSlides(SOP_SAMPLE.en, false);
    expect(sl.length).toBe(2); expect(sl[0].bullets!.join(" ")).toContain("Attendance sheet"); expect(sl[1].table!.rows.length).toBe(4);
  });
});
