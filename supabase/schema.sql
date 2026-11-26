-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/schema.sql
-- Deskripsi: Definisi 8 tabel utama sesuai ERD, primary key, composite PK,
--            foreign key, constraint, index, dan trigger integritas data.
-- Urutan Eksekusi: Jalankan file ini PERTAMA di Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABEL ENTITAS PENGGUNA (Terintegrasi dengan Supabase Auth)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin (
    id_admin     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    nm_admin     VARCHAR(120) NOT NULL,
    usrnm        VARCHAR(60) NOT NULL UNIQUE,
    CONSTRAINT chk_admin_nm_not_empty CHECK (char_length(btrim(nm_admin)) > 0),
    CONSTRAINT chk_admin_usrnm_format CHECK (
        char_length(btrim(usrnm)) >= 3
        AND usrnm ~ '^[a-zA-Z0-9._-]+$'
    )
);

CREATE TABLE IF NOT EXISTS public.tutor (
    id_tutor     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    nm_tutor     VARCHAR(120) NOT NULL,
    kehlian      VARCHAR(150) NOT NULL,
    email        VARCHAR(255) NOT NULL UNIQUE,
    CONSTRAINT chk_tutor_nm_not_empty CHECK (char_length(btrim(nm_tutor)) > 0),
    CONSTRAINT chk_tutor_kehlian_not_empty CHECK (char_length(btrim(kehlian)) > 0),
    CONSTRAINT chk_tutor_email_valid CHECK (position('@' IN email) > 1)
);

CREATE TABLE IF NOT EXISTS public.anggota (
    id_agta      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    nm_agta      VARCHAR(120) NOT NULL,
    status       VARCHAR(30) NOT NULL DEFAULT 'aktif',
    email        VARCHAR(255) NOT NULL UNIQUE,
    CONSTRAINT chk_anggota_nm_not_empty CHECK (char_length(btrim(nm_agta)) > 0),
    CONSTRAINT chk_anggota_status_valid CHECK (
        status IN ('aktif', 'nonaktif', 'mahasiswa', 'pelajar', 'umum')
    ),
    CONSTRAINT chk_anggota_email_valid CHECK (position('@' IN email) > 1)
);

-- ============================================================================
-- 2. TABEL KURSUS, MATERI, DAN TUGAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.kursus (
    id_krsus UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_admin UUID NULL REFERENCES public.admin(id_admin) ON DELETE SET NULL,
    id_tutor UUID NOT NULL REFERENCES public.tutor(id_tutor) ON DELETE CASCADE,
    nm_krsus VARCHAR(160) NOT NULL,
    CONSTRAINT chk_kursus_nm_not_empty CHECK (char_length(btrim(nm_krsus)) > 0)
);

CREATE TABLE IF NOT EXISTS public.materi (
    id_mtr   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_krsus UUID NOT NULL REFERENCES public.kursus(id_krsus) ON DELETE CASCADE,
    jdl_mtr  VARCHAR(180) NOT NULL,
    tp_mtr   VARCHAR(30) NOT NULL,
    fl_mtr   TEXT NOT NULL,
    CONSTRAINT chk_materi_jdl_not_empty CHECK (char_length(btrim(jdl_mtr)) > 0),
    CONSTRAINT chk_materi_tp_valid CHECK (
        tp_mtr IN ('pdf', 'video', 'dokumen', 'presentasi', 'tautan')
    ),
    CONSTRAINT chk_materi_fl_not_empty CHECK (char_length(btrim(fl_mtr)) > 0)
);

CREATE TABLE IF NOT EXISTS public.tugas (
    id_tgs   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_krsus UUID NOT NULL REFERENCES public.kursus(id_krsus) ON DELETE CASCADE,
    jdl_tgs  VARCHAR(180) NOT NULL,
    deadline TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_tugas_jdl_not_empty CHECK (char_length(btrim(jdl_tgs)) > 0)
);

-- ============================================================================
-- 3. TABEL RELASI (COMPOSITE PRIMARY KEY SESUAI ERD)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.mendaftar (
    id_agta   UUID NOT NULL REFERENCES public.anggota(id_agta) ON DELETE CASCADE,
    id_krsus  UUID NOT NULL REFERENCES public.kursus(id_krsus) ON DELETE CASCADE,
    tgl_dftr  TIMESTAMPTZ NOT NULL DEFAULT now(),
    tgl_bkhir TIMESTAMPTZ NULL,
    PRIMARY KEY (id_agta, id_krsus),
    CONSTRAINT chk_mendaftar_rentang_tanggal CHECK (
        tgl_bkhir IS NULL OR tgl_bkhir >= tgl_dftr
    )
);

CREATE TABLE IF NOT EXISTS public.mengumpulkan_tugas (
    id_agta  UUID NOT NULL REFERENCES public.anggota(id_agta) ON DELETE CASCADE,
    id_tgs   UUID NOT NULL REFERENCES public.tugas(id_tgs) ON DELETE CASCADE,
    fl_jwbn  TEXT NOT NULL,
    nilai    NUMERIC(5, 2) NULL,
    tgl_kmpl TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (id_agta, id_tgs),
    CONSTRAINT chk_pengumpulan_fl_not_empty CHECK (char_length(btrim(fl_jwbn)) > 0),
    CONSTRAINT chk_pengumpulan_nilai_range CHECK (
        nilai IS NULL OR (nilai >= 0 AND nilai <= 100)
    )
);

-- ============================================================================
-- 4. INDEX UNTUK FOREIGN KEY & PERFORMA QUERY
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_kursus_id_admin ON public.kursus(id_admin);
CREATE INDEX IF NOT EXISTS idx_kursus_id_tutor ON public.kursus(id_tutor);
CREATE INDEX IF NOT EXISTS idx_kursus_nm_krsus ON public.kursus(nm_krsus);

CREATE INDEX IF NOT EXISTS idx_materi_id_krsus ON public.materi(id_krsus);
CREATE INDEX IF NOT EXISTS idx_materi_tp_mtr ON public.materi(tp_mtr);

CREATE INDEX IF NOT EXISTS idx_tugas_id_krsus ON public.tugas(id_krsus);
CREATE INDEX IF NOT EXISTS idx_tugas_deadline ON public.tugas(deadline);

CREATE INDEX IF NOT EXISTS idx_mendaftar_id_krsus ON public.mendaftar(id_krsus);
CREATE INDEX IF NOT EXISTS idx_mendaftar_tgl_dftr ON public.mendaftar(tgl_dftr);

CREATE INDEX IF NOT EXISTS idx_mengumpulkan_tugas_id_tgs ON public.mengumpulkan_tugas(id_tgs);
CREATE INDEX IF NOT EXISTS idx_mengumpulkan_tugas_tgl_kmpl ON public.mengumpulkan_tugas(tgl_kmpl);

-- ============================================================================
-- 5. FUNGSI & TRIGGER INTEGRITAS DOMAIN
-- ============================================================================

-- 5.1 Pastikan satu auth_user_id hanya boleh memiliki tepat satu peran (Admin, Tutor, atau Anggota)
CREATE OR REPLACE FUNCTION public.ensure_single_role_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_TABLE_NAME <> 'admin' AND EXISTS (
        SELECT 1 FROM public.admin WHERE auth_user_id = NEW.auth_user_id
    ) THEN
        RAISE EXCEPTION 'Akun autentikasi sudah terdaftar sebagai Admin.';
    END IF;

    IF TG_TABLE_NAME <> 'tutor' AND EXISTS (
        SELECT 1 FROM public.tutor WHERE auth_user_id = NEW.auth_user_id
    ) THEN
        RAISE EXCEPTION 'Akun autentikasi sudah terdaftar sebagai Tutor.';
    END IF;

    IF TG_TABLE_NAME <> 'anggota' AND EXISTS (
        SELECT 1 FROM public.anggota WHERE auth_user_id = NEW.auth_user_id
    ) THEN
        RAISE EXCEPTION 'Akun autentikasi sudah terdaftar sebagai Anggota.';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_admin_single_role ON public.admin;
CREATE TRIGGER trg_admin_single_role
    BEFORE INSERT OR UPDATE OF auth_user_id ON public.admin
    FOR EACH ROW EXECUTE FUNCTION public.ensure_single_role_profile();

DROP TRIGGER IF EXISTS trg_tutor_single_role ON public.tutor;
CREATE TRIGGER trg_tutor_single_role
    BEFORE INSERT OR UPDATE OF auth_user_id ON public.tutor
    FOR EACH ROW EXECUTE FUNCTION public.ensure_single_role_profile();

DROP TRIGGER IF EXISTS trg_anggota_single_role ON public.anggota;
CREATE TRIGGER trg_anggota_single_role
    BEFORE INSERT OR UPDATE OF auth_user_id ON public.anggota
    FOR EACH ROW EXECUTE FUNCTION public.ensure_single_role_profile();

-- 5.2 Mencegah Tutor memverifikasi kursus sendiri (hanya Admin yang boleh mengubah id_admin)
CREATE OR REPLACE FUNCTION public.protect_kursus_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Jika dipanggil oleh sesi pengguna (auth.uid() tidak null) dan bukan Admin
    IF auth.uid() IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.admin WHERE auth_user_id = auth.uid()
    ) THEN
        IF TG_OP = 'INSERT' AND NEW.id_admin IS NOT NULL THEN
            RAISE EXCEPTION 'Tutor tidak dapat memverifikasi kursus saat pembuatan.';
        END IF;

        IF TG_OP = 'UPDATE' AND NEW.id_admin IS DISTINCT FROM OLD.id_admin THEN
            RAISE EXCEPTION 'Hanya Admin yang dapat mengubah status verifikasi kursus.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_kursus_verification ON public.kursus;
CREATE TRIGGER trg_protect_kursus_verification
    BEFORE INSERT OR UPDATE ON public.kursus
    FOR EACH ROW EXECUTE FUNCTION public.protect_kursus_verification();

-- 5.3 Validasi pendaftaran hanya untuk kursus yang sudah diverifikasi Admin
CREATE OR REPLACE FUNCTION public.validate_mendaftar_kursus()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.kursus k
        WHERE k.id_krsus = NEW.id_krsus
          AND k.id_admin IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'Anggota hanya dapat mendaftar pada kursus yang sudah diverifikasi Admin.';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_mendaftar_kursus ON public.mendaftar;
CREATE TRIGGER trg_validate_mendaftar_kursus
    BEFORE INSERT ON public.mendaftar
    FOR EACH ROW EXECUTE FUNCTION public.validate_mendaftar_kursus();

-- 5.4 Validasi pengumpulan tugas & proteksi kolom nilai agar tidak dimanipulasi Anggota
CREATE OR REPLACE FUNCTION public.guard_mengumpulkan_tugas()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_course_id UUID;
    v_is_admin  BOOLEAN;
    v_is_tutor  BOOLEAN;
BEGIN
    SELECT t.id_krsus INTO v_course_id
    FROM public.tugas t
    WHERE t.id_tgs = NEW.id_tgs;

    IF v_course_id IS NULL THEN
        RAISE EXCEPTION 'Tugas tidak ditemukan.';
    END IF;

    -- Pastikan anggota terdaftar aktif pada kursus yang memiliki tugas ini
    IF NOT EXISTS (
        SELECT 1
        FROM public.mendaftar m
        JOIN public.kursus k ON k.id_krsus = m.id_krsus
        WHERE m.id_agta = NEW.id_agta
          AND m.id_krsus = v_course_id
          AND k.id_admin IS NOT NULL
          AND (m.tgl_bkhir IS NULL OR m.tgl_bkhir >= now())
    ) THEN
        RAISE EXCEPTION 'Anggota tidak terdaftar atau akses kursus telah berakhir.';
    END IF;

    IF auth.uid() IS NOT NULL THEN
        SELECT EXISTS (
            SELECT 1 FROM public.admin WHERE auth_user_id = auth.uid()
        ) INTO v_is_admin;

        SELECT EXISTS (
            SELECT 1
            FROM public.tutor tr
            JOIN public.kursus k ON k.id_tutor = tr.id_tutor
            WHERE tr.auth_user_id = auth.uid()
              AND k.id_krsus = v_course_id
        ) INTO v_is_tutor;

        IF NOT v_is_admin AND NOT v_is_tutor THEN
            -- Operasi dilakukan oleh Anggota: nilai tidak boleh diisi atau diubah
            IF TG_OP = 'INSERT' AND NEW.nilai IS NOT NULL THEN
                RAISE EXCEPTION 'Anggota tidak berhak menentukan nilai tugas.';
            END IF;

            IF TG_OP = 'UPDATE' THEN
                IF NEW.nilai IS DISTINCT FROM OLD.nilai THEN
                    RAISE EXCEPTION 'Anggota tidak berhak mengubah nilai tugas.';
                END IF;
                IF NEW.fl_jwbn IS DISTINCT FROM OLD.fl_jwbn THEN
                    NEW.tgl_kmpl := now();
                END IF;
            END IF;
        ELSIF v_is_tutor AND NOT v_is_admin AND TG_OP = 'UPDATE' THEN
            -- Tutor hanya memberi nilai; berkas jawaban dan tanggal kumpul milik Anggota tetap utuh
            NEW.fl_jwbn := OLD.fl_jwbn;
            NEW.tgl_kmpl := OLD.tgl_kmpl;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_mengumpulkan_tugas ON public.mengumpulkan_tugas;
CREATE TRIGGER trg_guard_mengumpulkan_tugas
    BEFORE INSERT OR UPDATE ON public.mengumpulkan_tugas
    FOR EACH ROW EXECUTE FUNCTION public.guard_mengumpulkan_tugas();

-- 5.5 Auto-provisioning profil Tutor / Anggota saat registrasi Supabase Auth
--     Catatan keamanan: peran 'admin' tidak pernah dibuat melalui trigger registrasi publik.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_role     TEXT;
    v_nama     TEXT;
    v_kehlian  TEXT;
    v_status   TEXT;
BEGIN
    v_role := lower(coalesce(NEW.raw_user_meta_data ->> 'role', ''));

    -- Hanya proses jika metadata role secara eksplisit 'tutor' atau 'anggota'
    IF v_role = 'tutor' THEN
        v_nama := nullif(btrim(coalesce(NEW.raw_user_meta_data ->> 'nm_tutor', '')), '');
        v_kehlian := nullif(btrim(coalesce(NEW.raw_user_meta_data ->> 'kehlian', '')), '');

        IF v_nama IS NULL THEN
            v_nama := split_part(NEW.email, '@', 1);
        END IF;
        IF v_kehlian IS NULL THEN
            v_kehlian := 'Umum';
        END IF;

        INSERT INTO public.tutor (auth_user_id, nm_tutor, kehlian, email)
        VALUES (NEW.id, v_nama, v_kehlian, NEW.email)
        ON CONFLICT (auth_user_id) DO NOTHING;

    ELSIF v_role = 'anggota' THEN
        v_nama := nullif(btrim(coalesce(NEW.raw_user_meta_data ->> 'nm_agta', '')), '');
        v_status := lower(coalesce(NEW.raw_user_meta_data ->> 'status', 'aktif'));

        IF v_nama IS NULL THEN
            v_nama := split_part(NEW.email, '@', 1);
        END IF;
        IF v_status NOT IN ('aktif', 'nonaktif', 'mahasiswa', 'pelajar', 'umum') THEN
            v_status := 'aktif';
        END IF;

        INSERT INTO public.anggota (auth_user_id, nm_agta, status, email)
        VALUES (NEW.id, v_nama, v_status, NEW.email)
        ON CONFLICT (auth_user_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 5.6 Fungsi lookup email Admin berdasarkan usrnm (khusus Server Action / service_role)
CREATE OR REPLACE FUNCTION public.get_admin_login_email(p_usrnm TEXT)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
STABLE
AS $$
    SELECT u.email
    FROM public.admin a
    JOIN auth.users u ON u.id = a.auth_user_id
    WHERE lower(a.usrnm) = lower(btrim(p_usrnm))
    LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_admin_login_email(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_login_email(TEXT) TO service_role;
