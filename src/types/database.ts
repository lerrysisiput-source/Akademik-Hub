export type UserRole = "admin" | "tutor" | "anggota";

export type AnggotaStatus =
  | "aktif"
  | "nonaktif"
  | "mahasiswa"
  | "pelajar"
  | "umum";

export type MateriTipe =
  | "pdf"
  | "video"
  | "dokumen"
  | "presentasi"
  | "tautan";

/** Hasil RPC admin_overview_stats() (migration 0006). */
export type AdminOverviewStats = {
  total_tutor: number;
  total_anggota: number;
  total_kursus: number;
  verified_kursus: number;
  total_pendaftaran: number;
  total_pengumpulan: number;
  graded_pengumpulan: number;
  course_counts: Array<{
    id_krsus: string;
    total_materi: number;
    total_tugas: number;
    total_pendaftar: number;
  }>;
  /** Aktivitas harian 28 hari terakhir (UTC). */
  activity: Array<{ day: string; count: number }>;
};

export type AdminRow = {
  id_admin: string;
  auth_user_id: string;
  nm_admin: string;
  usrnm: string;
};

export type TutorRow = {
  id_tutor: string;
  auth_user_id: string;
  nm_tutor: string;
  kehlian: string;
  email: string;
};

export type AnggotaRow = {
  id_agta: string;
  auth_user_id: string;
  nm_agta: string;
  status: AnggotaStatus;
  email: string;
};

export type KursusRow = {
  id_krsus: string;
  id_admin: string | null;
  id_tutor: string;
  nm_krsus: string;
};

export type MateriRow = {
  id_mtr: string;
  id_krsus: string;
  jdl_mtr: string;
  tp_mtr: MateriTipe;
  fl_mtr: string;
};

export type TugasRow = {
  id_tgs: string;
  id_krsus: string;
  jdl_tgs: string;
  deadline: string;
};

export type MendaftarRow = {
  id_agta: string;
  id_krsus: string;
  tgl_dftr: string;
  tgl_bkhir: string | null;
};

export type MengumpulkanTugasRow = {
  id_agta: string;
  id_tgs: string;
  fl_jwbn: string;
  nilai: number | null;
  tgl_kmpl: string;
};

export type PublicVerifiedCourse = {
  id_krsus: string;
  nm_krsus: string;
  nm_tutor: string;
  kehlian: string;
  total_materi: number;
  total_tugas: number;
};

export type AuthUserProfile =
  | {
      role: "admin";
      authUserId: string;
      email: string;
      avatarUrl: string | null;
      profile: AdminRow;
    }
  | {
      role: "tutor";
      authUserId: string;
      email: string;
      avatarUrl: string | null;
      profile: TutorRow;
    }
  | {
      role: "anggota";
      authUserId: string;
      email: string;
      avatarUrl: string | null;
      profile: AnggotaRow;
    };

export type Database = {
  public: {
    Tables: {
      admin: {
        Row: AdminRow;
        Insert: {
          id_admin?: string;
          auth_user_id: string;
          nm_admin: string;
          usrnm: string;
        };
        Update: {
          id_admin?: string;
          auth_user_id?: string;
          nm_admin?: string;
          usrnm?: string;
        };
        Relationships: [];
      };
      tutor: {
        Row: TutorRow;
        Insert: {
          id_tutor?: string;
          auth_user_id: string;
          nm_tutor: string;
          kehlian: string;
          email: string;
        };
        Update: {
          id_tutor?: string;
          auth_user_id?: string;
          nm_tutor?: string;
          kehlian?: string;
          email?: string;
        };
        Relationships: [];
      };
      anggota: {
        Row: AnggotaRow;
        Insert: {
          id_agta?: string;
          auth_user_id: string;
          nm_agta: string;
          status?: AnggotaStatus;
          email: string;
        };
        Update: {
          id_agta?: string;
          auth_user_id?: string;
          nm_agta?: string;
          status?: AnggotaStatus;
          email?: string;
        };
        Relationships: [];
      };
      kursus: {
        Row: KursusRow;
        Insert: {
          id_krsus?: string;
          id_admin?: string | null;
          id_tutor: string;
          nm_krsus: string;
        };
        Update: {
          id_krsus?: string;
          id_admin?: string | null;
          id_tutor?: string;
          nm_krsus?: string;
        };
        Relationships: [
          {
            foreignKeyName: "kursus_id_admin_fkey";
            columns: ["id_admin"];
            isOneToOne: false;
            referencedRelation: "admin";
            referencedColumns: ["id_admin"];
          },
          {
            foreignKeyName: "kursus_id_tutor_fkey";
            columns: ["id_tutor"];
            isOneToOne: false;
            referencedRelation: "tutor";
            referencedColumns: ["id_tutor"];
          },
        ];
      };
      materi: {
        Row: MateriRow;
        Insert: {
          id_mtr?: string;
          id_krsus: string;
          jdl_mtr: string;
          tp_mtr: MateriTipe;
          fl_mtr: string;
        };
        Update: {
          id_mtr?: string;
          id_krsus?: string;
          jdl_mtr?: string;
          tp_mtr?: MateriTipe;
          fl_mtr?: string;
        };
        Relationships: [
          {
            foreignKeyName: "materi_id_krsus_fkey";
            columns: ["id_krsus"];
            isOneToOne: false;
            referencedRelation: "kursus";
            referencedColumns: ["id_krsus"];
          },
        ];
      };
      tugas: {
        Row: TugasRow;
        Insert: {
          id_tgs?: string;
          id_krsus: string;
          jdl_tgs: string;
          deadline: string;
        };
        Update: {
          id_tgs?: string;
          id_krsus?: string;
          jdl_tgs?: string;
          deadline?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tugas_id_krsus_fkey";
            columns: ["id_krsus"];
            isOneToOne: false;
            referencedRelation: "kursus";
            referencedColumns: ["id_krsus"];
          },
        ];
      };
      mendaftar: {
        Row: MendaftarRow;
        Insert: {
          id_agta: string;
          id_krsus: string;
          tgl_dftr?: string;
          tgl_bkhir?: string | null;
        };
        Update: {
          id_agta?: string;
          id_krsus?: string;
          tgl_dftr?: string;
          tgl_bkhir?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "mendaftar_id_agta_fkey";
            columns: ["id_agta"];
            isOneToOne: false;
            referencedRelation: "anggota";
            referencedColumns: ["id_agta"];
          },
          {
            foreignKeyName: "mendaftar_id_krsus_fkey";
            columns: ["id_krsus"];
            isOneToOne: false;
            referencedRelation: "kursus";
            referencedColumns: ["id_krsus"];
          },
        ];
      };
      mengumpulkan_tugas: {
        Row: MengumpulkanTugasRow;
        Insert: {
          id_agta: string;
          id_tgs: string;
          fl_jwbn: string;
          nilai?: number | null;
          tgl_kmpl?: string;
        };
        Update: {
          id_agta?: string;
          id_tgs?: string;
          fl_jwbn?: string;
          nilai?: number | null;
          tgl_kmpl?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mengumpulkan_tugas_id_agta_fkey";
            columns: ["id_agta"];
            isOneToOne: false;
            referencedRelation: "anggota";
            referencedColumns: ["id_agta"];
          },
          {
            foreignKeyName: "mengumpulkan_tugas_id_tgs_fkey";
            columns: ["id_tgs"];
            isOneToOne: false;
            referencedRelation: "tugas";
            referencedColumns: ["id_tgs"];
          },
        ];
      };
    };
    Views: {
      // Data publik tutor (tanpa email); lihat supabase/migrations/0005_*.sql
      tutor_public: {
        Row: Pick<TutorRow, "id_tutor" | "nm_tutor" | "kehlian">;
        Relationships: [];
      };
    };
    Functions: {
      get_admin_login_email: {
        Args: { p_usrnm: string };
        Returns: string | null;
      };
      get_public_verified_courses: {
        Args: Record<string, never>;
        Returns: PublicVerifiedCourse[];
      };
      admin_overview_stats: {
        Args: Record<string, never>;
        Returns: AdminOverviewStats;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
