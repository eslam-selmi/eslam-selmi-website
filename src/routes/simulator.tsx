import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { GraduationCap, Loader2, Lock, Timer, BookOpen, Lightbulb, History, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/portal-auth";
import { PortalShell } from "@/components/PortalShell";
import { useI18n } from "@/lib/i18n";
import { ExamTool } from "@/components/tools/ExamTool";
import { TOOLS, fetchMyTools } from "@/lib/tools";
import { Nav } from "@/components/home";

// The simulator is open to every signed-in trainee, activated or not. The database decides (can_use_exam);
// until that function exists we fall back to the normal tool grant. No other tool is opened by this.
async function canUseExam(): Promise<boolean> {
  try {
    const { data, error } = await (supabase as any).rpc("can_use_exam");
    if (!error && data === true) return true;
  } catch { /* function not available yet */ }
  const ids = await fetchMyTools();
  return ids.includes("exam");
}

function VisitorView({ ar }: { ar: boolean }) {
  const m = TOOLS.exam;
  const tabs = [
    { i: Timer, a: "التدريب", e: "Practice" },
    { i: BookOpen, a: "المذاكرة", e: "Study" },
    { i: Lightbulb, a: "نصائح واستراتيجيات الاختبار", e: "Exam tips and strategies" },
    { i: History, a: "محاولاتي", e: "My attempts" },
  ];
  return (
    <div className="min-h-screen bg-background text-foreground" dir={ar ? "rtl" : "ltr"}>
      <Nav />
      <div className="px-4 pt-28 pb-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link to="/" className="text-sm underline opacity-70">{ar ? "الموقع الرئيسي" : "Main site"}</Link>
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl grid place-items-center bg-[var(--gold)]/15 text-[var(--gold)] shrink-0"><GraduationCap className="w-5 h-5" /></span>
          <div>
            <h1 className="text-xl font-extrabold">{ar ? m.ar : m.en}</h1>
            <p className="text-sm opacity-70">{ar ? m.descAr : m.descEn}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" aria-hidden>
          {tabs.map((x) => <span key={x.a} className="h-11 px-4 rounded-full border border-white/15 inline-flex items-center gap-2 text-sm font-bold opacity-70"><x.i className="h-4 w-4" />{ar ? x.a : x.e}<Lock className="h-3.5 w-3.5 opacity-60" /></span>)}
        </div>
        <div className="dash-card p-8 text-center space-y-3">
          <Lock className="w-8 h-8 mx-auto opacity-60" />
          <p className="font-bold text-lg">{ar ? "المحاكي متاح بعد التسجيل" : "The simulator opens after you sign up"}</p>
          <p className="text-sm opacity-70 max-w-md mx-auto">{ar ? "افتح حسابًا كمتدرب وسجّل بياناتك، وتبدأ استخدام المحاكي فورًا دون انتظار تفعيل." : "Create a trainee account with your details and start using the simulator right away, with no activation wait."}</p>
          <Link to="/auth" className="h-12 px-6 rounded-xl bg-[var(--gold)] text-black font-bold inline-flex items-center gap-2"><UserPlus className="h-4 w-4" />{ar ? "سجّل للدخول إلى الاختبار مباشرة" : "Sign up to enter the exam now"}</Link>
        </div>
      </div>
      </div>
    </div>
  );
}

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
  const [visitor, setVisitor] = useState(false);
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
        else setVisitor(true);
      }).catch(() => { if (!dead) setVisitor(true); });
      return () => { dead = true; };
    }
    canUseExam().then(setAllowed).catch(() => setAllowed(false));
  }, [user, role, loading, activationStatus, nav]);

  useEffect(() => {
    if (!user && fb) canUseExam().then(setAllowed).catch(() => setAllowed(false));
  }, [user, fb]);

  if (visitor && !u) return <VisitorView ar={ar} />;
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
