import type { ReactNode } from "react";
import type { CartSummary } from "@/lib/cart";
import { formatEuros } from "@/lib/format";
import { eyebrow } from "@/lib/styles";

type OrderSummaryProps = {
  cart: CartSummary;
  showLines?: boolean;
  children?: ReactNode;
};

export function OrderSummary({ cart, showLines = false, children }: OrderSummaryProps) {
  return (
    <aside className="glass flex flex-col gap-6 rounded-3xl p-6 lg:sticky lg:top-24">
      <h2 className={eyebrow}>Resumen</h2>

      {showLines && (
        <ul className="flex flex-col gap-3">
          {cart.lines.map((line) => (
            <li key={line.offer.id} className="flex justify-between gap-4 text-sm">
              <span>
                {line.quantity} × {line.product.brand} {line.product.name}
                <span className="block text-xs text-ink-faint">{line.offer.provider.name}</span>
              </span>
              <span className="tabular-nums">{formatEuros(line.equipmentCents)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between gap-4 text-ink-soft">
          <dt>Equipos</dt>
          <dd className="tabular-nums">{formatEuros(cart.equipmentCents)}</dd>
        </div>
        <div className="flex justify-between gap-4 text-ink-soft">
          <dt>Instalación</dt>
          <dd className="tabular-nums">{formatEuros(cart.installCents)}</dd>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <dt className="font-medium">Total</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatEuros(cart.totalCents)}
          </dd>
        </div>
        <p className="text-right text-xs text-ink-faint">IVA incluido</p>
      </dl>

      {children}
    </aside>
  );
}
