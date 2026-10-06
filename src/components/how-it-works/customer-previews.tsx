import { InstallerPicker } from "@/components/installer-picker";
import { OrderReviewCard } from "@/components/order-review-card";
import { OrderStatusHeader } from "@/components/order-status-header";
import { OrderSupportCard } from "@/components/order-support-card";
import { OrderTechnicianCard } from "@/components/order-technician-card";
import { PurchasePanel } from "@/components/purchase-panel";
import { ScreenPreview } from "@/components/screen-preview";
import type { CatalogProduct } from "@/lib/catalog";
import {
  EXAMPLE_ADDRESS,
  EXAMPLE_CUSTOMER,
  EXAMPLE_ORDER_CODE,
  EXAMPLE_TECHNICIANS,
  getExampleDates,
} from "@/lib/examples";
import { customerHeading, type HeadingOrder } from "@/lib/order-heading";
import { toPanelOffers } from "@/lib/product-display";

// Miniatures of the screens a customer goes through, built from the real components. Each one
// shows the top of its screen; the rest runs past the bottom of the tile, as on the real page.

const [EXAMPLE_TECHNICIAN] = EXAMPLE_TECHNICIANS;

const NOT_SCHEDULED = { scheduledDate: null, scheduledWindow: null, installedAt: null } as const;

/** The real headline for an example order, with "today" taken from the example dates. */
async function exampleHeading(order: HeadingOrder, firstName = EXAMPLE_CUSTOMER.firstName) {
  const { today } = await getExampleDates();
  return customerHeading(order, firstName, new Date(`${today}T12:00:00Z`));
}

/**
 * A real product from the catalog: the distributors and the final price with installation, as
 * the product page shows them under its photos.
 */
export function ProductPreview({ product }: { product: CatalogProduct }) {
  if (!product.bestOffer) return null;

  return (
    <ScreenPreview
      label={`Ficha del ${product.brand} ${product.name}: el precio en varios distribuidores y el total con la instalación incluida.`}
    >
      <div className="glass rounded-[2rem] p-6">
        <PurchasePanel
          offers={toPanelOffers(product)}
          installCents={product.installCents}
          defaultOfferId={product.bestOffer.id}
        />
      </div>
    </ScreenPreview>
  );
}

/** Choosing the technician at checkout, with two of the demo profiles. */
export function TechnicianChoicePreview() {
  return (
    <ScreenPreview
      label="Elección de técnico al hacer el pedido: tres formas de elegirlo y los técnicos de tu zona con sus valoraciones."
    >
      <div className="glass rounded-3xl p-6">
        <InstallerPicker postalCode={EXAMPLE_ADDRESS.postalCode} defaultMode="valoracion" sample={EXAMPLE_TECHNICIANS} />
      </div>
    </ScreenPreview>
  );
}

/**
 * The top of the order page right after ordering, with the customer's own name at checkout.
 * It stops at the progress bar: what comes below depends on the technician they choose.
 */
export async function ReceivedOrderPreview({ firstName }: { firstName: string }) {
  const heading = await exampleHeading({ status: "recibido", ...NOT_SCHEDULED }, firstName);

  return (
    <ScreenPreview
      compact
      label={`La página de tu pedido nada más confirmarlo: «${heading.title}», con la barra de estado en «Pedido recibido».`}
    >
      <OrderStatusHeader as="p" code={EXAMPLE_ORDER_CODE} status="recibido" {...heading} />
    </ScreenPreview>
  );
}

/** The order page once the date is agreed: "Laura, tu instalación es mañana." */
export async function ScheduledOrderPreview() {
  const { tomorrow } = await getExampleDates();
  const heading = await exampleHeading({
    ...NOT_SCHEDULED,
    status: "instalacion_programada",
    scheduledDate: tomorrow,
    scheduledWindow: "tarde",
  });

  return (
    <ScreenPreview
      label={`Página de un pedido con la fecha acordada: «${heading.title} ${heading.text}», con la barra de estado en «Instalación programada».`}
    >
      <div className="flex flex-col gap-10">
        <OrderStatusHeader as="p" code={EXAMPLE_ORDER_CODE} status="instalacion_programada" {...heading} />
        {/* The cards in the order page's own order, so the screen runs on like the real one. */}
        <div className="flex flex-col gap-6">
          <OrderTechnicianCard technician={EXAMPLE_TECHNICIAN} />
          <OrderSupportCard installed={false} />
        </div>
      </div>
    </ScreenPreview>
  );
}

/** The order page once installed: the full bar, and the review form starting below it. */
export async function InstalledOrderPreview() {
  const heading = await exampleHeading({ status: "en_seguimiento", ...NOT_SCHEDULED });

  return (
    <ScreenPreview
      label={`Página de un pedido ya instalado: «${heading.title}», con la barra de estado completa y el formulario para valorar al técnico.`}
    >
      <div className="flex flex-col gap-10">
        <OrderStatusHeader as="p" code={EXAMPLE_ORDER_CODE} status="en_seguimiento" {...heading} />
        <OrderReviewCard orderId="ejemplo" installerName={EXAMPLE_TECHNICIAN.businessName} review={null} />
      </div>
    </ScreenPreview>
  );
}

/** After the installation: the technician who follows the equipment and where to ask for help. */
export function FollowUpPreview() {
  return (
    <ScreenPreview
      label="Página de un equipo ya instalado: el técnico que lo sigue y la asistencia para averías, dudas, revisiones y reparaciones."
    >
      <div className="flex flex-col gap-6">
        <OrderTechnicianCard technician={EXAMPLE_TECHNICIAN} />
        <OrderSupportCard installed />
      </div>
    </ScreenPreview>
  );
}
