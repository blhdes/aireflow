import Link from "next/link";
import { formatDistance, pluralize } from "@/lib/format";
import { InitialsAvatar } from "./initials-avatar";
import { Rating } from "./rating";

type InstallerCardProps = {
  slug: string;
  businessName: string;
  baseCity: string;
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  yearsExperience?: number;
  distanceKm?: number;
  isDemo: boolean;
};

export function InstallerCard(props: InstallerCardProps) {
  const details = [
    props.distanceKm === undefined ? null : formatDistance(props.distanceKm),
    props.yearsExperience === undefined ? null : `${pluralize(props.yearsExperience, "año", "años")} de experiencia`,
    props.completedJobs > 0 ? `${pluralize(props.completedJobs, "instalación", "instalaciones")} con Aireflow` : null,
  ].filter(Boolean);

  return (
    <Link
      href={`/instaladores/${props.slug}`}
      className="glass flex flex-col gap-4 rounded-3xl p-5 transition-colors hover:bg-mist-wash"
    >
      <div className="flex items-center gap-4">
        <InitialsAvatar name={props.businessName} />
        <div className="flex flex-col">
          <h3 className="font-medium tracking-tight">{props.businessName}</h3>
          <p className="text-sm text-ink-soft">{props.baseCity}</p>
        </div>
      </div>
      <Rating rating={props.rating} count={props.reviewCount} />
      {details.length > 0 && <p className="text-xs text-ink-faint">{details.join(" · ")}</p>}
      {props.isDemo && <p className="text-xs text-ink-faint">Perfil de demostración</p>}
    </Link>
  );
}
