import "server-only";
import { cacheLife } from "next/cache";
import { addDays, todayInSpain } from "./install-dates";
import type { InstallerCandidate } from "./installer-types";

// Made-up data for the miniatures that explain how Aireflow works. Every section that shows
// them says the screens use example data, and the technicians are the site's labelled demo
// profiles (names checked so they match no real installer in the same town).

export const EXAMPLE_ORDER_CODE = "AF-7K2M-9QXD-4HTP";

export const EXAMPLE_CUSTOMER = {
  firstName: "Laura",
  fullName: "Laura Pérez",
  phone: "600 000 000",
  contactChannel: "whatsapp",
} as const;

export const EXAMPLE_ADDRESS = { address: "Carrer Major 12", postalCode: "08201", city: "Sabadell" };

// The technicians are the site's labelled demo profiles ("Perfil de demostración"), with their
// demo ratings. Each miniature uses a different one, so no face repeats across the pages.
// Their pictures are copies of the demo seed's (`scripts/demo-photos/avatars/`, credits there).

const LAIA: InstallerCandidate = {
  id: "ejemplo-laia-sallares",
  slug: "laia-sallares",
  kind: "autonomo",
  businessName: "Laia Sallarès",
  avatarUrl: "/examples/laia-sallares.webp",
  baseCity: "Sabadell",
  rating: 4.7,
  reviewCount: 6,
  completedJobs: 6,
  distanceKm: 1.8,
  isDemo: true,
};

const VILARO: InstallerCandidate = {
  id: "ejemplo-climatitzacio-vilaro",
  slug: "climatitzacio-vilaro",
  kind: "empresa",
  businessName: "Climatització Vilaró",
  avatarUrl: "/examples/climatitzacio-vilaro.webp",
  baseCity: "Barcelona",
  rating: 4.8,
  reviewCount: 9,
  completedJobs: 9,
  distanceKm: 19,
  isDemo: true,
};

const IMRAN: InstallerCandidate = {
  id: "ejemplo-imran-javed",
  slug: "imran-javed",
  kind: "autonomo",
  businessName: "Imran Javed",
  avatarUrl: "/examples/imran-javed.webp",
  baseCity: "Badalona",
  rating: 4.8,
  reviewCount: 5,
  completedJobs: 5,
  distanceKm: 17,
  isDemo: true,
};

const FRED_I_CALOR: InstallerCandidate = {
  id: "ejemplo-fred-i-calor-sants",
  slug: "fred-i-calor-sants",
  kind: "empresa",
  businessName: "Fred i Calor Sants",
  avatarUrl: "/examples/fred-i-calor-sants.webp",
  baseCity: "Barcelona",
  rating: 4.6,
  reviewCount: 5,
  completedJobs: 5,
  distanceKm: 21,
  isDemo: true,
};

const NIL: InstallerCandidate = {
  id: "ejemplo-nil-prats",
  slug: "nil-prats",
  kind: "autonomo",
  businessName: "Nil Prats",
  avatarUrl: "/examples/nil-prats.webp",
  baseCity: "L'Hospitalet de Llobregat",
  rating: null,
  reviewCount: 0,
  completedJobs: 0,
  distanceKm: 22,
  isDemo: true,
};

/** The list at checkout, sorted by rating. */
export const EXAMPLE_PICKER_TECHNICIANS = [VILARO, IMRAN];
/** The one with the installation date agreed. */
export const EXAMPLE_ORDER_TECHNICIAN = FRED_I_CALOR;
/** The one the customer reviews once the unit is installed. */
export const EXAMPLE_INSTALLED_TECHNICIAN = LAIA;
/** A technician who has just signed up: no reviews yet. */
export const EXAMPLE_NEW_INSTALLER = NIL;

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
