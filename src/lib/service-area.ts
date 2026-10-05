// Where we install today. The rest of the platform already works for all of Spain:
// expanding is a matter of adding provinces here (first two digits of the postal code).
//
// Before adding Las Palmas (35), Santa Cruz de Tenerife (38), Ceuta (51) or Melilla (52):
// they don't pay IVA (IGIC / IPSI instead), so prices there need their own tax handling.

// A list (not an object) so the display order is kept: numeric-looking object keys
// would be reordered by JavaScript and push "08" to the end.
export const SERVED_PROVINCES = [
  { prefix: "08", name: "Barcelona" },
  { prefix: "17", name: "Girona" },
  { prefix: "25", name: "Lleida" },
  { prefix: "43", name: "Tarragona" },
] as const;

const servedPrefixes = new Set<string>(SERVED_PROVINCES.map((province) => province.prefix));

/** Any Spanish postal code: provinces 01 to 52 followed by three digits. */
export const SPANISH_POSTAL_CODE = /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/;

export function isServedPostalCode(postalCode: string): boolean {
  return servedPrefixes.has(postalCode.slice(0, 2));
}

/** "Barcelona, Girona, Lleida y Tarragona" */
export const servedProvincesText = new Intl.ListFormat("es-ES", {
  style: "long",
  type: "conjunction",
}).format(SERVED_PROVINCES.map((province) => province.name));
