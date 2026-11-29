import { createFileRoute } from "@tanstack/react-router";
import { GamesPage } from "@/components/games/GamesPage";

export const Route = createFileRoute("/games")({
  validateSearch: (s: Record<string, unknown>): { g?: "race" | "cards" | "play" } => ({ g: s.g === "race" || s.g === "cards" || s.g === "play" ? s.g : undefined }),
  head: () => ({ meta: [{ title: "الألعاب · إسلام سلمي" }, { name: "description", content: "Training games for trainers, with a facilitator guide for each." }] }),
  component: Page,
});
function Page() {
  const { g } = Route.useSearch();
  return <GamesPage game={g} />;
}
