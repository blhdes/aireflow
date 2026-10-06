import { z } from "zod";
import { CONTACT_CHANNELS, INSTALL_WINDOWS, INSTALLER_MODES } from "./domain";
import type { FormState } from "./form-state";
import { isBookableDate } from "./install-dates";
import { isServedPostalCode, servedProvincesText, SPANISH_POSTAL_CODE } from "./service-area";
import { emailAddress, spanishPhone } from "./validators";

export const CHECKOUT_FIELDS = [
  "name",
  "email",
  "phone",
  "address",
  "postalCode",
  "city",
  "preferredDate",
  "installWindow",
  "contactChannel",
  "notes",
  "installerMode",
  "installerId",
  "acceptTerms",
] as const;

export type CheckoutField = (typeof CHECKOUT_FIELDS)[number];
export type CheckoutState = FormState<CheckoutField>;

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre y apellidos.")
    .max(80, "Máximo 80 caracteres."),
  email: emailAddress,
  phone: spanishPhone,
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
  contactChannel: z.enum(CONTACT_CHANNELS, "Elige WhatsApp o teléfono."),
  notes: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .transform((value) => value || null),
  installerMode: z.enum(INSTALLER_MODES).catch("automatico"),
  /** Empty when the platform assigns the technician automatically. */
  installerId: z.string().max(64).transform((value) => value || null),
  acceptTerms: z.literal("on", "Necesitamos tu conformidad para gestionar el pedido."),
});
