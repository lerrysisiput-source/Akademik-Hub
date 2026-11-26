import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { VerifikasiKursusButton } from "@/features/admin/components/VerifikasiKursusButton";
import { getAdminOverviewData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Verifikasi Kursus",
};

export default async function AdminVerifikasiPage() {
  const data = await getAdminOverviewData();
  const pending = data.courses.filter((c) => c.id_admin === null);
  const verified = data.courses.filter((c) => c.id_admin !== null);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Admin | Kurasi
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Verifikasi Kursus
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kursus yang dibuat oleh Tutor harus diverifikasi Admin (`id_admin`)
          sebelum muncul di katalog Anggota.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Menunggu Verifikasi ({pending.length})
        </h2>

        {pending.length === 0 ? (
          <EmptyState
            title="Antrean Verifikasi Kosong"
            description="Tidak ada kursus baru yang menunggu persetujuan Admin."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {pending.map((course) => (
              <article
                key={course.id_krsus}
                className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-ink">
                      {course.nm_krsus}
                    </h3>
                    <StatusBadge label="Menunggu" tone="warning" />
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">
                    Tutor:{" "}
                    <span className="font-medium text-ink">
                      {course.tutorName}
                    </span>{" "}
                    ({course.tutorExpertise})
                  </p>
                  <p className="mt-1 text-xs text-ink-muted tabular-nums">
                    {course.totalMateri} Materi | {course.totalTugas} Tugas
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  <Link
                    href={`/admin/kursus/${course.id_krsus}`}
                    className="min-h-[44px] inline-flex items-center rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink hover:bg-subtle"
                  >
                    Tinjau Detail
                  </Link>
                  <VerifikasiKursusButton
                    idKrsus={course.id_krsus}
                    isVerified={false}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Sudah Diverifikasi ({verified.length})
        </h2>
        {verified.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Belum ada kursus yang diverifikasi.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-2xl border border-border bg-canvas">
            {verified.map((course) => (
              <div
                key={course.id_krsus}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {course.nm_krsus}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Tutor: {course.tutorName} | Diverifikasi oleh:{" "}
                    {course.adminName ?? "Admin"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge label="Terverifikasi" tone="success" />
                  <Link
                    href={`/admin/kursus/${course.id_krsus}`}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Detail
                  </Link>
                  <VerifikasiKursusButton
                    idKrsus={course.id_krsus}
                    isVerified={true}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
