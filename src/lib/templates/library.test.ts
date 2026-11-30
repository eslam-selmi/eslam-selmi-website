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
  it("new templates: totals and sample integrity", () => {
    expect(TEMPLATES.length).toBe(7);
    const levels = TEMPLATES.find((x) => x.id === "levels")!, budget = TEMPLATES.find((x) => x.id === "budget")!, intake = TEMPLATES.find((x) => x.id === "intake")!;
    expect(totals("levels", levels.sample.ar).value).toBe(4);
    expect(totals("levels", [levels.sample.ar[0], ["التعلم", "", "", "", ""]]).value).toBe(1);
    expect(totals("budget", budget.sample.en).value).toBe(50); // (4200+1500+450+800) - (4000+1500+600+800)
    expect(totals("budget", []).value).toBe(0);
    expect(totals("intake", intake.sample.ar).value).toBe(3);
    for (const x of TEMPLATES) {
      expect(x.sample.ar.length).toBe(x.sample.en.length);
      for (const r of [...x.sample.ar, ...x.sample.en]) expect(r.length).toBe(x.cols.length);
      expect(x.gAr.length).toBeGreaterThan(40); expect(x.gEn.length).toBeGreaterThan(40);
      expect(x.sAr.length).toBeGreaterThan(20); expect(x.sEn.length).toBeGreaterThan(20);
    }
  });
  it("Excel budget has a live variance formula", async () => {
    const budget = TEMPLATES.find((x) => x.id === "budget")!;
    const buf = await buildWorkbook({ company: "شركة المثال" }, [sheetFor(budget, true, budget.sample.ar)]);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
    expect((ws.getCell("D8").value as any).formula).toContain("SUM(D4:D7)-SUM(C4:C7)");
    expect(ws.getCell("A8").value).toBe("الفرق: فعلي ناقص مخطط");
  });
  it("Excel intake counts requests with a live formula", async () => {
    const intake = TEMPLATES.find((x) => x.id === "intake")!;
    const buf = await buildWorkbook({ company: "Acme" }, [sheetFor(intake, false, intake.sample.en)]);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
    expect((ws.getCell("F7").value as any).formula).toContain("COUNTA(A4:A6)");
    expect(ws.views[0].rightToLeft).toBe(false);
  });
});
