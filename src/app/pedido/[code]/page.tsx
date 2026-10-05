import { CalendarClock, CircleAlert, MessageCircleQuestionMark, Wrench, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InstallerAvatar } from "@/components/installer-avatar";
import { ReviewForm } from "@/components/review-form";
import { StatusTimeline } from "@/components/status-timeline";
import { requireSession } from "@/lib/auth";
import { INSTALL_WINDOW_LABELS } from "@/lib/domain";
import { formatDateTime, formatEuros, formatIsoDate } from "@/lib/format";
import { ORDER_CODE_PATTERN } from "@/lib/order-code";
import { mediaUrl } from "@/lib/installers";
import { getOrderByCode, type OrderWithItems } from "@/lib/orders";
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

  return (
    <div className="flex flex-col gap-10">
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Pedido {order.code}</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">
          {isCustomer ? `Gracias, ${firstName}. Hemos recibido tu pedido.` : `Pedido de ${order.customerName}`}
        </h1>
        <p className="text-pretty text-ink-soft">
          {isCustomer
            ? "Te llamaremos para confirmar la fecha. Esta página es el historial de tu equipo: aquí verás cada paso."
            : `Teléfono del cliente: ${order.phone}`}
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
            <p className="text-sm text-pretty text-ink-soft">
              Cuando tu equipo esté instalado, desde aquí podrás registrar averías, dudas y revisiones.
              Todo queda en el historial del equipo, también las reparaciones.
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

function OrderFacts({ order }: { order: OrderWithItems }) {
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
        <p className="text-right text-xs text-ink-faint">IVA incluido · pago pendiente de confirmar fecha</p>
      </dl>

      <p className="text-xs text-ink-faint">Pedido realizado el {formatDateTime(order.createdAt)}.</p>
    </aside>
  );
}
