-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/migrations/0004_enforce_rules_in_db.sql
-- Deskripsi: Memindahkan aturan bisnis yang sebelumnya hanya dicek di Server Action
--            ke trigger database, agar tidak bisa dilewati lewat Supabase API langsung.
--
--   (F-01 / T-01) Anggota tidak boleh mengaktifkan/menonaktifkan akunnya sendiri.
--   (F-03 / T-03) Batas deadline ditegakkan di database.
--   (F-04 / T-03) Jawaban yang sudah dinilai tidak dapat diganti.
--   (F-05 / T-04) fl_jwbn wajib berformat <id_tgs>/<id_agta>/<nama_file>.
--   (baru)        Kunci primary key pengumpulan tugas agar tidak dapat dipindahkan.
--
-- Aman dijalankan ulang (CREATE OR REPLACE + DROP TRIGGER IF EXISTS).
-- Urutan: jalankan setelah schema.sql, rls.sql, dan storage.sql.
-- Operasi tanpa sesi pengguna (auth.uid() IS NULL, mis. service_role / SQL Editor)
-- tidak dibatasi, sama seperti trigger sebelumnya.
-- ============================================================================

-- 1. Hanya Admin yang boleh mengubah status akun anggota ke/dari 'nonaktif'
--    (perpindahan antar kategori aktif/mahasiswa/pelajar/umum tetap boleh oleh anggota).
CREATE OR REPLACE FUNCTION public.protect_anggota_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NOT NULL
       AND NEW.status IS DISTINCT FROM OLD.status
       AND (OLD.status = 'nonaktif' OR NEW.status = 'nonaktif')
       AND NOT EXISTS (
           SELECT 1 FROM public.admin WHERE auth_user_id = auth.uid()
       )
    THEN
        RAISE EXCEPTION 'Hanya Admin yang dapat mengaktifkan atau menonaktifkan akun anggota.';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_anggota_status ON public.anggota;
CREATE TRIGGER trg_protect_anggota_status
    BEFORE UPDATE OF status ON public.anggota
    FOR EACH ROW EXECUTE FUNCTION public.protect_anggota_status();

-- 2. Guard pengumpulan tugas: deadline, nilai terkunci, format path, kunci PK
CREATE OR REPLACE FUNCTION public.guard_mengumpulkan_tugas()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_course_id UUID;
    v_deadline  TIMESTAMPTZ;
    v_is_admin  BOOLEAN;
    v_is_tutor  BOOLEAN;
BEGIN
    SELECT t.id_krsus, t.deadline INTO v_course_id, v_deadline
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

        -- Hanya Admin yang boleh memindahkan pengumpulan ke anggota/tugas lain
        IF TG_OP = 'UPDATE' AND NOT v_is_admin AND (
            NEW.id_agta IS DISTINCT FROM OLD.id_agta
            OR NEW.id_tgs IS DISTINCT FROM OLD.id_tgs
        ) THEN
            RAISE EXCEPTION 'Pengumpulan tugas tidak dapat dipindahkan ke anggota atau tugas lain.';
        END IF;

        IF NOT v_is_admin AND NOT v_is_tutor THEN
            -- Operasi dilakukan oleh Anggota
            IF TG_OP = 'INSERT' THEN
                IF NEW.nilai IS NOT NULL THEN
                    RAISE EXCEPTION 'Anggota tidak berhak menentukan nilai tugas.';
                END IF;
                IF now() > v_deadline THEN
                    RAISE EXCEPTION 'Batas waktu pengumpulan tugas telah berakhir.';
                END IF;
                IF NEW.fl_jwbn NOT LIKE (NEW.id_tgs::text || '/' || NEW.id_agta::text || '/%')
                   OR position('..' IN NEW.fl_jwbn) > 0 THEN
                    RAISE EXCEPTION 'Lokasi berkas jawaban tidak valid.';
                END IF;
            ELSIF TG_OP = 'UPDATE' THEN
                IF NEW.nilai IS DISTINCT FROM OLD.nilai THEN
                    RAISE EXCEPTION 'Anggota tidak berhak mengubah nilai tugas.';
                END IF;
                IF NEW.fl_jwbn IS DISTINCT FROM OLD.fl_jwbn THEN
                    IF OLD.nilai IS NOT NULL THEN
                        RAISE EXCEPTION 'Jawaban yang sudah dinilai Tutor tidak dapat diganti.';
                    END IF;
                    IF now() > v_deadline THEN
                        RAISE EXCEPTION 'Batas waktu pengumpulan tugas telah berakhir.';
                    END IF;
                    IF NEW.fl_jwbn NOT LIKE (NEW.id_tgs::text || '/' || NEW.id_agta::text || '/%')
                       OR position('..' IN NEW.fl_jwbn) > 0 THEN
                        RAISE EXCEPTION 'Lokasi berkas jawaban tidak valid.';
                    END IF;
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

-- Trigger trg_guard_mengumpulkan_tugas sudah ada di schema.sql dan otomatis memakai
-- versi fungsi terbaru; dibuat ulang di sini agar migrasi ini mandiri.
DROP TRIGGER IF EXISTS trg_guard_mengumpulkan_tugas ON public.mengumpulkan_tugas;
CREATE TRIGGER trg_guard_mengumpulkan_tugas
    BEFORE INSERT OR UPDATE ON public.mengumpulkan_tugas
    FOR EACH ROW EXECUTE FUNCTION public.guard_mengumpulkan_tugas();
