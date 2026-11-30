import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import type { Challenge } from "@/lib/games/race";
import { MAX_CHALLENGES, emptyChallenge, isSampleDeck, resetDeck, validateDeck } from "@/lib/games/deckEdit";

/** Editor for the game deck: the trainer writes their own situations. Edits the current UI language;
 * the other language falls back to the written text. Saved on this device and browser only. */
export function DeckEditor({ deck, onChange }: { deck: Challenge[]; onChange: (d: Challenge[]) => void }) {
  const { lang } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const L = ar ? "ar" : "en"; const W = ar ? "whyAr" : "whyEn";
  const issues = validateDeck(deck);
  const setCh = (i: number, v: string) => onChange(deck.map((d, k) => (k === i ? { ...d, [L]: v } : d)));
  const setC = (i: number, j: number, f: "text" | "why" | "points", v: string) => onChange(deck.map((d, k) => (k === i ? { ...d, choices: d.choices.map((c, m) => (m === j ? (f === "points" ? { ...c, points: (Number(v) as 0 | 1 | 2 | 3) } : f === "why" ? { ...c, [W]: v } : { ...c, [L]: v }) : c)) } : d)));
  return (
    <section className="space-y-3 rounded-2xl border border-foreground/15 p-4 print:hidden" aria-label={t("عدّل المواقف", "Edit the situations")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-extrabold">{t("مواقف اللعبة", "Game situations")}</div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={deck.length >= MAX_CHALLENGES} onClick={() => onChange([...deck, emptyChallenge()])}><Plus className="size-4" />{t("أضف موقفًا", "Add situation")}</Button>
          {!isSampleDeck(deck) && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(resetDeck())}><RotateCcw className="size-4" />{t("ارجع للنموذج", "Back to sample")}</Button>}
        </div>
      </div>
      <p className="text-xs text-foreground/70">{t("اكتب مواقف من عملك الحقيقي بلغتك؛ تُستخدم نفسها في اللغتين. تحفظ تعديلاتك على هذا الجهاز وفي هذا المتصفح فقط، ولا تُرسل لأي مكان.", "Write situations from your real work in your language; the same text is used in both languages. Your edits are saved on this device and browser only and are not sent anywhere.")}</p>
      {deck.map((d, i) => (
        <fieldset key={d.id} className="space-y-2 rounded-xl border border-foreground/15 p-3">
          <legend className="px-1 text-sm font-bold">{t("موقف", "Situation")} {i + 1}</legend>
          <Textarea rows={2} value={d[L]} onChange={(e) => setCh(i, e.target.value)} aria-label={t("نص الموقف", "Situation text")} placeholder={t("صف الموقف في سطر أو سطرين", "Describe the situation in a line or two")} />
          {d.choices.map((c, j) => (
            <div key={j} className="grid gap-2 sm:grid-cols-[auto_1fr_1fr] sm:items-center">
              <label className="text-xs font-bold">{t("إجابة", "Answer")} {"ABC"[j]}
                <select className="ms-1 rounded-md border border-foreground/20 bg-background px-1 py-0.5" dir="ltr" value={c.points} onChange={(e) => setC(i, j, "points", e.target.value)} aria-label={t("نقاط الإجابة", "Answer points")}>
                  {[0, 1, 2, 3].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </label>
              <Input value={c[L]} onChange={(e) => setC(i, j, "text", e.target.value)} placeholder={t("نص الإجابة", "Answer text")} aria-label={`${t("إجابة", "Answer")} ${"ABC"[j]}`} />
              <Input value={c[W]} onChange={(e) => setC(i, j, "why", e.target.value)} placeholder={t("لماذا هذه النقاط (للمدرب)", "Why these points (facilitator)")} aria-label={`${t("لماذا", "Why")} ${"ABC"[j]}`} />
            </div>
          ))}
          {deck.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(deck.filter((_, k) => k !== i))}><Trash2 className="size-4" />{t("احذف الموقف", "Remove situation")}</Button>}
        </fieldset>
      ))}
      {issues.length > 0 && <ul className="space-y-1 text-sm text-destructive">{issues.map((x, k) => <li key={k} role="alert">{ar ? x.ar : x.en}</li>)}</ul>}
    </section>
  );
}
