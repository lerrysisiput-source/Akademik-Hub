-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/migrations/0003_avatars_storage.sql
-- Deskripsi: Menambahkan bucket 'avatars' (maks. 2 MB: JPEG/PNG/WebP) dan
--            RLS policy agar Tutor dan Anggota dapat mengunggah, mengganti,
--            dan menghapus foto profil miliknya sendiri (<auth_user_id>/...).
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
