"use client";

import { useActionState } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import { updateTutorProfilAction } from "@/features/tutor/actions";
import type { TutorRow } from "@/types/database";
import type { ActionResult } from "@/utils/form-state";

interface TutorProfilFormProps {
  profile: TutorRow;
}

const initialState: ActionResult = {};

export function TutorProfilForm({ profile }: TutorProfilFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateTutorProfilAction,
    initialState,
  );

  const namaError = state.fieldErrors?.nm_tutor;
  const kehlianError = state.fieldErrors?.kehlian;

  return (
    <section
      aria-labelledby="tutor-profile-form-heading"
      className="rounded-3xl border border-border bg-canvas p-6 sm:p-8"
    >
      <div className="border-b border-border pb-4">
        <h2
          id="tutor-profile-form-heading"
          className="text-lg font-bold text-ink"
        >
          Informasi Pengajar
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Perbarui nama pengajar dan bidang keahlian yang tampil pada katalog
          kursus.
        </p>
      </div>

      <form action={formAction} method="POST" className="mt-5 space-y-4">
        <ActionNotice error={state.error} success={state.success} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tutor-nm"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Nama Lengkap
            </label>
            <input
              id="tutor-nm"
              name="nm_tutor"
              type="text"
              defaultValue={profile.nm_tutor}
              required
              autoComplete="name"
              aria-invalid={namaError ? "true" : "false"}
              aria-describedby={namaError ? "tutor-nm-err" : undefined}
              className="min-h-[48px] w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm transition-colors focus:border-accent focus:ring-4 focus:ring-indigo-100"
            />
            {namaError ? (
              <p id="tutor-nm-err" className="mt-1.5 text-xs text-red-700">
                {namaError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="tutor-kehlian"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Bidang Keahlian
            </label>
            <input
              id="tutor-kehlian"
              name="kehlian"
              type="text"
              defaultValue={profile.kehlian}
              required
              aria-invalid={kehlianError ? "true" : "false"}
              aria-describedby={kehlianError ? "tutor-kehlian-err" : undefined}
              className="min-h-[48px] w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-base text-ink shadow-sm transition-colors focus:border-accent focus:ring-4 focus:ring-indigo-100"
            />
            {kehlianError ? (
              <p id="tutor-kehlian-err" className="mt-1.5 text-xs text-red-700">
                {kehlianError}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="tutor-email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Alamat Email Terdaftar
          </label>
          <input
            id="tutor-email"
            type="email"
            value={profile.email}
            readOnly
            className="min-h-[48px] w-full rounded-xl border border-border bg-subtle px-3.5 py-2.5 text-base text-ink-muted"
          />
          <p className="mt-1 text-xs text-ink-muted">
            Email digunakan untuk masuk dan tidak dapat diubah dari halaman ini.
          </p>
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <button
            type="submit"
            disabled={isPending}
            className="min-h-[48px] rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </section>
  );
}
