import type { Metadata } from "next";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PenilaianRowForm } from "@/features/tutor/components/PenilaianRowForm";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";
import { JAWABAN_BUCKET } from "@/services/storage.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Penilaian Tugas",
};

export default async function TutorPenilaianPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);

  type Row = (typeof data.submissions)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "anggotaName",
      header: "Anggota",
      isRowHeader: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.anggotaName}</p>
          <p className="text-xs font-normal text-ink-muted">
            {row.anggotaEmail}
          </p>
        </div>
      ),
    },
    {
      key: "assignmentTitle",
      header: "Tugas & Kursus",
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.assignmentTitle}</p>
          <p className="text-xs text-ink-muted">{row.courseName}</p>
        </div>
      ),
    },
    {
      key: "jawaban",
      header: "Berkas & Waktu",
      render: (row) => (
        <div className="space-y-1">
          <a
            href={`/api/storage/download?bucket=${JAWABAN_BUCKET}&path=${encodeURIComponent(row.fl_jwbn)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-accent hover:underline"
          >
            Unduh Jawaban
          </a>
          <p className="text-xs text-ink-muted tabular-nums">
            {formatTanggalWaktuIndonesia(row.tgl_kmpl)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status Nilai",
      render: (row) =>
        row.nilai !== null ? (
          <StatusBadge label={`${row.nilai} / 100`} tone="success" />
        ) : (
          <StatusBadge label="Belum Dinilai" tone="warning" />
        ),
    },
    {
      key: "aksi",
      header: "Beri / Ubah Nilai",
      render: (row) => (
        <PenilaianRowForm
          idAgta={row.id_agta}
          idTgs={row.id_tgs}
          currentNilai={row.nilai}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Tutor | Evaluasi
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Penilaian Tugas
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Unduh berkas jawaban Anggota dan berikan nilai (0 sampai 100).
        </p>
      </div>

      <DataTable
        caption="Daftar pengumpulan tugas untuk dinilai"
        captionId="tutor-penilaian-table"
        columns={columns}
        rows={data.submissions}
        rowKey={(row) => `${row.id_agta}-${row.id_tgs}`}
        emptyState={
          <EmptyState
            title="Belum Ada Pengumpulan Tugas"
            description="Jawaban yang diunggah Anggota pada tugas kursus Anda akan muncul di sini."
          />
        }
      />
    </div>
  );
}
