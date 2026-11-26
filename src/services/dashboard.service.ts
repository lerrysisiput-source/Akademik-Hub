import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AnggotaRow,
  KursusRow,
  MateriRow,
  MendaftarRow,
  MengumpulkanTugasRow,
  PublicVerifiedCourse,
  TugasRow,
  TutorRow,
} from "@/types/database";
import {
  buildDailyActivitySeries,
  buildWeeklyActivitySeries,
} from "@/utils/activity";

export async function getPublicCourses(): Promise<PublicVerifiedCourse[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("get_public_verified_courses");
    if (error || !Array.isArray(data)) {
      return [];
    }
    return data;
  } catch {
    return [];
  }
}

export interface CourseWithMeta extends KursusRow {
  tutorName: string;
  tutorExpertise: string;
  adminName: string | null;
  totalMateri: number;
  totalTugas: number;
  totalPendaftar: number;
}

export async function getAdminOverviewData() {
  const supabase = await createSupabaseServerClient();

  const [
    tutorsRes,
    anggotaRes,
    kursusRes,
    materiRes,
    tugasRes,
    mendaftarRes,
    pengumpulanRes,
    adminsRes,
  ] = await Promise.all([
    supabase.from("tutor").select("id_tutor, auth_user_id, nm_tutor, kehlian, email"),
    supabase.from("anggota").select("id_agta, auth_user_id, nm_agta, status, email"),
    supabase.from("kursus").select("id_krsus, id_admin, id_tutor, nm_krsus"),
    supabase.from("materi").select("id_mtr, id_krsus"),
    supabase.from("tugas").select("id_tgs, id_krsus"),
    supabase.from("mendaftar").select("id_agta, id_krsus, tgl_dftr"),
    supabase.from("mengumpulkan_tugas").select("id_agta, id_tgs, nilai, tgl_kmpl"),
    supabase.from("admin").select("id_admin, nm_admin"),
  ]);

  const tutors = tutorsRes.data ?? [];
  const anggota = anggotaRes.data ?? [];
  const courses = kursusRes.data ?? [];
  const materials = materiRes.data ?? [];
  const assignments = tugasRes.data ?? [];
  const enrollments = mendaftarRes.data ?? [];
  const submissions = pengumpulanRes.data ?? [];
  const admins = adminsRes.data ?? [];

  const tutorMap = new Map(tutors.map((t) => [t.id_tutor, t]));
  const adminMap = new Map(admins.map((a) => [a.id_admin, a.nm_admin]));

  const materiCountMap = new Map<string, number>();
  for (const m of materials) {
    materiCountMap.set(m.id_krsus, (materiCountMap.get(m.id_krsus) ?? 0) + 1);
  }

  const tugasCountMap = new Map<string, number>();
  for (const t of assignments) {
    tugasCountMap.set(t.id_krsus, (tugasCountMap.get(t.id_krsus) ?? 0) + 1);
  }

  const enrollCountMap = new Map<string, number>();
  for (const e of enrollments) {
    enrollCountMap.set(e.id_krsus, (enrollCountMap.get(e.id_krsus) ?? 0) + 1);
  }

  const enrichedCourses: CourseWithMeta[] = courses.map((c) => {
    const tutor = tutorMap.get(c.id_tutor);
    return {
      ...c,
      tutorName: tutor?.nm_tutor ?? "Tutor",
      tutorExpertise: tutor?.kehlian ?? "-",
      adminName: c.id_admin ? (adminMap.get(c.id_admin) ?? "Admin") : null,
      totalMateri: materiCountMap.get(c.id_krsus) ?? 0,
      totalTugas: tugasCountMap.get(c.id_krsus) ?? 0,
      totalPendaftar: enrollCountMap.get(c.id_krsus) ?? 0,
    };
  });

  const verifiedCount = courses.filter((c) => c.id_admin !== null).length;
  const pendingCount = courses.length - verifiedCount;
  const gradedCount = submissions.filter((s) => s.nilai !== null).length;
  const activityTimestamps = [
    ...enrollments.map((e) => e.tgl_dftr),
    ...submissions.map((s) => s.tgl_kmpl),
  ];

  return {
    totalTutor: tutors.length,
    totalAnggota: anggota.length,
    totalKursus: courses.length,
    verifiedKursus: verifiedCount,
    pendingKursus: pendingCount,
    totalPendaftaran: enrollments.length,
    totalPengumpulan: submissions.length,
    gradedSubmissions: gradedCount,
    ungradedSubmissions: submissions.length - gradedCount,
    courses: enrichedCourses,
    dailyActivity: buildDailyActivitySeries(activityTimestamps),
    weeklyActivity: buildWeeklyActivitySeries(activityTimestamps),
  };
}

export async function getAdminTutors(query?: string): Promise<
  Array<TutorRow & { totalKursus: number }>
> {
  const supabase = await createSupabaseServerClient();
  const [tutorsRes, coursesRes] = await Promise.all([
    supabase
      .from("tutor")
      .select("id_tutor, auth_user_id, nm_tutor, kehlian, email")
      .order("nm_tutor", { ascending: true }),
    supabase.from("kursus").select("id_krsus, id_tutor"),
  ]);

  const countMap = new Map<string, number>();
  for (const c of coursesRes.data ?? []) {
    countMap.set(c.id_tutor, (countMap.get(c.id_tutor) ?? 0) + 1);
  }

  const normalized = query?.trim().toLowerCase() ?? "";
  return (tutorsRes.data ?? [])
    .filter(
      (t) =>
        !normalized ||
        t.nm_tutor.toLowerCase().includes(normalized) ||
        t.kehlian.toLowerCase().includes(normalized) ||
        t.email.toLowerCase().includes(normalized),
    )
    .map((t) => ({
      ...t,
      totalKursus: countMap.get(t.id_tutor) ?? 0,
    }));
}

export async function getAdminAnggota(query?: string): Promise<
  Array<AnggotaRow & { totalKursusDiikuti: number }>
> {
  const supabase = await createSupabaseServerClient();
  const [anggotaRes, enrollRes] = await Promise.all([
    supabase
      .from("anggota")
      .select("id_agta, auth_user_id, nm_agta, status, email")
      .order("nm_agta", { ascending: true }),
    supabase.from("mendaftar").select("id_agta, id_krsus"),
  ]);

  const countMap = new Map<string, number>();
  for (const e of enrollRes.data ?? []) {
    countMap.set(e.id_agta, (countMap.get(e.id_agta) ?? 0) + 1);
  }

  const normalized = query?.trim().toLowerCase() ?? "";
  return (anggotaRes.data ?? [])
    .filter(
      (a) =>
        !normalized ||
        a.nm_agta.toLowerCase().includes(normalized) ||
        a.email.toLowerCase().includes(normalized) ||
        a.status.toLowerCase().includes(normalized),
    )
    .map((a) => ({
      ...a,
      totalKursusDiikuti: countMap.get(a.id_agta) ?? 0,
    }));
}

export async function getAdminCourseDetail(id_krsus: string) {
  const supabase = await createSupabaseServerClient();
  const { data: course } = await supabase
    .from("kursus")
    .select("id_krsus, id_admin, id_tutor, nm_krsus")
    .eq("id_krsus", id_krsus)
    .maybeSingle();

  if (!course) return null;

  const [tutorRes, adminRes, materiRes, tugasRes, enrollRes, anggotaRes] =
    await Promise.all([
      supabase
        .from("tutor")
        .select("id_tutor, auth_user_id, nm_tutor, kehlian, email")
        .eq("id_tutor", course.id_tutor)
        .maybeSingle(),
      course.id_admin
        ? supabase
            .from("admin")
            .select("id_admin, nm_admin, usrnm")
            .eq("id_admin", course.id_admin)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("materi")
        .select("id_mtr, id_krsus, jdl_mtr, tp_mtr, fl_mtr")
        .eq("id_krsus", id_krsus)
        .order("jdl_mtr", { ascending: true }),
      supabase
        .from("tugas")
        .select("id_tgs, id_krsus, jdl_tgs, deadline")
        .eq("id_krsus", id_krsus)
        .order("deadline", { ascending: true }),
      supabase
        .from("mendaftar")
        .select("id_agta, id_krsus, tgl_dftr, tgl_bkhir")
        .eq("id_krsus", id_krsus)
        .order("tgl_dftr", { ascending: false }),
      supabase.from("anggota").select("id_agta, nm_agta, email, status"),
    ]);

  const anggotaMap = new Map((anggotaRes.data ?? []).map((a) => [a.id_agta, a]));

  return {
    course,
    tutor: tutorRes.data,
    admin: adminRes.data,
    materials: materiRes.data ?? [],
    assignments: tugasRes.data ?? [],
    enrollments: (enrollRes.data ?? []).map((e) => ({
      ...e,
      anggotaName: anggotaMap.get(e.id_agta)?.nm_agta ?? "Anggota",
      anggotaEmail: anggotaMap.get(e.id_agta)?.email ?? "-",
      anggotaStatus: anggotaMap.get(e.id_agta)?.status ?? "aktif",
    })),
  };
}

export async function getTutorDashboardData(id_tutor: string) {
  const supabase = await createSupabaseServerClient();
  const { data: courses } = await supabase
    .from("kursus")
    .select("id_krsus, id_admin, id_tutor, nm_krsus")
    .eq("id_tutor", id_tutor)
    .order("nm_krsus", { ascending: true });

  const courseList = courses ?? [];
  const courseIds = courseList.map((c) => c.id_krsus);

  if (courseIds.length === 0) {
    return {
      courses: [] as Array<
        KursusRow & {
          totalMateri: number;
          totalTugas: number;
          totalPendaftar: number;
        }
      >,
      materials: [] as Array<MateriRow & { courseName: string }>,
      assignments: [] as Array<TugasRow & { courseName: string }>,
      enrollments: [] as Array<
        MendaftarRow & {
          courseName: string;
          anggotaName: string;
          anggotaEmail: string;
          anggotaStatus: string;
        }
      >,
      submissions: [] as Array<
        MengumpulkanTugasRow & {
          assignmentTitle: string;
          courseName: string;
          anggotaName: string;
          anggotaEmail: string;
          deadline: string;
        }
      >,
      dailyActivity: buildDailyActivitySeries([]),
      weeklyActivity: buildWeeklyActivitySeries([]),
    };
  }

  const [materiRes, tugasRes, enrollRes, anggotaRes] = await Promise.all([
    supabase
      .from("materi")
      .select("id_mtr, id_krsus, jdl_mtr, tp_mtr, fl_mtr")
      .in("id_krsus", courseIds)
      .order("jdl_mtr", { ascending: true }),
    supabase
      .from("tugas")
      .select("id_tgs, id_krsus, jdl_tgs, deadline")
      .in("id_krsus", courseIds)
      .order("deadline", { ascending: true }),
    supabase
      .from("mendaftar")
      .select("id_agta, id_krsus, tgl_dftr, tgl_bkhir")
      .in("id_krsus", courseIds)
      .order("tgl_dftr", { ascending: false }),
    supabase.from("anggota").select("id_agta, nm_agta, email, status"),
  ]);

  const materials = materiRes.data ?? [];
  const assignments = tugasRes.data ?? [];
  const enrollments = enrollRes.data ?? [];
  const anggotaMap = new Map((anggotaRes.data ?? []).map((a) => [a.id_agta, a]));
  const courseMap = new Map(courseList.map((c) => [c.id_krsus, c]));

  const assignmentIds = assignments.map((t) => t.id_tgs);
  const submissionsRes =
    assignmentIds.length > 0
      ? await supabase
          .from("mengumpulkan_tugas")
          .select("id_agta, id_tgs, fl_jwbn, nilai, tgl_kmpl")
          .in("id_tgs", assignmentIds)
          .order("tgl_kmpl", { ascending: false })
      : { data: [] as MengumpulkanTugasRow[] };

  const submissions = submissionsRes.data ?? [];
  const assignmentMap = new Map(assignments.map((t) => [t.id_tgs, t]));

  const materiCountMap = new Map<string, number>();
  for (const m of materials) {
    materiCountMap.set(m.id_krsus, (materiCountMap.get(m.id_krsus) ?? 0) + 1);
  }
  const tugasCountMap = new Map<string, number>();
  for (const t of assignments) {
    tugasCountMap.set(t.id_krsus, (tugasCountMap.get(t.id_krsus) ?? 0) + 1);
  }
  const enrollCountMap = new Map<string, number>();
  for (const e of enrollments) {
    enrollCountMap.set(e.id_krsus, (enrollCountMap.get(e.id_krsus) ?? 0) + 1);
  }

  const timestamps = submissions.map((s) => s.tgl_kmpl);

  return {
    courses: courseList.map((c) => ({
      ...c,
      totalMateri: materiCountMap.get(c.id_krsus) ?? 0,
      totalTugas: tugasCountMap.get(c.id_krsus) ?? 0,
      totalPendaftar: enrollCountMap.get(c.id_krsus) ?? 0,
    })),
    materials: materials.map((m) => ({
      ...m,
      courseName: courseMap.get(m.id_krsus)?.nm_krsus ?? "-",
    })),
    assignments: assignments.map((t) => ({
      ...t,
      courseName: courseMap.get(t.id_krsus)?.nm_krsus ?? "-",
    })),
    enrollments: enrollments.map((e) => {
      const agta = anggotaMap.get(e.id_agta);
      return {
        ...e,
        courseName: courseMap.get(e.id_krsus)?.nm_krsus ?? "-",
        anggotaName: agta?.nm_agta ?? "Anggota",
        anggotaEmail: agta?.email ?? "-",
        anggotaStatus: agta?.status ?? "aktif",
      };
    }),
    submissions: submissions.map((s) => {
      const tgs = assignmentMap.get(s.id_tgs);
      const agta = anggotaMap.get(s.id_agta);
      const crs = tgs ? courseMap.get(tgs.id_krsus) : undefined;
      return {
        ...s,
        assignmentTitle: tgs?.jdl_tgs ?? "-",
        courseName: crs?.nm_krsus ?? "-",
        anggotaName: agta?.nm_agta ?? "Anggota",
        anggotaEmail: agta?.email ?? "-",
        deadline: tgs?.deadline ?? "",
      };
    }),
    dailyActivity: buildDailyActivitySeries(timestamps),
    weeklyActivity: buildWeeklyActivitySeries(timestamps),
  };
}

export async function getAnggotaDashboardData(id_agta: string) {
  const supabase = await createSupabaseServerClient();

  const [
    verifiedCoursesRes,
    tutorsRes,
    enrollmentsRes,
    materialsRes,
    assignmentsRes,
    submissionsRes,
  ] = await Promise.all([
    supabase
      .from("kursus")
      .select("id_krsus, id_admin, id_tutor, nm_krsus")
      .not("id_admin", "is", null)
      .order("nm_krsus", { ascending: true }),
    supabase.from("tutor").select("id_tutor, nm_tutor, kehlian"),
    supabase
      .from("mendaftar")
      .select("id_agta, id_krsus, tgl_dftr, tgl_bkhir")
      .eq("id_agta", id_agta)
      .order("tgl_dftr", { ascending: false }),
    supabase
      .from("materi")
      .select("id_mtr, id_krsus, jdl_mtr, tp_mtr, fl_mtr")
      .order("jdl_mtr", { ascending: true }),
    supabase
      .from("tugas")
      .select("id_tgs, id_krsus, jdl_tgs, deadline")
      .order("deadline", { ascending: true }),
    supabase
      .from("mengumpulkan_tugas")
      .select("id_agta, id_tgs, fl_jwbn, nilai, tgl_kmpl")
      .eq("id_agta", id_agta)
      .order("tgl_kmpl", { ascending: false }),
  ]);

  const verifiedCourses = verifiedCoursesRes.data ?? [];
  const tutorMap = new Map((tutorsRes.data ?? []).map((t) => [t.id_tutor, t]));
  const enrollments = enrollmentsRes.data ?? [];
  const enrolledCourseIds = new Set(enrollments.map((e) => e.id_krsus));
  const courseMap = new Map(verifiedCourses.map((c) => [c.id_krsus, c]));

  const materials = (materialsRes.data ?? []).filter((m) =>
    enrolledCourseIds.has(m.id_krsus),
  );
  const assignments = (assignmentsRes.data ?? []).filter((t) =>
    enrolledCourseIds.has(t.id_krsus),
  );
  const submissions = submissionsRes.data ?? [];
  const submissionMap = new Map(submissions.map((s) => [s.id_tgs, s]));

  const catalogCourses = verifiedCourses.map((c) => {
    const tutor = tutorMap.get(c.id_tutor);
    return {
      ...c,
      tutorName: tutor?.nm_tutor ?? "Tutor",
      tutorExpertise: tutor?.kehlian ?? "-",
      isEnrolled: enrolledCourseIds.has(c.id_krsus),
    };
  });

  const enrolledCourses = enrollments.map((e) => {
    const course = courseMap.get(e.id_krsus);
    const tutor = course ? tutorMap.get(course.id_tutor) : undefined;
    const courseAssignments = assignments.filter((a) => a.id_krsus === e.id_krsus);
    const submittedCount = courseAssignments.filter((a) =>
      submissionMap.has(a.id_tgs),
    ).length;
    const progressPercent =
      courseAssignments.length > 0
        ? Math.round((submittedCount / courseAssignments.length) * 100)
        : 0;

    return {
      ...e,
      nm_krsus: course?.nm_krsus ?? "Kursus",
      tutorName: tutor?.nm_tutor ?? "Tutor",
      tutorExpertise: tutor?.kehlian ?? "-",
      totalMateri: materials.filter((m) => m.id_krsus === e.id_krsus).length,
      totalTugas: courseAssignments.length,
      submittedCount,
      progressPercent,
    };
  });

  const enrichedMaterials = materials.map((m) => ({
    ...m,
    courseName: courseMap.get(m.id_krsus)?.nm_krsus ?? "-",
  }));

  const enrichedAssignments = assignments.map((t) => ({
    ...t,
    courseName: courseMap.get(t.id_krsus)?.nm_krsus ?? "-",
    submission: submissionMap.get(t.id_tgs) ?? null,
  }));

  const gradedCount = submissions.filter((s) => s.nilai !== null).length;
  const waitingReviewCount = submissions.length - gradedCount;
  const remainingCount = Math.max(0, assignments.length - submissions.length);
  const timestamps = submissions.map((s) => s.tgl_kmpl);

  return {
    catalogCourses,
    enrolledCourses,
    materials: enrichedMaterials,
    assignments: enrichedAssignments,
    submissions,
    gradedCount,
    waitingReviewCount,
    remainingCount,
    dailyActivity: buildDailyActivitySeries(timestamps),
    weeklyActivity: buildWeeklyActivitySeries(timestamps),
  };
}
