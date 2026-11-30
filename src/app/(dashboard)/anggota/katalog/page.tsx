import type { Metadata } from "next";
import Link from "next/link";
import {
  courseColorIndex,
  thumbStyles,
  thumbTextStyles,
} from "@/components/ui/courseStyle";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { getInitials } from "@/utils/format";
import { mockCatalog, PREVIEW_DESAIN } from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Katalog Kursus",
};

interface AnggotaKatalogPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AnggotaKatalogPage({
  searchParams,
}: AnggotaKatalogPageProps) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q.trim().toLowerCase() : "";

  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);
  const catalog = PREVIEW_DESAIN
    ? (mockCatalog as unknown as typeof data.catalogCourses)
    : data.catalogCourses;

  const filtered = catalog.filter(
    (c) =>
      !q ||
      c.nm_krsus.toLowerCase().includes(q) ||
      c.tutorName.toLowerCase().includes(q) ||
      c.tutorExpertise.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
            Anggota | Katalog
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Katalog Kursus Terverifikasi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-indigo-100">
            Pilih kursus yang tersedia untuk melihat detail dan mendaftar.
          </p>

          <search>
            <form method="GET" className="mt-5 flex flex-wrap gap-2">
              <label htmlFor="search-katalog" className="sr-only">
                Cari kursus, tutor, atau keahlian
              </label>
              <input
                id="search-katalog"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Cari judul kursus, tutor, atau keahlian..."
                className="min-h-[44px] w-full max-w-md rounded-xl border-0 bg-white px-3.5 py-2 text-base text-ink sm:text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-amber-400 px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
              >
                Cari
              </button>
            </form>
          </search>
        </div>
      </section>

      {q ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-ink-muted tabular-nums">
            {filtered.length} kursus ditemukan untuk &ldquo;{q}&rdquo;
          </p>
          <Link
            href="/anggota/katalog"
            className="font-semibold text-accent hover:underline"
          >
            Hapus pencarian
          </Link>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        q ? (
          <EmptyState
            title="Kursus Tidak Ditemukan"
            description={`Tidak ada kursus yang cocok dengan “${q}”. Coba kata kunci lain.`}
            actionHref="/anggota/katalog"
            actionLabel="Hapus Pencarian"
          />
        ) : (
          <EmptyState
            title="Belum Ada Kursus Tersedia"
            description="Kursus akan tampil di sini setelah Tutor membuatnya dan Admin memverifikasinya."
          />
        )
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <article
              key={course.id_krsus}
              className="flex flex-col overflow-hidden rounded-3xl border border-border bg-canvas transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10"
            >
              <div
                className={`relative flex h-24 items-center bg-linear-to-br px-5 ${thumbStyles[courseColorIndex(course.nm_krsus)]}`}
              >
                <span
                  className={`text-2xl font-bold ${thumbTextStyles[courseColorIndex(course.nm_krsus)]}`}
                >
                  {getInitials(course.nm_krsus)}
                </span>
                {course.isEnrolled ? (
                  <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Terdaftar
                  </span>
                ) : null}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-base font-semibold text-ink">
                  {course.nm_krsus}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  Tutor:{" "}
                  <span className="font-medium text-ink">
                    {course.tutorName}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Bidang: {course.tutorExpertise}
                </p>
                <Link
                  href={`/anggota/katalog/${course.id_krsus}`}
                  className={`mt-5 min-h-[44px] inline-flex items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors ${
                    course.isEnrolled
                      ? "bg-accent text-white hover:bg-accent-hover"
                      : "border border-border bg-canvas text-ink hover:bg-subtle"
                  }`}
                >
                  {course.isEnrolled ? "Masuk Kelas" : "Lihat Detail Kursus"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}