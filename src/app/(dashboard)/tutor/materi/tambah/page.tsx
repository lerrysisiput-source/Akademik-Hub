import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { MateriForm } from "@/features/tutor/components/MateriForm";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Tambah Materi",
};

export default async function TutorTambahMateriPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/tutor/materi"
          className="text-xs font-semibold text-accent hover:underline"
        >
          &lt;- Kembali ke Manajemen Materi
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
          Tambah Materi Pembelajaran
        </h1>
      </div>

      {data.courses.length === 0 ? (
        <EmptyState
          title="Buat Kursus Terlebih Dahulu"
          description="Anda memerlukan minimal satu kursus sebelum dapat menambahkan materi."
          actionHref="/tutor/kursus/tambah"
          actionLabel="Tambah Kursus"
        />
      ) : (
        <MateriForm courses={data.courses} />
      )}
    </div>
  );
}
