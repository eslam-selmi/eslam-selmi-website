import { Suspense, lazy } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Gamepad2, Printer } from "lucide-react";
import { Nav, Footer, WhatsAppFloat, AskSelmiFloat, CalendlyDialog } from "@/components/home";
import { useI18n } from "@/lib/i18n";
import { Guide } from "./Guide";
import { PlatformGuide } from "./PlatformGuide";
const TeamRace = lazy(() => import("./TeamRace"));
const PlatformerGame = lazy(() => import("./PlatformerGame"));
const PrintCards = lazy(() => import("./PrintCards"));
// learning-games mount (feature/learning-games): next line + the block after the games grid below
const LearnApp = lazy(() => import("@/components/learn/LearnApp"));

export function GamesPage({ game }: { game?: "race" | "cards" | "play" }) {
  const { lang, dir } = useI18n(); const ar = lang === "ar"; const t = (a: string, e: string) => (ar ? a : e);
  const Back = ar ? ArrowRight : ArrowLeft;
  const items = [
    { id: "play" as const, icon: Gamepad2, ar: "المتدرب في أول يوم", en: "First Day on the Floor", dAr: "لعبة مراحل: تجري وتقفز وتجمع النجوم، وكل بوابة تفتح بإجابة صحيحة عن موقف عمل. مرحلة واحدة نموذج أول.", dEn: "A level-based game: run, jump, collect stars, and open each gate with the right answer to a work situation. One first-prototype level.", tag: ar ? "للعب الفردي" : "Single player" },
    { id: "race" as const, icon: Gamepad2, ar: "سباق الفرق", en: "Team Race", dAr: "لعبة على الشاشة: فريقان وشخصيات تتحرك على لوحة، ومواقف عمل تعدّلها بنفسك ونقاط ودور لكل لاعب.", dEn: "On-screen game: two teams, characters moving on a board, work situations you edit yourself, points and a turn for every player.", tag: t("تفاعلية", "Interactive") },
    { id: "cards" as const, icon: Printer, ar: "كروت الفرق المطبوعة", en: "Printable team cards", dAr: "كروت مواقف تُطبع وتُقص وتُلعب في القاعة، مع صفحة إجابات للمدرب ودليل، ومحرر لكتابة مواقفك.", dEn: "Situation cards to print, cut and play in the room, with a facilitator answer page, a guide, and an editor for your own situations.", tag: t("للطباعة", "Printable") },
  ];
  const cur = items.find((x) => x.id === game);
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-accent/25" dir={dir}>
      <div className="print:hidden"><Nav /></div>
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20 print:pt-0">
        {cur ? (
          <section className="space-y-6">
            <Link to="/games" className="print:hidden inline-flex items-center gap-1.5 text-sm font-bold text-foreground/70 hover:text-foreground"><Back className="size-4" />{t("كل الألعاب", "All games")}</Link>
            <div><h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{ar ? cur.ar : cur.en}</h1><p className="mt-2 max-w-2xl text-foreground/70">{ar ? cur.dAr : cur.dEn}</p></div>
            <Suspense fallback={<p className="text-sm text-foreground/60">{t("جارٍ التحميل…", "Loading…")}</p>}>{cur.id === "play" ? <PlatformerGame /> : cur.id === "race" ? <TeamRace /> : <PrintCards />}</Suspense>
            {cur.id === "play" ? <PlatformGuide /> : <Guide mode={cur.id} />}
          </section>
        ) : (
          <section>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{t("ألعاب تدريبية", "Training games")}</h1>
            <p className="mt-3 max-w-2xl text-foreground/75">{t("ألعاب جاهزة للمدرب، لكل لعبة دليل: هدف التعلم، والتجهيز، والقواعد، وإدارة الجولة، وأسئلة النقاش. هذه نماذج أولى بمواقف تجريبية.", "Ready games for trainers. Every game has a guide: learning goal, setup, rules, running a round and debrief questions. These are first prototypes with sample situations.")}</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((x) => (
                <Link key={x.id} to="/games" search={{ g: x.id }} className="group flex flex-col gap-3 rounded-2xl border border-foreground/15 bg-card p-6 transition hover:border-accent">
                  <div className="flex items-center justify-between"><x.icon className="size-7 text-accent-ink" /><span className="rounded-full border border-foreground/20 px-2.5 py-0.5 text-xs font-bold">{x.tag}</span></div>
                  <h2 className="text-xl font-extrabold">{ar ? x.ar : x.en}</h2>
                  <p className="text-sm text-foreground/75">{ar ? x.dAr : x.dEn}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-bold text-accent-ink">{t("افتح اللعبة", "Open game")}<Back className="size-4 rotate-180" /></span>
                </Link>
              ))}
            </div>
            <div className="mt-16">
              <Suspense fallback={null}><LearnApp embedded /></Suspense>
            </div>
          </section>
        )}
      </main>
      <div className="print:hidden"><Footer /><WhatsAppFloat /><AskSelmiFloat /><CalendlyDialog /></div>
    </div>
  );
}
