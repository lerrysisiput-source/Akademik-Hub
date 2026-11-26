import { z } from "zod";

export const uuidSchema = z.string().uuid("ID tidak valid.");

export const kursusSchema = z.object({
  nm_krsus: z
    .string()
    .trim()
    .min(3, "Nama kursus minimal 3 karakter.")
    .max(160, "Nama kursus maksimal 160 karakter."),
});

export const materiMetaSchema = z
  .object({
    id_krsus: uuidSchema,
    jdl_mtr: z
      .string()
      .trim()
      .min(2, "Judul materi minimal 2 karakter.")
      .max(180, "Judul materi maksimal 180 karakter."),
    tp_mtr: z.enum(["pdf", "video", "dokumen", "presentasi", "tautan"]),
    tautanUrl: z.string().trim().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.tp_mtr === "tautan") {
      if (!val.tautanUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tautanUrl"],
          message: "URL tautan wajib diisi jika tipe materi adalah Tautan.",
        });
        return;
      }
      try {
        const parsed = new URL(val.tautanUrl);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["tautanUrl"],
            message: "URL harus menggunakan protokol http:// atau https://.",
          });
        }
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tautanUrl"],
          message: "Format URL tautan tidak valid.",
        });
      }
    }
  });

export const tugasSchema = z.object({
  id_krsus: uuidSchema,
  jdl_tgs: z
    .string()
    .trim()
    .min(2, "Judul tugas minimal 2 karakter.")
    .max(180, "Judul tugas maksimal 180 karakter."),
  deadline: z
    .string()
    .trim()
    .min(1, "Tenggat waktu wajib diisi.")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: "Format tenggat waktu tidak valid.",
    }),
});

export const penilaianSchema = z.object({
  id_agta: uuidSchema,
  id_tgs: uuidSchema,
  nilai: z.coerce
    .number({ invalid_type_error: "Nilai harus berupa angka." })
    .min(0, "Nilai minimal 0.")
    .max(100, "Nilai maksimal 100."),
});

export const adminCreateTutorSchema = z.object({
  nm_tutor: z
    .string()
    .trim()
    .min(2, "Nama tutor minimal 2 karakter.")
    .max(120, "Nama tutor maksimal 120 karakter."),
  kehlian: z
    .string()
    .trim()
    .min(2, "Keahlian minimal 2 karakter.")
    .max(150, "Keahlian maksimal 150 karakter."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid.")
    .max(255),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72),
});

export const adminUpdateTutorSchema = z.object({
  id_tutor: uuidSchema,
  nm_tutor: z
    .string()
    .trim()
    .min(2, "Nama tutor minimal 2 karakter.")
    .max(120),
  kehlian: z
    .string()
    .trim()
    .min(2, "Keahlian minimal 2 karakter.")
    .max(150),
});

export const adminCreateAnggotaSchema = z.object({
  nm_agta: z
    .string()
    .trim()
    .min(2, "Nama anggota minimal 2 karakter.")
    .max(120),
  status: z.enum(["aktif", "nonaktif", "mahasiswa", "pelajar", "umum"]),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid.")
    .max(255),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72),
});

export const adminUpdateAnggotaSchema = z.object({
  id_agta: uuidSchema,
  nm_agta: z
    .string()
    .trim()
    .min(2, "Nama anggota minimal 2 karakter.")
    .max(120),
  status: z.enum(["aktif", "nonaktif", "mahasiswa", "pelajar", "umum"]),
});

export const anggotaProfilSchema = z.object({
  nm_agta: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120),
  status: z.enum(["aktif", "mahasiswa", "pelajar", "umum"]),
});

export const tutorProfilSchema = z.object({
  nm_tutor: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120),
  kehlian: z
    .string()
    .trim()
    .min(2, "Bidang keahlian minimal 2 karakter.")
    .max(150),
});
