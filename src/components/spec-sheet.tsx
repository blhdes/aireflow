import { FlaskConical, Gauge, Ruler, Snowflake, Sun, Tag, Volume1, Wifi, type LucideIcon } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { formatKw, formatNumber, formatRoomRange } from "@/lib/format";

type Spec = { icon: LucideIcon; label: string; value: string };

/** The official technical data of one model. */
export function SpecSheet({ product }: { product: CatalogProduct }) {
  const specs: Spec[] = [
    { icon: Tag, label: "Modelo", value: product.modelCode },
    { icon: Snowflake, label: "Potencia en frío", value: formatKw(product.coolingKw) },
    { icon: Sun, label: "Potencia en calor", value: formatKw(product.heatingKw) },
    {
      icon: Ruler,
      label: "Superficie orientativa",
      value: formatRoomRange(product.roomMinM2, product.roomMaxM2),
    },
    {
      icon: Gauge,
      label: "Eficiencia en frío (SEER)",
      value: `${formatNumber(product.seer)} · ${product.energyClassCool}`,
    },
    {
      icon: Gauge,
      label: "Eficiencia en calor (SCOP)",
      value: `${formatNumber(product.scop)} · ${product.energyClassHeat}`,
    },
    { icon: Volume1, label: "Ruido mínimo interior", value: `${product.noiseDb} dB(A)` },
    { icon: FlaskConical, label: "Refrigerante", value: product.refrigerant },
    { icon: Wifi, label: "Wifi", value: product.wifi ? "Integrado" : "Opcional" },
  ];

  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {specs.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex flex-col gap-1">
          <dt className="flex items-center gap-2 text-xs text-ink-faint">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
            {label}
          </dt>
          <dd className="pl-6 text-sm font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
