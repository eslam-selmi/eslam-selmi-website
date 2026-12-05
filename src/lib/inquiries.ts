import { supabase } from "@/integrations/supabase/client";

export type InquiryStatus = "new" | "reviewed" | "replied";
export type Inquiry = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  reply: string | null;
  replied_at: string | null;
  created_at: string;
};
export type InquiryFile = {
  id: string;
  inquiry_id: string;
  path: string;
  name: string;
  size: number;
  mime: string;
  created_at: string;
};

export const INQUIRY_BUCKET = "inquiry-files";
export const MAX_INQUIRY_FILES = 5;
export const MAX_INQUIRY_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_INQUIRY_MIME: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/zip": [".zip"],
};

export function validateInquiryFile(file: File): string | null {
  const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
  const mimeOk = Object.entries(ALLOWED_INQUIRY_MIME).some(([m, exts]) => m === file.type && exts.includes(ext));
  if (!mimeOk) return "type";
  if (file.size > MAX_INQUIRY_FILE_BYTES) return "size";
  return null;
}

export async function listMyInquiries(userId: string): Promise<Inquiry[]> {
  const { data, error } = await supabase.from("inquiries").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Inquiry[]) ?? [];
}

export async function listInquiryFiles(inquiryIds: string[]): Promise<InquiryFile[]> {
  if (!inquiryIds.length) return [];
  const { data, error } = await supabase.from("inquiry_files").select("*").in("inquiry_id", inquiryIds).order("created_at");
  if (error) throw error;
  return (data as InquiryFile[]) ?? [];
}

export async function createInquiry(userId: string, subject: string, message: string, files: File[]): Promise<Inquiry> {
  const { data, error } = await supabase.from("inquiries").insert({ user_id: userId, subject, message }).select().single();
  if (error) {
    if (String(error.message || "").includes("rate_limited")) throw new Error("rate_limited");
    throw error;
  }
  const inquiry = data as Inquiry;
  for (const f of files) {
    const safeName = f.name.replace(/[^\w.\-\u0600-\u06FF ]+/g, "_").slice(-80);
    const path = `${userId}/${inquiry.id}/${crypto.randomUUID()}-${safeName}`;
    const up = await supabase.storage.from(INQUIRY_BUCKET).upload(path, f, { contentType: f.type });
    if (up.error) throw up.error;
    const ins = await supabase.from("inquiry_files").insert({ inquiry_id: inquiry.id, path, name: f.name, size: f.size, mime: f.type });
    if (ins.error) throw ins.error;
  }
  return inquiry;
}

export async function listAllInquiries(): Promise<Inquiry[]> {
  const { data, error } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  return (data as Inquiry[]) ?? [];
}

export async function replyToInquiry(id: string, reply: string, status: InquiryStatus): Promise<void> {
  const { error } = await supabase.from("inquiries").update({ reply, status, replied_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

export async function markReviewed(id: string): Promise<void> {
  const { error } = await supabase.from("inquiries").update({ status: "reviewed" }).eq("id", id).eq("status", "new");
  if (error) throw error;
}

export async function signedFileUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(INQUIRY_BUCKET).createSignedUrl(path, 300);
  if (error) throw error;
  return data.signedUrl;
}

export function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + " MB";
  if (n >= 1024) return Math.round(n / 1024) + " KB";
  return n + " B";
}
