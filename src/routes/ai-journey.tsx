import { createFileRoute } from "@tanstack/react-router";
import { Journey } from "@/components/ai-journey/Journey";

export const Route = createFileRoute("/ai-journey")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { unlock?: 1 } => ({ unlock: s.unlock === 1 || s.unlock === "1" ? 1 : undefined }),
  head: () => ({ meta: [{ title: "المدرّب المُعزَّز · رحلة الذكاء الاصطناعي في التدريب" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});
function Page() {
  const { unlock } = Route.useSearch();
  return <Journey unlock={unlock === 1} />;
}
