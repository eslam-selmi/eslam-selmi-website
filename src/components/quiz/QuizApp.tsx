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
        <div className="qz5-wrap w-full">
          <div className="qz5-rays" />
          <form
            className="qz5-card"
            onSubmit={(e) => { e.preventDefault(); if (ok) window.location.href = "/quiz/join/" + code; }}
          >
            <span className="qz5-sticker">مسابقة مباشرة</span>
            <h1 className="qz5-h th">انضم إلى اللعبة</h1>
            <p className="qz5-sub">اكتب الرمز الظاهر على شاشة المدرب ثم اختر اسمك</p>
            {closed && <p className="qz5-closed">إنشاء الألعاب متوقف حاليا. لا يزال بإمكانك الانضمام إلى لعبة بالرمز.</p>}
            <input
              inputMode="numeric" autoFocus maxLength={6} value={code} dir="ltr" placeholder="••••••"
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="qz5-code tabular-nums"
            />
            <button disabled={!ok} className="qz5-btn">انضم الآن</button>
          </form>
        </div>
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
