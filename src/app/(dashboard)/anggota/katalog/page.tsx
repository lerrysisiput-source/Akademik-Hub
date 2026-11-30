import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";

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
  const filtered = data.catalogCourses.filter(
    (c) =>
      !q ||
      c.nm_krsus.toLowerCase().includes(q) ||
      c.tutorName.toLowerCase().includes(q) ||
      c.tutorExpertise.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Anggota | Katalog
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Katalog Kursus Terverifikasi
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pilih kursus yang tersedia untuk melihat detail dan mendaftar.
        </p>
      </div>

      <search>
        <form method="GET" className="flex flex-wrap gap-2">
          <label htmlFor="search-katalog" className="sr-only">
            Cari kursus, tutor, atau keahlian
          </label>
          <input
            id="search-katalog"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari judul kursus, tutor, atau keahlian..."
            className="min-h-[44px] w-full max-w-sm rounded-xl border border-border bg-canvas px-3.5 py-2 text-base text-ink sm:text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Cari
          </button>
        </form>
      </search>

      {filtered.length === 0 ? (
        <EmptyState
          title="Kursus Tidak Ditemukan"
          description="Belum ada kursus terverifikasi yang cocok dengan pencarian Anda."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <article
              key={course.id_krsus}
              className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-ink">
                    {course.nm_krsus}
                  </h2>
                  {course.isEnrolled ? (
                    <StatusBadge label="Terdaftar" tone="success" />
                  ) : (
                    <StatusBadge label="Tersedia" tone="accent" />
                  )}
                </div>
                <p className="mt-2 text-sm text-ink-muted">
                  Tutor:{" "}
                  <span className="font-medium text-ink">
                    {course.tutorName}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Bidang: {course.tutorExpertise}
                </p>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <Link
                  href={`/anggota/katalog/${course.id_krsus}`}
                  className="min-h-[44px] inline-flex w-full items-center justify-center rounded-xl border border-border bg-subtle px-4 text-sm font-semibold text-ink hover:bg-muted"
                >
                  Lihat Detail Kursus
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
