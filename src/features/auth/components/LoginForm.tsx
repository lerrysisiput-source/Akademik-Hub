"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { loginAction, type AuthActionState } from "@/features/auth/actions";

interface LoginFormProps {
  redirectTo?: string;
  initialError?: string;
}

const initialState: AuthActionState = {};

export function LoginForm({ redirectTo, initialError }: LoginFormProps) {
  const [mode, setMode] = useState<"pengguna" | "admin">("pengguna");
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );
  const errorBannerRef = useRef<HTMLDivElement>(null);

  const activeError = state.error ?? initialError;
  const emailError = state.fieldErrors?.email;
  const usrnmError = state.fieldErrors?.usrnm;
  const passwordError = state.fieldErrors?.password;

  useEffect(() => {
    if (state.error) {
      errorBannerRef.current?.focus();
    }
  }, [state.error]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-canvas p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          AkademiHub
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Masuk ke Akun Anda
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Pilih jenis akun sesuai peran Anda pada platform pembelajaran.
        </p>
      </div>

      {/* Switch Mode Login sesuai struktur ERD: Email untuk Tutor/Anggota, usrnm untuk Admin */}
      <div
        role="group"
        aria-label="Jenis akun masuk"
        className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-subtle p-1"
      >
        <button
          type="button"
          onClick={() => setMode("pengguna")}
          aria-pressed={mode === "pengguna"}
          className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            mode === "pengguna"
              ? "border border-border bg-canvas text-ink"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Tutor / Anggota
        </button>
        <button
          type="button"
          onClick={() => setMode("admin")}
          aria-pressed={mode === "admin"}
          className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            mode === "admin"
              ? "border border-border bg-canvas text-ink"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Admin
        </button>
      </div>

      {activeError ? (
        <div
          ref={errorBannerRef}
          tabIndex={-1}
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {activeError}
        </div>
      ) : null}

      <form action={formAction} method="POST" className="space-y-4">
        <input type="hidden" name="mode" value={mode} />
        {redirectTo ? (
          <input type="hidden" name="redirectTo" value={redirectTo} />
        ) : null}

        {mode === "pengguna" ? (
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Alamat Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              aria-invalid={emailError ? "true" : "false"}
              aria-describedby={emailError ? "login-email-error" : undefined}
              placeholder="nama@domain.com"
              className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
            />
            {emailError ? (
              <p id="login-email-error" className="mt-1.5 text-xs text-red-700">
                {emailError}
              </p>
            ) : null}
          </div>
        ) : (
          <div>
            <label
              htmlFor="login-usrnm"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Username Admin
            </label>
            <input
              id="login-usrnm"
              name="usrnm"
              type="text"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              aria-invalid={usrnmError ? "true" : "false"}
              aria-describedby={usrnmError ? "login-usrnm-error" : undefined}
              placeholder="admin_akademik"
              className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
            />
            {usrnmError ? (
              <p id="login-usrnm-error" className="mt-1.5 text-xs text-red-700">
                {usrnmError}
              </p>
            ) : null}
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-ink"
            >
              Kata Sandi
            </label>
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={
                showPassword
                  ? "Sembunyikan kata sandi"
                  : "Tampilkan kata sandi"
              }
              onClick={() => setShowPassword((prev) => !prev)}
              className="min-h-[32px] rounded px-1.5 text-xs font-medium text-ink-muted hover:text-ink"
            >
              {showPassword ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            enterKeyHint="done"
            aria-invalid={passwordError ? "true" : "false"}
            aria-describedby={
              passwordError ? "login-password-error" : undefined
            }
            placeholder="Masukkan kata sandi"
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
          />
          {passwordError ? (
            <p
              id="login-password-error"
              className="mt-1.5 text-xs text-red-700"
            >
              {passwordError}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 min-h-[48px] w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-transform hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
        >
          {isPending ? "Memverifikasi Akun..." : "Masuk ke AkademiHub"}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-muted">
        Belum memiliki akun Tutor atau Anggota?{" "}
        <Link
          href="/register"
          className="font-semibold text-accent hover:underline"
        >
          Daftar sekarang
        </Link>
      </div>
    </div>
  );
}
