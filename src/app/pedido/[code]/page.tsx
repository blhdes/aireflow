import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderFacts } from "@/components/order-facts";
import { OrderReviewCard } from "@/components/order-review-card";
import { OrderStatusHeader } from "@/components/order-status-header";
import { OrderSupportCard } from "@/components/order-support-card";
import { OrderTechnicianCard } from "@/components/order-technician-card";
import { requireSession } from "@/lib/auth";
import { CONTACT_PREFERENCES } from "@/lib/domain";
import { ORDER_CODE_PATTERN } from "@/lib/order-code";
import { customerHeading } from "@/lib/order-heading";
import { mediaUrl } from "@/lib/installers";
import { getOrderByCode } from "@/lib/orders";
import { buttonStyles, container } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Tu pedido",
  robots: { index: false, follow: false },
};

export default function OrderPage({ params }: PageProps<"/pedido/[code]">) {
  return (
    <div className={`${container} pt-14`}>
      <Suspense fallback={<div className="glass h-96 rounded-3xl opacity-60" aria-hidden="true" />}>
        <OrderDetails params={params} />
      </Suspense>
    </div>
  );
}

async function OrderDetails({ params }: Pick<PageProps<"/pedido/[code]">, "params">) {
  const { code } = await params;
  if (!ORDER_CODE_PATTERN.test(code)) notFound();

  const session = await requireSession(`/pedido/${code}`);
  const order = await getOrderByCode(code);
  if (!order) notFound();

  // Only the customer, the assigned technician and admins can see an order.
  const isCustomer = order.userId === session.user.id;
  const isAssignedInstaller = order.installer?.userId === session.user.id;
  if (!isCustomer && !isAssignedInstaller && session.user.role !== "admin") notFound();

  const installed = order.status === "instalado" || order.status === "en_seguimiento";
  const heading = isCustomer
    ? customerHeading(order, order.customerName.split(" ")[0], new Date())
    : {
        title: `Pedido de ${order.customerName}`,
        text: `Teléfono del cliente: ${order.phone}. ${CONTACT_PREFERENCES[order.contactChannel]}`,
      };
  const technician = order.installer
    ? { ...order.installer, avatarUrl: order.installer.avatarKey ? mediaUrl(order.installer.avatarKey) : null }
    : null;

  return (
    <div className="flex flex-col gap-10">
      {/* Same columns as the content below, so the bar lines up with the cards. */}
      <header className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <OrderStatusHeader code={order.code} title={heading.title} text={heading.text} status={order.status} />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <OrderTechnicianCard technician={technician} />
          {isCustomer && technician && installed && (
            <OrderReviewCard orderId={order.id} installerName={technician.businessName} review={order.review} />
          )}
          <OrderSupportCard installed={installed} />
        </div>

        <OrderFacts order={order} />
      </div>

      <Link href="/catalogo" className={`${buttonStyles.glass} self-start`}>
        Volver al catálogo
      </Link>
    </div>
  );
}
