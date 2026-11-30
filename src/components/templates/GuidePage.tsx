import { Link } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { Nav, Footer } from "@/components/home";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { TOOL_DEFS } from "@/lib/toolkit/registry";
import { HOWTO } from "@/lib/toolkit/howto";
import { IMPLEMENTED } from "@/components/toolkit/implemented";
import { TEMPLATES } from "@/lib/templates/library";

/** Usage guide. The tool list is read from the registry and the implemented map, so it shows exactly the tools that open today. */
// Keep formulas and numbers with operators in one left-to-right run inside Arabic text.
const iso = (x: string) => x.replace(/[\d(][\d\s.,()+×÷\-=/%]*[\d)%]/g, (m) => "\u2066" + m + "\u2069");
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
        <p className="mt-2 text-foreground/80">{t("كيف تستخدم الأدوات والقوالب وبناء الإجراءات والألعاب، ومتى تستخدم كل واحدة. هذا الدليل مسودة قيد المراجعة ولم يكتمل. اضغط زر PDF ثم اختر «حفظ بصيغة PDF» من نافذة الطباعة.", "How to use the tools, templates, SOP builder and games, and when to use each. This guide is a draft under review and not complete. Press the PDF button and choose Save as PDF to download the guide.")}</p>

        <h2 className={H}>{t("أولًا: الأدوات", "1. Tools")}</h2>
        <p className="mt-2">{t(`تتوفر الآن ${open.length} أداة من ${TOOL_DEFS.length} كنسخ أولى، ولكل أداة حدودها المذكورة في صفحتها. ${open.length < TOOL_DEFS.length ? "الباقي قيد البناء ولا يظهر كأداة تعمل." : ""}`, `${open.length} of ${TOOL_DEFS.length} tools are available now as first versions, each with the limits stated on its page. ${open.length < TOOL_DEFS.length ? "The rest are being built and are not shown as working tools." : ""}`)} {t("افتحها من ", "Open them from ")}<Link to="/toolkit" className="font-bold underline">{t("صفحة الأدوات", "the Tools page")}</Link>.</p>
        <ol className="mt-3 list-decimal space-y-4 ps-6">
          {open.map((d) => { const h = HOWTO[d.id]; const f = h?.files ?? []; const outAr = [f.includes("xlsx") && "ملف Excel", f.includes("pptx") && "عرض PowerPoint", f.includes("print") && "PDF من نافذة الطباعة", f.includes("copy") && "نسخ النص"].filter(Boolean).join("، "); const outEn = [f.includes("xlsx") && "an Excel file", f.includes("pptx") && "a PowerPoint deck", f.includes("print") && "PDF from the print dialog", f.includes("copy") && "copy as text"].filter(Boolean).join(", ");
            const st = (h ? (ar ? h.steps.ar : h.steps.en) : []).map(iso);
            const lab = "font-semibold";
            return (<li key={d.id} className="break-inside-avoid">
              <p><span className="font-bold">{ar ? d.ar : d.en}</span>: {ar ? d.descAr : d.descEn}</p>
              {h ? (<>
                <p className={"mt-2 text-sm " + lab}>{t("خطوات الاستخدام", "Steps")}</p>
                <ol className="mt-1 list-decimal space-y-0.5 ps-6 text-sm text-foreground/90">{st.map((x, i) => <li key={i}>{x}</li>)}</ol>
                <div className="mt-2 rounded-lg border border-foreground/15 bg-card p-3 text-sm"><span className={lab}>{t("مثال محلول (بيانات تجريبية يحمّلها زر المثال)", "Worked example (sample data loaded by the example button)")}:</span> {iso(ar ? h.example.ar : h.example.en)}</div>
                <ul className="mt-2 list-disc space-y-0.5 ps-6 text-sm text-foreground/85">
                  <li><span className={lab}>{t("المخرجات", "Outputs")}:</span> {t("النتيجة على الشاشة", "The result on screen")}{(ar ? outAr : outEn) ? (ar ? "، ثم " + outAr + "." : ", then " + outEn + ".") : t(". هذه الأداة لا تصدّر ملفًا بعد.", ". This tool does not export a file yet.")}</li>
                  <li><span className={lab}>{t("ما يُحفظ", "What is saved")}:</span> {h.saved ? t("على هذا الجهاز وفي هذا المتصفح فقط، وليس في حساب.", "On this device and browser only, not in an account.") : t("لا شيء. يزول ما كتبته عند إغلاق الصفحة.", "Nothing. What you type is gone when you close the page.")}</li>
                  <li><span className={lab}>{t("المصدر", "Source")}:</span> {ar ? h.source.ar : h.source.en}</li>
                </ul></>) : <p className="mt-1 text-sm">{t("انظر الحقول في صفحة الأداة.", "See the fields on the tool page.")}</p>}
            </li>); })}
        </ol>
        <p className="mt-3 text-sm">{t("الخطوات العامة: اختر الأداة، ثم أدخل بياناتك أو اضغط زر المثال، ثم اقرأ النتيجة. الأمثلة بيانات تجريبية وليست بياناتك.", "General steps: pick the tool, type your data or press the example button, read the result. Examples are sample data, not yours.")}</p>

        <h2 className={H}>{t("ثانيًا: القوالب", "2. Templates")}</h2>
        <p className="mt-2"><Link to="/templates" className="font-bold underline">{t("مكتبة القوالب", "Template library")}</Link> {t("فيها", "has")} {TEMPLATES.length} {t("قوالب:", "templates:")}</p>
        <ul className="mt-2 list-disc space-y-1 ps-6">{TEMPLATES.map((x) => <li key={x.id}><span className="font-bold">{ar ? x.ar : x.en}</span>: {ar ? x.dAr : x.dEn}</li>)}</ul>
        <ol className="mt-3 list-decimal space-y-1 ps-6">
          <li>{t("اختر القالب.", "Pick a template.")}</li>
          <li>{t("اكتب اسم شركتك وارفع شعارك (PNG أو JPG حتى 500 ك.ب). يُحفظان في هذا المتصفح فقط.", "Type your company name and upload your logo (PNG or JPG up to 500 KB). They are kept in this browser only.")}</li>
          <li>{t("اكتب اسم من أعدّ القالب والتاريخ والملاحظات، ثم عدّل الصفوف أو اضغط «املأ ببيانات تجريبية» لترى الشكل.", "Add prepared by, date and notes, then edit the rows or press the sample button to see the layout.")}</li>
          <li>{t("صدّر Excel (الحسابات معادلات حيّة) أو PowerPoint (غلاف وجدول) أو PDF من نافذة الطباعة. تحت كل قالب إرشاد استخدام وملاحظة مصدر توضح ما هو منهج منشور قرأناه وما هو من صياغتنا.", "Export Excel (calculations are live formulas), PowerPoint (cover and table) or PDF from the print dialog. Under each template there is usage guidance and a source note saying what is a published method we read and what is our wording.")}</li>
        </ol>

        <h2 className={H}>{t("ثالثًا: بناء إجراء (SOP) للمنضمين الجدد", "3. SOP builder for new joiners")}</h2>
        <p className="mt-2">{t("في ", "On ")}<Link to="/sop" className="font-bold underline">{t("صفحة بناء الإجراء", "the SOP builder page")}</Link>{t(": اكتب الاسم والمالك والغرض والنطاق، ثم الخطوات (ماذا يحدث، من المسؤول، متى، كيف نتأكد). اختر أسماء النماذج المرتبطة من المكتبة: تظهر بالاسم في الملف ولا تُرفق ملفات. التصدير: Excel (ورقة تعريف وورقة خطوات) وPowerPoint (ثلاث شرائح) وPDF. لا يُصدَّر الإجراء قبل كتابة الاسم والغرض والنطاق وخطوة واحدة على الأقل لها فعل ومسؤول. وباقي الأقسام (الملخص والتعريفات والمسؤوليات والسجلات وتاريخ المراجعة) تنبيهات غير مانعة تظهر لك لتقوية الإجراء. يحفظ الباني مسودتك على هذا الجهاز وفي هذا المتصفح فقط.", ": write the name, owner, purpose and scope, then the steps (what happens, who is responsible, when, how we check). Pick related form names from the library: they appear by name in the file and no files are attached. Export: Excel (an overview sheet and a steps sheet), PowerPoint (three slides), PDF. Export is blocked until there is a name, a purpose, a scope and at least one step with an action and a responsible person. The remaining sections (summary, definitions, responsibilities, records, review date) are non-blocking warnings that help you strengthen the procedure. The builder saves your draft on this device and browser only.")}</p>

        <h2 className={H}>{t("رابعًا: الألعاب", "4. Games")}</h2>
        <p className="mt-2">{t("في ", "On ")}<Link to="/games" className="font-bold underline">{t("صفحة الألعاب", "the Games page")}</Link>{t(" ثلاث مواد: لعبة المتدرب في أول يوم (فردية، مرحلة واحدة نموذج أول)، وسباق الفرق على الشاشة بأسماء الفرق والأدوار، وكروت الفرق المطبوعة. لكل واحدة دليل للمدرب في أسفل صفحتها. المواقف التي تأتي معها نموذج تجريبي، ويمكنك تعديلها أو كتابة مواقفك من محرر المواقف في صفحة السباق وصفحة الكروت، وتحفظ تعديلاتك على جهازك فقط.", " has three items: First Day on the Floor (single player, one first-prototype level), Team Race on screen with team names and turns, and printable team cards. Each has a facilitator guide at the bottom of its page. The bundled situations are a sample; you can edit them or write your own in the situation editor on the race and cards pages, and your edits stay on your device only.")}</p>

        <h2 className={H}>{t("متى تستخدم ماذا", "When to use what")}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-6">
          <li>{t("لديك مشكلة أداء ولا تعرف سببها: ابدأ بأداة فحص ما إذا كانت المشكلة مشكلة تدريب.", "You have a performance problem and do not know the cause: start with the training problem check.")}</li>
          <li>{t("تريد تقييم موظف بأهداف وأوزان: قالب بطاقة تقييم الأداء أو أداة الدرجة الموزونة.", "You want to rate someone on weighted goals: the performance scorecard template or the weighted score tool.")}</li>
          <li>{t("لديك دورة وتريد جدولها وساعاتها: قالب خطة التدريب، ثم كشف الحضور وتقييم المتدرب في أيام التنفيذ.", "You run a course and need its schedule and hours: the training plan template, then the attendance sheet and feedback form on delivery days.")}</li>
          <li>{t("تريد أن يتعامل كل مدرب مع المنضمين الجدد بالطريقة نفسها: أنشئ إجراء SOP.", "You want every trainer to handle new joiners the same way: build an SOP.")}</li>
          <li>{t("تريد نشاطًا في القاعة: سباق الفرق أو الكروت. للتجربة الفردية: لعبة أول يوم.", "You want a room activity: Team Race or the cards. For solo practice: First Day on the Floor.")}</li>
        </ul>
        <h2 className={H}>{t("مثال محلول: بطاقة تقييم", "Worked example: scorecard")}</h2>
        <p className="mt-2">{t("هدف «جودة التنفيذ» وزنه 50 وتحقق 90، و«التسليم في الموعد» وزنه 30 وتحقق 100، و«المتابعة» وزنه 20 وتحقق 60. الدرجة هي مجموع (الوزن × المتحقق) مقسومًا على مجموع الأوزان:", "Goal 'Delivery quality' weight 50 achieved 90, 'On-time delivery' weight 30 achieved 100, 'Follow-up' weight 20 achieved 60. The score is the sum of (weight x achieved) divided by the sum of weights:")}</p>
        <p dir="ltr" style={{ unicodeBidi: "isolate", direction: "ltr", textAlign: "center" }} className="mt-2 rounded-xl border border-foreground/15 bg-card p-3 font-bold">(50 × 90 + 30 × 100 + 20 × 60) ÷ 100 = 87</p>
        <p className="mt-2">{t("هذا ما يظهر في Excel كمعادلة حيّة. الأرقام مثال وليست بياناتك.", "This is what Excel shows as a live formula. The numbers are an example, not your data.")}</p>
        <h2 className={H}>{t("مثال محلول: إجراء SOP", "Worked example: SOP")}</h2>
        <p className="mt-2">{t("«استقبال متدرب جديد» بأربع خطوات: تأكيد الموعد قبل يوم (منسق التدريب)، تسجيل الحضور (المدرب)، شرح الدور والخطة (المدرب)، جمع تقييم الدورة (المدرب). كل خطوة لها نقطة تحقق، مثل «كل الأسماء مسجلة». زر «املأ بمثال تجريبي» يعرضه كاملًا.", "'Welcoming a new trainee' in four steps: confirm the time a day before (training coordinator), record attendance (trainer), explain the role and plan (trainer), collect the course feedback (trainer). Each step has a check, such as 'all names recorded'. The sample button shows it in full.")}</p>
        <h2 className={H}>{t("ماذا يُحفظ وأين", "What is saved and where")}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-6">
          <li>{t("القوالب وبناء الإجراء: النص الذي تكتبه لا ترسله هذه الصفحات إلى أي جهة، وتُبنى الملفات داخل متصفحك. اسم الشركة والشعار يُحفظان في هذا المتصفح فقط (تخزين المتصفح) ويمكنك مسحهما بمسح بيانات الموقع.", "Templates and the SOP builder: these pages do not send what you type anywhere, and the files are built inside your browser. The company name and logo are saved in this browser only (browser storage) and you can clear them by clearing site data.")}</li>
          <li>{t("الأدوات: كل أداة تذكر في صفحتها إن كانت تحفظ أو ترسل شيئًا. أدوات المتابعة والخطط (مثل مؤشرات الأداء وجلسة GROW واجتماع ١:١ وأول ٩٠ يومًا) تحفظ ما تكتبه على جهازك وفي المتصفح نفسه فقط، وليس في حساب، فلا يظهر على جهاز آخر ولا بعد مسح بيانات المتصفح. اطبع أو صدّر نسخة تحتفظ بها. وأدوات أخرى لا تحفظ شيئًا. اقرأ ذلك قبل إدخال بيانات حساسة.", "Tools: each tool page says whether it saves or sends anything. The tracking and planning tools (such as the KPI tracker, the GROW guide, the 1:1 meeting and the first 90 days) keep what you type on this device and in this browser only, not in an account, so it does not appear on another device or after browser data is cleared. Print or export a copy to keep. Other tools save nothing. Read that before entering sensitive data.")}</li>
          <li>{t("الألعاب: تعمل في المتصفح، والصوت لا يبدأ إلا بعد ضغط «ابدأ».", "Games: they run in the browser, and sound starts only after you press Start.")}</li>
        </ul>

        <h2 className={H}>{t("حدود حالية", "Current limits")}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-6">
          <li>{t("ملفات PDF تأتي من نافذة طباعة المتصفح، وليست ملفًا يُنشأ على الخادم.", "PDF files come from the browser print dialog, not a file built on a server.")}</li>
          <li>{t("لم يُفتح Excel وPowerPoint الحقيقيان بعد في اختبارنا، فُحصا بمُصيِّر LibreOffice.", "We have not opened the exports in Microsoft Excel or PowerPoint yet. We checked them with LibreOffice.")}</li>
          {open.length < TOOL_DEFS.length && <li>{t("الأدوات المتبقية قيد البناء ولا تُعرض كأدوات تعمل.", "The remaining tools are still being built.")}</li>}
        </ul>
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
