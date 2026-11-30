/**
 * Mengubah error dari Supabase/Postgres menjadi pesan aman untuk klien.
 *
 * - Detail teknis (nama constraint, pesan RLS, struktur tabel) hanya dicatat di log server.
 * - Pesan dari `RAISE EXCEPTION` di trigger (SQLSTATE P0001) sengaja ditulis dalam bahasa
 *   Indonesia untuk pengguna, jadi diteruskan apa adanya.
 */
export interface ErrorLike {
  message?: string;
  code?: string;
}

const USER_SAFE_SQLSTATE = "P0001"; // raise_exception (pesan bisnis dari trigger)

export function toUserError(prefix: string, error: ErrorLike): string {
  console.error(`[action-error] ${prefix}`, {
    code: error.code,
    message: error.message,
  });

  if (error.code === USER_SAFE_SQLSTATE && error.message) {
    return error.message;
  }

  if (error.code === "email_exists") {
    return "Email ini sudah terdaftar.";
  }

  return `${prefix}. Silakan coba lagi.`;
}
