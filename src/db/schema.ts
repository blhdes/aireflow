import { relations } from "drizzle-orm";
import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
// Relative import on purpose: drizzle-kit and the setup script don't resolve "@/".
import { INSTALL_WINDOWS, ORDER_STATUSES, UNIT_TYPES } from "../lib/domain";

/** Distributors we buy the equipment from. */
export const providers = sqliteTable("providers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  region: text("region").notNull(),
});

export type ProductImage = { src: string; alt: string; width: number; height: number };

/**
 * One sellable model (a specific capacity), independent of who sells it.
 * Capacities of the same range share a `family` and its photos.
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
  /** Indoor / outdoor unit codes the official data refers to. */
  modelCode: text("model_code").notNull(),
  type: text("type", { enum: UNIT_TYPES }).notNull(),
  coolingKw: real("cooling_kw").notNull(),
  heatingKw: real("heating_kw").notNull(),
  roomMinM2: integer("room_min_m2").notNull(),
  roomMaxM2: integer("room_max_m2").notNull(),
  seer: real("seer").notNull(),
  scop: real("scop").notNull(),
  energyClassCool: text("energy_class_cool").notNull(),
  energyClassHeat: text("energy_class_heat").notNull(),
  noiseDb: integer("noise_db").notNull(),
  refrigerant: text("refrigerant").notNull(),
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
  notes: text("notes"),
  equipmentCents: integer("equipment_cents").notNull(),
  installCents: integer("install_cents").notNull(),
  totalCents: integer("total_cents").notNull(),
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

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
