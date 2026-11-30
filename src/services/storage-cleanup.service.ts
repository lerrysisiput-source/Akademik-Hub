import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import {
  AVATARS_BUCKET,
  isExternalHttpUrl,
  JAWABAN_BUCKET,
  MATERI_BUCKET,
} from "@/services/storage.service";

/**
 * Daftar berkas storage yang harus dibersihkan setelah baris DB terkait dihapus.
 *
 * Pola pemakaian di setiap action penghapusan:
 *   1. kumpulkan (collect*) SEBELUM menghapus, karena cascade akan menghilangkan referensinya;
 *   2. hapus baris DB / akun;
 *   3. jika berhasil, panggil purgeStorageArtifacts (best effort, tidak melempar error).
 *
 * Urutan ini memastikan kegagalan hapus DB tidak membuat berkas hilang lebih dulu.
 */
export interface StorageArtifacts {
  materiPaths: string[];
  /** Path berkas jawaban yang diketahui persis (mis. dari mengumpulkan_tugas.fl_jwbn). */
  jawabanPaths: string[];
  /** Folder `<id_tgs>` di bucket jawaban-tugas yang dikosongkan seluruhnya. */
  jawabanFolders: string[];
  /** Folder `<auth_user_id>` di bucket avatars. */
  avatarFolders: string[];
}

export function emptyArtifacts(): StorageArtifacts {
  return {
    materiPaths: [],
    jawabanPaths: [],
    jawabanFolders: [],
    avatarFolders: [],
  };
}

export function mergeArtifacts(...items: StorageArtifacts[]): StorageArtifacts {
  const merged = emptyArtifacts();
  for (const item of items) {
    merged.materiPaths.push(...item.materiPaths);
    merged.jawabanPaths.push(...item.jawabanPaths);
    merged.jawabanFolders.push(...item.jawabanFolders);
    merged.avatarFolders.push(...item.avatarFolders);
  }
  return merged;
}

/** Berkas materi + folder jawaban untuk satu atau lebih kursus. */
export async function collectCourseArtifacts(
  supabase: SupabaseClient<Database>,
  courseIds: string[],
): Promise<StorageArtifacts> {
  const result = emptyArtifacts();
  if (courseIds.length === 0) return result;

  const [materiRes, tugasRes] = await Promise.all([
    supabase.from("materi").select("fl_mtr").in("id_krsus", courseIds),
    supabase.from("tugas").select("id_tgs").in("id_krsus", courseIds),
  ]);

  for (const m of materiRes.data ?? []) {
    if (m.fl_mtr && !isExternalHttpUrl(m.fl_mtr)) {
      result.materiPaths.push(m.fl_mtr);
    }
  }
  for (const t of tugasRes.data ?? []) {
    result.jawabanFolders.push(t.id_tgs);
  }
  return result;
}

/** Berkas jawaban milik satu anggota + folder avatar akun auth-nya. */
export async function collectAnggotaArtifacts(
  supabase: SupabaseClient<Database>,
  idAgta: string,
  authUserId: string,
): Promise<StorageArtifacts> {
  const result = emptyArtifacts();

  const { data } = await supabase
    .from("mengumpulkan_tugas")
    .select("fl_jwbn")
    .eq("id_agta", idAgta);

  for (const row of data ?? []) {
    if (row.fl_jwbn && !isExternalHttpUrl(row.fl_jwbn)) {
      result.jawabanPaths.push(row.fl_jwbn);
    }
  }
  result.avatarFolders.push(authUserId);
  return result;
}

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

async function listAllFiles(
  client: AdminClient,
  bucket: string,
  prefix: string,
): Promise<string[]> {
  const files: string[] = [];
  const pageSize = 100;
  let offset = 0;

  for (;;) {
    const { data, error } = await client.storage
      .from(bucket)
      .list(prefix, { limit: pageSize, offset });

    if (error || !data) {
      console.error("[storage-cleanup] gagal membaca folder", {
        bucket,
        prefix,
        message: error?.message,
      });
      break;
    }

    for (const item of data) {
      const fullPath = `${prefix}/${item.name}`;
      // Supabase mengembalikan folder dengan id = null.
      if (item.id === null) {
        files.push(...(await listAllFiles(client, bucket, fullPath)));
      } else {
        files.push(fullPath);
      }
    }

    if (data.length < pageSize) break;
    offset += pageSize;
  }

  return files;
}

async function removeInChunks(
  client: AdminClient,
  bucket: string,
  paths: string[],
): Promise<void> {
  const unique = [...new Set(paths)];
  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100);
    const { error } = await client.storage.from(bucket).remove(chunk);
    if (error) {
      console.error("[storage-cleanup] gagal menghapus berkas", {
        bucket,
        count: chunk.length,
        message: error.message,
      });
    }
  }
}

/**
 * Menghapus berkas storage memakai service role (RLS storage tidak mengizinkan Tutor
 * menghapus berkas jawaban Anggota, dan akun yang sudah dihapus tidak punya sesi lagi).
 * Dipanggil hanya SETELAH otorisasi dan penghapusan DB sukses. Tidak pernah melempar error.
 */
export async function purgeStorageArtifacts(
  artifacts: StorageArtifacts,
): Promise<void> {
  try {
    const client = createSupabaseAdminClient();

    const jawabanFromFolders: string[] = [];
    for (const folder of artifacts.jawabanFolders) {
      jawabanFromFolders.push(
        ...(await listAllFiles(client, JAWABAN_BUCKET, folder)),
      );
    }

    const avatarFiles: string[] = [];
    for (const folder of artifacts.avatarFolders) {
      avatarFiles.push(...(await listAllFiles(client, AVATARS_BUCKET, folder)));
    }

    await removeInChunks(client, MATERI_BUCKET, artifacts.materiPaths);
    await removeInChunks(client, JAWABAN_BUCKET, [
      ...artifacts.jawabanPaths,
      ...jawabanFromFolders,
    ]);
    await removeInChunks(client, AVATARS_BUCKET, avatarFiles);
  } catch (error) {
    console.error("[storage-cleanup] pembersihan storage gagal", error);
  }
}
