import { INSTALL_WINDOW_LABELS } from "@/lib/domain";
import { formatDateTime, formatEuros, formatIsoDate } from "@/lib/format";
import type { OrderWithItems } from "@/lib/orders";
import { eyebrow } from "@/lib/styles";

/** Side panel of an order: installation address, equipment and totals. */
export function OrderFacts({ order }: { order: OrderWithItems }) {
  return (
    <aside className="glass flex flex-col gap-8 rounded-3xl p-6 lg:sticky lg:top-24">
      <section className="flex flex-col gap-2 text-sm">
        <h2 className={eyebrow}>Instalación</h2>
        <p>{order.address}</p>
        <p>
          {order.postalCode} {order.city}
        </p>
        <p className="text-ink-soft">
          Preferencia: {formatIsoDate(order.preferredDate)}, {INSTALL_WINDOW_LABELS[order.installWindow].toLowerCase()}
        </p>
        {order.notes && <p className="text-ink-soft">Notas: {order.notes}</p>}
      </section>

      <section className="flex flex-col gap-3 text-sm">
        <h2 className={eyebrow}>Equipos</h2>
        <ul className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span>
                {item.quantity} × {item.productName}
                <span className="block text-xs text-ink-faint">{item.providerName}</span>
              </span>
              <span className="tabular-nums">
                {formatEuros((item.unitPriceCents + item.unitInstallCents) * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between gap-4 text-ink-soft">
          <dt>Equipos</dt>
          <dd className="tabular-nums">{formatEuros(order.equipmentCents)}</dd>
        </div>
        <div className="flex justify-between gap-4 text-ink-soft">
          <dt>Instalación</dt>
          <dd className="tabular-nums">{formatEuros(order.installCents)}</dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-4">
          <dt className="font-medium">Total</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums">{formatEuros(order.totalCents)}</dd>
        </div>
        {/* The payment link goes out once the date is confirmed, so it's only mentioned before that. */}
        <p className="text-right text-xs text-ink-faint">
          {order.status === "recibido" ? "IVA incluido · pago pendiente de confirmar fecha" : "IVA incluido"}
        </p>
      </dl>

      <p className="text-xs text-ink-faint">Pedido realizado el {formatDateTime(order.createdAt)}.</p>
    </aside>
  );
}
