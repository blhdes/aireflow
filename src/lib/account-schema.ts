import { z } from "zod";
import type { FormState } from "./form-state";
import { emailAddress } from "./validators";

export const SIGN_UP_FIELDS = ["name", "email", "password", "next"] as const;
export const SIGN_IN_FIELDS = ["email", "password", "next"] as const;

export type SignUpState = FormState<(typeof SIGN_UP_FIELDS)[number]>;
export type SignInState = FormState<(typeof SIGN_IN_FIELDS)[number]>;

export const signUpSchema = z.object({
  name: z.string().trim().min(3, "Escribe tu nombre y apellidos.").max(80, "Máximo 80 caracteres."),
  email: emailAddress,
  password: z
    .string()
    .min(8, "La contraseña necesita al menos 8 caracteres.")
    .max(128, "Máximo 128 caracteres."),
  next: z.string(),
});

export const signInSchema = z.object({
  email: emailAddress,
  password: z.string().min(1, "Escribe tu contraseña."),
  next: z.string(),
});
