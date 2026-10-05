import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { getCatalog } from "@/lib/catalog";
import {
  applyCatalogFilters,
  catalogHref,
  parseCatalogFilters,
  ROOM_SIZE_KEYS,
  ROOM_SIZES,
  SORT_KEYS,
  SORT_LABELS,
} from "@/lib/catalog-filters";
import { UNIT_TYPE_LABELS, UNIT_TYPES } from "@/lib/domain";
import { pluralize } from "@/lib/format";
import { container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Aires acondicionados y ventiladores de techo con instalación incluida. Compara precios entre distribuidores.",
};

export default function CatalogPage({ searchParams }: PageProps<"/catalogo">) {
  return (
    <div className={`${container} flex flex-col gap-10 pt-14`}>
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Catálogo</p>
        <h1 className="text-4xl font-semibold tracking-tight">Elige tu equipo</h1>
        <p className="text-ink-soft">
          Todos los precios incluyen la instalación estándar y el IVA. Si un modelo lo vende más de un
          distribuidor, te mostramos la mejor oferta.
        </p>
      </header>

      {/* Filters live in the URL, so this part renders per request. */}
      <Suspense fallback={<ResultsSkeleton />}>
        <CatalogResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CatalogResults({ searchParams }: Pick<PageProps<"/catalogo">, "searchParams">) {
  const filters = parseCatalogFilters(await searchParams);
  const catalog = await getCatalog();
  const results = applyCatalogFilters(catalog, filters);
  // Only offer the unit types we actually sell right now.
  const availableTypes = UNIT_TYPES.filter((type) => catalog.some((product) => product.type === type));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <FilterGroup
          label="Tipo"
          options={[
            { label: "Todos", href: catalogHref(filters, { tipo: undefined }), active: !filters.tipo },
            ...availableTypes.map((type) => ({
              label: UNIT_TYPE_LABELS[type],
              href: catalogHref(filters, { tipo: type }),
              active: filters.tipo === type,
            })),
          ]}
        />
        <FilterGroup
          label="Superficie"
          options={[
            { label: "Cualquiera", href: catalogHref(filters, { m2: undefined }), active: !filters.m2 },
            ...ROOM_SIZE_KEYS.map((key) => ({
              label: ROOM_SIZES[key].label,
              href: catalogHref(filters, { m2: key }),
              active: filters.m2 === key,
            })),
          ]}
        />
        <FilterGroup
          label="Orden"
          options={SORT_KEYS.map((key) => ({
            label: SORT_LABELS[key],
            // "recomendados" is the default order, so it keeps the URL clean.
            href: catalogHref(filters, { orden: key === "recomendados" ? undefined : key }),
            active: (filters.orden ?? "recomendados") === key,
          }))}
        />
      </div>

      <section aria-labelledby="results-heading" className="flex flex-col gap-4">
        <h2 id="results-heading" className="text-sm text-ink-soft">
          {pluralize(results.length, "modelo", "modelos")}
        </h2>
        {results.length === 0 ? (
          <div className="glass rounded-3xl p-8 text-ink-soft">
            Ningún modelo encaja con estos filtros.{" "}
            <Link href="/catalogo" className="text-ink underline underline-offset-4">
              Quitar filtros
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((family) => (
              <ProductCard key={family.family} family={family} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type FilterOption = { label: string; href: string; active: boolean };

/** A row of links styled as a glass segmented control. Works without JavaScript. */
function FilterGroup({ label, options }: { label: string; options: FilterOption[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-3">
      <span className={`${eyebrow} w-24 shrink-0`}>{label}</span>
      <div className="glass flex flex-wrap gap-1 rounded-2xl p-1">
        {options.map((option) => (
          <Link
            key={option.label}
            href={option.href}
            scroll={false}
            aria-current={option.active ? "true" : undefined}
            className={`rounded-xl px-3.5 py-1.5 text-sm transition-colors ${
              option.active ? "bg-ink text-canvas" : "text-ink-soft hover:bg-mist-wash hover:text-ink"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="glass h-96 rounded-3xl opacity-60" />
      ))}
    </div>
  );
}
