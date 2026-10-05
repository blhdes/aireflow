import { z } from "zod";

// Field validators reused by several forms.

export const spanishPhone = z
  .string()
  .transform((value) => value.replace(/[\s.-]/g, ""))
  .pipe(z.string().regex(/^(\+34)?[6789]\d{8}$/, "Escribe un teléfono español de 9 cifras."));

export const emailAddress = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Escribe un email válido.").max(120, "Máximo 120 caracteres."));
