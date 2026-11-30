import type { Metadata } from "next";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";
import { formatTanggalIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Daftar Anggota Kursus",
};

export default async function TutorAnggotaPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);

  type Row = (typeof data.enrollments)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "anggotaName",
      header: "Nama Anggota",
      isRowHeader: true,
      render: (row) => row.anggotaName,
    },
    {
      key: "anggotaEmail",
      header: "Email",
      render: (row) => row.anggotaEmail,
    },
    {
      key: "courseName",
      header: "Kursus Diikuti",
      render: (row) => row.courseName,
    },
    {
      key: "tgl_dftr",
      header: "Tanggal Daftar",
      render: (row) => (
        <span className="tabular-nums">
          {formatTanggalIndonesia(row.tgl_dftr)}
        </span>
      ),
    },
    {
      key: "anggotaStatus",
      header: "Status",
      render: (row) => (
        <StatusBadge
          label={row.anggotaStatus}
          tone={row.anggotaStatus === "nonaktif" ? "danger" : "success"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Tutor | Peserta
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Daftar Anggota Terdaftar
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Anggota yang mengikuti kursus yang Anda ampu.
        </p>
      </div>

      <DataTable
        caption="Daftar anggota pada kursus Tutor"
        captionId="tutor-anggota-table"
        columns={columns}
        rows={data.enrollments}
        rowKey={(row) => `${row.id_agta}-${row.id_krsus}`}
        emptyState={
          <EmptyState
            title="Belum Ada Anggota Mendaftar"
            description="Setelah kursus Anda diverifikasi Admin dan didaftari Anggota, daftar peserta akan muncul di sini."
          />
        }
      />
    </div>
  );
}
