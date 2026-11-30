import type { Metadata } from "next";
import Link from "next/link";
import { LearningIllustration } from "@/components/illustrations/LearningIllustration";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { badgeStyles, courseColorIndex } from "@/components/ui/courseStyle";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAdminOverviewData } from "@/services/dashboard.service";
import { getInitials } from "@/utils/format";
import { mockAdminCourses, PREVIEW_DESAIN } from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Dashboard Admin",
};

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export default async function AdminDashboardPage() {
  const [session, data] = await Promise.all([
    requireAuthRole("admin"),
    getAdminOverviewData(),
  ]);

  const courses = PREVIEW_DESAIN
    ? (mockAdminCourses as unknown as typeof data.courses)
    : data.courses;

  const stats = PREVIEW_DESAIN
    ? {
        totalKursus: 4,
        verifiedKursus: 2,
        pendingKursus: 2,
        totalTutor: 3,
        totalAnggota: 12,
        totalPendaftaran: 21,
      }
    : {
        totalKursus: data.totalKursus,
        verifiedKursus: data.verifiedKursus,
        pendingKursus: data.pendingKursus,
        totalTutor: data.totalTutor,
        totalAnggota: data.totalAnggota,
        totalPendaftaran: data.totalPendaftaran,
      };

  const pendingCourses = courses.filter((c) => c.id_admin === null);
  const verifyPercent =
    stats.totalKursus > 0
      ? Math.round((stats.verifiedKursus / stats.totalKursus) * 100)
      : 0;
  const donutDash = (verifyPercent / 100) * DONUT_CIRCUMFERENCE;

  const banner =
    stats.totalKursus === 0
      ? {
          title: "Belum ada kursus di platform",
          text: "Kursus akan muncul di sini setelah Tutor membuatnya.",
          href: "/admin/tutor",
          label: "Kelola Tutor",
        }
      : stats.pendingKursus > 0
        ? {
            title: `${stats.pendingKursus} kursus menunggu verifikasi`,
            text: "Tinjau kursus agar tampil di katalog dan bisa diikuti Anggota.",
            href: "/admin/verifikasi",
            label: "Tinjau Antrean",
          }
        : {
            title: "Semua kursus sudah diverifikasi",
            text: "Pantau kursus dan aktivitas platform dari halaman ini.",
            href: "/admin/kursus",
            label: "Lihat Semua Kursus",
          };

  const chips = [
    { label: "Kursus", value: stats.totalKursus, href: "/admin/kursus" },
    { label: "Tutor", value: stats.totalTutor, href: "/admin/tutor" },
    { label: "Anggota", value: stats.totalAnggota, href: "/admin/anggota" },
  ];

  const tiles = [
    { label: "Total Kursus", value: stats.totalKursus, href: "/admin/kursus", bg: "bg-indigo-100" },
    { label: "Tutor Terdaftar", value: stats.totalTutor, href: "/admin/tutor", bg: "bg-amber-100" },
    { label: "Anggota Terdaftar", value: stats.totalAnggota, href: "/admin/anggota", bg: "bg-emerald-100" },
    { label: "Total Pendaftaran", value: stats.totalPendaftaran, href: "/admin/kursus", bg: "bg-rose-100" },
  ];

  return (
    <div className="space-y-6">
      {/* Sambutan */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-br from-indigo-50 via-white to-amber-50 p-6 sm:p-8">
        <div className="relative flex items-center justify-between gap-6">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Dashboard Admin
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Selamat datang kembali,{" "}
              <span className="text-accent">{session.profile.nm_admin}</span>
            </h1>
            <p className="mt-3 text-sm font-semibold text-ink">
              {banner.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              {banner.text}
            </p>

            <Link
              href={banner.href}
              className="mt-5 min-h-[44px] inline-flex items-center rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
            >
              {banner.label}
            </Link>

            <div className="mt-5 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/80 px-3 py-1 text-xs text-ink-muted transition-colors hover:bg-white hover:text-ink"
                >
                  <span className="font-bold text-ink tabular-nums">
                    {chip.value}
                  </span>
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>
          <LearningIllustration className="hidden w-52 shrink-0 md:block lg:w-60" />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* Antrean verifikasi */}
          <section className="rounded-3xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Antrean Verifikasi
              </h2>
              <Link
                href="/admin/verifikasi"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Buka antrean
              </Link>
            </div>

            {pendingCourses.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                Tidak ada kursus yang menunggu verifikasi.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {pendingCourses.slice(0, 4).map((course) => (
                  <li
                    key={course.id_krsus}
                    className="flex flex-wrap items-center gap-3 py-3"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${badgeStyles[courseColorIndex(course.nm_krsus)]}`}
                      aria-hidden="true"
                    >
                      {getInitials(course.nm_krsus)}
                    </span>
                    <div className="min-w-0 flex-1 basis-44">
                      <p className="truncate text-sm font-semibold text-ink">
                        {course.nm_krsus}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {course.tutorName} ({course.tutorExpertise})
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                        {course.totalMateri} materi · {course.totalTugas} tugas
                      </p>
                    </div>
                    <StatusBadge label="Menunggu" tone="warning" />
                    <Link
                      href={`/admin/kursus/${course.id_krsus}`}
                      className="min-h-[36px] inline-flex shrink-0 items-center rounded-full bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                    >
                      Tinjau
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Kursus platform */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Kursus di Platform
              </h2>
              <Link
                href="/admin/kursus"
                className="text-sm font-medium text-accent hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            {courses.length === 0 ? (
              <EmptyState
                title="Belum Ada Kursus Terdaftar"
                description="Saat Tutor membuat kursus baru, daftar kursus akan tampil di sini untuk dipantau dan diverifikasi."
              />
            ) : (
              <ul className="space-y-2.5">
                {courses.slice(0, 6).map((course) => (
                  <li
                    key={course.id_krsus}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-canvas p-3.5"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${badgeStyles[courseColorIndex(course.nm_krsus)]}`}
                      aria-hidden="true"
                    >
                      {getInitials(course.nm_krsus)}
                    </span>
                    <div className="min-w-0 flex-1 basis-44">
                      <p className="truncate text-sm font-semibold text-ink">
                        {course.nm_krsus}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {course.tutorName}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                        {course.totalMateri} materi · {course.totalTugas} tugas
                        · {course.totalPendaftar} anggota
                      </p>
                    </div>
                    {course.id_admin ? (
                      <StatusBadge label="Terverifikasi" tone="success" />
                    ) : (
                      <StatusBadge label="Menunggu" tone="warning" />
                    )}
                    <Link
                      href={`/admin/kursus/${course.id_krsus}`}
                      className="min-h-[36px] inline-flex items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-accent transition-colors hover:bg-subtle"
                    >
                      Detail
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-5 xl:col-span-4">
          <section
            aria-label="Ringkasan platform"
            className="grid grid-cols-2 gap-4"
          >
            {tiles.map((tile) => (
              <Link
                key={tile.label}
                href={tile.href}
                className={`rounded-3xl p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10 ${tile.bg}`}
              >
                <p className="text-3xl font-bold text-ink tabular-nums">
                  {tile.value}
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink">
                  {tile.label}
                </p>
              </Link>
            ))}
          </section>

          <section className="rounded-3xl border border-border bg-canvas p-5">
            <h2 className="text-sm font-semibold text-ink">
              Status Verifikasi Kursus
            </h2>
            <div className="mt-4 flex justify-center">
              <div className="relative h-32 w-32">
                <svg
                  viewBox="0 0 100 100"
                  className="h-full w-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r={DONUT_RADIUS}
                    fill="none"
                    strokeWidth="12"
                    className="stroke-amber-100"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={DONUT_RADIUS}
                    fill="none"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${donutDash} ${DONUT_CIRCUMFERENCE}`}
                    className="stroke-emerald-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-ink tabular-nums">
                    {verifyPercent}%
                  </span>
                  <span className="text-xs text-ink-muted">terverifikasi</span>
                </div>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
              <li className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Terverifikasi
                </span>
                <span className="font-semibold text-ink tabular-nums">
                  {stats.verifiedKursus}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-200" />
                  Menunggu verifikasi
                </span>
                <span className="font-semibold text-ink tabular-nums">
                  {stats.pendingKursus}
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Aktivitas */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Aktivitas Platform
        </h2>
        <ActivityChart
          title="Aktivitas Pendaftaran & Pengumpulan Tugas"
          unitLabel="aktivitas"
          dailyData={data.dailyActivity}
          weeklyData={data.weeklyActivity}
        />
      </section>
    </div>
  );
}