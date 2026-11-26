import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import { requireAuthRole } from "@/services/auth.service";
import { formatTanggalIndonesia } from "@/utils/format";

const adminNavGroups: NavGroup[] = [
  {
    heading: "Utama",
    items: [
      { label: "Ringkasan", href: "/admin", icon: "grid" },
      { label: "Verifikasi Kursus", href: "/admin/verifikasi", icon: "shield" },
      { label: "Manajemen Kursus", href: "/admin/kursus", icon: "book" },
    ],
  },
  {
    heading: "Pengguna",
    items: [
      { label: "Manajemen Tutor", href: "/admin/tutor", icon: "users" },
      { label: "Manajemen Anggota", href: "/admin/anggota", icon: "user" },
    ],
  },
];

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAuthRole("admin");

  return (
    <AppShell
      roleLabel="Admin"
      userName={session.profile.nm_admin}
      userSubtitle={`@${session.profile.usrnm}`}
      navGroups={adminNavGroups}
      searchActionPath="/admin/kursus"
      searchPlaceholder="Cari kursus atau pengampu..."
      currentDateLabel={formatTanggalIndonesia(new Date().toISOString())}
    >
      {children}
    </AppShell>
  );
}
