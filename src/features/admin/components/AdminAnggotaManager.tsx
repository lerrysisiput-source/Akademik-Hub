"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  createAnggotaByAdminAction,
  deleteAnggotaByAdminAction,
  updateAnggotaByAdminAction,
} from "@/features/admin/actions";
import type { AnggotaRow } from "@/types/database";
import type { ActionResult } from "@/utils/form-state";

type AnggotaWithCount = AnggotaRow & { totalKursusDiikuti: number };

interface AdminAnggotaManagerProps {
  anggotaList: AnggotaWithCount[];
}

const initialState: ActionResult = {};

export function AdminAnggotaManager({ anggotaList }: AdminAnggotaManagerProps) {
  const createDialogRef = useRef<HTMLDialogElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);
  const [editingAnggota, setEditingAnggota] =
    useState<AnggotaWithCount | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const [createState, createAction, isCreating] = useActionState(
    createAnggotaByAdminAction,
    initialState,
  );
  const [editState, editAction, isEditing] = useActionState(
    updateAnggotaByAdminAction,
    initialState,
  );

  useEffect(() => {
    if (createState.success) {
      createDialogRef.current?.close();
    }
  }, [createState.success]);

  useEffect(() => {
    if (editState.success) {
      editDialogRef.current?.close();
    }
  }, [editState.success]);

  const handleDelete = (anggota: AnggotaWithCount) => {
    setDeleteError(null);
    if (
      !window.confirm(
        `Hapus akun Anggota "${anggota.nm_agta}" beserta riwayat pendaftarannya?`,
      )
    ) {
      return;
    }
    startDelete(async () => {
      const res = await deleteAnggotaByAdminAction(anggota.id_agta);
      if (res.error) setDeleteError(res.error);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ActionNotice
          error={deleteError ?? undefined}
          success={createState.success ?? editState.success}
        />
        <button
          type="button"
          onClick={() => createDialogRef.current?.showModal()}
          className="ml-auto min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          + Tambah Anggota
        </button>
      </div>

      {anggotaList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-subtle p-8 text-center text-sm text-ink-muted">
          Belum ada data Anggota yang cocok.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-anggota-caption"
          className="ah-table-region rounded-2xl border border-border bg-canvas"
        >
          <table className="ah-table ah-table--responsive text-sm">
            <caption id="admin-anggota-caption" className="sr-only">
              Daftar Anggota AkademiHub
            </caption>
            <thead>
              <tr className="border-b border-border bg-subtle text-left text-xs font-semibold uppercase tracking-wide text-ink-muted">
                <th scope="col" className="px-4 py-3">
                  Nama Anggota
                </th>
                <th scope="col" className="px-4 py-3">
                  Email
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Kursus Diikuti
                </th>
                <th scope="col" className="px-4 py-3">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {anggotaList.map((a) => (
                <tr key={a.id_agta} className="hover:bg-subtle/70">
                  <th
                    scope="row"
                    className="px-4 py-3.5 text-left font-semibold text-ink"
                  >
                    {a.nm_agta}
                  </th>
                  <td data-label="Email" className="px-4 py-3.5 text-ink-muted">
                    {a.email}
                  </td>
                  <td data-label="Status" className="px-4 py-3.5">
                    <StatusBadge
                      label={a.status}
                      tone={a.status === "nonaktif" ? "danger" : "success"}
                    />
                  </td>
                  <td
                    data-label="Kursus Diikuti"
                    className="px-4 py-3.5 font-medium text-ink tabular-nums"
                  >
                    {a.totalKursusDiikuti} Kursus
                  </td>
                  <td data-label="Aksi" className="px-4 py-3.5">
                    <div className="flex flex-wrap justify-end gap-2 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnggota(a);
                          editDialogRef.current?.showModal();
                        }}
                        className="min-h-[36px] rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:bg-subtle"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(a)}
                        className="min-h-[36px] rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-800 hover:bg-red-100 disabled:opacity-60"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dialog Tambah Anggota */}
      <dialog
        ref={createDialogRef}
        aria-labelledby="create-anggota-title"
        className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
      >
        <h1 id="create-anggota-title" className="text-lg font-bold text-ink">
          Tambah Akun Anggota
        </h1>
        <form action={createAction} method="POST" className="mt-4 space-y-3.5">
          <ActionNotice error={createState.error} />
          <div>
            <label
              htmlFor="new-agta-name"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Nama Lengkap (`nm_agta`)
            </label>
            <input
              id="new-agta-name"
              name="nm_agta"
              type="text"
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="new-agta-status"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Status
            </label>
            <select
              id="new-agta-status"
              name="status"
              defaultValue="aktif"
              className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 text-base text-ink"
            >
              <option value="aktif">Aktif</option>
              <option value="mahasiswa">Mahasiswa</option>
              <option value="pelajar">Pelajar</option>
              <option value="umum">Umum</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="new-agta-email"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Email
            </label>
            <input
              id="new-agta-email"
              name="email"
              type="email"
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="new-agta-pass"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Kata Sandi Awal
            </label>
            <input
              id="new-agta-pass"
              name="password"
              type="password"
              minLength={8}
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => createDialogRef.current?.close()}
              className="min-h-[44px] rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="min-h-[44px] rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {isCreating ? "Menyimpan..." : "Simpan Anggota"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Dialog Edit Anggota */}
      <dialog
        ref={editDialogRef}
        aria-labelledby="edit-anggota-title"
        className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
      >
        <h1 id="edit-anggota-title" className="text-lg font-bold text-ink">
          Edit Data Anggota
        </h1>
        {editingAnggota ? (
          <form
            key={editingAnggota.id_agta}
            action={editAction}
            method="POST"
            className="mt-4 space-y-3.5"
          >
            <ActionNotice error={editState.error} />
            <input type="hidden" name="id_agta" value={editingAnggota.id_agta} />
            <div>
              <label
                htmlFor="edit-agta-name"
                className="mb-1 block text-sm font-medium text-ink"
              >
                Nama Anggota
              </label>
              <input
                id="edit-agta-name"
                name="nm_agta"
                type="text"
                defaultValue={editingAnggota.nm_agta}
                required
                className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
              />
            </div>
            <div>
              <label
                htmlFor="edit-agta-status"
                className="mb-1 block text-sm font-medium text-ink"
              >
                Status
              </label>
              <select
                id="edit-agta-status"
                name="status"
                defaultValue={editingAnggota.status}
                className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 text-base text-ink"
              >
                <option value="aktif">Aktif</option>
                <option value="mahasiswa">Mahasiswa</option>
                <option value="pelajar">Pelajar</option>
                <option value="umum">Umum</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => editDialogRef.current?.close()}
                className="min-h-[44px] rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isEditing}
                className="min-h-[44px] rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
              >
                {isEditing ? "Menyimpan..." : "Perbarui"}
              </button>
            </div>
          </form>
        ) : null}
      </dialog>
    </div>
  );
}
