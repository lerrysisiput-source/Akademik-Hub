"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAuthRole } from "@/services/auth.service";
import {
  JAWABAN_BUCKET,
  removeStorageFileIfInternal,
  uploadJawabanFile,
} from "@/services/storage.service";
import { mapZodIssues, type ActionResult } from "@/utils/form-state";
import { anggotaProfilSchema, uuidSchema } from "@/validations/platform";
import { toUserError } from "@/utils/errors";

export async function enrollKursusAction(
  idKrsus: string,
): Promise<ActionResult> {
  const session = await requireAuthRole("anggota");

  if (session.profile.status === "nonaktif") {
    return {
      error:
        "Akun Anda berstatus nonaktif. Hubungi Admin untuk mengaktifkan kembali pendaftaran kursus.",
    };
  }

  const parsedId = uuidSchema.safeParse(idKrsus);
  if (!parsedId.success) {
    return { error: "ID kursus tidak valid." };
  }

  const supabase = await createSupabaseServerClient();

  const { data: verifiedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", parsedId.data)
    .not("id_admin", "is", null)
    .maybeSingle();

  if (!verifiedCourse) {
    return { error: "Kursus belum diverifikasi atau tidak tersedia." };
  }

  const { error } = await supabase.from("mendaftar").insert({
    id_agta: session.profile.id_agta,
    id_krsus: parsedId.data,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Anda sudah terdaftar pada kursus ini." };
    }
    return { error: toUserError("Gagal mendaftar kursus", error) };
  }

  revalidatePath("/anggota");
  revalidatePath("/anggota/katalog");
  revalidatePath(`/anggota/katalog/${parsedId.data}`);
  revalidatePath("/anggota/kursus");
  revalidatePath("/anggota/materi");
  revalidatePath("/anggota/tugas");
  return { success: "Pendaftaran kursus berhasil." };
}

export async function submitTugasAction(
  idTgs: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("anggota");

  if (session.profile.status === "nonaktif") {
    return { error: "Akun berstatus nonaktif tidak dapat mengirim tugas." };
  }

  const parsedId = uuidSchema.safeParse(idTgs);
  if (!parsedId.success) {
    return { error: "ID tugas tidak valid." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size <= 0) {
    return {
      error: "Pilih berkas jawaban terlebih dahulu.",
      fieldErrors: { file: "Berkas jawaban wajib diunggah." },
    };
  }

  const supabase = await createSupabaseServerClient();

  const { data: tugas } = await supabase
    .from("tugas")
    .select("id_tgs, id_krsus, deadline")
    .eq("id_tgs", parsedId.data)
    .maybeSingle();

  if (!tugas) {
    return {
      error: "Tugas tidak ditemukan atau Anda belum terdaftar di kursus ini.",
    };
  }

  if (new Date(tugas.deadline).getTime() < Date.now()) {
    return {
      error: "Batas waktu pengumpulan tugas telah berakhir.",
    };
  }

  const { data: existing } = await supabase
    .from("mengumpulkan_tugas")
    .select("fl_jwbn, nilai")
    .eq("id_agta", session.profile.id_agta)
    .eq("id_tgs", parsedId.data)
    .maybeSingle();

  if (existing && existing.nilai !== null) {
    return {
      error: "Jawaban yang sudah dinilai Tutor tidak dapat diganti.",
    };
  }

  const uploadRes = await uploadJawabanFile(
    supabase,
    parsedId.data,
    session.profile.id_agta,
    file,
  );
  if (uploadRes.error || !uploadRes.path) {
    return { error: uploadRes.error ?? "Gagal mengunggah berkas jawaban." };
  }

  if (existing) {
    const { error: updateErr } = await supabase
      .from("mengumpulkan_tugas")
      .update({ fl_jwbn: uploadRes.path })
      .eq("id_agta", session.profile.id_agta)
      .eq("id_tgs", parsedId.data);

    if (updateErr) {
      await removeStorageFileIfInternal(
        supabase,
        JAWABAN_BUCKET,
        uploadRes.path,
      );
      return { error: toUserError("Gagal memperbarui jawaban", updateErr) };
    }

    await removeStorageFileIfInternal(
      supabase,
      JAWABAN_BUCKET,
      existing.fl_jwbn,
    );
  } else {
    const { error: insertErr } = await supabase
      .from("mengumpulkan_tugas")
      .insert({
        id_agta: session.profile.id_agta,
        id_tgs: parsedId.data,
        fl_jwbn: uploadRes.path,
      });

    if (insertErr) {
      await removeStorageFileIfInternal(
        supabase,
        JAWABAN_BUCKET,
        uploadRes.path,
      );
      return { error: toUserError("Gagal mengirim jawaban", insertErr) };
    }
  }

  revalidatePath("/anggota");
  revalidatePath("/anggota/tugas");
  revalidatePath(`/anggota/tugas/${parsedId.data}`);
  revalidatePath("/anggota/nilai");
  revalidatePath("/tutor/penilaian");
  return { success: "Berkas jawaban berhasil dikirim." };
}

export async function updateAnggotaProfilAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("anggota");

  if (session.profile.status === "nonaktif") {
    return {
      error: "Akun Anda berstatus nonaktif. Hubungi Admin untuk mengubah data.",
    };
  }

  const parsed = anggotaProfilSchema.safeParse({
    nm_agta: String(formData.get("nm_agta") ?? ""),
    status: String(formData.get("status") ?? "aktif"),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data profil Anda.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("anggota")
    .update({
      nm_agta: parsed.data.nm_agta,
      status: parsed.data.status,
    })
    .eq("id_agta", session.profile.id_agta);

  if (error) {
    return { error: toUserError("Gagal memperbarui profil", error) };
  }

  revalidatePath("/anggota", "layout");
  revalidatePath("/anggota/profil");
  return { success: "Profil berhasil diperbarui." };
}
