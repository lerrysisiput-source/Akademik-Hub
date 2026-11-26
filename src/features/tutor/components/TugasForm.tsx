"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import { createTugasAction } from "@/features/tutor/actions";
import type { KursusRow } from "@/types/database";
import type { ActionResult } from "@/utils/form-state";

interface TugasFormProps {
  courses: KursusRow[];
}

const initialState: ActionResult = {};

export function TugasForm({ courses }: TugasFormProps) {
  const [state, formAction, isPending] = useActionState(
    createTugasAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      method="POST"
      className="space-y-4 rounded-2xl border border-border bg-canvas p-6"
    >
      <ActionNotice error={state.error} success={state.success} />

      <div>
        <label
          htmlFor="tugas-kursus"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Kursus
        </label>
        <select
          id="tugas-kursus"
          name="id_krsus"
          required
          className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink"
        >
          {courses.map((c) => (
            <option key={c.id_krsus} value={c.id_krsus}>
              {c.nm_krsus}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="jdl_tgs"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Judul Tugas (`jdl_tgs`)
        </label>
        <input
          id="jdl_tgs"
          name="jdl_tgs"
          type="text"
          required
          aria-invalid={state.fieldErrors?.jdl_tgs ? "true" : "false"}
          placeholder="Contoh: Studi Kasus Perancangan ERD"
          className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink"
        />
        {state.fieldErrors?.jdl_tgs ? (
          <p className="mt-1.5 text-xs text-red-700">
            {state.fieldErrors.jdl_tgs}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="deadline"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Tenggat Waktu (`deadline`)
        </label>
        <input
          id="deadline"
          name="deadline"
          type="datetime-local"
          required
          aria-invalid={state.fieldErrors?.deadline ? "true" : "false"}
          className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink"
        />
        {state.fieldErrors?.deadline ? (
          <p className="mt-1.5 text-xs text-red-700">
            {state.fieldErrors.deadline}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[48px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {isPending ? "Menyimpan..." : "Simpan Tugas"}
        </button>
        <Link
          href="/tutor/tugas"
          className="min-h-[48px] inline-flex items-center rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
