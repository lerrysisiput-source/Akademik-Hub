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
      {/* Header Identitas Profil */}
      <section className="overflow-hidden rounded-2xl border border-border bg-canvas">
        <div className="h-20 border-b border-border bg-subtle px-6 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            {roleHeading}
          </p>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={`Foto profil ${userName}`}
                  width={84}
                  height={84}
                  className="h-[84px] w-[84px] shrink-0 rounded-2xl border-4 border-canvas bg-canvas object-cover"
                />
              ) : (
                <div className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-2xl border-4 border-canvas bg-accent text-2xl font-bold text-white">
                  {getInitials(userName)}
                </div>
              )}

              <div className="pb-0.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold tracking-tight text-ink">
                    {userName}
                  </h1>
                  <StatusBadge label={badgeLabel} tone={badgeTone} />
                </div>
                <p className="mt-1 text-sm text-ink-muted">
                  {subtitle} | {email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid 2 Kolom Asimetris (5:7) */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-5">
          <AvatarUploadPanel
            userName={userName}
            currentAvatarUrl={avatarUrl}
            disabled={avatarDisabled}
          />

          <section className="rounded-2xl border border-border bg-canvas p-5">
            <h2 className="text-sm font-semibold text-ink">
              Ringkasan Aktivitas Akun
            </h2>
            <dl className="mt-4 divide-y divide-border">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <dt className="text-ink-muted">{metric.label}</dt>
                  <dd className="font-semibold text-ink tabular-nums">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-7">
          {formSlot}

          <section className="rounded-2xl border border-border bg-subtle p-5">
            <h2 className="text-sm font-semibold text-ink">
              Keamanan &amp; Kredensial
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Alamat email terhubung langsung dengan autentikasi Supabase Auth
              sebagai identitas masuk akun Anda. Perubahan data profil di atas
              langsung disinkronkan ke portal pembelajaran.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
