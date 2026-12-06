import { createFileRoute } from "@tanstack/react-router";
import { GamesPage } from "@/components/games/GamesPage";

export const Route = createFileRoute("/games")({
  validateSearch: (s: Record<string, unknown>): { g?: "race" | "cards" | "play" } => ({ g: s.g === "race" || s.g === "cards" || s.g === "play" ? s.g : undefined }),
  head: ({ match }) => {
    const g = (match.search as { g?: string }).g;
    const T: Record<string, string> = { play: "المتدرب في أول يوم", race: "سباق الفرق", cards: "كروت الفرق المطبوعة" };
    const title = `${g && T[g] ? T[g] + " · " : "الألعاب · "}إسلام سلمي`;
    const desc = "ألعاب تدريبية للمدربين مع دليل للميسّر لكل لعبة.";
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }] };
  },
  component: Page,
});
function Page() {
  const { g } = Route.useSearch();
  return <GamesPage game={g} />;
}
