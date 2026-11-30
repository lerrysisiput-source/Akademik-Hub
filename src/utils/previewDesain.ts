// Ubah ke true HANYA untuk melihat tampilan dengan data contoh. Data tidak menyentuh database.
export const PREVIEW_DESAIN = false;

const iso = (days: number) =>
  new Date(Date.now() + days * 86400000).toISOString();

export const mockCatalog = [
  { id_krsus: 1, nm_krsus: "Sistem Basis Data", tutorName: "Rina Putri", tutorExpertise: "Basis Data", isEnrolled: true },
  { id_krsus: 2, nm_krsus: "Pemrograman Web", tutorName: "Bima Santoso", tutorExpertise: "Web Development", isEnrolled: true },
  { id_krsus: 3, nm_krsus: "Jaringan Komputer", tutorName: "Sari Wulandari", tutorExpertise: "Jaringan", isEnrolled: false },
  { id_krsus: 4, nm_krsus: "Statistika Dasar", tutorName: "Andi Pratama", tutorExpertise: "Statistika", isEnrolled: false },
];

export const mockEnrolled = [
  { id_krsus: 1, nm_krsus: "Sistem Basis Data", tutorName: "Rina Putri", tgl_dftr: iso(-20), submittedCount: 3, totalTugas: 4, progressPercent: 75, totalMateri: 6 },
  { id_krsus: 2, nm_krsus: "Pemrograman Web", tutorName: "Bima Santoso", tgl_dftr: iso(-10), submittedCount: 1, totalTugas: 3, progressPercent: 33, totalMateri: 4 },
];

export const mockAssignments = [
  { id_tgs: 1, jdl_tgs: "Rancang ERD Perpustakaan", courseName: "Sistem Basis Data", deadline: iso(-5), submission: { nilai: 88, tgl_kmpl: iso(-7) } },
  { id_tgs: 2, jdl_tgs: "Normalisasi Tabel", courseName: "Sistem Basis Data", deadline: iso(-1), submission: { nilai: null, tgl_kmpl: iso(-2) } },
  { id_tgs: 3, jdl_tgs: "Query SQL Dasar", courseName: "Sistem Basis Data", deadline: iso(2), submission: null },
  { id_tgs: 4, jdl_tgs: "Landing Page Statis", courseName: "Pemrograman Web", deadline: iso(6), submission: null },
  { id_tgs: 5, jdl_tgs: "Form Validasi JavaScript", courseName: "Pemrograman Web", deadline: iso(-3), submission: { nilai: 72, tgl_kmpl: iso(-4) } },
];

export const mockMaterials = [
  { id_mtr: 1, jdl_mtr: "Pengantar Basis Data", courseName: "Sistem Basis Data", tp_mtr: "pdf", fl_mtr: "https://example.com/a.pdf" },
  { id_mtr: 2, jdl_mtr: "Model ER dan Notasi Chen", courseName: "Sistem Basis Data", tp_mtr: "video", fl_mtr: "https://example.com/b" },
  { id_mtr: 3, jdl_mtr: "Normalisasi 1NF sampai 3NF", courseName: "Sistem Basis Data", tp_mtr: "pdf", fl_mtr: "https://example.com/c.pdf" },
  { id_mtr: 4, jdl_mtr: "HTML dan CSS Dasar", courseName: "Pemrograman Web", tp_mtr: "pdf", fl_mtr: "https://example.com/d.pdf" },
  { id_mtr: 5, jdl_mtr: "Referensi MDN", courseName: "Pemrograman Web", tp_mtr: "tautan", fl_mtr: "https://developer.mozilla.org" },
];

export const mockTutorCourses = [
  { id_krsus: 1, nm_krsus: "Sistem Basis Data", id_admin: "admin-1", totalMateri: 6, totalTugas: 4, totalPendaftar: 12 },
  { id_krsus: 2, nm_krsus: "Pemrograman Web", id_admin: null, totalMateri: 4, totalTugas: 3, totalPendaftar: 0 },
];

export const mockTutorMaterials = [
  { id_mtr: 1, jdl_mtr: "Pengantar Basis Data", courseName: "Sistem Basis Data", tp_mtr: "pdf", fl_mtr: "https://example.com/a.pdf" },
  { id_mtr: 2, jdl_mtr: "Model ER dan Notasi Chen", courseName: "Sistem Basis Data", tp_mtr: "video", fl_mtr: "https://example.com/b" },
  { id_mtr: 3, jdl_mtr: "HTML dan CSS Dasar", courseName: "Pemrograman Web", tp_mtr: "pdf", fl_mtr: "https://example.com/c.pdf" },
  { id_mtr: 4, jdl_mtr: "Referensi MDN", courseName: "Pemrograman Web", tp_mtr: "tautan", fl_mtr: "https://developer.mozilla.org" },
];

export const mockTutorAssignments = [
  { id_tgs: 1, jdl_tgs: "Query SQL Dasar", courseName: "Sistem Basis Data", deadline: iso(1) },
  { id_tgs: 2, jdl_tgs: "Landing Page Statis", courseName: "Pemrograman Web", deadline: iso(4) },
  { id_tgs: 3, jdl_tgs: "Normalisasi Tabel", courseName: "Sistem Basis Data", deadline: iso(9) },
  { id_tgs: 4, jdl_tgs: "Rancang ERD", courseName: "Sistem Basis Data", deadline: iso(-6) },
];

export const mockTutorSubmissions = [
  { id_agta: 1, id_tgs: 4, nilai: 88, anggotaName: "Andre Maulana", assignmentTitle: "Rancang ERD" },
  { id_agta: 2, id_tgs: 4, nilai: 76, anggotaName: "Siti Kumala", assignmentTitle: "Rancang ERD" },
  { id_agta: 3, id_tgs: 1, nilai: null, anggotaName: "Raditya Rizqi", assignmentTitle: "Query SQL Dasar" },
  { id_agta: 4, id_tgs: 1, nilai: null, anggotaName: "Dewi Lestari", assignmentTitle: "Query SQL Dasar" },
  { id_agta: 5, id_tgs: 1, nilai: null, anggotaName: "Bima Santoso", assignmentTitle: "Query SQL Dasar" },
];

export const mockAdminCourses = [
  { id_krsus: 1, nm_krsus: "Sistem Basis Data", id_admin: "admin-1", adminName: "Admin Utama", tutorName: "Rina Putri", tutorExpertise: "Basis Data", totalMateri: 6, totalTugas: 4, totalPendaftar: 12 },
  { id_krsus: 2, nm_krsus: "Pemrograman Web", id_admin: null, adminName: null, tutorName: "Bima Santoso", tutorExpertise: "Web Development", totalMateri: 4, totalTugas: 3, totalPendaftar: 0 },
  { id_krsus: 3, nm_krsus: "Jaringan Komputer", id_admin: null, adminName: null, tutorName: "Sari Wulandari", tutorExpertise: "Jaringan", totalMateri: 0, totalTugas: 0, totalPendaftar: 0 },
  { id_krsus: 4, nm_krsus: "Statistika Dasar", id_admin: "admin-1", adminName: "Admin Utama", tutorName: "Andi Pratama", tutorExpertise: "Statistika", totalMateri: 8, totalTugas: 5, totalPendaftar: 9 },
];