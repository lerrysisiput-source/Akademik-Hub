export const thumbStyles = [
  "from-indigo-100 to-violet-200",
  "from-amber-100 to-orange-200",
  "from-emerald-100 to-teal-200",
  "from-sky-100 to-indigo-200",
  "from-rose-100 to-pink-200",
];

export const thumbTextStyles = [
  "text-indigo-700",
  "text-amber-700",
  "text-emerald-700",
  "text-sky-700",
  "text-rose-700",
];

export const badgeStyles = [
  "bg-indigo-100 text-indigo-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
];

export function courseColorIndex(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % badgeStyles.length;
}