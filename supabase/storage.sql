-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/storage.sql
-- Deskripsi: Konfigurasi Supabase Storage bucket privat ('materi' dan
--            'jawaban-tugas') serta RLS policy upload, download, dan hapus.
-- Konvensi Path:
--   - Bucket 'materi':        <id_krsus>/<nama_file>
--   - Bucket 'jawaban-tugas': <id_tgs>/<id_agta>/<nama_file>
-- Urutan Eksekusi: Jalankan file ini KETIGA (setelah schema.sql dan rls.sql).
-- ============================================================================

-- Helper konversi teks folder path ke UUID secara aman (mengembalikan NULL jika format tidak valid)
CREATE OR REPLACE FUNCTION public.try_parse_uuid(p_text TEXT)
RETURNS UUID
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
    RETURN p_text::uuid;
EXCEPTION
    WHEN invalid_text_representation THEN
        RETURN NULL;
END;
$$;

-- ============================================================================
-- 1. PEMBUATAN BUCKET PRIVAT
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'materi',
    'materi',
    false,
    20971520, -- 20 MB
    ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'video/mp4',
        'video/webm',
        'image/png',
        'image/jpeg',
        'image/webp',
        'text/plain'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'jawaban-tugas',
    'jawaban-tugas',
    false,
    15728640, -- 15 MB
    ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/zip',
        'application/x-zip-compressed',
        'image/png',
        'image/jpeg',
        'image/webp',
        'text/plain'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ============================================================================
-- 2. STORAGE POLICIES: BUCKET 'materi' (<id_krsus>/<nama_file>)
-- ============================================================================

DROP POLICY IF EXISTS "materi_storage_select" ON storage.objects;
CREATE POLICY "materi_storage_select"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'materi'
        AND (
            public.is_admin()
            OR public.is_tutor_owner_of_course(
                public.try_parse_uuid((storage.foldername(name))[1])
            )
            OR public.is_anggota_enrolled(
                public.try_parse_uuid((storage.foldername(name))[1])
            )
        )
    );

DROP POLICY IF EXISTS "materi_storage_insert" ON storage.objects;
CREATE POLICY "materi_storage_insert"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'materi'
        AND public.is_tutor_owner_of_course(
            public.try_parse_uuid((storage.foldername(name))[1])
        )
    );

DROP POLICY IF EXISTS "materi_storage_update" ON storage.objects;
CREATE POLICY "materi_storage_update"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'materi'
        AND public.is_tutor_owner_of_course(
            public.try_parse_uuid((storage.foldername(name))[1])
        )
    )
    WITH CHECK (
        bucket_id = 'materi'
        AND public.is_tutor_owner_of_course(
            public.try_parse_uuid((storage.foldername(name))[1])
        )
    );

DROP POLICY IF EXISTS "materi_storage_delete" ON storage.objects;
CREATE POLICY "materi_storage_delete"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'materi'
        AND (
            public.is_admin()
            OR public.is_tutor_owner_of_course(
                public.try_parse_uuid((storage.foldername(name))[1])
            )
        )
    );

-- ============================================================================
-- 3. STORAGE POLICIES: BUCKET 'jawaban-tugas' (<id_tgs>/<id_agta>/<nama_file>)
-- ============================================================================

DROP POLICY IF EXISTS "jawaban_storage_select" ON storage.objects;
CREATE POLICY "jawaban_storage_select"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'jawaban-tugas'
        AND (
            public.is_admin()
            OR (
                public.is_anggota()
                AND public.try_parse_uuid((storage.foldername(name))[2]) = public.current_anggota_id()
                AND public.is_anggota_enrolled_for_assignment(
                    public.try_parse_uuid((storage.foldername(name))[1])
                )
            )
            OR public.is_tutor_owner_of_assignment(
                public.try_parse_uuid((storage.foldername(name))[1])
            )
        )
    );

DROP POLICY IF EXISTS "jawaban_storage_insert" ON storage.objects;
CREATE POLICY "jawaban_storage_insert"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'jawaban-tugas'
        AND public.is_anggota()
        AND public.try_parse_uuid((storage.foldername(name))[2]) = public.current_anggota_id()
        AND public.is_anggota_enrolled_for_assignment(
            public.try_parse_uuid((storage.foldername(name))[1])
        )
    );

DROP POLICY IF EXISTS "jawaban_storage_update" ON storage.objects;
CREATE POLICY "jawaban_storage_update"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'jawaban-tugas'
        AND public.is_anggota()
        AND public.try_parse_uuid((storage.foldername(name))[2]) = public.current_anggota_id()
        AND public.is_anggota_enrolled_for_assignment(
            public.try_parse_uuid((storage.foldername(name))[1])
        )
    )
    WITH CHECK (
        bucket_id = 'jawaban-tugas'
        AND public.is_anggota()
        AND public.try_parse_uuid((storage.foldername(name))[2]) = public.current_anggota_id()
        AND public.is_anggota_enrolled_for_assignment(
            public.try_parse_uuid((storage.foldername(name))[1])
        )
    );

DROP POLICY IF EXISTS "jawaban_storage_delete" ON storage.objects;
CREATE POLICY "jawaban_storage_delete"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'jawaban-tugas'
        AND (
            public.is_admin()
            OR (
                public.is_anggota()
                AND public.try_parse_uuid((storage.foldername(name))[2]) = public.current_anggota_id()
            )
        )
    );

-- ============================================================================
-- 4. BUCKET & POLICIES: 'avatars' (<auth_user_id>/<nama_file>)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    2097152, -- 2 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "avatars_storage_select" ON storage.objects;
CREATE POLICY "avatars_storage_select"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_storage_insert" ON storage.objects;
CREATE POLICY "avatars_storage_insert"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'avatars'
        AND public.try_parse_uuid((storage.foldername(name))[1]) = auth.uid()
        AND (public.is_tutor() OR public.is_anggota())
    );

DROP POLICY IF EXISTS "avatars_storage_update" ON storage.objects;
CREATE POLICY "avatars_storage_update"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'avatars'
        AND public.try_parse_uuid((storage.foldername(name))[1]) = auth.uid()
    )
    WITH CHECK (
        bucket_id = 'avatars'
        AND public.try_parse_uuid((storage.foldername(name))[1]) = auth.uid()
    );

DROP POLICY IF EXISTS "avatars_storage_delete" ON storage.objects;
CREATE POLICY "avatars_storage_delete"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'avatars'
        AND public.try_parse_uuid((storage.foldername(name))[1]) = auth.uid()
    );
