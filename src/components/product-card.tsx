import Image from "next/image";
import Link from "next/link";
import { defaultVariant, fromPriceCents, type CatalogFamily } from "@/lib/catalog";
import { UNIT_TYPE_LABELS } from "@/lib/domain";
import { formatEuros } from "@/lib/format";
import { familySummary } from "@/lib/product-display";
import { eyebrow } from "@/lib/styles";

/**
 * One card per range. It opens the most common size (see defaultVariant).
 * Cards visible on arrival get `loading="eager"`; the rest load lazily as you scroll.
 */
export function ProductCard({ family, loading = "lazy" }: { family: CatalogFamily; loading?: "eager" | "lazy" }) {
  const product = defaultVariant(family);
  const price = fromPriceCents(family);
  const photo = product.images[0];
  const hasSeveralSizes = family.variants.length > 1;

  return (
    <Link
      href={`/catalogo/${product.slug}`}
      className="glass flex flex-col gap-5 rounded-3xl p-3 transition-colors hover:bg-mist-wash"
    >
      <div className="overflow-hidden rounded-[1.25rem] bg-white">
        {photo && (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading={loading}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="h-auto w-full"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-3">
        <p className={eyebrow}>
          {family.brand} · {UNIT_TYPE_LABELS[family.type]}
        </p>
        <h3 className="text-lg font-medium tracking-tight">{family.series}</h3>
        <p className="text-sm text-ink-soft">{familySummary(family)}</p>
      </div>

      <div className="px-3 pb-3">
        {price === null ? (
          <p className="text-sm text-ink-soft">Sin ofertas ahora mismo</p>
        ) : (
          <>
            <p className="text-xl font-semibold tracking-tight tabular-nums">
              {hasSeveralSizes && <span className="text-sm font-normal text-ink-soft">Desde </span>}
              {formatEuros(price)}
            </p>
            <p className="text-xs text-ink-faint">Con instalación, IVA incluido</p>
          </>
        )}
      </div>
    </Link>
  );
}
