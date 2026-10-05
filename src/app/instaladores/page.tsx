import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { INSTALLER_MODE_ICONS } from "@/components/domain-icons";
import { FeatureCard } from "@/components/feature-card";
import { InstallerCard } from "@/components/installer-card";
import { INSTALLER_MODE_COPY, INSTALLER_MODES } from "@/lib/domain";
import { pluralize } from "@/lib/format";
import { findInstallersFor, getVerifiedInstallers, mediaUrl, weightedRating } from "@/lib/installers";
import { isServedPostalCode, servedProvincesText, SPANISH_POSTAL_CODE } from "@/lib/service-area";
import { buttonStyles, container, eyebrow, fieldStyles } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Instaladores",
  description: "Técnicos de aire acondicionado verificados, con fotos de sus trabajos y reseñas de clientes.",
};

export default function InstallersPage({ searchParams }: PageProps<"/instaladores">) {
  return (
    <div className={`${container} flex flex-col gap-16 pt-14`}>
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Instaladores</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Técnicos verificados en tu zona</h1>
        <p className="text-pretty text-ink-soft">
          Profesionales independientes y empresas instaladoras. Todos tienen el certificado de
          manipulación de gases fluorados y lo comprobamos antes de que aparezcan aquí. Mira sus
          trabajos y lo que opinan sus clientes.
        </p>
      </header>

      <Suspense fallback={<div className="glass h-64 rounded-3xl opacity-60" aria-hidden="true" />}>
        <InstallerResults searchParams={searchParams} />
      </Suspense>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold tracking-tight">Cómo eliges a tu técnico</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {INSTALLER_MODES.map((mode) => (
            <FeatureCard
              key={mode}
              icon={INSTALLER_MODE_ICONS[mode]}
              title={INSTALLER_MODE_COPY[mode].label}
              text={INSTALLER_MODE_COPY[mode].description}
            />
          ))}
        </div>
        <p className="text-sm text-ink-soft">Lo eliges al hacer el pedido, después de poner tu dirección.</p>
      </section>

      <section className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">¿Eres instalador?</h2>
        <p className="max-w-xl text-pretty text-ink-soft">
          Tanto si trabajas por tu cuenta como si tienes una empresa: crea tu perfil con tus trabajos,
          recibe instalaciones cerca de ti y construye tu reputación con reseñas de clientes reales.
        </p>
        <Link href="/instaladores/alta" className={buttonStyles.primary}>
          Darme de alta
        </Link>
      </section>
    </div>
  );
}

async function InstallerResults({ searchParams }: Pick<PageProps<"/instaladores">, "searchParams">) {
  const raw = (await searchParams).cp;
  const postalCode = typeof raw === "string" && SPANISH_POSTAL_CODE.test(raw) ? raw : null;

  const results = postalCode
    ? (await findInstallersFor(postalCode, "automatico")).map((installer) => ({
        ...installer,
        distance: installer.distanceKm,
      }))
    : (await getVerifiedInstallers())
        .toSorted((a, b) => weightedRating(b) - weightedRating(a))
        .map((installer) => ({ ...installer, distance: undefined }));

  return (
    <section className="flex flex-col gap-6">
      <form action="/instaladores" className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="cp" className="text-sm font-medium">
            Tu código postal
          </label>
          <input
            id="cp"
            name="cp"
            defaultValue={postalCode ?? ""}
            inputMode="numeric"
            maxLength={5}
            placeholder="08012"
            className={`${fieldStyles} h-11 w-40`}
          />
        </div>
        <button type="submit" className={buttonStyles.glass}>
          <Search aria-hidden="true" className="size-4" />
          Buscar
        </button>
      </form>

      {postalCode && !isServedPostalCode(postalCode) && (
        <p className="text-sm text-ink-soft">Por ahora instalamos en {servedProvincesText}.</p>
      )}

      <p className="text-sm text-ink-soft">
        {postalCode
          ? `${pluralize(results.length, "técnico cubre", "técnicos cubren")} el ${postalCode}`
          : pluralize(results.length, "técnico verificado", "técnicos verificados")}
      </p>

      {results.length === 0 ? (
        <p className="glass rounded-3xl p-6 text-sm text-ink-soft">
          Aún no hay técnicos verificados aquí. Si haces un pedido, te asignaremos uno de nuestra red.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((installer) => (
            <InstallerCard
              key={installer.id}
              slug={installer.slug}
              kind={installer.kind}
              businessName={installer.businessName}
              avatarUrl={installer.avatarKey ? mediaUrl(installer.avatarKey) : null}
              baseCity={installer.baseCity}
              rating={installer.rating}
              reviewCount={installer.reviewCount}
              completedJobs={installer.completedJobs}
              yearsExperience={installer.yearsExperience}
              distanceKm={installer.distance}
              isDemo={installer.isDemo}
            />
          ))}
        </div>
      )}
    </section>
  );
}
