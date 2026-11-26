"use client";

import { useActionState } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import { updateAnggotaProfilAction } from "@/features/anggota/actions";
import type { AnggotaRow } from "@/types/database";
import type { ActionResult } from "@/utils/form-state";

interface AnggotaProfilFormProps {
  profile: AnggotaRow;
}

const initialState: ActionResult = {};

export function AnggotaProfilForm({ profile }: AnggotaProfilFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateAnggotaProfilAction,
    initialState,
  );
  const isNonaktif = profile.status === "nonaktif";
  const namaError = state.fieldErrors?.nm_agta;

  return (
    <section
      aria-labelledby="anggota-profile-form-heading"
      className="rounded-2xl border border-border bg-canvas p-6"
    >
      <div className="border-b border-border pb-4">
        <h2
          id="anggota-profile-form-heading"
          className="text-base font-semibold text-ink"
        >
          Informasi Peserta
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Perbarui nama lengkap dan status kepesertaan Anda pada AkademiHub.
        </p>
      </div>

      <form action={formAction} method="POST" className="mt-5 space-y-4">
        <ActionNotice error={state.error} success={state.success} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profil-nm-agta"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Nama Lengkap
            </label>
            <input
              id="profil-nm-agta"
              name="nm_agta"
              type="text"
              defaultValue={profile.nm_agta}
              disabled={isNonaktif}
              required
              autoComplete="name"
              aria-invalid={namaError ? "true" : "false"}
              aria-describedby={namaError ? "profil-nm-agta-err" : undefined}
              className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink focus:border-accent disabled:bg-subtle"
            />
            {namaError ? (
              <p id="profil-nm-agta-err" className="mt-1.5 text-xs text-red-700">
                {namaError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="profil-status"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Status Kepesertaan
            </label>
            <select
              id="profil-status"
              name="status"
              defaultValue={isNonaktif ? "aktif" : profile.status}
              disabled={isNonaktif}
              className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink focus:border-accent disabled:bg-subtle"
            >
              <option value="aktif">Aktif</option>
              <option value="mahasiswa">Mahasiswa</option>
              <option value="pelajar">Pelajar</option>
              <option value="umum">Umum</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="profil-email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Alamat Email Terdaftar
          </label>
          <input
            id="profil-email"
            type="email"
            value={profile.email}
            readOnly
            className="min-h-[48px] w-full rounded-xl border border-border bg-subtle px-3.5 py-2.5 text-base text-ink-muted"
          />
          <p className="mt-1 text-xs text-ink-muted">
            Email digunakan untuk masuk dan tidak dapat diubah dari halaman ini.
          </p>
        </div>

        {isNonaktif ? (
          <p role="alert" className="text-xs text-red-700">
            Status akun Anda dinonaktifkan oleh Admin. Hubungi pengelola untuk
            mengaktifkan kembali.
          </p>
        ) : (
          <div className="flex justify-end border-t border-border pt-4">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-[48px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
