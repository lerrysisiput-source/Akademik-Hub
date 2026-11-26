"use client";

import { useActionState } from "react";
import { gradeSubmissionAction } from "@/features/tutor/actions";
import type { ActionResult } from "@/utils/form-state";

interface PenilaianRowFormProps {
  idAgta: string;
  idTgs: string;
  currentNilai: number | null;
}

const initialState: ActionResult = {};

export function PenilaianRowForm({
  idAgta,
  idTgs,
  currentNilai,
}: PenilaianRowFormProps) {
  const [state, formAction, isPending] = useActionState(
    gradeSubmissionAction,
    initialState,
  );

  return (
    <div className="space-y-1">
      <form
        action={formAction}
        method="POST"
        className="flex items-center justify-end gap-2 sm:justify-start"
      >
        <input type="hidden" name="id_agta" value={idAgta} />
        <input type="hidden" name="id_tgs" value={idTgs} />
        <label htmlFor={`nilai-${idAgta}-${idTgs}`} className="sr-only">
          Nilai tugas (0 sampai 100)
        </label>
        <input
          id={`nilai-${idAgta}-${idTgs}`}
          name="nilai"
          type="number"
          min={0}
          max={100}
          step="0.5"
          defaultValue={currentNilai ?? ""}
          required
          placeholder="0-100"
          className="min-h-[38px] w-20 rounded-lg border border-border bg-canvas px-2.5 text-sm text-ink tabular-nums"
        />
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[38px] rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
        >
          {isPending ? "..." : "Simpan"}
        </button>
      </form>
      {state.error ? (
        <p role="alert" className="text-[11px] text-red-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-[11px] text-emerald-700">
          {state.success}
        </p>
      ) : null}
    </div>
  );
}
