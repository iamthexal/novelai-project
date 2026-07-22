export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function dateParts(d: Date) {
  const y = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");

  return {
    dateKey: `${y}-${mm}-${dd}`,
    dateLabel: `${MONTHS[d.getMonth()]} ${d.getDate()}, ${y}`,
    timeLabel: `${hh}:${mi}`,
    time: `${hh}${mi}`,
  };
}

/** Human label for a scope key: '2026-04-06' → 'April 6, 2026'. */
export function scopeTitle(scope: string): string {
  const p = scope.split("-");
  if (p.length === 1) return p[0];
  if (p.length === 2) return `${MONTHS[+p[1] - 1]} ${p[0]}`;
  return `${MONTHS[+p[1] - 1]} ${+p[2]}, ${p[0]}`;
}
