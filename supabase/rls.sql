-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/rls.sql
-- Deskripsi: Aktivasi Row Level Security (RLS), fungsi helper peran & kepemilikan,
--            serta policy terperinci untuk Admin, Tutor, dan Anggota.
-- Urutan Eksekusi: Jalankan file ini KEDUA (setelah schema.sql).
-- ============================================================================

-- ============================================================================
-- 1. AKTIVASI ROW LEVEL SECURITY PADA SELURUH 8 TABEL
-- ============================================================================

ALTER TABLE public.admin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kursus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tugas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mendaftar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mengumpulkan_tugas ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 2. HELPER FUNCTIONS (SECURITY DEFINER agar bebas rekursi RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.admin WHERE auth_user_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.current_admin_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT id_admin FROM public.admin WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_tutor()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.tutor WHERE auth_user_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.current_tutor_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT id_tutor FROM public.tutor WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_anggota()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.anggota WHERE auth_user_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.current_anggota_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT id_agta FROM public.anggota WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_tutor_owner_of_course(p_id_krsus UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.kursus k
        WHERE k.id_krsus = p_id_krsus
          AND k.id_tutor = public.current_tutor_id()
    );
$$;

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
    );
$$;

CREATE OR REPLACE FUNCTION public.is_tutor_owner_of_assignment(p_id_tgs UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.tugas t
        JOIN public.kursus k ON k.id_krsus = t.id_krsus
        WHERE t.id_tgs = p_id_tgs
          AND k.id_tutor = public.current_tutor_id()
    );
$$;

CREATE OR REPLACE FUNCTION public.is_anggota_enrolled_for_assignment(p_id_tgs UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.tugas t
        WHERE t.id_tgs = p_id_tgs
          AND public.is_anggota_enrolled(t.id_krsus)
    );
$$;

-- Fungsi aman untuk katalog publik (hanya mengembalikan kursus terverifikasi tanpa email tutor)
CREATE OR REPLACE FUNCTION public.get_public_verified_courses()
RETURNS TABLE (
    id_krsus UUID,
    nm_krsus VARCHAR(160),
    nm_tutor VARCHAR(120),
    kehlian  VARCHAR(150),
    total_materi BIGINT,
    total_tugas  BIGINT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT
        k.id_krsus,
        k.nm_krsus,
        t.nm_tutor,
        t.kehlian,
        (SELECT count(*) FROM public.materi m WHERE m.id_krsus = k.id_krsus) AS total_materi,
        (SELECT count(*) FROM public.tugas tg WHERE tg.id_krsus = k.id_krsus) AS total_tugas
    FROM public.kursus k
    JOIN public.tutor t ON t.id_tutor = k.id_tutor
    WHERE k.id_admin IS NOT NULL
    ORDER BY k.nm_krsus ASC;
$$;

REVOKE ALL ON FUNCTION public.get_public_verified_courses() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_verified_courses() TO anon, authenticated;

-- ============================================================================
-- 3. POLICIES: ADMIN
-- ============================================================================

DROP POLICY IF EXISTS "admin_select_policy" ON public.admin;
CREATE POLICY "admin_select_policy"
    ON public.admin FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "admin_update_own_policy" ON public.admin;
CREATE POLICY "admin_update_own_policy"
    ON public.admin FOR UPDATE
    TO authenticated
    USING (auth_user_id = auth.uid())
    WITH CHECK (
        auth_user_id = auth.uid()
        AND id_admin = public.current_admin_id()
    );

-- ============================================================================
-- 4. POLICIES: TUTOR
-- ============================================================================

DROP POLICY IF EXISTS "tutor_select_policy" ON public.tutor;
CREATE POLICY "tutor_select_policy"
    ON public.tutor FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR auth_user_id = auth.uid()
        OR (
            public.is_anggota()
            AND EXISTS (
                SELECT 1
                FROM public.kursus k
                WHERE k.id_tutor = tutor.id_tutor
                  AND k.id_admin IS NOT NULL
            )
        )
    );

DROP POLICY IF EXISTS "tutor_insert_policy" ON public.tutor;
CREATE POLICY "tutor_insert_policy"
    ON public.tutor FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin()
        OR (
            auth_user_id = auth.uid()
            AND NOT public.is_admin()
            AND NOT public.is_anggota()
        )
    );

DROP POLICY IF EXISTS "tutor_update_policy" ON public.tutor;
CREATE POLICY "tutor_update_policy"
    ON public.tutor FOR UPDATE
    TO authenticated
    USING (public.is_admin() OR auth_user_id = auth.uid())
    WITH CHECK (
        public.is_admin()
        OR (
            auth_user_id = auth.uid()
            AND id_tutor = public.current_tutor_id()
        )
    );

DROP POLICY IF EXISTS "tutor_delete_policy" ON public.tutor;
CREATE POLICY "tutor_delete_policy"
    ON public.tutor FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ============================================================================
-- 5. POLICIES: ANGGOTA
-- ============================================================================

DROP POLICY IF EXISTS "anggota_select_policy" ON public.anggota;
CREATE POLICY "anggota_select_policy"
    ON public.anggota FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR auth_user_id = auth.uid()
        OR (
            public.is_tutor()
            AND EXISTS (
                SELECT 1
                FROM public.mendaftar m
                JOIN public.kursus k ON k.id_krsus = m.id_krsus
                WHERE m.id_agta = anggota.id_agta
                  AND k.id_tutor = public.current_tutor_id()
            )
        )
    );

DROP POLICY IF EXISTS "anggota_insert_policy" ON public.anggota;
CREATE POLICY "anggota_insert_policy"
    ON public.anggota FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin()
        OR (
            auth_user_id = auth.uid()
            AND NOT public.is_admin()
            AND NOT public.is_tutor()
        )
    );

DROP POLICY IF EXISTS "anggota_update_policy" ON public.anggota;
CREATE POLICY "anggota_update_policy"
    ON public.anggota FOR UPDATE
    TO authenticated
    USING (public.is_admin() OR auth_user_id = auth.uid())
    WITH CHECK (
        public.is_admin()
        OR (
            auth_user_id = auth.uid()
            AND id_agta = public.current_anggota_id()
        )
    );

DROP POLICY IF EXISTS "anggota_delete_policy" ON public.anggota;
CREATE POLICY "anggota_delete_policy"
    ON public.anggota FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ============================================================================
-- 6. POLICIES: KURSUS
-- ============================================================================

DROP POLICY IF EXISTS "kursus_select_policy" ON public.kursus;
CREATE POLICY "kursus_select_policy"
    ON public.kursus FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR (public.is_tutor() AND id_tutor = public.current_tutor_id())
        OR (public.is_anggota() AND id_admin IS NOT NULL)
    );

DROP POLICY IF EXISTS "kursus_insert_policy" ON public.kursus;
CREATE POLICY "kursus_insert_policy"
    ON public.kursus FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_tutor()
        AND id_tutor = public.current_tutor_id()
        AND id_admin IS NULL
    );

DROP POLICY IF EXISTS "kursus_update_policy" ON public.kursus;
CREATE POLICY "kursus_update_policy"
    ON public.kursus FOR UPDATE
    TO authenticated
    USING (
        public.is_admin()
        OR (public.is_tutor() AND id_tutor = public.current_tutor_id())
    )
    WITH CHECK (
        public.is_admin()
        OR (public.is_tutor() AND id_tutor = public.current_tutor_id())
    );

DROP POLICY IF EXISTS "kursus_delete_policy" ON public.kursus;
CREATE POLICY "kursus_delete_policy"
    ON public.kursus FOR DELETE
    TO authenticated
    USING (
        public.is_admin()
        OR (public.is_tutor() AND id_tutor = public.current_tutor_id())
    );

-- ============================================================================
-- 7. POLICIES: MATERI
-- ============================================================================

DROP POLICY IF EXISTS "materi_select_policy" ON public.materi;
CREATE POLICY "materi_select_policy"
    ON public.materi FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR public.is_tutor_owner_of_course(id_krsus)
        OR public.is_anggota_enrolled(id_krsus)
    );

DROP POLICY IF EXISTS "materi_insert_policy" ON public.materi;
CREATE POLICY "materi_insert_policy"
    ON public.materi FOR INSERT
    TO authenticated
    WITH CHECK (public.is_tutor_owner_of_course(id_krsus));

DROP POLICY IF EXISTS "materi_update_policy" ON public.materi;
CREATE POLICY "materi_update_policy"
    ON public.materi FOR UPDATE
    TO authenticated
    USING (public.is_tutor_owner_of_course(id_krsus))
    WITH CHECK (public.is_tutor_owner_of_course(id_krsus));

DROP POLICY IF EXISTS "materi_delete_policy" ON public.materi;
CREATE POLICY "materi_delete_policy"
    ON public.materi FOR DELETE
    TO authenticated
    USING (
        public.is_admin()
        OR public.is_tutor_owner_of_course(id_krsus)
    );

-- ============================================================================
-- 8. POLICIES: TUGAS
-- ============================================================================

DROP POLICY IF EXISTS "tugas_select_policy" ON public.tugas;
CREATE POLICY "tugas_select_policy"
    ON public.tugas FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR public.is_tutor_owner_of_course(id_krsus)
        OR public.is_anggota_enrolled(id_krsus)
    );

DROP POLICY IF EXISTS "tugas_insert_policy" ON public.tugas;
CREATE POLICY "tugas_insert_policy"
    ON public.tugas FOR INSERT
    TO authenticated
    WITH CHECK (public.is_tutor_owner_of_course(id_krsus));

DROP POLICY IF EXISTS "tugas_update_policy" ON public.tugas;
CREATE POLICY "tugas_update_policy"
    ON public.tugas FOR UPDATE
    TO authenticated
    USING (public.is_tutor_owner_of_course(id_krsus))
    WITH CHECK (public.is_tutor_owner_of_course(id_krsus));

DROP POLICY IF EXISTS "tugas_delete_policy" ON public.tugas;
CREATE POLICY "tugas_delete_policy"
    ON public.tugas FOR DELETE
    TO authenticated
    USING (
        public.is_admin()
        OR public.is_tutor_owner_of_course(id_krsus)
    );

-- ============================================================================
-- 9. POLICIES: MENDAFTAR
-- ============================================================================

DROP POLICY IF EXISTS "mendaftar_select_policy" ON public.mendaftar;
CREATE POLICY "mendaftar_select_policy"
    ON public.mendaftar FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR (public.is_anggota() AND id_agta = public.current_anggota_id())
        OR public.is_tutor_owner_of_course(id_krsus)
    );

DROP POLICY IF EXISTS "mendaftar_insert_policy" ON public.mendaftar;
CREATE POLICY "mendaftar_insert_policy"
    ON public.mendaftar FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin()
        OR (
            public.is_anggota()
            AND id_agta = public.current_anggota_id()
            AND EXISTS (
                SELECT 1
                FROM public.kursus k
                WHERE k.id_krsus = mendaftar.id_krsus
                  AND k.id_admin IS NOT NULL
            )
        )
    );

DROP POLICY IF EXISTS "mendaftar_update_policy" ON public.mendaftar;
CREATE POLICY "mendaftar_update_policy"
    ON public.mendaftar FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "mendaftar_delete_policy" ON public.mendaftar;
CREATE POLICY "mendaftar_delete_policy"
    ON public.mendaftar FOR DELETE
    TO authenticated
    USING (
        public.is_admin()
        OR (public.is_anggota() AND id_agta = public.current_anggota_id())
    );

-- ============================================================================
-- 10. POLICIES: MENGUMPULKAN TUGAS
-- ============================================================================

DROP POLICY IF EXISTS "mengumpulkan_tugas_select_policy" ON public.mengumpulkan_tugas;
CREATE POLICY "mengumpulkan_tugas_select_policy"
    ON public.mengumpulkan_tugas FOR SELECT
    TO authenticated
    USING (
        public.is_admin()
        OR (public.is_anggota() AND id_agta = public.current_anggota_id())
        OR public.is_tutor_owner_of_assignment(id_tgs)
    );

DROP POLICY IF EXISTS "mengumpulkan_tugas_insert_policy" ON public.mengumpulkan_tugas;
CREATE POLICY "mengumpulkan_tugas_insert_policy"
    ON public.mengumpulkan_tugas FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_anggota()
        AND id_agta = public.current_anggota_id()
        AND nilai IS NULL
        AND public.is_anggota_enrolled_for_assignment(id_tgs)
    );

DROP POLICY IF EXISTS "mengumpulkan_tugas_update_policy" ON public.mengumpulkan_tugas;
CREATE POLICY "mengumpulkan_tugas_update_policy"
    ON public.mengumpulkan_tugas FOR UPDATE
    TO authenticated
    USING (
        public.is_admin()
        OR (
            public.is_anggota()
            AND id_agta = public.current_anggota_id()
            AND public.is_anggota_enrolled_for_assignment(id_tgs)
        )
        OR public.is_tutor_owner_of_assignment(id_tgs)
    )
    WITH CHECK (
        public.is_admin()
        OR (
            public.is_anggota()
            AND id_agta = public.current_anggota_id()
            AND public.is_anggota_enrolled_for_assignment(id_tgs)
        )
        OR public.is_tutor_owner_of_assignment(id_tgs)
    );

DROP POLICY IF EXISTS "mengumpulkan_tugas_delete_policy" ON public.mengumpulkan_tugas;
CREATE POLICY "mengumpulkan_tugas_delete_policy"
    ON public.mengumpulkan_tugas FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ============================================================================
-- 11. HAK AKSES SKEMA & TABEL (PostgreSQL GRANT untuk RLS)
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Peran authenticated tetap dibatasi oleh RLS; admin tidak bisa di-INSERT/DELETE dari client
GRANT SELECT, UPDATE ON public.admin TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tutor TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.anggota TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kursus TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.materi TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tugas TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mendaftar TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mengumpulkan_tugas TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_admin_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_tutor() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_tutor_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_anggota() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_anggota_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_tutor_owner_of_course(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_anggota_enrolled(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_tutor_owner_of_assignment(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_anggota_enrolled_for_assignment(UUID) TO authenticated;
