-- ============================================================================
-- AkademiHub E-Learning Platform
-- File: supabase/migrations/0002_grant_table_privileges.sql
-- Deskripsi: Memberikan hak akses PostgreSQL GRANT yang diperlukan oleh
--            service_role dan authenticated agar RLS dan API Supabase bekerja.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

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
