import { useState } from "react";
import { Nav, Footer } from "@/components/home";
import { useI18n } from "@/lib/i18n";
import type { QuizGame } from "@/lib/quiz/types";
import { QuizBuilder } from "./QuizBuilder";

export default function QuizApp() {
  const { dir } = useI18n();
  const [, setHosting] = useState<QuizGame | null>(null);
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir="rtl" data-dir={dir}>
      <Nav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20">
        <QuizBuilder onHost={setHosting} />
      </main>
      <Footer />
    </div>
  );
}
