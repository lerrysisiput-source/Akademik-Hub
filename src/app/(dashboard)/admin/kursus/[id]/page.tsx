import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AdminKursusDeleteButton } from "@/features/admin/components/AdminKursusDeleteButton";
import { VerifikasiKursusButton } from "@/features/admin/components/VerifikasiKursusButton";
import { getAdminCourseDetail } from "@/services/dashboard.service";
import { isExternalHttpUrl, MATERI_BUCKET } from "@/services/storage.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Detail Kursus Admin",
};

interface AdminCourseDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminCourseDetailPage({
  params,
}: AdminCourseDetailPageProps) {
  const { id } = await params;
  const detail = await getAdminCourseDetail(id);

  if (!detail) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <Link
            href="/admin/kursus"
            className="text-xs font-semibold text-accent hover:underline"
          >
            &lt;- Kembali ke Manajemen Kursus
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {detail.course.nm_krsus}
            </h1>
            {detail.course.id_admin ? (
              <StatusBadge label="Terverifikasi" tone="success" />
            ) : (
              <StatusBadge label="Menunggu Verifikasi" tone="warning" />
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-muted">
            Tutor Pengampu:{" "}
            <span className="font-medium text-ink">
              {detail.tutor?.nm_tutor ?? "-"}
            </span>{" "}
            ({detail.tutor?.kehlian ?? "-"})
          </p>
          {detail.admin ? (
            <p className="mt-0.5 text-xs text-ink-muted">
              Diverifikasi oleh Admin: {detail.admin.nm_admin} (@
              {detail.admin.usrnm})
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VerifikasiKursusButton
            idKrsus={detail.course.id_krsus}
            isVerified={detail.course.id_admin !== null}
          />
          <AdminKursusDeleteButton
            idKrsus={detail.course.id_krsus}
            courseName={detail.course.nm_krsus}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-canvas p-5">
          <h2 className="text-base font-semibold text-ink">
            Daftar Materi ({detail.materials.length})
          </h2>
          {detail.materials.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title="Belum Ada Materi"
                description="Tutor belum mengunggah materi untuk kursus ini."
              />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {detail.materials.map((m) => {
                const href = isExternalHttpUrl(m.fl_mtr)
                  ? m.fl_mtr
                  : `/api/storage/download?bucket=${MATERI_BUCKET}&path=${encodeURIComponent(m.fl_mtr)}`;
                return (
                  <li
                    key={m.id_mtr}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink">{m.jdl_mtr}</span>
                      <StatusBadge label={m.tp_mtr.toUpperCase()} tone="accent" />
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
            Daftar Tugas ({detail.assignments.length})
          </h2>
          {detail.assignments.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title="Belum Ada Tugas"
                description="Tutor belum membuat tugas untuk kursus ini."
              />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {detail.assignments.map((t) => (
                <li
                  key={t.id_tgs}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <span className="font-medium text-ink">{t.jdl_tgs}</span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    Batas: {formatTanggalWaktuIndonesia(t.deadline)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-canvas p-5">
        <h2 className="text-base font-semibold text-ink">
          Anggota Terdaftar ({detail.enrollments.length})
        </h2>
        {detail.enrollments.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            Belum ada anggota yang mendaftar pada kursus ini.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {detail.enrollments.map((e) => (
              <li
                key={e.id_agta}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium text-ink">{e.anggotaName}</span>{" "}
                  <span className="text-xs text-ink-muted">({e.anggotaEmail})</span>
                </div>
                <StatusBadge label={e.anggotaStatus} tone="neutral" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
