import Link from "next/link";
import type { ReactNode } from "react";
import { LearningIllustration } from "@/components/illustrations/LearningIllustration";

interface AuthShellProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  switchHref: string;
  switchLabel: string;
}

export function AuthShell({
  children,
  title,
  subtitle,
  switchHref,
  switchLabel,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-accent">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10"
        aria-hidden="true"
      />

      <header className="relative z-10">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-bold text-accent">
              AH
            </span>
            <span>AkademiHub</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/about"
              className="min-h-[44px] inline-flex items-center rounded-xl px-3 text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              Tentang
            </Link>
            <Link
              href={switchHref}
              className="min-h-[44px] inline-flex items-center rounded-xl border border-white/40 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              {switchLabel}
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-8 pt-2 sm:px-6 lg:py-10">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-indigo-950/30 lg:grid-cols-2">
          {/* Ilustrasi */}
          <section className="relative flex flex-col items-center justify-center bg-white px-6 pb-16 pt-8 text-center lg:px-10 lg:py-12 lg:pr-16">
            <LearningIllustration className="relative w-full max-w-[13rem] sm:max-w-xs lg:max-w-sm" />
            <h2 className="relative mt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {title}
            </h2>
            <p className="relative mt-1.5 max-w-xs text-sm leading-relaxed text-ink-muted">
              {subtitle}
            </p>
          </section>

          {/* Form */}
                    <section className="relative z-10 -mt-10 flex items-center justify-center rounded-t-[2rem] bg-indigo-50 px-3 pb-6 pt-6 sm:px-6 lg:-ml-10 lg:mt-0 lg:rounded-l-[3rem] lg:rounded-tr-none lg:p-6 lg:pl-12">
            <div className="flex w-full justify-center">{children}</div>
          </section>
        </div>
      </main>
    </div>
  );
}