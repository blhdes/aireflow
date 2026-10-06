import type { UnitType } from "../lib/domain";
import type { ProductImage, offers, products, providers } from "./schema";
import { AIR_CONDITIONER_FAMILIES, type AirConditionerFamily } from "./seed/air-conditioners";
import { CEILING_FAN_FAMILIES, type CeilingFanFamily } from "./seed/ceiling-fans";

// Catalog loaded by `npm run db:setup`: air conditioners and ceiling fans, each in its own
// file under ./seed. Prices, stock and lead times are placeholders until provider feeds
// are connected.

type NewProvider = typeof providers.$inferInsert;
type NewProduct = typeof products.$inferInsert;
type NewOffer = typeof offers.$inferInsert;

/** Standard installation for one unit, VAT included. Placeholders like the prices. */
const INSTALL_CENTS: Record<UnitType, number> = {
  split: 29_000,
  multisplit: 52_000,
  conductos: 119_000,
  cassette: 59_000,
  ventilador: 9_500,
};

/**
 * Made-up names (searched so they match no real distributor) until real feeds exist. The ids
 * stay, so offers and past orders keep pointing at them.
 */
export const seedProviders: NewProvider[] = [
  { id: "barcelona", name: "Clima Llevant Subministres", region: "Barcelona" },
  { id: "valles", name: "Fredvall Distribució", region: "Sabadell" },
  { id: "tarragona", name: "Termocamp", region: "Reus" },
];

/** Rule of thumb for Spain (about 100 W per m²). Shown as orientative. */
function roomRange(coolingKw: number): [number, number] {
  if (coolingKw <= 2.7) return [10, 25];
  if (coolingKw <= 3.6) return [20, 35];
  return [35, 50];
}

/** Photos in /public/products/<folder>/, numbered in the order of `views`. */
function photos(folder: string, name: string, views: string[]): ProductImage[] {
  return views.map((view, index) => ({
    src: `/products/${folder}/${index + 1}.webp`,
    alt: `${name}, ${view}`,
    width: 1600,
    height: 1000,
  }));
}

function slugFor(brand: string, code: string): string {
  return `${brand}-${code}`.toLowerCase().replace(/\s+/g, "-");
}

function airConditionerProducts(family: AirConditionerFamily): NewProduct[] {
  return family.variants.map((variant) => {
    const [roomMinM2, roomMaxM2] = roomRange(variant.coolingKw);
    return {
      id: `${family.family}--${variant.code}`,
      slug: slugFor(family.brand, variant.code),
      family: family.family,
      brand: family.brand,
      series: family.series,
      name: variant.name,
      modelCode: variant.modelCode,
      type: family.type,
      specs: {
        kind: "aire",
        coolingKw: variant.coolingKw,
        heatingKw: variant.heatingKw,
        seer: variant.seer,
        scop: variant.scop,
        energyClassCool: variant.energyClassCool,
        energyClassHeat: variant.energyClassHeat,
        noiseDb: variant.noiseDb,
        refrigerant: "R-32",
      },
      roomMinM2,
      roomMaxM2,
      wifi: family.wifi,
      warrantyYears: 3,
      installCents: INSTALL_CENTS[family.type],
      featured: family.featured,
      summary: family.summary,
      features: family.features,
      images: photos(family.family, `${family.brand} ${family.series}`, family.photoViews),
      datasheetUrl: family.datasheetUrl,
    };
  });
}

function ceilingFanProducts(family: CeilingFanFamily): NewProduct[] {
  return family.variants.map((variant) => ({
    id: `${family.family}--${variant.code}`,
    slug: slugFor(family.brand, variant.code),
    family: family.family,
    brand: family.brand,
    series: family.series,
    name: variant.name,
    modelCode: variant.modelCode,
    type: "ventilador",
    specs: {
      kind: "ventilador",
      diameterCm: variant.diameterCm,
      blades: variant.blades ?? family.blades,
      retractableBlades: family.retractableBlades,
      motor: family.motor,
      speeds: variant.speeds,
      maxPowerW: variant.maxPowerW,
      maxAirflowM3Min: variant.maxAirflowM3Min,
      noiseDb: variant.noiseDb,
      ipRating: family.ipRating,
      light: variant.light,
      reversible: family.reversible,
      control: family.control,
    },
    roomMinM2: variant.roomMinM2,
    roomMaxM2: variant.roomMaxM2,
    wifi: family.wifi,
    warrantyYears: family.warrantyYears,
    installCents: INSTALL_CENTS.ventilador,
    featured: family.featured,
    summary: family.summary,
    features: family.features,
    // A size that looks different (e.g. fewer blades) brings its own photos.
    images: variant.photos
      ? photos(variant.photos.folder, `${family.brand} ${variant.name}`, variant.photos.views)
      : photos(family.family, `${family.brand} ${family.series}`, family.photoViews),
    datasheetUrl: variant.datasheetUrl,
  }));
}

const airConditioners = AIR_CONDITIONER_FAMILIES.flatMap(airConditionerProducts);
const ceilingFans = CEILING_FAN_FAMILIES.flatMap(ceilingFanProducts);

export const seedProducts: NewProduct[] = [...airConditioners, ...ceilingFans];

// Placeholder offers: each model is sold by two or three distributors at slightly
// different prices, stock levels and lead times. [providerId, price factor, stock, days]
const OFFER_PATTERNS: [string, number, number, number][][] = [
  [
    ["barcelona", 1, 6, 3],
    ["valles", 1.03, 10, 2],
    ["tarragona", 0.98, 2, 5],
  ],
  [
    ["valles", 1, 12, 2],
    ["barcelona", 1.02, 5, 3],
  ],
  [
    ["tarragona", 1, 4, 4],
    ["barcelona", 1.01, 8, 2],
    ["valles", 1.04, 0, 3],
  ],
];

/** Keeps placeholder prices looking like shelf prices: 1234.97 becomes 1239. */
function shelfPrice(euros: number): number {
  return Math.round(euros / 10) * 10 - 1;
}

const basePrices = new Map<string, number>(
  [...AIR_CONDITIONER_FAMILIES, ...CEILING_FAN_FAMILIES].flatMap((family) =>
    family.variants.map((variant) => [`${family.family}--${variant.code}`, variant.priceEuros] as const),
  ),
);

/**
 * Each kind counts its own position, so adding air conditioners never changes the
 * offers of the fans (and the other way round). New ranges go at the end of their list.
 */
function placeholderOffers(product: NewProduct, index: number): NewOffer[] {
  const base = basePrices.get(product.id);
  if (base === undefined) throw new Error(`seed: no base price for ${product.id}`);
  const pattern = OFFER_PATTERNS[index % OFFER_PATTERNS.length];

  return pattern.map(([providerId, factor, stock, leadDays]) => ({
    id: `${product.id}--${providerId}`,
    productId: product.id,
    providerId,
    priceCents: (factor === 1 ? base : shelfPrice(base * factor)) * 100,
    stock,
    leadDays,
  }));
}

export const seedOffers: NewOffer[] = [
  ...airConditioners.flatMap(placeholderOffers),
  ...ceilingFans.flatMap(placeholderOffers),
];
