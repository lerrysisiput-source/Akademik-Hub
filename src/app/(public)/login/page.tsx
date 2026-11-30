import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/LoginForm";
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
    <div className="flex min-h-screen flex-col bg-subtle">
      <header className="border-b border-border bg-canvas">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-ink"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
              AH
            </span>
            <span>AkademiHub</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/about"
              className="min-h-[44px] inline-flex items-center rounded-xl px-3 text-sm font-medium text-ink-muted hover:text-ink"
            >
              Tentang
            </Link>
            <Link
              href="/register"
              className="min-h-[44px] inline-flex items-center rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink hover:bg-subtle"
            >
              Daftar Akun
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <LoginForm redirectTo={redirectTo} initialError={initialError} />
      </main>
    </div>
  );
}
