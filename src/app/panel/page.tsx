import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { removeInstallerAvatar } from "@/app/actions/installers";
import { InstallerProfileForm } from "@/components/installer-profile-form";
import { AvatarUploader } from "@/components/panel/avatar-uploader";
import { JobsList } from "@/components/panel/jobs-list";
import { InstallerPanelHeader } from "@/components/panel/panel-header";
import { PhotoGrid } from "@/components/panel/photo-grid";
import { PhotoUploader } from "@/components/photo-uploader";
import { ReviewsList } from "@/components/reviews-list";
import { requireSession } from "@/lib/auth";
import { scheduleDateBounds } from "@/lib/install-dates";
import { getInstallerForUser, mediaUrl } from "@/lib/installers";
import { container } from "@/lib/styles";

export const metadata: Metadata = { title: "Panel de instalador", robots: { index: false, follow: false } };

export default function InstallerPanelPage() {
  return (
    <div className={`${container} pt-14`}>
      <Suspense fallback={<div className="glass h-96 rounded-3xl opacity-60" aria-hidden="true" />}>
        <PanelContent />
      </Suspense>
    </div>
  );
}

const sectionStyles = "glass flex flex-col gap-6 rounded-3xl p-6 sm:p-8";

async function PanelContent() {
  const session = await requireSession("/panel");
  const installer = await getInstallerForUser(session.user.id);
  if (!installer) redirect("/instaladores/alta");

  return (
    <div className="flex flex-col gap-10">
      <InstallerPanelHeader
        installer={{ ...installer, avatarUrl: installer.avatarKey ? mediaUrl(installer.avatarKey) : null }}
      />

      <section className={sectionStyles}>
        <h2 className="text-xl font-semibold tracking-tight">Trabajos asignados</h2>
        <JobsList jobs={installer.orders} dateBounds={scheduleDateBounds()} />
      </section>

      <section className={sectionStyles}>
        <h2 className="text-xl font-semibold tracking-tight">
          {installer.kind === "autonomo" ? "Tu foto de perfil" : "Logotipo de tu empresa"}
        </h2>
        <p className="max-w-2xl text-sm text-pretty text-ink-soft">
          Aparece en tu perfil, en el listado de instaladores y cuando un cliente elige técnico al
          hacer su pedido.
        </p>
        <AvatarUploader kind={installer.kind} />
        {installer.avatarKey && (
          <form action={removeInstallerAvatar}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-sm text-ink-faint underline-offset-4 hover:text-ink hover:underline"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Quitar la imagen actual
            </button>
          </form>
        )}
      </section>

      <section className={sectionStyles}>
        <h2 className="text-xl font-semibold tracking-tight">Fotos de tus trabajos</h2>
        <PhotoGrid photos={installer.photos} />
        <PhotoUploader />
      </section>

      <section className={sectionStyles}>
        <h2 className="text-xl font-semibold tracking-tight">Reseñas</h2>
        <ReviewsList
          reviews={installer.reviews}
          empty="Cuando termines instalaciones, los clientes podrán valorarte aquí."
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Tu perfil</h2>
        <InstallerProfileForm
          mode="update"
          defaults={{
            kind: installer.kind,
            businessName: installer.businessName,
            phone: installer.phone,
            basePostalCode: installer.basePostalCode,
            baseCity: installer.baseCity,
            serviceRadiusKm: String(installer.serviceRadiusKm),
            yearsExperience: String(installer.yearsExperience),
            fgasCertificate: installer.fgasCertificate,
            riteNumber: installer.riteNumber ?? "",
            insurer: installer.insurer ?? "",
            insurancePolicy: installer.insurancePolicy ?? "",
            insuranceExpiry: installer.insuranceExpiry ?? "",
            bio: installer.bio,
          }}
        />
      </section>
    </div>
  );
}
