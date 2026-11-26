"use client";

import { useState, useTransition } from "react";
import { deleteMateriAction } from "@/features/tutor/actions";

interface DeleteMateriButtonProps {
  idMtr: string;
  judul: string;
}

export function DeleteMateriButton({ idMtr, judul }: DeleteMateriButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    if (!window.confirm(`Hapus materi "${judul}"?`)) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteMateriAction(idMtr);
      if (res.error) setError(res.error);
    });
  };

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="min-h-[36px] rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-800 hover:bg-red-100 disabled:opacity-60"
      >
        {isPending ? "Menghapus..." : "Hapus"}
      </button>
      {error ? (
        <span role="alert" className="text-[11px] text-red-700">
          {error}
        </span>
      ) : null}
    </div>
  );
}
