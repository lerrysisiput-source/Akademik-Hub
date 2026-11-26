"use client";

import { useState, useTransition } from "react";
import { enrollKursusAction } from "@/features/anggota/actions";

interface EnrollKursusButtonProps {
  idKrsus: string;
}

export function EnrollKursusButton({ idKrsus }: EnrollKursusButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleEnroll = () => {
    setError(null);
    startTransition(async () => {
      const res = await enrollKursusAction(idKrsus);
      if (res.error) setError(res.error);
    });
  };

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        type="button"
        disabled={isPending}
        onClick={handleEnroll}
        className="min-h-[44px] rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {isPending ? "Mendaftarkan..." : "Daftar Kursus Ini"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
