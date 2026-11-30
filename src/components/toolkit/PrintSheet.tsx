import { useI18n } from "@/lib/i18n";

/** Print-only page for a tool result: title, date, optional sample marker, one table, source note. Hidden on screen. The on-screen form and result card are hidden when printing. */
export default function PrintSheet({ title, head, rows, sample, adapted, note, extra, brand }: { title: string; head: string[]; rows: string[][]; sample?: boolean; adapted?: boolean; note?: string; extra?: string[]; brand?: { company: string; logoDataUrl?: string } }) {
  const { lang } = useI18n(); const ar = lang === "ar";
  const date = new Date().toLocaleDateString(ar ? "ar-SA-u-nu-latn" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  const pad = rows.length > 12 ? "px-2 py-1" : "px-2 py-1.5";
  const fix = { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" } as React.CSSProperties;
  return (
    <section className="print-sheet hidden print:block" dir={ar ? "rtl" : "ltr"}>
      {brand && (brand.company || brand.logoDataUrl) && (
        <div className="flex items-center justify-between" style={{ paddingBottom: 6 }} data-testid="print-brand">
          <div className="text-lg font-extrabold">{brand.company}</div>
          {brand.logoDataUrl && <img src={brand.logoDataUrl} alt="" style={{ height: 40, maxWidth: 130, objectFit: "contain" }} />}
        </div>
      )}
      <h1 className="text-2xl font-extrabold" style={{ borderBottom: "3px solid #14b8a6", paddingBottom: 6 }}>{title}</h1>
      <p className="mt-1 text-sm"><bdi dir="ltr">{date}</bdi>{sample ? (ar ? " · بيانات تجريبية وليست بياناتك" : " · sample data, not your data") : adapted ? (ar ? " · معدَّلة من مثال تجريبي وقد يبقى فيها شيء منه" : " · adapted from a sample, may still contain parts of it") : ""}</p>
      {extra && extra.length > 0 && <ul className="mt-3 space-y-0.5 text-sm">{extra.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      <table className="mt-4 w-full border-collapse text-sm">
        <thead><tr>{head.map((h, k) => <th key={k} className={`${pad} text-start font-bold`} style={{ ...fix, background: "#0b2a4a", color: "#fff", border: "1px solid #0b2a4a" }}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} style={{ breakInside: "avoid" }}>{r.map((c, j) => <td key={j} className={pad} style={{ ...fix, whiteSpace: "pre-line", border: "1px solid #94a3b8", background: i % 2 ? "#eef2f7" : "#fff" }}>{/^[+\-\u2212]?[\d.,:%\s\-\u2013]+$/.test(c) ? <bdi dir="ltr" style={{ whiteSpace: "nowrap" }}>{c}</bdi> : c}</td>)}</tr>)}</tbody>
      </table>
      {note && <p className="mt-4 text-xs" style={{ color: "#475569" }}>{note}</p>}
    </section>
  );
}
