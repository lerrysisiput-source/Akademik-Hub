export interface BreakdownSegment {
  label: string;
  count: number;
  tone: "emerald" | "indigo" | "neutral";
}

interface BreakdownBarProps {
  title: string;
  segments: BreakdownSegment[];
}

const segmentBg: Record<BreakdownSegment["tone"], string> = {
  emerald: "bg-emerald-500",
  indigo: "bg-accent",
  neutral: "bg-slate-200",
};

const dotBg: Record<BreakdownSegment["tone"], string> = {
  emerald: "bg-emerald-500",
  indigo: "bg-accent",
  neutral: "bg-slate-400",
};

export function BreakdownBar({ title, segments }: BreakdownBarProps) {
  const total = segments.reduce((sum, s) => sum + s.count, 0);

  return (
    <section className="rounded-2xl border border-border bg-canvas p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <span className="text-xs font-medium text-ink-muted tabular-nums">
          Total: {total}
        </span>
      </div>

      <div className="mt-4 flex h-7 w-full overflow-hidden rounded-lg border border-border bg-subtle">
        {total === 0 ? (
          <div className="h-full w-full bg-hatched-bar" />
        ) : (
          segments.map((seg) => {
            const pct = (seg.count / total) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={seg.label}
                style={{ width: `${pct}%` }}
                className={`h-full ${segmentBg[seg.tone]}`}
                title={`${seg.label}: ${seg.count}`}
              />
            );
          })
        )}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-muted">
        {segments.map((seg) => (
          <li key={seg.label} className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${dotBg[seg.tone]}`}
              aria-hidden="true"
            />
            <span>
              {seg.label} (<strong className="text-ink tabular-nums">{seg.count}</strong>)
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
