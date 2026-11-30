"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ActionNotice } from "@/components/ui/ActionNotice";
import {
  removeAvatarAction,
  uploadAvatarAction,
} from "@/features/profil/actions";
import type { ActionResult } from "@/utils/form-state";
import { getInitials } from "@/utils/format";

interface AvatarUploadPanelProps {
  userName: string;
  currentAvatarUrl: string | null;
  disabled?: boolean;
}

const initialState: ActionResult = {};

export function AvatarUploadPanel({
  userName,
  currentAvatarUrl,
  disabled = false,
}: AvatarUploadPanelProps) {
  const [state, formAction, isUploading] = useActionState(
    uploadAvatarAction,
    initialState,
  );
  const [removeState, setRemoveState] = useState<ActionResult>({});
  const [isRemoving, startRemove] = useTransition();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (state.success) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      setSelectedFileName("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [state.success, previewUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (!file) {
      setPreviewUrl(null);
      setSelectedFileName("");
      return;
    }
    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveState({});
  };

  const handleRemoveAvatar = () => {
    setRemoveState({});
    startRemove(async () => {
      const res = await removeAvatarAction();
      setRemoveState(res);
    });
  };

  const displayedSrc = previewUrl ?? currentAvatarUrl;

  return (
    <section
      aria-labelledby="avatar-section-heading"
      className="rounded-3xl border border-border bg-canvas p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2
            id="avatar-section-heading"
            className="text-base font-semibold text-ink"
          >
            Foto Profil
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Tampil pada sidebar dan identitas akun Anda.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        {displayedSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayedSrc}
            alt={`Pratinjau foto profil ${userName}`}
            width={88}
            height={88}
            className="h-24 w-24 shrink-0 rounded-3xl border-4 border-white object-cover shadow-md ring-1 ring-border"
          />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-linear-to-br from-indigo-500 to-violet-500 text-2xl font-bold text-white shadow-md">
            {getInitials(userName)}
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-medium text-ink">
            {previewUrl
              ? `Siap diunggah: ${selectedFileName}`
              : currentAvatarUrl
                ? "Foto profil aktif terpasang"
                : "Menggunakan avatar inisial"}
          </p>
          <p className="text-xs text-ink-muted">
            Format JPG, PNG, atau WebP dengan ukuran maksimal 2 MB.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <ActionNotice
          error={state.error ?? removeState.error}
          success={state.success ?? removeState.success}
        />

        <form
          action={formAction}
          method="POST"
          encType="multipart/form-data"
          className="space-y-3"
        >
          <div>
            <label
              htmlFor="avatar-file-input"
              className="mb-1.5 block text-xs font-medium text-ink"
            >
              Pilih Gambar Baru
            </label>
            <input
              ref={fileInputRef}
              id="avatar-file-input"
              name="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={disabled || isUploading}
              onChange={handleFileChange}
              className="block w-full rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/60 p-2.5 text-sm text-ink-muted file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-accent file:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={disabled || isUploading || !selectedFileName}
              className="min-h-[44px] rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {isUploading ? "Mengunggah..." : "Simpan Foto"}
            </button>

            {currentAvatarUrl ? (
              <button
                type="button"
                disabled={disabled || isRemoving || isUploading}
                onClick={handleRemoveAvatar}
                className="min-h-[44px] rounded-xl border border-border bg-canvas px-5 py-2 text-sm font-medium text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRemoving ? "Menghapus..." : "Hapus Foto"}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
}
