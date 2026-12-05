import { useEffect, useState } from "react";
import { Nav, Footer } from "@/components/home";
import type { QuizGame } from "@/lib/quiz/types";
import { quizOpen } from "@/lib/quiz/live";
import { QuizBuilder } from "./QuizBuilder";
import { Host } from "./Host";
import "./quiz.css";
import { Player } from "./Player";

function JoinScreen({ closed }: { closed?: boolean }) {
  const [code, setCode] = useState("");
  const ok = /^\d{6}$/.test(code);
  return (
    <div className="qz-stage" dir="rtl">
      <div className="mx-auto grid min-h-full max-w-md place-items-center px-5 py-10">
        <form
          className="w-full text-center"
          onSubmit={(e) => { e.preventDefault(); if (ok) window.location.href = "/quiz?play=" + code; }}
        >
          <span className="qz-chip">مسابقة مباشرة</span>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.15] sm:text-6xl">انضم إلى<br /><span className="qz-hl">اللعبة</span></h1>
          {closed && <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70">إنشاء الألعاب متوقف حاليا. لا يزال بإمكانك الانضمام إلى لعبة بالرمز.</p>}
          <p className="mt-4 text-sm text-white/60">اكتب الرمز الظاهر على شاشة المدرب ثم اختر اسمك.</p>
          <div className="qz-code mt-8 w-full !px-4 !py-3">
            <input
              inputMode="numeric" autoFocus maxLength={6} value={code} dir="ltr" placeholder="••••••"
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="w-full bg-transparent text-center text-5xl font-extrabold tracking-[0.18em] text-white tabular-nums outline-none placeholder:text-white/25"
            />
          </div>
          <button disabled={!ok} className="qz-cta mt-5 w-full rounded-2xl px-5 py-4 text-lg font-extrabold disabled:opacity-50">انضم الآن</button>
        </form>
      </div>
    </div>
  );
}

export default function QuizApp({ play }: { play?: string }) {
  const [hosting, setHosting] = useState<QuizGame | null>(null);
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => { if (!play) quizOpen().then(setOpen); }, [play]);
  if (play) return <Player code={play} />;
  if (open === null) return <div className="min-h-screen bg-background" />;
  if (!open) return <JoinScreen closed />;
  if (hosting) return <Host game={hosting} live onExit={() => setHosting(null)} />;
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir="rtl">
      <Nav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20">
        <QuizBuilder onHost={(g) => setHosting(g)} />
      </main>
      <Footer />
    </div>
  );
}
