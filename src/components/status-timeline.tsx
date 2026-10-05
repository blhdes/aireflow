import { ORDER_STATUS_COPY, ORDER_STATUSES, type OrderStatus } from "@/lib/domain";
import { ORDER_STATUS_ICONS } from "./domain-icons";

/** The steps of an order, from received to lifelong follow-up, with the current one highlighted. */
export function StatusTimeline({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUSES.indexOf(status);
  const lastIndex = ORDER_STATUSES.length - 1;

  return (
    <ol className="flex flex-col">
      {ORDER_STATUSES.map((step, index) => {
        const Icon = ORDER_STATUS_ICONS[step];
        const reached = index <= currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <li key={step} className="relative flex gap-4 pb-7 last:pb-0" aria-current={isCurrent ? "step" : undefined}>
            {/* Track to the next step, filled once that step is reached. */}
            {index < lastIndex && (
              <span
                aria-hidden="true"
                className={`absolute top-10 bottom-1 left-[17px] w-0.5 rounded-full ${
                  index < currentIndex ? "bg-mist-deep/50" : "bg-ink/10"
                }`}
              />
            )}
            <span
              aria-hidden="true"
              className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                reached ? "bg-mist-deep text-canvas" : "bg-field text-ink-faint ring-1 ring-field-ring ring-inset"
              } ${isCurrent ? "ring-4 ring-mist/40" : ""}`}
            >
              <Icon className="size-[18px]" />
            </span>
            <div className="flex flex-col gap-0.5 pt-1.5">
              <p className={`text-sm font-medium ${reached ? "" : "text-ink-faint"}`}>
                {ORDER_STATUS_COPY[step].label}
              </p>
              <p className="text-sm text-pretty text-ink-soft">{ORDER_STATUS_COPY[step].description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
