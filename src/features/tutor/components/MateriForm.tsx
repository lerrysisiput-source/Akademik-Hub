"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import { createMateriAction } from "@/features/tutor/actions";
import type { KursusRow, MateriTipe } from "@/types/database";
import type { ActionResult } from "@/utils/form-state";

interface MateriFormProps {
  courses: KursusRow[];
}

const initialState: ActionResult = {};

export function MateriForm({ courses }: MateriFormProps) {
  const [tpMtr, setTpMtr] = useState<MateriTipe>("pdf");
  const [state, formAction, isPending] = useActionState(
    createMateriAction,
    initialState,
  );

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
          htmlFor="materi-kursus"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Pilih Kursus
        </label>
        <select
          id="materi-kursus"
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
          htmlFor="jdl_mtr"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Judul Materi (`jdl_mtr`)
        </label>
        <input
          id="jdl_mtr"
          name="jdl_mtr"
          type="text"
          required
          aria-invalid={state.fieldErrors?.jdl_mtr ? "true" : "false"}
          placeholder="Contoh: Modul 1 Pengenalan Normalisasi"
          className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink"
        />
        {state.fieldErrors?.jdl_mtr ? (
          <p className="mt-1.5 text-xs text-red-700">
            {state.fieldErrors.jdl_mtr}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="tp_mtr"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Tipe Materi (`tp_mtr`)
        </label>
        <select
          id="tp_mtr"
          name="tp_mtr"
          value={tpMtr}
          onChange={(e) => setTpMtr(e.target.value as MateriTipe)}
          className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink"
        >
          <option value="pdf">PDF</option>
          <option value="dokumen">Dokumen (DOC / DOCX / TXT)</option>
          <option value="presentasi">Presentasi (PPT / PPTX)</option>
          <option value="video">Video (MP4 / WebM)</option>
          <option value="tautan">Tautan Eksternal (URL)</option>
        </select>
      </div>

      {tpMtr === "tautan" ? (
        <div>
          <label
            htmlFor="tautanUrl"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            URL Tautan Materi
          </label>
          <input
            id="tautanUrl"
            name="tautanUrl"
            type="url"
            required
            placeholder="https://..."
            aria-invalid={state.fieldErrors?.tautanUrl ? "true" : "false"}
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink"
          />
          {state.fieldErrors?.tautanUrl ? (
            <p className="mt-1.5 text-xs text-red-700">
              {state.fieldErrors.tautanUrl}
            </p>
          ) : null}
        </div>
      ) : (
        <div>
          <label
            htmlFor="fl_mtr"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Unggah Berkas Materi (maks. 20 MB)
          </label>
          <input
            id="fl_mtr"
            name="file"
            type="file"
            required
            className="block w-full rounded-xl border border-border bg-subtle p-2.5 text-sm text-ink"
          />
          {state.fieldErrors?.file ? (
            <p className="mt-1.5 text-xs text-red-700">
              {state.fieldErrors.file}
            </p>
          ) : null}
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-[48px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {isPending ? "Mengunggah Materi..." : "Simpan & Unggah Materi"}
        </button>
        <Link
          href="/tutor/materi"
          className="min-h-[48px] inline-flex items-center rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
