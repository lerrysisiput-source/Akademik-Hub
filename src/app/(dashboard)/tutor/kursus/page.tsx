import type { Metadata } from "next";
import Link from "next/link";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Daftar Kursus Saya",
};

interface TutorKursusPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TutorKursusPage({
  searchParams,
}: TutorKursusPageProps) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q.trim().toLowerCase() : "";

  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);
  const filtered = data.courses.filter(
    (c) => !q || c.nm_krsus.toLowerCase().includes(q),
  );

  type Row = (typeof filtered)[number];

  const columns: TableColumn<Row>[] = [
    {
      key: "nm_krsus",
      header: "Nama Kursus",
      isRowHeader: true,
      render: (row) => row.nm_krsus,
    },
    {
      key: "materi",
      header: "Materi / Tugas",
      render: (row) => (
        <span className="tabular-nums">
          {row.totalMateri} Materi / {row.totalTugas} Tugas
        </span>
      ),
    },
    {
      key: "peserta",
      header: "Pendaftar",
      render: (row) => (
        <span className="tabular-nums">{row.totalPendaftar} Anggota</span>
      ),
    },
    {
      key: "status",
      header: "Verifikasi Admin",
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
          href={`/tutor/kursus/${row.id_krsus}/edit`}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Edit Kursus
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Tutor | Kursus
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Daftar Kursus Saya
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola seluruh kursus yang Anda ampu beserta status verifikasinya.
          </p>
        </div>
        <Link
          href="/tutor/kursus/tambah"
          className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          + Tambah Kursus
        </Link>
      </div>

      <search>
        <form method="GET" className="flex flex-wrap gap-2">
          <label htmlFor="search-tutor-kursus" className="sr-only">
            Cari nama kursus saya
          </label>
          <input
            id="search-tutor-kursus"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari nama kursus..."
            className="min-h-[44px] w-full max-w-sm rounded-xl border border-border bg-canvas px-3.5 py-2 text-base text-ink sm:text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Cari
          </button>
        </form>
      </search>

      <DataTable
        caption="Daftar kursus milik Tutor"
        captionId="tutor-kursus-table"
        columns={columns}
        rows={filtered}
        rowKey={(row) => row.id_krsus}
        emptyState={
          <EmptyState
            title="Belum Ada Kursus"
            description="Tambahkan kursus baru untuk mulai mengunggah materi dan tugas."
            actionHref="/tutor/kursus/tambah"
            actionLabel="Tambah Kursus"
          />
        }
      />
    </div>
  );
}
