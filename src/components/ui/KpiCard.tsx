import Link from "next/link";
import type { ReactNode } from "react";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  badgeText?: string;
  badgeTone?: "success" | "neutral" | "warning";
  progressPercent?: number;
  progressLabel?: string;
  href?: string;
  linkLabel?: string;
}

export function KpiCard({
  title,
  value,
  icon,
  badgeText,
  badgeTone = "neutral",
  progressPercent,
  progressLabel,
  href,
  linkLabel,
}: KpiCardProps) {
  const badgeColor =
    badgeTone === "success"
      ? "text-emerald-700"
      : badgeTone === "warning"
        ? "text-amber-700"
        : "text-ink-muted";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-ink-muted">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-subtle text-ink">
              {icon}
            </span>
            <span>{title}</span>
          </div>
          {badgeText ? (
            <span className={`text-xs font-medium ${badgeColor}`}>
              {badgeText}
            </span>
          ) : null}
        </div>

        <p className="mt-4 text-3xl font-bold tracking-tight text-ink tabular-nums">
          {value}
        </p>
      </div>

      {typeof progressPercent === "number" ? (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-ink-muted">{progressLabel ?? "Progres"}</span>
            <span className="font-semibold text-ink tabular-nums">
              {Math.max(0, Math.min(100, Math.round(progressPercent)))}%
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.max(0, Math.min(100, Math.round(progressPercent)))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={progressLabel ?? title}
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300"
              style={{
                width: `${Math.max(0, Math.min(100, progressPercent))}%`,
              }}
            />
          </div>
        </div>
      ) : href && linkLabel ? (
        <div className="mt-4">
          <Link
            href={href}
            className="inline-flex min-h-[36px] w-full items-center justify-between rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-muted"
          >
            <span>{linkLabel}</span>
            <span aria-hidden="true">-&gt;</span>
          </Link>
        </div>
      ) : null}
    </article>
  );
}
