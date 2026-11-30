"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAuthRole } from "@/services/auth.service";
import {
  MATERI_BUCKET,
  removeStorageFileIfInternal,
  uploadMateriFile,
} from "@/services/storage.service";
import {
  collectCourseArtifacts,
  purgeStorageArtifacts,
} from "@/services/storage-cleanup.service";
import { mapZodIssues, type ActionResult } from "@/utils/form-state";
import {
  kursusSchema,
  materiMetaSchema,
  penilaianSchema,
  tugasSchema,
  tutorProfilSchema,
  uuidSchema,
} from "@/validations/platform";
import { toUserError } from "@/utils/errors";

// Input <input type="datetime-local"> tidak membawa zona waktu; diasumsikan waktu lokal aplikasi (WIB).
const APP_UTC_OFFSET = "+07:00";

function normalizeDeadlineToIso(rawDeadline: string): string {
  const hasOffset = /(?:Z|[+-]\d{2}:\d{2})$/i.test(rawDeadline);
  const candidate = hasOffset ? rawDeadline : `${rawDeadline}:00${APP_UTC_OFFSET}`;
  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date(rawDeadline).toISOString();
  }
  return parsed.toISOString();
}

export async function createKursusAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsed = kursusSchema.safeParse({
    nm_krsus: String(formData.get("nm_krsus") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali nama kursus.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("kursus").insert({
    id_tutor: session.profile.id_tutor,
    id_admin: null,
    nm_krsus: parsed.data.nm_krsus,
  });

  if (error) {
    return { error: toUserError("Gagal membuat kursus", error) };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/kursus");
  revalidatePath("/admin/verifikasi");
  redirect("/tutor/kursus");
}

export async function updateKursusAction(
  idKrsus: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsedId = uuidSchema.safeParse(idKrsus);
  if (!parsedId.success) {
    return { error: "ID kursus tidak valid." };
  }

  const parsed = kursusSchema.safeParse({
    nm_krsus: String(formData.get("nm_krsus") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali nama kursus.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("kursus")
    .update({ nm_krsus: parsed.data.nm_krsus })
    .eq("id_krsus", parsedId.data)
    .eq("id_tutor", session.profile.id_tutor);

  if (error) {
    return { error: toUserError("Gagal memperbarui kursus", error) };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/kursus");
  revalidatePath(`/tutor/kursus/${parsedId.data}/edit`);
  return { success: "Nama kursus berhasil diperbarui." };
}

export async function deleteKursusAction(
  idKrsus: string,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsedId = uuidSchema.safeParse(idKrsus);
  if (!parsedId.success) {
    return { error: "ID kursus tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", parsedId.data)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Kursus tidak ditemukan atau bukan milik Anda." };
  }

  // Kumpulkan referensi berkas SEBELUM hapus (cascade menghilangkannya), hapus berkas SESUDAH DB sukses.
  const artifacts = await collectCourseArtifacts(supabase, [parsedId.data]);

  const { error } = await supabase
    .from("kursus")
    .delete()
    .eq("id_krsus", parsedId.data)
    .eq("id_tutor", session.profile.id_tutor);

  if (error) {
    return { error: toUserError("Gagal menghapus kursus", error) };
  }

  await purgeStorageArtifacts(artifacts);

  revalidatePath("/tutor");
  revalidatePath("/tutor/kursus");
  redirect("/tutor/kursus");
}

export async function createMateriAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsed = materiMetaSchema.safeParse({
    id_krsus: String(formData.get("id_krsus") ?? ""),
    jdl_mtr: String(formData.get("jdl_mtr") ?? ""),
    tp_mtr: String(formData.get("tp_mtr") ?? "pdf"),
    tautanUrl: String(formData.get("tautanUrl") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data materi.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", parsed.data.id_krsus)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Anda tidak memiliki kewenangan pada kursus ini." };
  }

  let storedPathOrUrl = "";

  if (parsed.data.tp_mtr === "tautan") {
    storedPathOrUrl = parsed.data.tautanUrl ?? "";
  } else {
    const uploaded = formData.get("file");
    if (!(uploaded instanceof File) || uploaded.size <= 0) {
      return {
        error: "Berkas materi wajib dipilih untuk tipe non-tautan.",
        fieldErrors: { file: "Pilih berkas materi terlebih dahulu." },
      };
    }

    const uploadRes = await uploadMateriFile(
      supabase,
      parsed.data.id_krsus,
      uploaded,
    );
    if (uploadRes.error || !uploadRes.path) {
      return { error: uploadRes.error ?? "Gagal mengunggah berkas materi." };
    }
    storedPathOrUrl = uploadRes.path;
  }

  const { error } = await supabase.from("materi").insert({
    id_krsus: parsed.data.id_krsus,
    jdl_mtr: parsed.data.jdl_mtr,
    tp_mtr: parsed.data.tp_mtr,
    fl_mtr: storedPathOrUrl,
  });

  if (error) {
    if (parsed.data.tp_mtr !== "tautan") {
      await removeStorageFileIfInternal(
        supabase,
        MATERI_BUCKET,
        storedPathOrUrl,
      );
    }
    return { error: toUserError("Gagal menyimpan materi", error) };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/materi");
  redirect("/tutor/materi");
}

export async function deleteMateriAction(idMtr: string): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsedId = uuidSchema.safeParse(idMtr);
  if (!parsedId.success) {
    return { error: "ID materi tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: materi } = await supabase
    .from("materi")
    .select("id_mtr, id_krsus, fl_mtr")
    .eq("id_mtr", parsedId.data)
    .maybeSingle();

  if (!materi) {
    return { error: "Materi tidak ditemukan." };
  }

  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", materi.id_krsus)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Anda tidak berhak menghapus materi ini." };
  }

  const { error } = await supabase
    .from("materi")
    .delete()
    .eq("id_mtr", parsedId.data);

  if (error) {
    return { error: toUserError("Gagal menghapus materi", error) };
  }

  // Berkas dihapus setelah baris DB berhasil dihapus agar tidak ada materi yang kehilangan berkasnya.
  await removeStorageFileIfInternal(supabase, MATERI_BUCKET, materi.fl_mtr);

  revalidatePath("/tutor");
  revalidatePath("/tutor/materi");
  return { success: "Materi berhasil dihapus." };
}

export async function createTugasAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsed = tugasSchema.safeParse({
    id_krsus: String(formData.get("id_krsus") ?? ""),
    jdl_tgs: String(formData.get("jdl_tgs") ?? ""),
    deadline: String(formData.get("deadline") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data tugas.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", parsed.data.id_krsus)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Kursus tidak ditemukan atau bukan milik Anda." };
  }

  const deadlineIso = normalizeDeadlineToIso(parsed.data.deadline);
  if (new Date(deadlineIso).getTime() <= Date.now()) {
    return {
      error: "Tenggat waktu harus berada di masa depan.",
      fieldErrors: { deadline: "Tenggat waktu harus berada di masa depan." },
    };
  }

  const { error } = await supabase.from("tugas").insert({
    id_krsus: parsed.data.id_krsus,
    jdl_tgs: parsed.data.jdl_tgs,
    deadline: deadlineIso,
  });

  if (error) {
    return { error: toUserError("Gagal membuat tugas", error) };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/tugas");
  redirect("/tutor/tugas");
}

export async function updateTugasDeadlineAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const idTgs = uuidSchema.safeParse(String(formData.get("id_tgs") ?? ""));
  const jdlTgs = String(formData.get("jdl_tgs") ?? "").trim();
  const rawDeadline = String(formData.get("deadline") ?? "").trim();

  if (!idTgs.success || jdlTgs.length < 2 || !rawDeadline) {
    return { error: "Judul tugas dan tenggat waktu wajib diisi dengan benar." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: tugas } = await supabase
    .from("tugas")
    .select("id_tgs, id_krsus")
    .eq("id_tgs", idTgs.data)
    .maybeSingle();

  if (!tugas) {
    return { error: "Tugas tidak ditemukan." };
  }

  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", tugas.id_krsus)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Anda tidak berhak mengubah tugas ini." };
  }

  const { error } = await supabase
    .from("tugas")
    .update({
      jdl_tgs: jdlTgs,
      deadline: normalizeDeadlineToIso(rawDeadline),
    })
    .eq("id_tgs", idTgs.data);

  if (error) {
    return { error: toUserError("Gagal memperbarui tugas", error) };
  }

  revalidatePath("/tutor/tugas");
  return { success: "Tugas dan tenggat waktu berhasil diperbarui." };
}

export async function deleteTugasAction(idTgs: string): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsedId = uuidSchema.safeParse(idTgs);
  if (!parsedId.success) {
    return { error: "ID tugas tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: tugas } = await supabase
    .from("tugas")
    .select("id_tgs, id_krsus")
    .eq("id_tgs", parsedId.data)
    .maybeSingle();

  if (!tugas) {
    return { error: "Tugas tidak ditemukan." };
  }

  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", tugas.id_krsus)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Anda tidak berhak menghapus tugas ini." };
  }

  const { error } = await supabase
    .from("tugas")
    .delete()
    .eq("id_tgs", parsedId.data);

  if (error) {
    return { error: toUserError("Gagal menghapus tugas", error) };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/tugas");
  return { success: "Tugas berhasil dihapus." };
}

export async function gradeSubmissionAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsed = penilaianSchema.safeParse({
    id_agta: String(formData.get("id_agta") ?? ""),
    id_tgs: String(formData.get("id_tgs") ?? ""),
    nilai: formData.get("nilai"),
  });

  if (!parsed.success) {
    return {
      error: "Nilai harus berada di antara 0 hingga 100.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: tugas } = await supabase
    .from("tugas")
    .select("id_krsus")
    .eq("id_tgs", parsed.data.id_tgs)
    .maybeSingle();

  if (!tugas) {
    return { error: "Tugas tidak ditemukan." };
  }

  const { data: ownedCourse } = await supabase
    .from("kursus")
    .select("id_krsus")
    .eq("id_krsus", tugas.id_krsus)
    .eq("id_tutor", session.profile.id_tutor)
    .maybeSingle();

  if (!ownedCourse) {
    return { error: "Anda tidak berhak menilai tugas pada kursus ini." };
  }

  const roundedNilai = Math.round(parsed.data.nilai * 100) / 100;

  const { error } = await supabase
    .from("mengumpulkan_tugas")
    .update({ nilai: roundedNilai })
    .eq("id_agta", parsed.data.id_agta)
    .eq("id_tgs", parsed.data.id_tgs);

  if (error) {
    return { error: toUserError("Gagal menyimpan nilai", error) };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/penilaian");
  revalidatePath("/anggota");
  revalidatePath("/anggota/nilai");
  return { success: `Nilai ${roundedNilai} berhasil disimpan.` };
}

export async function updateTutorProfilAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireAuthRole("tutor");
  const parsed = tutorProfilSchema.safeParse({
    nm_tutor: String(formData.get("nm_tutor") ?? ""),
    kehlian: String(formData.get("kehlian") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data profil Anda.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("tutor")
    .update({
      nm_tutor: parsed.data.nm_tutor,
      kehlian: parsed.data.kehlian,
    })
    .eq("id_tutor", session.profile.id_tutor);

  if (error) {
    return { error: toUserError("Gagal memperbarui profil", error) };
  }

  revalidatePath("/tutor", "layout");
  revalidatePath("/tutor/profil");
  return { success: "Profil Tutor berhasil diperbarui." };
}
