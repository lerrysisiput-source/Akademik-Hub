import type { Metadata } from "next";
import Link from "next/link";
import { LearningIllustration } from "@/components/illustrations/LearningIllustration";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { badgeStyles, courseColorIndex } from "@/components/ui/courseStyle";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { getInitials } from "@/utils/format";
import {
  mockAssignments,
  mockEnrolled,
  PREVIEW_DESAIN,
} from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Dashboard Anggota",
};

const DAY_MS = 86400000;
const TIME_ZONE = "Asia/Jakarta";
const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
});

function dueInfo(diffMs: number) {
  if (diffMs < 0) return { text: "Lewat tenggat", style: "text-red-600" };
  if (diffMs < DAY_MS)
    return { text: "Kurang dari 24 jam", style: "text-red-600" };
  const days = Math.ceil(diffMs / DAY_MS);
  return {
    text: `Sisa ${days} hari`,
    style: days <= 2 ? "text-amber-600" : "text-ink-muted",
  };
}

export default async function AnggotaDashboardPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

  const enrolled = PREVIEW_DESAIN
    ? (mockEnrolled as unknown as typeof data.enrolledCourses)
    : data.enrolledCourses;
  const assignments = PREVIEW_DESAIN
    ? (mockAssignments as unknown as typeof data.assignments)
    : data.assignments;

  type Row = (typeof assignments)[number];

  const hasCourses = enrolled.length > 0;
  const nowMs = Date.now();
  const diffOf = (row: Row) => new Date(row.deadline).getTime() - nowMs;

  const pending = assignments
    .filter((a) => !a.submission)
    .sort((a, b) => diffOf(a) - diffOf(b));
  const submitted = assignments.filter((a) => a.submission);
  const waitingCount = submitted.filter(
    (a) => a.submission?.nilai === null,
  ).length;
  const gradedCount = submitted.length - waitingCount;
  const total = assignments.length;
  const submittedPercent =
    total > 0 ? Math.round((submitted.length / total) * 100) : 0;

  // Banner
  const nextTask = pending.find((a) => diffOf(a) >= 0);
  const nextDiff = nextTask ? diffOf(nextTask) : 0;
  const banner = !hasCourses
    ? {
        title: "Belum ada kursus yang diikuti",
        text: "Jelajahi katalog kursus terverifikasi dan daftar ke yang Anda butuhkan.",
        href: "/anggota/katalog",
        label: "Jelajahi Katalog",
      }
    : nextTask
      ? {
          title:
            nextDiff < DAY_MS
              ? "Ada tugas yang jatuh tempo kurang dari 24 jam lagi"
              : `Tugas berikutnya jatuh tempo ${Math.ceil(nextDiff / DAY_MS)} hari lagi`,
          text: `${nextTask.jdl_tgs} · ${nextTask.courseName}`,
          href: `/anggota/tugas/${nextTask.id_tgs}`,
          label: "Kerjakan Sekarang",
        }
      : {
          title: "Tidak ada tenggat dalam waktu dekat",
          text: "Lanjutkan mempelajari materi atau jelajahi kursus lainnya.",
          href: "/anggota/materi",
          label: "Buka Materi",
        };

  // Donat rincian tugas
  const segments = [
    { label: "Dinilai", value: gradedCount, stroke: "stroke-emerald-500", dot: "bg-emerald-500" },
    { label: "Menunggu nilai", value: waitingCount, stroke: "stroke-indigo-500", dot: "bg-indigo-500" },
    { label: "Belum dikumpul", value: pending.length, stroke: "stroke-amber-400", dot: "bg-amber-400" },
  ];
  let accumulated = 0;
  const donutParts = segments.map((segment) => {
    const length = total > 0 ? (segment.value / total) * DONUT_CIRCUMFERENCE : 0;
    const part = { ...segment, length, offset: accumulated };
    accumulated += length;
    return part;
  });

  // Kalender bulan ini (zona waktu WIB)
  const todayKey = dayKeyFormatter.format(new Date());
  const [year = 1970, month = 1, today = 1] = todayKey
  .split("-")
  .map(Number);
  const monthPrefix = todayKey.slice(0, 7);
  const firstOffset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const deadlineDays = new Set(
    pending
      .map((a) => dayKeyFormatter.format(new Date(a.deadline)))
      .filter((key) => key.startsWith(monthPrefix))
      .map((key) => Number(key.slice(8))),
  );
  const cells: (number | null)[] = [
    ...Array.from({ length: firstOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Tutor dari kursus yang diikuti
  const tutorCounts = enrolled.reduce<Record<string, number>>((acc, c) => {
    acc[c.tutorName] = (acc[c.tutorName] ?? 0) + 1;
    return acc;
  }, {});
  const tutors = Object.entries(tutorCounts).slice(0, 4);

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-6 xl:col-span-8">
        {/* Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-br from-indigo-50 via-white to-amber-50 p-6 sm:p-8">
          <div className="relative flex items-center justify-between gap-6">
            <div className="max-w-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Dashboard Anggota
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Selamat datang kembali,{" "}
                <span className="text-accent">{session.profile.nm_agta}</span>!
              </h1>
              <p className="mt-3 text-sm font-semibold text-ink">
                {banner.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {banner.text}
              </p>

              {total > 0 ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">
                      Progres pengumpulan tugas
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {submittedPercent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/80 ring-1 ring-indigo-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${submittedPercent}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <Link
                href={banner.href}
                className="mt-5 min-h-[44px] inline-flex items-center rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
              >
                {banner.label}
              </Link>
            </div>
            <LearningIllustration className="hidden w-52 shrink-0 md:block lg:w-60" />
          </div>
        </section>

        {/* Kelas berjalan dan tenggat */}
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-3xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">
                Kelas Berjalan
              </h2>
              <Link
                href="/anggota/kursus"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Lihat semua
              </Link>
            </div>

            {!hasCourses ? (
              <div className="mt-4 text-sm text-ink-muted">
                <p>Anda belum mengikuti kursus apa pun.</p>
                <Link
                  href="/anggota/katalog"
                  className="mt-2 inline-block font-semibold text-accent hover:underline"
                >
                  Jelajahi katalog
                </Link>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {enrolled.slice(0, 3).map((course) => (
                  <li key={course.id_krsus} className="py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${badgeStyles[courseColorIndex(course.nm_krsus)]}`}
                        aria-hidden="true"
                      >
                        {getInitials(course.nm_krsus)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {course.nm_krsus}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {course.tutorName}
                        </p>
                      </div>
                      <Link
                        href={`/anggota/katalog/${course.id_krsus}`}
                        className="min-h-[34px] inline-flex shrink-0 items-center rounded-lg bg-accent px-3 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                      >
                        Lanjutkan
                      </Link>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${course.progressPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-ink-muted tabular-nums">
                        {course.submittedCount}/{course.totalTugas} tugas
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-border bg-canvas p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">Tenggat</h2>
              <Link
                href="/anggota/tugas"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Lihat semua
              </Link>
            </div>

            {pending.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                {total === 0
                  ? "Tugas dari kursus yang Anda ikuti akan tampil di sini."
                  : "Semua tugas sudah dikumpulkan. Kerja bagus!"}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {pending.slice(0, 3).map((task) => {
                  const due = dueInfo(diffOf(task));
                  return (
                    <li
                      key={task.id_tgs}
                      className="flex items-center gap-3 py-3"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${badgeStyles[courseColorIndex(task.courseName)]}`}
                        aria-hidden="true"
                      >
                        {getInitials(task.courseName)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {task.jdl_tgs}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {task.courseName}
                        </p>
                        <p className="mt-0.5 text-xs tabular-nums">
                          <span className="text-ink-muted">
                            {shortDateFormatter.format(new Date(task.deadline))}
                          </span>{" "}
                          <span className={`font-semibold ${due.style}`}>
                            {due.text}
                          </span>
                        </p>
                      </div>
                      <Link
                        href={`/anggota/tugas/${task.id_tgs}`}
                        className="min-h-[34px] inline-flex shrink-0 items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-accent transition-colors hover:bg-subtle"
                      >
                        Kumpulkan
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Aktivitas dan rincian */}
        <div className="grid gap-5 md:grid-cols-5">
          <div className="md:col-span-3">
            <ActivityChart
              title="Aktivitas Mingguan"
              unitLabel="tugas"
              dailyData={data.dailyActivity}
              weeklyData={data.weeklyActivity}
            />
          </div>

          <section className="rounded-3xl border border-border bg-canvas p-5 md:col-span-2">
            <h2 className="text-sm font-semibold text-ink">Rincian Tugas</h2>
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
                    className="stroke-slate-100"
                  />
                  {donutParts
                    .filter((part) => part.length > 0)
                    .map((part) => (
                      <circle
                        key={part.label}
                        cx="50"
                        cy="50"
                        r={DONUT_RADIUS}
                        fill="none"
                        strokeWidth="12"
                        strokeDasharray={`${part.length} ${DONUT_CIRCUMFERENCE}`}
                        strokeDashoffset={-part.offset}
                        className={part.stroke}
                      />
                    ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-ink tabular-nums">
                    {submittedPercent}%
                  </span>
                  <span className="text-xs text-ink-muted">terkumpul</span>
                </div>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
              {donutParts.map((part) => (
                <li
                  key={part.label}
                  className="flex items-center justify-between"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${part.dot}`} />
                    {part.label}
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {part.value}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Kolom kanan */}
      <div className="space-y-5 xl:col-span-4">
        <section className="rounded-3xl border border-border bg-canvas p-5">
          <h2 className="text-base font-semibold capitalize text-ink">
            {monthFormatter.format(new Date())}
          </h2>

          <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} className="text-xs font-medium text-ink-muted">
                {day}
              </span>
            ))}
            {cells.map((day, index) =>
              day === null ? (
                <span key={`kosong-${index}`} />
              ) : (
                <span
                  key={day}
                  className={`relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm tabular-nums ${
                    day === today ? "bg-accent font-bold text-white" : "text-ink"
                  }`}
                >
                  {day}
                  {deadlineDays.has(day) ? (
                    <span
                      className="absolute bottom-1 h-1 w-1 rounded-full bg-amber-500"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              ),
            )}
          </div>

          <ul className="mt-4 space-y-1.5 text-xs text-ink-muted">
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              Hari ini
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Ada tenggat tugas
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-border bg-canvas p-5">
          <h2 className="text-sm font-semibold text-ink">Tutor Saya</h2>
          {tutors.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              Tutor Anda akan tampil setelah Anda mendaftar ke kursus.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {tutors.map(([name, count], index) => (
                <li key={name} className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${badgeStyles[index % badgeStyles.length]}`}
                    aria-hidden="true"
                  >
                    {getInitials(name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {name}
                    </p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {count} kursus
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}