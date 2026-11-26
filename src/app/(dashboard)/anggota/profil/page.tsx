import type { Metadata } from "next";
import { AnggotaProfilForm } from "@/features/anggota/components/AnggotaProfilForm";
import { ProfileShell } from "@/features/profil/components/ProfileShell";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Profil Saya",
};

export default async function AnggotaProfilPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);
  const graded = data.submissions.filter((s) => s.nilai !== null);
  const avgScore =
    graded.length > 0
      ? (
          graded.reduce((sum, s) => sum + Number(s.nilai ?? 0), 0) /
          graded.length
        ).toFixed(1)
      : "-";

  return (
    <ProfileShell
      roleHeading="Anggota | Profil Akun"
      userName={session.profile.nm_agta}
      subtitle={`Status: ${session.profile.status}`}
      email={session.profile.email}
      badgeLabel={session.profile.status}
      badgeTone={session.profile.status === "nonaktif" ? "danger" : "success"}
      avatarUrl={session.avatarUrl}
      avatarDisabled={session.profile.status === "nonaktif"}
      metrics={[
        { label: "Kursus Diikuti", value: data.enrolledCourses.length },
        { label: "Tugas Terkumpul", value: data.submissions.length },
        { label: "Tugas Dinilai", value: data.gradedCount },
        { label: "Rata-rata Nilai", value: avgScore },
      ]}
      formSlot={<AnggotaProfilForm profile={session.profile} />}
    />
  );
}
