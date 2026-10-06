import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/domain";

/** The steps on the bar, in order. */
const STEPS = ["recibido", "instalacion_programada", "instalado"] as const satisfies readonly OrderStatus[];

/** Follow-up starts the moment the equipment is installed, so it shares the last step. */
const STEP_INDEX: Record<OrderStatus, number> = {
  recibido: 0,
  instalacion_programada: 1,
  instalado: 2,
  en_seguimiento: 2,
};

/**
 * Where an order is, at a glance: one track filled up to the current step, with the
 * step names underneath and only the current one in full color.
 */
export function OrderProgress({ status }: { status: OrderStatus }) {
  const current = STEP_INDEX[status];
  const lastIndex = STEPS.length - 1;
  // The fill stops under the current step's name, and reaches the end once installed.
  const fillPercent = current === lastIndex ? 100 : ((current + 0.5) / STEPS.length) * 100;

  return (
    <div className="flex flex-col gap-3">
      <div aria-hidden="true" className="h-1.5 rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-mist-deep" style={{ width: `${fillPercent}%` }} />
      </div>
      <ol aria-label="Estado del pedido" className="grid auto-cols-fr grid-flow-col gap-4 text-sm font-medium">
        {STEPS.map((step, index) => (
          <li
            key={step}
            aria-current={index === current ? "step" : undefined}
            className={`text-center text-balance first:text-left last:text-right ${
              index === current ? "text-ink" : "text-ink-faint"
            }`}
          >
            {ORDER_STATUS_LABELS[step]}
            {index !== current && <span className="sr-only">{index < current ? ", completado" : ", pendiente"}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
