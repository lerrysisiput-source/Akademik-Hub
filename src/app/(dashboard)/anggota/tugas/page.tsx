import type { Metadata } from "next";
import Link from "next/link";
import { courseColorIndex } from "@/components/ui/courseStyle";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";
import { mockAssignments, PREVIEW_DESAIN } from "@/utils/previewDesain";

export const metadata: Metadata = {
  title: "Daftar Tugas",
};

// Urutannya sama dengan badgeStyles di courseStyle.ts
const borderStyles = [
  "border-indigo-500",
  "border-amber-500",
  "border-emerald-500",
  "border-sky-500",
  "border-rose-500",
];

const DAY_MS = 86400000;
const TIME_ZONE = "Asia/Jakarta";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});
const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

function getRemaining(diffMs: number) {
  if (diffMs < 0) return { text: "Lewat tenggat", style: "text-red-600" };
  if (diffMs < DAY_MS)
    return { text: "Kurang dari 24 jam", style: "text-red-600" };
  const days = Math.ceil(diffMs / DAY_MS);
  return {
    text: `Sisa ${days} hari`,
    style: days <= 2 ? "text-amber-600" : "text-ink-muted",
  };
}

export default async function AnggotaTugasPage() {
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);

  const assignments = PREVIEW_DESAIN
    ? (mockAssignments as unknown as typeof data.assignments)
    : data.assignments;

  type Row = (typeof assignments)[number];

  const nowMs = Date.now();
  const diffOf = (row: Row) => new Date(row.deadline).getTime() - nowMs;
  const byDeadline = (a: Row, b: Row) => diffOf(a) - diffOf(b);

  const pending = assignments.filter((a) => !a.submission).sort(byDeadline);
  const submitted = assignments
    .filter((a) => a.submission)
    .sort((a, b) => byDeadline(b, a));

  const waitingCount = submitted.filter(
    (a) => a.submission?.nilai === null,
  ).length;
  const gradedCount = submitted.length - waitingCount;
  const total = assignments.length;
  const submittedPercent =
    total > 0 ? Math.round((submitted.length / total) * 100) : 0;
  const share = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  const tiles = [
    {
      label: "Belum dikumpul",
      value: pending.length,
      bg: "bg-amber-100",
      bar: "bg-amber-500",
    },
    {
      label: "Menunggu nilai",
      value: waitingCount,
      bg: "bg-indigo-100",
      bar: "bg-indigo-500",
    },
    {
      label: "Sudah dinilai",
      value: gradedCount,
      bg: "bg-emerald-100",
      bar: "bg-emerald-500",
    },
  ];

  const groups = [
    {
      title: "Terlambat",
      items: pending.filter((a) => diffOf(a) < 0),
    },
    {
      title: "Segera (2 hari ke depan)",
      items: pending.filter((a) => diffOf(a) >= 0 && diffOf(a) <= 2 * DAY_MS),
    },
    {
      title: "Minggu ini",
      items: pending.filter(
        (a) => diffOf(a) > 2 * DAY_MS && diffOf(a) <= 7 * DAY_MS,
      ),
    },
    {
      title: "Nanti",
      items: pending.filter((a) => diffOf(a) > 7 * DAY_MS),
    },
  ].filter((group) => group.items.length > 0);

  // Agenda per tanggal (hanya tugas belum dikumpulkan yang belum lewat)
  const agenda = new Map<string, Row[]>();
  for (const item of pending.filter((a) => diffOf(a) >= 0).slice(0, 6)) {
    const key = dateFormatter.format(new Date(item.deadline));
    const list = agenda.get(key) ?? [];
    list.push(item);
    agenda.set(key, list);
  }
  const agendaGroups = Array.from(agenda.entries());

  const renderTask = (row: Row) => {
    const remaining = row.submission ? null : getRemaining(diffOf(row));
    return (
      <li
        key={row.id_tgs}
        className={`flex flex-wrap items-center gap-3 rounded-2xl border-l-4 bg-white p-4 shadow-sm shadow-indigo-500/5 ${borderStyles[courseColorIndex(row.courseName)]}`}
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            row.submission
              ? "bg-emerald-500 text-white"
              : "border-2 border-slate-300"
          }`}
          aria-hidden="true"
        >
          {row.submission ? "✓" : ""}
        </span>

        <div className="min-w-0 flex-1 basis-56">
          <Link
            href={`/anggota/tugas/${row.id_tgs}`}
            className="text-sm font-semibold text-ink hover:text-accent hover:underline"
          >
            {row.jdl_tgs}
          </Link>
          <p className="mt-0.5 truncate text-xs text-ink-muted">
            {row.courseName}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
            Batas {formatTanggalWaktuIndonesia(row.deadline)}
            {remaining ? (
              <span className={`ml-2 font-semibold ${remaining.style}`}>
                {remaining.text}
              </span>
            ) : null}
          </p>
        </div>

        {!row.submission ? (
          <StatusBadge label="Belum Dikumpul" tone="warning" />
        ) : row.submission.nilai !== null ? (
          <StatusBadge
            label={`Dinilai (${row.submission.nilai})`}
            tone="success"
          />
        ) : (
          <StatusBadge label="Menunggu Nilai" tone="accent" />
        )}

        <Link
          href={`/anggota/tugas/${row.id_tgs}`}
          className={`min-h-[36px] inline-flex items-center rounded-lg px-3 text-xs font-semibold transition-colors ${
            row.submission
              ? "border border-border bg-canvas text-accent hover:bg-subtle"
              : "bg-accent text-white hover:bg-accent-hover"
          }`}
        >
          {row.submission ? "Lihat Jawaban" : "Kumpulkan"}
        </Link>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Anggota | Tugas
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Daftar Tugas
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pantau tenggat waktu dan unggah berkas jawaban Anda tepat waktu.
        </p>
      </div>

      {total === 0 ? (
        <EmptyState
          title="Belum Ada Tugas"
          description="Tugas dari kursus yang Anda ikuti akan tampil di sini."
          actionHref="/anggota/kursus"
          actionLabel="Lihat Kursus Saya"
        />
      ) : (
        <>
          {/* Kartu statistik */}
          <section
            aria-label="Ringkasan status tugas"
            className="grid gap-4 sm:grid-cols-3"
          >
            {tiles.map((tile) => (
              <div key={tile.label} className={`rounded-3xl p-5 ${tile.bg}`}>
                <p className="text-3xl font-bold text-ink tabular-nums">
                  {tile.value}
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink">
                  {tile.label}
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70">
                  <div
                    className={`h-full rounded-full ${tile.bar}`}
                    style={{ width: `${share(tile.value)}%` }}
                  />
                </div>
              </div>
            ))}
          </section>

          <div className="grid gap-6 xl:grid-cols-12">
            {/* Daftar tugas */}
            <div className="space-y-6 xl:col-span-8">
              {groups.length === 0 ? (
                <div className="rounded-3xl bg-emerald-50 p-6 text-center">
                  <p className="text-base font-bold text-ink">
                    Tidak ada tugas yang perlu dikerjakan
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Semua tugas sudah dikumpulkan. Kerja bagus!
                  </p>
                </div>
              ) : (
                groups.map((group) => (
                  <section key={group.title} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-ink">
                        {group.title}
                      </h2>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-ink-muted tabular-nums">
                        {group.items.length}
                      </span>
                    </div>
                    <ul className="space-y-2.5">
                      {group.items.map(renderTask)}
                    </ul>
                  </section>
                ))
              )}

              {submitted.length > 0 ? (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      Sudah Dikumpulkan
                    </h2>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-ink-muted tabular-nums">
                      {submitted.length}
                    </span>
                  </div>
                  <ul className="space-y-2.5">{submitted.map(renderTask)}</ul>
                </section>
              ) : null}
            </div>

            {/* Kolom kanan */}
            <div className="space-y-5 xl:col-span-4">
              <section className="rounded-3xl border border-border bg-canvas p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-ink">
                    Progres Pengumpulan
                  </h2>
                  <span className="text-xs font-medium text-ink-muted tabular-nums">
                    {submitted.length}/{total}
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold text-ink tabular-nums">
                  {submittedPercent}%
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${submittedPercent}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-ink-muted">
                  Tugas yang sudah Anda kumpulkan dari seluruh kursus.
                </p>
              </section>

              <section className="rounded-3xl border border-border bg-canvas p-5">
                <h2 className="text-sm font-semibold text-ink">
                  Agenda Tenggat
                </h2>

                {agendaGroups.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-muted">
                    Tidak ada tenggat yang akan datang.
                  </p>
                ) : (
                  <div className="mt-3 space-y-4">
                    {agendaGroups.map(([dateLabel, items]) => (
                      <div key={dateLabel}>
                        <p className="text-xs font-semibold text-ink-muted">
                          {dateLabel}
                        </p>
                        <ul className="mt-2 space-y-2">
                          {items.map((item) => (
                            <li
                              key={item.id_tgs}
                              className={`rounded-xl border-l-4 bg-subtle px-3 py-2 ${borderStyles[courseColorIndex(item.courseName)]}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-ink">
                                  {item.jdl_tgs}
                                </p>
                                <span className="shrink-0 text-xs font-semibold text-ink-muted tabular-nums">
                                  {timeFormatter.format(
                                    new Date(item.deadline),
                                  )}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-ink-muted">
                                {item.courseName}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}