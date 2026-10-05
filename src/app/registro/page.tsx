import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignUpForm } from "@/components/auth-forms";
import { getSession, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function SignUpPage({ searchParams }: PageProps<"/registro">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 pt-14">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Crea tu cuenta</h1>
        <p className="text-ink-soft">
          Guarda tus pedidos y el historial de tus equipos: instalación, revisiones y averías.
        </p>
      </header>
      <Suspense fallback={<div className="glass h-96 rounded-3xl opacity-60" aria-hidden="true" />}>
        <SignUpContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SignUpContent({ searchParams }: Pick<PageProps<"/registro">, "searchParams">) {
  const next = safeNextPath((await searchParams).next);
  if (await getSession()) redirect(next);
  return <SignUpForm next={next} />;
}
