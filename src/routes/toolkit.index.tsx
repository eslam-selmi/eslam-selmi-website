import { createFileRoute, redirect } from "@tanstack/react-router";
import { ToolkitPage } from "@/components/toolkit/ToolkitPage";
import { TOOL_SLUGS } from "@/lib/toolkit/slugs";

export const Route = createFileRoute("/toolkit/")({
  validateSearch: (s: Record<string, unknown>): { tool?: string } => ({ tool: typeof s.tool === "string" && /^t\d{1,2}$/.test(s.tool) ? s.tool : undefined }),
  // Old shared links (?tool=t43) go to the readable address.
  beforeLoad: ({ search }) => {
    const slug = search.tool ? TOOL_SLUGS[search.tool] : undefined;
    if (slug) throw redirect({ to: "/toolkit/$slug", params: { slug }, replace: true });
  },
  head: () => ({ meta: [{ title: "الأدوات · إسلام سلمي" }, { name: "description", content: "Practical tools for performance, training and development." }, { property: "og:url", content: "https://eslam-selmi.com/toolkit" }], links: [{ rel: "canonical", href: "https://eslam-selmi.com/toolkit" }] }),
  component: () => <ToolkitPage />,
});
