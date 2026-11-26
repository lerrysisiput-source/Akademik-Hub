import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DeleteMateriButton } from "@/features/tutor/components/DeleteMateriButton";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";
import { isExternalHttpUrl, MATERI_BUCKET } from "@/services/storage.service";

export const metadata: Metadata = {
  title: "Manajemen Materi",
};

export default async function TutorMateriPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);

  type Row = (typeof data.materials)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "jdl_mtr",
      header: "Judul Materi",
      isRowHeader: true,
      render: (row) => row.jdl_mtr,
    },
    {
      key: "courseName",
      header: "Kursus",
      render: (row) => row.courseName,
    },
    {
      key: "tp_mtr",
      header: "Tipe",
      render: (row) => (
        <StatusBadge label={row.tp_mtr.toUpperCase()} tone="accent" />
      ),
    },
    {
      key: "aksi",
      header: "Aksi",
      render: (row) => {
        const href = isExternalHttpUrl(row.fl_mtr)
          ? row.fl_mtr
          : `/api/storage/download?bucket=${MATERI_BUCKET}&path=${encodeURIComponent(row.fl_mtr)}`;
        return (
          <div className="flex flex-wrap items-center justify-end gap-2 sm:justify-start">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] inline-flex items-center rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:bg-subtle"
            >
              Buka
            </a>
            <DeleteMateriButton idMtr={row.id_mtr} judul={row.jdl_mtr} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Tutor | Materi
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Manajemen Materi
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola berkas materi dan tautan pembelajaran pada kursus Anda.
          </p>
        </div>
        <Link
          href="/tutor/materi/tambah"
          className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          + Tambah Materi
        </Link>
      </div>

      <DataTable
        caption="Daftar materi pembelajaran Tutor"
        captionId="tutor-materi-table"
        columns={columns}
        rows={data.materials}
        rowKey={(row) => row.id_mtr}
        emptyState={
          <EmptyState
            title="Belum Ada Materi Diunggah"
            description="Unggah materi PDF, dokumen, presentasi, video, atau tautan pembelajaran ke kursus Anda."
            actionHref="/tutor/materi/tambah"
            actionLabel="Tambah Materi"
          />
        }
      />
    </div>
  );
}
