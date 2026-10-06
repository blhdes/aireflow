import Link from "next/link";
import type { InstallerKind } from "@/lib/domain";
import { eyebrow } from "@/lib/styles";
import { InstallerAvatar } from "./installer-avatar";

export type OrderTechnician = {
  slug: string;
  kind: InstallerKind;
  businessName: string;
  avatarUrl: string | null;
  baseCity: string;
};

/** Who installs the equipment and looks after it afterwards, or that we're still choosing. */
export function OrderTechnicianCard({ technician }: { technician: OrderTechnician | null }) {
  return (
    <section className="glass flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
      <h2 className={eyebrow}>Tu técnico</h2>
      {technician ? (
        <div className="flex items-center gap-4">
          <InstallerAvatar name={technician.businessName} kind={technician.kind} avatarUrl={technician.avatarUrl} />
          <p className="text-sm text-ink-soft">
            <Link
              href={`/instaladores/${technician.slug}`}
              className="font-medium text-ink underline underline-offset-4"
            >
              {technician.businessName}
            </Link>{" "}
            ({technician.baseCity}) se encargará de la instalación y del seguimiento de tu equipo.
          </p>
        </div>
      ) : (
        <p className="text-sm text-ink-soft">
          Estamos asignando un técnico de nuestra red en tu zona. Te avisaremos antes de la visita.
        </p>
      )}
    </section>
  );
}
