"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { registerAction, type AuthActionState } from "@/features/auth/actions";

const initialState: AuthActionState = {};

export function RegisterForm() {
  const [role, setRole] = useState<"anggota" | "tutor">("anggota");
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState,
  );
  const alertRef = useRef<HTMLDivElement>(null);

  const namaError = state.fieldErrors?.nama;
  const emailError = state.fieldErrors?.email;
  const kehlianError = state.fieldErrors?.kehlian;
  const passwordError = state.fieldErrors?.password;
  const confirmError = state.fieldErrors?.confirmPassword;

  useEffect(() => {
    if (state.error || state.success) {
      alertRef.current?.focus();
    }
  }, [state.error, state.success]);

  return (
    <div className="w-full max-w-lg rounded-2xl border border-border bg-canvas p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          AkademiHub
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Buat Akun Baru
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Daftar sebagai Anggota (Mahasiswa) untuk mengikuti kursus, atau Tutor
          untuk mengajar dan mengelola materi.
        </p>
      </div>

      {state.error ? (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <p className="font-medium">{state.success}</p>
          <Link
            href="/login"
            className="mt-2 inline-block font-semibold text-emerald-800 underline"
          >
            Kembali ke halaman masuk
          </Link>
        </div>
      ) : null}

      <form action={formAction} method="POST" className="space-y-4">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ink">
            Peran di Platform
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label
              htmlFor="role-anggota"
              className={`flex min-h-[48px] items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                role === "anggota"
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-canvas hover:bg-subtle"
              }`}
            >
              <input
                id="role-anggota"
                type="radio"
                name="role"
                value="anggota"
                checked={role === "anggota"}
                onChange={() => setRole("anggota")}
                className="mt-1 h-4 w-4 accent-accent"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">
                  Anggota (Mahasiswa)
                </span>
                <span className="block text-xs text-ink-muted">
                  Ikuti kursus, unduh materi, dan kumpulkan tugas.
                </span>
              </span>
            </label>

            <label
              htmlFor="role-tutor"
              className={`flex min-h-[48px] items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                role === "tutor"
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-canvas hover:bg-subtle"
              }`}
            >
              <input
                id="role-tutor"
                type="radio"
                name="role"
                value="tutor"
                checked={role === "tutor"}
                onChange={() => setRole("tutor")}
                className="mt-1 h-4 w-4 accent-accent"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">
                  Tutor (Pengajar)
                </span>
                <span className="block text-xs text-ink-muted">
                  Susun kursus, unggah materi, dan nilai tugas.
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="reg-nama"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Nama Lengkap
          </label>
          <input
            id="reg-nama"
            name="nama"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            aria-invalid={namaError ? "true" : "false"}
            aria-describedby={namaError ? "reg-nama-error" : undefined}
            placeholder="Contoh: Budi Santoso"
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
          />
          {namaError ? (
            <p id="reg-nama-error" className="mt-1.5 text-xs text-red-700">
              {namaError}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Alamat Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            aria-invalid={emailError ? "true" : "false"}
            aria-describedby={emailError ? "reg-email-error" : undefined}
            placeholder="nama@domain.com"
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
          />
          {emailError ? (
            <p id="reg-email-error" className="mt-1.5 text-xs text-red-700">
              {emailError}
            </p>
          ) : null}
        </div>

        {role === "tutor" ? (
          <div>
            <label
              htmlFor="reg-kehlian"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Bidang Keahlian
            </label>
            <input
              id="reg-kehlian"
              name="kehlian"
              type="text"
              required
              enterKeyHint="next"
              aria-invalid={kehlianError ? "true" : "false"}
              aria-describedby={kehlianError ? "reg-kehlian-error" : undefined}
              placeholder="Contoh: Basis Data & Arsitektur Web"
              className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
            />
            {kehlianError ? (
              <p
                id="reg-kehlian-error"
                className="mt-1.5 text-xs text-red-700"
              >
                {kehlianError}
              </p>
            ) : null}
          </div>
        ) : (
          <div>
            <label
              htmlFor="reg-status"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Status Peserta
            </label>
            <select
              id="reg-status"
              name="status"
              defaultValue="aktif"
              className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink focus:border-accent"
            >
              <option value="aktif">Aktif (Reguler)</option>
              <option value="mahasiswa">Mahasiswa</option>
              <option value="pelajar">Pelajar</option>
              <option value="umum">Umum</option>
            </select>
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="reg-password"
              className="block text-sm font-medium text-ink"
            >
              Kata Sandi (minimal 8 karakter)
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
            id="reg-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            enterKeyHint="next"
            aria-invalid={passwordError ? "true" : "false"}
            aria-describedby={passwordError ? "reg-password-error" : undefined}
            placeholder="Minimal 8 karakter"
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
          />
          {passwordError ? (
            <p id="reg-password-error" className="mt-1.5 text-xs text-red-700">
              {passwordError}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="reg-confirm-password"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Konfirmasi Kata Sandi
          </label>
          <input
            id="reg-confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            enterKeyHint="done"
            aria-invalid={confirmError ? "true" : "false"}
            aria-describedby={confirmError ? "reg-confirm-error" : undefined}
            placeholder="Ulangi kata sandi"
            className="min-h-[48px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 focus:border-accent"
          />
          {confirmError ? (
            <p id="reg-confirm-error" className="mt-1.5 text-xs text-red-700">
              {confirmError}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 min-h-[48px] w-full rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-transform hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
        >
          {isPending ? "Mendaftarkan Akun..." : "Buat Akun AkademiHub"}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-muted">
        Sudah memiliki akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-accent hover:underline"
        >
          Masuk di sini
        </Link>
      </div>
    </div>
  );
}
