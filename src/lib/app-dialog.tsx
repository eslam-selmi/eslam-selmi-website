import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, HelpCircle, Info } from "lucide-react";

/** In-site replacements for the browser's confirm / alert / prompt, styled like the trainee welcome card. */
export type DialogTone = "default" | "danger";
type Base = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: DialogTone;
  stats?: { label: string; value: number }[];
};
type Req =
  | (Base & { kind: "confirm"; resolve: (v: boolean) => void })
  | (Base & { kind: "alert"; resolve: () => void })
  | (Base & { kind: "prompt"; placeholder?: string; resolve: (v: string | null) => void });

let push: ((r: Req) => void) | null = null;
const pending: Req[] = [];
const enqueue = (r: Req) => {
  if (push) push(r);
  else pending.push(r);
};
const norm = (o: string | (Omit<Base, "message"> & { message: string })): Base =>
  typeof o === "string" ? { message: o } : o;
const DANGER = /حذف|سحب|رفض|إلغاء|delete|withdraw|reject|cancel|clear/i;

export function appConfirm(o: string | Base): Promise<boolean> {
  const b = norm(o);
  return new Promise((resolve) => enqueue({ ...b, kind: "confirm", resolve }));
}
export function appAlert(o: string | Base): Promise<void> {
  const b = norm(o);
  return new Promise((resolve) => enqueue({ ...b, kind: "alert", resolve }));
}
export function appPrompt(o: string | (Base & { placeholder?: string })): Promise<string | null> {
  const b = norm(o) as Base & { placeholder?: string };
  return new Promise((resolve) => enqueue({ ...b, kind: "prompt", resolve }));
}

const isAr = (s: string) => /[\u0600-\u06FF]/.test(s);

export function AppDialogHost() {
  const [cur, setCur] = useState<Req | null>(null);
  const queue = useRef<Req[]>([]);
  const [val, setVal] = useState("");
  const okRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const next = () => {
      const n = queue.current.shift() ?? null;
      setCur(n);
      setVal("");
    };
    push = (r) => {
      queue.current.push(r);
      setCur((c) => {
        if (c) return c;
        const n = queue.current.shift() ?? null;
        return n;
      });
    };
    pending.splice(0).forEach((r) => push?.(r));
    (AppDialogHost as unknown as { next: () => void }).next = next;
    return () => {
      push = null;
    };
  }, []);

  useEffect(() => {
    if (cur) setTimeout(() => okRef.current?.focus(), 30);
  }, [cur]);

  if (!cur || typeof document === "undefined") return null;
  const ar = isAr(cur.message + (cur.title ?? ""));
  const danger =
    (cur.tone ?? (cur.kind === "confirm" && DANGER.test(cur.message) ? "danger" : "default")) ===
    "danger";
  const Icon = danger ? AlertTriangle : cur.kind === "alert" ? Info : HelpCircle;
  const close = (ok: boolean) => {
    if (cur.kind === "confirm") cur.resolve(ok);
    else if (cur.kind === "alert") cur.resolve();
    else cur.resolve(ok ? val : null);
    const n = queue.current.shift() ?? null;
    setCur(n);
    setVal("");
  };
  const title =
    cur.title ??
    (cur.kind === "alert"
      ? ar
        ? "تنبيه"
        : "Notice"
      : danger
        ? ar
          ? "تأكيد الإجراء"
          : "Please confirm"
        : ar
          ? "تأكيد"
          : "Confirm");
  const okLabel =
    cur.confirmLabel ??
    (cur.kind === "alert"
      ? ar
        ? "حسنًا"
        : "OK"
      : danger
        ? ar
          ? "نعم، متابعة"
          : "Yes, continue"
        : ar
          ? "تأكيد"
          : "Confirm");
  const noLabel = cur.cancelLabel ?? (ar ? "إلغاء" : "Cancel");
  const tile = danger
    ? "bg-[#ff6b6b]/15 border-[#ff6b6b]/40 text-[#ff8f8f]"
    : "bg-[var(--gold)]/15 border-[var(--gold)]/40 text-[var(--gold)]";
  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      dir={ar ? "rtl" : "ltr"}
      role="presentation"
      onKeyDown={(e) => {
        if (e.key === "Escape" && cur.kind !== "alert") close(false);
      }}
    >
      <div
        className="absolute inset-0 bg-[#050b1c]/70 backdrop-blur-sm"
        onClick={() => cur.kind !== "alert" && close(false)}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0b1736] p-6 text-white shadow-2xl shadow-black/50 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-start gap-4">
          <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border ${tile}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-snug">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/70 whitespace-pre-line">
              {cur.message}
            </p>
          </div>
        </div>
        {cur.stats && cur.stats.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {cur.stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5"
              >
                <div className="text-2xl font-bold tabular-nums text-[var(--gold)]">{s.value}</div>
                <div className="text-xs text-white/60">{s.label}</div>
              </div>
            ))}
          </div>
        )}
        {cur.kind === "prompt" && (
          <input
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={cur.placeholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") close(true);
            }}
            className="mt-4 h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-white/40 outline-none focus:border-[var(--gold)]/60"
          />
        )}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {cur.kind !== "alert" && (
            <button
              type="button"
              onClick={() => close(false)}
              className="h-11 rounded-xl border border-white/15 px-5 text-sm font-semibold text-white/80 hover:bg-white/5"
            >
              {noLabel}
            </button>
          )}
          <button
            ref={okRef}
            type="button"
            onClick={() => close(true)}
            className={`h-11 rounded-xl px-5 text-sm font-bold ${danger ? "bg-[#ff6b6b] text-[#0b1736] hover:bg-[#ff8080]" : "bg-[var(--gold)] text-[#0b1736] hover:brightness-110"}`}
          >
            {okLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
