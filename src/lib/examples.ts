import "server-only";
import { cacheLife } from "next/cache";
import { addDays, todayInSpain } from "./install-dates";
import type { InstallerCandidate } from "./installer-types";

// Made-up data for the miniatures that explain how Aireflow works. Every section that shows
// them says the screens use example data, and the technicians are the site's labelled demo
// profiles (names checked so they match no real installer in the same town).

export const EXAMPLE_ORDER_CODE = "AF-7K2M-9QXD-4HTP";

export const EXAMPLE_CUSTOMER = { firstName: "Laura", fullName: "Laura Pérez", phone: "600 000 000" };

export const EXAMPLE_ADDRESS = { address: "Carrer Major 12", postalCode: "08201", city: "Sabadell" };

/**
 * Shown as "Perfil de demostración", like the demo profiles in the directory. Their pictures are
 * copies of the demo seed's (`scripts/demo-photos/avatars/`, credits there).
 */
export const EXAMPLE_TECHNICIANS: InstallerCandidate[] = [
  {
    id: "ejemplo-laia-sallares",
    slug: "laia-sallares",
    kind: "autonomo",
    businessName: "Laia Sallarès",
    avatarUrl: "/examples/laia-sallares.webp",
    baseCity: "Sabadell",
    rating: 4.9,
    reviewCount: 6,
    completedJobs: 6,
    distanceKm: 1.8,
    isDemo: true,
  },
  {
    id: "ejemplo-climatitzacio-vilaro",
    slug: "climatitzacio-vilaro",
    kind: "empresa",
    businessName: "Climatització Vilaró",
    avatarUrl: "/examples/climatitzacio-vilaro.webp",
    baseCity: "Barcelona",
    rating: 4.7,
    reviewCount: 9,
    completedJobs: 9,
    distanceKm: 19,
    isDemo: true,
  },
];

/**
 * Example dates counted from today and refreshed once a day, so a miniature never shows a
 * day that has already gone.
 */
export async function getExampleDates(): Promise<{ today: string; tomorrow: string; nextWeek: string }> {
  "use cache";
  cacheLife("days");
  const today = todayInSpain(new Date());
  return { today, tomorrow: addDays(today, 1), nextWeek: addDays(today, 8) };
}
