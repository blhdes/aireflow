const DAY_MS = 24 * 60 * 60 * 1000;

/** Earliest and latest days a customer can ask for, counted from today. */
const MIN_DAYS_AHEAD = 2;
const MAX_DAYS_AHEAD = 90;

/** How far ahead a technician can set the date agreed with the customer. */
const MAX_SCHEDULE_DAYS_AHEAD = 180;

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

// "en-CA" writes dates as YYYY-MM-DD.
const spainDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today in Spain as YYYY-MM-DD, so "hoy" and "mañana" flip at midnight local time, not UTC. */
export function todayInSpain(now: Date = new Date()): string {
  return spainDay.format(now);
}

/** 0 for today, 1 for tomorrow, negative for days already gone. */
export function daysFromToday(isoDate: string, now: Date = new Date()): number {
  const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
  return Math.round((day(isoDate) - day(todayInSpain(now))) / DAY_MS);
}

/** "2026-10-06" plus 8 days is "2026-10-14". */
export function addDays(isoDate: string, days: number): string {
  return toIsoDate(new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS));
}

export type DateBounds = { min: string; max: string };

export function isWithinBounds(isoDate: string, { min, max }: DateBounds): boolean {
  return isoDate >= min && isoDate <= max;
}

/** The technician can set any day from today, in case the customer asks to move it. */
export function scheduleDateBounds(now: Date = new Date()): DateBounds {
  const min = todayInSpain(now);
  return { min, max: addDays(min, MAX_SCHEDULE_DAYS_AHEAD) };
}

export function isSchedulableDate(isoDate: string, now: Date = new Date()): boolean {
  return isWithinBounds(isoDate, scheduleDateBounds(now));
}
