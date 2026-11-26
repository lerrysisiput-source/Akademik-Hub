import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import { requireAuthRole } from "@/services/auth.service";
import { formatTanggalIndonesia } from "@/utils/format";

const tutorNavGroups: NavGroup[] = [
  {
    heading: "Utama",
    items: [
      { label: "Ringkasan", href: "/tutor", icon: "grid" },
      { label: "Kursus Saya", href: "/tutor/kursus", icon: "book" },
      { label: "Manajemen Materi", href: "/tutor/materi", icon: "file" },
      { label: "Manajemen Tugas", href: "/tutor/tugas", icon: "check" },
    ],
  },
  {
    heading: "Peserta & Evaluasi",
    items: [
      { label: "Daftar Anggota", href: "/tutor/anggota", icon: "users" },
      { label: "Penilaian Tugas", href: "/tutor/penilaian", icon: "award" },
    ],
  },
  {
    heading: "Akun",
    items: [{ label: "Profil Saya", href: "/tutor/profil", icon: "user" }],
  },
];

export default async function TutorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAuthRole("tutor");

  return (
    <AppShell
      roleLabel="Tutor"
      userName={session.profile.nm_tutor}
      userSubtitle={session.profile.kehlian}
      avatarUrl={session.avatarUrl}
      navGroups={tutorNavGroups}
      searchActionPath="/tutor/kursus"
      searchPlaceholder="Cari kursus saya..."
      currentDateLabel={formatTanggalIndonesia(new Date().toISOString())}
    >
      {children}
    </AppShell>
  );
}
