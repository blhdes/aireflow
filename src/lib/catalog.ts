import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import type { offers, products, providers } from "@/db/schema";
import type { UnitType } from "./domain";
import { productSpecsSchema, type ProductKind, type ProductSpecs } from "./product-specs";

export const CATALOG_TAG = "catalog";

export type CatalogOffer = typeof offers.$inferSelect & {
  provider: typeof providers.$inferSelect;
};

export type CatalogProduct = Omit<typeof products.$inferSelect, "specs"> & {
  /** Validated technical data: air conditioner or ceiling fan. */
  specs: ProductSpecs;
  /** Sorted from cheapest to most expensive. */
  offers: CatalogOffer[];
  /** Cheapest offer with stock, or the cheapest one if none has stock. */
  bestOffer: CatalogOffer | null;
};

type ProductRow = typeof products.$inferSelect & { offers: CatalogOffer[] };

function toCatalogProduct(row: ProductRow): CatalogProduct {
  // The specs are JSON in the database, so check them before the site relies on them.
  const specs = productSpecsSchema.safeParse(row.specs);
  if (!specs.success) {
    throw new Error(
      `[catalog] ${row.id} has missing or invalid specs (run npm run db:setup): ${specs.error.message}`,
    );
  }
  const sorted = [...row.offers].sort((a, b) => a.priceCents - b.priceCents);
  const bestOffer = sorted.find((offer) => offer.stock > 0) ?? sorted[0] ?? null;
  return { ...row, specs: specs.data, offers: sorted, bestOffer };
}

/**
 * The whole catalog, cached for hours. It's small, so filtering happens in memory.
 * Call updateTag(CATALOG_TAG) after changing products or prices.
 */
export async function getCatalog(): Promise<CatalogProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const rows = await db.query.products.findMany({
    with: { offers: { with: { provider: true } } },
  });
  return rows
    .map(toCatalogProduct)
    .toSorted((a, b) => a.brand.localeCompare(b.brand, "es") || sizeOf(a) - sizeOf(b));
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  const catalog = await getCatalog();
  return catalog.find((product) => product.slug === slug) ?? null;
}

/** What the size selector compares: kW for air conditioners, diameter for ceiling fans. */
export function sizeOf(product: CatalogProduct): number {
  return product.specs.kind === "aire" ? product.specs.coolingKw : product.specs.diameterCm;
}

/** Total the customer pays for one unit: equipment plus installation. */
export function installedPriceCents(product: CatalogProduct): number | null {
  if (!product.bestOffer) return null;
  return product.bestOffer.priceCents + product.installCents;
}

/** A product range (e.g. Daikin Perfera) with its capacities or sizes, as shown on catalog cards. */
export type CatalogFamily = {
  family: string;
  brand: string;
  series: string;
  type: UnitType;
  kind: ProductKind;
  featured: boolean;
  /** Sorted from smallest to largest. */
  variants: CatalogProduct[];
};

export function groupByFamily(items: CatalogProduct[]): CatalogFamily[] {
  const families = new Map<string, CatalogFamily>();
  for (const product of items) {
    const existing = families.get(product.family);
    if (existing) {
      existing.variants.push(product);
      continue;
    }
    families.set(product.family, {
      family: product.family,
      brand: product.brand,
      series: product.series,
      type: product.type,
      kind: product.specs.kind,
      featured: product.featured,
      variants: [product],
    });
  }
  for (const family of families.values()) {
    family.variants.sort((a, b) => sizeOf(a) - sizeOf(b));
  }
  return [...families.values()];
}

/**
 * The size a card opens. Air conditioners: 3,5 kW, the most common size in Spain.
 * Ceiling fans: the middle size of the range.
 */
export function defaultVariant(family: CatalogFamily): CatalogProduct {
  if (family.kind === "ventilador") {
    return family.variants[Math.floor((family.variants.length - 1) / 2)];
  }
  return family.variants.reduce((best, variant) =>
    Math.abs(sizeOf(variant) - 3.5) < Math.abs(sizeOf(best) - 3.5) ? variant : best,
  );
}

/** Cheapest installed price across the family's sizes. */
export function fromPriceCents(family: CatalogFamily): number | null {
  const prices = family.variants
    .map(installedPriceCents)
    .filter((price): price is number => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

const ENERGY_CLASS_ORDER = ["A+++", "A++", "A+", "A", "B", "C", "D"];

/** Best cooling energy class of an air conditioner range, e.g. "A+++". Fans have none. */
export function bestEnergyClass(family: CatalogFamily): string | null {
  const ranked = family.variants
    .flatMap((variant) => (variant.specs.kind === "aire" ? [variant.specs.energyClassCool] : []))
    .toSorted((a, b) => ENERGY_CLASS_ORDER.indexOf(a) - ENERGY_CLASS_ORDER.indexOf(b));
  return ranked[0] ?? null;
}

export async function getFamilyVariants(family: string): Promise<CatalogProduct[]> {
  const catalog = await getCatalog();
  return catalog
    .filter((product) => product.family === family)
    .toSorted((a, b) => sizeOf(a) - sizeOf(b));
}

/** The product the site leads with: the first featured range, in the size its card opens. */
export async function getHighlightProduct(): Promise<CatalogProduct | null> {
  const family = groupByFamily(await getCatalog()).find((item) => item.featured);
  return family ? defaultVariant(family) : null;
}
