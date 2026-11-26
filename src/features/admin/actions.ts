"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAuthRole } from "@/services/auth.service";
import {
  MATERI_BUCKET,
  removeStorageFileIfInternal,
} from "@/services/storage.service";
import { mapZodIssues, type ActionResult } from "@/utils/form-state";
import {
  adminCreateAnggotaSchema,
  adminCreateTutorSchema,
  adminUpdateAnggotaSchema,
  adminUpdateTutorSchema,
  uuidSchema,
} from "@/validations/platform";

export async function verifyKursusAction(
  idKrsus: string,
  shouldVerify: boolean,
): Promise<ActionResult> {
  const session = await requireAuthRole("admin");
  const parsedId = uuidSchema.safeParse(idKrsus);
  if (!parsedId.success) {
    return { error: "ID kursus tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("kursus")
    .update({
      id_admin: shouldVerify ? session.profile.id_admin : null,
    })
    .eq("id_krsus", parsedId.data);

  if (error) {
    return { error: `Gagal memperbarui status verifikasi: ${error.message}` };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/verifikasi");
  revalidatePath("/admin/kursus");
  revalidatePath(`/admin/kursus/${parsedId.data}`);
  revalidatePath("/anggota");
  revalidatePath("/anggota/katalog");

  return {
    success: shouldVerify
      ? "Kursus berhasil diverifikasi dan tampil di katalog."
      : "Verifikasi kursus dicabut.",
  };
}

export async function deleteKursusByAdminAction(
  idKrsus: string,
): Promise<ActionResult> {
  await requireAuthRole("admin");
  const parsedId = uuidSchema.safeParse(idKrsus);
  if (!parsedId.success) {
    return { error: "ID kursus tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: materials } = await supabase
    .from("materi")
    .select("fl_mtr")
    .eq("id_krsus", parsedId.data);

  for (const item of materials ?? []) {
    await removeStorageFileIfInternal(supabase, MATERI_BUCKET, item.fl_mtr);
  }

  const { error } = await supabase
    .from("kursus")
    .delete()
    .eq("id_krsus", parsedId.data);

  if (error) {
    return { error: `Gagal menghapus kursus: ${error.message}` };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/kursus");
  revalidatePath("/admin/verifikasi");
  revalidatePath("/");
  return { success: "Kursus berhasil dihapus." };
}

export async function createTutorByAdminAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthRole("admin");

  const parsed = adminCreateTutorSchema.safeParse({
    nm_tutor: String(formData.get("nm_tutor") ?? ""),
    kehlian: String(formData.get("kehlian") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data tutor.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  try {
    const supabaseAdmin = createSupabaseAdminClient();
    const { error } = await supabaseAdmin.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        role: "tutor",
        nm_tutor: parsed.data.nm_tutor,
        kehlian: parsed.data.kehlian,
      },
    });

    if (error) {
      return { error: `Gagal menambahkan tutor: ${error.message}` };
    }
  } catch {
    return { error: "Gagal menghubungi layanan admin Supabase." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/tutor");
  return { success: "Akun Tutor berhasil ditambahkan." };
}

export async function updateTutorByAdminAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthRole("admin");

  const parsed = adminUpdateTutorSchema.safeParse({
    id_tutor: String(formData.get("id_tutor") ?? ""),
    nm_tutor: String(formData.get("nm_tutor") ?? ""),
    kehlian: String(formData.get("kehlian") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Data pembaruan tutor tidak valid.",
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
    .eq("id_tutor", parsed.data.id_tutor);

  if (error) {
    return { error: `Gagal memperbarui tutor: ${error.message}` };
  }

  revalidatePath("/admin/tutor");
  return { success: "Data tutor berhasil diperbarui." };
}

export async function deleteTutorByAdminAction(
  idTutor: string,
): Promise<ActionResult> {
  await requireAuthRole("admin");
  const parsedId = uuidSchema.safeParse(idTutor);
  if (!parsedId.success) {
    return { error: "ID tutor tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: target } = await supabase
    .from("tutor")
    .select("auth_user_id")
    .eq("id_tutor", parsedId.data)
    .maybeSingle();

  if (!target) {
    return { error: "Data tutor tidak ditemukan." };
  }

  try {
    const supabaseAdmin = createSupabaseAdminClient();
    const { error } = await supabaseAdmin.auth.admin.deleteUser(
      target.auth_user_id,
    );
    if (error) {
      return { error: `Gagal menghapus akun tutor: ${error.message}` };
    }
  } catch {
    return { error: "Gagal menghapus akun tutor di Supabase Auth." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/tutor");
  revalidatePath("/admin/kursus");
  return { success: "Tutor beserta akunnya berhasil dihapus." };
}

export async function createAnggotaByAdminAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthRole("admin");

  const parsed = adminCreateAnggotaSchema.safeParse({
    nm_agta: String(formData.get("nm_agta") ?? ""),
    status: String(formData.get("status") ?? "aktif"),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data anggota.",
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  try {
    const supabaseAdmin = createSupabaseAdminClient();
    const { error } = await supabaseAdmin.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        role: "anggota",
        nm_agta: parsed.data.nm_agta,
        status: parsed.data.status,
      },
    });

    if (error) {
      return { error: `Gagal menambahkan anggota: ${error.message}` };
    }
  } catch {
    return { error: "Gagal menghubungi layanan admin Supabase." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/anggota");
  return { success: "Akun Anggota berhasil ditambahkan." };
}

export async function updateAnggotaByAdminAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthRole("admin");

  const parsed = adminUpdateAnggotaSchema.safeParse({
    id_agta: String(formData.get("id_agta") ?? ""),
    nm_agta: String(formData.get("nm_agta") ?? ""),
    status: String(formData.get("status") ?? "aktif"),
  });

  if (!parsed.success) {
    return {
      error: "Data pembaruan anggota tidak valid.",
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
    .eq("id_agta", parsed.data.id_agta);

  if (error) {
    return { error: `Gagal memperbarui anggota: ${error.message}` };
  }

  revalidatePath("/admin/anggota");
  return { success: "Data anggota berhasil diperbarui." };
}

export async function deleteAnggotaByAdminAction(
  idAgta: string,
): Promise<ActionResult> {
  await requireAuthRole("admin");
  const parsedId = uuidSchema.safeParse(idAgta);
  if (!parsedId.success) {
    return { error: "ID anggota tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: target } = await supabase
    .from("anggota")
    .select("auth_user_id")
    .eq("id_agta", parsedId.data)
    .maybeSingle();

  if (!target) {
    return { error: "Data anggota tidak ditemukan." };
  }

  try {
    const supabaseAdmin = createSupabaseAdminClient();
    const { error } = await supabaseAdmin.auth.admin.deleteUser(
      target.auth_user_id,
    );
    if (error) {
      return { error: `Gagal menghapus akun anggota: ${error.message}` };
    }
  } catch {
    return { error: "Gagal menghapus akun anggota di Supabase Auth." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/anggota");
  return { success: "Anggota beserta akunnya berhasil dihapus." };
}
