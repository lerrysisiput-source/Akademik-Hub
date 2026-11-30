import type { ActivityPoint } from "@/components/ui/ActivityChart";

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function buildDailyActivitySeries(
  isoTimestamps: string[],
  daysCount = 7,
): ActivityPoint[] {
  const now = new Date();
  const buckets = new Map<string, number>();
  const orderedKeys: Array<{ key: string; label: string }> = [];

  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = DAY_LABELS[d.getDay()] ?? key.slice(5);
    buckets.set(key, 0);
    orderedKeys.push({ key, label });
  }

  for (const ts of isoTimestamps) {
    const parsed = new Date(ts);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = parsed.toISOString().slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return orderedKeys.map((entry) => ({
    label: entry.label,
    count: buckets.get(entry.key) ?? 0,
  }));
}

export function buildWeeklyActivitySeries(
  isoTimestamps: string[],
  weeksCount = 4,
): ActivityPoint[] {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const counts = new Array<number>(weeksCount).fill(0);

  for (const ts of isoTimestamps) {
    const parsed = new Date(ts);
    if (Number.isNaN(parsed.getTime())) continue;
    const diffMs = now.getTime() - parsed.getTime();
    if (diffMs < 0) continue;
    const weekAgo = Math.floor(diffMs / msPerWeek);
    if (weekAgo >= 0 && weekAgo < weeksCount) {
      const idx = weeksCount - 1 - weekAgo;
      counts[idx] = (counts[idx] ?? 0) + 1;
    }
  }

  return counts.map((count, index) => ({
    label: `Mg ${index + 1}`,
    count,
  }));
}

/** Jumlah aktivitas per hari (hari dalam UTC, format YYYY-MM-DD), hasil agregasi di database. */
export interface DayCount {
  day: string;
  count: number;
}

/** Sama seperti buildDailyActivitySeries, tetapi dari hitungan harian yang sudah diagregasi DB. */
export function buildDailySeriesFromDayCounts(
  dayCounts: DayCount[],
  daysCount = 7,
): ActivityPoint[] {
  const now = new Date();
  const countByDay = new Map(dayCounts.map((d) => [d.day, d.count]));
  const points: ActivityPoint[] = [];

  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    points.push({
      label: DAY_LABELS[d.getDay()] ?? key.slice(5),
      count: countByDay.get(key) ?? 0,
    });
  }

  return points;
}

/** Sama seperti buildWeeklyActivitySeries, tetapi dari hitungan harian yang sudah diagregasi DB. */
export function buildWeeklySeriesFromDayCounts(
  dayCounts: DayCount[],
  weeksCount = 4,
): ActivityPoint[] {
  const msPerDay = 24 * 60 * 60 * 1000;
  const today = new Date();
  const todayUtcMs = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const counts = new Array<number>(weeksCount).fill(0);

  for (const { day, count } of dayCounts) {
    const dayMs = Date.parse(`${day}T00:00:00Z`);
    if (Number.isNaN(dayMs)) continue;
    const daysAgo = Math.round((todayUtcMs - dayMs) / msPerDay);
    if (daysAgo < 0) continue;
    const weekAgo = Math.floor(daysAgo / 7);
    if (weekAgo < weeksCount) {
      const idx = weeksCount - 1 - weekAgo;
      counts[idx] = (counts[idx] ?? 0) + count;
    }
  }

  return counts.map((count, index) => ({ label: `Mg ${index + 1}`, count }));
}
