import { useState } from "react";
import { ArrowLeft, ArrowRight, Mail, MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSiteProfile } from "@/lib/site-profile";
import { portraitSources } from "@/lib/optimized-images";
import { openCalendly } from "@/components/home/data";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import etecLicenseAsset from "@/assets/etec-license.png.asset.json";
import "./identity.css";

/* ---------- Brand lockup: "Eslam Selmi Training" ---------- */
export function TrainingBrand({ large = false, className = "" }: { large?: boolean; className?: string }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  return (
    <span className={`idn idn-brand ${large ? "lg" : ""} ${className}`} aria-label={ar ? "إسلام سلمي للتدريب" : "Eslam Selmi Training"}>
      <span className="idn-mark idn-serif" aria-hidden><span>{ar ? "س" : "S"}</span></span>
      <span className="idn-brand-txt">
        <span className="idn-brand-name idn-serif">{ar ? "إسلام سلمي" : "Eslam Selmi"}</span>
        <span className="idn-brand-sub">{ar ? "للتدريب" : "Training"}</span>
      </span>
    </span>
  );
}

function Num({ v }: { v: string }) {
  return <>{v.split(/(\d+\+?)/).map((x, i) => (/^\d/.test(x) ? <bdi key={i} dir="ltr">{x}</bdi> : x))}</>;
}

function useArrow() {
  const { lang } = useI18n();
  return lang === "ar" ? ArrowLeft : ArrowRight;
}

/* ---------- Hero ---------- */
export function IdentityHero() {
  const { lang } = useI18n();
  const { profile, links } = useSiteProfile();
  const portrait = portraitSources(profile.portrait);
  const Arrow = useArrow();
  const ar = lang === "ar";
  const facts = ar
    ? [
        { n: "9+", t: "سنوات خبرة في إدارة المواهب والأداء والتدريب المؤسسي" },
        { n: "11", t: "دولة منها متدربون" },
        { n: "ETEC", t: "مدرب معتمد من هيئة تقويم التعليم والتدريب" },
      ]
    : [
        { n: "9+", t: "years in talent, performance and corporate training" },
        { n: "11", t: "countries where my trainees come from" },
        { n: "ETEC", t: "certified trainer, Education & Training Evaluation Commission" },
      ];
  return (
    <section id="home" className="idn idn-hero">
      <div className="idn-wrap">
        <div className="idn-hero-grid">
          <div>
            <div className="idn-kicker">{ar ? "تدريب واستشارات التعلم والتطوير" : "Training and L&D consulting"}</div>
            <h1 className="idn-h1 idn-serif">
              {ar ? (
                <>تدريب مبني على <mark>احتياج الأداء</mark>، وأثره قابل للقياس</>
              ) : (
                <>Training built on real <mark>performance needs</mark>, with results you can measure</>
              )}
            </h1>
            <p className="idn-lead">
              {ar ? (
                <>أنا <b>إسلام سلمي</b>، مدرب ومستشار تعلم وتطوير. أساعد الشركات وفرق الموارد البشرية على تحويل التدريب من نشاط إلى نتيجة تظهر في العمل.</>
              ) : (
                <>I'm <b>Eslam Selmi</b>, a learning and development trainer and consultant. I help companies and HR teams turn training from an activity into a result you can see at work.</>
              )}
            </p>
            <div className="idn-cta">
              <button type="button" className="idn-btn" onClick={openCalendly}>
                {ar ? "احجز استشارة" : "Book a consultation"}
                <Arrow aria-hidden />
              </button>
              <a className="idn-link" href="#services">{ar ? "شاهد الخدمات" : "See the services"}</a>
            </div>
            <div className="idn-contact">
              <a href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden />{ar ? "واتساب" : "WhatsApp"} <bdi dir="ltr">{profile.phone}</bdi></a>
              <a href={links.email}><Mail aria-hidden /><bdi dir="ltr">{profile.email}</bdi></a>
            </div>
          </div>
          <div className="idn-portrait">
            <div className="idn-portrait-frame">
              <div className="idn-portrait-bg" aria-hidden />
              <img src={portrait.src} srcSet={portrait.srcSet} sizes="(min-width: 1024px) 40vw, 90vw" width={1024} height={1024} loading="eager" decoding="async" alt={ar ? "إسلام سلمي" : "Eslam Selmi"} />
            </div>
            <div className="idn-cap">
              <b className="idn-cap-name idn-serif">{ar ? "إسلام سلمي" : "Eslam Selmi"}</b>
              <small>{ar ? "رئيس التعلم والتطوير · المملكة العربية السعودية" : "Head of Learning & Development · KSA"}</small>
            </div>
          </div>
        </div>
        <div className="idn-facts">
          {facts.map((f) => (
            <div className="idn-fact" key={f.n}>
              <span className="idn-fact-n idn-serif"><Num v={f.n} /></span>
              <span className="idn-fact-t">{f.t}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Services ---------- */
type Svc = { n: string; title: string; one: string; who: string; out: string; how: string; cta: string; wa: string };
function useServices(): Svc[] {
  const { lang } = useI18n();
  return lang === "ar"
    ? [
        { n: "01", title: "برامج تدريب للشركات", one: "تدريب لفرق العمل، أونلاين أو حضوريًا، يُبنى على وظائفهم وأهداف الشركة.",
          who: "الشركات والمؤسسات، وإدارات الموارد البشرية والتعلم والتطوير.",
          out: "فريق يتدرّب على مهارات مرتبطة بعمله الفعلي، وبرنامج واضح الأهداف والمحتوى والتقييم.",
          how: "نبدأ بجلسة قصيرة لفهم احتياج الفريق، ثم أصمّم البرنامج وأقدّمه وأقيس النتيجة.",
          cta: "اطلب برنامجًا لشركتك", wa: "برامج تدريب للشركات" },
        { n: "02", title: "استشارات التعلم والتطوير", one: "تشخيص احتياج التدريب وبناء خطة قابلة للتنفيذ، مع قياس الأداء قبل التدريب وبعده.",
          who: "مديرو الموارد البشرية والتعلم والتطوير، وأصحاب الأعمال الذين يريدون ميزانية تدريب تُصرف في مكانها.",
          out: "خطة تدريب مبنية على فجوات أداء محددة، وطريقة لقياس أثرها على العمل.",
          how: "تحليل الاحتياج، ترتيب الأولويات، تصميم المسار التعليمي، ومؤشرات القياس.",
          cta: "احجز استشارة", wa: "استشارات التعلم والتطوير" },
        { n: "03", title: "تدريب الأفراد والمدربين", one: "جلسات فردية ودورات للمهنيين والمدربين الجدد والخريجين.",
          who: "مهنيون يريدون تطوير مسارهم، ومدربون يبنون ممارستهم، وخريجون جدد.",
          out: "أولويات واضحة وخطوات عملية تبدأ بها في الأسبوع نفسه.",
          how: "جلسة فردية لمراجعة تحديات العمل، أو مسار تدريب المدربين (TOT)، أو دورة من دورات الموقع.",
          cta: "احجز جلسة فردية", wa: "تدريب الأفراد والمدربين" },
      ]
    : [
        { n: "01", title: "Corporate training programs", one: "Training for teams, online or on site, built around their jobs and the company's goals.",
          who: "Companies and organisations, and their HR and L&D departments.",
          out: "A team trained on skills tied to its actual work, with clear objectives, content and assessment.",
          how: "A short call to understand the team's need, then I design the program, deliver it and measure the result.",
          cta: "Request a program for your company", wa: "Corporate training programs" },
        { n: "02", title: "Learning & development consulting", one: "Diagnose the training need and build a plan you can execute, with performance measured before and after.",
          who: "HR and L&D managers, and owners who want the training budget spent where it matters.",
          out: "A training plan built on specific performance gaps, and a way to measure its effect on the job.",
          how: "Needs analysis, priorities, learning path design, and the measures to track.",
          cta: "Book a consultation", wa: "Learning & development consulting" },
        { n: "03", title: "Individual and trainer development", one: "One-on-one sessions and courses for professionals, new trainers and graduates.",
          who: "Professionals growing their career, trainers building their practice, new graduates.",
          out: "Clear priorities and practical steps you can start on the same week.",
          how: "A one-on-one session on your work challenges, the Training of Trainers (TOT) track, or one of the courses on this site.",
          cta: "Book a one-on-one session", wa: "Individual and trainer development" },
      ];
}

export function ServicesLedger({ standalone = false }: { standalone?: boolean }) {
  const { lang } = useI18n();
  const { links } = useSiteProfile();
  const services = useServices();
  const Arrow = useArrow();
  const ar = lang === "ar";
  const H = standalone ? "h1" : "h2";
  return (
    <section id="services" className="idn idn-sec" style={standalone ? { paddingTop: "8rem" } : undefined}>
      <div className="idn-wrap">
        <div className="idn-kicker">{ar ? "الخدمات" : "Services"}</div>
        <H className="idn-h2 idn-serif">{ar ? "ثلاث خدمات، كل واحدة لها جمهور ونتيجة واضحة" : "Three services, each with a clear audience and outcome"}</H>
        <div className="idn-svc-list">
          {services.map((s) => (
            <article className="idn-svc" key={s.n}>
              <div className="idn-svc-n idn-serif" aria-hidden>{s.n}</div>
              <div>
                <h3 className="idn-svc-title idn-serif">{s.title}</h3>
                <p className="idn-svc-one">{s.one}</p>
              </div>
              <div className="idn-svc-cols">
                <div><h4>{ar ? "لمن" : "Who it's for"}</h4><p>{s.who}</p></div>
                <div><h4>{ar ? "النتيجة" : "Outcome"}</h4><p>{s.out}</p></div>
                <div className="idn-svc-how"><h4>{ar ? "كيف نشتغل" : "How it works"}</h4><p>{s.how}</p></div>
                <div className="idn-svc-act">
                  <button type="button" className="idn-btn" onClick={openCalendly}>{s.cta}<Arrow aria-hidden /></button>
                  <a className="idn-link" target="_blank" rel="noopener noreferrer"
                    href={`${links.whatsapp}?text=${encodeURIComponent(ar ? `مرحبًا إسلام، أريد الاستفسار عن: ${s.wa}` : `Hi Eslam, I'd like to ask about: ${s.wa}`)}`}>
                    {ar ? "أو راسلني على واتساب" : "or message me on WhatsApp"}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Proof: only facts that exist on the site ---------- */
export function ProofLedger() {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const ar = lang === "ar";
  const rows = ar
    ? [
        { n: "9+ سنوات", t: "خبرة في إدارة المواهب وإدارة الأداء والتدريب المؤسسي." },
        { n: "11 دولة", t: "متدربون من 11 دولة، يظهرون على خريطة الموقع." },
        { n: "مدرب معتمد", t: "رخصة مدرب مهني من هيئة تقويم التعليم والتدريب (ETEC).", act: true },
        { n: "شهادات قابلة للتحقق", t: "كل شهادة تصدر من هذا الموقع لها رقم ورابط تحقق يفتحه أي شخص ليتأكد منها." },
      ]
    : [
        { n: "9+ years", t: "In talent management, performance management and corporate training." },
        { n: "11 countries", t: "Trainees from 11 countries, shown on the map on this site." },
        { n: "Certified trainer", t: "Professional trainer license from the Education & Training Evaluation Commission (ETEC).", act: true },
        { n: "Verifiable certificates", t: "Every certificate issued from this site has a number and a verification link anyone can open to check it." },
      ];
  return (
    <section id="proof" className="idn idn-sec idn-proof">
      <div className="idn-wrap">
        <div className="idn-kicker">{ar ? "ما يمكن التحقق منه" : "What you can verify"}</div>
        <h2 className="idn-h2 idn-serif">{ar ? "أرقام ووثائق حقيقية، وليس وعودًا" : "Real numbers and documents, not promises"}</h2>
        <div className="idn-proof-list">
          {rows.map((r) => (
            <div className="idn-prow" key={r.n}>
              <div className="idn-prow-n idn-serif"><Num v={r.n} /></div>
              <p className="idn-prow-t">{r.t}</p>
              {r.act ? <button type="button" className="idn-link" onClick={() => setOpen(true)}>{ar ? "عرض الرخصة" : "View the license"}</button> : <span />}
            </div>
          ))}
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl w-[calc(100%-1.5rem)] max-h-[85dvh] bottom-auto top-[50%] translate-y-[-50%] rounded-2xl p-2 sm:p-3 bg-card data-[state=open]:slide-in-from-bottom-0 data-[state=closed]:slide-out-to-bottom-0">
          <img src={etecLicenseAsset.url} alt={ar ? "رخصة مدرب مهنية، هيئة تقويم التعليم والتدريب" : "Professional Trainer License, ETEC"} className="w-full h-auto rounded-lg" />
        </DialogContent>
      </Dialog>
    </section>
  );
}
