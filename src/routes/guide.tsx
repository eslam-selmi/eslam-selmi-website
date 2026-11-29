import { createFileRoute } from "@tanstack/react-router";
import { GuidePage } from "@/components/templates/GuidePage";
export const Route = createFileRoute("/guide")({
  head: () => ({ meta: [{ title: "دليل الاستخدام · إسلام سلمي" }, { name: "description", content: "How to use the tools, templates, SOP builder and games." }] }),
  component: GuidePage,
});
