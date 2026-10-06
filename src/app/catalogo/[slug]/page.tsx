import { History, MapPin, ShieldCheck, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconList } from "@/components/icon-list";
import { ProductGallery } from "@/components/product-gallery";
import { PurchasePanel, type PanelOffer } from "@/components/purchase-panel";
import { SpecSheet } from "@/components/spec-sheet";
import { getCatalog, getFamilyVariants, getProductBySlug } from "@/lib/catalog";
import { catalogHref, KIND_LABELS } from "@/lib/catalog-filters";
import { UNIT_TYPE_LABELS } from "@/lib/domain";
import { formatRoomRange } from "@/lib/format";
import { productSummary, sizeLabel, sizeSelectorLabel } from "@/lib/product-display";
import { servedProvincesText } from "@/lib/service-area";
import { container, eyebrow } from "@/lib/styles";

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/catalogo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Modelo no encontrado" };

  const photo = product.images[0];
  return {
    title: `${product.brand} ${product.name}`,
    description: product.summary,
    openGraph: photo ? { images: [{ url: photo.src, width: photo.width, height: photo.height }] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/catalogo/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const sizes = await getFamilyVariants(product.family);
  const panelOffers: PanelOffer[] = product.offers.map((offer) => ({
    id: offer.id,
    providerName: offer.provider.name,
    region: offer.provider.region,
    priceCents: offer.priceCents,
    stock: offer.stock,
    leadDays: offer.leadDays,
  }));

  return (
    <div className={`${container} flex flex-col gap-8 pt-10`}>
      <nav aria-label="Ruta" className="text-sm text-ink-faint">
        <Link href="/catalogo" className="hover:text-ink">
          Catálogo
        </Link>
        <span className="px-2">/</span>
        <Link href={catalogHref({ equipo: product.specs.kind })} className="hover:text-ink">
          {KIND_LABELS[product.specs.kind]}
        </Link>
        <span className="px-2">/</span>
        <span className="text-ink-soft">
          {product.brand} {product.name}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="flex flex-col gap-12">
          <div className="glass rounded-[2rem] p-3">
            <ProductGallery key={product.id} images={product.images} />
          </div>

          <section className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold tracking-tight">Cómo es</h2>
            <p className="text-pretty text-ink-soft">{product.summary}</p>
            <ul className="flex flex-col gap-2 text-sm">
              {product.features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-mist-deep" />
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-5">
            <h2 className="text-xl font-semibold tracking-tight">Ficha técnica</h2>
            <SpecSheet product={product} />
            <a
              href={product.datasheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Ficha oficial de {product.brand}
            </a>
          </section>
        </div>

        <aside className="glass flex flex-col gap-8 rounded-[2rem] p-6 sm:p-8 lg:sticky lg:top-24">
          <header className="flex flex-col gap-2">
            <p className={eyebrow}>
              {product.brand} · {UNIT_TYPE_LABELS[product.type]}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">{product.name}</h1>
            <p className="text-sm text-ink-soft">{productSummary(product)}</p>
          </header>

          {sizes.length > 1 && (
            <nav aria-label={sizeSelectorLabel(product)} className="flex flex-col gap-3">
              <span className={eyebrow}>{sizeSelectorLabel(product)}</span>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const isCurrent = size.id === product.id;
                  return (
                    <Link
                      key={size.id}
                      href={`/catalogo/${size.slug}`}
                      scroll={false}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`flex flex-col rounded-2xl px-4 py-2.5 text-sm transition-colors ${
                        isCurrent
                          ? "bg-ink text-canvas"
                          : "bg-field text-ink-soft ring-1 ring-field-ring ring-inset hover:text-ink"
                      }`}
                    >
                      <span className="font-medium">{sizeLabel(size)}</span>
                      <span className={`text-xs ${isCurrent ? "text-canvas/70" : "text-ink-faint"}`}>
                        {formatRoomRange(size.roomMinM2, size.roomMaxM2)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </nav>
          )}

          {product.bestOffer ? (
            <PurchasePanel
              key={product.id}
              offers={panelOffers}
              installCents={product.installCents}
              defaultOfferId={product.bestOffer.id}
            />
          ) : (
            <p className="text-sm text-ink-soft">Ahora mismo ningún distribuidor tiene este modelo.</p>
          )}

          <div className="flex flex-col gap-3">
            <h2 className={eyebrow}>Incluido</h2>
            <IconList
              className="text-ink-soft"
              items={[
                { icon: Wrench, text: "Visita e instalación estándar por un técnico certificado." },
                { icon: ShieldCheck, text: `Garantía de ${product.warrantyYears} años.` },
                { icon: History, text: "Historial de por vida: averías, dudas, revisiones y reparaciones." },
              ]}
            />
            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
              Instalamos en {servedProvincesText}.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
