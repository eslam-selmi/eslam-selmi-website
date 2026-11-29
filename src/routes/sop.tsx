import { createFileRoute } from "@tanstack/react-router";
import { SopPage } from "@/components/templates/SopPage";
export const Route = createFileRoute("/sop")({
  head: () => ({ meta: [{ title: "بناء إجراء SOP · إسلام سلمي" }, { name: "description", content: "Build a step-by-step SOP for new joiners and export it." }] }),
  component: SopPage,
});
