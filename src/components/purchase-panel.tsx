"use client";

import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { addToCart } from "@/app/actions/cart";
import { formatEuros, pluralize } from "@/lib/format";
import { eyebrow } from "@/lib/styles";
import { SubmitButton } from "./submit-button";

export type PanelOffer = {
  id: string;
  providerName: string;
  region: string;
  priceCents: number;
  stock: number;
  leadDays: number;
};

type PurchasePanelProps = {
  offers: PanelOffer[];
  installCents: number;
  defaultOfferId: string;
};

/** Lets the customer pick a distributor and shows the final price live. */
export function PurchasePanel({ offers, installCents, defaultOfferId }: PurchasePanelProps) {
  const [selectedId, setSelectedId] = useState(defaultOfferId);
  const selected = offers.find((offer) => offer.id === selectedId);

  return (
    <form action={addToCart} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-1.5">
        <legend className={`${eyebrow} mb-3`}>Elige distribuidor</legend>
        {offers.map((offer) => {
          const available = offer.stock > 0;
          const isSelected = offer.id === selectedId;
          return (
            <label
              key={offer.id}
              className={`flex items-center gap-4 rounded-2xl px-4 py-3 transition-colors ${
                isSelected ? "bg-field ring-1 ring-mist-deep/40 ring-inset" : "hover:bg-mist-wash"
              } ${available ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
            >
              <input
                type="radio"
                name="offerId"
                value={offer.id}
                checked={isSelected}
                disabled={!available}
                onChange={() => setSelectedId(offer.id)}
                className="size-4 accent-mist-deep"
              />
              <span className="flex flex-1 flex-col">
                <span className="text-sm font-medium">{offer.providerName}</span>
                <span className="text-xs text-ink-faint">
                  {available
                    ? `Instalación en ${pluralize(offer.leadDays, "día", "días")} · Almacén en ${offer.region}`
                    : "Sin stock"}
                </span>
              </span>
              <span className="text-sm font-medium tabular-nums">{formatEuros(offer.priceCents)}</span>
            </label>
          );
        })}
        {/* Only the price and the wait change: picking the cheapest is never the riskier choice. */}
        <p className="mt-2 px-4 text-xs text-pretty text-ink-faint">
          Con cualquiera de ellos, el mismo equipo nuevo y la misma garantía oficial.
        </p>
      </fieldset>

      {selected && (
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-4 text-ink-soft">
            <dt>Equipo</dt>
            <dd className="tabular-nums">{formatEuros(selected.priceCents)}</dd>
          </div>
          <div className="flex justify-between gap-4 text-ink-soft">
            <dt>Instalación estándar</dt>
            <dd className="tabular-nums">{formatEuros(installCents)}</dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-4">
            <dt className="font-medium">Total</dt>
            <dd className="text-3xl font-semibold tracking-tight tabular-nums">
              {formatEuros(selected.priceCents + installCents)}
            </dd>
          </div>
          <p className="text-right text-xs text-ink-faint">IVA incluido</p>
        </dl>
      )}

      <SubmitButton pendingLabel="Añadiendo…" disabled={!selected || selected.stock <= 0}>
        <ShoppingBag aria-hidden="true" className="size-4" />
        Añadir al carrito
      </SubmitButton>
    </form>
  );
}
