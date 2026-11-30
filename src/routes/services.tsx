import { createFileRoute } from "@tanstack/react-router";
import { Nav, Footer, WhatsAppFloat, CalendlyDialog } from "@/components/home";
import { ServicesLedger, ProofLedger } from "@/components/home/Identity";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "الخدمات — إسلام سلمي للتدريب | Services — Eslam Selmi Training" },
      { name: "description", content: "Corporate training programs, learning and development consulting, and individual and trainer development with Eslam Selmi." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { dir } = useI18n();
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-accent/25" dir={dir}>
      <Nav />
      <ServicesLedger standalone />
      <ProofLedger />
      <Footer />
      <WhatsAppFloat />
      <CalendlyDialog />
    </div>
  );
}
