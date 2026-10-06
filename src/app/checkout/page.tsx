import { ClipboardCheck, CreditCard, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout-form";
import { EmptyCart } from "@/components/empty-cart";
import { ReceivedOrderPreview } from "@/components/how-it-works/customer-previews";
import { IconList, type IconListItem } from "@/components/icon-list";
import { OrderSummary } from "@/components/order-summary";
import { Tweak } from "@/components/tweak";
import { getSession } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";
import { installDateBounds } from "@/lib/install-dates";
import { servedProvincesText } from "@/lib/service-area";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = { title: "Datos de instalación" };

/** What happens after "Confirmar pedido": nothing is charged until the date is set. */
const NEXT_STEPS: IconListItem[] = [
  { icon: ClipboardCheck, text: "Confirmas el pedido. Todavía no pagas nada." },
  { icon: MessageCircle, text: "Te escribimos por WhatsApp o te llamamos, como prefieras, para cerrar la fecha." },
  { icon: CreditCard, text: "Con la fecha cerrada, pagas desde tu pedido: tarjeta, Apple Pay, Google Pay, PayPal, Bizum o a plazos." },
];

export default function CheckoutPage() {
  return (
    <div className={`${container} flex flex-col gap-8 pt-14`}>
      <h1 className="text-4xl font-semibold tracking-tight">Datos de instalación</h1>
      <Suspense fallback={<div className="glass h-[40rem] rounded-3xl opacity-60" aria-hidden="true" />}>
        <CheckoutContents />
      </Suspense>
    </div>
  );
}

async function CheckoutContents() {
  // Reading the cart cookie makes this part per-request, so "today" is the real today.
  const cart = await getCartSummary();
  if (cart.lines.length === 0) return <EmptyCart />;

  const session = await getSession();
  const { min, max } = installDateBounds();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
      {session ? (
        <CheckoutForm
          minDate={min}
          maxDate={max}
          servedProvinces={servedProvincesText}
          defaults={{ name: session.user.name, email: session.user.email }}
        />
      ) : (
        <SignInPrompt />
      )}
      <OrderSummary cart={cart} showLines>
        <div className="flex flex-col gap-3">
          <h3 className={eyebrow}>Qué pasa después</h3>
          <IconList items={NEXT_STEPS} className="text-ink-soft" />
        </div>
        {/* With their own name: the page they'll land on after "Confirmar pedido". */}
        {session && (
          <Tweak
            id="checkout"
            before={null}
            after={
              <div className="flex flex-col gap-3">
                <h3 className={eyebrow}>Así verás tu pedido</h3>
                <ReceivedOrderPreview firstName={session.user.name.split(" ")[0]} />
              </div>
            }
          />
        )}
      </OrderSummary>
    </div>
  );
}

/** Orders belong to an account: it's where the lifelong history of the equipment lives. */
function SignInPrompt() {
  return (
    <div className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
      <h2 className="text-xl font-semibold tracking-tight">Entra para terminar tu pedido</h2>
      <p className="max-w-md text-sm text-pretty text-ink-soft">
        Tu cuenta guarda el historial de tu equipo: la instalación, las revisiones y cualquier avería,
        para siempre. Tu carrito se mantiene.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/entrar?next=/checkout" className={buttonStyles.primary}>
          Entrar
        </Link>
        <Link href="/registro?next=/checkout" className={buttonStyles.glass}>
          Crear cuenta
        </Link>
      </div>
    </div>
  );
}
