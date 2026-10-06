import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
// Relative import on purpose: drizzle-kit and the setup script don't resolve "@/".
import {
  CONTACT_CHANNELS,
  INSTALL_WINDOWS,
  INSTALLER_KINDS,
  INSTALLER_MODES,
  INSTALLER_STATUSES,
  ORDER_STATUSES,
  UNIT_TYPES,
} from "../lib/domain";
import type { ProductSpecs } from "../lib/product-specs";
import { user } from "./auth-schema";

// Users, sessions and accounts come from Better Auth (generated file).
export * from "./auth-schema";

/** Distributors we buy the equipment from. */
export const providers = sqliteTable("providers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(),
});

export type ProductImage = { src: string; alt: string; width: number; height: number };

/**
 * One sellable model (a specific capacity or size), independent of who sells it.
 * Capacities of the same range share a `family`, and usually its photos.
 */
export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  family: text("family").notNull(),
  brand: text("brand").notNull(),
  /** Range name shown on catalog cards, e.g. "Perfera". */
  series: text("series").notNull(),
  /** Full name of this capacity, e.g. "Perfera FTXM35A". */
  name: text("name").notNull(),
  /** Official model codes (indoor / outdoor unit, or the fan reference). */
  modelCode: text("model_code").notNull(),
  type: text("type", { enum: UNIT_TYPES }).notNull(),
  /**
   * Technical data for this kind of product (air conditioner or ceiling fan).
   * Nullable only so the column could be added to existing rows: every product is
   * seeded with it, and the catalog refuses to load a product without valid specs.
   */
  specs: text("specs", { mode: "json" }).$type<ProductSpecs>(),
  /**
   * Room size it suits, in m². Can be a decimal (Faro gives 17,6 m²): SQLite stores the
   * exact number even in an integer column. 0 as minimum means "up to the maximum", and
   * no maximum means "more than the minimum" (Mantra gives "más de 20 m²").
   */
  roomMinM2: integer("room_min_m2").notNull(),
  roomMaxM2: integer("room_max_m2"),
  /** Controllable from a phone app. */
  wifi: integer("wifi", { mode: "boolean" }).notNull(),
  warrantyYears: integer("warranty_years").notNull(),
  /** Standard installation price for one unit, VAT included. */
  installCents: integer("install_cents").notNull(),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  summary: text("summary").notNull(),
  features: text("features", { mode: "json" }).$type<string[]>().notNull(),
  /** Official manufacturer photos, first one is the main image. Never empty. */
  images: text("images", { mode: "json" }).$type<ProductImage[]>().notNull(),
  /** Official manufacturer page with the technical data. */
  datasheetUrl: text("datasheet_url").notNull(),
}, (table) => [index("products_family_idx").on(table.family)]);

/** What a given provider charges for a model, VAT included. */
export const offers = sqliteTable(
  "offers",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    providerId: text("provider_id")
      .notNull()
      .references(() => providers.id),
    priceCents: integer("price_cents").notNull(),
    stock: integer("stock").notNull(),
    /** Days until the unit can be installed when ordered from this provider. */
    leadDays: integer("lead_days").notNull(),
  },
  (table) => [uniqueIndex("offers_product_provider_idx").on(table.productId, table.providerId)],
);

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  /** Public, hard to guess code used in the tracking URL. */
  code: text("code").notNull().unique(),
  status: text("status", { enum: ORDER_STATUSES }).notNull().default("recibido"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  postalCode: text("postal_code").notNull(),
  city: text("city").notNull(),
  preferredDate: text("preferred_date").notNull(),
  installWindow: text("install_window", { enum: INSTALL_WINDOWS }).notNull(),
  /** How to agree the day with the customer. Older orders were all agreed by phone. */
  contactChannel: text("contact_channel", { enum: CONTACT_CHANNELS }).notNull().default("llamada"),
  /** Day (YYYY-MM-DD) and time window agreed with the customer. Null until the technician confirms them. */
  scheduledDate: text("scheduled_date"),
  scheduledWindow: text("scheduled_window", { enum: INSTALL_WINDOWS }),
  /** When the technician marked the job as installed. */
  installedAt: integer("installed_at", { mode: "timestamp" }),
  notes: text("notes"),
  equipmentCents: integer("equipment_cents").notNull(),
  installCents: integer("install_cents").notNull(),
  totalCents: integer("total_cents").notNull(),
  /** Customer account. Null only for orders placed before accounts existed. */
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  /** Null until a technician is assigned (no one covers the area yet). */
  installerId: text("installer_id").references(() => installers.id, { onDelete: "set null" }),
  installerMode: text("installer_mode", { enum: INSTALLER_MODES }),
});

/** Order lines keep a snapshot of names and prices at purchase time. */
export const orderItems = sqliteTable(
  "order_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    providerId: text("provider_id")
      .notNull()
      .references(() => providers.id),
    offerId: text("offer_id").notNull(),
    productName: text("product_name").notNull(),
    providerName: text("provider_name").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
    unitInstallCents: integer("unit_install_cents").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

/** Technicians who install and look after the equipment. One profile per user account. */
export const installers = sqliteTable(
  "installers",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    /** Self-employed technician or installation company. */
    kind: text("kind", { enum: INSTALLER_KINDS }).notNull().default("empresa"),
    /** Name customers see: the person's name for the self-employed, the company's otherwise. */
    businessName: text("business_name").notNull(),
    /** Profile photo or company logo in media storage, if they uploaded one. */
    avatarKey: text("avatar_key"),
    phone: text("phone").notNull(),
    basePostalCode: text("base_postal_code").notNull(),
    baseCity: text("base_city").notNull(),
    /** How far from the base postal code they accept jobs. */
    serviceRadiusKm: integer("service_radius_km").notNull(),
    yearsExperience: integer("years_experience").notNull(),
    /** Fluorinated gas handling certificate number, required by law to install AC in Spain. */
    fgasCertificate: text("fgas_certificate").notNull(),
    /**
     * Registration as an authorised installation company (empresa instaladora habilitada, RITE)
     * with the regional government, and the civil liability insurance: insurer, policy number
     * and expiry day (YYYY-MM-DD). Null only on profiles created before they were asked.
     */
    riteNumber: text("rite_number"),
    insurer: text("insurer"),
    insurancePolicy: text("insurance_policy"),
    insuranceExpiry: text("insurance_expiry"),
    bio: text("bio").notNull(),
    status: text("status", { enum: INSTALLER_STATUSES }).notNull().default("pendiente"),
    /** Development sample data. Never shown as real. */
    isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("installers_status_idx").on(table.status)],
);

/** Photos of finished jobs that installers upload to their profile. */
export const installerPhotos = sqliteTable(
  "installer_photos",
  {
    id: text("id").primaryKey(),
    installerId: text("installer_id")
      .notNull()
      .references(() => installers.id, { onDelete: "cascade" }),
    /** Key in media storage, served at /media/<key>. */
    storageKey: text("storage_key").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    caption: text("caption").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("installer_photos_installer_idx").on(table.installerId)],
);

/** Only customers with a finished installation can review its technician. */
export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    installerId: text("installer_id")
      .notNull()
      .references(() => installers.id, { onDelete: "cascade" }),
    /** One review per order. Null only for demo data. */
    orderId: text("order_id")
      .unique()
      .references(() => orders.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [index("reviews_installer_idx").on(table.installerId)],
);

export const providersRelations = relations(providers, ({ many }) => ({
  offers: many(offers),
}));

export const productsRelations = relations(products, ({ many }) => ({
  offers: many(offers),
}));

export const offersRelations = relations(offers, ({ one }) => ({
  product: one(products, { fields: [offers.productId], references: [products.id] }),
  provider: one(providers, { fields: [offers.providerId], references: [providers.id] }),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  installer: one(installers, { fields: [orders.installerId], references: [installers.id] }),
  customer: one(user, { fields: [orders.userId], references: [user.id] }),
  review: one(reviews),
}));

export const installersRelations = relations(installers, ({ one, many }) => ({
  user: one(user, { fields: [installers.userId], references: [user.id] }),
  photos: many(installerPhotos),
  reviews: many(reviews),
  orders: many(orders),
}));

export const installerPhotosRelations = relations(installerPhotos, ({ one }) => ({
  installer: one(installers, { fields: [installerPhotos.installerId], references: [installers.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  installer: one(installers, { fields: [reviews.installerId], references: [installers.id] }),
  order: one(orders, { fields: [reviews.orderId], references: [orders.id] }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
