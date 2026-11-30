import type { ReactNode } from "react";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { AvatarUploadPanel } from "@/features/profil/components/AvatarUploadPanel";
import { getInitials } from "@/utils/format";

export interface ProfileSummaryMetric {
  label: string;
  value: string | number;
}

interface ProfileShellProps {
  roleHeading: string;
  userName: string;
  subtitle: string;
  email: string;
  badgeLabel: string;
  badgeTone: BadgeTone;
  avatarUrl: string | null;
  avatarDisabled?: boolean;
  metrics: ProfileSummaryMetric[];
  formSlot: ReactNode;
}

const metricStyles = [
  "bg-indigo-100",
  "bg-emerald-100",
  "bg-amber-100",
  "bg-rose-100",
];

export function ProfileShell({
  roleHeading,
  userName,
  subtitle,
  email,
  badgeLabel,
  badgeTone,
  avatarUrl,
  avatarDisabled = false,
  metrics,
  formSlot,
}: ProfileShellProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header identitas */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-br from-indigo-50 via-white to-amber-50 p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-100/60"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={`Foto profil ${userName}`}
              width={96}
              height={96}
              className="h-24 w-24 shrink-0 rounded-3xl border-4 border-white bg-white object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border-4 border-white bg-linear-to-br from-indigo-500 to-violet-500 text-3xl font-bold text-white shadow-lg">
              {getInitials(userName)}
            </div>
          )}

          <div className="min-w-0">
            <p className="inline-flex rounded-full bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent ring-1 ring-indigo-100">
              {roleHeading}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {userName}
              </h1>
              <StatusBadge label={badgeLabel} tone={badgeTone} />
            </div>
            <p className="mt-1 break-words text-sm text-ink-muted">
              {subtitle} | {email}
            </p>
          </div>
        </div>
      </section>

      {/* Ringkasan angka */}
      <section
        aria-label="Ringkasan aktivitas akun"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {metrics.map((metric, index) => (
          <div
            key={metric.label}
            className={`rounded-3xl p-5 ${metricStyles[index % metricStyles.length]}`}
          >
            <p className="text-3xl font-bold text-ink tabular-nums">
              {metric.value}
            </p>
            <p className="mt-0.5 text-sm font-medium text-ink">
              {metric.label}
            </p>
          </div>
        ))}
      </section>

      {/* Dua kolom */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-5">
          <AvatarUploadPanel
            userName={userName}
            currentAvatarUrl={avatarUrl}
            disabled={avatarDisabled}
          />

          <section className="rounded-3xl bg-indigo-50 p-5">
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl"
                aria-hidden="true"
              >
                🔐
              </span>
              <h2 className="text-sm font-semibold text-ink">Keamanan Akun</h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Demi keamanan akun, email yang digunakan saat mendaftar
              tidak dapat diubah. Jika perlu menggunakan email berbeda,
              Anda dapat membuat akun baru. Data profil lain bisa 
              diperbarui kapan saja lalu disimpan.
            </p>
          </section>
        </div>

        <div className="lg:col-span-7">{formSlot}</div>
      </div>
    </div>
  );
}