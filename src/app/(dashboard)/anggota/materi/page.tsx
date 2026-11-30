import type { Metadata } from "next";
import Link from "next/link";
import { badgeStyles, courseColorIndex } from "@/components/ui/courseStyle";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { isExternalHttpUrl, MATERI_BUCKET } from "@/services/storage.service";
import { getInitials } from "@/utils/format";
import {
  mockEnrolled,
  mockMaterials,
  PREVIEW_DESAIN,
} from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Materi Pembelajaran",
};

export default async function AnggotaMateriPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

  const materials = PREVIEW_DESAIN
    ? (mockMaterials as unknown as typeof data.materials)
    : data.materials;
  const enrolled = PREVIEW_DESAIN
    ? (mockEnrolled as unknown as typeof data.enrolledCourses)
    : data.enrolledCourses;

  type Row = (typeof materials)[number];

  const grouped = new Map<string, Row[]>();
  for (const item of materials) {
    const list = grouped.get(item.courseName) ?? [];
    list.push(item);
    grouped.set(item.courseName, list);
  }
  const groups = Array.from(grouped.entries());

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Anggota | Pembelajaran
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Materi Pembelajaran
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Materi dikelompokkan per kursus dan hanya dari kursus yang telah Anda
          daftarkan.
        </p>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          title="Belum Ada Materi Tersedia"
          description="Daftar ke kursus pada katalog atau tunggu Tutor mengunggah materi baru."
          actionHref="/anggota/katalog"
          actionLabel="Buka Katalog"
        />
      ) : (
        <div className="space-y-5">
          {groups.map(([courseName, items]) => {
            const course = enrolled.find((c) => c.nm_krsus === courseName);
            return (
              <section
                key={courseName}
                className="overflow-hidden rounded-3xl border border-border bg-canvas"
              >
                <div className="flex flex-wrap items-center gap-4 border-b border-border bg-subtle p-4 sm:p-5">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-bold ${badgeStyles[courseColorIndex(courseName)]}`}
                    aria-hidden="true"
                  >
                    {getInitials(courseName)}
                  </span>
                  <div className="min-w-0 flex-1 basis-48">
                    <h2 className="truncate text-base font-semibold text-ink">
                      {courseName}
                    </h2>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {course ? `Tutor: ${course.tutorName} · ` : ""}
                      {items.length} materi
                    </p>
                  </div>
                  {course ? (
                    <Link
                      href={`/anggota/katalog/${course.id_krsus}`}
                      className="min-h-[40px] inline-flex items-center rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:bg-muted"
                    >
                      Buka Kelas
                    </Link>
                  ) : null}
                </div>

                <ol className="divide-y divide-border">
                  {items.map((row, index) => {
                    const href = isExternalHttpUrl(row.fl_mtr)
                      ? row.fl_mtr
                      : `/api/storage/download?bucket=${MATERI_BUCKET}&path=${encodeURIComponent(row.fl_mtr)}`;
                    return (
                      <li
                        key={row.id_mtr}
                        className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5"
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-ink-muted tabular-nums"
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1 basis-48">
                          <p className="text-sm font-medium text-ink">
                            {row.jdl_mtr}
                          </p>
                        </div>
                        <StatusBadge
                          label={row.tp_mtr.toUpperCase()}
                          tone="accent"
                        />
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] inline-flex items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-accent transition-colors hover:bg-subtle"
                        >
                          {row.tp_mtr === "tautan" ? "Buka Tautan" : "Unduh Berkas"}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}