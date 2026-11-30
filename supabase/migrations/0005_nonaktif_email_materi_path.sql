-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/migrations/0005_nonaktif_email_materi_path.sql
-- Deskripsi:
--   (F-02 / T-02) Status 'nonaktif' ditegakkan di RLS: anggota nonaktif tidak dapat
--                 mendaftar kursus, membaca materi/tugas, atau mengunggah jawaban.
--   (F-06 / T-05) Email tutor tidak lagi terlihat oleh anggota. Anggota membaca
--                 data publik tutor lewat view public.tutor_public.
--   (F-07 / T-05) Kolom email di tutor/anggota tidak dapat diubah oleh pemiliknya.
--   (F-05 / T-04) Validasi isi materi.fl_mtr: path berkas harus diawali <id_krsus>/,
--                 tautan wajib http(s)://.
--
-- Keputusan produk (D-02, D-03): 'nonaktif' = hard block; email tutor tidak publik.
-- Aman dijalankan ulang. Jalankan setelah 0004.
-- Operasi tanpa sesi pengguna (auth.uid() IS NULL, mis. service_role) tidak dibatasi.
-- ============================================================================

-- 1. Helper: anggota aktif ---------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_anggota_active()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.anggota a
        WHERE a.auth_user_id = auth.uid()
          AND a.status <> 'nonaktif'
    );
$$;

-- is_anggota_enrolled dipakai oleh policy materi, tugas, mengumpulkan_tugas, dan storage
-- (lewat is_anggota_enrolled_for_assignment), jadi cukup ditambah satu syarat di sini.
CREATE OR REPLACE FUNCTION public.is_anggota_enrolled(p_id_krsus UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.mendaftar m
        JOIN public.kursus k ON k.id_krsus = m.id_krsus
        WHERE m.id_agta = public.current_anggota_id()
          AND m.id_krsus = p_id_krsus
          AND k.id_admin IS NOT NULL
          AND (m.tgl_bkhir IS NULL OR m.tgl_bkhir >= now())
          AND public.is_anggota_active()
    );
$$;

DROP POLICY IF EXISTS "mendaftar_insert_policy" ON public.mendaftar;
CREATE POLICY "mendaftar_insert_policy"
    ON public.mendaftar FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin()
        OR (
            public.is_anggota()
            AND public.is_anggota_active()
            AND id_agta = public.current_anggota_id()
            AND EXISTS (
                SELECT 1
                FROM public.kursus k
                WHERE k.id_krsus = mendaftar.id_krsus
                  AND k.id_admin IS NOT NULL
            )
        )
    );

-- 2. Email tutor tidak terlihat oleh anggota ---------------------------------
DROP POLICY IF EXISTS "tutor_select_policy" ON public.tutor;
CREATE POLICY "tutor_select_policy"
    ON public.tutor FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR auth_user_id = auth.uid()
    );

-- View berjalan dengan hak pemilik (melewati RLS tabel tutor) dan hanya memuat kolom publik.
-- Catatan: Supabase Security Advisor menandai view semacam ini ("security definer view");
-- ini disengaja karena kolom sensitif (email) memang tidak disertakan.
CREATE OR REPLACE VIEW public.tutor_public AS
SELECT t.id_tutor, t.nm_tutor, t.kehlian
FROM public.tutor t
WHERE EXISTS (
    SELECT 1
    FROM public.kursus k
    WHERE k.id_tutor = t.id_tutor
      AND k.id_admin IS NOT NULL
);

REVOKE ALL ON public.tutor_public FROM PUBLIC, anon;
GRANT SELECT ON public.tutor_public TO authenticated;

-- 3. Email profil tidak dapat diubah oleh pemiliknya --------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NOT NULL
       AND NEW.email IS DISTINCT FROM OLD.email
       AND NOT EXISTS (
           SELECT 1 FROM public.admin WHERE auth_user_id = auth.uid()
       )
    THEN
        RAISE EXCEPTION 'Email akun tidak dapat diubah dari profil.';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_tutor_email ON public.tutor;
CREATE TRIGGER trg_protect_tutor_email
    BEFORE UPDATE OF email ON public.tutor
    FOR EACH ROW EXECUTE FUNCTION public.protect_profile_email();

DROP TRIGGER IF EXISTS trg_protect_anggota_email ON public.anggota;
CREATE TRIGGER trg_protect_anggota_email
    BEFORE UPDATE OF email ON public.anggota
    FOR EACH ROW EXECUTE FUNCTION public.protect_profile_email();

-- 4. Validasi isi materi.fl_mtr ------------------------------------------------
CREATE OR REPLACE FUNCTION public.validate_materi_file_ref()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NEW;
    END IF;

    IF NEW.tp_mtr = 'tautan' THEN
        IF NEW.fl_mtr !~* '^https?://[^[:space:]]+$' THEN
            RAISE EXCEPTION 'Tautan materi harus berupa URL http:// atau https://.';
        END IF;
    ELSE
        IF NEW.fl_mtr NOT LIKE (NEW.id_krsus::text || '/%')
           OR position('..' IN NEW.fl_mtr) > 0 THEN
            RAISE EXCEPTION 'Lokasi berkas materi tidak valid.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_materi_file_ref ON public.materi;
CREATE TRIGGER trg_validate_materi_file_ref
    BEFORE INSERT OR UPDATE OF fl_mtr, tp_mtr, id_krsus ON public.materi
    FOR EACH ROW EXECUTE FUNCTION public.validate_materi_file_ref();
