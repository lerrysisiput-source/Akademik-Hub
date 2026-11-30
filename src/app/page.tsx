import Link from "next/link";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
} from "@/services/auth.service";
import { getPublicCourses } from "@/services/dashboard.service";

export default async function HomePage() {
  const [session, courses] = await Promise.all([
    getCurrentAuthProfile(),
    getPublicCourses(),
  ]);

  const featuredCourses = courses.slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <PublicHeader session={session} currentPath="/" />

      <main className="flex-1">
        {/* Hero Split Editorial (bukan template Hero + 3 kartu identik) */}
        <section className="border-b border-border bg-subtle">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Platform Pembelajaran Akademik
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
                Ruang Belajar Terstruktur untuk Tutor dan Mahasiswa
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
                AkademiHub menghubungkan proses kurasi kursus oleh Admin,
                pengelolaan materi dan tugas oleh Tutor, serta pembelajaran dan
                pengumpulan tugas oleh Anggota dalam satu sistem terintegrasi.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {session ? (
                  <Link
                    href={getDashboardPathByRole(session.role)}
                    className="min-h-[48px] inline-flex items-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    Buka Dashboard ({session.role})
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="min-h-[48px] inline-flex items-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                    >
                      Buat Akun Tutor atau Anggota
                    </Link>
                    <Link
                      href="/login"
                      className="min-h-[48px] inline-flex items-center rounded-xl border border-border bg-canvas px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-muted"
                    >
                      Masuk ke Portal
                    </Link>
                  </>
                )}
                <Link
                  href="/about"
                  className="min-h-[48px] inline-flex items-center px-3 text-sm font-medium text-ink-muted hover:text-ink"
                >
                  Pelajari Alur Sistem
                </Link>
              </div>
            </div>

            {/* Panel Ringkasan Katalog Nyata dari Database */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-canvas p-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="text-sm font-semibold text-ink">
                    Kursus Terverifikasi Terbaru
                  </h2>
                  <StatusBadge
                    label={`${courses.length} Tersedia`}
                    tone={courses.length > 0 ? "success" : "neutral"}
                  />
                </div>

                {featuredCourses.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-muted">
                    Belum ada kursus yang diverifikasi Admin saat ini.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {featuredCourses.slice(0, 4).map((course) => (
                      <li
                        key={course.id_krsus}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {course.nm_krsus}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {course.nm_tutor} | {course.kehlian}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg border border-border bg-subtle px-2.5 py-1 text-xs font-medium text-ink tabular-nums">
                          {course.total_materi} Materi
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Alur Peran Berbasis Tabel Struktur Nyata */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-bold tracking-tight text-ink">
                Tiga Peran, Satu Alur Akademik
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                Setiap akun hanya mengakses data sesuai kewenangannya melalui
                Row Level Security (RLS) PostgreSQL dan Storage privat.
              </p>
            </div>

            <div className="divide-y divide-border rounded-2xl border border-border bg-canvas lg:col-span-8">
              <div className="grid gap-2 p-5 sm:grid-cols-4 sm:items-center">
                <p className="text-sm font-semibold text-ink">1. Tutor</p>
                <p className="text-sm text-ink-muted sm:col-span-3">
                  Merancang kursus baru, mengunggah materi pembelajaran ke
                  bucket privat, membuat tugas berbatas waktu, dan menilai
                  jawaban anggota.
                </p>
              </div>
              <div className="grid gap-2 p-5 sm:grid-cols-4 sm:items-center">
                <p className="text-sm font-semibold text-ink">2. Admin</p>
                <p className="text-sm text-ink-muted sm:col-span-3">
                  Memverifikasi kelayakan kursus sebelum tampil di katalog,
                  mengelola data tutor serta anggota, dan memantau aktivitas
                  pembelajaran.
                </p>
              </div>
              <div className="grid gap-2 p-5 sm:grid-cols-4 sm:items-center">
                <p className="text-sm font-semibold text-ink">3. Anggota</p>
                <p className="text-sm text-ink-muted sm:col-span-3">
                  Mendaftar ke kursus terverifikasi, mengakses materi,
                  mengunggah berkas jawaban tugas, dan melihat riwayat nilai.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Katalog Kursus Terverifikasi */}
        <section className="border-t border-border bg-subtle">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  Katalog Kursus Terverifikasi
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Daftar kursus aktif yang telah diverifikasi Admin dan siap
                  diikuti oleh Anggota.
                </p>
              </div>
              <Link
                href={session ? getDashboardPathByRole(session.role) : "/register"}
                className="text-sm font-semibold text-accent hover:underline"
              >
                {session ? "Kelola di Dashboard" : "Daftar untuk Mengikuti"}
              </Link>
            </div>

            {featuredCourses.length === 0 ? (
              <EmptyState
                title="Katalog Kursus Masih Kosong"
                description="Tutor dapat membuat kursus setelah mendaftar, dan Admin akan memverifikasinya agar tampil di halaman ini."
                actionHref={session ? getDashboardPathByRole(session.role) : "/register"}
                actionLabel={session ? "Buka Dashboard" : "Daftar Sekarang"}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featuredCourses.map((course) => (
                  <article
                    key={course.id_krsus}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5"
                  >
                    <div>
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
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-ink-muted tabular-nums">
                      <span>{course.total_materi} Materi</span>
                      <span>{course.total_tugas} Tugas</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
