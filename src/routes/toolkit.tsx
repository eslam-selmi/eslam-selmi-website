import { createFileRoute } from "@tanstack/react-router";
import { ToolkitPage } from "@/components/toolkit/ToolkitPage";

export const Route = createFileRoute("/toolkit")({
  validateSearch: (s: Record<string, unknown>): { tool?: string } => ({ tool: typeof s.tool === "string" && /^t\d{1,2}$/.test(s.tool) ? s.tool : undefined }),
  head: () => ({ meta: [{ title: "الأدوات · إسلام سلمي" }, { name: "description", content: "Practical tools for performance, training and development." }] }),
  component: Page,
});
function Page() {
  const { tool } = Route.useSearch();
  return <ToolkitPage toolId={tool} />;
}
