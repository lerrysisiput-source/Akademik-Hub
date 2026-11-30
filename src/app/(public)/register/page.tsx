import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { AuthShell } from "@/components/auth/AuthShell";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
} from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Daftar Akun",
};

export default async function RegisterPage() {
  const profile = await getCurrentAuthProfile();
  if (profile) {
    redirect(getDashboardPathByRole(profile.role));
  }

  return (
    <AuthShell
      title="Mulai belajar atau mengajar bersama kami"
      subtitle="Pilih peran Anda, buat akun, dan akses fitur yang sesuai."
      switchHref="/login"
      switchLabel="Masuk"
    >
      <RegisterForm />
    </AuthShell>
  );
}