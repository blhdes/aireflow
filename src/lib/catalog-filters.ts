import { z } from "zod";
import { UNIT_TYPES } from "./domain";
import {
  fromPriceCents,
  groupByFamily,
  type CatalogFamily,
  type CatalogProduct,
} from "./catalog";

export const ROOM_SIZES = {
  "hasta-20": { label: "Hasta 20 m²", min: 0, max: 20 },
  "20-35": { label: "20 a 35 m²", min: 20, max: 35 },
  "35-50": { label: "35 a 50 m²", min: 35, max: 50 },
  "mas-50": { label: "Más de 50 m²", min: 50, max: Number.POSITIVE_INFINITY },
} as const;
export const ROOM_SIZE_KEYS = ["hasta-20", "20-35", "35-50", "mas-50"] as const;

export const SORT_LABELS = {
  recomendados: "Recomendados",
  precio: "Precio",
  eficiencia: "Eficiencia",
} as const;
export const SORT_KEYS = ["recomendados", "precio", "eficiencia"] as const;

// Unknown values in the URL are ignored instead of breaking the page.
const filtersSchema = z.object({
  tipo: z.enum(UNIT_TYPES).optional().catch(undefined),
  m2: z.enum(ROOM_SIZE_KEYS).optional().catch(undefined),
  orden: z.enum(SORT_KEYS).optional().catch(undefined),
});

export type CatalogFilters = z.infer<typeof filtersSchema>;
type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseCatalogFilters(searchParams: SearchParams): CatalogFilters {
  return filtersSchema.parse({
    tipo: first(searchParams.tipo),
    m2: first(searchParams.m2),
    orden: first(searchParams.orden),
  });
}

/** Filters capacities, then groups what is left into one card per range. */
export function applyCatalogFilters(
  catalog: CatalogProduct[],
  filters: CatalogFilters,
): CatalogFamily[] {
  const room = filters.m2 ? ROOM_SIZES[filters.m2] : null;

  const matches = catalog.filter((product) => {
    if (filters.tipo && product.type !== filters.tipo) return false;
    // No maximum means "more than the minimum", so it reaches every larger room.
    const roomMax = product.roomMaxM2 ?? Number.POSITIVE_INFINITY;
    if (room && !(roomMax > room.min && product.roomMinM2 < room.max)) return false;
    return true;
  });

  const families = groupByFamily(matches);
  const price = (family: CatalogFamily) => fromPriceCents(family) ?? Number.MAX_SAFE_INTEGER;

  switch (filters.orden) {
    case "precio":
      return families.toSorted((a, b) => price(a) - price(b));
    case "eficiencia":
      // Air conditioners and fans measure efficiency differently, so each group is ranked
      // on its own: air conditioners first by SEER, then fans by air moved per watt.
      return families.toSorted(
        (a, b) => Number(a.kind === "ventilador") - Number(b.kind === "ventilador") || efficiency(b) - efficiency(a),
      );
    default:
      return families.toSorted(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          `${a.brand} ${a.series}`.localeCompare(`${b.brand} ${b.series}`, "es"),
      );
  }
}

/** Best SEER for air conditioners, best m³/min per watt for ceiling fans. */
function efficiency(family: CatalogFamily): number {
  return Math.max(
    ...family.variants.map((variant) =>
      variant.specs.kind === "aire"
        ? variant.specs.seer
        : variant.specs.maxAirflowM3Min / variant.specs.maxPowerW,
    ),
  );
}

/** Builds a catalog URL keeping the current filters and changing some of them. */
export function catalogHref(current: CatalogFilters, patch: Partial<CatalogFilters>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...current, ...patch })) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/catalogo?${query}` : "/catalogo";
}
