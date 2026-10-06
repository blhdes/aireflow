import {
  Cog,
  Diameter,
  Droplets,
  Fan,
  FlaskConical,
  Gauge,
  Lightbulb,
  RefreshCcw,
  Ruler,
  SlidersHorizontal,
  Snowflake,
  Sun,
  Tag,
  Volume1,
  Wifi,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { formatKw, formatNumber, formatRoomRange } from "@/lib/format";
import { resistsSplashing } from "@/lib/product-specs";

type Spec = { icon: LucideIcon; label: string; value: string };

/** The official technical data of one model. Rows depend on the kind of product. */
export function SpecSheet({ product }: { product: CatalogProduct }) {
  const specs = product.specs.kind === "aire" ? airConditionerRows(product) : ceilingFanRows(product);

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

function airConditionerRows(product: CatalogProduct): Spec[] {
  if (product.specs.kind !== "aire") return [];
  const specs = product.specs;
  return [
    { icon: Tag, label: "Modelo", value: product.modelCode },
    { icon: Snowflake, label: "Potencia en frío", value: formatKw(specs.coolingKw) },
    { icon: Sun, label: "Potencia en calor", value: formatKw(specs.heatingKw) },
    {
      icon: Ruler,
      label: "Superficie orientativa",
      value: formatRoomRange(product.roomMinM2, product.roomMaxM2),
    },
    { icon: Gauge, label: "Eficiencia en frío (SEER)", value: `${formatNumber(specs.seer)} · ${specs.energyClassCool}` },
    { icon: Gauge, label: "Eficiencia en calor (SCOP)", value: `${formatNumber(specs.scop)} · ${specs.energyClassHeat}` },
    { icon: Volume1, label: "Ruido mínimo interior", value: `${specs.noiseDb} dB(A)` },
    { icon: FlaskConical, label: "Refrigerante", value: specs.refrigerant },
    { icon: Wifi, label: "Wifi", value: product.wifi ? "Integrado" : "Opcional" },
  ];
}

function ceilingFanRows(product: CatalogProduct): Spec[] {
  if (product.specs.kind !== "ventilador") return [];
  const specs = product.specs;
  return [
    { icon: Tag, label: "Referencia", value: product.modelCode },
    { icon: Diameter, label: "Diámetro", value: `${formatNumber(specs.diameterCm)} cm` },
    {
      icon: Ruler,
      label: "Superficie recomendada",
      value: formatRoomRange(product.roomMinM2, product.roomMaxM2),
    },
    { icon: Cog, label: "Motor", value: `${specs.motor}, ${specs.speeds} velocidades` },
    { icon: Wind, label: "Caudal de aire máximo", value: `${formatNumber(specs.maxAirflowM3Min)} m³/min` },
    { icon: Zap, label: "Consumo máximo del ventilador", value: `${formatNumber(specs.maxPowerW)} W` },
    {
      icon: Volume1,
      label: "Nivel sonoro",
      value: `${formatNumber(specs.noiseDb.min)} a ${formatNumber(specs.noiseDb.max)} dB`,
    },
    { icon: Fan, label: "Palas", value: `${specs.blades}${specs.retractableBlades ? ", retráctiles" : ""}` },
    {
      icon: Lightbulb,
      label: "Luz",
      value: specs.light
        ? `LED de ${formatNumber(specs.light.lumens)} lm, ${specs.light.colorTemperature}`
        : "Sin luz",
    },
    { icon: RefreshCcw, label: "Función invierno", value: specs.reversible ? "Sí, invierte el giro" : "No" },
    { icon: SlidersHorizontal, label: "Control", value: specs.control },
    { icon: Droplets, label: "Protección", value: ipProtection(specs.ipRating) },
  ];
}

function ipProtection(ipRating: number): string {
  return resistsSplashing(ipRating) ? `IP${ipRating}, resiste salpicaduras de agua` : `IP${ipRating}, solo para interior`;
}
