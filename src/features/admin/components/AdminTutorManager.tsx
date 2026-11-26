"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import {
  createTutorByAdminAction,
  deleteTutorByAdminAction,
  updateTutorByAdminAction,
} from "@/features/admin/actions";
import type { TutorRow } from "@/types/database";
import type { ActionResult } from "@/utils/form-state";

type TutorWithCount = TutorRow & { totalKursus: number };

interface AdminTutorManagerProps {
  tutors: TutorWithCount[];
}

const initialState: ActionResult = {};

export function AdminTutorManager({ tutors }: AdminTutorManagerProps) {
  const createDialogRef = useRef<HTMLDialogElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);
  const [editingTutor, setEditingTutor] = useState<TutorWithCount | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const [createState, createAction, isCreating] = useActionState(
    createTutorByAdminAction,
    initialState,
  );
  const [editState, editAction, isEditing] = useActionState(
    updateTutorByAdminAction,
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

  const handleDelete = (tutor: TutorWithCount) => {
    setDeleteError(null);
    if (
      !window.confirm(
        `Hapus akun Tutor "${tutor.nm_tutor}" beserta seluruh kursusnya?`,
      )
    ) {
      return;
    }
    startDelete(async () => {
      const res = await deleteTutorByAdminAction(tutor.id_tutor);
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
          + Tambah Tutor
        </button>
      </div>

      {tutors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-subtle p-8 text-center text-sm text-ink-muted">
          Belum ada data Tutor yang cocok.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-tutor-caption"
          className="ah-table-region rounded-2xl border border-border bg-canvas"
        >
          <table className="ah-table ah-table--responsive text-sm">
            <caption id="admin-tutor-caption" className="sr-only">
              Daftar Tutor AkademiHub
            </caption>
            <thead>
              <tr className="border-b border-border bg-subtle text-left text-xs font-semibold uppercase tracking-wide text-ink-muted">
                <th scope="col" className="px-4 py-3">
                  Nama Tutor
                </th>
                <th scope="col" className="px-4 py-3">
                  Keahlian
                </th>
                <th scope="col" className="px-4 py-3">
                  Email
                </th>
                <th scope="col" className="px-4 py-3">
                  Kursus
                </th>
                <th scope="col" className="px-4 py-3">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tutors.map((t) => (
                <tr key={t.id_tutor} className="hover:bg-subtle/70">
                  <th
                    scope="row"
                    className="px-4 py-3.5 text-left font-semibold text-ink"
                  >
                    {t.nm_tutor}
                  </th>
                  <td data-label="Keahlian" className="px-4 py-3.5 text-ink-muted">
                    {t.kehlian}
                  </td>
                  <td data-label="Email" className="px-4 py-3.5 text-ink-muted">
                    {t.email}
                  </td>
                  <td
                    data-label="Kursus"
                    className="px-4 py-3.5 font-medium text-ink tabular-nums"
                  >
                    {t.totalKursus} Kursus
                  </td>
                  <td data-label="Aksi" className="px-4 py-3.5">
                    <div className="flex flex-wrap justify-end gap-2 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTutor(t);
                          editDialogRef.current?.showModal();
                        }}
                        className="min-h-[36px] rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:bg-subtle"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(t)}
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

      {/* Dialog Tambah Tutor */}
      <dialog
        ref={createDialogRef}
        aria-labelledby="create-tutor-title"
        className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
      >
        <h1 id="create-tutor-title" className="text-lg font-bold text-ink">
          Tambah Akun Tutor
        </h1>
        <form action={createAction} method="POST" className="mt-4 space-y-3.5">
          <ActionNotice error={createState.error} />
          <div>
            <label
              htmlFor="new-tutor-name"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Nama Tutor (`nm_tutor`)
            </label>
            <input
              id="new-tutor-name"
              name="nm_tutor"
              type="text"
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="new-tutor-kehlian"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Bidang Keahlian (`kehlian`)
            </label>
            <input
              id="new-tutor-kehlian"
              name="kehlian"
              type="text"
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="new-tutor-email"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Email
            </label>
            <input
              id="new-tutor-email"
              name="email"
              type="email"
              required
              className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
            />
          </div>
          <div>
            <label
              htmlFor="new-tutor-pass"
              className="mb-1 block text-sm font-medium text-ink"
            >
              Kata Sandi Awal
            </label>
            <input
              id="new-tutor-pass"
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
              {isCreating ? "Menyimpan..." : "Simpan Tutor"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Dialog Edit Tutor */}
      <dialog
        ref={editDialogRef}
        aria-labelledby="edit-tutor-title"
        className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
      >
        <h1 id="edit-tutor-title" className="text-lg font-bold text-ink">
          Edit Data Tutor
        </h1>
        {editingTutor ? (
          <form
            key={editingTutor.id_tutor}
            action={editAction}
            method="POST"
            className="mt-4 space-y-3.5"
          >
            <ActionNotice error={editState.error} />
            <input type="hidden" name="id_tutor" value={editingTutor.id_tutor} />
            <div>
              <label
                htmlFor="edit-tutor-name"
                className="mb-1 block text-sm font-medium text-ink"
              >
                Nama Tutor
              </label>
              <input
                id="edit-tutor-name"
                name="nm_tutor"
                type="text"
                defaultValue={editingTutor.nm_tutor}
                required
                className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
              />
            </div>
            <div>
              <label
                htmlFor="edit-tutor-kehlian"
                className="mb-1 block text-sm font-medium text-ink"
              >
                Bidang Keahlian
              </label>
              <input
                id="edit-tutor-kehlian"
                name="kehlian"
                type="text"
                defaultValue={editingTutor.kehlian}
                required
                className="min-h-[44px] w-full rounded-xl border border-border px-3 text-base text-ink"
              />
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
