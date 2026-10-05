import "server-only";
import { POSTAL_CODES_CSV } from "@/data/postal-codes-es";

export type GeoPoint = { lat: number; lng: number; place: string };

let index: Map<string, GeoPoint> | null = null;

/** Parsed on first use and kept in memory (about 11.000 postal codes). */
function postalCodeIndex(): Map<string, GeoPoint> {
  if (index) return index;
  index = new Map();
  for (const line of POSTAL_CODES_CSV.split("\n")) {
    const [code, lat, lng, place] = line.split(",");
    if (!code || !lat || !lng) continue;
    index.set(code, { lat: Number(lat), lng: Number(lng), place: place ?? "" });
  }
  return index;
}

export function lookupPostalCode(postalCode: string): GeoPoint | null {
  return postalCodeIndex().get(postalCode) ?? null;
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance between two points (haversine formula). */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
