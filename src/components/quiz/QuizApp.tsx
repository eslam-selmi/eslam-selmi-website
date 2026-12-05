import { useState } from "react";
import { Nav, Footer } from "@/components/home";
import type { QuizGame } from "@/lib/quiz/types";
import { QuizBuilder } from "./QuizBuilder";
import { Host } from "./Host";
import "./quiz.css";
import { Player } from "./Player";

export default function QuizApp({ play }: { play?: string }) {
  const [hosting, setHosting] = useState<QuizGame | null>(null);
  if (play) return <Player code={play} />;
  if (hosting) return <Host game={hosting} onExit={() => setHosting(null)} />;
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir="rtl">
      <Nav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20">
        <QuizBuilder onHost={setHosting} />
      </main>
      <Footer />
    </div>
  );
}
