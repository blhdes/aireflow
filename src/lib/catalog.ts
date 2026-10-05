import "server-only";
import { asc } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { products, type offers, type providers } from "@/db/schema";
import type { UnitType } from "./domain";

export const CATALOG_TAG = "catalog";

export type CatalogOffer = typeof offers.$inferSelect & {
  provider: typeof providers.$inferSelect;
};

export type CatalogProduct = typeof products.$inferSelect & {
  /** Sorted from cheapest to most expensive. */
  offers: CatalogOffer[];
  /** Cheapest offer with stock, or the cheapest one if none has stock. */
  bestOffer: CatalogOffer | null;
};

function withBestOffer(
  product: typeof products.$inferSelect & { offers: CatalogOffer[] },
): CatalogProduct {
  const sorted = [...product.offers].sort((a, b) => a.priceCents - b.priceCents);
  const bestOffer = sorted.find((offer) => offer.stock > 0) ?? sorted[0] ?? null;
  return { ...product, offers: sorted, bestOffer };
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
    orderBy: [asc(products.coolingKw), asc(products.brand), asc(products.name)],
  });
  return rows.map(withBestOffer);
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  const catalog = await getCatalog();
  return catalog.find((product) => product.slug === slug) ?? null;
}

/** Total the customer pays for one unit: equipment plus installation. */
export function installedPriceCents(product: CatalogProduct): number | null {
  if (!product.bestOffer) return null;
  return product.bestOffer.priceCents + product.installCents;
}

/** A product range (e.g. Daikin Perfera) with its capacities, as shown on catalog cards. */
export type CatalogFamily = {
  family: string;
  brand: string;
  series: string;
  type: UnitType;
  featured: boolean;
  /** Sorted from least to most powerful. */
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
      featured: product.featured,
      variants: [product],
    });
  }
  for (const family of families.values()) {
    family.variants.sort((a, b) => a.coolingKw - b.coolingKw);
  }
  return [...families.values()];
}

/** 3,5 kW is the most common size in Spain, so cards open that capacity when there is one. */
export function defaultVariant(family: CatalogFamily): CatalogProduct {
  return family.variants.reduce((best, variant) =>
    Math.abs(variant.coolingKw - 3.5) < Math.abs(best.coolingKw - 3.5) ? variant : best,
  );
}

/** Cheapest installed price across the family's capacities. */
export function fromPriceCents(family: CatalogFamily): number | null {
  const prices = family.variants
    .map(installedPriceCents)
    .filter((price): price is number => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

const ENERGY_CLASS_ORDER = ["A+++", "A++", "A+", "A", "B", "C", "D"];

/** Best cooling energy class in the family, e.g. "A+++". */
export function bestEnergyClass(family: CatalogFamily): string {
  const ranked = family.variants
    .map((variant) => variant.energyClassCool)
    .toSorted((a, b) => ENERGY_CLASS_ORDER.indexOf(a) - ENERGY_CLASS_ORDER.indexOf(b));
  return ranked[0] ?? "";
}

export async function getFamilyVariants(family: string): Promise<CatalogProduct[]> {
  const catalog = await getCatalog();
  return catalog
    .filter((product) => product.family === family)
    .toSorted((a, b) => a.coolingKw - b.coolingKw);
}
