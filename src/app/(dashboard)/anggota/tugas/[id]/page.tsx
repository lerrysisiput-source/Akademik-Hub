import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SubmitTugasForm } from "@/features/anggota/components/SubmitTugasForm";
import { requireAuthRole } from "@/services/auth.service";
import { getAnggotaDashboardData } from "@/services/dashboard.service";
import { JAWABAN_BUCKET } from "@/services/storage.service";
import { formatTanggalWaktuIndonesia } from "@/utils/format";

export const metadata: Metadata = {
  title: "Pengumpulan Tugas",
};

interface AnggotaPengumpulanPageProps {
  params: Promise<{ id: string }>;
}

export default async function AnggotaPengumpulanTugasPage({
  params,
}: AnggotaPengumpulanPageProps) {
  const { id } = await params;
  const session = await requireAuthRole("anggota");
  const data = await getAnggotaDashboardData(session.profile.id_agta);
  const assignment = data.assignments.find((t) => t.id_tgs === id);

  if (!assignment) {
    notFound();
  }

  const isPastDeadline = new Date(assignment.deadline).getTime() < Date.now();
  const isGraded = assignment.submission?.nilai !== null && assignment.submission?.nilai !== undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/anggota/tugas"
          className="text-xs font-semibold text-accent hover:underline"
        >
          &lt;- Kembali ke Daftar Tugas
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
          {assignment.jdl_tgs}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kursus:{" "}
          <span className="font-medium text-ink">{assignment.courseName}</span>{" "}
          | Batas Waktu:{" "}
          <span className="font-medium text-ink tabular-nums">
            {formatTanggalWaktuIndonesia(assignment.deadline)}
          </span>
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-subtle p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">
            Status Pengumpulan Anda
          </h2>
          {!assignment.submission ? (
            <StatusBadge label="Belum Dikumpul" tone="warning" />
          ) : isGraded ? (
            <StatusBadge
              label={`Nilai: ${assignment.submission.nilai} / 100`}
              tone="success"
            />
          ) : (
            <StatusBadge label="Menunggu Penilaian Tutor" tone="accent" />
          )}
        </div>

        {assignment.submission ? (
          <div className="mt-3 space-y-2 text-sm text-ink-muted">
            <p className="tabular-nums">
              Waktu kumpul:{" "}
              {formatTanggalWaktuIndonesia(assignment.submission.tgl_kmpl)}
            </p>
            <a
              href={`/api/storage/download?bucket=${JAWABAN_BUCKET}&path=${encodeURIComponent(assignment.submission.fl_jwbn)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-accent hover:bg-muted"
            >
              Unduh Berkas Terkirim
            </a>
          </div>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            Anda belum mengunggah berkas jawaban untuk tugas ini.
          </p>
        )}
      </section>

      <SubmitTugasForm
        idTgs={assignment.id_tgs}
        isPastDeadline={isPastDeadline}
        isGraded={isGraded}
        hasExistingSubmission={assignment.submission !== null}
      />
    </div>
  );
}
