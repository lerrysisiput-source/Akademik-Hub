import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import { requireAuthRole } from "@/services/auth.service";
import { formatTanggalIndonesia } from "@/utils/format";

const anggotaNavGroups: NavGroup[] = [
  {
    heading: "Utama",
    items: [
      { label: "Ringkasan", href: "/anggota", icon: "grid" },
      { label: "Katalog Kursus", href: "/anggota/katalog", icon: "book" },
      { label: "Kursus Saya", href: "/anggota/kursus", icon: "shield" },
    ],
  },
  {
    heading: "Pembelajaran",
    items: [
      { label: "Materi Pembelajaran", href: "/anggota/materi", icon: "file" },
      { label: "Daftar Tugas", href: "/anggota/tugas", icon: "check" },
      { label: "Riwayat Nilai", href: "/anggota/nilai", icon: "award" },
    ],
  },
  {
    heading: "Akun",
    items: [{ label: "Profil Saya", href: "/anggota/profil", icon: "user" }],
  },
];

export default async function AnggotaLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAuthRole("anggota");

  return (
    <AppShell
      roleLabel="Anggota"
      userName={session.profile.nm_agta}
      userSubtitle={session.profile.status}
      avatarUrl={session.avatarUrl}
      navGroups={anggotaNavGroups}
      searchActionPath="/anggota/katalog"
      searchPlaceholder="Cari kursus terverifikasi..."
      currentDateLabel={formatTanggalIndonesia(new Date().toISOString())}
    >
      {children}
    </AppShell>
  );
}
