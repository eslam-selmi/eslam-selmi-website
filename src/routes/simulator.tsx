import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, Loader2, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/portal-auth";
import { PortalShell } from "@/components/PortalShell";
import { useI18n } from "@/lib/i18n";
import { ExamTool } from "@/components/tools/ExamTool";
import { TOOLS, fetchMyTools } from "@/lib/tools";

export const Route = createFileRoute("/simulator")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "محاكي رخصة المدرب المهني · إسلام سلمي" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SimulatorPage,
});

function SimulatorPage() {
  const { user, role, loading, activationStatus } = useAuth();
  const { lang } = useI18n();
  const nav = useNavigate();
  const ar = lang === "ar";
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [fb, setFb] = useState<{ id: string; email?: string | null } | null>(null);
  const u = user ?? fb;

  useEffect(() => {
    if (loading) return;
    if (!user) {
      let dead = false;
      supabase.auth.getSession().then(({ data }) => {
        if (dead) return;
        if (data.session?.user) setFb({ id: data.session.user.id, email: data.session.user.email });
        else nav({ to: "/auth" });
      }).catch(() => { if (!dead) nav({ to: "/auth" }); });
      return () => { dead = true; };
    }
    if (role !== "admin" && (activationStatus === "pending" || activationStatus === "rejected")) { nav({ to: "/onboarding" }); return; }
    fetchMyTools().then((ids) => setAllowed(ids.includes("exam"))).catch(() => setAllowed(null));
  }, [user, role, loading, activationStatus, nav]);

  useEffect(() => {
    if (!user && fb) fetchMyTools().then((ids) => setAllowed(ids.includes("exam"))).catch(() => setAllowed(null));
  }, [user, fb]);

  if (loading || !u || allowed === null) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  }

  const m = TOOLS.exam;
  return (
    <PortalShell userId={u.id} role={role === "admin" ? "admin" : "trainee"} userLabel={u.email ?? undefined}>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl grid place-items-center bg-[var(--gold)]/15 text-[var(--gold)] shrink-0"><GraduationCap className="w-5 h-5" /></span>
          <div>
            <h1 className="text-xl font-extrabold">{ar ? m.ar : m.en}</h1>
            <p className="text-sm opacity-70">{ar ? m.descAr : m.descEn}</p>
          </div>
        </div>
        {allowed ? (
          <ExamTool ar={ar} />
        ) : (
          <div className="dash-card p-8 text-center space-y-2 max-w-md mx-auto">
            <Lock className="w-8 h-8 mx-auto opacity-60" />
            <p className="font-bold">{ar ? "هذه الأداة غير مفعّلة لحسابك حاليًا." : "This tool is not enabled for your account."}</p>
            <p className="text-sm opacity-70">{ar ? "تواصل مع الإدارة لتفعيلها." : "Contact the administrator to enable it."}</p>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
