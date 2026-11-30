import type { Metadata } from "next";
import { AdminAnggotaManager } from "@/features/admin/components/AdminAnggotaManager";
import { getAdminAnggota } from "@/services/dashboard.service";

export const metadata: Metadata = {
  title: "Manajemen Anggota",
};

interface AdminAnggotaPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminAnggotaPage({
  searchParams,
}: AdminAnggotaPageProps) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q : "";
  const anggotaList = await getAdminAnggota(q);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Admin | Pengguna
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
          Manajemen Anggota
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Tambah, ubah status kepesertaan, atau hapus akun Anggota.
        </p>
      </div>

      <search>
        <form method="GET" className="flex flex-wrap gap-2">
          <label htmlFor="search-anggota" className="sr-only">
            Cari nama, email, atau status anggota
          </label>
          <input
            id="search-anggota"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari nama, email, atau status..."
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

      <AdminAnggotaManager anggotaList={anggotaList} />
    </div>
  );
}
