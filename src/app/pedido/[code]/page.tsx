import { CalendarClock, CircleAlert, MessageCircleQuestionMark, Wrench, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InstallerAvatar } from "@/components/installer-avatar";
import { OrderFacts } from "@/components/order-facts";
import { ReviewForm } from "@/components/review-form";
import { StatusTimeline } from "@/components/status-timeline";
import { requireSession } from "@/lib/auth";
import type { OrderStatus } from "@/lib/domain";
import { ORDER_CODE_PATTERN } from "@/lib/order-code";
import { mediaUrl } from "@/lib/installers";
import { getOrderByCode } from "@/lib/orders";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Tu pedido",
  robots: { index: false, follow: false },
};

/** What the lifelong follow-up will cover, once the equipment is installed. */
const SUPPORT_TOPICS: { icon: LucideIcon; label: string }[] = [
  { icon: CircleAlert, label: "Averías" },
  { icon: MessageCircleQuestionMark, label: "Dudas" },
  { icon: CalendarClock, label: "Revisiones" },
  { icon: Wrench, label: "Reparaciones" },
];

const INSTALLED_TEXT = "Esta página es el historial de tu equipo de por vida.";

/** What the customer reads at the top, depending on how far the order has gone. */
const CUSTOMER_HEADINGS: Record<OrderStatus, { title: (firstName: string) => string; text: string }> = {
  recibido: {
    title: (firstName) => `Gracias, ${firstName}. Hemos recibido tu pedido.`,
    text: "Te llamaremos para confirmar la fecha. Esta página es el historial de tu equipo: aquí verás cada paso.",
  },
  instalacion_programada: {
    title: (firstName) => `${firstName}, tu instalación está programada.`,
    text: "Tu técnico ya tiene asignada la instalación. Esta página es el historial de tu equipo: aquí verás cada paso.",
  },
  instalado: { title: (firstName) => `${firstName}, tu equipo ya está instalado.`, text: INSTALLED_TEXT },
  en_seguimiento: { title: (firstName) => `${firstName}, tu equipo ya está instalado.`, text: INSTALLED_TEXT },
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

  const firstName = order.customerName.split(" ")[0];
  const installed = order.status === "instalado" || order.status === "en_seguimiento";
  const heading = CUSTOMER_HEADINGS[order.status];

  return (
    <div className="flex flex-col gap-10">
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Pedido {order.code}</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">
          {isCustomer ? heading.title(firstName) : `Pedido de ${order.customerName}`}
        </h1>
        <p className="text-pretty text-ink-soft">
          {isCustomer ? heading.text : `Teléfono del cliente: ${order.phone}`}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <section className="glass flex flex-col gap-6 rounded-3xl p-6 sm:p-8">
            <h2 className={eyebrow}>Seguimiento</h2>
            <StatusTimeline status={order.status} />
          </section>

          <section className="glass flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
            <h2 className={eyebrow}>Tu técnico</h2>
            {order.installer ? (
              <div className="flex items-center gap-4">
                <InstallerAvatar
                  name={order.installer.businessName}
                  kind={order.installer.kind}
                  avatarUrl={order.installer.avatarKey ? mediaUrl(order.installer.avatarKey) : null}
                />
                <p className="text-sm text-ink-soft">
                  <Link
                    href={`/instaladores/${order.installer.slug}`}
                    className="font-medium text-ink underline underline-offset-4"
                  >
                    {order.installer.businessName}
                  </Link>{" "}
                  ({order.installer.baseCity}) se encargará de la instalación y del seguimiento de tu equipo.
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink-soft">
                Estamos asignando un técnico de nuestra red en tu zona. Te avisaremos antes de la visita.
              </p>
            )}
          </section>

          {isCustomer && order.installer && installed && (
            <section className="glass flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
              <h2 className={eyebrow}>Tu reseña</h2>
              {order.review ? (
                <p className="text-sm text-ink-soft">
                  Gracias por valorar la instalación: {order.review.rating} de 5. «{order.review.comment}»
                </p>
              ) : (
                <ReviewForm orderId={order.id} installerName={order.installer.businessName} />
              )}
            </section>
          )}

          <section className="glass flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
            <h2 className={eyebrow}>Asistencia</h2>
            {/* Registering incidents isn't built yet, so the copy never promises it's already here. */}
            <p className="text-sm text-pretty text-ink-soft">
              {installed
                ? "Pronto podrás registrar desde aquí averías, dudas y revisiones. Todo quedará en el historial del equipo, también las reparaciones."
                : "Cuando tu equipo esté instalado, desde aquí podrás registrar averías, dudas y revisiones. Todo queda en el historial del equipo, también las reparaciones."}
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
              {SUPPORT_TOPICS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-mist-deep" />
                  {label}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <OrderFacts order={order} />
      </div>

      <Link href="/catalogo" className={`${buttonStyles.glass} self-start`}>
        Volver al catálogo
      </Link>
    </div>
  );
}

