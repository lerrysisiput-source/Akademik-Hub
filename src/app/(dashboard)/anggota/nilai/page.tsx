import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Riwayat Nilai",
};

export default async function AnggotaNilaiPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);
  const submitted = data.assignments.filter((a) => a.submission !== null);
  const graded = submitted.filter((a) => a.submission?.nilai !== null);
  const avgScore =
    graded.length > 0
      ? (
          graded.reduce((sum, a) => sum + Number(a.submission?.nilai ?? 0), 0) /
          graded.length
        ).toFixed(1)
      : "-";

  type Row = (typeof submitted)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "jdl_tgs",
      header: "Tugas",
      isRowHeader: true,
      render: (row) => (
        <Link
          href={`/anggota/tugas/${row.id_tgs}`}
          className="hover:text-accent hover:underline"
        >
          {row.jdl_tgs}
        </Link>
      ),
    },
    {
      key: "courseName",
      header: "Kursus",
      render: (row) => row.courseName,
    },
    {
      key: "tgl_kmpl",
      header: "Tanggal Kumpul",
      render: (row) => (
        <span className="tabular-nums">
          {formatTanggalWaktuIndonesia(row.submission?.tgl_kmpl)}
        </span>
      ),
    },
    {
      key: "nilai",
      header: "Nilai",
      render: (row) =>
        row.submission?.nilai !== null && row.submission?.nilai !== undefined ? (
          <StatusBadge label={`${row.submission.nilai} / 100`} tone="success" />
        ) : (
          <StatusBadge label="Menunggu Review" tone="warning" />
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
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

        <div className="rounded-2xl border border-border bg-subtle px-5 py-3">
          <p className="text-xs text-ink-muted">Rata-rata Nilai</p>
          <p className="text-xl font-bold text-ink tabular-nums">{avgScore}</p>
        </div>
      </div>

      <DataTable
        caption="Riwayat nilai tugas Anggota"
        captionId="anggota-nilai-table"
        columns={columns}
        rows={submitted}
        rowKey={(row) => row.id_tgs}
        emptyState={
          <EmptyState
            title="Belum Ada Riwayat Pengumpulan"
            description="Kumpulkan tugas pada kursus yang Anda ikuti untuk melihat riwayat nilai di sini."
            actionHref="/anggota/tugas"
            actionLabel="Buka Daftar Tugas"
          />
        }
      />
    </div>
  );
}
