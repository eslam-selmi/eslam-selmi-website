import type { ReactNode } from "react";

export const OPTION_STYLES = [
  { bg: "bg-[oklch(0.3_0.08_252)]", ring: "border-[oklch(0.3_0.08_252)]", text: "text-white", soft: "bg-[oklch(0.3_0.08_252/0.1)]" },
  { bg: "bg-[oklch(0.5_0.1_195)]", ring: "border-[oklch(0.5_0.1_195)]", text: "text-white", soft: "bg-[oklch(0.5_0.1_195/0.1)]" },
  { bg: "bg-[oklch(0.4_0.09_235)]", ring: "border-[oklch(0.4_0.09_235)]", text: "text-white", soft: "bg-[oklch(0.4_0.09_235/0.1)]" },
  { bg: "bg-[oklch(0.46_0.08_175)]", ring: "border-[oklch(0.46_0.08_175)]", text: "text-white", soft: "bg-[oklch(0.46_0.08_175/0.1)]" },
  { bg: "bg-[oklch(0.26_0.06_262)]", ring: "border-[oklch(0.26_0.06_262)]", text: "text-white", soft: "bg-[oklch(0.26_0.06_262/0.1)]" },
  { bg: "bg-[oklch(0.52_0.09_215)]", ring: "border-[oklch(0.52_0.09_215)]", text: "text-white", soft: "bg-[oklch(0.52_0.09_215/0.1)]" },
];

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold tracking-wide text-[var(--accent-ink)]">{children}</p>;
}

export function DemoBanner() {
  return (
    <div className="rounded-xl border border-dashed border-[var(--accent-ink)]/40 bg-[var(--accent)]/10 px-4 py-2.5 text-xs sm:text-sm text-foreground/80">
      نسخة تجريبية: كل شيء محفوظ في متصفحك فقط ولا يلمس قاعدة بيانات الموقع. اللعب بين أجهزة مختلفة يحتاج الخطوة التالية (الربط بالقاعدة).
    </div>
  );
}
