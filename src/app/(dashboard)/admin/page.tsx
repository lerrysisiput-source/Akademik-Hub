import type { Metadata } from "next";
import Link from "next/link";
import {
  BookIcon,
  CheckSquareIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@/components/icons/NavIcons";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { BreakdownBar } from "@/components/ui/BreakdownBar";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { KpiCard } from "@/components/ui/KpiCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import {
  getAdminOverviewData,
  type CourseWithMeta,
} from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Dashboard Admin",
};

export default async function AdminDashboardPage() {
  const [session, data] = await Promise.all([
    requireAuthRole("admin"),
    getAdminOverviewData(),
  ]);

  const verifyRatio =
    data.totalKursus > 0
      ? Math.round((data.verifiedKursus / data.totalKursus) * 100)
      : 0;

  const pendingCourses = data.courses.filter((c) => c.id_admin === null).slice(0, 4);

  const columns: TableColumn<CourseWithMeta>[] = [
    {
      key: "nm_krsus",
      header: "Nama Kursus",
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
      key: "tutor",
      header: "Tutor Pengampu",
      render: (row) => (
        <span>
          {row.tutorName}{" "}
          <span className="text-xs text-slate-400">({row.tutorExpertise})</span>
        </span>
      ),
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
      key: "status",
      header: "Verifikasi",
      render: (row) =>
        row.id_admin ? (
          <StatusBadge label="Terverifikasi" tone="success" />
        ) : (
          <StatusBadge label="Menunggu" tone="warning" />
        ),
    },
    {
      key: "aksi",
      header: "Detail",
      render: (row) => (
        <Link
          href={`/admin/kursus/${row.id_krsus}`}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Buka Detail
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Dashboard Admin
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Ringkasan Operasional, {session.profile.nm_admin}
          </h1>
        </div>
        <Link
          href="/admin/verifikasi"
          className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Antrean Verifikasi ({data.pendingKursus})
        </Link>
      </div>

      {/* KPI Row (4 kartu terinspirasi referensi visual dengan data nyata Supabase) */}
      <section
        aria-label="Ringkasan metrik platform"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title="Total Kursus"
          value={data.totalKursus}
          icon={<BookIcon className="h-4 w-4" />}
          badgeText={`${data.verifiedKursus} Aktif`}
          badgeTone="success"
          progressPercent={verifyRatio}
          progressLabel="Rasio Terverifikasi"
        />
        <KpiCard
          title="Menunggu Verifikasi"
          value={data.pendingKursus}
          icon={<ShieldCheckIcon className="h-4 w-4" />}
          href="/admin/verifikasi"
          linkLabel="Tinjau Antrean"
        />
        <KpiCard
          title="Tutor Terdaftar"
          value={data.totalTutor}
          icon={<UsersIcon className="h-4 w-4" />}
          href="/admin/tutor"
          linkLabel="Kelola Tutor"
        />
        <KpiCard
          title="Anggota & Pendaftaran"
          value={data.totalAnggota}
          icon={<CheckSquareIcon className="h-4 w-4" />}
          badgeText={`${data.totalPendaftaran} Daftar`}
          href="/admin/anggota"
          linkLabel="Kelola Anggota"
        />
      </section>

      {/* Grid Asimetris 2:1 */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ActivityChart
            title="Aktivitas Pendaftaran & Pengumpulan Tugas"
            unitLabel="aktivitas"
            dailyData={data.dailyActivity}
            weeklyData={data.weeklyActivity}
          />
        </div>

        <div className="space-y-4 xl:col-span-4">
          <section className="rounded-2xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">
                Antrean Verifikasi Kursus
              </h2>
              <span className="text-xs font-medium text-amber-700 tabular-nums">
                {data.pendingKursus} Menunggu
              </span>
            </div>

            {pendingCourses.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                Seluruh kursus sudah diverifikasi.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {pendingCourses.map((course) => (
                  <li
                    key={course.id_krsus}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {course.nm_krsus}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {course.tutorName}
                      </p>
                    </div>
                    <Link
                      href={`/admin/kursus/${course.id_krsus}`}
                      className="shrink-0 text-xs font-semibold text-accent hover:underline"
                    >
                      Tinjau
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <BreakdownBar
            title="Distribusi Status Kursus"
            segments={[
              {
                label: "Terverifikasi",
                count: data.verifiedKursus,
                tone: "emerald",
              },
              {
                label: "Menunggu Verifikasi",
                count: data.pendingKursus,
                tone: "indigo",
              },
            ]}
          />
        </div>
      </div>

      {/* Tabel Kursus Terbaru */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">
            Daftar Kursus Platform
          </h2>
          <Link
            href="/admin/kursus"
            className="text-sm font-medium text-accent hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <DataTable
          caption="Daftar kursus pada platform AkademiHub"
          captionId="admin-courses-table"
          columns={columns}
          rows={data.courses.slice(0, 8)}
          rowKey={(row) => row.id_krsus}
          emptyState={
            <EmptyState
              title="Belum Ada Kursus Terdaftar"
              description="Saat Tutor membuat kursus baru, daftar kursus akan tampil di sini untuk dipantau dan diverifikasi."
            />
          }
        />
      </section>
    </div>
  );
}
