-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/migrations/0001_verify_schema_constraints.sql
-- Deskripsi: Skrip pengujian non-destruktif untuk memverifikasi tabel, PK,
--            composite PK, FK, trigger, dan constraint setelah menjalankan
--            schema.sql, rls.sql, dan storage.sql.
-- Catatan: Sub-transaksi DO $$ di-rollback otomatis sehingga tidak meninggalkan
--          data uji di database.
-- ============================================================================

-- 1. Uji integritas relasi, FK, composite PK, & trigger secara berurutan (auto-rollback)
DO $$
DECLARE
    v_u_admin   UUID := gen_random_uuid();
    v_u_tutor   UUID := gen_random_uuid();
    v_u_anggota UUID := gen_random_uuid();
    v_id_admin  UUID;
    v_id_tutor  UUID;
    v_id_agta   UUID;
    v_id_krsus  UUID;
    v_id_mtr    UUID;
    v_id_tgs    UUID;
BEGIN
    BEGIN
        INSERT INTO auth.users (id, email)
        VALUES (v_u_admin, 'test-admin@akademihub.local');

        INSERT INTO auth.users (id, email)
        VALUES (v_u_tutor, 'test-tutor@akademihub.local');

        INSERT INTO auth.users (id, email)
        VALUES (v_u_anggota, 'test-anggota@akademihub.local');

        INSERT INTO public.admin (auth_user_id, nm_admin, usrnm)
        VALUES (v_u_admin, 'Admin Uji', 'admin_uji')
        RETURNING id_admin INTO v_id_admin;

        INSERT INTO public.tutor (auth_user_id, nm_tutor, kehlian, email)
        VALUES (v_u_tutor, 'Tutor Uji', 'Basis Data', 'test-tutor@akademihub.local')
        RETURNING id_tutor INTO v_id_tutor;

        INSERT INTO public.anggota (auth_user_id, nm_agta, status, email)
        VALUES (v_u_anggota, 'Anggota Uji', 'aktif', 'test-anggota@akademihub.local')
        RETURNING id_agta INTO v_id_agta;

        INSERT INTO public.kursus (id_admin, id_tutor, nm_krsus)
        VALUES (v_id_admin, v_id_tutor, 'Pemodelan Basis Data')
        RETURNING id_krsus INTO v_id_krsus;

        INSERT INTO public.materi (id_krsus, jdl_mtr, tp_mtr, fl_mtr)
        VALUES (v_id_krsus, 'Normalisasi 1NF-3NF', 'pdf', 'dummy/normalisasi.pdf')
        RETURNING id_mtr INTO v_id_mtr;

        INSERT INTO public.tugas (id_krsus, jdl_tgs, deadline)
        VALUES (v_id_krsus, 'Tugas ERD', now() + interval '7 days')
        RETURNING id_tgs INTO v_id_tgs;

        INSERT INTO public.mendaftar (id_agta, id_krsus)
        VALUES (v_id_agta, v_id_krsus);

        INSERT INTO public.mengumpulkan_tugas (id_agta, id_tgs, fl_jwbn, nilai)
        VALUES (v_id_agta, v_id_tgs, 'dummy/jawaban.pdf', 95.00);

        RAISE NOTICE 'Verifikasi 8 tabel, PK, composite PK, FK, dan trigger berhasil.';
        RAISE EXCEPTION '__VERIFY_ROLLBACK__';
    EXCEPTION
        WHEN OTHERS THEN
            IF SQLERRM = '__VERIFY_ROLLBACK__' THEN
                NULL;
            ELSE
                RAISE;
            END IF;
    END;
END $$;

-- 2. Verifikasi keberadaan seluruh 8 tabel utama & status RLS aktif
SELECT
    tablename,
    rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
      'admin',
      'tutor',
      'anggota',
      'kursus',
      'materi',
      'tugas',
      'mendaftar',
      'mengumpulkan_tugas'
  )
ORDER BY tablename;

-- 3. Verifikasi seluruh Primary Key (termasuk composite PK) & Foreign Key
SELECT
    tc.table_name,
    kcu.column_name,
    tc.constraint_type
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON tc.constraint_name = kcu.constraint_name
 AND tc.table_schema = kcu.table_schema
WHERE tc.table_schema = 'public'
  AND tc.constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY')
ORDER BY tc.table_name, tc.constraint_type, kcu.ordinal_position;

-- 4. Verifikasi bucket Storage
SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('materi', 'jawaban-tugas');
