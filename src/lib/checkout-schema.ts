import { z } from "zod";
import { INSTALL_WINDOWS } from "./domain";
import { isBookableDate } from "./install-dates";
import { isServedPostalCode, servedProvincesText, SPANISH_POSTAL_CODE } from "./service-area";

export const CHECKOUT_FIELDS = [
  "name",
  "email",
  "phone",
  "address",
  "postalCode",
  "city",
  "preferredDate",
  "installWindow",
  "notes",
  "acceptTerms",
] as const;

export type CheckoutField = (typeof CHECKOUT_FIELDS)[number];

export type CheckoutState = {
  /** What the customer typed, so the form can be refilled after an error. */
  values?: Partial<Record<CheckoutField, string>>;
  errors?: Partial<Record<CheckoutField, string[]>>;
  message?: string;
};

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre y apellidos.")
    .max(80, "Máximo 80 caracteres."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Escribe un email válido.").max(120, "Máximo 120 caracteres.")),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .pipe(z.string().regex(/^(\+34)?[6789]\d{8}$/, "Escribe un teléfono español de 9 cifras.")),
  address: z
    .string()
    .trim()
    .min(5, "Escribe la calle, el número y el piso.")
    .max(140, "Máximo 140 caracteres."),
  postalCode: z
    .string()
    .trim()
    .regex(SPANISH_POSTAL_CODE, "Escribe un código postal válido de 5 cifras.")
    .refine(isServedPostalCode, `Por ahora instalamos en ${servedProvincesText}.`),
  city: z.string().trim().min(2, "Escribe la población.").max(60, "Máximo 60 caracteres."),
  preferredDate: z.iso
    .date("Elige una fecha.")
    .refine((date) => isBookableDate(date), "Elige una fecha entre pasado mañana y los próximos tres meses."),
  installWindow: z.enum(INSTALL_WINDOWS, "Elige mañana o tarde."),
  notes: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .transform((value) => value || null),
  acceptTerms: z.literal("on", "Necesitamos tu conformidad para gestionar el pedido."),
});
