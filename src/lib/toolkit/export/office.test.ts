import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { buildDeck, buildWorkbook, splitText, splitLongRows, textLines, MAX_CELL_LINES } from "./office";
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

describe("long text in workbooks", () => {
  const norm = (x: string) => x.replace(/\s+/g, " ").trim();
  const arLong = "نص طويل تجريبي لاختبار التصدير. ".repeat(200); const enLong = "Long sample text for the export test. ".repeat(200);
  it("splitText keeps every character and each chunk fits one Excel row", () => {
    for (const t of [arLong, enLong, "سطر\n".repeat(60), "x".repeat(5000)]) {
      const chunks = splitText(t, 90); expect(chunks.length).toBeGreaterThan(1);
      chunks.forEach((c) => expect(textLines(c, 90)).toBeLessThanOrEqual(MAX_CELL_LINES));
      if (/\s/.test(t)) expect(norm(chunks.join(" "))).toBe(norm(t)); else expect(chunks.join("")).toBe(t);
    }
    expect(splitText("short", 90)).toEqual(["short"]);
  });
  it("a very long cell continues on extra rows and keeps the other cells on the first", () => {
    const rows = splitLongRows([["Section", enLong], ["Short", "ok"]], 2, [28, 90]);
    expect(rows.length).toBeGreaterThan(3); expect(rows[0][0]).toBe("Section"); expect(rows[1][0]).toBe("Section (cont.)"); expect(rows[1][1]).not.toBe("");
    expect(rows[rows.length - 1]).toEqual(["Short", "ok"]);
  });
  for (const [lang, rtl, long] of [["AR", true, arLong], ["EN", false, enLong]] as const) {
    it(`${lang}: long title wraps with a taller row, short title stays one line, long body text is complete and no row passes 409`, async () => {
      const mk = async (title: string, body: string) => { const buf = await buildWorkbook({ company: "" }, [{ name: "T", rtl, title, header: ["A", "B"], rows: [["x", body]], widths: [28, 90] }]); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); return wb.worksheets[0]; };
      const a = await mk(long.slice(0, 900), long); const b = await mk("Short title", "short");
      expect(a.getCell("A2").alignment?.wrapText).toBe(true); expect(Number(a.getRow(2).height)).toBeGreaterThan(60); expect(Number(a.getRow(2).height)).toBeLessThanOrEqual(409);
      expect(Number(b.getRow(2).height)).toBe(22); expect(b.getCell("A2").value).toBe("Short title");
      expect(a.getCell("A2").value).toBe(long.slice(0, 900));
      let body = ""; a.eachRow((r, n) => { if (n >= 4) { expect(Number(r.height ?? 15)).toBeLessThanOrEqual(409); body += " " + String(r.getCell(2).value ?? ""); } });
      expect(norm(body)).toBe(norm(long));
    });
  }
  for (const [lang, rtl, long] of [["AR", true, arLong], ["EN", false, enLong]] as const) {
    it(`${lang}: a title too long for one title row is shown in part with a mark and kept whole in the first table rows`, async () => {
      const title = long.repeat(2).trim(); // far over one title row
      const buf = await buildWorkbook({ company: "" }, [{ name: "T", rtl, title, header: ["A", "B"], rows: [["x", "y"]], widths: [28, 90] }]);
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
      expect(Number(ws.getRow(2).height)).toBeLessThanOrEqual(409); expect(String(ws.getCell("A2").value).endsWith("…")).toBe(true);
      let full = ""; let last: unknown[] = []; ws.eachRow((r, n) => { if (n >= 4) { const a = String(r.getCell(1).value ?? ""); expect(Number(r.height ?? 15)).toBeLessThanOrEqual(409); if (a === (rtl ? "العنوان الكامل" : "Full title") || a.endsWith(rtl ? "(تابع)" : "(cont.)")) full += " " + String(r.getCell(2).value ?? ""); last = [r.getCell(1).value, r.getCell(2).value]; } });
      expect(norm(full)).toBe(norm(title)); expect(last).toEqual(["x", "y"]);
    });
  }
  it("formulas keep pointing at their own record after rows move down, in AR and EN workbooks", async () => {
    for (const rtl of [false, true]) {
      const note = (rtl ? "ملاحظة طويلة تجريبية. " : "Long sample note. ").repeat(150);
      const buf = await buildWorkbook({ company: "" }, [{ name: "M", rtl, title: "T", header: ["Item", "Qty", "Price", "Total", "Note"], rows: [["A", 10, 2.5, { formula: "B4*C4" }, note], ["B", 5, 4, { formula: "B5*C5" }, "ok"], ["C", 7, 1.5, { formula: "B6*C6" }, note], ["Sum", { formula: "SUM(B4:B6)" }, "", { formula: "SUM(D4:D6)" }, "LOG10(B4) \"B5\""]], widths: [18, 8, 8, 10, 60] }]);
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws = wb.worksheets[0];
      const rowOf = (name: string) => { let r = 0; ws.eachRow((row, n) => { if (row.getCell(1).value === name) r = n; }); return r; };
      const rb = rowOf("B"), rc = rowOf("C"), rs = rowOf("Sum"); const ra = rowOf("A");
      expect(rb).toBeGreaterThan(ra + 1);
      expect((ws.getCell(`D${rb}`).value as any).formula).toBe(`B${rb}*C${rb}`);
      expect((ws.getCell(`D${rc}`).value as any).formula).toBe(`B${rc}*C${rc}`);
      expect((ws.getCell(`D${ra}`).value as any).formula).toBe(`B${ra}*C${ra}`);
      expect((ws.getCell(`B${rs}`).value as any).formula).toBe(`SUM(B${ra}:B${rc})`);
      expect((ws.getCell(`D${rs}`).value as any).formula).toBe(`SUM(D${ra}:D${rc})`);
      expect(String(ws.getCell(`E${rs}`).value)).toBe('LOG10(B4) "B5"');
    }
  });
});

