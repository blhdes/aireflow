// Creates the database if needed, applies migrations and loads the demo catalog.
// Safe to run many times: the catalog is upserted, orders are never touched.
import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { DEFAULT_DATABASE_URL } from "../src/db/config";
import * as schema from "../src/db/schema";
import { seedOffers, seedProducts, seedProviders } from "../src/db/seed-data";

/** Every product must ship with at least one real photo that exists on disk. */
function assertPhotos() {
  for (const product of seedProducts) {
    if (product.images.length === 0) {
      throw new Error(`${product.id} has no photos: every product needs official photos`);
    }
    for (const image of product.images) {
      if (!existsSync(`public${image.src}`)) {
        throw new Error(`${product.id} points to a missing photo: public${image.src}`);
      }
    }
  }
}

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  assertPhotos();

  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
  if (url.startsWith("file:")) mkdirSync(dirname(url.slice("file:".length)), { recursive: true });

  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  const db = drizzle(client, { schema });

  await migrate(db, { migrationsFolder: "drizzle" });

  for (const provider of seedProviders) {
    await db.insert(schema.providers).values(provider).onConflictDoUpdate({
      target: schema.providers.id,
      set: provider,
    });
  }
  for (const product of seedProducts) {
    await db.insert(schema.products).values(product).onConflictDoUpdate({
      target: schema.products.id,
      set: product,
    });
  }
  for (const offer of seedOffers) {
    await db.insert(schema.offers).values(offer).onConflictDoUpdate({
      target: schema.offers.id,
      set: offer,
    });
  }

  client.close();
  console.log(
    `[db:setup] ${seedProducts.length} modelos y ${seedOffers.length} ofertas listos en ${url}`,
  );
}

main().catch((error: unknown) => {
  console.error("[db:setup] No se pudo preparar la base de datos", error);
  process.exit(1);
});
