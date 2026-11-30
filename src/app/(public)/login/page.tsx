import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { AuthShell } from "@/components/auth/AuthShell";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
} from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Masuk",
};

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const profile = await getCurrentAuthProfile();
  if (profile) {
    redirect(getDashboardPathByRole(profile.role));
  }

  const resolvedParams = await searchParams;
  const redirectTo =
    typeof resolvedParams.redirect === "string"
      ? resolvedParams.redirect
      : undefined;
  const errorParam =
    typeof resolvedParams.error === "string" ? resolvedParams.error : undefined;

  const initialError =
    errorParam === "callback_failed"
      ? "Verifikasi tautan autentikasi gagal atau kedaluwarsa. Silakan masuk kembali."
      : undefined;

  return (
    <AuthShell
      title="Selamat datang kembali"
      subtitle="Masuk untuk melanjutkan belajar atau mengajar di AkademiHub."
      switchHref="/register"
      switchLabel="Daftar Akun"
    >
      <LoginForm redirectTo={redirectTo} initialError={initialError} />
    </AuthShell>
  );
}