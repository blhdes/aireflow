import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product-gallery";
import { PurchasePanel, type PanelOffer } from "@/components/purchase-panel";
import {
  getCatalog,
  getFamilyVariants,
  getProductBySlug,
  type CatalogProduct,
} from "@/lib/catalog";
import { UNIT_TYPE_LABELS } from "@/lib/domain";
import { formatKw, formatNumber, formatRoomRange } from "@/lib/format";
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
            <p className="text-sm text-ink-soft">
              {formatKw(product.coolingKw)} · {formatRoomRange(product.roomMinM2, product.roomMaxM2)} ·{" "}
              {product.energyClassCool}
            </p>
          </header>

          {sizes.length > 1 && (
            <nav aria-label="Potencia" className="flex flex-col gap-3">
              <span className={eyebrow}>Potencia</span>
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
                      <span className="font-medium">{formatKw(size.coolingKw)}</span>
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
            <ul className="flex flex-col gap-2 text-sm text-ink-soft">
              <li>Visita e instalación estándar por un técnico certificado.</li>
              <li>Garantía de {product.warrantyYears} años.</li>
              <li>Historial de por vida: averías, dudas, revisiones y reparaciones.</li>
            </ul>
            <p className="text-xs text-ink-faint">Instalamos en {servedProvincesText}.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SpecSheet({ product }: { product: CatalogProduct }) {
  const specs: [string, string][] = [
    ["Modelo", product.modelCode],
    ["Potencia en frío", formatKw(product.coolingKw)],
    ["Potencia en calor", formatKw(product.heatingKw)],
    ["Superficie orientativa", formatRoomRange(product.roomMinM2, product.roomMaxM2)],
    ["Eficiencia en frío (SEER)", `${formatNumber(product.seer)} · ${product.energyClassCool}`],
    ["Eficiencia en calor (SCOP)", `${formatNumber(product.scop)} · ${product.energyClassHeat}`],
    ["Ruido mínimo interior", `${product.noiseDb} dB(A)`],
    ["Refrigerante", product.refrigerant],
    ["Wifi", product.wifi ? "Integrado" : "Opcional"],
  ];

  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {specs.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-1">
          <dt className="text-xs text-ink-faint">{label}</dt>
          <dd className="text-sm font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
