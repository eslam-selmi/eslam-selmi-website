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
  const { lang, dir } = useI18n();
  const ar = lang === "ar";
  const t = (a: string, e: string) => (ar ? a : e);
  const Back = ar ? ArrowRight : ArrowLeft;
  const items = [
    {
      id: "play" as const,
      icon: Gamepad2,
      ar: "المتدرب في أول يوم",
      en: "First Day on the Floor",
      dAr: "لعبة مراحل: تجري وتقفز وتجمع النجوم، وكل بوابة تفتح بإجابة صحيحة عن موقف عمل. مرحلة واحدة نموذج أول.",
      dEn: "A level-based game: run, jump, collect stars, and open each gate with the right answer to a work situation. One first-prototype level.",
      tag: ar ? "للعب الفردي" : "Single player",
    },
    {
      id: "race" as const,
      icon: Gamepad2,
      ar: "سباق الفرق",
      en: "Team Race",
      dAr: "لعبة على الشاشة: فريقان وشخصيات تتحرك على لوحة، ومواقف عمل تعدّلها بنفسك ونقاط ودور لكل لاعب.",
      dEn: "On-screen game: two teams, characters moving on a board, work situations you edit yourself, points and a turn for every player.",
      tag: t("تفاعلية", "Interactive"),
    },
    {
      id: "cards" as const,
      icon: Printer,
      ar: "كروت الفرق المطبوعة",
      en: "Printable team cards",
      dAr: "كروت مواقف تُطبع وتُقص وتُلعب في القاعة، مع صفحة إجابات للمدرب ودليل، ومحرر لكتابة مواقفك.",
      dEn: "Situation cards to print, cut and play in the room, with a facilitator answer page, a guide, and an editor for your own situations.",
      tag: t("للطباعة", "Printable"),
    },
  ];
  const cur = items.find((x) => x.id === game);
  return (
    <div
      className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-accent/25"
      dir={dir}
    >
      <div className="print:hidden">
        <Nav />
      </div>
      <main
        className={cur ? "mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20 print:pt-0" : "print:pt-0"}
      >
        {cur ? (
          <section className="space-y-6">
            <Link
              to="/games"
              className="print:hidden inline-flex items-center gap-1.5 text-sm font-bold text-foreground/70 hover:text-foreground"
            >
              <Back className="size-4" />
              {t("كل الألعاب", "All games")}
            </Link>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {ar ? cur.ar : cur.en}
              </h1>
              <p className="mt-2 max-w-2xl text-foreground/70">{ar ? cur.dAr : cur.dEn}</p>
            </div>
            <Suspense
              fallback={
                <p className="text-sm text-foreground/60">{t("جارٍ التحميل…", "Loading…")}</p>
              }
            >
              {cur.id === "play" ? (
                <PlatformerGame />
              ) : cur.id === "race" ? (
                <TeamRace />
              ) : (
                <PrintCards />
              )}
            </Suspense>
            {cur.id === "play" ? <PlatformGuide /> : <Guide mode={cur.id} />}
          </section>
        ) : (
          <section>
            {/* learning-games mount (feature/learning-games): the old cards grid and its heading were hidden at the owner's request */}
            <Suspense fallback={null}>
              <LearnApp embedded />
            </Suspense>
          </section>
        )}
      </main>
      <div className="print:hidden">
        <Footer />
        <WhatsAppFloat />
        <AskSelmiFloat />
        <CalendlyDialog />
      </div>
    </div>
  );
}
