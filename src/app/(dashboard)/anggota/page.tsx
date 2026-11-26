import type { Metadata } from "next";
import Link from "next/link";
import {
  AwardIcon,
  BookIcon,
  CheckSquareIcon,
  FileTextIcon,
} from "@/components/icons/NavIcons";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { BreakdownBar } from "@/components/ui/BreakdownBar";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { KpiCard } from "@/components/ui/KpiCard";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { formatTanggalIndonesia, getInitials } from "@/utils/format";

export const metadata: Metadata = {
  title: "Dashboard Anggota",
};

export default async function AnggotaDashboardPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

  const avgProgress =
    data.enrolledCourses.length > 0
      ? Math.round(
          data.enrolledCourses.reduce((sum, c) => sum + c.progressPercent, 0) /
            data.enrolledCourses.length,
        )
      : 0;

  const nowMs = Date.now();
  const nextAssignment = data.assignments.find(
    (a) => !a.submission && new Date(a.deadline).getTime() >= nowMs,
  );
  const nearestDeadlineLabel = nextAssignment
    ? `${Math.max(0, Math.ceil((new Date(nextAssignment.deadline).getTime() - nowMs) / 86400000))} Hari`
    : "-";

  type EnrolledRow = (typeof data.enrolledCourses)[number];

  const columns: TableColumn<EnrolledRow>[] = [
    {
      key: "nm_krsus",
      header: "Kursus",
      isRowHeader: true,
      render: (row) => (
        <Link
          href={`/anggota/katalog/${row.id_krsus}`}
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
      key: "tgl_dftr",
      header: "Tgl Daftar",
      render: (row) => (
        <span className="tabular-nums">
          {formatTanggalIndonesia(row.tgl_dftr)}
        </span>
      ),
    },
    {
      key: "progress",
      header: "Progres Tugas",
      render: (row) => (
        <div className="flex items-center justify-end gap-2 sm:justify-start">
          <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${row.progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-medium text-ink tabular-nums">
            {row.progressPercent}%
          </span>
        </div>
      ),
    },
    {
      key: "aksi",
      header: "Aksi",
      render: (row) => (
        <Link
          href={`/anggota/katalog/${row.id_krsus}`}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Buka Kelas
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Dashboard Anggota
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Selamat belajar, {session.profile.nm_agta}
          </h1>
        </div>
        <Link
          href="/anggota/katalog"
          className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Jelajahi Katalog Kursus
        </Link>
      </div>

      {/* KPI Row (4 kartu terinspirasi referensi visual) */}
      <section
        aria-label="Ringkasan progres belajar"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title="Kursus Diikuti"
          value={data.enrolledCourses.length}
          icon={<BookIcon className="h-4 w-4" />}
          badgeText="Aktif"
          badgeTone="success"
          progressPercent={avgProgress}
          progressLabel="Progres Tugas"
        />
        <KpiCard
          title="Total Tugas"
          value={data.assignments.length}
          icon={<CheckSquareIcon className="h-4 w-4" />}
          href="/anggota/tugas"
          linkLabel="Lihat Semua Tugas"
        />
        <KpiCard
          title="Tugas Dinilai"
          value={data.gradedCount}
          icon={<AwardIcon className="h-4 w-4" />}
          href="/anggota/nilai"
          linkLabel="Lihat Riwayat Nilai"
        />
        <KpiCard
          title="Tenggat Terdekat"
          value={nearestDeadlineLabel}
          icon={<FileTextIcon className="h-4 w-4" />}
          href="/anggota/tugas"
          linkLabel="Buka Jadwal Tugas"
        />
      </section>

      {/* Grid Asimetris 2:1 */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ActivityChart
            title="Riwayat Pengumpulan Tugas"
            unitLabel="tugas"
            dailyData={data.dailyActivity}
            weeklyData={data.weeklyActivity}
          />
        </div>

        <div className="space-y-4 xl:col-span-4">
          <section className="rounded-2xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Kelas Aktif</h2>
              <span className="text-xs font-medium text-emerald-700 tabular-nums">
                {data.enrolledCourses.length} Diikuti
              </span>
            </div>

            {data.enrolledCourses.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                Anda belum mendaftar ke kursus apa pun.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {data.enrolledCourses.slice(0, 3).map((course) => (
                  <li
                    key={course.id_krsus}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-subtle text-xs font-bold text-ink">
                        {getInitials(course.nm_krsus)}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/anggota/katalog/${course.id_krsus}`}
                          className="block truncate text-sm font-medium text-ink hover:text-accent"
                        >
                          {course.nm_krsus}
                        </Link>
                        <p className="truncate text-xs text-ink-muted">
                          {course.tutorName}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-ink tabular-nums">
                      {course.progressPercent}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <BreakdownBar
            title="Rincian Status Tugas"
            segments={[
              { label: "Dinilai", count: data.gradedCount, tone: "emerald" },
              {
                label: "Menunggu Nilai",
                count: data.waitingReviewCount,
                tone: "indigo",
              },
              {
                label: "Belum Dikumpul",
                count: data.remainingCount,
                tone: "neutral",
              },
            ]}
          />
        </div>
      </div>

      {/* Tabel Lanjutkan Belajar */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">
            Kursus yang Sedang Diikuti
          </h2>
          <Link
            href="/anggota/kursus"
            className="text-sm font-medium text-accent hover:underline"
          >
            Semua Kursus Saya
          </Link>
        </div>

        <DataTable
          caption="Daftar kursus yang diikuti Anggota"
          captionId="anggota-enrolled-table"
          columns={columns}
          rows={data.enrolledCourses.slice(0, 6)}
          rowKey={(row) => row.id_krsus}
          emptyState={
            <EmptyState
              title="Belum Ada Kursus Diikuti"
              description="Buka katalog kursus terverifikasi untuk mendaftar dan mulai mengakses materi serta tugas."
              actionHref="/anggota/katalog"
              actionLabel="Buka Katalog Kursus"
            />
          }
        />
      </section>
    </div>
  );
}
