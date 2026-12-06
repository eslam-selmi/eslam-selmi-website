import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, RotateCcw, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { compute, personGaps, cellState, level, LEVEL_ANCHORS, MAX_SKILLS, MAX_PEOPLE, type Matrix, type CellState } from "@/lib/toolkit/skillsGap";
import { usePersisted } from "./usePersisted";
import PrintSheet from "./PrintSheet";
import ProvBanner from "./ProvBanner";

const KEY = "toolkit.t3.v1";
const blank = (): Matrix => ({ skills: [{ name: "", req: "" }, { name: "", req: "" }, { name: "", req: "" }], people: [{ name: "", lv: ["", "", ""] }, { name: "", lv: ["", "", ""] }] });
const SAMPLE = {
  ar: { skills: [{ name: "تصميم المحتوى التدريبي", req: "3" }, { name: "إدارة الجلسة", req: "3" }, { name: "قياس الأثر", req: "2" }, { name: "استخدام منصة التعلم", req: "2" }], people: [{ name: "الموظف أ (مثال)", lv: ["2", "3", "1", "2"] }, { name: "الموظف ب (مثال)", lv: ["3", "1", "0", "3"] }, { name: "الموظف ج (مثال)", lv: ["1", "2", "2", "2"] }] } as Matrix,
  en: { skills: [{ name: "Learning content design", req: "3" }, { name: "Session facilitation", req: "3" }, { name: "Impact measurement", req: "2" }, { name: "Learning platform use", req: "2" }], people: [{ name: "Employee A (sample)", lv: ["2", "3", "1", "2"] }, { name: "Employee B (sample)", lv: ["3", "1", "0", "3"] }, { name: "Employee C (sample)", lv: ["1", "2", "2", "2"] }] } as Matrix,
};
const valid = (v: unknown): v is Matrix => !!v && typeof v === "object" && Array.isArray((v as Matrix).skills) && Array.isArray((v as Matrix).people) && (v as Matrix).skills.every((s) => s && typeof s.name === "string" && typeof s.req === "string") && (v as Matrix).people.every((p) => p && typeof p.name === "string" && Array.isArray(p.lv) && p.lv.every((x) => typeof x === "string"));
const COLOR: Record<CellState, string> = { empty: "", ok: "bg-emerald-100 dark:bg-emerald-900/40", gap1: "bg-amber-100 dark:bg-amber-900/40", gap2: "bg-red-100 dark:bg-red-900/40" };

/** Tool 3. Device-only persistence. Levels 0 to 4 follow the GIZ manual scale; the colour rule is ours. */
export default function SkillsMatrix() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [prov, setProv] = useState<null | "sample" | "adapted">(null); const sample = prov === "sample";
  const [brand, setBrand] = useState<{ company: string; logoDataUrl?: string }>({ company: "" });
  useEffect(() => { try { const b = JSON.parse(localStorage.getItem("tpl-brand-v1") || "{}"); setBrand({ company: typeof b.company === "string" ? b.company : "", logoDataUrl: typeof b.logo === "string" ? b.logo : undefined }); } catch { /* ignore */ } }, []);
 const adaptedMark = prov === "adapted" ? t(" (معدَّل من مثال تجريبي)", " (adapted from sample)") : "";
  const [m, setM, clear] = usePersisted<Matrix>(KEY, blank, valid, prov !== null);
  const [busy, setBusy] = useState(false);
  const [who, setWho] = useState(0); const [copied, setCopied] = useState(false);
  const res = useMemo(() => compute(m), [m]);
  const touched = m.skills.some((s) => s.name.trim()) && m.people.some((p) => p.name.trim());
  const edit = (f: (x: Matrix) => Matrix) => { if (prov) setProv("adapted"); setM(f); };
  const setSkill = (i: number, k: "name" | "req", v: string) => edit((x) => ({ ...x, skills: x.skills.map((s, j) => (j === i ? { ...s, [k]: v } : s)) }));
  const setLv = (pi: number, si: number, v: string) => edit((x) => ({ ...x, people: x.people.map((p, j) => (j === pi ? { ...p, lv: x.skills.map((_, k) => (k === si ? v : p.lv[k] ?? "")) } : p)) }));
  const setName = (pi: number, v: string) => edit((x) => ({ ...x, people: x.people.map((p, j) => (j === pi ? { ...p, name: v } : p)) }));
  const addSkill = () => edit((x) => (x.skills.length >= MAX_SKILLS ? x : { skills: [...x.skills, { name: "", req: "" }], people: x.people.map((p) => ({ ...p, lv: [...p.lv, ""] })) }));
  const delSkill = (i: number) => edit((x) => (x.skills.length <= 1 ? x : { skills: x.skills.filter((_, j) => j !== i), people: x.people.map((p) => ({ ...p, lv: p.lv.filter((_, j) => j !== i) })) }));
  const addPerson = () => edit((x) => (x.people.length >= MAX_PEOPLE ? x : { ...x, people: [...x.people, { name: "", lv: x.skills.map(() => "") }] }));
  const delPerson = (i: number) => edit((x) => (x.people.length <= 1 ? x : { ...x, people: x.people.filter((_, j) => j !== i) }));
  const sk = m.skills.map((s, i) => ({ s, i })).filter(({ s }) => s.name.trim());
  const pp = m.people.filter((p) => p.name.trim());
  const cov = (c: number | null) => (c === null ? "-" : `${c}%`);
  const xlsx = async () => {
    setBusy(true);
    try {
      const { buildWorkbook } = await import("@/lib/toolkit/export/office");
      const n = sk.length; const col = (k: number) => String.fromCharCode(66 + k);
      const num = (v: string): number | string => { const l = level(v); return l === null ? "" : l; };
      const title = t("مصفوفة المهارات والفجوة", "Skills matrix and gap") + (sample ? t(" (مثال تجريبي)", " (sample data)") : adaptedMark);
      const head = [t("الشخص", "Person"), ...sk.map(({ s }) => s.name)];
      const levels = [[t("المستوى المطلوب", "Required level"), ...sk.map(({ s }) => num(s.req))], ...pp.map((p) => [p.name, ...sk.map(({ i }) => num(p.lv[i] ?? ""))])];
      const L = `'${t("المستويات", "Levels").replace(/'/g, "''")}'!`;
      const gapRows = pp.map((p, r) => { const row = 5 + r; return [p.name, ...sk.map((_, k) => ({ formula: `IF(AND(ISNUMBER(${L}${col(k)}${row}),ISNUMBER(${L}${col(k)}$4)),MAX(0,${L}${col(k)}$4-${L}${col(k)}${row}),"")` })), { formula: `SUM(B${row}:${col(n - 1)}${row})` }]; });
      const gapSheetRows = [[t("المستوى المطلوب", "Required level"), ...sk.map((_, k) => ({ formula: `${L}${col(k)}4` })), ""], ...gapRows] as (string | number | { formula: string })[][];
      const buf = await buildWorkbook(brand, [
        { name: t("المستويات", "Levels"), rtl: ar, title: title + t(" - المقياس: 0 غير مطلوب، 1 أساسي، 2 متوسط، 3 متقدم، 4 خبير", " - scale: 0 not required, 1 basic, 2 intermediate, 3 advanced, 4 expert"), header: head, rows: levels, widths: [30, ...sk.map(() => 18)] },
        { name: t("الفجوة", "Gap"), rtl: ar, title: t("الفجوة = المطلوب ناقص الحالي (لا تقل عن صفر)", "Gap = required minus current (not below zero)"), header: [...head, t("مجموع الفجوة", "Total gap")], rows: gapSheetRows, widths: [30, ...sk.map(() => 18), 14] },
        { name: t("الأولويات", "Priorities"), rtl: ar, title: t("المهارات مرتبة بعدد الأشخاص تحت المطلوب", "Skills ordered by people below the required level"), header: [t("المهارة", "Skill"), t("أشخاص تحت المطلوب", "People below required"), t("مجموع الفجوة", "Total gap")], rows: res.priority.map((s) => [s.name, s.below, s.totalGap]), widths: [36, 22, 14] },
      ]);
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = "skills-gap.xlsx"; a.click();
    } finally { setBusy(false); }
  };
  const printHead = [t("الشخص", "Person"), ...sk.map(({ s }) => s.name), t("التغطية", "Coverage")];
  const printRows = [[t("المطلوب", "Required"), ...sk.map(({ s }) => s.req || "-"), ""], ...pp.map((p) => { const r = res.people.find((x) => x.name === p.name); return [p.name, ...sk.map(({ s, i }) => `${p.lv[i] || "-"}`), cov(r ? r.coverage : null)]; })];
  const lead = res.priority.length ? [t("أولويات التدريب: ", "Training priorities: ") + res.priority.map((s) => `${s.name} (${s.below}/${s.rated})`).join(t("، ", ", "))] : [];
  return (
    <div className="space-y-5" dir={ar ? "rtl" : "ltr"}>
      <ProvBanner prov={prov} />
      <div className="space-y-5 print:hidden">
        <p className="max-w-3xl text-sm text-foreground/80">{t("اكتب المهارات ومستوى كل منها المطلوب للوظيفة، ثم مستوى كل شخص الحالي. المستويات من 0 إلى 4: 0 غير مطلوب، 1 أساسي، 2 متوسط، 3 متقدم، 4 خبير. الفجوة = المطلوب ناقص الحالي.", "Enter the skills and the level each needs for the role, then each person's current level. Levels run 0 to 4: 0 not required, 1 basic, 2 intermediate, 3 advanced, 4 expert. Gap = required minus current.")}</p>
        <p className="max-w-3xl rounded-lg bg-foreground/5 p-3 text-sm">{t("بياناتك تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا تُرسل ولا تظهر على جهاز آخر. إن مسحت بيانات المتصفح تضيع.", "Your data is saved in this browser on this device only. It is not sent anywhere and does not appear on another device. Clearing browser data removes it.")}</p>
        {m.skills.length > 4 && <p className="text-xs font-semibold text-foreground/70 print:hidden" data-testid="scroll-hint">{ar ? `الجدول أعرض من الشاشة: مرّر أفقيًا لترى كل المهارات (${m.skills.length}).` : `The table is wider than the screen: scroll sideways to see all ${m.skills.length} skills.`}</p>}
        <div className="overflow-x-auto rounded-2xl border border-foreground/15">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead><tr className="bg-foreground/5">
              <th className="p-2 text-start">{t("المهارة", "Skill")}</th>
              {m.skills.map((s, i) => (<th key={i} className="p-1 align-top"><Input aria-label={t(`المهارة ${i + 1}`, `Skill ${i + 1}`)} value={s.name} onChange={(e) => setSkill(i, "name", e.target.value)} className="min-w-28" /><Button type="button" variant="ghost" size="icon" aria-label={t("حذف المهارة", "Remove skill")} onClick={() => delSkill(i)}><Trash2 className="size-4" /></Button></th>))}
              <th className="p-2">{t("التغطية", "Coverage")}</th><th />
            </tr>
            <tr><td className="p-2 font-semibold">{t("المطلوب (0 إلى 4)", "Required (0 to 4)")}</td>
              {m.skills.map((s, i) => (<td key={i} className="p-1"><Input dir="ltr" inputMode="numeric" maxLength={1} aria-label={t(`المطلوب للمهارة ${i + 1}`, `Required for skill ${i + 1}`)} value={s.req} onChange={(e) => setSkill(i, "req", e.target.value)} className="w-16 text-center" /></td>))}<td /><td /></tr></thead>
            <tbody>{m.people.map((p, pi) => { const r = res.people.find((x) => x.name === p.name && p.name.trim()); return (
              <tr key={pi} className="border-t border-foreground/10">
                <td className="p-1"><Input aria-label={t(`الشخص ${pi + 1}`, `Person ${pi + 1}`)} value={p.name} onChange={(e) => setName(pi, e.target.value)} className="min-w-32" /></td>
                {m.skills.map((s, si) => (<td key={si} className={`p-1 ${COLOR[cellState(s.req, p.lv[si] ?? "")]}`}><Input dir="ltr" inputMode="numeric" maxLength={1} aria-label={t(`${p.name || "الشخص " + (pi + 1)}: ${s.name || "المهارة " + (si + 1)}`, `${p.name || "Person " + (pi + 1)}: ${s.name || "Skill " + (si + 1)}`)} value={p.lv[si] ?? ""} onChange={(e) => setLv(pi, si, e.target.value)} className="w-16 text-center" /></td>))}
                <td className="p-2 text-center font-bold" dir="ltr">{r ? cov(r.coverage) : "-"}</td>
                <td className="p-1"><Button type="button" variant="ghost" size="icon" aria-label={t("حذف الشخص", "Remove person")} onClick={() => delPerson(pi)}><Trash2 className="size-4" /></Button></td>
              </tr>); })}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={m.skills.length >= MAX_SKILLS} onClick={addSkill}><Plus className="size-4" />{t("مهارة", "Skill")}</Button>
          <Button type="button" variant="outline" size="sm" disabled={m.people.length >= MAX_PEOPLE} onClick={addPerson}><Plus className="size-4" />{t("شخص", "Person")}</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => { setM(ar ? SAMPLE.ar : SAMPLE.en); setProv("sample"); }}>{t("جرّب مثالًا (لا يحفظ)", "Try an example (not saved)")}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => { clear(); setProv(null); }}><RotateCcw className="size-4" />{t("مسح كل بياناتي", "Clear all my data")}</Button>
          <Button type="button" size="sm" disabled={busy || !touched} onClick={xlsx}><FileSpreadsheet className="size-4" />Excel</Button>
          <Button type="button" size="sm" disabled={!touched} onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        <div className="space-y-2 rounded-2xl border border-foreground/15 p-5" aria-live="polite">
          <div className="text-xs font-bold text-foreground/70">{t("النتيجة", "Result")}</div>
          {!touched ? <p className="text-sm">{t("اكتب مهارة واسم شخص ومستويات لتظهر الفجوة.", "Enter a skill, a person and levels to see the gap.")}</p> : (<>
            <div className="text-sm">{t("تغطية الفريق للمطلوب", "Team coverage of the required levels")}: <b dir="ltr">{cov(res.overall)}</b></div>
            {res.priority.length === 0 ? <p className="text-sm">{t("لا يوجد أحد تحت المستوى المطلوب في المهارات المدخلة.", "Nobody is below the required level on the skills entered.")}</p> : (
              <ol className="list-decimal ps-5 text-sm">{res.priority.map((s) => <li key={s.name}>{s.name}: {t("تحت المطلوب", "below required")} <bdi dir="ltr">{s.below}/{s.rated}</bdi>, {t("مجموع الفجوة", "total gap")} <bdi dir="ltr">{s.totalGap}</bdi></li>)}</ol>)}
            {res.issues.length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{t("بعض المستويات المطلوبة ليست رقمًا من 0 إلى 4 فلم تُحسب.", "Some required levels are not a number from 0 to 4 and were left out.")}</p>}
          </>)}
          <div className="flex flex-wrap gap-3 text-xs"><span className="rounded bg-emerald-100 px-2 py-0.5 dark:bg-emerald-900/40">{t("لا فجوة", "No gap")}</span><span className="rounded bg-amber-100 px-2 py-0.5 dark:bg-amber-900/40">{t("فجوة مستوى واحد", "One level short")}</span><span className="rounded bg-red-100 px-2 py-0.5 dark:bg-red-900/40">{t("فجوة مستويين أو أكثر", "Two or more levels short")}</span></div>
          <p className="text-xs text-foreground/70">{t("ماذا يعني المستوى الحالي؟", "What does the current level mean?")} {LEVEL_ANCHORS.map((a, i) => `${i}: ${ar ? a.ar : a.en}`).join(t("، ", ", "))}. {t("هذه الأوصاف من وضعنا لتثبيت التقدير بين مقيّم ومقيّم.", "These anchors are ours, so different raters score the same person the same way.")}</p>
          <p className="text-xs text-foreground/70">{t("المقياس من 0 إلى 4 وتعريف الفجوة من دليل GIZ لمصفوفة الكفاءات. تلوين الفجوات وترتيب الأولويات وحساب التغطية طريقة هذا الموقع وليست من الدليل. المستوى الذي تدخله تقديرك أنت وليس اختبارًا.", "The 0 to 4 scale and the definition of the gap come from the GIZ competency matrix manual. The gap colours, the priority order and the coverage figure are this site's method, not the manual's. A level you enter is your own judgement, not a test.")}</p>
        </div>
        {touched && (() => { const wi = Math.min(who, m.people.length - 1); const person = m.people[wi]; const gaps = person && person.name.trim() ? personGaps(m, wi) : []; const lines = gaps.map((g) => `${g.skill}: ${t("من", "from")} ${g.cur} ${t("إلى", "to")} ${g.req}`).join("\n");
          return (<div className="space-y-3 rounded-2xl border border-foreground/15 p-5" data-testid="person-focus">
            <div className="flex flex-wrap items-center gap-3"><div className="text-xs font-bold text-foreground/70">{t("أين يبدأ هذا الشخص", "Where this person should start")}</div>
              <select aria-label={t("اختر الشخص", "Choose a person")} className="rounded-lg border border-foreground/20 bg-background px-2 py-1 text-sm" value={wi} onChange={(e) => { setWho(Number(e.target.value)); setCopied(false); }}>{m.people.map((p, i) => <option key={i} value={i}>{p.name.trim() || t(`الشخص ${i + 1}`, `Person ${i + 1}`)}</option>)}</select></div>
            {!person?.name.trim() ? <p className="text-sm">{t("اكتب اسم هذا الشخص أولًا.", "Enter this person's name first.")}</p> : gaps.length === 0 ? <p className="text-sm">{t("لا فجوة في المهارات التي لها مستوى مطلوب ومستوى حالي صحيحان.", "No gap in the skills that have a valid required and current level.")}</p> : (<>
              <ol className="list-decimal space-y-1 ps-5 text-sm">{gaps.map((g) => <li key={g.skill}>{g.skill}: {t("من", "from")} <bdi dir="ltr">{g.cur}</bdi> {t("إلى", "to")} <bdi dir="ltr">{g.req}</bdi> ({t("فجوة", "gap")} <bdi dir="ltr">{g.gap}</bdi>)</li>)}</ol>
              <p className="text-xs text-foreground/70">{t("الترتيب بحجم الفجوة فقط وهو ترتيب أولي من عندنا؛ القرار لك ولمديره حسب أهمية المهارة للعمل.", "Ordered by gap size only. This first ordering is ours; you and the manager decide by how much each skill matters for the work.")}</p>
              <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={async () => { try { await navigator.clipboard.writeText(lines); setCopied(true); } catch { setCopied(false); } }}>{t("انسخ المهارات لخطة التطوير", "Copy skills for a development plan")}</Button>
                <Button asChild variant="outline" size="sm"><a href="/toolkit/individual-development-plan" target="_blank" rel="noopener">{t("افتح خطة التطوير الفردي", "Open the individual development plan")}</a></Button></div>
              {copied && <p role="status" className="text-xs font-bold">{t("نُسخ. تُفتح أداة الخطة في تبويب جديد فتبقى مصفوفتك هنا؛ الصق فيها، فلا يُنقل شيء تلقائيًا.", "Copied. The plan tool opens in a new tab so your matrix stays here; paste into it, nothing is passed automatically.")}</p>}</>)}
          </div>); })()}
      </div>
      {brand.company ? <p className="text-xs text-foreground/60 print:hidden">{t("يحمل التصدير اسم منشأتك وشعارها المحفوظين في صفحة القوالب.", "Exports carry the company name and logo saved on the templates page.")}</p> : null}
      <PrintSheet title={t("مصفوفة المهارات والفجوة", "Skills matrix and gap")} head={printHead} rows={printRows} sample={sample} adapted={prov === "adapted"} brand={brand} extra={[...lead, t("المستويات المطلوبة: 0 غير مطلوب، 1 أساسي، 2 متوسط، 3 متقدم، 4 خبير", "Required levels: 0 not required, 1 basic, 2 intermediate, 3 advanced, 4 expert"), t("المستوى الحالي: ", "Current level: ") + LEVEL_ANCHORS.map((a, i) => `${i} ${ar ? a.ar : a.en}`).join(t("، ", ", "))]} />
    </div>
  );
}
