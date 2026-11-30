import type { Metadata } from "next";
import Link from "next/link";
import {
  courseColorIndex,
  thumbStyles,
  thumbTextStyles,
} from "@/components/ui/courseStyle";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { formatTanggalIndonesia, getInitials } from "@/utils/format";
import { mockEnrolled, PREVIEW_DESAIN } from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Kursus Saya",
};

export default async function AnggotaKursusSayaPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);
  const enrolled = PREVIEW_DESAIN
    ? (mockEnrolled as unknown as typeof data.enrolledCourses)
    : data.enrolledCourses;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Anggota | Kelas
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Kursus Saya
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelas yang Anda ikuti beserta progres pengerjaan tugas.
          </p>
        </div>
        <Link
          href="/anggota/katalog"
          className="min-h-[44px] inline-flex items-center rounded-xl border border-border bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle"
        >
          Cari Kursus Baru
        </Link>
      </div>

      {enrolled.length === 0 ? (
        <EmptyState
          title="Belum Ada Kursus Diikuti"
          description="Anda belum terdaftar di kursus mana pun. Buka katalog kursus untuk memilih kelas."
          actionHref="/anggota/katalog"
          actionLabel="Buka Katalog Kursus"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {enrolled.map((course) => (
            <article
              key={course.id_krsus}
              className="flex flex-col overflow-hidden rounded-3xl border border-border bg-canvas transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10"
            >
              <div
                className={`flex h-24 items-center bg-linear-to-br px-5 ${thumbStyles[courseColorIndex(course.nm_krsus)]}`}
              >
                <span
                  className={`text-2xl font-bold ${thumbTextStyles[courseColorIndex(course.nm_krsus)]}`}
                >
                  {getInitials(course.nm_krsus)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-base font-semibold text-ink">
                  {course.nm_krsus}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Tutor: {course.tutorName}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                  Terdaftar {formatTanggalIndonesia(course.tgl_dftr)}
                </p>

                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink-muted tabular-nums">
                      {course.submittedCount}/{course.totalTugas} Tugas
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {course.progressPercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${course.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="text-xs text-ink-muted tabular-nums">
                    {course.totalMateri} Materi
                  </span>
                  <Link
                    href={`/anggota/katalog/${course.id_krsus}`}
                    className="min-h-[40px] inline-flex items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    Masuk Kelas
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}