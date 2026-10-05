"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  SIGN_IN_FIELDS,
  SIGN_UP_FIELDS,
  signInSchema,
  signUpSchema,
  type SignInState,
  type SignUpState,
} from "@/lib/account-schema";
import { auth, safeNextPath } from "@/lib/auth";
import { readFormValues } from "@/lib/form-state";

/** Turns Better Auth error codes into messages for the customer. */
function authErrorMessage(error: APIError): string {
  switch (error.body?.code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Ya hay una cuenta con ese email. Inicia sesión.";
    case "INVALID_EMAIL_OR_PASSWORD":
      return "El email o la contraseña no son correctos.";
    case "PASSWORD_TOO_SHORT":
      return "La contraseña necesita al menos 8 caracteres.";
    default:
      return "No hemos podido completar el acceso. Inténtalo de nuevo.";
  }
}

export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  const values = readFormValues(formData, SIGN_UP_FIELDS);
  const parsed = signUpSchema.safeParse(values);
  if (!parsed.success) {
    return { values: { ...values, password: "" }, errors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await auth.api.signUpEmail({
      body: { name: parsed.data.name, email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { values: { ...values, password: "" }, message: authErrorMessage(error) };
    }
    console.error("[auth] Sign-up failed", error);
    throw error;
  }

  redirect(safeNextPath(parsed.data.next));
}

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const values = readFormValues(formData, SIGN_IN_FIELDS);
  const parsed = signInSchema.safeParse(values);
  if (!parsed.success) {
    return { values: { ...values, password: "" }, errors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await auth.api.signInEmail({
      body: { email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { values: { ...values, password: "" }, message: authErrorMessage(error) };
    }
    console.error("[auth] Sign-in failed", error);
    throw error;
  }

  redirect(safeNextPath(parsed.data.next));
}

export async function signOut(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
