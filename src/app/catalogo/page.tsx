import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterGroup } from "@/components/filter-group";
import { ProductCard } from "@/components/product-card";
import { getCatalog } from "@/lib/catalog";
import {
  catalogHref,
  catalogSections,
  filterRows,
  KIND_LABELS,
  kindHref,
  parseCatalogFilters,
  PRODUCT_KINDS,
  SORT_KEYS,
  SORT_LABELS,
  type CatalogFilters,
  type CatalogSection,
} from "@/lib/catalog-filters";
import { pluralize } from "@/lib/format";
import type { ProductKind } from "@/lib/product-specs";
import { container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Aires acondicionados y ventiladores de techo con instalación incluida. Compara precios entre distribuidores.",
};

/** Short names for the "Equipo" row, so it fits on one line on a phone. */
const KIND_ROW_LABELS: Record<ProductKind, string> = {
  aire: "Aire acondicionado",
  ventilador: "Ventiladores",
};

/** The link next to each section when both kinds are on screen. */
const FILTER_LINK_LABELS: Record<ProductKind, string> = {
  aire: "Filtrar aires acondicionados",
  ventilador: "Filtrar ventiladores",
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
  const sections = catalogSections(catalog, filters);

  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-3">
        <FilterGroup
          label="Equipo"
          options={[
            { label: "Todos", href: kindHref(filters, undefined), active: !filters.equipo },
            ...PRODUCT_KINDS.map((kind) => ({
              label: KIND_ROW_LABELS[kind],
              href: kindHref(filters, kind),
              active: filters.equipo === kind,
            })),
          ]}
        />
        {/* Type, light and room size depend on the kind, so they show once one is chosen. */}
        {filters.equipo &&
          filterRows(filters.equipo, catalog, filters).map((row) => (
            <FilterGroup key={row.label} label={row.label} options={row.options} />
          ))}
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

      {sections.map((section, index) => (
        <KindSection key={section.kind} section={section} filters={filters} isFirst={index === 0} />
      ))}
    </div>
  );
}

/** Cards in the first row on wide screens. */
const FIRST_ROW = 3;

function KindSection({
  section,
  filters,
  isFirst,
}: {
  section: CatalogSection;
  filters: CatalogFilters;
  /** The first section's top row is on screen when the page opens, so its photos load right away. */
  isFirst: boolean;
}) {
  const headingId = `seccion-${section.kind}`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h2 id={headingId} className="text-2xl font-semibold tracking-tight">
          {KIND_LABELS[section.kind]}
        </h2>
        <p className="text-sm text-ink-soft">
          {pluralize(section.families.length, "modelo", "modelos")}
          {!filters.equipo && (
            <>
              {" · "}
              <Link href={kindHref(filters, section.kind)} className="text-ink underline underline-offset-4">
                {FILTER_LINK_LABELS[section.kind]}
              </Link>
            </>
          )}
        </p>
      </header>

      {section.families.length === 0 ? (
        <div className="glass rounded-3xl p-8 text-ink-soft">
          Ningún modelo encaja con estos filtros.{" "}
          <Link href={kindHref(filters, section.kind)} className="text-ink underline underline-offset-4">
            Quitar filtros
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {section.families.map((family, index) => (
            <ProductCard
              key={family.family}
              family={family}
              loading={isFirst && index < FIRST_ROW ? "eager" : "lazy"}
            />
          ))}
        </div>
      )}
    </section>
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
