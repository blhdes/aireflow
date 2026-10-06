import { AirVent, CreditCard, MessageCircle, UserRoundCheck, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  InstalledStatusPreview,
  ProductPreview,
  ScheduledOrderPreview,
  TechnicianChoicePreview,
} from "@/components/how-it-works/customer-previews";
import { StepRows, type HowItWorksStep } from "@/components/how-it-works/step-layouts";
import { SUPPORT_TOPICS } from "@/components/order-support-card";
import { PaymentMarks } from "@/components/payment-marks";
import { getHighlightProduct } from "@/lib/catalog";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Cómo funciona",
  description:
    "Eliges el equipo y quién lo instala, acordamos contigo el día y después cuidamos de tu equipo de por vida.",
};

export default async function HowItWorksPage() {
  const product = await getHighlightProduct();

  // In the order they happen, each beside the screen where it happens (payment: how you'll pay).
  const steps: HowItWorksStep[] = [
    {
      icon: AirVent,
      title: "Eliges el equipo",
      text: "Cada modelo muestra el precio en varios distribuidores y el total con la instalación estándar y el IVA incluidos.",
      preview: product && <ProductPreview product={product} />,
      link: { href: "/catalogo", label: "Ver catálogo" },
    },
    {
      icon: UserRoundCheck,
      title: "Eliges quién lo instala",
      text: "Entre los técnicos verificados de tu zona: los mejor valorados, los más cercanos, o dejas que lo asignemos según valoración, cercanía y carga de trabajo.",
      preview: <TechnicianChoicePreview />,
      link: { href: "/instaladores", label: "Ver instaladores" },
    },
    {
      icon: MessageCircle,
      title: "Cerramos el día contigo",
      text: "Confirmas el pedido sin pagar nada. Te escribimos por WhatsApp o te llamamos, como prefieras, para acordar el día y la franja, de mañana o de tarde. En la página de tu pedido siempre ves en qué punto está.",
      preview: <ScheduledOrderPreview />,
    },
    {
      icon: CreditCard,
      title: "Pagas con el día cerrado",
      text: "Desde la página de tu pedido, con tarjeta, Apple Pay, Google Pay, PayPal o Bizum, o a plazos con Klarna. Pago seguro.",
      preview: (
        <div className="flex min-h-48 items-center justify-center rounded-3xl bg-mist-wash px-8 py-10">
          <PaymentMarks />
        </div>
      ),
    },
    {
      icon: Wrench,
      title: "Tu técnico lo instala",
      text: "Acude el día acordado, instala el equipo y comprueba que funciona. Al terminar puedes valorar su trabajo.",
      preview: <InstalledStatusPreview />,
    },
  ];

  return (
    <div className={`${container} flex flex-col gap-24 pt-14`}>
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Cómo funciona</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">
          Del pedido a la instalación, paso a paso
        </h1>
        <p className="text-pretty text-ink-soft">
          Estas son las pantallas que verás, con datos de ejemplo. No pagas nada hasta que hemos acordado
          contigo el día de la instalación.
        </p>
      </header>

      <StepRows steps={steps} />

      <LifelongCare />
    </div>
  );
}

/** The closing promise, larger than the steps and on the page itself: what keeps going after the installation. */
function LifelongCare() {
  return (
    <section className="flex flex-col items-center gap-10 py-8 text-center sm:py-16">
      <div className="flex max-w-2xl flex-col items-center gap-5">
        <p className={eyebrow}>Después de la instalación</p>
        <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Lo cuidamos de por vida</h2>
        <p className="text-lg text-pretty text-ink-soft">
          La página de tu pedido pasa a ser el historial de tu equipo. Desde ahí podrás registrar averías,
          dudas y revisiones, y tu técnico seguirá a cargo.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-x-12 gap-y-8 sm:grid-cols-4">
        {SUPPORT_TOPICS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex flex-col items-center gap-3 text-sm font-medium">
            <Icon aria-hidden="true" className="size-6 text-mist-deep" />
            {label}
          </li>
        ))}
      </ul>
      <Link href="/catalogo" className={buttonStyles.primary}>
        Ver catálogo
      </Link>
    </section>
  );
}
