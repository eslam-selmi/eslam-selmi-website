import { useEffect, useState } from "react";
import { Nav, Footer } from "@/components/home";
import type { QuizGame } from "@/lib/quiz/types";
import { isAdmin } from "@/lib/quiz/live";
import { QuizBuilder } from "./QuizBuilder";
import { Host } from "./Host";
import "./quiz.css";
import { Player } from "./Player";

function JoinScreen() {
  const [code, setCode] = useState("");
  const ok = /^\d{6}$/.test(code);
  return (
    <div className="grid min-h-screen place-items-center bg-background px-5 text-foreground" dir="rtl">
      <form
        className="w-full max-w-sm text-center"
        onSubmit={(e) => { e.preventDefault(); if (ok) window.location.href = "/quiz?play=" + code; }}
      >
        <h1 className="text-4xl font-extrabold leading-tight">انضم إلى <span className="text-[var(--accent-ink)]">اللعبة</span></h1>
        <p className="mt-3 text-sm text-foreground/60">اكتب الرمز المكوّن من 6 أرقام الظاهر على شاشة المدرب.</p>
        <input
          inputMode="numeric" autoFocus maxLength={6} value={code} dir="ltr" placeholder="000000"
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="mt-6 w-full rounded-2xl border border-input bg-card px-4 py-4 text-center text-3xl font-extrabold tracking-[0.3em] tabular-nums"
        />
        <button disabled={!ok} className="qz-cta mt-4 w-full rounded-2xl px-5 py-3.5 text-base font-extrabold disabled:opacity-40">انضم</button>
      </form>
    </div>
  );
}

export default function QuizApp({ play }: { play?: string }) {
  const [hosting, setHosting] = useState<QuizGame | null>(null);
  const [admin, setAdmin] = useState<boolean | null>(null);
  useEffect(() => { if (!play) isAdmin().then(setAdmin); }, [play]);
  if (play) return <Player code={play} />;
  if (admin === null) return <div className="min-h-screen bg-background" />;
  if (!admin) return <JoinScreen />;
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
