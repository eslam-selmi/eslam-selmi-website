import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const QuizApp = lazy(() => import("@/components/quiz/QuizApp"));

export const Route = createFileRoute("/quiz")({
  // kept as a number so the router writes ?play=123456 (a string would be rewritten as ?play="123456"); codes never start with 0
  validateSearch: (s: Record<string, unknown>): { play?: number } => ({ play: /^[1-9]\d{5}$/.test(String(s.play ?? "")) ? Number(s.play) : undefined }),
  head: () => ({ meta: [{ title: "مسابقة تفاعلية · إسلام سلمي" }, { name: "description", content: "مسابقة تفاعلية مباشرة للمتدربين: انضم بالرمز وأجب مع الفريق." }, { property: "og:title", content: "مسابقة تفاعلية · إسلام سلمي" }, { property: "og:description", content: "مسابقة تفاعلية مباشرة للمتدربين: انضم بالرمز وأجب مع الفريق." }, { name: "robots", content: "noindex" }] }),
  component: Page,
});
function Page() {
  const { play } = Route.useSearch();
  return (
    <Suspense fallback={null}>
      <QuizApp play={play ? String(play) : undefined} />
    </Suspense>
  );
}
