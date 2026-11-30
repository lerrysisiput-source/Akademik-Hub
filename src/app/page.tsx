import Link from "next/link";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LearningIllustration } from "@/components/illustrations/LearningIllustration";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
} from "@/services/auth.service";
import { getPublicCourses } from "@/services/dashboard.service";

const steps = [
  {
    icon: "📝",
    title: "Buat Akun",
    description:
      "Daftar sebagai Anggota untuk belajar atau sebagai Tutor untuk mengajar.",
    card: "bg-indigo-50",
  },
  {
    icon: "📚",
    title: "Pilih Kursus",
    description:
      "Jelajahi katalog kursus terverifikasi dan ikuti yang Anda butuhkan.",
    card: "bg-amber-50",
  },
  {
    icon: "✅",
    title: "Belajar dan Kumpulkan Tugas",
    description:
      "Pelajari materi, kumpulkan tugas tepat waktu, dan pantau progres nilai Anda.",
    card: "bg-emerald-50",
  },
];

const thumbStyles = [
  "from-indigo-100 to-violet-200",
  "from-amber-100 to-orange-200",
  "from-emerald-100 to-teal-200",
];

const thumbTextStyles = [
  "text-indigo-700",
  "text-amber-700",
  "text-emerald-700",
];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default async function HomePage() {
  const [session, courses] = await Promise.all([
    getCurrentAuthProfile(),
    getPublicCourses(),
  ]);

  const featuredCourses = courses.slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicHeader session={session} currentPath="/" />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-hero">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:pb-16 lg:pt-16">
            <div>
              <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent ring-1 ring-indigo-100">
                Platform Pembelajaran Online
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl sm:leading-[1.1]">
                Ayo belajar dan mengajar{" "}
                <span className="text-accent">bersama kami!</span>
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-muted">
                Temukan kursus terverifikasi, pelajari materinya dengan
                nyaman, dan kumpulkan tugas dalam satu tempat. Wadah bagi
                Tutor dan Anggota untuk saling berkembang di AkademiHub.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {session ? (
                  <Link
                    href={getDashboardPathByRole(session.role)}
                    className="min-h-[48px] inline-flex items-center rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-ink shadow-lg shadow-amber-400/30 transition hover:bg-amber-300"
                  >
                    Buka Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className="min-h-[48px] inline-flex items-center rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-ink shadow-lg shadow-amber-400/30 transition hover:bg-amber-300"
                  >
                    Buat Akun Tutor atau Anggota
                  </Link>
                )}
                <Link
                  href="#cara-kerja"
                  className="min-h-[48px] inline-flex items-center rounded-xl border border-indigo-200 bg-white/70 px-6 py-3 text-sm font-semibold text-accent transition hover:bg-white"
                >
                  Pelajari Cara Kerja
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <LearningIllustration className="w-full max-w-md drop-shadow-xl" />
            </div>
          </div>

          <svg
            className="absolute inset-x-0 bottom-0 h-10 w-full text-white sm:h-14"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 64c240 48 480 56 720 32S1200 24 1440 56v64H0z" />
          </svg>
        </section>

        {/* Cara kerja */}
        <section
          id="cara-kerja"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14 pt-6 sm:px-6"
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Mulai Belajar dalam 3 Langkah
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
              Dari membuat akun sampai melihat nilai, semuanya ada di satu
              tempat.
            </p>
          </div>

          <ol className="mt-8 grid gap-5 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className={`flex flex-col items-center rounded-3xl p-6 text-center shadow-lg shadow-indigo-500/5 transition duration-200 hover:-translate-y-1 ${step.card}`}
              >
                <span className="text-5xl leading-none" aria-hidden="true">
                  {step.icon}
                </span>
                <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-accent tabular-nums">
                  Langkah {index + 1}
                </span>
                <h3 className="mt-1 text-lg font-bold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-8 text-center text-sm">
            <Link
              href="/about"
              className="font-semibold text-accent hover:underline"
            >
              Lihat selengkapnya tentang platform →
            </Link>
          </p>
        </section>

        {/* Intip kursus */}
        <section className="rounded-t-[3rem] bg-indigo-50/60">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Intip Kursus di AkademiHub
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Kursus yang sudah diverifikasi Admin dan siap diikuti.
              </p>
            </div>

            {featuredCourses.length === 0 ? (
              <EmptyState
                title="Kursus Segera Hadir"
                description="Kelas-kelas perdana sedang disiapkan. Tertarik berbagi ilmu? Daftar sebagai Tutor untuk membuka kursus pertamamu!"
                actionHref={
                  session ? getDashboardPathByRole(session.role) : "/register"
                }
                actionLabel={session ? "Buka Dashboard" : "Daftar Sekarang"}
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredCourses.slice(0, 3).map((course, index) => (
                    <article
                      key={course.id_krsus}
                      className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-indigo-500/10 transition duration-200 hover:-translate-y-1"
                    >
                      <div
                        className={`flex h-28 items-center justify-center bg-linear-to-br ${thumbStyles[index % thumbStyles.length]}`}
                      >
                        <span
                          className={`text-3xl font-bold ${thumbTextStyles[index % thumbTextStyles.length]}`}
                        >
                          {initials(course.nm_krsus)}
                        </span>
                      </div>
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-semibold text-ink">
                            {course.nm_krsus}
                          </h3>
                          <StatusBadge label="Terverifikasi" tone="success" />
                        </div>
                        <p className="mt-2 text-sm text-ink-muted">
                          Pengampu:{" "}
                          <span className="font-medium text-ink">
                            {course.nm_tutor}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Bidang: {course.kehlian}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-ink-muted tabular-nums">
                          <span>{course.total_materi} Materi</span>
                          <span>{course.total_tugas} Tugas</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mt-8 text-center">
                  <Link
                    href={
                      session
                        ? getDashboardPathByRole(session.role)
                        : "/register"
                    }
                    className="min-h-[44px] inline-flex items-center rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
                  >
                    {session ? "Buka Dashboard" : "Daftar untuk Mengikuti"}
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}