import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";
import { mockAssignments, PREVIEW_DESAIN } from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Riwayat Nilai",
};

function scoreStyle(score: number) {
  if (score >= 80) return "bg-emerald-100 text-emerald-700";
  if (score >= 60) return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}

export default async function AnggotaNilaiPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

  const assignments = PREVIEW_DESAIN
    ? (mockAssignments as unknown as typeof data.assignments)
    : data.assignments;

  const submitted = assignments.filter((a) => a.submission !== null);
  const graded = submitted.filter((a) => a.submission?.nilai !== null);
  const avgScore =
    graded.length > 0
      ? (
          graded.reduce((sum, a) => sum + Number(a.submission?.nilai ?? 0), 0) /
          graded.length
        ).toFixed(1)
      : "-";

  const tiles = [
    { label: "Rata-rata Nilai", value: avgScore, style: "bg-indigo-100" },
    { label: "Tugas Dinilai", value: graded.length, style: "bg-emerald-100" },
    {
      label: "Menunggu Penilaian",
      value: submitted.length - graded.length,
      style: "bg-amber-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Anggota | Evaluasi
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Riwayat Nilai
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Hasil penilaian tugas yang telah diperiksa oleh Tutor.
        </p>
      </div>

      {submitted.length > 0 ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {tiles.map((tile) => (
            <div key={tile.label} className={`rounded-3xl p-5 ${tile.style}`}>
              <p className="text-3xl font-bold text-ink tabular-nums">
                {tile.value}
              </p>
              <p className="mt-0.5 text-sm font-medium text-ink">{tile.label}</p>
            </div>
          ))}
        </section>
      ) : null}

      {submitted.length === 0 ? (
        <EmptyState
          title="Belum Ada Riwayat Pengumpulan"
          description="Kumpulkan tugas pada kursus yang Anda ikuti untuk melihat riwayat nilai di sini."
          actionHref="/anggota/tugas"
          actionLabel="Buka Daftar Tugas"
        />
      ) : (
        <ul className="space-y-3">
          {submitted.map((row) => {
            const score = row.submission?.nilai;
            const hasScore = score !== null && score !== undefined;
            return (
              <li
                key={row.id_tgs}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-canvas p-4"
              >
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold tabular-nums ${
                    hasScore ? scoreStyle(Number(score)) : "bg-muted text-ink-muted"
                  }`}
                >
                  {hasScore ? score : "-"}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  <Link
                    href={`/anggota/tugas/${row.id_tgs}`}
                    className="text-sm font-semibold text-ink hover:text-accent hover:underline"
                  >
                    {row.jdl_tgs}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {row.courseName}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                    Dikumpul {formatTanggalWaktuIndonesia(row.submission?.tgl_kmpl)}
                  </p>
                </div>
                {hasScore ? (
                  <StatusBadge label={`${score} / 100`} tone="success" />
                ) : (
                  <StatusBadge label="Menunggu Penilaian" tone="warning" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}