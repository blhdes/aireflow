import { BadgeCheck, BriefcaseBusiness, LocateFixed, MapPin, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { INSTALLER_KIND_LABELS, type InstallerKind } from "@/lib/domain";
import { formatDistance, pluralize } from "@/lib/format";
import { eyebrow } from "@/lib/styles";
import { InstallerAvatar } from "./installer-avatar";
import { Rating } from "./rating";

type InstallerCardProps = {
  slug: string;
  kind: InstallerKind;
  businessName: string;
  avatarUrl: string | null;
  baseCity: string;
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  yearsExperience?: number;
  distanceKm?: number;
  isDemo: boolean;
};

type Detail = { icon: LucideIcon; text: string };

export function InstallerCard(props: InstallerCardProps) {
  const details: Detail[] = [];
  if (props.distanceKm !== undefined) {
    details.push({ icon: LocateFixed, text: formatDistance(props.distanceKm) });
  }
  if (props.yearsExperience !== undefined) {
    details.push({
      icon: BriefcaseBusiness,
      text: `${pluralize(props.yearsExperience, "año", "años")} de experiencia`,
    });
  }
  if (props.completedJobs > 0) {
    details.push({
      icon: Wrench,
      text: `${pluralize(props.completedJobs, "instalación", "instalaciones")} con Aireflow`,
    });
  }

  return (
    <Link
      href={`/instaladores/${props.slug}`}
      className="glass flex flex-col gap-4 rounded-3xl p-5 transition-colors hover:bg-mist-wash"
    >
      <div className="flex items-center gap-4">
        <InstallerAvatar name={props.businessName} kind={props.kind} avatarUrl={props.avatarUrl} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className={eyebrow}>{INSTALLER_KIND_LABELS[props.kind]}</p>
          <h3 className="flex items-center gap-1.5 font-medium tracking-tight">
            {props.businessName}
            {/* Only verified technicians are listed. */}
            <BadgeCheck aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
            <span className="sr-only">, verificado</span>
          </h3>
          <p className="flex items-center gap-1 text-sm text-ink-soft">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            {props.baseCity}
          </p>
        </div>
      </div>
      <Rating rating={props.rating} count={props.reviewCount} />
      {details.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-faint">
          {details.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon aria-hidden="true" className="size-3.5 shrink-0" />
              {text}
            </li>
          ))}
        </ul>
      )}
      {props.isDemo && <p className="text-xs text-ink-faint">Perfil de demostración</p>}
    </Link>
  );
}
