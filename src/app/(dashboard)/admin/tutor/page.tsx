import type { Metadata } from "next";
import { AdminTutorManager } from "@/features/admin/components/AdminTutorManager";
import { getAdminTutors } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Manajemen Tutor",
};

interface AdminTutorPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminTutorPage({
  searchParams,
}: AdminTutorPageProps) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q : "";
  const tutors = await getAdminTutors(q);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Admin | Pengguna
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Manajemen Tutor
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Tambah, perbarui, atau hapus akun Tutor beserta bidang keahliannya.
        </p>
      </div>

      <search>
        <form method="GET" className="flex flex-wrap gap-2">
          <label htmlFor="search-tutor" className="sr-only">
            Cari nama, keahlian, atau email tutor
          </label>
          <input
            id="search-tutor"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari nama, keahlian, atau email tutor..."
            className="min-h-[44px] w-full max-w-sm rounded-xl border border-border bg-canvas px-3.5 py-2 text-base text-ink sm:text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Cari
          </button>
        </form>
      </search>

      <AdminTutorManager tutors={tutors} />
    </div>
  );
}
