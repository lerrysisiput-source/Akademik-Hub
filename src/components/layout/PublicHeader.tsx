import Link from "next/link";
import type { AuthUserProfile } from "@/types/database";
import { getDashboardPathByRole } from "@/services/auth.service";

interface PublicHeaderProps {
  session: AuthUserProfile | null;
  currentPath: "/" | "/about";
}

export function PublicHeader({ session, currentPath }: PublicHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-ink"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
              AH
            </span>
            <span>AkademiHub</span>
          </Link>

          <nav aria-label="Navigasi publik" className="hidden items-center gap-1 sm:flex">
            <Link
              href="/"
              aria-current={currentPath === "/" ? "page" : undefined}
              className={`min-h-[40px] inline-flex items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                currentPath === "/"
                  ? "bg-subtle text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Beranda
            </Link>
            <Link
              href="/about"
              aria-current={currentPath === "/about" ? "page" : undefined}
              className={`min-h-[40px] inline-flex items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                currentPath === "/about"
                  ? "bg-subtle text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Tentang Platform
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/about"
            className="min-h-[44px] inline-flex items-center rounded-xl px-3 text-sm font-medium text-ink-muted hover:text-ink sm:hidden"
          >
            Tentang
          </Link>
          {session ? (
            <Link
              href={getDashboardPathByRole(session.role)}
              className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Dashboard ({session.role})
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="min-h-[44px] inline-flex items-center rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:bg-subtle"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="min-h-[44px] inline-flex items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
