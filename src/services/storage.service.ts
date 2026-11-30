import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { matchesDeclaredType } from "@/services/file-signature";
import { toUserError } from "@/utils/errors";

export const MATERI_BUCKET = "materi";
export const JAWABAN_BUCKET = "jawaban-tugas";
export const AVATARS_BUCKET = "avatars";

const MATERI_MAX_BYTES = 20 * 1024 * 1024; // 20 MB
const JAWABAN_MAX_BYTES = 15 * 1024 * 1024; // 15 MB
const AVATAR_MAX_BYTES = 2 * 1024 * 1024; // 2 MB

const AVATAR_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MATERI_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "video/mp4",
  "video/webm",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
]);

const JAWABAN_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/zip",
  "application/x-zip-compressed",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
]);

export function sanitizeFileName(rawName: string): string {
  const normalized = rawName
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return normalized.length > 0 ? normalized.slice(0, 100) : "berkas";
}

export function isExternalHttpUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}

export async function uploadMateriFile(
  supabase: SupabaseClient<Database>,
  courseId: string,
  file: File,
): Promise<{ path?: string; error?: string }> {
  if (file.size <= 0) {
    return { error: "Berkas materi tidak boleh kosong." };
  }
  if (file.size > MATERI_MAX_BYTES) {
    return { error: "Ukuran berkas materi maksimal 20 MB." };
  }
  if (!file.type || !MATERI_MIME_TYPES.has(file.type)) {
    return {
      error:
        "Tipe berkas tidak didukung. Gunakan PDF, DOC/DOCX, PPT/PPTX, MP4/WebM, gambar, atau TXT.",
    };
  }

  const safeName = sanitizeFileName(file.name);
  const objectPath = `${courseId}/${crypto.randomUUID()}-${safeName}`;
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!matchesDeclaredType(file.type, buffer)) {
    return { error: "Isi berkas tidak sesuai dengan tipenya. Pastikan berkas tidak rusak dan bukan file lain yang diganti ekstensinya." };
  }

  const { error } = await supabase.storage
    .from(MATERI_BUCKET)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { error: toUserError("Gagal mengunggah berkas materi", error) };
  }

  return { path: objectPath };
}

export async function uploadJawabanFile(
  supabase: SupabaseClient<Database>,
  tugasId: string,
  anggotaId: string,
  file: File,
): Promise<{ path?: string; error?: string }> {
  if (file.size <= 0) {
    return { error: "Berkas jawaban tidak boleh kosong." };
  }
  if (file.size > JAWABAN_MAX_BYTES) {
    return { error: "Ukuran berkas jawaban maksimal 15 MB." };
  }
  if (!file.type || !JAWABAN_MIME_TYPES.has(file.type)) {
    return {
      error:
        "Tipe berkas tidak didukung. Gunakan PDF, DOC/DOCX, ZIP, gambar, atau TXT.",
    };
  }

  const safeName = sanitizeFileName(file.name);
  const objectPath = `${tugasId}/${anggotaId}/${crypto.randomUUID()}-${safeName}`;
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!matchesDeclaredType(file.type, buffer)) {
    return { error: "Isi berkas tidak sesuai dengan tipenya. Pastikan berkas tidak rusak dan bukan file lain yang diganti ekstensinya." };
  }

  const { error } = await supabase.storage
    .from(JAWABAN_BUCKET)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { error: toUserError("Gagal mengunggah berkas jawaban", error) };
  }

  return { path: objectPath };
}

export async function removeStorageFileIfInternal(
  supabase: SupabaseClient<Database>,
  bucket: typeof MATERI_BUCKET | typeof JAWABAN_BUCKET,
  pathOrUrl: string,
): Promise<void> {
  if (!pathOrUrl || isExternalHttpUrl(pathOrUrl)) {
    return;
  }
  await supabase.storage.from(bucket).remove([pathOrUrl]);
}

export async function uploadAvatarFile(
  supabase: SupabaseClient<Database>,
  authUserId: string,
  file: File,
): Promise<{ path?: string; publicUrl?: string; error?: string }> {
  if (file.size <= 0) {
    return { error: "Berkas foto profil tidak boleh kosong." };
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return { error: "Ukuran foto profil maksimal 2 MB." };
  }
  if (!AVATAR_MIME_TYPES.has(file.type)) {
    return {
      error: "Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.",
    };
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";
  const objectPath = `${authUserId}/avatar-${crypto.randomUUID()}.${ext}`;
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!matchesDeclaredType(file.type, buffer)) {
    return { error: "Isi berkas tidak sesuai dengan tipenya. Pastikan berkas tidak rusak dan bukan file lain yang diganti ekstensinya." };
  }

  const { error } = await supabase.storage
    .from(AVATARS_BUCKET)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { error: toUserError("Gagal mengunggah foto profil", error) };
  }

  const { data } = supabase.storage
    .from(AVATARS_BUCKET)
    .getPublicUrl(objectPath);

  return { path: objectPath, publicUrl: data.publicUrl };
}

export async function removeAvatarFile(
  supabase: SupabaseClient<Database>,
  path: string,
): Promise<void> {
  if (!path) return;
  await supabase.storage.from(AVATARS_BUCKET).remove([path]);
}
