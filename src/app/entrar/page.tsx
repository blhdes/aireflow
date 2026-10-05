import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth-forms";
import { getSession, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 pt-14">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Entra en tu cuenta</h1>
        <p className="text-ink-soft">Para comprar y consultar el historial de tus equipos.</p>
      </header>
      <Suspense fallback={<div className="glass h-80 rounded-3xl opacity-60" aria-hidden="true" />}>
        <SignInContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SignInContent({ searchParams }: Pick<PageProps<"/entrar">, "searchParams">) {
  const next = safeNextPath((await searchParams).next);
  if (await getSession()) redirect(next);
  return <SignInForm next={next} />;
}
