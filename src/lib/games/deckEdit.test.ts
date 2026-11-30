import { describe, it, expect, beforeEach } from "vitest";
import { DECK_KEY, emptyChallenge, isSampleDeck, loadDeck, normalizeDeck, playableDeck, resetDeck, saveDeck, validateDeck } from "./deckEdit";
import { SAMPLE_DECK } from "./sampleDeck";
import { startGame } from "./race";

const store: Record<string, string> = {};
const localStorageMock = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
beforeEach(() => { for (const k of Object.keys(store)) delete store[k]; (globalThis as any).localStorage = localStorageMock; });

const good = () => [{ id: "x1", ar: "عميل غاضب يرفع صوته عند الكاونتر", en: "", choices: [
  { ar: "أعتذر وأسمعه حتى يهدأ ثم أعرض حلًا", en: "", points: 3 as const, whyAr: "تهدئة ثم حل", whyEn: "" },
  { ar: "أرفع صوتي مثله", en: "", points: 0 as const, whyAr: "تصعيد", whyEn: "" },
  { ar: "أتجاهله وأكمل عملي", en: "", points: 1 as const, whyAr: "لا حل", whyEn: "" },
] }];

describe("editable deck", () => {
  it("sample deck is valid and playable", () => {
    expect(validateDeck(SAMPLE_DECK)).toEqual([]);
    expect(playableDeck(SAMPLE_DECK).length).toBe(SAMPLE_DECK.length);
  });
  it("catches missing situation and missing choices", () => {
    const d = emptyChallenge();
    const issues = validateDeck([d]);
    expect(issues.some((x) => x.ar.includes("نص الموقف"))).toBe(true);
    expect(issues.some((x) => x.ar.includes("إجابتين"))).toBe(true);
    expect(playableDeck([d])).toEqual([]);
  });
  it("catches zero points and missing why lines on written choices", () => {
    const d = good(); d[0].choices = d[0].choices.map((c) => ({ ...c, points: 0 as const, whyAr: "" }));
    const issues = validateDeck(d);
    expect(issues.some((x) => x.ar.includes("نقاط"))).toBe(true);
    expect(issues.some((x) => x.ar.includes("لماذا"))).toBe(true);
  });
  it("requires points on at least one written choice", () => {
    const d = good(); d[0].choices = d[0].choices.map((c) => ({ ...c, points: 0 as const }));
    expect(validateDeck(d).some((x) => x.ar.includes("نقاط"))).toBe(true);
  });
  it("fills the unwritten language from the written one", () => {
    const n = normalizeDeck(good());
    expect(n[0].en).toBe("عميل غاضب يرفع صوته عند الكاونتر");
    expect(n[0].choices[0].whyEn).toBe("تهدئة ثم حل");
  });
  it("persists on the device and resets to the sample", () => {
    expect(loadDeck()).toBeNull();
    saveDeck(good());
    expect(loadDeck()![0].id).toBe("x1");
    const r = resetDeck();
    expect(localStorage.getItem(DECK_KEY)).toBeNull();
    expect(isSampleDeck(r)).toBe(true);
    expect(isSampleDeck(good())).toBe(false);
  });
  it("a custom deck starts a real game", () => {
    const g = startGame(["أ", "ب"], [["لاعب"], ["لاعب"]], playableDeck(good()), { rounds: 1, trackLength: 12, seed: 7 });
    expect(g).not.toBeNull();
    expect(g!.current!.id).toBe("x1");
  });
});
