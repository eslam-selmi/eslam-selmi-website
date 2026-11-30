/** Office exports for the template library. Built in the browser, nothing is uploaded. Heavy libraries load only when a file is built. */
export type Brand = { company: string; logoDataUrl?: string };
export type SheetCell = string | number | { formula: string };
export type SheetSpec = { name: string; rtl: boolean; title: string; header: string[]; rows: SheetCell[][]; widths?: number[] };
export type SlideSpec = { title: string; bullets?: string[]; table?: { header: string[]; rows: string[][] } };


/** Excel stops a row at 409.5 points, so a wrapped cell taller than that is cut off on screen and in print. */
export const MAX_CELL_LINES = 26;
const LINE_PT = 15;
const cellsPerLine = (part: string, width: number) => Math.max(6, width * (/[\u0600-\u06FF]/.test(part) ? 0.8 : 1.05));
export const textLines = (text: string, width: number) => text.split("\n").reduce((n, part) => n + Math.max(1, Math.ceil(part.length / cellsPerLine(part, width))), 0);
/** Cut a long text at line breaks and spaces into chunks that each fit in MAX_CELL_LINES lines. Joining the chunks gives the full text back (no characters are dropped). */
export function splitText(text: string, width: number): string[] {
  if (textLines(text, width) <= MAX_CELL_LINES) return [text];
  const out: string[] = []; let cur = "";
  const flush = () => { if (cur) { out.push(cur); cur = ""; } };
  const push = (seg: string) => { const joined = cur ? cur + "\n" + seg : seg; if (textLines(joined, width) <= MAX_CELL_LINES) cur = joined; else { flush(); cur = seg; } };
  for (const para of text.split("\n")) {
    if (textLines(para, width) <= MAX_CELL_LINES) { push(para); continue; }
    flush(); const cap = Math.floor(cellsPerLine(para, width) * MAX_CELL_LINES) - 2; let rest = para;
    while (rest.length > cap) { let k = rest.lastIndexOf(" ", cap); if (k < cap * 0.5) k = cap; out.push(rest.slice(0, k)); rest = rest.slice(k).replace(/^ /, ""); }
    cur = rest;
  }
  flush(); return out;
}
/** Rows whose text is too tall for one Excel row continue on extra rows; numbers and formulas stay on the first. When the first column is a label that is not itself split, each continuation row repeats it with a "continued" mark so the row stays tied to its record. */
/** Formula syntax the row re-pointing does not handle: sheet-qualified references, whole row or column ranges, and functions that build references. A sheet with any of these is never split, so no formula is rewritten wrongly. */
const UNSUPPORTED_FORMULA = /!|\b\d+:\d+\b|(?<![A-Z0-9$])\$?[A-Z]{1,3}:\$?[A-Z]{1,3}(?![A-Z0-9$])|\b(INDIRECT|OFFSET|ROW|ROWS|INDEX|ADDRESS|CELL|FORMULATEXT)\s*\(/i;
export const hasUnsupportedFormula = (rows: SheetCell[][]) => rows.some((r) => r.some((v) => typeof v === "object" && UNSUPPORTED_FORMULA.test(v.formula.replace(/"[^"]*"/g, '""'))));
export function splitLongRows(rows: SheetCell[][], cols: number, widths?: number[], cont = "(cont.)", lead = 0): SheetCell[][] {
  if (hasUnsupportedFormula(rows)) return rows;
  const out: SheetCell[][] = []; const first: number[] = [];
  for (const r of rows) {
    first.push(out.length);
    const wOf = (i: number) => (r.length === 1 && cols > 1 ? Array.from({ length: cols }, (_, k) => widths?.[k] ?? 22).reduce((a, b) => a + b, 0) : (widths?.[i] ?? 22));
    const parts = r.map((v, i) => (typeof v === "string" ? splitText(v, wOf(i)) : null));
    const n = Math.max(1, ...parts.map((x) => x?.length ?? 1));
    if (n === 1) { out.push(r); continue; }
    for (let k = 0; k < n; k++) out.push(r.map((v, i) => (parts[i] ? (parts[i]![k] ?? (i === 0 && parts[i]!.length === 1 && v ? `${v} ${cont}` : "")) : k === 0 ? v : "")));
  }
  // Formulas name sheet rows (row 4 is the first row after the header). Rows that moved down must be re-pointed, or a total would read the wrong row.
  if (out.length === rows.length) return out;
  const last = rows.length - 1;
  const move = (row: number) => { if (row < 4) return row; const i = row - 4 + lead; return i <= last ? 4 + first[i] : 4 + first[last] + (i - last); };
  const fix = (f: string) => f.split(/("[^"]*")/).map((seg) => (seg.startsWith('"') ? seg : seg.replace(/(?<![A-Za-z0-9_.$])(\$?[A-Z]{1,3})(\$?)(\d+)(?![\d(A-Za-z_])/g, (_m, c: string, d: string, n: string) => `${c}${d}${move(Number(n))}`))).join("");
  return out.map((r) => r.map((v) => (typeof v === "object" ? { formula: fix(v.formula) } : v)));
}
const TITLE_MAX_LINES = 24;
const titleCpl = (part: string, widths: number[], cols: number) => Math.max(6, Array.from({ length: cols }, (_, k) => widths[k] ?? 22).reduce((a, b) => a + b, 0) * (/[\u0600-\u06FF]/.test(part) ? 0.62 : 0.8));
/** A title too long for the 409 pt title row: the title row shows its first part marked with an ellipsis, and the full title goes in the first rows of the table. Nothing is dropped. */
export function fitTitle(title: string, widths: number[], cols: number): { shown: string; full: string | null } {
  const cap = Math.floor(titleCpl(title, widths, cols) * TITLE_MAX_LINES) - 8;
  if (title.length <= cap) return { shown: title, full: null };
  let k = title.lastIndexOf(" ", cap); if (k < cap * 0.5) k = cap;
  return { shown: title.slice(0, k).trimEnd() + " …", full: title };
}
export const titleHeight = (title: string, widths: number[], cols: number) => { const w = Array.from({ length: cols }, (_, k) => widths[k] ?? 22).reduce((a, b) => a + b, 0); const lines = title.split("\n").reduce((n, part) => n + Math.max(1, Math.ceil(part.length / Math.max(6, w * (/[\u0600-\u06FF]/.test(part) ? 0.62 : 0.8)))), 0); return Math.min(409, Math.max(22, 17 * lines)); };

const NAVY = "0B2A4A";
const TEAL = "5EEAD4";

/** Width and height of a PNG or JPEG data URL, read from the file header. Null if unreadable. */
export function imageSize(dataUrl: string): { w: number; h: number } | null {
  try {
    const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1, dataUrl.indexOf(",") + 1 + 60000));
    const b = (i: number) => bin.charCodeAt(i);
    if (b(0) === 0x89 && b(1) === 0x50) return { w: (b(16) << 24) | (b(17) << 16) | (b(18) << 8) | b(19), h: (b(20) << 24) | (b(21) << 16) | (b(22) << 8) | b(23) };
    if (b(0) === 0xff && b(1) === 0xd8) { let i = 2; while (i < bin.length - 9) { if (b(i) !== 0xff) { i++; continue; } const m = b(i + 1); if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: (b(i + 5) << 8) | b(i + 6), w: (b(i + 7) << 8) | b(i + 8) }; i += 2 + ((b(i + 2) << 8) | b(i + 3)); } }
  } catch { /* fall through */ }
  return null;
}
export async function buildWorkbook(brand: Brand, sheets: SheetSpec[]): Promise<ArrayBuffer> {
  const ExcelJS = (await import("exceljs/dist/exceljs.min.js")).default as typeof import("exceljs");
  const wb = new ExcelJS.Workbook();
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.name.slice(0, 31), { views: [{ rightToLeft: s.rtl, state: "frozen", ySplit: 3 }], pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    const cols = s.header.length; const ft = fitTitle(s.title, s.widths ?? [], cols);
    const fullRow: SheetCell[][] = ft.full ? [cols > 1 ? [s.rtl ? "العنوان الكامل" : "Full title", ft.full, ...Array(cols - 2).fill("")] : [ft.full]] : [];
    const rows = splitLongRows([...fullRow, ...s.rows], cols, s.widths, s.rtl ? "(تابع)" : "(cont.)", fullRow.length);
    const zz = brand.logoDataUrl ? imageSize(brand.logoDataUrl) : null; const rr = zz && zz.w > 0 && zz.h > 0 ? zz.w / zz.h : 1;
    const logoIndent = Math.ceil((rr >= 1 ? Math.min(40 * rr, 120) : 40 * rr) / 8) + 1;
    ws.mergeCells(1, 1, 1, cols);
    ws.getCell(1, 1).value = brand.company || "";
    ws.getCell(1, 1).font = { name: "Arial", bold: true, size: 16, color: { argb: `FF${NAVY}` } };
    ws.getCell(1, 1).alignment = { vertical: "middle", horizontal: s.rtl ? "right" : "left", indent: brand.logoDataUrl ? logoIndent : 0 };
    ws.getRow(1).height = brand.logoDataUrl ? 46 : 30;
    const logo = /^data:image\/(png|jpe?g);base64,/i.exec(brand.logoDataUrl || "");
    if (logo && brand.logoDataUrl) { try { const id = wb.addImage({ base64: brand.logoDataUrl, extension: logo[1].toLowerCase() === "png" ? "png" : "jpeg" }); ws.addImage(id, { tl: { col: 0.1, row: 0.1 }, ext: (() => { const z = imageSize(brand.logoDataUrl); const r = z && z.w > 0 && z.h > 0 ? z.w / z.h : 1; return r >= 1 ? { width: Math.min(40 * r, 120), height: Math.min(40 * r, 120) / r } : { width: 40 * r, height: 40 }; })() }); } catch { /* a logo that cannot be read is skipped */ } }
    ws.mergeCells(2, 1, 2, cols);
    ws.getCell(2, 1).value = ft.shown;
    ws.getCell(2, 1).font = { name: "Arial", size: 12, color: { argb: "FF555555" } };
    ws.getCell(2, 1).alignment = { vertical: "middle", horizontal: s.rtl ? "right" : "left", ...(s.rtl ? { readingOrder: "rtl" as const } : {}), wrapText: true };
    ws.getRow(2).height = titleHeight(ft.shown, s.widths ?? [], cols);
    for (let i = 1; i <= cols; i++) ws.getCell(2, i).border = { bottom: { style: "medium", color: { argb: "FF14B8A6" } } };
    const h = ws.getRow(3); h.height = 26;
    s.header.forEach((t, i) => { const c = h.getCell(i + 1); c.value = t; c.font = { name: "Arial", bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${NAVY}` } }; c.alignment = { horizontal: s.rtl ? "right" : "left", vertical: "middle", wrapText: true }; });
    rows.forEach((r) => { const row = ws.addRow(r.map((v) => (typeof v === "object" ? { formula: v.formula } : v))); row.alignment = { vertical: "top", wrapText: true, horizontal: s.rtl ? "right" : "left", ...(s.rtl ? { readingOrder: "rtl" as const } : {}) }; row.eachCell((c) => { c.font = { name: "Arial", size: 11 }; }); });
    const thin = { style: "thin" as const, color: { argb: "FFCBD5E1" } };
    rows.forEach((_, ri) => { const row = ws.getRow(4 + ri); for (let i = 1; i <= cols; i++) { const c = row.getCell(i); c.border = { top: thin, bottom: thin, left: thin, right: thin }; if (ri % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } }; } });
    for (let i = 1; i <= cols; i++) ws.getCell(3, i).border = { top: thin, bottom: thin, left: thin, right: thin };
    ws.columns.forEach((c, i) => { c.width = s.widths?.[i] ?? 22; });
    // Row height from the text length, so wrapped cells are never cut off or overlapped (formulas count as one line).
    rows.forEach((r, ri) => { const lines = Math.max(1, ...r.map((v, i) => (typeof v === "string" ? v.split("\n").reduce((n, part) => n + Math.max(1, Math.ceil(part.length / Math.max(6, (r.length === 1 && cols > 1 ? Array.from({ length: cols }, (_, k) => s.widths?.[k] ?? 22).reduce((a, b) => a + b, 0) : (s.widths?.[i] ?? 22)) * (/[\u0600-\u06FF]/.test(part) ? 0.8 : 1.05)))), 0) : 1))); if (lines > 1) ws.getRow(4 + ri).height = 15 * lines; });
    rows.forEach((r, ri) => r.forEach((v, i) => { const c = ws.getRow(4 + ri).getCell(i + 1); if (typeof v === "object") c.numFmt = "#,##0.00"; else if (typeof v === "number") c.numFmt = Number.isInteger(v) ? "#,##0" : "#,##0.00"; }));
    // A row with one cell is a note under the table: span it across all columns instead of squeezing it into the first one.
    if (cols > 1) rows.forEach((r, ri) => { if (r.length === 1) ws.mergeCells(4 + ri, 1, 4 + ri, cols); });
    ws.pageSetup.printTitlesRow = "3:3";
    ws.headerFooter.oddFooter = `&C&9&P / &N`;
  }
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

export async function buildDeck(brand: Brand, rtl: boolean, slides: SlideSpec[]): Promise<ArrayBuffer> {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const p = new PptxGenJS();
  p.layout = "LAYOUT_16x9"; p.rtlMode = rtl;
  const align: "left" | "right" = rtl ? "right" : "left";
  const font = "Arial";
  const mark = (s: string) => (rtl ? "\u200F" + s + "\u200F" : s); // keeps trailing punctuation on the correct side in Arabic
  const fs = 11, bodyH = 3.75, lineH = 0.19, padH = 0.1;
  // split a long table over several slides so no row runs off the page
  type Page = { title: string; bullets?: string[]; table?: { header: string[]; rows: string[][] }; colW?: number[] };
  const pages: Page[] = [];
  slides.forEach((sl) => {
    if (!sl.table) { pages.push(sl); return; }
    const cols = sl.table.header.length;
    const mx = sl.table.header.map((h, c) => Math.max(h.length, ...sl.table!.rows.map((r) => (r[c] || "").length), 4));
    const wts = mx.map((m) => Math.min(Math.max(Math.sqrt(m), 2), 7)); const sum = wts.reduce((a, b) => a + b, 0);
    const colW = wts.map((w) => (9 * w) / sum);
    const rowH = (r: string[]) => Math.max(...r.map((c, i) => Math.ceil(((c || "").length * 0.085 * (fs / 11) + 0.01) / Math.max(colW[i] - 0.2, 0.5)))) * lineH + padH;
    const chunks: string[][][] = []; let cur: string[][] = []; let used = lineH + padH + 0.05;
    sl.table.rows.forEach((r) => { const h = rowH(r); if (cur.length && used + h > bodyH) { chunks.push(cur); cur = []; used = lineH + padH + 0.05; } cur.push(r); used += h; });
    if (cur.length || !chunks.length) chunks.push(cur);
    chunks.forEach((rows, k) => pages.push({ title: chunks.length > 1 ? `${sl.title} (${k + 1}/${chunks.length})` : sl.title, bullets: k === 0 ? sl.bullets : undefined, table: { header: sl.table!.header, rows }, colW: cols ? colW : undefined }));
  });
  pages.forEach((sl, n) => {
    const s = p.addSlide(); s.background = { color: "FFFFFF" };
    s.addShape("rect", { x: 0, y: 0, w: 10, h: 0.9, fill: { color: NAVY } });
    s.addText(mark(sl.title), { x: 0.4, y: 0.1, w: 7.6, h: 0.7, fontSize: 22, bold: true, color: "FFFFFF", align, fontFace: font, rtlMode: rtl, fit: "shrink" });
    if (brand.logoDataUrl) s.addImage({ data: brand.logoDataUrl, x: rtl ? 0.3 : 8.6, y: 0.15, w: 1.1, h: 0.6, sizing: { type: "contain", w: 1.1, h: 0.6 } });
    let y = 1.1;
    if (sl.bullets?.length) { const bh = sl.table ? Math.min(0.4 * sl.bullets.length + 0.1, 1.2) : 3.6; s.addText(sl.bullets.map((b) => ({ text: b, options: { bullet: true, breakLine: true, rtlMode: rtl, align } })), { x: 0.5, y, w: 9, h: bh, fontSize: sl.table ? 13 : 18, color: "222222", align, fontFace: font, rtlMode: rtl, valign: "top" }); y += bh + 0.1; }
    if (sl.table) {
      const ord = <T,>(a: T[]) => (rtl ? [...a].reverse() : a); // pptxgenjs lays tables out left to right, so reverse the columns for Arabic
      const head = ord(sl.table.header).map((t) => ({ text: mark(t), options: { bold: true, color: "FFFFFF", fill: { color: NAVY }, align, valign: "middle" as const } }));
      const body = sl.table.rows.map((r, ri) => ord(r).map((t) => ({ text: mark(t), options: { align, valign: "middle" as const, fill: { color: ri % 2 ? "EEF3F8" : "FFFFFF" } } })));
      s.addTable([head, ...body], { x: 0.5, y, w: 9, colW: sl.colW ? ord(sl.colW) : undefined, fontSize: fs, fontFace: font, border: { type: "solid", pt: 0.5, color: "CCCCCC" }, margin: 0.05 });
    }
    s.addText(mark(brand.company || ""), { x: rtl ? 3.6 : 0.4, y: 5.15, w: 6, h: 0.35, fontSize: 10, color: "666666", align, fontFace: font, rtlMode: rtl });
    s.addText(String(n + 1), { x: rtl ? 0.4 : 9.0, y: 5.15, w: 0.6, h: 0.35, fontSize: 10, color: "666666", align: rtl ? "left" : "right", fontFace: font });
    s.addShape("rect", { x: 0, y: 5.55, w: 10, h: 0.075, fill: { color: TEAL } });
  });
  return (await p.write({ outputType: "arraybuffer" })) as ArrayBuffer;
}
