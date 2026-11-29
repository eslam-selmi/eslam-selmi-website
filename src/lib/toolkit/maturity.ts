/** Tool 6. Self-assessment against the five phases and key actions of the ATD CTDO Next Skills-Based Talent Development Maturity Model. Key actions are translated or condensed by us. The "reached" rule and the score are ours: the source gives no scoring. */
export type Ans = "" | "yes" | "partly" | "no";
export type Phase = { id: string; ar: string; en: string; indAr: string; indEn: string; actions: { ar: string; en: string }[] };
export const PHASES: Phase[] = [
  { id: "awareness", ar: "الوعي", en: "Awareness", indAr: "تدرك المنشأة أهمية التطوير القائم على المهارات لكنها لم تبدأ التنفيذ.", indEn: "The organization sees skills-based talent development as important but has not started implementing it.", actions: [
    { ar: "دراسة أفضل ممارسات التطوير القائم على المهارات", en: "Studies skills-based talent development best practices" },
    { ar: "إيصال قيمة المهارات داخل المنشأة", en: "Communicates the value of skills" },
    { ar: "تحديد الوظائف الحرجة", en: "Identifies critical positions" },
    { ar: "تحديد الوضع الحالي والمطلوب لمسار التطوير", en: "Identifies the current and desired states for the journey" }] },
  { id: "foundation", ar: "التأسيس", en: "Foundation", indAr: "تعتمد المنشأة استراتيجية شاملة للتطوير القائم على المهارات تدعم استراتيجية العمل وتستثمر فيها.", indEn: "The organization creates, agrees to and invests in a company-wide skills-based strategy that supports the business strategy.", actions: [
    { ar: "الاتفاق على تصنيف موحد للمهارات", en: "Agrees on a skills taxonomy" },
    { ar: "تنفيذ برامج تدريب لسد الفجوات المعروفة في الوظائف عالية الأثر", en: "Runs training for known skill gaps in high-potential and high-impact roles" },
    { ar: "إتاحة فرص اكتساب المهارات والنمو للموظفين", en: "Gives employees opportunities to build skills and grow" },
    { ar: "وجود أنظمة وإجراءات تدعم تطوير المهارات، منها استطلاع الموظفين لتحديد مهاراتهم", en: "Has systems and processes to support skill development, including polling employees to self-identify skills" },
    { ar: "تنفيذ تجارب صغيرة داخل الفرق أو الوظائف", en: "Completes small pilots within teams or functions" }] },
  { id: "expansion", ar: "التوسع", en: "Expansion", indAr: "تنتقل المنشأة إلى التطبيق على مستوى الشركة.", indEn: "The organization moves to company-wide implementation.", actions: [
    { ar: "ربط التطوير بعمليات الموارد البشرية والأعمال: الاستقطاب وإدارة الأداء والتعاقب", en: "Links it with HR and business processes such as hiring, performance management and succession planning" },
    { ar: "تصميم منظومة قائمة على المهارات", en: "Designs the skills-based ecosystem" },
    { ar: "إنشاء هيكل حوكمة وفريق عمل يضمن التوافق مع أهداف العمل", en: "Creates a governance structure and taskforce aligned with business objectives" },
    { ar: "استخراج رؤى جديدة من جهود التطوير", en: "Generates new insights from its efforts" }] },
  { id: "optimization", ar: "التحسين", en: "Optimization", indAr: "تضع المنشأة مقاييس وآليات تقييم لفاعلية البرامج وتتبع تقدم مهارات الموظفين.", indEn: "The organization sets metrics and evaluation to measure program effectiveness and track skill progression.", actions: [
    { ar: "ربط حوكمة التطوير بقيادة الأعمال", en: "Links its governance with business leadership" },
    { ar: "رفع توصيات عن التطوير ومراجعتها بانتظام", en: "Produces recommendations that are reviewed routinely" },
    { ar: "مقارنة المهارات الحالية بالمتطلبات المتوقعة", en: "Compares existing skills with anticipated requirements" }] },
  { id: "leading", ar: "الريادة", en: "Leading", indAr: "تدمج المنشأة التطوير القائم على المهارات في تخطيط القوى العاملة الاستراتيجي وتثبت أثره.", indEn: "The organization integrates skills-based development into strategic workforce planning and demonstrates its impact.", actions: [
    { ar: "اعتماد منهجيات رشيقة لتطوير المهارات", en: "Embraces agile methods for skill development" },
    { ar: "التعاون مع جهات خارجية وخبراء ومؤسسات تعليمية", en: "Collaborates with external organizations, experts and educational institutions" },
    { ar: "تخصيص موارد لإدارة المنظومة وتحسينها", en: "Dedicates resources to managing and improving the ecosystem" },
    { ar: "تطبيق مسارات وظيفية وتعاقب غير تقليدية", en: "Implements nontraditional career and succession strategies" }] },
];
export type Answers = Record<string, Ans>; // key "phase:index"
export const key = (p: string, i: number) => `${p}:${i}`;
export type PhaseResult = { id: string; yes: number; partly: number; no: number; blank: number; total: number; pct: number; met: boolean };
/** Ours: a phase is "met" when every one of its key actions is answered Yes. Working phase = first phase not met. Score = (yes + 0.5 x partly) / actions. */
export function evaluate(a: Answers): { phases: PhaseResult[]; working: string | null; answered: number; gaps: { phase: string; index: number; ans: Ans }[] } {
  const phases = PHASES.map((p) => {
    let yes = 0, partly = 0, no = 0, blank = 0;
    p.actions.forEach((_, i) => { const v = a[key(p.id, i)] ?? ""; if (v === "yes") yes++; else if (v === "partly") partly++; else if (v === "no") no++; else blank++; });
    const total = p.actions.length;
    return { id: p.id, yes, partly, no, blank, total, pct: Math.round(((yes + partly / 2) / total) * 100), met: yes === total };
  });
  const answered = phases.reduce((s, p) => s + p.total - p.blank, 0);
  const first = phases.find((p) => !p.met);
  const working = answered === 0 ? null : first ? first.id : "leading";
  const gaps = first ? PHASES.find((p) => p.id === first.id)!.actions.map((_, i) => ({ phase: first.id, index: i, ans: (a[key(first.id, i)] ?? "") as Ans })).filter((g) => g.ans !== "yes") : [];
  return { phases, working, answered, gaps };
}
