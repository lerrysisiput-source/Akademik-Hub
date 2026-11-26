import type { Metadata } from "next";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { isExternalHttpUrl, MATERI_BUCKET } from "@/services/storage.service";

export const metadata: Metadata = {
  title: "Materi Pembelajaran",
};

export default async function AnggotaMateriPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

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
      header: "Akses Berkas",
      render: (row) => {
        const href = isExternalHttpUrl(row.fl_mtr)
          ? row.fl_mtr
          : `/api/storage/download?bucket=${MATERI_BUCKET}&path=${encodeURIComponent(row.fl_mtr)}`;
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] inline-flex items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-accent hover:bg-subtle"
          >
            {row.tp_mtr === "tautan" ? "Buka Tautan" : "Unduh Berkas"}
          </a>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Anggota | Pembelajaran
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Materi Pembelajaran
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Hanya menampilkan materi dari kursus yang telah Anda daftarkan.
        </p>
      </div>

      <DataTable
        caption="Daftar materi pembelajaran Anggota"
        captionId="anggota-materi-table"
        columns={columns}
        rows={data.materials}
        rowKey={(row) => row.id_mtr}
        emptyState={
          <EmptyState
            title="Belum Ada Materi Tersedia"
            description="Daftar ke kursus pada katalog atau tunggu Tutor mengunggah materi baru."
            actionHref="/anggota/katalog"
            actionLabel="Buka Katalog"
          />
        }
      />
    </div>
  );
}
