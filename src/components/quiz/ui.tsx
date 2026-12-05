import type { ReactNode } from "react";

export const OPTION_STYLES = [
  { bg: "bg-[oklch(0.32_0.09_252)]", ring: "border-[oklch(0.32_0.09_252)]", text: "text-white", soft: "bg-[oklch(0.32_0.09_252/0.08)]" },
  { bg: "bg-[oklch(0.62_0.12_195)]", ring: "border-[oklch(0.62_0.12_195)]", text: "text-[oklch(0.14_0.05_252)]", soft: "bg-[oklch(0.62_0.12_195/0.12)]" },
  { bg: "bg-[oklch(0.45_0.1_230)]", ring: "border-[oklch(0.45_0.1_230)]", text: "text-white", soft: "bg-[oklch(0.45_0.1_230/0.1)]" },
  { bg: "bg-[oklch(0.78_0.1_200)]", ring: "border-[oklch(0.78_0.1_200)]", text: "text-[oklch(0.14_0.05_252)]", soft: "bg-[oklch(0.78_0.1_200/0.16)]" },
  { bg: "bg-[oklch(0.25_0.07_262)]", ring: "border-[oklch(0.25_0.07_262)]", text: "text-white", soft: "bg-[oklch(0.25_0.07_262/0.08)]" },
  { bg: "bg-[oklch(0.55_0.1_215)]", ring: "border-[oklch(0.55_0.1_215)]", text: "text-white", soft: "bg-[oklch(0.55_0.1_215/0.1)]" },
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
