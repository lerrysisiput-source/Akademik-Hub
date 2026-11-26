import { z } from "zod";

export const loginPenggunaSchema = z.object({
  mode: z.literal("pengguna"),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
  redirectTo: z.string().optional(),
});

export const loginAdminSchema = z.object({
  mode: z.literal("admin"),
  usrnm: z
    .string()
    .trim()
    .min(3, "Username admin minimal 3 karakter.")
    .max(60, "Username admin maksimal 60 karakter.")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.",
    ),
  password: z.string().min(1, "Kata sandi wajib diisi."),
  redirectTo: z.string().optional(),
});

export const loginSchema = z.discriminatedUnion("mode", [
  loginPenggunaSchema,
  loginAdminSchema,
]);

export const registerSchema = z
  .object({
    role: z.enum(["anggota", "tutor"], {
      errorMap: () => ({ message: "Pilih peran sebagai Anggota atau Tutor." }),
    }),
    nama: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(120, "Nama lengkap maksimal 120 karakter."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Email wajib diisi.")
      .email("Format email tidak valid.")
      .max(255, "Email maksimal 255 karakter."),
    kehlian: z.string().trim().max(150).optional(),
    status: z
      .enum(["aktif", "mahasiswa", "pelajar", "umum"])
      .default("aktif"),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(72, "Kata sandi maksimal 72 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Konfirmasi kata sandi tidak cocok.",
      });
    }
    if (data.role === "tutor") {
      if (!data.kehlian || data.kehlian.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["kehlian"],
          message: "Bidang keahlian wajib diisi untuk Tutor (minimal 2 karakter).",
        });
      }
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
