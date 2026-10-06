import { BadgeCheck, CircleAlert, Hourglass, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { INSTALLER_STATUS_LABELS, type InstallerKind, type InstallerStatus } from "@/lib/domain";
import { eyebrow } from "@/lib/styles";
import { InstallerAvatar } from "../installer-avatar";

const STATUS_ICONS: Record<InstallerStatus, LucideIcon> = {
  pendiente: Hourglass,
  verificado: BadgeCheck,
  suspendido: CircleAlert,
};

type InstallerPanelHeaderProps = {
  installer: {
    slug: string;
    kind: InstallerKind;
    businessName: string;
    avatarUrl: string | null;
    status: InstallerStatus;
  };
  /** The panel's main heading; a paragraph inside screen miniatures, so a page keeps one h1. */
  as?: "h1" | "p";
};

/** Top of the installer panel: who they are, whether they're verified, and what that means. */
export function InstallerPanelHeader({ installer, as: Title = "h1" }: InstallerPanelHeaderProps) {
  const StatusIcon = STATUS_ICONS[installer.status];

  return (
    <header className="flex flex-col gap-3">
      <p className={eyebrow}>Panel de instalador</p>
      <div className="flex items-center gap-4">
        <InstallerAvatar name={installer.businessName} kind={installer.kind} avatarUrl={installer.avatarUrl} size="lg" />
        <Title className="text-4xl font-semibold tracking-tight">{installer.businessName}</Title>
      </div>
      <p className="flex items-center gap-2 text-sm text-ink-soft">
        <StatusIcon aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
        {INSTALLER_STATUS_LABELS[installer.status]}
        {installer.status === "verificado" && (
          <>
            {" · "}
            <Link href={`/instaladores/${installer.slug}`} className="text-ink underline underline-offset-4">
              Ver mi perfil público
            </Link>
          </>
        )}
      </p>
      {installer.status === "pendiente" && (
        <p className="max-w-2xl rounded-2xl bg-mist-wash px-4 py-3 text-sm">
          Estamos revisando tu certificado de gases fluorados, tu inscripción como empresa instaladora
          y tu seguro. Cuando lo verifiquemos, tu perfil será público y empezarás a recibir instalaciones
          en tu zona. Mientras tanto, ve subiendo fotos de tus trabajos.
        </p>
      )}
    </header>
  );
}
