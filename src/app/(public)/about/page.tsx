import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";
import {
  getCurrentAuthProfile,
  getDashboardPathByRole,
} from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Tentang Platform",
};

const roles = [
  {
    title: "Anggota",
    icon: "📚",
    iconStyle: "bg-success-soft",
    description:
      "Temukan kursus yang Anda inginkan, pelajari materinya dengan nyaman, asah pemahaman lewat tugas, dan pantau progres belajar Anda.",
  },
  {
    title: "Tutor",
    icon: "🎓",
    iconStyle: "bg-highlight-soft",
    description:
      "Rancang kursus Anda, unggah materi terbaik, latih pemahaman anggota lewat tugas terjadwal, dan bantu mereka berkembang melalui penilaian Anda.",
  },
];

const steps = [
  {
    title: "Tutor membuat kursus",
    description: "Materi dan tugas disiapkan oleh Tutor agar alur belajar terstruktur.",
  },
  {
    title: "Admin memverifikasi",
    description: "Setiap kursus ditinjau kualitasnya agar anggota dapat materi terbaik.",
  },
  {
    title: "Anggota mendaftar",
    description: "Anggota memilih kursus yang diminati dan mulai mengikuti kelas.",
  },
  {
    title: "Belajar dan dinilai",
    description: "Materi dipelajari, tugas dikerjakan, lalu diulas dan dinilai oleh Tutor.",
  },
];

const securityItems = [
  {
    icon: "🔐",
    title: "Akun Terlindungi",
    description:
      "Proses masuk dikelola layanan autentikasi khusus, sehingga kata sandi Anda tidak disimpan di profil.",
  },
  {
    icon: "🛡️",
    title: "Akses Sesuai Peran",
    description:
      "Tutor hanya mengelola kursusnya sendiri. Anggota hanya melihat materi dan tugas dari kursus yang diikuti.",
  },
  {
    icon: "🗂️",
    title: "Berkas Tersimpan Privat",
    description:
      "Materi dan jawaban tugas tersimpan secara privat dan hanya bisa diakses oleh Tutor serta Anggota terkait.",
  },
];

export default async function AboutPage() {
  const session = await getCurrentAuthProfile();

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <PublicHeader session={session} currentPath="/about" />

      <main className="flex-1">
        {/* Hero */}
        <section>
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16">
            <p className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
              Informasi Platform
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Tentang AkademiHub
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
              AkademiHub adalah ruang belajar daring yang membantu Tutor
              dan Anggota terhubung dalam alur belajar yang terstruktur,
              dari menyusun materi, berlatih lewat tugas, hingga memantau
              perkembangan bersama.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-4xl space-y-16 px-4 py-14 sm:px-6">
          {/* Peran */}
          <section>
            <h2 className="text-center text-xl font-bold tracking-tight text-ink">
              Pilih Peran Anda
            </h2>
            <div className="mx-auto mt-6 grid max-w-3xl gap-5 sm:grid-cols-2">
              {roles.map((role) => (
                <article
                  key={role.title}
                  className="flex flex-col items-center rounded-2xl border border-border bg-canvas p-6 text-center transition duration-200 hover:-translate-y-1 hover:shadow-card"
                >
                  <span className="text-5xl leading-none" aria-hidden="true">
                    {role.icon}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-ink">
                    {role.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
                    {role.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Alur */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Cara Kerja
            </h2>
            <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-border bg-white/80 p-5"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-white tabular-nums">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Keamanan */}
          <section className="rounded-3xl bg-accent-soft p-6 sm:p-8">
            <h2 className="text-center text-xl font-bold tracking-tight text-ink">
              Keamanan Data &amp; Penyimpanan Berkas
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {securityItems.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col items-center rounded-2xl bg-canvas p-6 text-center shadow-card"
                >
                  <span className="text-4xl" aria-hidden="true">
                    {item.icon}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="rounded-3xl bg-accent px-6 py-10 text-center sm:px-10">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Siap mulai belajar atau mengajar?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-indigo-100">
              Buat akun sebagai Tutor atau Anggota dan mulai gunakan AkademiHub.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {session ? (
                <Link
                  href={getDashboardPathByRole(session.role)}
                  className="min-h-[48px] inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft"
                >
                  Kembali ke Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="min-h-[48px] inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft"
                  >
                    Daftar sebagai Tutor / Anggota
                  </Link>
                  <Link
                    href="/login"
                    className="min-h-[48px] inline-flex items-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Masuk ke Akun
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}