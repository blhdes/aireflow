import { BadgeCheck, BriefcaseBusiness, Info, Radius, Wrench, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InstallerAvatar } from "@/components/installer-avatar";
import { Rating } from "@/components/rating";
import { ReviewsList } from "@/components/reviews-list";
import { INSTALLER_KIND_LABELS } from "@/lib/domain";
import { pluralize } from "@/lib/format";
import { getPublicInstaller, mediaUrl } from "@/lib/installers";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export async function generateMetadata({ params }: PageProps<"/instaladores/[slug]">): Promise<Metadata> {
  const installer = await getPublicInstaller((await params).slug);
  if (!installer) return { title: "Instalador no encontrado" };
  return {
    title: `${installer.businessName}, instalador en ${installer.baseCity}`,
    description: installer.bio.slice(0, 160),
  };
}

export default function InstallerProfilePage({ params }: PageProps<"/instaladores/[slug]">) {
  return (
    <div className={`${container} pt-10`}>
      <Suspense fallback={<div className="glass h-96 rounded-3xl opacity-60" aria-hidden="true" />}>
        <InstallerProfile params={params} />
      </Suspense>
    </div>
  );
}

async function InstallerProfile({ params }: Pick<PageProps<"/instaladores/[slug]">, "params">) {
  const installer = await getPublicInstaller((await params).slug);
  if (!installer) notFound();

  const facts: { icon: LucideIcon; text: string }[] = [
    { icon: BriefcaseBusiness, text: `${pluralize(installer.yearsExperience, "año", "años")} de experiencia` },
    { icon: Radius, text: `Trabaja hasta ${installer.serviceRadiusKm} km alrededor de ${installer.baseCity}` },
  ];
  if (installer.completedJobs > 0) {
    facts.push({
      icon: Wrench,
      text: `${pluralize(installer.completedJobs, "instalación", "instalaciones")} con Aireflow`,
    });
  }

  return (
    <div className="flex flex-col gap-10">
      <nav aria-label="Ruta" className="text-sm text-ink-faint">
        <Link href="/instaladores" className="hover:text-ink">
          Instaladores
        </Link>
        <span className="px-2">/</span>
        <span className="text-ink-soft">{installer.businessName}</span>
      </nav>

      <header className="glass flex flex-col gap-6 rounded-[2rem] p-6 sm:flex-row sm:items-center sm:p-8">
        <InstallerAvatar
          name={installer.businessName}
          kind={installer.kind}
          avatarUrl={installer.avatarKey ? mediaUrl(installer.avatarKey) : null}
          size="lg"
        />
        <div className="flex flex-1 flex-col gap-2">
          <p className={eyebrow}>
            {INSTALLER_KIND_LABELS[installer.kind]} · {installer.baseCity}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">{installer.businessName}</h1>
          <Rating rating={installer.rating} count={installer.reviewCount} />
          <ul className="mt-2 flex flex-col gap-1.5 text-sm text-ink-soft">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
                {text}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <BadgeCheck aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
              Certificado de gases fluorados verificado por Aireflow
            </li>
          </ul>
          {installer.isDemo && (
            <p className="mt-2 flex items-center gap-2 text-sm text-ink-faint">
              <Info aria-hidden="true" className="size-4 shrink-0" />
              Perfil de demostración, con datos ficticios.
            </p>
          )}
        </div>
      </header>

      <section className="flex max-w-3xl flex-col gap-3">
        <h2 className="text-xl font-semibold tracking-tight">Sobre {installer.businessName}</h2>
        <p className="text-pretty whitespace-pre-line text-ink-soft">{installer.bio}</p>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="text-xl font-semibold tracking-tight">Trabajos</h2>
        {installer.photos.length === 0 ? (
          <p className="text-sm text-ink-soft">Todavía no ha subido fotos de sus trabajos.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {installer.photos.map((photo) => (
              <li key={photo.id} className="glass flex flex-col gap-3 rounded-3xl p-3">
                <Image
                  src={mediaUrl(photo.storageKey)}
                  alt={photo.caption}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
                <p className="px-2 pb-2 text-sm text-ink-soft">{photo.caption}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex max-w-3xl flex-col gap-5">
        <h2 className="text-xl font-semibold tracking-tight">Reseñas</h2>
        <ReviewsList reviews={installer.reviews} empty="Todavía no tiene reseñas." />
      </section>

      <section className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-semibold tracking-tight">¿Quieres que te instale tu equipo?</h2>
        <p className="max-w-xl text-sm text-ink-soft">
          Elige tu modelo y, al hacer el pedido, escoge a {installer.businessName} en la lista de técnicos
          de tu zona.
        </p>
        <Link href="/catalogo" className={buttonStyles.primary}>
          Ver catálogo
        </Link>
      </section>
    </div>
  );
}
