import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { defaultVariant, getCatalog, groupByFamily, installedPriceCents } from "@/lib/catalog";
import { formatEuros } from "@/lib/format";
import { servedProvincesText } from "@/lib/service-area";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

const STEPS = [
  {
    title: "Eliges el modelo",
    text: "Comparamos el mismo equipo en varios distribuidores y te mostramos el precio final con la instalación incluida.",
  },
  {
    title: "Un técnico lo instala",
    text: "Un técnico certificado acude el día que elijas, instala el equipo y comprueba que todo funciona.",
  },
  {
    title: "Lo cuidamos de por vida",
    text: "Averías, dudas, revisiones y reparaciones quedan registradas en el historial de tu equipo.",
  },
];

export default async function HomePage() {
  const catalog = await getCatalog();
  const featured = groupByFamily(catalog)
    .filter((family) => family.featured)
    .slice(0, 4);
  const highlight = featured[0] ? defaultVariant(featured[0]) : null;
  const highlightPhoto = highlight?.images[0];
  const highlightPrice = highlight ? installedPriceCents(highlight) : null;

  return (
    <>
      <section className={`${container} grid items-center gap-10 pt-16 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-24`}>
        <div className="flex flex-col items-start gap-6">
          <p className={eyebrow}>Aire acondicionado con instalación</p>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Tu aire acondicionado, instalado y atendido de por vida.
          </h1>
          <p className="max-w-lg text-lg text-pretty text-ink-soft">
            Compara modelos de varios distribuidores, cómpralo con la instalación incluida y ten un
            historial para cada avería, duda o revisión.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/catalogo" className={buttonStyles.primary}>
              Ver catálogo
            </Link>
            <Link href="#como-funciona" className={buttonStyles.glass}>
              Cómo funciona
            </Link>
          </div>
          <p className="text-sm text-ink-faint">Instalamos en {servedProvincesText}.</p>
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

      <section id="como-funciona" className={`${container} scroll-mt-24 py-16`}>
        <h2 className="mb-8 text-2xl font-semibold tracking-tight">Cómo funciona</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.title} className="glass flex flex-col gap-3 rounded-3xl p-6">
              <h3 className="text-lg font-medium tracking-tight">{step.title}</h3>
              <p className="text-sm text-pretty text-ink-soft">{step.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
