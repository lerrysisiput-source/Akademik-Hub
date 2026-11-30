# AkademiHub E-Learning

Platform e-learning dengan tiga peran: **Admin** (verifikasi kursus, kelola akun), **Tutor** (kursus, materi, tugas, penilaian), dan **Anggota** (daftar kursus, belajar, kumpulkan tugas).

**Stack:** Next.js 15 (App Router + Server Actions), TypeScript, Supabase (Postgres + Auth + Storage), Zod.

## Menjalankan secara lokal

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Supabase → Project Settings → API
   - `SUPABASE_SERVICE_ROLE_KEY` (rahasia, hanya server; jangan di-commit)
   - `NEXT_PUBLIC_APP_URL` (wajib diisi di production; dipakai untuk tautan konfirmasi email)
3. Siapkan database (lihat bagian berikut), lalu `npm run dev` dan buka http://localhost:3000.

## Menyiapkan database Supabase

Jalankan file SQL **berurutan** di Supabase → SQL Editor (project baru/kosong):

| Urutan | File | Isi |
|---|---|---|
| 1 | `supabase/schema.sql` | tabel, constraint, trigger dasar, trigger pendaftaran akun |
| 2 | `supabase/rls.sql` | Row Level Security dan fungsi bantu |
| 3 | `supabase/storage.sql` | bucket `materi`, `jawaban-tugas`, `avatars` dan policy-nya |
| 4 | `supabase/migrations/0004_enforce_rules_in_db.sql` | aturan deadline, nilai, dan status ditegakkan di database |
| 5 | `supabase/migrations/0005_nonaktif_email_materi_path.sql` | `nonaktif` di RLS, email tutor, validasi materi |
| 6 | `supabase/migrations/0006_admin_overview_stats.sql` | statistik dashboard admin |

> `0001` adalah skrip verifikasi (opsional, jangan dijalankan di database produksi). `0002` dan `0003` sudah tercakup di `rls.sql` dan `storage.sql`; menjalankannya ulang aman.

### Membuat akun Admin

Peran Admin tidak bisa dibuat lewat halaman registrasi (disengaja):

1. Supabase → Authentication → Users → **Add user** (isi email dan password, centang auto-confirm).
2. Di SQL Editor:
   ```sql
   INSERT INTO public.admin (auth_user_id, nm_admin, usrnm)
   VALUES ('<UUID user di langkah 1>', 'Nama Admin', 'username_admin');
   ```
3. Login lewat `/login` memakai username tersebut.

Tutor dan Anggota mendaftar sendiri lewat `/register`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server pengembangan |
| `npm run typecheck` | cek tipe TypeScript |
| `npm run lint` | ESLint |
| `npm test` | unit test (validasi tipe berkas) |
| `npm run test:db` | uji trigger & RLS di Postgres in-process (PGlite), tanpa Supabase |
| `npm run build` | build produksi |

CI (`.github/workflows/ci.yml`) menjalankan semuanya pada setiap push dan pull request.

## Struktur singkat

```
src/app/            halaman dan route (App Router)
src/features/*/     server actions + komponen per peran (admin, tutor, anggota, auth, profil)
src/services/       akses data (dashboard, auth, storage, pembersihan storage, validasi berkas)
src/lib/            klien Supabase dan env
supabase/           schema, RLS, storage, migrations, dan tes database
tests/              unit test
```

## Catatan keamanan

- Aturan penting (deadline, nilai terkunci, status `nonaktif`, email tutor) **ditegakkan di database** (trigger dan RLS), bukan hanya di server action, karena anon key Supabase bersifat publik.
- Perubahan skema berikutnya sebaiknya lewat file migration baru (`0007_...`), bukan mengedit `schema.sql` langsung.
- Jangan pernah mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke browser.
