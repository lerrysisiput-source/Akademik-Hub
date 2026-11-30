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

export default async function AboutPage() {
  const session = await getCurrentAuthProfile();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <PublicHeader session={session} currentPath="/about" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Informasi Platform
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          Tentang AkademiHub
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          AkademiHub adalah platform E-Learning berbasis web yang dibangun untuk
          mengelola proses belajar mengajar secara terstruktur antara Admin,
          Tutor, dan Anggota (Mahasiswa). Seluruh entitas data mengikuti model
          relasional 8 tabel utama dengan proteksi autentikasi dan kebijakan
          akses tingkat baris di Supabase PostgreSQL.
        </p>

        <section className="mt-10 space-y-4">
          <h2 className="text-xl font-bold text-ink">
            Pembagian Kewenangan Pengguna
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-border bg-subtle p-5">
              <h3 className="text-sm font-semibold text-ink">Admin</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Mengelola akun Tutor dan Anggota, memverifikasi kursus sebelum
                dipublikasikan, serta memantau seluruh aktivitas pembelajaran.
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-subtle p-5">
              <h3 className="text-sm font-semibold text-ink">Tutor</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Membuat dan memperbarui kursus miliknya, mengunggah materi,
                menyusun tugas dengan batas waktu, serta menilai jawaban
                anggota.
              </p>
            </article>
            <article className="rounded-2xl border border-border bg-subtle p-5">
              <h3 className="text-sm font-semibold text-ink">Anggota</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Menjelajahi katalog kursus terverifikasi, mendaftar ke kursus,
                mengunduh materi, mengumpulkan jawaban tugas, dan memantau
                nilai.
              </p>
            </article>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-border bg-canvas p-6">
          <h2 className="text-lg font-semibold text-ink">
            Keamanan Data &amp; Penyimpanan Berkas
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-muted">
            <li>
              Autentikasi akun dikelola oleh Supabase Auth; kredensial tidak
              disimpan di tabel profil.
            </li>
            <li>
              Row Level Security (RLS) memastikan Tutor hanya mengelola kursus
              miliknya dan Anggota hanya mengakses materi serta tugas dari
              kursus yang didaftarkan.
            </li>
            <li>
              Berkas materi dan jawaban tugas disimpan di bucket Supabase
              Storage privat dengan otorisasi per jalur folder.
            </li>
          </ul>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          {session ? (
            <Link
              href={getDashboardPathByRole(session.role)}
              className="min-h-[48px] inline-flex items-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Kembali ke Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="min-h-[48px] inline-flex items-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                Daftar sebagai Tutor / Anggota
              </Link>
              <Link
                href="/login"
                className="min-h-[48px] inline-flex items-center rounded-xl border border-border bg-canvas px-5 py-3 text-sm font-semibold text-ink hover:bg-subtle"
              >
                Masuk ke Akun
              </Link>
            </>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
