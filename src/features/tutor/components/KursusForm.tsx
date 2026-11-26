"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import {
  createKursusAction,
  deleteKursusAction,
  updateKursusAction,
} from "@/features/tutor/actions";
import type { ActionResult } from "@/utils/form-state";

interface KursusFormProps {
  mode: "create" | "edit";
  courseId?: string;
  initialName?: string;
}

const initialState: ActionResult = {};

export function KursusForm({
  mode,
  courseId,
  initialName = "",
}: KursusFormProps) {
  const boundAction =
    mode === "edit" && courseId
      ? updateKursusAction.bind(null, courseId)
      : createKursusAction;

  const [state, formAction, isPending] = useActionState(
    boundAction,
    initialState,
  );
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const handleDelete = () => {
    if (!courseId) return;
    setDeleteError(null);
    startDelete(async () => {
      const res = await deleteKursusAction(courseId);
      if (res?.error) {
        setDeleteError(res.error);
      }
    });
  };

  const nameError = state.fieldErrors?.nm_krsus;

  return (
    <div className="space-y-6">
      <form
        action={formAction}
        method="POST"
        className="space-y-4 rounded-2xl border border-border bg-canvas p-6"
      >
        <ActionNotice error={state.error} success={state.success} />

        <div>
          <label
            htmlFor="nm_krsus"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Nama Kursus (`nm_krsus`)
          </label>
          <input
            id="nm_krsus"
            name="nm_krsus"
            type="text"
            defaultValue={initialName}
            required
            aria-invalid={nameError ? "true" : "false"}
            aria-describedby={nameError ? "nm-krsus-err" : undefined}
            placeholder="Contoh: Sistem Basis Data Lanjut"
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink focus:border-accent"
          />
          {nameError ? (
            <p id="nm-krsus-err" className="mt-1.5 text-xs text-red-700">
              {nameError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-[48px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending
                ? "Menyimpan..."
                : mode === "edit"
                  ? "Simpan Perubahan"
                  : "Simpan Kursus"}
            </button>
            <Link
              href="/tutor/kursus"
              className="min-h-[48px] inline-flex items-center rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
            >
              Kembali
            </Link>
          </div>

          {mode === "edit" && courseId ? (
            <button
              type="button"
              onClick={() => deleteDialogRef.current?.showModal()}
              className="min-h-[48px] rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-800 hover:bg-red-100"
            >
              Hapus Kursus
            </button>
          ) : null}
        </div>
      </form>

      {mode === "edit" && courseId ? (
        <dialog
          ref={deleteDialogRef}
          aria-labelledby="tutor-delete-course-title"
          className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
        >
          <h1
            id="tutor-delete-course-title"
            className="text-lg font-bold text-ink"
          >
            Hapus Kursus Ini?
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Seluruh materi, tugas, dan data pendaftaran pada kursus{" "}
            <strong>{initialName}</strong> akan dihapus permanen.
          </p>
          {deleteError ? (
            <p role="alert" className="mt-3 text-xs text-red-700">
              {deleteError}
            </p>
          ) : null}
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => deleteDialogRef.current?.close()}
              className="min-h-[44px] rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="min-h-[44px] rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus"}
            </button>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
