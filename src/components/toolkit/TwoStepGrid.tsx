import { Children, cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

/**
 * Shared two-column tool layout. From the lg breakpoint up it is the usual inputs-and-result grid.
 * Below it, one part is shown at a time with a two-tab switch (inputs, result) and a button to jump to the result.
 * It looks for exactly two plain div children (inputs first, result second); other children such as a banner or a print sheet stay where they are. With any other shape it renders the plain grid, so nothing is hidden by mistake.
 * Print behaviour of the children is untouched: both are shown when printing unless the caller's own classes hide them.
 */
export default function TwoStepGrid({ className = "", dir, children }: { className?: string; dir?: "rtl" | "ltr"; children: ReactNode }) {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [step, setStep] = useState<"in" | "out">("in");
  const all = Children.toArray(children);
  const isMain = (c: ReactNode): c is ReactElement<{ className?: string }> => isValidElement(c) && c.type === "div";
  const mainIdx = all.map((c, i) => (isMain(c) ? i : -1)).filter((i) => i >= 0);
  const base = `grid gap-6 ${className.includes("grid-cols") ? "" : "lg:grid-cols-2"} ${className}`.replace(/\s+/g, " ").trim();
  if (mainIdx.length !== 2) return <div className={base} dir={dir}>{children}</div>;
  const [i0, i1] = mainIdx;
  const hide = (el: ReactElement<{ className?: string }>, on: boolean) => cloneElement(el, { className: `${el.props.className ?? ""} ${on ? "ts-hide" : ""}`.trim() });
  const before = all.slice(0, i0), between = all.slice(i0 + 1, i1), after = all.slice(i1 + 1);
  return (
    <div className={base} dir={dir}>
      {before}
      <div role="tablist" aria-label={t("الخطوات", "Steps")} className="print:hidden grid grid-cols-2 gap-1 rounded-2xl bg-foreground/[0.06] p-1 lg:hidden" data-testid="two-step-tabs">
        {([["in", t("١ المدخلات", "1 Inputs")], ["out", t("٢ النتيجة", "2 Result")]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={step === k} onClick={() => setStep(k)} className={`rounded-xl px-3 py-2.5 text-sm font-bold ${step === k ? "bg-card shadow-sm" : "text-foreground/70"}`}>{l}</button>))}
      </div>
      {hide(all[i0] as ReactElement<{ className?: string }>, step === "out")}
      {step === "in" && <button type="button" className="print:hidden rounded-full bg-foreground px-4 py-2.5 text-sm font-bold text-background lg:hidden" onClick={() => { setStep("out"); window.scrollTo({ top: 0 }); }}>{t("اعرض النتيجة", "See the result")}</button>}
      {between}
      {hide(all[i1] as ReactElement<{ className?: string }>, step === "in")}
      {after}
    </div>
  );
}
