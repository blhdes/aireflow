// Installer data sent to the browser. Safe to import from client components.

export type InstallerCandidate = {
  id: string;
  slug: string;
  businessName: string;
  baseCity: string;
  /** Average review score (1 to 5), or null when there are no reviews yet. */
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  distanceKm: number;
  isDemo: boolean;
};

export type InstallerSearchResponse =
  | { served: false; candidates: [] }
  | { served: true; candidates: InstallerCandidate[] };
