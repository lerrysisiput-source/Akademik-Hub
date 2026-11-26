"use client";

import { useState, useTransition } from "react";
import { verifyKursusAction } from "@/features/admin/actions";

interface VerifikasiKursusButtonProps {
  idKrsus: string;
  isVerified: boolean;
}

export function VerifikasiKursusButton({
  idKrsus,
  isVerified,
}: VerifikasiKursusButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleToggle = () => {
    setError(null);
    startTransition(async () => {
      const res = await verifyKursusAction(idKrsus, !isVerified);
      if (res.error) {
        setError(res.error);
      }
    });
  };

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className={
          isVerified
            ? "min-h-[44px] rounded-xl border border-border bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-60"
            : "min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        }
      >
        {isPending
          ? "Memproses..."
          : isVerified
            ? "Cabut Verifikasi"
            : "Verifikasi Kursus"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
