import type { Metadata } from "next";
import { ProfileShell } from "@/features/profil/components/ProfileShell";
import { TutorProfilForm } from "@/features/tutor/components/TutorProfilForm";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Profil Tutor",
};

export default async function TutorProfilPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);
  const verifiedCount = data.courses.filter((c) => c.id_admin !== null).length;

  return (
    <ProfileShell
      roleHeading="Tutor | Profil Akun"
      userName={session.profile.nm_tutor}
      subtitle={session.profile.kehlian}
      email={session.profile.email}
      badgeLabel="Tutor Pengajar"
      badgeTone="accent"
      avatarUrl={session.avatarUrl}
      metrics={[
        { label: "Total Kursus Diampu", value: data.courses.length },
        { label: "Kursus Terverifikasi", value: verifiedCount },
        { label: "Materi Pembelajaran", value: data.materials.length },
        { label: "Peserta Terdaftar", value: data.enrollments.length },
      ]}
      formSlot={<TutorProfilForm profile={session.profile} />}
    />
  );
}
