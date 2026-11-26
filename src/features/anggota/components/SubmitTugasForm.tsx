"use client";

import { useActionState } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import { submitTugasAction } from "@/features/anggota/actions";
import type { ActionResult } from "@/utils/form-state";

interface SubmitTugasFormProps {
  idTgs: string;
  isPastDeadline: boolean;
  isGraded: boolean;
  hasExistingSubmission: boolean;
}

const initialState: ActionResult = {};

export function SubmitTugasForm({
  idTgs,
  isPastDeadline,
  isGraded,
  hasExistingSubmission,
}: SubmitTugasFormProps) {
  const boundAction = submitTugasAction.bind(null, idTgs);
  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialState,
  );

  if (isGraded) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
        Tugas ini sudah dinilai oleh Tutor sehingga berkas jawaban tidak dapat
        diubah lagi.
      </div>
    );
  }

  if (isPastDeadline) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
        Batas waktu pengumpulan tugas telah berakhir. Pengunggahan jawaban baru
        ditutup.
      </div>
    );
  }

  return (
    <form
      action={formAction}
      method="POST"
      encType="multipart/form-data"
      className="space-y-4 rounded-2xl border border-border bg-canvas p-6"
    >
      <ActionNotice error={state.error} success={state.success} />

      <div>
        <label
          htmlFor="fl_jwbn"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          {hasExistingSubmission
            ? "Ganti Berkas Jawaban (`jawaban-tugas`)"
            : "Unggah Berkas Jawaban (`jawaban-tugas`)"}
        </label>
        <input
          id="fl_jwbn"
          name="file"
          type="file"
          required
          aria-invalid={state.fieldErrors?.file ? "true" : "false"}
          className="block w-full rounded-xl border border-border bg-subtle p-2.5 text-sm text-ink"
        />
        <p className="mt-1.5 text-xs text-ink-muted">
          Format didukung: PDF, DOC/DOCX, ZIP, PNG/JPG/WebP, atau TXT (maks. 15
          MB).
        </p>
        {state.fieldErrors?.file ? (
          <p className="mt-1 text-xs text-red-700">{state.fieldErrors.file}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-[48px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {isPending
          ? "Mengunggah Jawaban..."
          : hasExistingSubmission
            ? "Perbarui Jawaban"
            : "Kirim Jawaban Tugas"}
      </button>
    </form>
  );
}
