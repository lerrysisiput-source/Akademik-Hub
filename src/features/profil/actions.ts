"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentAuthProfile } from "@/services/auth.service";
import {
  removeAvatarFile,
  uploadAvatarFile,
} from "@/services/storage.service";
import type { ActionResult } from "@/utils/form-state";
import { toUserError } from "@/utils/errors";

export async function uploadAvatarAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await getCurrentAuthProfile();
  if (!session || (session.role !== "tutor" && session.role !== "anggota")) {
    return {
      error: "Hanya Tutor dan Anggota yang dapat mengubah foto profil.",
    };
  }

  if (session.role === "anggota" && session.profile.status === "nonaktif") {
    return {
      error: "Akun Anda berstatus nonaktif. Hubungi Admin untuk mengubah profil.",
    };
  }

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size <= 0) {
    return { error: "Pilih berkas foto terlebih dahulu." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const previousPath =
    typeof user?.user_metadata?.avatar_path === "string"
      ? user.user_metadata.avatar_path
      : null;

  const uploadRes = await uploadAvatarFile(supabase, session.authUserId, file);
  if (uploadRes.error || !uploadRes.path || !uploadRes.publicUrl) {
    return { error: uploadRes.error ?? "Gagal mengunggah foto profil." };
  }

  const { error: updateErr } = await supabase.auth.updateUser({
    data: {
      avatar_url: uploadRes.publicUrl,
      avatar_path: uploadRes.path,
    },
  });

  if (updateErr) {
    await removeAvatarFile(supabase, uploadRes.path);
    return { error: toUserError("Gagal menyimpan foto profil", updateErr) };
  }

  if (previousPath) {
    await removeAvatarFile(supabase, previousPath);
  }

  revalidatePath("/tutor", "layout");
  revalidatePath("/tutor/profil");
  revalidatePath("/anggota", "layout");
  revalidatePath("/anggota/profil");
  return { success: "Foto profil berhasil diperbarui." };
}

export async function removeAvatarAction(): Promise<ActionResult> {
  const session = await getCurrentAuthProfile();
  if (!session || (session.role !== "tutor" && session.role !== "anggota")) {
    return {
      error: "Hanya Tutor dan Anggota yang dapat menghapus foto profil.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const previousPath =
    typeof user?.user_metadata?.avatar_path === "string"
      ? user.user_metadata.avatar_path
      : null;

  const { error: updateErr } = await supabase.auth.updateUser({
    data: {
      avatar_url: null,
      avatar_path: null,
    },
  });

  if (updateErr) {
    return { error: toUserError("Gagal menghapus foto profil", updateErr) };
  }

  if (previousPath) {
    await removeAvatarFile(supabase, previousPath);
  }

  revalidatePath("/tutor", "layout");
  revalidatePath("/tutor/profil");
  revalidatePath("/anggota", "layout");
  revalidatePath("/anggota/profil");
  return { success: "Foto profil dihapus. Tampilan kembali ke inisial nama." };
}
