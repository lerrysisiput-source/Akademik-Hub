import type { Metadata } from "next";
import Link from "next/link";
import {
  AwardIcon,
  BookIcon,
  FileTextIcon,
  UsersIcon,
} from "@/components/icons/NavIcons";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { BreakdownBar } from "@/components/ui/BreakdownBar";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { KpiCard } from "@/components/ui/KpiCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Dashboard Tutor",
};

export default async function TutorDashboardPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);

  const verifiedCourses = data.courses.filter((c) => c.id_admin !== null).length;
  const gradedCount = data.submissions.filter((s) => s.nilai !== null).length;
  const waitingGradeCount = data.submissions.length - gradedCount;
  const verifyRatio =
    data.courses.length > 0
      ? Math.round((verifiedCourses / data.courses.length) * 100)
      : 0;

  type CourseSummary = (typeof data.courses)[number];

  const columns: TableColumn<CourseSummary>[] = [
    {
      key: "nm_krsus",
      header: "Nama Kursus",
      isRowHeader: true,
      render: (row) => (
        <Link
          href={`/tutor/kursus/${row.id_krsus}/edit`}
          className="hover:text-accent hover:underline"
        >
          {row.nm_krsus}
        </Link>
      ),
    },
    {
      key: "materi",
      header: "Materi",
      render: (row) => (
        <span className="tabular-nums">{row.totalMateri} Materi</span>
      ),
    },
    {
      key: "tugas",
      header: "Tugas",
      render: (row) => (
        <span className="tabular-nums">{row.totalTugas} Tugas</span>
      ),
    },
    {
      key: "pendaftar",
      header: "Peserta",
      render: (row) => (
        <span className="tabular-nums">{row.totalPendaftar} Anggota</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) =>
        row.id_admin ? (
          <StatusBadge label="Terverifikasi" tone="success" />
        ) : (
          <StatusBadge label="Menunggu Admin" tone="warning" />
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Dashboard Tutor
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Halo, {session.profile.nm_tutor}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tutor/kursus/tambah"
            className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            + Tambah Kursus
          </Link>
          <Link
            href="/tutor/penilaian"
            className="min-h-[44px] inline-flex items-center rounded-xl border border-border bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
          >
            Nilai Tugas ({waitingGradeCount})
          </Link>
        </div>
      </div>

      <section
        aria-label="Metrik pengajaran tutor"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          title="Kursus Saya"
          value={data.courses.length}
          icon={<BookIcon className="h-4 w-4" />}
          badgeText={`${verifiedCourses} Terverifikasi`}
          badgeTone="success"
          progressPercent={verifyRatio}
          progressLabel="Kursus Terverifikasi"
        />
        <KpiCard
          title="Total Materi"
          value={data.materials.length}
          icon={<FileTextIcon className="h-4 w-4" />}
          href="/tutor/materi"
          linkLabel="Kelola Materi"
        />
        <KpiCard
          title="Peserta Terdaftar"
          value={data.enrollments.length}
          icon={<UsersIcon className="h-4 w-4" />}
          href="/tutor/anggota"
          linkLabel="Lihat Anggota"
        />
        <KpiCard
          title="Perlu Dinilai"
          value={waitingGradeCount}
          icon={<AwardIcon className="h-4 w-4" />}
          href="/tutor/penilaian"
          linkLabel="Buka Penilaian"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ActivityChart
            title="Pengumpulan Tugas Masuk"
            unitLabel="jawaban"
            dailyData={data.dailyActivity}
            weeklyData={data.weeklyActivity}
          />
        </div>

        <div className="space-y-4 xl:col-span-4">
          <section className="rounded-2xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">
                Jawaban Menunggu Nilai
              </h2>
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                {waitingGradeCount} Berkas
              </span>
            </div>

            {waitingGradeCount === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                Tidak ada jawaban tugas yang tertunda untuk dinilai.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {data.submissions
                  .filter((s) => s.nilai === null)
                  .slice(0, 4)
                  .map((sub) => (
                    <li
                      key={`${sub.id_agta}-${sub.id_tgs}`}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {sub.anggotaName}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {sub.assignmentTitle}
                        </p>
                      </div>
                      <Link
                        href="/tutor/penilaian"
                        className="shrink-0 text-xs font-semibold text-accent hover:underline"
                      >
                        Nilai
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </section>

          <BreakdownBar
            title="Status Penilaian Tugas"
            segments={[
              { label: "Sudah Dinilai", count: gradedCount, tone: "emerald" },
              {
                label: "Menunggu Nilai",
                count: waitingGradeCount,
                tone: "indigo",
              },
            ]}
          />
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">
            Kursus yang Anda Ampu
          </h2>
          <Link
            href="/tutor/kursus"
            className="text-sm font-medium text-accent hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <DataTable
          caption="Daftar kursus yang diampu Tutor"
          captionId="tutor-courses-overview"
          columns={columns}
          rows={data.courses.slice(0, 6)}
          rowKey={(row) => row.id_krsus}
          emptyState={
            <EmptyState
              title="Anda Belum Memiliki Kursus"
              description="Buat kursus pertama Anda agar dapat diisi materi dan tugas pembelajaran."
              actionHref="/tutor/kursus/tambah"
              actionLabel="Buat Kursus Baru"
            />
          }
        />
      </section>
    </div>
  );
}
