import { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SAMPLE_DECK } from "@/lib/games/sampleDeck";
import type { Challenge } from "@/lib/games/race";
import { loadDeck, normalizeDeck, saveDeck, validateDeck } from "@/lib/games/deckEdit";
import { DeckEditor } from "./DeckEditor";

/** Printable game: situation cards (A, B, C) and a separate answer key page for the facilitator.
 * Prints the deck as edited in the editor; edits stay on this device and browser only. */
export default function PrintCards() {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const [deck, setDeckState] = useState<Challenge[]>(() => loadDeck() || SAMPLE_DECK);
  const setDeck = (d: Challenge[]) => { setDeckState(d); saveDeck(d); };
  const shown = normalizeDeck(deck).filter((d) => d.ar && d.choices.length);
  const blocked = validateDeck(deck).length > 0;
  return (
    <div dir={ar ? "rtl" : "ltr"} className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 print:hidden"><Button type="button" onClick={() => window.print()}><Printer className="size-4" />{t("اطبع الكروت والدليل", "Print cards and guide")}</Button><span className="text-sm text-foreground/70">{t("من نافذة الطباعة يمكنك الحفظ كملف PDF.", "In the print window you can save as a PDF.")}{blocked ? t(" تنبيه: بعض المواقف ناقصة، راجع الملاحظات تحت المحرر.", " Note: some situations are incomplete, see the notes under the editor.") : ""}</span></div>
      <DeckEditor deck={deck} onChange={setDeck} />
      <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2" aria-label={t("كروت المواقف", "Situation cards")}>
        {shown.map((d, i) => (
          <article key={d.id} className="break-inside-avoid rounded-xl border-2 border-dashed border-foreground/40 p-4">
            <div className="text-xs font-bold text-foreground/70">{t("موقف", "Situation")} {i + 1}</div>
            <p className="mt-1 font-bold">{ar ? d.ar : d.en}</p>
            <ol className="mt-2 space-y-1 text-sm">{d.choices.map((c, k) => <li key={k}><b>{"ABC"[k]}.</b> {ar ? c.ar : c.en}</li>)}</ol>
          </article>
        ))}
      </div>
      <section className="break-before-page rounded-xl border border-foreground/20 p-4 print:border-0" aria-label={t("صفحة الإجابات للمدرب", "Answer key, facilitator only")}>
        <h3 className="text-lg font-extrabold">{t("صفحة الإجابات (للمدرب فقط)", "Answer key (facilitator only)")}</h3>
        <ol className="mt-2 space-y-2 text-sm">{shown.map((d, i) => <li key={d.id}><b>{i + 1}.</b>{" "}{d.choices.map((c, k) => <span key={k} className="me-3 inline-block"><b>{"ABC"[k]}</b> = <span dir="ltr">{c.points}</span> {t("نقاط", "pts")}: {ar ? c.whyAr : c.whyEn}</span>)}</li>)}</ol>
      </section>
    </div>
  );
}
