import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarCheck,
  FileBadge,
  FileText,
  MapPin,
  Radius,
  Scale,
  ShieldCheck,
  Star,
  UserPlus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FeatureCard } from "@/components/feature-card";
import {
  ApplicationPreview,
  JobPreview,
  PendingPanelPreview,
  SignUpPreview,
} from "@/components/how-it-works/installer-previews";
import { StepColumns, type HowItWorksStep } from "@/components/how-it-works/step-layouts";
import { IconList, type IconListItem } from "@/components/icon-list";
import { InstallerProfileForm } from "@/components/installer-profile-form";
import { Tweak } from "@/components/tweak";
import { getSession } from "@/lib/auth";
import { getInstallerForUser } from "@/lib/installers";
import { servedProvincesText } from "@/lib/service-area";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Alta de instaladores",
  description:
    "Recibe instalaciones de aire acondicionado y ventiladores de techo en tu zona y construye tu reputación con reseñas reales.",
};

const BENEFITS = [
  {
    icon: UserRound,
    title: "Por tu cuenta, en igualdad",
    text: "Si eres autónomo, tu perfil lleva tu nombre y tu foto, y compite con las empresas por valoración y cercanía, no por tamaño.",
  },
  {
    icon: Radius,
    title: "Trabajos cerca de ti",
    text: "Solo te llegan pedidos dentro de la distancia que tú decides, con el equipo ya elegido por el cliente.",
  },
  {
    icon: Star,
    title: "Tu reputación, visible",
    text: "Un perfil público con fotos de tus trabajos y reseñas que solo pueden dejar clientes a los que has instalado.",
  },
  {
    icon: Scale,
    title: "Reparto justo",
    text: "La asignación automática tiene en cuenta valoración, cercanía y carga de trabajo, también para quien empieza.",
  },
];

/**
 * From sign-up to the first job, the way it actually works today, each with its screen.
 * The icons are for the "antes" version of the tweak (see lib/tweaks.ts).
 */
const SIGNUP_STEPS: (HowItWorksStep & { icon: LucideIcon })[] = [
  {
    icon: UserPlus,
    title: "Creas tu cuenta",
    text: "Con tu email y una contraseña. Si ya tienes cuenta en Aireflow, entra con ella.",
    preview: <SignUpPreview />,
  },
  {
    icon: FileText,
    title: "Envías tu solicitud",
    text: "Si trabajas por tu cuenta o con una empresa, la zona donde trabajas y tu número de certificado.",
    preview: <ApplicationPreview />,
  },
  {
    icon: BadgeCheck,
    title: "Verificamos tu certificado",
    text: "Lo comprobamos antes de publicar tu perfil. Mientras, ya puedes subir fotos de tus trabajos.",
    preview: <PendingPanelPreview />,
  },
  {
    icon: CalendarCheck,
    title: "Recibes instalaciones",
    text: "Tu perfil se hace público y te llegan pedidos de tu zona. El día que acordéis por teléfono lo confirmas desde tu panel.",
    preview: <JobPreview />,
  },
];

const REQUIREMENTS: IconListItem[] = [
  { icon: FileBadge, text: "Certificado de manipulación de gases fluorados" },
  { icon: BriefcaseBusiness, text: "Alta como autónomo o empresa" },
  { icon: ShieldCheck, text: "Seguro de responsabilidad civil" },
  { icon: MapPin, text: `Trabajar en ${servedProvincesText}` },
];

export default function InstallerSignupPage() {
  return (
    <div className={`${container} flex flex-col gap-14 pt-14`}>
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Para instaladores</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Recibe instalaciones en tu zona</h1>
        <p className="text-pretty text-ink-soft">
          Para quien trabaja por su cuenta y para empresas instaladoras. Aireflow vende el equipo y tú
          lo instalas. Después, el cliente sigue contando contigo para revisiones y averías.
        </p>
        <Tweak
          id="alta"
          before={null}
          after={
            <Link href="#solicitud" className={`${buttonStyles.primary} mt-3 self-start`}>
              Darme de alta
            </Link>
          }
        />
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((benefit) => (
          <FeatureCard key={benefit.title} as="h2" icon={benefit.icon} title={benefit.title} text={benefit.text} />
        ))}
      </div>

      <Tweak
        id="alta"
        before={
          <section className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold tracking-tight">Cómo funciona el alta</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SIGNUP_STEPS.map((step) => (
                <FeatureCard key={step.title} icon={step.icon} title={step.title} text={step.text} />
              ))}
            </div>
          </section>
        }
        after={
          <section className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-xl font-semibold tracking-tight">Cómo funciona el alta</h2>
              <p className="text-sm text-ink-soft">Las mismas pantallas que verás tú, con datos de ejemplo.</p>
            </div>
            <StepColumns steps={SIGNUP_STEPS} columns={2} />
          </section>
        }
      />

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Qué necesitas</h2>
        <IconList items={REQUIREMENTS} className="text-ink-soft" />
      </section>

      <section id="solicitud" className="flex scroll-mt-24 flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Tu solicitud</h2>
        <Suspense fallback={<div className="glass h-96 rounded-3xl opacity-60" aria-hidden="true" />}>
          <SignupContent />
        </Suspense>
      </section>
    </div>
  );
}

async function SignupContent() {
  const session = await getSession();
  if (!session) {
    return (
      <div className="glass flex flex-col items-start gap-4 rounded-3xl p-6 sm:p-8">
        <p className="max-w-lg text-sm text-ink-soft">
          Primero crea tu cuenta (o entra si ya tienes una). Después completas tus datos profesionales.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/registro?next=/instaladores/alta" className={buttonStyles.primary}>
            Crear cuenta
          </Link>
          <Link href="/entrar?next=/instaladores/alta" className={buttonStyles.glass}>
            Entrar
          </Link>
        </div>
      </div>
    );
  }

  if (await getInstallerForUser(session.user.id)) redirect("/panel");
  return <InstallerProfileForm mode="create" />;
}
