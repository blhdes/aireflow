// Installer data sent to the browser. Safe to import from client components.
import type { InstallerKind } from "./domain";

export type InstallerCandidate = {
  id: string;
  slug: string;
  kind: InstallerKind;
  businessName: string;
  /** Profile photo or logo, or null to show initials. */
  avatarUrl: string | null;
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
