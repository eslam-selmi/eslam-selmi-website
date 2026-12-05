import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const QuizApp = lazy(() => import("@/components/quiz/QuizApp"));

export const Route = createFileRoute("/quiz")({
  head: () => ({ meta: [{ title: "مسابقة تفاعلية · إسلام سلمي" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <Suspense fallback={null}>
      <QuizApp />
    </Suspense>
  ),
});
