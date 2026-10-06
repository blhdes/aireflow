import { AirVent, History, MapPin, Wrench, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { INSTALLER_MODE_ICONS } from "@/components/domain-icons";
import { FeatureCard } from "@/components/feature-card";
import {
  FollowUpPreview,
  ProductPreview,
  ScheduledOrderPreview,
} from "@/components/how-it-works/customer-previews";
import { StepColumns, type HowItWorksStep } from "@/components/how-it-works/step-layouts";
import { ProductCard } from "@/components/product-card";
import { Tweak } from "@/components/tweak";
import { getCatalog, getHighlightProduct, groupByFamily, installedPriceCents } from "@/lib/catalog";
import { INSTALLER_MODE_COPY, INSTALLER_MODES } from "@/lib/domain";
import { formatEuros } from "@/lib/format";
import { servedProvincesText } from "@/lib/service-area";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export default async function HomePage() {
  const catalog = await getCatalog();
  const featured = groupByFamily(catalog)
    .filter((family) => family.featured)
    .slice(0, 4);
  const highlight = await getHighlightProduct();
  const highlightPhoto = highlight?.images[0];
  const highlightPrice = highlight ? installedPriceCents(highlight) : null;

  // The short version of /como-funciona, each step with the screen where it happens.
  // The icons go on both versions of the tweak: the cards ("antes") and beside each title ("ahora").
  const steps: (HowItWorksStep & { icon: LucideIcon })[] = [
    {
      icon: AirVent,
      title: "Eliges el modelo",
      text: "Comparamos el mismo equipo en varios distribuidores y te mostramos el precio final con la instalación incluida.",
      preview: highlight && <ProductPreview product={highlight} />,
    },
    {
      icon: Wrench,
      title: "Un técnico lo instala",
      text: "Eliges a tu técnico por valoración, por cercanía o dejas que lo asignemos. Acude el día que acordamos contigo y comprueba que todo funciona.",
      preview: <ScheduledOrderPreview />,
    },
    {
      icon: History,
      title: "Lo cuidamos de por vida",
      text: "Averías, dudas, revisiones y reparaciones quedarán en el historial de tu equipo, con tu técnico a cargo.",
      preview: <FollowUpPreview />,
    },
  ];

  return (
    <>
      <section className={`${container} grid items-center gap-10 pt-16 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-24`}>
        <div className="flex flex-col items-start gap-6">
          <p className={eyebrow}>Aire acondicionado y ventiladores de techo</p>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Tu equipo de climatización, instalado y atendido de por vida.
          </h1>
          <p className="max-w-lg text-lg text-pretty text-ink-soft">
            Compara modelos de varios distribuidores, cómpralo con la instalación incluida y ten un
            historial para cada avería, duda o revisión.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/catalogo" className={buttonStyles.primary}>
              Ver catálogo
            </Link>
            <Tweak
              id="pagina"
              before={
                <Link href="#como-funciona" className={buttonStyles.glass}>
                  Cómo funciona
                </Link>
              }
              after={
                <Link href="/como-funciona" className={buttonStyles.glass}>
                  Cómo funciona
                </Link>
              }
            />
          </div>
          <p className="flex items-center gap-1.5 text-sm text-ink-faint">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            Instalamos en {servedProvincesText}.
          </p>
        </div>

        {highlight && highlightPhoto && (
          <Link
            href={`/catalogo/${highlight.slug}`}
            className="glass flex flex-col gap-6 rounded-[2rem] p-4 transition-colors hover:bg-mist-wash"
          >
            <div className="overflow-hidden rounded-3xl bg-white">
              <Image
                src={highlightPhoto.src}
                alt={highlightPhoto.alt}
                width={highlightPhoto.width}
                height={highlightPhoto.height}
                preload
                sizes="(min-width: 1024px) 520px, 100vw"
                className="h-auto w-full"
              />
            </div>
            <div className="flex items-end justify-between gap-4 px-4 pb-3">
              <div>
                <p className={eyebrow}>{highlight.brand}</p>
                <p className="text-lg font-medium tracking-tight">{highlight.name}</p>
              </div>
              {highlightPrice !== null && (
                <p className="text-right">
                  <span className="block text-xl font-semibold tabular-nums">
                    {formatEuros(highlightPrice)}
                  </span>
                  <span className="text-xs text-ink-faint">Con instalación</span>
                </p>
              )}
            </div>
          </Link>
        )}
      </section>

      <section className={`${container} py-16`}>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Modelos destacados</h2>
          <Link href="/catalogo" className="text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline">
            Todo el catálogo
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((family) => (
            <ProductCard key={family.family} family={family} />
          ))}
        </div>
      </section>

      <section className={`${container} py-16`}>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="flex flex-col items-start gap-4">
            <p className={eyebrow}>Instaladores</p>
            <h2 className="text-2xl font-semibold tracking-tight text-balance">
              Tú eliges quién instala tu equipo
            </h2>
            <p className="text-pretty text-ink-soft">
              Profesionales independientes y empresas instaladoras, todos verificados, con fotos de sus
              trabajos y reseñas que solo pueden dejar clientes a los que han instalado.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/instaladores" className={buttonStyles.glass}>
                Ver instaladores
              </Link>
              <Link
                href="/instaladores/alta"
                className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                Únete como autónomo o empresa
              </Link>
            </div>
          </div>
          <div className="grid gap-3">
            {INSTALLER_MODES.map((mode) => (
              <FeatureCard
                key={mode}
                compact
                icon={INSTALLER_MODE_ICONS[mode]}
                title={INSTALLER_MODE_COPY[mode].label}
                text={INSTALLER_MODE_COPY[mode].description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Where the hero button lands when there's no /como-funciona page (the "pagina" tweak). */}
      <div id="como-funciona" className="scroll-mt-24">
        <Tweak
          id="portada"
          before={
            <section className={`${container} py-16`}>
              <h2 className="mb-8 text-2xl font-semibold tracking-tight">Cómo funciona</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {steps.map((step) => (
                  <FeatureCard key={step.title} icon={step.icon} title={step.title} text={step.text} />
                ))}
              </div>
            </section>
          }
          after={
            <section className={`${container} py-16`}>
              <div className="mb-8 flex items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <h2 className="text-2xl font-semibold tracking-tight">Cómo funciona</h2>
                  <p className="text-sm text-ink-soft">
                    Las mismas pantallas que verás tú, con datos de ejemplo.
                  </p>
                </div>
                <Tweak
                  id="pagina"
                  before={null}
                  after={
                    <Link
                      href="/como-funciona"
                      className="shrink-0 text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                    >
                      Paso a paso
                    </Link>
                  }
                />
              </div>
              <StepColumns steps={steps} columns={3} showIcons />
            </section>
          }
        />
      </div>
    </>
  );
}
