import { Link } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { Nav, Footer } from "@/components/home";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { TOOL_DEFS } from "@/lib/toolkit/registry";
import { IMPLEMENTED } from "@/components/toolkit/implemented";
import { TEMPLATES } from "@/lib/templates/library";

/** Usage guide. The tool list is read from the registry and the implemented map, so it shows exactly the tools that open today. */
export function GuidePage() {
  const { lang, dir } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const open = TOOL_DEFS.filter((d) => d.id in IMPLEMENTED);
  const H = "mt-8 text-xl font-extrabold break-after-avoid";
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir={dir}>
      <div className="print:hidden"><Nav /></div>
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-28 pb-20 print:pt-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{t("دليل الاستخدام", "Usage guide")}</h1>
          <Button type="button" size="sm" className="print:hidden" onClick={() => window.print()}><Printer className="size-4" />{t("PDF (طباعة)", "PDF (print)")}</Button>
        </div>
        <p className="mt-2 text-foreground/80">{t("كيف تستخدم الأدوات والقوالب وبناء الإجراءات والألعاب. كل ما تكتبه يبقى في متصفحك ولا يُرسل لأي مكان، إلا إذا ذكرت الأداة غير ذلك. اضغط زر PDF ثم اختر «حفظ كـ PDF» لتحميل هذا الدليل.", "How to use the tools, templates, SOP builder and games. What you type stays in your browser and is not sent anywhere unless a tool says so. Press the PDF button and choose Save as PDF to download this guide.")}</p>

        <h2 className={H}>{t("أولًا: الأدوات", "1. Tools")}</h2>
        <p className="mt-2">{t(`تعمل الآن ${open.length} أدوات من ${TOOL_DEFS.length}. الباقي قيد البناء ولا يظهر كأداة تعمل.`, `${open.length} of ${TOOL_DEFS.length} tools work now. The rest are being built and are not shown as working.`)} {t("افتحها من ", "Open them from ")}<Link to="/toolkit" className="font-bold underline">{t("صفحة الأدوات", "the Tools page")}</Link>.</p>
        <ol className="mt-3 list-decimal space-y-2 ps-6">
          {open.map((d) => <li key={d.id}><span className="font-bold">{ar ? d.ar : d.en}</span>: {ar ? d.descAr : d.descEn}</li>)}
        </ol>
        <p className="mt-3 text-sm">{t("الخطوات العامة: اختر الأداة، اكتب بياناتك أو اضغط «جرّب مثالًا»، واقرأ النتيجة. الأمثلة تجريبية وليست بياناتك.", "General steps: pick the tool, type your data or press the example button, read the result. Examples are sample data, not yours.")}</p>

        <h2 className={H}>{t("ثانيًا: القوالب", "2. Templates")}</h2>
        <p className="mt-2"><Link to="/templates" className="font-bold underline">{t("مكتبة القوالب", "Template library")}</Link> {t("فيها", "has")} {TEMPLATES.length} {t("قوالب:", "templates:")}</p>
        <ul className="mt-2 list-disc space-y-1 ps-6">{TEMPLATES.map((x) => <li key={x.id}><span className="font-bold">{ar ? x.ar : x.en}</span>: {ar ? x.dAr : x.dEn}</li>)}</ul>
        <ol className="mt-3 list-decimal space-y-1 ps-6">
          <li>{t("اختر القالب.", "Pick a template.")}</li>
          <li>{t("اكتب اسم شركتك وارفع شعارك (PNG أو JPG حتى 500 ك.ب). يُحفظان في هذا المتصفح فقط.", "Type your company name and upload your logo (PNG or JPG up to 500 KB). They are kept in this browser only.")}</li>
          <li>{t("اكتب «أعدّه» والتاريخ والملاحظات، ثم عدّل الصفوف أو اضغط «املأ ببيانات تجريبية» لترى الشكل.", "Add prepared by, date and notes, then edit the rows or press the sample button to see the layout.")}</li>
          <li>{t("صدّر Excel (الحسابات معادلات حيّة) أو PowerPoint (غلاف وجدول) أو PDF من نافذة الطباعة.", "Export Excel (calculations are live formulas), PowerPoint (cover and table) or PDF from the print dialog.")}</li>
        </ol>

        <h2 className={H}>{t("ثالثًا: بناء إجراء (SOP) للمنضمين الجدد", "3. SOP builder for new joiners")}</h2>
        <p className="mt-2">{t("في ", "On ")}<Link to="/sop" className="font-bold underline">{t("صفحة بناء الإجراء", "the SOP builder page")}</Link>{t(": اكتب الاسم والمالك والغرض والنطاق، ثم الخطوات (ماذا يحدث، من المسؤول، متى، كيف نتأكد). اختر أسماء النماذج المرتبطة من المكتبة: تظهر بالاسم في الملف ولا تُرفق ملفات. التصدير: Excel وPowerPoint وPDF. لا يُصدَّر الإجراء قبل كتابة الاسم وخطوة واحدة على الأقل ومسؤول لكل خطوة.", ": write the name, owner, purpose and scope, then the steps (what happens, who is responsible, when, how we check). Pick related form names from the library: they appear by name in the file and no files are attached. Export: Excel, PowerPoint, PDF. Export is blocked until there is a name, at least one step and a responsible person for each step.")}</p>

        <h2 className={H}>{t("رابعًا: الألعاب", "4. Games")}</h2>
        <p className="mt-2">{t("في ", "On ")}<Link to="/games" className="font-bold underline">{t("صفحة الألعاب", "the Games page")}</Link>{t(" ثلاث مواد: لعبة المتدرب في أول يوم (فردية، مرحلة واحدة نموذج أول)، وسباق الفرق على الشاشة بأسماء الفرق والأدوار، وكروت الفرق المطبوعة. لكل واحدة دليل للمدرب في أسفل صفحتها. المواقف المستخدمة تجريبية ولا يمكن تعديلها من الشاشة بعد.", " has three items: First Day on the Floor (single player, one first-prototype level), Team Race on screen with team names and turns, and printable team cards. Each has a facilitator guide at the bottom of its page. The situations are samples and cannot be edited on screen yet.")}</p>

        <h2 className={H}>{t("حدود حالية", "Current limits")}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-6">
          <li>{t("ملفات PDF تأتي من نافذة طباعة المتصفح، وليست ملفًا يُنشأ على الخادم.", "PDF files come from the browser print dialog, not a file built on a server.")}</li>
          <li>{t("لم يُفتح Excel وPowerPoint الحقيقيان بعد في اختبارنا، فُحصا بمُصيِّر LibreOffice.", "We have not opened the exports in Microsoft Excel or PowerPoint yet. We checked them with LibreOffice.")}</li>
          <li>{t("الأدوات المتبقية قيد البناء.", "The remaining tools are still being built.")}</li>
        </ul>
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
