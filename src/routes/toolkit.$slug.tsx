import { createFileRoute, redirect } from "@tanstack/react-router";
import { ToolkitPage } from "@/components/toolkit/ToolkitPage";
import { SLUG_TO_ID } from "@/lib/toolkit/slugs";
import { TOOL_DEFS } from "@/lib/toolkit/registry";

export const Route = createFileRoute("/toolkit/$slug")({
  beforeLoad: ({ params }) => {
    if (!SLUG_TO_ID[params.slug]) throw redirect({ to: "/toolkit", search: {}, replace: true });
  },
  head: ({ params }) => {
    const d = TOOL_DEFS.find((x) => x.id === SLUG_TO_ID[params.slug]);
    if (!d) return {};
    const title = `${d.ar} · إسلام سلمي`;
    return { meta: [{ title }, { name: "description", content: d.descAr }, { property: "og:title", content: title }, { property: "og:description", content: d.descAr }, { property: "og:url", content: `https://eslam-selmi.com/toolkit/${params.slug}` }, { name: "twitter:title", content: title }, { name: "twitter:description", content: d.descAr }], links: [{ rel: "canonical", href: `https://eslam-selmi.com/toolkit/${params.slug}` }] };
  },
  component: Page,
});
function Page() {
  const { slug } = Route.useParams();
  return <ToolkitPage toolId={SLUG_TO_ID[slug]} />;
}
