"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import {
  deleteTugasAction,
  updateTugasDeadlineAction,
} from "@/features/tutor/actions";
import type { ActionResult } from "@/utils/form-state";

interface TugasRowActionsProps {
  idTgs: string;
  jdlTgs: string;
  deadlineIso: string;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const initialState: ActionResult = {};

export function TugasRowActions({
  idTgs,
  jdlTgs,
  deadlineIso,
}: TugasRowActionsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(
    updateTugasDeadlineAction,
    initialState,
  );
  const [isDeleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (state.success) {
      dialogRef.current?.close();
    }
  }, [state.success]);

  const handleDelete = () => {
    if (!window.confirm(`Hapus tugas "${jdlTgs}" beserta pengumpulannya?`)) {
      return;
    }
    setDeleteError(null);
    startDelete(async () => {
      const res = await deleteTugasAction(idTgs);
      if (res.error) setDeleteError(res.error);
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 sm:justify-start">
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="min-h-[36px] rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:bg-subtle"
      >
        Edit Deadline
      </button>
      <button
        type="button"
        disabled={isDeleting}
        onClick={handleDelete}
        className="min-h-[36px] rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-800 hover:bg-red-100 disabled:opacity-60"
      >
        {isDeleting ? "..." : "Hapus"}
      </button>
      {deleteError ? (
        <span role="alert" className="text-[11px] text-red-700">
          {deleteError}
        </span>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby={`edit-tugas-title-${idTgs}`}
        className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
      >
        <h1
          id={`edit-tugas-title-${idTgs}`}
          className="text-lg font-bold text-ink"
        >
          Perbarui Tugas &amp; Tenggat
        </h1>
        <form action={formAction} method="POST" className="mt-4 space-y-3.5">
          <ActionNotice error={state.error} />
          <input type="hidden" name="id_tgs" value={idTgs} />
          <div>
            <label
              htmlFor={`jdl-${idTgs}`}
              className="mb-1 block text-sm font-medium text-ink"
            >
              Judul Tugas
            </label>
            <input
              id={`jdl-${idTgs}`}
              name="jdl_tgs"
              type="text"
              defaultValue={jdlTgs}
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div>
            <label
              htmlFor={`dl-${idTgs}`}
              className="mb-1 block text-sm font-medium text-ink"
            >
              Tenggat Waktu
            </label>
            <input
              id={`dl-${idTgs}`}
              name="deadline"
              type="datetime-local"
              defaultValue={toDatetimeLocalValue(deadlineIso)}
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-[44px] rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="min-h-[44px] rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
