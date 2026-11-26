import type { Metadata } from "next";
import Link from "next/link";
import { KursusForm } from "@/features/tutor/components/KursusForm";

export const metadata: Metadata = {
  title: "Tambah Kursus",
};

export default function TutorTambahKursusPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/tutor/kursus"
          className="text-xs font-semibold text-accent hover:underline"
        >
          &lt;- Kembali ke Kursus Saya
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
          Tambah Kursus Baru
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kursus baru akan berstatus menunggu verifikasi (`id_admin = NULL`)
          hingga disetujui oleh Admin.
        </p>
      </div>

      <KursusForm mode="create" />
    </div>
  );
}
