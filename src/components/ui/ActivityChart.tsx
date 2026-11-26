"use client";

import { useState } from "react";

export interface ActivityPoint {
  label: string;
  count: number;
}

interface ActivityChartProps {
  title: string;
  unitLabel: string;
  dailyData: ActivityPoint[];
  weeklyData: ActivityPoint[];
}

export function ActivityChart({
  title,
  unitLabel,
  dailyData,
  weeklyData,
}: ActivityChartProps) {
  const [range, setRange] = useState<"daily" | "weekly">("daily");
  const activeSeries = range === "daily" ? dailyData : weeklyData;

  const maxCount = Math.max(...activeSeries.map((d) => d.count), 1);
  const peakIndex = activeSeries.reduce(
    (bestIdx, item, idx, arr) =>
      item.count > (arr[bestIdx]?.count ?? -1) ? idx : bestIdx,
    0,
  );

  const [selectedIndex, setSelectedIndex] = useState<number>(peakIndex);
  const effectiveIndex =
    selectedIndex >= 0 && selectedIndex < activeSeries.length
      ? selectedIndex
      : peakIndex;
  const highlightedPoint = activeSeries[effectiveIndex];

  return (
    <section
      aria-labelledby="activity-chart-heading"
      className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="activity-chart-heading"
            className="text-base font-semibold text-ink"
          >
            {title}
          </h2>
          {highlightedPoint ? (
            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
              {highlightedPoint.label}:{" "}
              <span className="font-semibold text-ink">
                {highlightedPoint.count} {unitLabel}
              </span>
            </p>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Rentang waktu aktivitas"
          className="inline-flex rounded-xl border border-border bg-subtle p-1"
        >
          <button
            type="button"
            aria-pressed={range === "daily"}
            onClick={() => {
              setRange("daily");
              setSelectedIndex(0);
            }}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors ${
              range === "daily"
                ? "border border-border bg-canvas text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            7 Hari
          </button>
          <button
            type="button"
            aria-pressed={range === "weekly"}
            onClick={() => {
              setRange("weekly");
              setSelectedIndex(0);
            }}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors ${
              range === "weekly"
                ? "border border-border bg-canvas text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            4 Minggu
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-7 items-end gap-2 sm:gap-3">
        {activeSeries.map((point, index) => {
          const isSelected = index === effectiveIndex;
          const heightPercent =
            point.count === 0
              ? 10
              : Math.max(18, Math.round((point.count / maxCount) * 100));

          return (
            <div key={point.label} className="flex flex-col items-center gap-2">
              <div className="relative flex h-40 w-full items-end justify-center">
                {isSelected ? (
                  <span className="absolute -top-2 z-10 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[11px] font-semibold text-white tabular-nums">
                    {point.count} {unitLabel}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`${point.label}: ${point.count} ${unitLabel}`}
                  aria-pressed={isSelected}
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full max-w-[44px] rounded-t-xl border transition-colors ${
                    isSelected
                      ? "border-accent bg-accent"
                      : "border-border bg-hatched-bar hover:border-slate-300"
                  }`}
                />
              </div>
              <span
                className={`text-xs ${
                  isSelected ? "font-semibold text-ink" : "text-ink-muted"
                }`}
              >
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
