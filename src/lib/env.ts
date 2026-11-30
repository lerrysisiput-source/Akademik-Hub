export interface SupabasePublicEnv {
  url: string;
  anonKey: string;
}

export function getSupabasePublicEnv(): SupabasePublicEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Variabel lingkungan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY wajib diisi.",
    );
  }

  return { url, anonKey };
}

/**
 * URL publik aplikasi (dipakai untuk tautan konfirmasi email).
 * Di production wajib diisi: fallback ke localhost akan membuat tautan verifikasi rusak.
 */
export function getAppUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");

  if (url) return url;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Variabel lingkungan NEXT_PUBLIC_APP_URL wajib diisi di production.",
    );
  }

  return "http://localhost:3000";
}

export function getSupabaseServiceRoleKey(): string {
  if (typeof window !== "undefined") {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY tidak boleh diakses di sisi browser.",
    );
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error(
      "Variabel lingkungan SUPABASE_SERVICE_ROLE_KEY wajib diisi untuk operasi server tertentu.",
    );
  }

  return serviceRoleKey;
}
