import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FileText, Loader2, MessageSquareReply, RefreshCw, Send } from "lucide-react";
import {
  formatBytes, listAllInquiries, listInquiryFiles, markReviewed, replyToInquiry, signedFileUrl,
  type Inquiry, type InquiryFile,
} from "@/lib/inquiries";

const STATUS_AR: Record<string, string> = { new: "جديد", reviewed: "قيد المراجعة", replied: "تم الرد" };
const STATUS_EN: Record<string, string> = { new: "New", reviewed: "Under review", replied: "Replied" };

export function InquiriesPanel() {
  const { lang } = useI18n();
  const isAr = lang === "ar";
  const tx = (a: string, b: string) => (isAr ? a : b);
  const [items, setItems] = useState<Inquiry[]>([]);
  const [files, setFiles] = useState<Record<string, InquiryFile[]>>({});
  const [profiles, setProfiles] = useState<Record<string, { name: string; phone: string }>>({});
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  async function load() {
    const list = await listAllInquiries();
    setItems(list);
    const fs = await listInquiryFiles(list.map((i) => i.id));
    const map: Record<string, InquiryFile[]> = {};
    for (const f of fs) (map[f.inquiry_id] ??= []).push(f);
    setFiles(map);
    const ids = [...new Set(list.map((i) => i.user_id))];
    if (ids.length) {
      const { data } = await supabase.from("profiles").select("id, full_name, phone").in("id", ids);
      const pm: Record<string, { name: string; phone: string }> = {};
      for (const p of data ?? []) pm[p.id as string] = { name: (p.full_name as string) || "", phone: (p.phone as string) || "" };
      setProfiles(pm);
    }
    setLoading(false);
  }
  useEffect(() => { load().catch(() => setLoading(false)); }, []);

  async function open(q: Inquiry) {
    setOpenId(openId === q.id ? null : q.id);
    setDraft(q.reply ?? "");
    if (q.status === "new") {
      try { await markReviewed(q.id); setItems(items.map((i) => (i.id === q.id ? { ...i, status: "reviewed" } : i))); } catch { /* non-fatal */ }
    }
  }

  async function sendReply(q: Inquiry) {
    if (draft.trim().length < 2) return;
    setSending(true);
    try {
      await replyToInquiry(q.id, draft.trim(), "replied");
      setItems(items.map((i) => (i.id === q.id ? { ...i, reply: draft.trim(), status: "replied", replied_at: new Date().toISOString() } : i)));
      toast.success(tx("تم حفظ الرد ويظهر للمتدرب في صفحته", "Reply saved and visible to the trainee"));
    } catch { toast.error(tx("تعذر حفظ الرد", "Could not save the reply")); }
    finally { setSending(false); }
  }

  async function openFile(f: InquiryFile) {
    try { const url = await signedFileUrl(f.path); window.open(url, "_blank", "noopener"); }
    catch { toast.error(tx("تعذر فتح الملف", "Could not open the file")); }
  }

  function waLink(q: Inquiry): string {
    const phone = (profiles[q.user_id]?.phone || "").replace(/[^\d]/g, "");
    const text = tx(`ردا على استفسارك «${q.subject}»: ${q.reply ?? ""}`, `Re your inquiry "${q.subject}": ${q.reply ?? ""}`);
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  if (loading) return <div className="p-8"><Loader2 className="size-6 animate-spin" /></div>;

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">{tx("الاستفسارات والملفات", "Inquiries & files")}</h2>
        <button type="button" onClick={() => { setLoading(true); load().catch(() => setLoading(false)); }} className="inline-flex items-center gap-1.5 rounded-lg border border-foreground/10 px-3 py-1.5 text-xs font-bold cursor-pointer hover:bg-foreground/5">
          <RefreshCw className="size-3.5" /> {tx("تحديث", "Refresh")}
        </button>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{tx("لا استفسارات بعد.", "No inquiries yet.")}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((q) => {
            const p = profiles[q.user_id];
            const open_ = openId === q.id;
            return (
              <li key={q.id} className="rounded-2xl border border-foreground/10 bg-card/60">
                <button type="button" onClick={() => open(q)} className="w-full text-start p-4 cursor-pointer">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">{q.subject}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {p?.name || q.user_id.slice(0, 8)} {p?.phone ? `· ${p.phone}` : ""} · {new Date(q.created_at).toLocaleString(isAr ? "ar-SA" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}
                        {(files[q.id]?.length ?? 0) > 0 ? ` · ${files[q.id].length} ${tx("ملف", "file(s)")}` : ""}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold rounded-full px-2.5 py-1" style={{ background: "color-mix(in oklab, var(--accent) 15%, transparent)", color: "var(--accent-ink)" }}>
                      {(isAr ? STATUS_AR : STATUS_EN)[q.status]}
                    </span>
                  </div>
                </button>
                {open_ && (
                  <div className="border-t border-foreground/10 p-4 space-y-3">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{q.message}</p>
                    {(files[q.id]?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {files[q.id].map((f) => (
                          <button key={f.id} type="button" onClick={() => openFile(f)} className="inline-flex items-center gap-1.5 rounded-lg border border-foreground/10 px-2.5 py-1.5 text-xs cursor-pointer hover:bg-foreground/5">
                            <FileText className="size-3.5" /> {f.name} <span className="opacity-60">({formatBytes(f.size)})</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} placeholder={tx("اكتب ردك، سيظهر للمتدرب في صفحته", "Write your reply, it shows on the trainee's page")} className="w-full rounded-xl border border-foreground/10 bg-background/60 px-4 py-3 text-sm outline-none focus:border-[var(--accent)] resize-y" />
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" disabled={sending} onClick={() => sendReply(q)} className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60" style={{ background: "var(--accent)", color: "var(--navy-deep)" }}>
                        {sending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />} {tx("احفظ الرد", "Save reply")}
                      </button>
                      {q.reply && p?.phone && (
                        <a href={waLink(q)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-4 py-2 text-xs font-bold hover:bg-foreground/5">
                          <MessageSquareReply className="size-3.5" /> {tx("إرسال الرد واتساب", "Send via WhatsApp")}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
