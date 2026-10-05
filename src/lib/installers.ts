import "server-only";
import { and, avg, count, desc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { installerPhotos, installers, orders, reviews } from "@/db/schema";
import type { InstallerKind, InstallerMode, OrderStatus } from "./domain";
import { distanceKm, lookupPostalCode } from "./geo";
import type { InstallerCandidate } from "./installer-types";

export const INSTALLERS_TAG = "installers";

const COMPLETED: OrderStatus[] = ["instalado", "en_seguimiento"];
const ACTIVE: OrderStatus[] = ["recibido", "instalacion_programada"];

export type InstallerSummary = {
  id: string;
  slug: string;
  kind: InstallerKind;
  businessName: string;
  avatarKey: string | null;
  baseCity: string;
  basePostalCode: string;
  serviceRadiusKm: number;
  yearsExperience: number;
  isDemo: boolean;
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  /** Jobs assigned but not installed yet. Used to spread work fairly. */
  activeJobs: number;
};

/** Verified installers with review and job stats. Refresh with updateTag(INSTALLERS_TAG). */
export async function getVerifiedInstallers(): Promise<InstallerSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(INSTALLERS_TAG);

  const rows = await db.query.installers.findMany({
    where: eq(installers.status, "verificado"),
    columns: {
      id: true,
      slug: true,
      kind: true,
      businessName: true,
      avatarKey: true,
      baseCity: true,
      basePostalCode: true,
      serviceRadiusKm: true,
      yearsExperience: true,
      isDemo: true,
    },
  });
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.id);

  const ratingRows = await db
    .select({ installerId: reviews.installerId, average: avg(reviews.rating), total: count() })
    .from(reviews)
    .where(inArray(reviews.installerId, ids))
    .groupBy(reviews.installerId);

  const jobRows = await db
    .select({ installerId: orders.installerId, status: orders.status, total: count() })
    .from(orders)
    .where(inArray(orders.installerId, ids))
    .groupBy(orders.installerId, orders.status);

  return rows.map((row) => {
    const ratings = ratingRows.find((item) => item.installerId === row.id);
    const jobs = jobRows.filter((item) => item.installerId === row.id);
    const sumJobs = (statuses: OrderStatus[]) =>
      jobs.filter((job) => statuses.includes(job.status)).reduce((sum, job) => sum + job.total, 0);

    return {
      ...row,
      rating: ratings?.average ? Number(ratings.average) : null,
      reviewCount: ratings?.total ?? 0,
      completedJobs: sumJobs(COMPLETED),
      activeJobs: sumJobs(ACTIVE),
    };
  });
}

// ---- Ranking -------------------------------------------------------------------------

/**
 * Average pulled towards a prior so one 5-star review doesn't beat 40 reviews of 4.8.
 * New installers start at the prior (4.2) instead of zero, so they still get work.
 */
const PRIOR_MEAN = 4.2;
const PRIOR_WEIGHT = 3;

export function weightedRating(installer: Pick<InstallerSummary, "rating" | "reviewCount">): number {
  const total = (installer.rating ?? 0) * installer.reviewCount;
  return (PRIOR_MEAN * PRIOR_WEIGHT + total) / (PRIOR_WEIGHT + installer.reviewCount);
}

type InstallerInRange = InstallerSummary & { distanceKm: number };

/**
 * The "automatic" choice. Balances three things, each scaled from 0 to 1:
 * reviews (45 %), closeness within their service radius (35 %) and how free they are (20 %).
 * The workload part spreads jobs, so the best-rated technician doesn't get every order.
 */
export function balancedScore(installer: InstallerInRange): number {
  const quality = (weightedRating(installer) - 1) / 4;
  const proximity = 1 - Math.min(installer.distanceKm / installer.serviceRadiusKm, 1);
  const availability = 1 / (1 + installer.activeJobs);
  return 0.45 * quality + 0.35 * proximity + 0.2 * availability;
}

export function rankInstallers(list: InstallerInRange[], mode: InstallerMode): InstallerInRange[] {
  switch (mode) {
    case "valoracion":
      return list.toSorted(
        (a, b) => weightedRating(b) - weightedRating(a) || a.distanceKm - b.distanceKm,
      );
    case "cercania":
      return list.toSorted(
        (a, b) => a.distanceKm - b.distanceKm || weightedRating(b) - weightedRating(a),
      );
    case "automatico":
      return list.toSorted(
        (a, b) => balancedScore(b) - balancedScore(a) || a.activeJobs - b.activeJobs,
      );
  }
}

/** Verified installers whose service area covers this postal code, best first. */
export async function findInstallersFor(
  postalCode: string,
  mode: InstallerMode,
): Promise<InstallerInRange[]> {
  const customer = lookupPostalCode(postalCode);
  if (!customer) return [];

  const inRange = (await getVerifiedInstallers()).flatMap((installer) => {
    const base = lookupPostalCode(installer.basePostalCode);
    if (!base) {
      console.error(`[installers] ${installer.id} has an unknown base postal code ${installer.basePostalCode}`);
      return [];
    }
    const distance = distanceKm(customer, base);
    return distance <= installer.serviceRadiusKm ? [{ ...installer, distanceKm: distance }] : [];
  });

  return rankInstallers(inRange, mode);
}

export function toCandidate(installer: InstallerInRange): InstallerCandidate {
  return {
    id: installer.id,
    slug: installer.slug,
    kind: installer.kind,
    businessName: installer.businessName,
    avatarUrl: installer.avatarKey ? mediaUrl(installer.avatarKey) : null,
    baseCity: installer.baseCity,
    rating: installer.rating,
    reviewCount: installer.reviewCount,
    completedJobs: installer.completedJobs,
    distanceKm: Math.round(installer.distanceKm * 10) / 10,
    isDemo: installer.isDemo,
  };
}

// ---- Profiles ------------------------------------------------------------------------

/** Public profile of a verified installer, with photos and reviews. */
export async function getPublicInstaller(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(INSTALLERS_TAG);

  const installer = await db.query.installers.findFirst({
    where: and(eq(installers.slug, slug), eq(installers.status, "verificado")),
    with: {
      photos: { orderBy: [desc(installerPhotos.createdAt)] },
      reviews: { orderBy: [desc(reviews.createdAt)] },
    },
  });
  if (!installer) return null;

  const stats = (await getVerifiedInstallers()).find((item) => item.id === installer.id);
  return {
    ...installer,
    rating: stats?.rating ?? null,
    reviewCount: stats?.reviewCount ?? 0,
    completedJobs: stats?.completedJobs ?? 0,
  };
}

export type PublicInstaller = NonNullable<Awaited<ReturnType<typeof getPublicInstaller>>>;

/** The signed-in installer's own profile, any status. Never cached: it's private. */
export async function getInstallerForUser(userId: string) {
  const installer = await db.query.installers.findFirst({
    where: eq(installers.userId, userId),
    with: {
      photos: { orderBy: [desc(installerPhotos.createdAt)] },
      reviews: { orderBy: [desc(reviews.createdAt)] },
      orders: { orderBy: [desc(orders.createdAt)], with: { items: true } },
    },
  });
  return installer ?? null;
}

export type OwnInstaller = NonNullable<Awaited<ReturnType<typeof getInstallerForUser>>>;

export function mediaUrl(storageKey: string): string {
  return `/media/${storageKey}`;
}
