const DAY_MS = 24 * 60 * 60 * 1000;

/** Earliest and latest days a customer can ask for, counted from today. */
const MIN_DAYS_AHEAD = 2;
const MAX_DAYS_AHEAD = 90;

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function installDateBounds(now: Date = new Date()): { min: string; max: string } {
  return {
    min: toIsoDate(new Date(now.getTime() + MIN_DAYS_AHEAD * DAY_MS)),
    max: toIsoDate(new Date(now.getTime() + MAX_DAYS_AHEAD * DAY_MS)),
  };
}

/** ISO dates (YYYY-MM-DD) sort alphabetically in date order. */
export function isBookableDate(isoDate: string, now: Date = new Date()): boolean {
  const { min, max } = installDateBounds(now);
  return isoDate >= min && isoDate <= max;
}
