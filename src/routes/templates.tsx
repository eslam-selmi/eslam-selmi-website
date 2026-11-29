import { createFileRoute } from "@tanstack/react-router";
import { TemplatesPage } from "@/components/templates/TemplatesPage";
export const Route = createFileRoute("/templates")({
  head: () => ({ meta: [{ title: "القوالب · إسلام سلمي" }, { name: "description", content: "Training and performance templates with your company name and logo." }] }),
  component: TemplatesPage,
});
