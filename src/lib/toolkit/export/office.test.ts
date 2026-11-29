import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { buildDeck, buildWorkbook } from "./office";
describe("office exports", () => {
  it("workbook keeps company, RTL, Arabic text and formulas", async () => {
    const buf = await buildWorkbook({ company: "شركة المثال" }, [{ name: "تقييم", rtl: true, title: "الدرجة الموزونة", header: ["الهدف", "الوزن", "التحقق", "المساهمة"], rows: [["جودة", 50, 90, { formula: "B4*C4/100" }], ["نهائي", { formula: "SUM(B4:B4)" }, "", ""]] }]);
    const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
    expect(ws.name).toBe("تقييم"); expect(ws.views[0].rightToLeft).toBe(true);
    expect(ws.getCell("A1").value).toBe("شركة المثال"); expect(ws.getCell("A4").value).toBe("جودة");
    expect((ws.getCell("D4").value as any).formula).toBe("B4*C4/100");
  });
  it("deck has one slide per spec, Arabic title and company footer", async () => {
    const buf = await buildDeck({ company: "Acme Co" }, true, [{ title: "خطة التدريب", bullets: ["الهدف", "المدة"] }, { title: "جدول", table: { header: ["أ", "ب"], rows: [["1", "2"]] } }]);
    const zip = await JSZip.loadAsync(buf);
    const slides = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f));
    expect(slides.length).toBe(2);
    const t2 = await zip.file("ppt/slides/slide2.xml")!.async("string");
    expect(t2.indexOf("ب\u200F<")).toBeLessThan(t2.indexOf("أ\u200F<")); // RTL: last column first in file order, so the first column shows on the right
    const x = await zip.file("ppt/slides/slide1.xml")!.async("string");
    expect(x).toContain("خطة التدريب"); expect(x).toContain("Acme Co"); expect(x).toContain('rtl="1"');
  });
});
