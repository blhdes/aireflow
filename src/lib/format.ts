const wholeEuros = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

const decimal = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });

const kilowatts = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 2 });

const longDate = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" });

const dateTime = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

/** Prices are stored in cents to avoid rounding errors. */
export function formatEuros(cents: number): string {
  return cents % 100 === 0 ? wholeEuros.format(cents / 100) : euros.format(cents / 100);
}

export function formatNumber(value: number): string {
  return decimal.format(value);
}

export function formatKw(kw: number): string {
  return `${kilowatts.format(kw)} kW`;
}

/** "2,5 · 3,5 · 5,0 kW" */
export function formatKwList(values: number[]): string {
  return `${values.map((kw) => kilowatts.format(kw)).join(" · ")} kW`;
}

/**
 * "20 a 35 m²", "hasta 13 m²" when the manufacturer only gives a maximum, or "más de 20 m²"
 * when it only gives a minimum.
 */
export function formatRoomRange(minM2: number, maxM2: number | null): string {
  if (maxM2 === null) return `más de ${decimal.format(minM2)} m²`;
  const max = decimal.format(maxM2);
  return minM2 === 0 ? `hasta ${max} m²` : `${decimal.format(minM2)} a ${max} m²`;
}

/** "2026-10-12" becomes "12 de octubre de 2026". */
export function formatIsoDate(isoDate: string): string {
  return longDate.format(new Date(`${isoDate}T00:00:00Z`));
}

export function formatDateTime(date: Date): string {
  return dateTime.format(date);
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

const oneDecimal = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "4,8" */
export function formatRating(rating: number): string {
  return oneDecimal.format(rating);
}

/** "a 800 m", "a 4 km", "a 12 km" */
export function formatDistance(km: number): string {
  if (km < 1) return `a ${Math.max(100, Math.round((km * 1000) / 100) * 100)} m`;
  return `a ${km < 10 ? decimal.format(Math.round(km * 10) / 10) : Math.round(km)} km`;
}

const monthYear = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "Europe/Madrid" });

/** "octubre de 2026" */
export function formatMonthYear(date: Date): string {
  return monthYear.format(date);
}
