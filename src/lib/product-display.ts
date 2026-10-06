import type { PanelOffer } from "@/components/purchase-panel";
import type { CatalogFamily, CatalogProduct } from "./catalog";
import { bestEnergyClass } from "./catalog";
import { formatKw, formatKwList, formatNumber, formatRoomRange } from "./format";

// Short texts that depend on what the product is: kW and energy class for air
// conditioners, diameter and motor for ceiling fans.

/** What tells the sizes of a range apart: "3,5 kW" or "Ø 132 cm". */
export function sizeLabel(product: CatalogProduct): string {
  return product.specs.kind === "aire"
    ? formatKw(product.specs.coolingKw)
    : `Ø ${formatNumber(product.specs.diameterCm)} cm`;
}

/** Name of the size selector on the product page. */
export function sizeSelectorLabel(product: CatalogProduct): string {
  return product.specs.kind === "aire" ? "Potencia" : "Tamaño";
}

/** "3,5 kW · 20 a 35 m² · A+++" or "Ø 132 cm · hasta 20 m² · motor DC". */
export function productSummary(product: CatalogProduct): string {
  const room = formatRoomRange(product.roomMinM2, product.roomMaxM2);
  if (product.specs.kind === "aire") {
    return `${sizeLabel(product)} · ${room} · ${product.specs.energyClassCool}`;
  }
  return `${sizeLabel(product)} · ${room} · motor ${product.specs.motor}`;
}

/** Line under the range name on catalog cards. */
export function familySummary(family: CatalogFamily): string {
  const specs = family.variants.map((variant) => variant.specs);

  if (family.kind === "aire") {
    const kilowatts = specs.flatMap((item) => (item.kind === "aire" ? [item.coolingKw] : []));
    return `${formatKwList(kilowatts)} · hasta ${bestEnergyClass(family) ?? ""}`;
  }

  const fans = specs.flatMap((item) => (item.kind === "ventilador" ? [item] : []));
  const diameters = fans.map((fan) => formatNumber(fan.diameterCm)).join(" · ");
  const withLight = fans.filter((fan) => fan.light !== null).length;
  const light = withLight === fans.length ? " · con luz" : withLight === 0 ? " · sin luz" : "";
  return `Ø ${diameters} cm · motor ${fans[0]?.motor ?? ""}${light}`;
}

/** The distributors of a product, as the purchase panel lists them. */
export function toPanelOffers(product: CatalogProduct): PanelOffer[] {
  return product.offers.map((offer) => ({
    id: offer.id,
    providerName: offer.provider.name,
    region: offer.provider.region,
    priceCents: offer.priceCents,
    stock: offer.stock,
    leadDays: offer.leadDays,
  }));
}
