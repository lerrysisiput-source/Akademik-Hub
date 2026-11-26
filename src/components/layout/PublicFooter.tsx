import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-subtle">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-semibold text-ink">AkademiHub</p>
          <p className="mt-0.5 text-xs">
            Platform pembelajaran berbasis peran dengan Next.js, TypeScript, dan
            Supabase PostgreSQL.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <Link href="/" className="hover:text-ink">
            Beranda
          </Link>
          <Link href="/about" className="hover:text-ink">
            Tentang Platform
          </Link>
          <Link href="/login" className="hover:text-ink">
            Masuk
          </Link>
          <Link href="/register" className="hover:text-ink">
            Daftar Akun
          </Link>
        </div>
      </div>
    </footer>
  );
}
