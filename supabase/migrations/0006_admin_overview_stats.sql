-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/migrations/0006_admin_overview_stats.sql
-- Deskripsi: (F-15 / T-11) Statistik dashboard admin dihitung di database.
--            Sebelumnya semua baris tabel ditarik ke Node.js lalu dihitung dengan array;
--            PostgREST membatasi 1000 baris per query (max-rows), sehingga angka
--            diam-diam berhenti di 1000.
-- Hanya Admin yang boleh memanggil. Aman dijalankan ulang.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_overview_stats()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
    v_result jsonb;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Hanya Admin yang dapat melihat statistik ini.';
    END IF;

    SELECT jsonb_build_object(
        'total_tutor',          (SELECT count(*) FROM public.tutor),
        'total_anggota',        (SELECT count(*) FROM public.anggota),
        'total_kursus',         (SELECT count(*) FROM public.kursus),
        'verified_kursus',      (SELECT count(*) FROM public.kursus WHERE id_admin IS NOT NULL),
        'total_pendaftaran',    (SELECT count(*) FROM public.mendaftar),
        'total_pengumpulan',    (SELECT count(*) FROM public.mengumpulkan_tugas),
        'graded_pengumpulan',   (SELECT count(*) FROM public.mengumpulkan_tugas WHERE nilai IS NOT NULL),
        'course_counts', COALESCE((
            SELECT jsonb_agg(jsonb_build_object(
                'id_krsus',        k.id_krsus,
                'total_materi',    (SELECT count(*) FROM public.materi m WHERE m.id_krsus = k.id_krsus),
                'total_tugas',     (SELECT count(*) FROM public.tugas t WHERE t.id_krsus = k.id_krsus),
                'total_pendaftar', (SELECT count(*) FROM public.mendaftar d WHERE d.id_krsus = k.id_krsus)
            ))
            FROM public.kursus k
        ), '[]'::jsonb),
        -- Aktivitas harian (pendaftaran + pengumpulan) 28 hari terakhir, hari dalam UTC.
        'activity', COALESCE((
            SELECT jsonb_agg(jsonb_build_object('day', a.day, 'count', a.cnt) ORDER BY a.day)
            FROM (
                SELECT day, sum(cnt)::int AS cnt
                FROM (
                    SELECT (tgl_dftr AT TIME ZONE 'UTC')::date AS day, count(*) AS cnt
                    FROM public.mendaftar
                    WHERE tgl_dftr >= now() - interval '28 days'
                    GROUP BY 1
                    UNION ALL
                    SELECT (tgl_kmpl AT TIME ZONE 'UTC')::date AS day, count(*) AS cnt
                    FROM public.mengumpulkan_tugas
                    WHERE tgl_kmpl >= now() - interval '28 days'
                    GROUP BY 1
                ) u
                GROUP BY day
            ) a
        ), '[]'::jsonb)
    ) INTO v_result;

    RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_overview_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_overview_stats() TO authenticated;
