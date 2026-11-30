import type { Metadata } from "next";
import Link from "next/link";
import { LearningIllustration } from "@/components/illustrations/LearningIllustration";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { badgeStyles, courseColorIndex } from "@/components/ui/courseStyle";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getTutorDashboardData } from "@/services/dashboard.service";
import { isExternalHttpUrl, MATERI_BUCKET } from "@/services/storage.service";
import { formatTanggalWaktuIndonesia, getInitials } from "@/utils/format";
import {
  mockTutorAssignments,
  mockTutorCourses,
  mockTutorMaterials,
  mockTutorSubmissions,
  PREVIEW_DESAIN,
} from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Dashboard Tutor",
};

// Warna garis kiri, urutannya sama dengan badgeStyles di courseStyle.ts
const borderStyles = [
  "border-indigo-500",
  "border-amber-500",
  "border-emerald-500",
  "border-sky-500",
  "border-rose-500",
];

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export default async function TutorDashboardPage() {
  const session = await requireAuthRole("tutor");
  const data = await getTutorDashboardData(session.profile.id_tutor);

  const courses = PREVIEW_DESAIN
    ? (mockTutorCourses as unknown as typeof data.courses)
    : data.courses;
  const materials = PREVIEW_DESAIN
    ? (mockTutorMaterials as unknown as typeof data.materials)
    : data.materials;
  const assignments = PREVIEW_DESAIN
    ? (mockTutorAssignments as unknown as typeof data.assignments)
    : data.assignments;
  const submissions = PREVIEW_DESAIN
    ? (mockTutorSubmissions as unknown as typeof data.submissions)
    : data.submissions;
  const enrollmentCount = PREVIEW_DESAIN ? 12 : data.enrollments.length;

  const verifiedCourses = courses.filter((c) => c.id_admin !== null).length;
  const waitingSubmissions = submissions.filter((s) => s.nilai === null);
  const waitingCount = waitingSubmissions.length;
  const gradedCount = submissions.length - waitingCount;
  const gradedPercent =
    submissions.length > 0
      ? Math.round((gradedCount / submissions.length) * 100)
      : 0;
  const donutDash = (gradedPercent / 100) * DONUT_CIRCUMFERENCE;

  const nowMs = Date.now();
  const upcoming = assignments
    .filter((a) => new Date(a.deadline).getTime() >= nowMs)
    .sort(
      (a, b) =>
        new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
    )
    .slice(0, 5);

  const banner =
    courses.length === 0
      ? {
          title: "Mulai mengajar di AkademiHub",
          text: "Buat kursus pertama Anda, lalu isi dengan materi dan tugas.",
          href: "/tutor/kursus/tambah",
          label: "Buat Kursus",
        }
      : waitingCount > 0
        ? {
            title: `${waitingCount} jawaban menunggu penilaian`,
            text: "Nilai segera agar anggota mendapat umpan balik tepat waktu.",
            href: "/tutor/penilaian",
            label: "Mulai Menilai",
          }
        : {
            title: "Semua jawaban sudah dinilai",
            text: "Tambahkan materi atau tugas baru untuk kursus Anda.",
            href: "/tutor/materi/tambah",
            label: "Tambah Materi",
          };

  const checklist = [
    { label: "Buat kursus", done: courses.length > 0 },
    { label: "Tambah materi", done: materials.length > 0 },
    { label: "Buat tugas", done: assignments.length > 0 },
    { label: "Kursus diverifikasi Admin", done: verifiedCourses > 0 },
  ];
  const checklistDone = checklist.filter((item) => item.done).length;

  const chips = [
    { label: "Kursus", value: courses.length, href: "/tutor/kursus" },
    { label: "Materi", value: materials.length, href: "/tutor/materi" },
    { label: "Anggota", value: enrollmentCount, href: "/tutor/anggota" },
  ];

  return (
    <div className="space-y-6">
      {/* Sambutan */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-br from-indigo-50 via-white to-amber-50 p-6 sm:p-8">
        <div className="relative flex items-center justify-between gap-6">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Dashboard Tutor
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Selamat datang kembali,{" "}
              <span className="text-accent">{session.profile.nm_tutor}</span>
            </h1>
            <p className="mt-3 text-sm font-semibold text-ink">
              {banner.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              {banner.text}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={banner.href}
                className="min-h-[44px] inline-flex items-center rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
              >
                {banner.label}
              </Link>
              <Link
                href="/tutor/kursus/tambah"
                className="min-h-[44px] inline-flex items-center rounded-xl border border-border bg-white/80 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-white"
              >
                + Tambah Kursus
              </Link>
            </div>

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
          <LearningIllustration className="hidden w-56 shrink-0 md:block lg:w-64" />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* Jawaban + donat */}
          <div className="grid gap-5 md:grid-cols-5">
            <section className="rounded-3xl border border-border bg-canvas p-5 md:col-span-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">
                  Jawaban Menunggu Nilai
                </h2>
                <Link
                  href="/tutor/penilaian"
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Lihat semua
                </Link>
              </div>

              {waitingCount === 0 ? (
                <p className="mt-4 text-sm text-ink-muted">
                  Tidak ada jawaban tugas yang tertunda untuk dinilai.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {waitingSubmissions.slice(0, 4).map((sub, index) => (
                    <li
                      key={`${sub.id_agta}-${sub.id_tgs}`}
                      className="flex items-center gap-3 py-3"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${badgeStyles[index % badgeStyles.length]}`}
                        aria-hidden="true"
                      >
                        {getInitials(sub.anggotaName)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {sub.anggotaName}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {sub.assignmentTitle}
                        </p>
                      </div>
                      <Link
                        href="/tutor/penilaian"
                        className="min-h-[36px] inline-flex shrink-0 items-center rounded-full bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                      >
                        Nilai
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-border bg-canvas p-5 md:col-span-2">
              <h2 className="text-sm font-semibold text-ink">
                Status Penilaian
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
                      className="stroke-indigo-100"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={DONUT_RADIUS}
                      fill="none"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${donutDash} ${DONUT_CIRCUMFERENCE}`}
                      className="stroke-indigo-600"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-ink tabular-nums">
                      {gradedPercent}%
                    </span>
                    <span className="text-xs text-ink-muted">dinilai</span>
                  </div>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
                <li className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                    Sudah dinilai
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {gradedCount}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-100" />
                    Menunggu nilai
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {waitingCount}
                  </span>
                </li>
              </ul>
            </section>
          </div>

          {/* Materi */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Materi Kursus Anda
              </h2>
              <Link
                href="/tutor/materi"
                className="text-sm font-medium text-accent hover:underline"
              >
                Kelola Materi
              </Link>
            </div>

            {materials.length === 0 ? (
              <EmptyState
                title="Belum Ada Materi Diunggah"
                description="Unggah materi PDF, dokumen, video, atau tautan pembelajaran ke kursus Anda."
                actionHref="/tutor/materi/tambah"
                actionLabel="Tambah Materi"
              />
            ) : (
              <ul className="space-y-2.5">
                {materials.slice(0, 4).map((row) => {
                  const href = isExternalHttpUrl(row.fl_mtr)
                    ? row.fl_mtr
                    : `/api/storage/download?bucket=${MATERI_BUCKET}&path=${encodeURIComponent(row.fl_mtr)}`;
                  const color = courseColorIndex(row.courseName);
                  return (
                    <li
                      key={row.id_mtr}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-canvas p-3.5"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${badgeStyles[color]}`}
                        aria-hidden="true"
                      >
                        {row.tp_mtr.slice(0, 3).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1 basis-44">
                        <p className="truncate text-sm font-semibold text-ink">
                          {row.jdl_mtr}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {row.courseName}
                        </p>
                      </div>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[36px] inline-flex items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-accent transition-colors hover:bg-subtle"
                      >
                        Buka
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Kursus */}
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

            {courses.length === 0 ? (
              <EmptyState
                title="Anda Belum Memiliki Kursus"
                description="Buat kursus pertama Anda agar dapat diisi materi dan tugas pembelajaran."
                actionHref="/tutor/kursus/tambah"
                actionLabel="Buat Kursus Baru"
              />
            ) : (
              <ul className="space-y-2.5">
                {courses.slice(0, 5).map((course) => (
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
                      <p className="text-xs text-ink-muted tabular-nums">
                        {course.totalMateri} materi · {course.totalTugas} tugas
                        · {course.totalPendaftar} anggota
                      </p>
                    </div>
                    {course.id_admin ? (
                      <StatusBadge label="Terverifikasi" tone="success" />
                    ) : (
                      <StatusBadge label="Menunggu Admin" tone="warning" />
                    )}
                    <Link
                      href={`/tutor/kursus/${course.id_krsus}/edit`}
                      className="min-h-[36px] inline-flex items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-subtle"
                    >
                      Kelola
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-5 xl:col-span-4">
          <section className="rounded-3xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Agenda Tenggat</h2>
              <Link
                href="/tutor/tugas"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Kelola tugas
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <div className="mt-4 text-sm text-ink-muted">
                <p>Belum ada tenggat tugas yang akan datang.</p>
                <Link
                  href="/tutor/tugas/tambah"
                  className="mt-2 inline-block font-semibold text-accent hover:underline"
                >
                  + Buat tugas baru
                </Link>
              </div>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {upcoming.map((item) => {
                  const days = Math.ceil(
                    (new Date(item.deadline).getTime() - nowMs) / 86400000,
                  );
                  const label =
                    days <= 0
                      ? "Hari ini"
                      : days === 1
                        ? "Besok"
                        : `${days} hari lagi`;
                  return (
                    <li
                      key={item.id_tgs}
                      className={`rounded-xl border-l-4 bg-subtle px-3 py-2.5 ${borderStyles[courseColorIndex(item.courseName)]}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {item.jdl_tgs}
                        </p>
                        <span
                          className={`shrink-0 text-xs font-semibold ${days <= 1 ? "text-amber-600" : "text-ink-muted"}`}
                        >
                          {label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {item.courseName}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                        {formatTanggalWaktuIndonesia(item.deadline)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {checklistDone < checklist.length && (
            <section className="rounded-3xl border border-border bg-canvas p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">
                  Langkah Awal Mengajar
                </h2>
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  {checklistDone}/{checklist.length}
                </span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {checklist.map((item) => (
                  <li key={item.label} className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        item.done
                          ? "bg-emerald-500 text-white"
                          : "border border-border bg-subtle text-ink-muted"
                      }`}
                      aria-hidden="true"
                    >
                      {item.done ? "✓" : ""}
                    </span>
                    <span
                      className={`text-sm ${item.done ? "text-ink-muted" : "font-medium text-ink"}`}
                    >
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {/* Aktivitas */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Aktivitas Pengumpulan Tugas
        </h2>
        <ActivityChart
          title="Pengumpulan Tugas Masuk"
          unitLabel="jawaban"
          dailyData={data.dailyActivity}
          weeklyData={data.weeklyActivity}
        />
      </section>
    </div>
  );
}