import type { Challenge, Choice } from "./race";
import { SAMPLE_DECK } from "./sampleDeck";

/** Editable game deck: the trainer replaces the sample situations with their own cases.
 * Saved on this device and browser only (localStorage), never sent anywhere. */
export const DECK_KEY = "games-deck-v1";
export const MAX_CHALLENGES = 12;

let uid = 0;
export const newId = () => `u${Date.now().toString(36)}-${(uid += 1)}`;
export const emptyChoice = (): Choice => ({ ar: "", en: "", points: 0, whyAr: "", whyEn: "" });
export const emptyChallenge = (): Challenge => ({ id: newId(), ar: "", en: "", choices: [emptyChoice(), emptyChoice(), emptyChoice()] });

export type DeckIssue = { ar: string; en: string };
/** Blocking issues per challenge: situation text, at least two written choices, and at least one choice with points. */
export function validateDeck(deck: Challenge[]): DeckIssue[] {
  const out: DeckIssue[] = [];
  if (!deck.length) out.push({ ar: "أضف موقفًا واحدًا على الأقل", en: "Add at least one situation" });
  deck.forEach((d, i) => {
    const n = i + 1;
    if (!d.ar.trim() && !d.en.trim()) out.push({ ar: `الموقف ${n}: اكتب نص الموقف`, en: `Situation ${n}: write the situation` });
    const written = d.choices.filter((c) => c.ar.trim() || c.en.trim());
    if (written.length < 2) out.push({ ar: `الموقف ${n}: اكتب إجابتين على الأقل`, en: `Situation ${n}: write at least two answers` });
    if (written.length && !written.some((c) => c.points > 0)) out.push({ ar: `الموقف ${n}: أعط نقاطًا لإجابة واحدة على الأقل`, en: `Situation ${n}: give points to at least one answer` });
    written.forEach((c) => { if (!c.whyAr.trim() && !c.whyEn.trim()) out.push({ ar: `الموقف ${n}: لكل إجابة سطر «لماذا» يظهر للمدرب`, en: `Situation ${n}: every answer needs a facilitator "why" line` }); });
  });
  return out;
}
/** Fill the missing language from the written one so the deck works in both. */
export function normalizeDeck(deck: Challenge[]): Challenge[] {
  return deck.map((d) => ({ ...d, ar: d.ar.trim() || d.en.trim(), en: d.en.trim() || d.ar.trim(), choices: d.choices.filter((c) => c.ar.trim() || c.en.trim()).map((c) => ({ ...c, ar: c.ar.trim() || c.en.trim(), en: c.en.trim() || c.ar.trim(), whyAr: c.whyAr.trim() || c.whyEn.trim(), whyEn: c.whyEn.trim() || c.whyAr.trim() })) }));
}
export const playableDeck = (deck: Challenge[]): Challenge[] => (validateDeck(deck).length ? [] : normalizeDeck(deck));

export function loadDeck(): Challenge[] | null {
  try { const raw = localStorage.getItem(DECK_KEY); if (!raw) return null; const p = JSON.parse(raw); if (!Array.isArray(p) || !p.length) return null; return p as Challenge[]; } catch { return null; }
}
export function saveDeck(deck: Challenge[]): void {
  try { localStorage.setItem(DECK_KEY, JSON.stringify(deck)); } catch { /* storage full or blocked: kept for this visit only */ }
}
export function resetDeck(): Challenge[] {
  try { localStorage.removeItem(DECK_KEY); } catch { /* ignore */ }
  return SAMPLE_DECK;
}
export const isSampleDeck = (deck: Challenge[]) => deck.length === SAMPLE_DECK.length && deck.every((d, i) => d.id === SAMPLE_DECK[i].id);
