import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const QuizApp = lazy(() => import("@/components/quiz/QuizApp"));

export const Route = createFileRoute("/quiz")({
  validateSearch: (s: Record<string, unknown>): { play?: string } => ({ play: /^\d{6}$/.test(String(s.play ?? "")) ? String(s.play) : undefined }),
  head: () => ({ meta: [{ title: "مسابقة تفاعلية · إسلام سلمي" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});
function Page() {
  const { play } = Route.useSearch();
  return (
    <Suspense fallback={null}>
      <QuizApp play={play} />
    </Suspense>
  );
}
