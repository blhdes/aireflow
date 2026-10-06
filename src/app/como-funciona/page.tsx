import type { Metadata } from "next";
import Link from "next/link";
import {
  FollowUpPreview,
  InstalledOrderPreview,
  ProductPreview,
  ScheduledOrderPreview,
  TechnicianChoicePreview,
} from "@/components/how-it-works/customer-previews";
import { StepRows, type HowItWorksStep } from "@/components/how-it-works/step-layouts";
import { getHighlightProduct } from "@/lib/catalog";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Cómo funciona",
  description:
    "Eliges el equipo y quién lo instala, acordamos contigo el día y después cuidamos de tu equipo de por vida.",
};

export default async function HowItWorksPage() {
  const product = await getHighlightProduct();

  const steps: HowItWorksStep[] = [
    {
      title: "Eliges el equipo",
      text: "Cada modelo muestra el precio en varios distribuidores y el total con la instalación estándar y el IVA incluidos. Eliges distribuidor y lo añades al carrito.",
      preview: product && <ProductPreview product={product} />,
      link: { href: "/catalogo", label: "Ver catálogo" },
    },
    {
      title: "Eliges quién lo instala",
      text: "Al hacer el pedido eliges entre los técnicos verificados de tu zona: los mejor valorados, los más cercanos, o dejas que lo asignemos según valoración, cercanía y carga de trabajo.",
      preview: <TechnicianChoicePreview />,
      link: { href: "/instaladores", label: "Ver instaladores" },
    },
    {
      title: "Te llamamos y fijamos el día",
      text: "Confirmas el pedido sin pagar nada. Te llamamos para acordar el día y la franja, de mañana o de tarde, y después te enviamos el enlace de pago. En la página de tu pedido siempre verás en qué punto está.",
      preview: <ScheduledOrderPreview />,
    },
    {
      title: "Tu técnico lo instala",
      text: "Acude el día acordado, instala el equipo y comprueba que funciona. Después puedes valorar su trabajo: solo pueden dejar reseña los clientes a los que ha hecho una instalación.",
      preview: <InstalledOrderPreview />,
    },
    {
      title: "Lo cuidamos de por vida",
      text: "La página de tu pedido pasa a ser el historial de tu equipo. Desde ahí podrás registrar averías, dudas y revisiones, y tu técnico seguirá a cargo.",
      preview: <FollowUpPreview />,
    },
  ];

  return (
    <div className={`${container} flex flex-col gap-20 pt-14`}>
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Cómo funciona</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Del pedido a la instalación, paso a paso</h1>
        <p className="text-pretty text-ink-soft">
          Estas son las pantallas que verás en cada momento, con datos de ejemplo. No pagas nada hasta
          que hemos acordado contigo el día de la instalación.
        </p>
      </header>

      <StepRows steps={steps} />

      <section className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">Empieza por el equipo</h2>
        <p className="max-w-xl text-pretty text-ink-soft">
          Aire acondicionado y ventiladores de techo, con la instalación incluida en el precio.
        </p>
        <Link href="/catalogo" className={buttonStyles.primary}>
          Ver catálogo
        </Link>
      </section>
    </div>
  );
}
