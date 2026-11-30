import { useState } from "react";
import { ArrowLeft, ArrowRight, Mail, MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSiteProfile } from "@/lib/site-profile";
import { portraitSources } from "@/lib/optimized-images";
import { openCalendly } from "@/components/home/data";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import etecLicenseAsset from "@/assets/etec-license.png.asset.json";
import "./hero-a.css";

function Num({ v }: { v: string }) {
  return <>{v.split(/(\d+\+?)/).map((x, i) => (/^\d/.test(x) ? <bdi key={i} dir="ltr">{x}</bdi> : x))}</>;
}

/** Direction A: the logo symbol is the stage. Top section of the home page. */
export function HeroA() {
  const { lang } = useI18n();
  const { profile, links } = useSiteProfile();
  const portrait = portraitSources(profile.portrait);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const facts = ar
    ? [
        { n: "9+", t: "سنوات خبرة في المواهب والأداء والتدريب المؤسسي" },
        { n: "11", t: "دولة منها متدربون" },
        { n: "ETEC", t: "مدرب معتمد من هيئة تقويم التعليم والتدريب", license: true },
      ]
    : [
        { n: "9+", t: "years in talent, performance and corporate training" },
        { n: "11", t: "countries where my trainees come from" },
        { n: "ETEC", t: "certified trainer, Education & Training Evaluation Commission", license: true },
      ];
  return (
    <section id="home" className="hra">
      <div className="hra-stage" aria-hidden>
        <img className="hra-wm hra-wm-light" src={profile.logo} alt="" />
        <img className="hra-wm hra-wm-dark" src={profile.logoDark} alt="" />
      </div>
      <div className="hra-grid">
        <div className="hra-copy">
          <div className="hra-k">{ar ? "تدريب واستشارات التعلم والتطوير" : "Training and L&D consulting"}</div>
          <h1 className="hra-h1">
            {ar ? (
              <>تدريب يبدأ من <em>احتياج الأداء</em> وينتهي بأثر تقيسه</>
            ) : (
              <>Training that starts from <em>performance needs</em> and ends in results you can measure</>
            )}
          </h1>
          <p className="hra-lead">
            {ar
              ? "أنا إسلام سلمي، مدرب ومستشار تعلم وتطوير. أساعد الشركات وفرق الموارد البشرية على تحويل التدريب من نشاط إلى نتيجة تظهر في العمل."
              : "I'm Eslam Selmi, a learning and development trainer and consultant. I help companies and HR teams turn training from an activity into a result you can see at work."}
          </p>
          <div className="hra-btns">
            <button type="button" className="hra-b1" onClick={openCalendly}>
              {ar ? "احجز استشارة" : "Book a consultation"}
              <Arrow aria-hidden />
            </button>
            <a className="hra-b2" href="#services">{ar ? "شاهد الخدمات" : "See the services"}</a>
          </div>
          <div className="hra-contact">
            <a href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden />{ar ? "واتساب" : "WhatsApp"} <bdi dir="ltr">{profile.phone}</bdi></a>
            <a href={links.email}><Mail aria-hidden /><bdi dir="ltr">{profile.email}</bdi></a>
          </div>
        </div>
        <div className="hra-person">
          <img src={portrait.src} srcSet={portrait.srcSet} sizes="(min-width: 1024px) 42vw, 90vw" width={1024} height={1024} loading="eager" decoding="async" fetchPriority="high" alt={ar ? "إسلام سلمي" : "Eslam Selmi"} />
        </div>
        <div className="hra-facts">
          {facts.map((f, i) => (
            <div className="hra-f" style={{ ["--o" as string]: `${i * 22}px` }} key={f.n}>
              <i aria-hidden />
              <b><Num v={f.n} /></b>
              {f.license ? (
                <button type="button" className="hra-fl" onClick={() => setLicenseOpen(true)}>{f.t}<span>{ar ? "عرض الرخصة" : "View license"}</span></button>
              ) : (
                <span>{f.t}</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <Dialog open={licenseOpen} onOpenChange={setLicenseOpen}>
        <DialogContent className="max-w-3xl w-[calc(100%-1.5rem)] max-h-[85dvh] bottom-auto top-[50%] translate-y-[-50%] rounded-2xl p-2 sm:p-3 bg-card data-[state=open]:slide-in-from-bottom-0 data-[state=closed]:slide-out-to-bottom-0">
          <img src={etecLicenseAsset.url} alt={ar ? "رخصة مدرب مهنية، هيئة تقويم التعليم والتدريب" : "Professional Trainer License, ETEC"} className="w-full h-auto rounded-lg" />
        </DialogContent>
      </Dialog>
    </section>
  );
}
