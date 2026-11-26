import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Daftar Tugas",
};

export default async function AnggotaTugasPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

  type Row = (typeof data.assignments)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "jdl_tgs",
      header: "Judul Tugas",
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
      key: "deadline",
      header: "Batas Waktu",
      render: (row) => (
        <span className="tabular-nums">
          {formatTanggalWaktuIndonesia(row.deadline)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => {
        if (!row.submission) {
          return <StatusBadge label="Belum Dikumpul" tone="warning" />;
        }
        if (row.submission.nilai !== null) {
          return (
            <StatusBadge
              label={`Dinilai (${row.submission.nilai})`}
              tone="success"
            />
          );
        }
        return <StatusBadge label="Menunggu Nilai" tone="accent" />;
      },
    },
    {
      key: "aksi",
      header: "Pengumpulan",
      render: (row) => (
        <Link
          href={`/anggota/tugas/${row.id_tgs}`}
          className="text-xs font-semibold text-accent hover:underline"
        >
          {row.submission ? "Lihat Jawaban" : "Kumpulkan"}
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Anggota | Tugas
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Daftar Tugas
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau tenggat waktu dan unggah berkas jawaban Anda tepat waktu.
        </p>
      </div>

      <DataTable
        caption="Daftar tugas Anggota"
        captionId="anggota-tugas-table"
        columns={columns}
        rows={data.assignments}
        rowKey={(row) => row.id_tgs}
        emptyState={
          <EmptyState
            title="Belum Ada Tugas"
            description="Tugas dari kursus yang Anda ikuti akan tampil di sini."
            actionHref="/anggota/kursus"
            actionLabel="Lihat Kursus Saya"
          />
        }
      />
    </div>
  );
}
