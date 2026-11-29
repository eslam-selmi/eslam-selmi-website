import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { TEMPLATES, totals, sheetFor, slidesFor } from "./library";
import { buildWorkbook, buildDeck } from "@/lib/toolkit/export/office";
describe("template library", () => {
  const plan = TEMPLATES[0], card = TEMPLATES[1];
  it("totals", () => {
    expect(totals("plan", plan.sample.en).value).toBe(5);
    expect(totals("scorecard", card.sample.en).value).toBe(87); // (50*90+30*100+20*60)/100
    expect(totals("scorecard", []).value).toBe(0);
  });
  it("attendance and evaluation totals", () => {
    expect(totals("attendance", TEMPLATES[2].sample.en).value).toBe(66.7);
    expect(totals("evaluation", TEMPLATES[3].sample.en).value).toBe(4.67);
  });
  it("Excel scorecard has live formula and company", async () => {
    const buf = await buildWorkbook({ company: "شركة المثال" }, [sheetFor(card, true, card.sample.ar)]);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
    expect(ws.getCell("A1").value).toBe("شركة المثال"); expect(ws.views[0].rightToLeft).toBe(true);
    expect((ws.getCell("C7").value as any).formula).toContain("SUMPRODUCT(B4:B6,C4:C6)");
    expect(ws.getCell("B4").value).toBe(50);
  });
  it("PowerPoint plan includes the total row", async () => {
    const buf = await buildDeck({ company: "Acme" }, false, slidesFor(plan, false, plan.sample.en));
    const x = await (await JSZip.loadAsync(buf)).file("ppt/slides/slide2.xml")!.async("string");
    expect(x).toContain("Total hours"); expect(x).toContain("Conversation skills");
  });
});
