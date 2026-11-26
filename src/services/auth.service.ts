import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AuthUserProfile, UserRole } from "@/types/database";

export function getDashboardPathByRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "tutor":
      return "/tutor";
    case "anggota":
      return "/anggota";
  }
}

export function resolveSafeRedirectPath(
  redirectTo: string | null | undefined,
  role: UserRole,
): string {
  const defaultPath = getDashboardPathByRole(role);
  if (!redirectTo) return defaultPath;

  // Hanya izinkan path relatif internal yang sesuai dengan prefix role pengguna
  if (!redirectTo.startsWith("/") || redirectTo.startsWith("//")) {
    return defaultPath;
  }

  if (redirectTo.startsWith(defaultPath)) {
    return redirectTo;
  }

  return defaultPath;
}

export async function getCurrentAuthProfile(): Promise<AuthUserProfile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const [adminResult, tutorResult, anggotaResult] = await Promise.all([
    supabase
      .from("admin")
      .select("id_admin, auth_user_id, nm_admin, usrnm")
      .eq("auth_user_id", user.id)
      .maybeSingle(),
    supabase
      .from("tutor")
      .select("id_tutor, auth_user_id, nm_tutor, kehlian, email")
      .eq("auth_user_id", user.id)
      .maybeSingle(),
    supabase
      .from("anggota")
      .select("id_agta, auth_user_id, nm_agta, status, email")
      .eq("auth_user_id", user.id)
      .maybeSingle(),
  ]);

  const rawAvatarUrl = user.user_metadata?.avatar_url;
  const avatarUrl =
    typeof rawAvatarUrl === "string" && rawAvatarUrl.trim().length > 0
      ? rawAvatarUrl
      : null;

  if (adminResult.data) {
    return {
      role: "admin",
      authUserId: user.id,
      email: user.email ?? "",
      avatarUrl,
      profile: adminResult.data,
    };
  }

  if (tutorResult.data) {
    return {
      role: "tutor",
      authUserId: user.id,
      email: user.email ?? tutorResult.data.email,
      avatarUrl,
      profile: tutorResult.data,
    };
  }

  if (anggotaResult.data) {
    return {
      role: "anggota",
      authUserId: user.id,
      email: user.email ?? anggotaResult.data.email,
      avatarUrl,
      profile: anggotaResult.data,
    };
  }

  return null;
}

export async function requireAuthRole<T extends UserRole>(
  allowedRole: T,
): Promise<Extract<AuthUserProfile, { role: T }>> {
  const sessionProfile = await getCurrentAuthProfile();

  if (!sessionProfile) {
    redirect("/login");
  }

  if (sessionProfile.role !== allowedRole) {
    redirect(getDashboardPathByRole(sessionProfile.role));
  }

  return sessionProfile as Extract<AuthUserProfile, { role: T }>;
}
