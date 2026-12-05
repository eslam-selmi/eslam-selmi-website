import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { FileText, Loader2, Paperclip, Send, X } from "lucide-react";
import {
  createInquiry, formatBytes, listInquiryFiles, listMyInquiries, signedFileUrl, validateInquiryFile,
  MAX_INQUIRY_FILES, type Inquiry, type InquiryFile,
} from "@/lib/inquiries";

const STATUS_AR: Record<string, string> = { new: "جديد", reviewed: "قيد المراجعة", replied: "تم الرد" };
const STATUS_EN: Record<string, string> = { new: "New", reviewed: "Under review", replied: "Replied" };

export function InquiriesSection({ userId }: { userId: string }) {
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const tx = useCallback((a: string, b: string) => (isAr ? a : b), [isAr]);
  const [items, setItems] = useState<Inquiry[]>([]);
  const [files, setFiles] = useState<Record<string, InquiryFile[]>>({});
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const list = await listMyInquiries(userId);
    setItems(list);
    const fs = await listInquiryFiles(list.map((i) => i.id));
    const map: Record<string, InquiryFile[]> = {};
    for (const f of fs) (map[f.inquiry_id] ??= []).push(f);
    setFiles(map);
    setLoading(false);
  }
  useEffect(() => { load().catch(() => setLoading(false)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [userId]);

  function pickFiles(list: FileList | null) {
    if (!list) return;
    const next = [...pending];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_INQUIRY_FILES) { toast.error(tx(`بحد أقصى ${MAX_INQUIRY_FILES} ملفات`, `Up to ${MAX_INQUIRY_FILES} files`)); break; }
      const bad = validateInquiryFile(f);
      if (bad === "type") { toast.error(tx("نوع الملف غير مدعوم", "Unsupported file type")); continue; }
      if (bad === "size") { toast.error(tx("الملف أكبر من ١٠ ميجابايت", "File exceeds 10 MB")); continue; }
      next.push(f);
    }
    setPending(next);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function submit() {
    if (subject.trim().length < 3 || message.trim().length < 10) {
      toast.error(tx("اكتب موضوعا ورسالة لا تقل عن عشرة أحرف", "Add a subject and a message of at least 10 characters"));
      return;
    }
    setSending(true);
    try {
      await createInquiry(userId, subject.trim(), message.trim(), pending);
      toast.success(tx("وصل استفسارك، وسأرد عليك هنا", "Your inquiry was sent, my reply will appear here"));
      setSubject(""); setMessage(""); setPending([]);
      await load();
    } catch (e) {
      const msg = e instanceof Error && e.message === "rate_limited"
        ? tx("مهلة قصيرة بين كل استفسار وآخر، حاول بعد دقيقتين", "Please wait two minutes between inquiries")
        : tx("تعذر الإرسال، حاول مرة أخرى", "Could not send, try again");
      toast.error(msg);
    } finally { setSending(false); }
  }

  async function openFile(f: InquiryFile) {
    try { const url = await signedFileUrl(f.path); window.open(url, "_blank", "noopener"); }
    catch { toast.error(tx("تعذر فتح الملف", "Could not open the file")); }
  }

  const field = "w-full rounded-xl border border-foreground/10 bg-card/60 px-4 py-3 text-sm outline-none focus:border-[var(--accent)] transition";

  return (
    <section className="rounded-3xl border border-foreground/10 p-5 sm:p-7" style={{ background: "linear-gradient(160deg, var(--navy) 0%, var(--navy-deep) 100%)" }}>
      <div className="flex items-center gap-3 mb-1">
        <div className="size-10 rounded-xl grid place-items-center" style={{ background: "color-mix(in oklab, var(--accent) 14%, transparent)", color: "var(--accent)" }}>
          <Paperclip className="size-5" />
        </div>
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">{tx("استفسارك وملفاتك", "Your inquiry and files")}</h2>
          <p className="text-xs" style={{ color: "oklch(0.75 0.03 250)" }}>{tx("اكتب استفسارك وأرفق ملفاتك، ويصلك الرد هنا.", "Write your inquiry, attach your files, and the reply appears here.")}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} placeholder={tx("الموضوع", "Subject")} className={field} />
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={5000} rows={4} placeholder={tx("رسالتك", "Your message")} className={field + " resize-y"} />
        <div>
          <input ref={inputRef} type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.pptx,.jpg,.jpeg,.png,.zip" className="hidden" onChange={(e) => pickFiles(e.target.files)} />
          <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-foreground/20 px-4 py-2.5 text-xs font-bold cursor-pointer hover:border-[var(--accent)] transition" style={{ color: "oklch(0.85 0.03 250)" }}>
            <Paperclip className="size-4" /> {tx("أرفق ملفات (pdf، word، excel، صور، zip، حتى ١٠ ميجا للملف)", "Attach files (pdf, word, excel, images, zip, 10 MB each)")}
          </button>
          {pending.length > 0 && (
            <ul className="mt-2 space-y-1">
              {pending.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-xs" style={{ color: "oklch(0.85 0.03 250)" }}>
                  <FileText className="size-3.5" /> {f.name} <span className="opacity-60">({formatBytes(f.size)})</span>
                  <button type="button" onClick={() => setPending(pending.filter((_, j) => j !== i))} className="cursor-pointer opacity-70 hover:opacity-100"><X className="size-3.5" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <button type="button" disabled={sending} onClick={submit} className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold cursor-pointer disabled:opacity-60 transition hover:-translate-y-0.5" style={{ background: "var(--accent)", color: "var(--navy-deep)" }}>
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {tx("أرسل الاستفسار", "Send inquiry")}
          </button>
        </div>
      </div>

      <div className="mt-7">
        <h3 className="text-sm font-bold mb-3" style={{ color: "oklch(0.85 0.03 250)" }}>{tx("استفساراتك السابقة", "Your previous inquiries")}</h3>
        {loading ? <Loader2 className="size-5 animate-spin" style={{ color: "var(--accent)" }} /> : items.length === 0 ? (
          <p className="text-xs" style={{ color: "oklch(0.65 0.03 250)" }}>{tx("لا استفسارات بعد.", "No inquiries yet.")}</p>
        ) : (
          <ul className="space-y-3">
            {items.map((q) => (
              <li key={q.id} className="rounded-2xl border border-foreground/10 p-4" style={{ background: "oklch(1 0 0 / 0.04)" }}>
                <div className="flex items-center justify-between gap-3">
                  <div className="font-bold text-sm text-white">{q.subject}</div>
                  <span className="shrink-0 text-[11px] font-bold rounded-full px-2.5 py-1" style={{ background: "color-mix(in oklab, var(--accent) 15%, transparent)", color: "var(--accent)" }}>
                    {(isAr ? STATUS_AR : STATUS_EN)[q.status]}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap" style={{ color: "oklch(0.8 0.03 250)" }}>{q.message}</p>
                {(files[q.id]?.length ?? 0) > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {files[q.id].map((f) => (
                      <button key={f.id} type="button" onClick={() => openFile(f)} className="inline-flex items-center gap-1.5 rounded-lg border border-foreground/10 px-2.5 py-1 text-[11px] cursor-pointer hover:border-[var(--accent)] transition" style={{ color: "oklch(0.85 0.03 250)" }}>
                        <FileText className="size-3" /> {f.name}
                      </button>
                    ))}
                  </div>
                )}
                {q.reply && (
                  <div className="mt-3 rounded-xl p-3" style={{ background: "color-mix(in oklab, var(--accent) 8%, transparent)", borderInlineStart: "3px solid var(--accent)" }}>
                    <div className="text-[11px] font-bold mb-1" style={{ color: "var(--accent)" }}>{tx("رد إسلام", "Eslam's reply")}</div>
                    <p className="text-xs leading-relaxed whitespace-pre-wrap text-white">{q.reply}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
