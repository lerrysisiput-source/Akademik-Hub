import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EnrollKursusButton } from "@/features/anggota/components/EnrollKursusButton";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { isExternalHttpUrl, MATERI_BUCKET } from "@/services/storage.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Detail Kursus",
};

interface AnggotaDetailKursusPageProps {
  params: Promise<{ id: string }>;
}

export default async function AnggotaDetailKursusPage({
  params,
}: AnggotaDetailKursusPageProps) {
  const { id } = await params;
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);
  const course = data.catalogCourses.find((c) => c.id_krsus === id);

  if (!course) {
    notFound();
  }

  const courseMaterials = data.materials.filter((m) => m.id_krsus === id);
  const courseAssignments = data.assignments.filter((t) => t.id_krsus === id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <Link
            href="/anggota/katalog"
            className="text-xs font-semibold text-accent hover:underline"
          >
            &lt;- Kembali ke Katalog Kursus
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {course.nm_krsus}
            </h1>
            {course.isEnrolled ? (
              <StatusBadge label="Anda Terdaftar" tone="success" />
            ) : (
              <StatusBadge label="Terverifikasi" tone="accent" />
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-muted">
            Tutor Pengampu:{" "}
            <span className="font-medium text-ink">{course.tutorName}</span> (
            {course.tutorExpertise})
          </p>
        </div>

        {!course.isEnrolled ? (
          <EnrollKursusButton idKrsus={course.id_krsus} />
        ) : null}
      </div>

      {!course.isEnrolled ? (
        <EmptyState
          title="Materi & Tugas Terkunci Sebelum Pendaftaran"
          description="Sesuai kebijakan keamanan RLS, materi pembelajaran dan tugas hanya dapat diakses setelah Anda mendaftar pada kursus ini."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-canvas p-5">
            <h2 className="text-base font-semibold text-ink">
              Materi Pembelajaran ({courseMaterials.length})
            </h2>
            {courseMaterials.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                Tutor belum mengunggah materi untuk kursus ini.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {courseMaterials.map((m) => {
                  const href = isExternalHttpUrl(m.fl_mtr)
                    ? m.fl_mtr
                    : `/api/storage/download?bucket=${MATERI_BUCKET}&path=${encodeURIComponent(m.fl_mtr)}`;
                  return (
                    <li
                      key={m.id_mtr}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">{m.jdl_mtr}</span>
                        <StatusBadge
                          label={m.tp_mtr.toUpperCase()}
                          tone="accent"
                        />
                      </div>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Buka / Unduh
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-canvas p-5">
            <h2 className="text-base font-semibold text-ink">
              Tugas Kursus ({courseAssignments.length})
            </h2>
            {courseAssignments.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">
                Belum ada tugas pada kursus ini.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {courseAssignments.map((t) => (
                  <li
                    key={t.id_tgs}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div>
                      <Link
                        href={`/anggota/tugas/${t.id_tgs}`}
                        className="font-medium text-ink hover:text-accent hover:underline"
                      >
                        {t.jdl_tgs}
                      </Link>
                      <p className="text-xs text-ink-muted tabular-nums">
                        Batas: {formatTanggalWaktuIndonesia(t.deadline)}
                      </p>
                    </div>
                    {t.submission ? (
                      <StatusBadge label="Sudah Dikumpul" tone="success" />
                    ) : (
                      <StatusBadge label="Belum Dikumpul" tone="warning" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
