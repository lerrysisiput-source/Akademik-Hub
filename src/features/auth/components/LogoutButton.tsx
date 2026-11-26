"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "@/features/auth/actions";

function LogoutSubmitButton({ className }: { className?: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={
        className ??
        "min-h-[44px] rounded-xl border border-border bg-canvas px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-60"
      }
    >
      {pending ? "Keluar..." : "Keluar"}
    </button>
  );
}

export function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logoutAction} method="POST">
      <LogoutSubmitButton className={className} />
    </form>
  );
}
