import { z } from "zod";
import { UNIT_TYPE_LABELS, UNIT_TYPES } from "./domain";
import {
  fromPriceCents,
  groupByFamily,
  type CatalogFamily,
  type CatalogProduct,
} from "./catalog";
import { resistsSplashing, type CeilingFanSpecs, type ProductKind } from "./product-specs";

// The catalog shows air conditioners and ceiling fans as two separate sections. Each kind has
// its own filters and its own room size ranges, shown once that kind is chosen. Everything
// lives in the URL, so a filtered page can be shared and works without JavaScript.

export const PRODUCT_KINDS = ["aire", "ventilador"] as const satisfies readonly ProductKind[];

export const KIND_LABELS: Record<ProductKind, string> = {
  aire: "Aire acondicionado",
  ventilador: "Ventiladores de techo",
};

export const SORT_LABELS = {
  recomendados: "Recomendados",
  precio: "Precio",
  eficiencia: "Eficiencia",
} as const;
export const SORT_KEYS = ["recomendados", "precio", "eficiencia"] as const;
type SortKey = (typeof SORT_KEYS)[number];

/** URL parameters that narrow down one kind of product. */
type FilterParam = "tipo" | "luz" | "m2";

export type CatalogFilters = {
  /** Kind of product. Without it the catalog shows both kinds, one section each. */
  equipo?: ProductKind;
  orden?: SortKey;
} & Partial<Record<FilterParam, string>>;

type FilterOption = { key: string; label: string; matches: (product: CatalogProduct) => boolean };

/** One row of filters, e.g. "Superficie" with its ranges. */
type FilterDimension = { param: FilterParam; label: string; anyLabel: string; options: FilterOption[] };

/** A product matches a room size range when its recommended room size overlaps it. */
function roomOption(key: string, label: string, min: number, max: number): FilterOption {
  return {
    key,
    label,
    // No maximum means "more than the minimum", so it reaches every larger room.
    matches: (product) => (product.roomMaxM2 ?? Number.POSITIVE_INFINITY) > min && product.roomMinM2 < max,
  };
}

function fanOption(key: string, label: string, test: (specs: CeilingFanSpecs) => boolean): FilterOption {
  return { key, label, matches: (product) => product.specs.kind === "ventilador" && test(product.specs) };
}

const FILTERS: Record<ProductKind, FilterDimension[]> = {
  aire: [
    {
      param: "tipo",
      label: "Tipo",
      anyLabel: "Todos",
      options: UNIT_TYPES.filter((type) => type !== "ventilador").map((type) => ({
        key: type,
        label: UNIT_TYPE_LABELS[type],
        matches: (product: CatalogProduct) => product.type === type,
      })),
    },
    {
      // Orientative ranges of the capacities sold: 2,5 kW suits 10 to 25 m², 5 kW up to 50 m².
      param: "m2",
      label: "Superficie",
      anyLabel: "Cualquiera",
      options: [
        roomOption("hasta-20", "Hasta 20 m²", 0, 20),
        roomOption("20-35", "20 a 35 m²", 20, 35),
        roomOption("35-50", "35 a 50 m²", 35, 50),
        roomOption("mas-50", "Más de 50 m²", 50, Number.POSITIVE_INFINITY),
      ],
    },
  ],
  ventilador: [
    {
      param: "tipo",
      label: "Tipo",
      anyLabel: "Todos",
      options: [
        fanOption("exterior", "Exterior (IP44)", (specs) => resistsSplashing(specs.ipRating)),
        fanOption("retractiles", "Aspas retráctiles", (specs) => specs.retractableBlades),
      ],
    },
    {
      param: "luz",
      label: "Luz",
      anyLabel: "Cualquiera",
      options: [
        fanOption("con", "Con luz", (specs) => specs.light !== null),
        fanOption("sin", "Sin luz", (specs) => specs.light === null),
      ],
    },
    {
      // Fan sizes as manufacturers recommend them: Faro splits at 13, 17,6, 28 and 39 m²,
      // Mantra at 13 and 20 m².
      param: "m2",
      label: "Superficie",
      anyLabel: "Cualquiera",
      options: [
        roomOption("hasta-13", "Hasta 13 m²", 0, 13),
        roomOption("13-20", "13 a 20 m²", 13, 20),
        roomOption("20-30", "20 a 30 m²", 20, 30),
        roomOption("mas-30", "Más de 30 m²", 30, Number.POSITIVE_INFINITY),
      ],
    },
  ],
};

// Unknown values in the URL are ignored instead of breaking the page.
const baseSchema = z.object({
  equipo: z.enum(PRODUCT_KINDS).optional().catch(undefined),
  orden: z.enum(SORT_KEYS).optional().catch(undefined),
});

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseCatalogFilters(searchParams: SearchParams): CatalogFilters {
  const filters: CatalogFilters = baseSchema.parse({
    equipo: first(searchParams.equipo),
    orden: first(searchParams.orden),
  });
  if (!filters.equipo) return filters;

  // A filter only counts when its value exists for the chosen kind of product.
  for (const dimension of FILTERS[filters.equipo]) {
    const value = first(searchParams[dimension.param]);
    if (dimension.options.some((option) => option.key === value)) filters[dimension.param] = value;
  }
  return filters;
}

/** Builds a catalog URL keeping the current filters and changing some of them. */
export function catalogHref(current: CatalogFilters, patch: CatalogFilters = {}): string {
  const next: CatalogFilters = { ...current, ...patch };
  const params = new URLSearchParams();
  for (const key of ["equipo", "tipo", "luz", "m2", "orden"] as const) {
    const value = next[key];
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/catalogo?${query}` : "/catalogo";
}

/** Same sort order, another kind of product (or both): its own filters start empty. */
export function kindHref(filters: CatalogFilters, kind: ProductKind | undefined): string {
  return catalogHref({ equipo: kind, orden: filters.orden });
}

export type FilterLink = { label: string; href: string; active: boolean };
export type FilterRow = { label: string; options: FilterLink[] };

/**
 * The filter rows of one kind of product, ready to render. Options no product of that kind
 * matches are left out (e.g. "Más de 50 m²" until a large air conditioner is added).
 */
export function filterRows(kind: ProductKind, catalog: CatalogProduct[], filters: CatalogFilters): FilterRow[] {
  const products = catalog.filter((product) => product.specs.kind === kind);
  return FILTERS[kind].map(({ param, label, anyLabel, options }) => ({
    label,
    options: [
      { label: anyLabel, href: catalogHref(filters, { [param]: undefined }), active: !filters[param] },
      ...options
        .filter((option) => products.some(option.matches))
        .map((option) => ({
          label: option.label,
          href: catalogHref(filters, { [param]: option.key }),
          active: filters[param] === option.key,
        })),
    ],
  }));
}

export type CatalogSection = { kind: ProductKind; families: CatalogFamily[] };

/** One section per kind of product (or only the chosen one), filtered and sorted. */
export function catalogSections(catalog: CatalogProduct[], filters: CatalogFilters): CatalogSection[] {
  const kinds: readonly ProductKind[] = filters.equipo ? [filters.equipo] : PRODUCT_KINDS;

  return kinds.map((kind) => {
    const selected = FILTERS[kind].flatMap(({ param, options }) =>
      options.filter((option) => option.key === filters[param]),
    );
    const matches = catalog.filter(
      (product) => product.specs.kind === kind && selected.every((option) => option.matches(product)),
    );
    // Filters pick sizes, then the sizes left are grouped into one card per range.
    return { kind, families: sortFamilies(groupByFamily(matches), filters.orden) };
  });
}

function sortFamilies(families: CatalogFamily[], order: SortKey | undefined): CatalogFamily[] {
  const price = (family: CatalogFamily) => fromPriceCents(family) ?? Number.MAX_SAFE_INTEGER;

  switch (order) {
    case "precio":
      return families.toSorted((a, b) => price(a) - price(b));
    case "eficiencia":
      return families.toSorted((a, b) => efficiency(b) - efficiency(a));
    default:
      return families.toSorted(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          `${a.brand} ${a.series}`.localeCompare(`${b.brand} ${b.series}`, "es"),
      );
  }
}

/**
 * Best SEER for air conditioners, best m³/min per watt for ceiling fans. Each section holds a
 * single kind, so the two measures are never compared with each other.
 */
function efficiency(family: CatalogFamily): number {
  return Math.max(
    ...family.variants.map((variant) =>
      variant.specs.kind === "aire"
        ? variant.specs.seer
        : variant.specs.maxAirflowM3Min / variant.specs.maxPowerW,
    ),
  );
}
