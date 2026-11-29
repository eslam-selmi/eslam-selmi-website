/** Office exports for the template library. Built in the browser, nothing is uploaded. Heavy libraries load only when a file is built. */
export type Brand = { company: string; logoDataUrl?: string };
export type SheetCell = string | number | { formula: string };
export type SheetSpec = { name: string; rtl: boolean; title: string; header: string[]; rows: SheetCell[][]; widths?: number[] };
export type SlideSpec = { title: string; bullets?: string[]; table?: { header: string[]; rows: string[][] } };

const NAVY = "0B2A4A";
const TEAL = "5EEAD4";

export async function buildWorkbook(brand: Brand, sheets: SheetSpec[]): Promise<ArrayBuffer> {
  const ExcelJS = (await import("exceljs/dist/exceljs.min.js")).default as typeof import("exceljs");
  const wb = new ExcelJS.Workbook();
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.name.slice(0, 31), { views: [{ rightToLeft: s.rtl, state: "frozen", ySplit: 3 }], pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    const cols = s.header.length;
    ws.mergeCells(1, 1, 1, cols);
    ws.getCell(1, 1).value = brand.company || "";
    ws.getCell(1, 1).font = { name: "Arial", bold: true, size: 16, color: { argb: `FF${NAVY}` } };
    ws.mergeCells(2, 1, 2, cols);
    ws.getCell(2, 1).value = s.title;
    ws.getCell(2, 1).font = { name: "Arial", size: 12, color: { argb: "FF555555" } };
    const h = ws.getRow(3);
    s.header.forEach((t, i) => { const c = h.getCell(i + 1); c.value = t; c.font = { name: "Arial", bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${NAVY}` } }; c.alignment = { horizontal: s.rtl ? "right" : "left", vertical: "middle", wrapText: true }; });
    s.rows.forEach((r) => { const row = ws.addRow(r.map((v) => (typeof v === "object" ? { formula: v.formula } : v))); row.alignment = { vertical: "top", wrapText: true, horizontal: s.rtl ? "right" : "left" }; row.eachCell((c) => { c.font = { name: "Arial", size: 11 }; }); });
    ws.columns.forEach((c, i) => { c.width = s.widths?.[i] ?? 22; });
    // Row height from the text length, so wrapped cells are never cut off or overlapped (formulas count as one line).
    s.rows.forEach((r, ri) => { const lines = Math.max(1, ...r.map((v, i) => (typeof v === "string" ? Math.ceil(v.length / Math.max(6, (s.widths?.[i] ?? 22) * 1.05)) : 1))); if (lines > 1) ws.getRow(4 + ri).height = 15 * lines; });
    ws.pageSetup.printTitlesRow = "3:3";
  }
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

export async function buildDeck(brand: Brand, rtl: boolean, slides: SlideSpec[]): Promise<ArrayBuffer> {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const p = new PptxGenJS();
  p.layout = "LAYOUT_16x9"; p.rtlMode = rtl;
  const align: "left" | "right" = rtl ? "right" : "left";
  const font = "Arial";
  slides.forEach((sl) => {
    const s = p.addSlide(); s.background = { color: "FFFFFF" };
    s.addShape("rect", { x: 0, y: 0, w: 10, h: 0.9, fill: { color: NAVY } });
    s.addText(sl.title, { x: 0.4, y: 0.1, w: 7.6, h: 0.7, fontSize: 24, bold: true, color: "FFFFFF", align, fontFace: font, rtlMode: rtl });
    if (brand.logoDataUrl) s.addImage({ data: brand.logoDataUrl, x: rtl ? 0.3 : 8.6, y: 0.15, w: 1.1, h: 0.6, sizing: { type: "contain", w: 1.1, h: 0.6 } });
    let y = 1.2;
    if (sl.bullets?.length) { s.addText(sl.bullets.map((b) => ({ text: b, options: { bullet: true, breakLine: true } })), { x: 0.5, y, w: 9, h: 3.6, fontSize: 16, color: "222222", align, fontFace: font, rtlMode: rtl, valign: "top" }); y += 3.7; }
    if (sl.table) {
      const ord = <T,>(a: T[]) => (rtl ? [...a].reverse() : a); // pptxgenjs lays tables out left to right, so reverse the columns for Arabic
      const head = ord(sl.table.header).map((t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: NAVY }, align } }));
      const body = sl.table.rows.map((r) => ord(r).map((t) => ({ text: t, options: { align } })));
      s.addTable([head, ...body], { x: 0.5, y, w: 9, fontSize: 12, fontFace: font, border: { type: "solid", pt: 0.5, color: "CCCCCC" } });
    }
    s.addText(brand.company || "", { x: rtl ? 3.6 : 0.4, y: 5.15, w: 6, h: 0.35, fontSize: 10, color: "666666", align, fontFace: font, rtlMode: rtl });
    s.addShape("rect", { x: 0, y: 5.55, w: 10, h: 0.075, fill: { color: TEAL } });
  });
  return (await p.write({ outputType: "arraybuffer" })) as ArrayBuffer;
}
