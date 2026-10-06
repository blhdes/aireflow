// Loads sample installers, reviews and job photos so the directory, the profiles and the
// checkout choice can be tried locally. The data is fictional (scripts/demo-data.ts) and
// flagged isDemo, so the website labels it as demo data.
// Refuses to run against anything that isn't the local SQLite file.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createClient } from "@libsql/client";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import sharp from "sharp";
import { DEFAULT_DATABASE_URL } from "../src/db/config";
import * as schema from "../src/db/schema";
import { slugify } from "../src/lib/slug";
import { DEMO_INSTALLERS } from "./demo-data";

const DAY_MS = 86_400_000;
const PHOTOS_DIR = "scripts/demo-photos";
const AVATARS_DIR = "scripts/demo-photos/avatars";

/** File name that changes with the content: the media route tells browsers to cache forever. */
function hashedName(name: string, data: Buffer): string {
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 8);
  return `${name.replace(/\.webp$/, "")}-${hash}.webp`;
}

/** Newest review a few days ago, older ones every three or four weeks, a bit irregular. */
function reviewDaysAgo(installerIndex: number, reviewIndex: number): number {
  return 4 + installerIndex * 3 + reviewIndex * 24 + (((installerIndex + 1) * (reviewIndex + 2) * 7) % 11);
}

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
  if (!url.startsWith("file:")) {
    throw new Error(`Demo data is only for the local database, not ${url}`);
  }

  // Same folder the app serves /media from (src/lib/media.ts).
  const mediaRoot = resolve(process.env.MEDIA_DIR || "data/media");
  const db = drizzle(createClient({ url }), { schema });
  const now = Date.now();
  let reviewCount = 0;
  let photoCount = 0;

  for (const [index, demo] of DEMO_INSTALLERS.entries()) {
    const number = index + 1;
    const userId = `demo-user-${number}`;
    const installerId = `demo-installer-${number}`;

    const demoUser = { id: userId, name: demo.ownerName, email: demo.email, role: "installer" as const };
    await db.insert(schema.user).values(demoUser).onConflictDoUpdate({ target: schema.user.id, set: demoUser });

    // Start clean, so running the script again never leaves old files behind.
    const mediaFolder = join(mediaRoot, "installers", installerId);
    await rm(mediaFolder, { recursive: true, force: true });
    await mkdir(mediaFolder, { recursive: true });

    const avatarData = await readFile(join(AVATARS_DIR, demo.avatar));
    const avatarKey = `installers/${installerId}/avatar-${hashedName(demo.avatar, avatarData)}`;
    await writeFile(join(mediaRoot, avatarKey), avatarData);

    const installer = {
      id: installerId,
      userId,
      slug: slugify(demo.businessName),
      kind: demo.kind,
      businessName: demo.businessName,
      avatarKey,
      phone: `6000000${String(number).padStart(2, "0")}`,
      basePostalCode: demo.postalCode,
      baseCity: demo.city,
      serviceRadiusKm: demo.radiusKm,
      yearsExperience: demo.years,
      fgasCertificate: `DEMO-FG-${number}`,
      riteNumber: `DEMO-RITE-${number}`,
      insurer: "Aseguradora de demostración",
      insurancePolicy: `DEMO-RC-${number}`,
      // A year from today, so a demo profile never shows an expired policy.
      insuranceExpiry: new Date(now + 365 * DAY_MS).toISOString().slice(0, 10),
      bio: demo.bio,
      status: "verificado" as const,
      isDemo: true,
      // Joined before their oldest review.
      createdAt: new Date(now - (320 + number * 6) * DAY_MS),
    };
    await db.insert(schema.installers).values(installer).onConflictDoUpdate({
      target: schema.installers.id,
      set: installer,
    });

    await db
      .delete(schema.reviews)
      .where(and(eq(schema.reviews.installerId, installerId), eq(schema.reviews.isDemo, true)));
    await db.delete(schema.installerPhotos).where(eq(schema.installerPhotos.installerId, installerId));

    for (const [reviewIndex, review] of demo.reviews.entries()) {
      await db.insert(schema.reviews).values({
        id: `demo-review-${number}-${reviewIndex + 1}`,
        installerId,
        orderId: null,
        authorName: review.author,
        rating: review.rating,
        comment: review.comment,
        isDemo: true,
        createdAt: new Date(now - reviewDaysAgo(index, reviewIndex) * DAY_MS),
      });
      reviewCount += 1;
    }

    for (const [photoIndex, photo] of demo.photos.entries()) {
      const source = join(PHOTOS_DIR, photo.file);
      const data = await readFile(source);
      const { width, height } = await sharp(data).metadata();
      if (!width || !height) throw new Error(`Could not read the size of ${source}`);

      const storageKey = `installers/${installerId}/${hashedName(photo.file, data)}`;
      await writeFile(join(mediaRoot, storageKey), data);

      await db.insert(schema.installerPhotos).values({
        id: `demo-photo-${number}-${photoIndex + 1}`,
        installerId,
        storageKey,
        width,
        height,
        caption: photo.caption,
        createdAt: new Date(now - (30 + index * 4 + photoIndex * 17) * DAY_MS),
      });
      photoCount += 1;
    }
  }

  console.log(
    `[db:demo] ${DEMO_INSTALLERS.length} instaladores, ${reviewCount} reseñas y ${photoCount} fotos de demostración listos en ${url}`,
  );
}

main().catch((error: unknown) => {
  console.error("[db:demo] No se pudieron cargar los datos de demostración", error);
  process.exit(1);
});
