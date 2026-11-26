"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteKursusByAdminAction } from "@/features/admin/actions";

interface AdminKursusDeleteButtonProps {
  idKrsus: string;
  courseName: string;
}

export function AdminKursusDeleteButton({
  idKrsus,
  courseName,
}: AdminKursusDeleteButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleConfirmDelete = () => {
    setError(null);
    startTransition(async () => {
      const res = await deleteKursusByAdminAction(idKrsus);
      if (res.error) {
        setError(res.error);
        return;
      }
      dialogRef.current?.close();
      router.push("/admin/kursus");
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="min-h-[44px] rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-800 transition-colors hover:bg-red-100"
      >
        Hapus Kursus
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-delete-course-title"
        className="m-auto w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-xl"
      >
        <h1
          id="confirm-delete-course-title"
          className="text-lg font-bold text-ink"
        >
          Hapus Kursus Ini?
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Kursus <strong>{courseName}</strong> beserta seluruh materi, tugas,
          dan pendaftaran terkait akan dihapus permanen.
        </p>

        {error ? (
          <p role="alert" className="mt-3 text-xs text-red-700">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className="min-h-[44px] rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink hover:bg-subtle"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleConfirmDelete}
            className="min-h-[44px] rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {isPending ? "Menghapus..." : "Ya, Hapus Permanen"}
          </button>
        </div>
      </dialog>
    </>
  );
}
