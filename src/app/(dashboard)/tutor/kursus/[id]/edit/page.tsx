import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { KursusForm } from "@/features/tutor/components/KursusForm";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Edit Kursus",
};

interface TutorEditKursusPageProps {
  params: Promise<{ id: string }>;
}

export default async function TutorEditKursusPage({
  params,
}: TutorEditKursusPageProps) {
  const { id } = await params;
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);
  const course = data.courses.find((c) => c.id_krsus === id);

  if (!course) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/tutor/kursus"
          className="text-xs font-semibold text-accent hover:underline"
        >
          &lt;- Kembali ke Kursus Saya
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Edit Kursus
          </h1>
          {course.id_admin ? (
            <StatusBadge label="Terverifikasi" tone="success" />
          ) : (
            <StatusBadge label="Menunggu Verifikasi" tone="warning" />
          )}
        </div>
      </div>

      <KursusForm
        mode="edit"
        courseId={course.id_krsus}
        initialName={course.nm_krsus}
      />
    </div>
  );
}
