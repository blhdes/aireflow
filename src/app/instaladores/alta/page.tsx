import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { InstallerProfileForm } from "@/components/installer-profile-form";
import { getSession } from "@/lib/auth";
import { getInstallerForUser } from "@/lib/installers";
import { servedProvincesText } from "@/lib/service-area";
import { buttonStyles, container, eyebrow } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Alta de instaladores",
  description: "Recibe instalaciones de aire acondicionado en tu zona y construye tu reputación con reseñas reales.",
};

const BENEFITS = [
  {
    title: "Trabajos cerca de ti",
    text: "Solo te llegan pedidos dentro de la distancia que tú decides, con el equipo ya elegido por el cliente.",
  },
  {
    title: "Tu reputación, visible",
    text: "Un perfil público con fotos de tus trabajos y reseñas que solo pueden dejar clientes a los que has instalado.",
  },
  {
    title: "Reparto justo",
    text: "La asignación automática tiene en cuenta valoración, cercanía y carga de trabajo, también para quien empieza.",
  },
];

const REQUIREMENTS = [
  "Certificado de manipulación de gases fluorados",
  "Alta como autónomo o empresa",
  "Seguro de responsabilidad civil",
  `Trabajar en ${servedProvincesText}`,
];

export default function InstallerSignupPage() {
  return (
    <div className={`${container} flex flex-col gap-14 pt-14`}>
      <header className="flex max-w-2xl flex-col gap-3">
        <p className={eyebrow}>Para instaladores</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Recibe instalaciones en tu zona</h1>
        <p className="text-pretty text-ink-soft">
          Aireflow vende el equipo y tú lo instalas. Después, el cliente sigue contando contigo para
          revisiones y averías.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {BENEFITS.map((benefit) => (
          <div key={benefit.title} className="glass flex flex-col gap-3 rounded-3xl p-6">
            <h2 className="text-lg font-medium tracking-tight">{benefit.title}</h2>
            <p className="text-sm text-pretty text-ink-soft">{benefit.text}</p>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Qué necesitas</h2>
        <ul className="flex flex-col gap-2 text-sm text-ink-soft">
          {REQUIREMENTS.map((requirement) => (
            <li key={requirement} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-mist-deep" />
              {requirement}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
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
          Primero crea tu cuenta (o entra si ya tienes una). Después completas los datos de tu empresa.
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
