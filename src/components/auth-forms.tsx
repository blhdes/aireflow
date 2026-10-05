"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp } from "@/app/actions/auth";
import type { SignInState, SignUpState } from "@/lib/account-schema";
import { buttonStyles } from "@/lib/styles";
import { controlProps, Field, fieldError, FormNotice } from "./form-fields";

const initialSignIn: SignInState = {};
const initialSignUp: SignUpState = {};

const formStyles = "glass flex flex-col gap-5 rounded-3xl p-6 sm:p-8";
const linkStyles = "text-ink underline underline-offset-4";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, initialSignIn);

  return (
    <form action={action} className={formStyles}>
      <FormNotice state={state} />
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email" error={fieldError(state, "email")}>
        <input {...controlProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Field label="Contraseña" name="password" error={fieldError(state, "password")}>
        <input {...controlProps(state, "password")} type="password" autoComplete="current-password" required />
      </Field>
      <button type="submit" disabled={pending} className={buttonStyles.primary}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-sm text-ink-soft">
        ¿Aún no tienes cuenta?{" "}
        <Link href={`/registro?next=${encodeURIComponent(next)}`} className={linkStyles}>
          Crear una
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signUp, initialSignUp);

  return (
    <form action={action} className={formStyles}>
      <FormNotice state={state} />
      <input type="hidden" name="next" value={next} />
      <Field label="Nombre y apellidos" name="name" error={fieldError(state, "name")}>
        <input {...controlProps(state, "name")} autoComplete="name" required />
      </Field>
      <Field label="Email" name="email" error={fieldError(state, "email")}>
        <input {...controlProps(state, "email")} type="email" autoComplete="email" required />
      </Field>
      <Field
        label="Contraseña"
        name="password"
        hint="Al menos 8 caracteres."
        error={fieldError(state, "password")}
      >
        <input
          {...controlProps(state, "password")}
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </Field>
      <button type="submit" disabled={pending} className={buttonStyles.primary}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>
      <p className="text-sm text-ink-soft">
        ¿Ya tienes cuenta?{" "}
        <Link href={`/entrar?next=${encodeURIComponent(next)}`} className={linkStyles}>
          Entrar
        </Link>
      </p>
    </form>
  );
}
