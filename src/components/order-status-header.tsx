import type { OrderStatus } from "@/lib/domain";
import { eyebrow } from "@/lib/styles";
import { OrderProgress } from "./order-progress";

type OrderStatusHeaderProps = {
  code: string;
  title: string;
  text: string;
  status: OrderStatus;
  /** The order page's main heading; a paragraph inside screen miniatures, so a page keeps one h1. */
  as?: "h1" | "p";
};

/** Top of the order page: the order code, where the order is, and the progress bar. */
export function OrderStatusHeader({ code, title, text, status, as: Title = "h1" }: OrderStatusHeaderProps) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Pedido {code}</p>
        <Title className="text-4xl font-semibold tracking-tight text-balance">{title}</Title>
        <p className="text-pretty text-ink-soft">{text}</p>
      </div>
      <OrderProgress status={status} />
    </div>
  );
}
