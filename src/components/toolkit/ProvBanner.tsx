import { useI18n } from "@/lib/i18n";
/** Shown at the top of a tool while it holds sample or sample-adapted content, so it is never mistaken for the user's own data. */
export default function ProvBanner({ prov }: { prov: null | "sample" | "adapted" }) {
  const { lang } = useI18n(); const ar = lang === "ar";
  if (!prov) return null;
  const text = prov === "sample"
    ? (ar ? "هذا مثال تجريبي وليس بياناتك. لا يُحفظ." : "This is sample data, not yours. It is not saved.")
    : (ar ? "هذه بيانات معدَّلة من مثال تجريبي وقد يبقى فيها شيء منه. لا تُحفظ حتى تبدأ من جديد." : "This content was adapted from a sample and may still contain parts of it. It is not saved until you start fresh.");
  return <p role="status" className="print:hidden rounded-xl border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm font-semibold text-amber-800 dark:text-amber-200 lg:col-span-2">{text}</p>;
}
