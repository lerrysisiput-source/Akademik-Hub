import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  getAdminOverviewData,
  type CourseWithMeta,
} from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Manajemen Kursus",
};

interface AdminKursusPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminKursusPage({
  searchParams,
}: AdminKursusPageProps) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q.trim().toLowerCase() : "";
  const statusFilter =
    resolved.status === "verified" || resolved.status === "pending"
      ? resolved.status
      : "all";

  const data = await getAdminOverviewData();
  const filtered = data.courses.filter((c) => {
    const matchesQuery =
      !q ||
      c.nm_krsus.toLowerCase().includes(q) ||
      c.tutorName.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "verified" && c.id_admin !== null) ||
      (statusFilter === "pending" && c.id_admin === null);
    return matchesQuery && matchesStatus;
  });

  const columns: TableColumn<CourseWithMeta>[] = [
    {
      key: "nm_krsus",
      header: "Kursus",
      isRowHeader: true,
      render: (row) => (
        <Link
          href={`/admin/kursus/${row.id_krsus}`}
          className="hover:text-accent hover:underline"
        >
          {row.nm_krsus}
        </Link>
      ),
    },
    {
      key: "tutorName",
      header: "Tutor",
      render: (row) => row.tutorName,
    },
    {
      key: "stats",
      header: "Materi / Tugas / Peserta",
      render: (row) => (
        <span className="tabular-nums">
          {row.totalMateri} / {row.totalTugas} / {row.totalPendaftar}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) =>
        row.id_admin ? (
          <StatusBadge label="Terverifikasi" tone="success" />
        ) : (
          <StatusBadge label="Menunggu" tone="warning" />
        ),
    },
    {
      key: "aksi",
      header: "Aksi",
      render: (row) => (
        <Link
          href={`/admin/kursus/${row.id_krsus}`}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Detail
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Admin | Kurikulum
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Manajemen Kursus
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau seluruh kursus, isi materi, tugas, serta jumlah peserta aktif.
        </p>
      </div>

      <search>
        <form method="GET" className="flex flex-wrap items-center gap-2">
          <label htmlFor="search-admin-kursus" className="sr-only">
            Cari nama kursus atau tutor
          </label>
          <input
            id="search-admin-kursus"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari nama kursus atau tutor..."
            className="min-h-[44px] w-full max-w-sm rounded-xl border border-border bg-canvas px-3.5 py-2 text-base text-ink sm:text-sm"
          />
          <label htmlFor="filter-status-kursus" className="sr-only">
            Filter status verifikasi
          </label>
          <select
            id="filter-status-kursus"
            name="status"
            defaultValue={statusFilter}
            className="min-h-[44px] rounded-xl border border-border bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          >
            <option value="all">Semua Status</option>
            <option value="verified">Terverifikasi</option>
            <option value="pending">Menunggu Verifikasi</option>
          </select>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Terapkan
          </button>
        </form>
      </search>

      <DataTable
        caption="Manajemen seluruh kursus AkademiHub"
        captionId="admin-all-courses"
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.id_krsus}
        emptyState={
          <EmptyState
            title="Tidak Ada Kursus Sesuai Filter"
            description="Ubah kata kunci pencarian atau tunggu Tutor membuat kursus baru."
          />
        }
      />
    </div>
  );
}
