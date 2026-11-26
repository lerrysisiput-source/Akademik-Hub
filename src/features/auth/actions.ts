"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
  resolveSafeRedirectPath,
} from "@/services/auth.service";
import { loginSchema, registerSchema } from "@/validations/auth";

export interface AuthActionState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

function mapZodFieldErrors(
  issues: Array<{ path: (string | number)[]; message: string }>,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const mode = formData.get("mode") === "admin" ? "admin" : "pengguna";
  const rawPayload =
    mode === "admin"
      ? {
          mode: "admin" as const,
          usrnm: String(formData.get("usrnm") ?? ""),
          password: String(formData.get("password") ?? ""),
          redirectTo: formData.get("redirectTo")
            ? String(formData.get("redirectTo"))
            : undefined,
        }
      : {
          mode: "pengguna" as const,
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
          redirectTo: formData.get("redirectTo")
            ? String(formData.get("redirectTo"))
            : undefined,
        };

  const parsed = loginSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      error: "Periksa kembali data masuk Anda.",
      fieldErrors: mapZodFieldErrors(parsed.error.issues),
    };
  }

  let signInEmail = "";

  if (parsed.data.mode === "admin") {
    try {
      const supabaseAdmin = createSupabaseAdminClient();
      const { data: adminEmail, error: lookupError } = await supabaseAdmin.rpc(
        "get_admin_login_email",
        { p_usrnm: parsed.data.usrnm },
      );

      if (lookupError || !adminEmail) {
        return { error: "Username admin atau kata sandi tidak valid." };
      }

      signInEmail = adminEmail;
    } catch {
      return {
        error:
          "Konfigurasi server admin belum lengkap. Hubungi pengelola platform.",
      };
    }
  } else {
    signInEmail = parsed.data.email.toLowerCase();
  }

  const supabase = await createSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: signInEmail,
    password: parsed.data.password,
  });

  if (signInError) {
    const errMsg = signInError.message.toLowerCase();
    if (
      signInError.code === "email_not_confirmed" ||
      errMsg.includes("email not confirmed")
    ) {
      return {
        error:
          "Email akun Anda belum dikonfirmasi. Klik tautan konfirmasi di kotak masuk/spam email Anda, atau konfirmasi akun melalui Supabase Dashboard > Authentication > Users.",
      };
    }

    return {
      error:
        parsed.data.mode === "admin"
          ? "Username admin atau kata sandi tidak valid."
          : "Email atau kata sandi tidak valid.",
    };
  }

  const profile = await getCurrentAuthProfile();
  if (!profile) {
    await supabase.auth.signOut();
    return {
      error:
        "Akun autentikasi belum terhubung ke profil peran. Hubungi pengelola platform.",
    };
  }

  if (parsed.data.mode === "admin" && profile.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Akun ini tidak memiliki hak akses Admin." };
  }

  const destination = resolveSafeRedirectPath(
    parsed.data.redirectTo,
    profile.role,
  );
  revalidatePath("/", "layout");
  redirect(destination);
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const rawPayload = {
    role: String(formData.get("role") ?? "anggota"),
    nama: String(formData.get("nama") ?? ""),
    email: String(formData.get("email") ?? ""),
    kehlian: formData.get("kehlian") ? String(formData.get("kehlian")) : "",
    status: String(formData.get("status") ?? "aktif"),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = registerSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      error: "Terdapat data pendaftaran yang belum valid.",
      fieldErrors: mapZodFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const metadata =
    parsed.data.role === "tutor"
      ? {
          role: "tutor",
          nm_tutor: parsed.data.nama,
          kehlian: parsed.data.kehlian ?? "Umum",
        }
      : {
          role: "anggota",
          nm_agta: parsed.data.nama,
          status: parsed.data.status,
        };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: metadata,
      emailRedirectTo: `${appUrl}/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("already") || msg.includes("registered")) {
      return {
        error: "Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.",
      };
    }
    return {
      error: "Pendaftaran gagal diproses. Silakan coba beberapa saat lagi.",
    };
  }

  if (data.user && data.session) {
    const profile = await getCurrentAuthProfile();
    if (profile) {
      revalidatePath("/", "layout");
      redirect(getDashboardPathByRole(profile.role));
    }
    revalidatePath("/", "layout");
    redirect(getDashboardPathByRole(parsed.data.role));
  }

  return {
    success:
      "Pendaftaran berhasil. Periksa kotak masuk email Anda untuk verifikasi sebelum masuk.",
  };
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
