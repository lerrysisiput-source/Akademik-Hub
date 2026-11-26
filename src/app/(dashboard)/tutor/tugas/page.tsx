import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TugasRowActions } from "@/features/tutor/components/TugasRowActions";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Manajemen Tugas",
};

export default async function TutorTugasPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);
  const nowMs = Date.now();

  type Row = (typeof data.assignments)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "jdl_tgs",
      header: "Judul Tugas",
      isRowHeader: true,
      render: (row) => row.jdl_tgs,
    },
    {
      key: "courseName",
      header: "Kursus",
      render: (row) => row.courseName,
    },
    {
      key: "deadline",
      header: "Batas Pengumpulan",
      render: (row) => (
        <span className="tabular-nums">
          {formatTanggalWaktuIndonesia(row.deadline)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) =>
        new Date(row.deadline).getTime() >= nowMs ? (
          <StatusBadge label="Aktif" tone="success" />
        ) : (
          <StatusBadge label="Berakhir" tone="neutral" />
        ),
    },
    {
      key: "aksi",
      header: "Aksi",
      render: (row) => (
        <TugasRowActions
          idTgs={row.id_tgs}
          jdlTgs={row.jdl_tgs}
          deadlineIso={row.deadline}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Tutor | Tugas
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Manajemen Tugas
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Buat tugas, ubah batas waktu pengumpulan, atau hapus tugas.
          </p>
        </div>
        <Link
          href="/tutor/tugas/tambah"
          className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          + Tambah Tugas
        </Link>
      </div>

      <DataTable
        caption="Daftar tugas kursus Tutor"
        captionId="tutor-tugas-table"
        columns={columns}
        rows={data.assignments}
        rowKey={(row) => row.id_tgs}
        emptyState={
          <EmptyState
            title="Belum Ada Tugas Dibuat"
            description="Buat tugas dengan tenggat waktu untuk mengevaluasi pemahaman anggota."
            actionHref="/tutor/tugas/tambah"
            actionLabel="Buat Tugas"
          />
        }
      />
    </div>
  );
}
