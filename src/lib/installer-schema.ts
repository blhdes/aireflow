import { z } from "zod";
import { INSTALLER_KINDS } from "./domain";
import type { FormState } from "./form-state";
import { todayInSpain } from "./install-dates";
import { SPANISH_POSTAL_CODE } from "./service-area";
import { spanishPhone } from "./validators";

export const INSTALLER_PROFILE_FIELDS = [
  "kind",
  "businessName",
  "phone",
  "basePostalCode",
  "baseCity",
  "serviceRadiusKm",
  "yearsExperience",
  "fgasCertificate",
  "riteNumber",
  "insurer",
  "insurancePolicy",
  "insuranceExpiry",
  "bio",
  "acceptTerms",
] as const;

export type InstallerProfileField = (typeof INSTALLER_PROFILE_FIELDS)[number];
export type InstallerProfileState = FormState<InstallerProfileField>;

export const installerProfileSchema = z.object({
  kind: z.enum(INSTALLER_KINDS, "Elige si trabajas por tu cuenta o con una empresa."),
  businessName: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre o el de tu empresa.")
    .max(80, "Máximo 80 caracteres."),
  phone: spanishPhone,
  basePostalCode: z.string().trim().regex(SPANISH_POSTAL_CODE, "Escribe un código postal válido de 5 cifras."),
  baseCity: z.string().trim().min(2, "Escribe tu población.").max(60, "Máximo 60 caracteres."),
  serviceRadiusKm: z.coerce
    .number("Escribe los kilómetros.")
    .int("Usa un número entero.")
    .min(5, "Mínimo 5 km.")
    .max(150, "Máximo 150 km."),
  yearsExperience: z.coerce
    .number("Escribe los años de experiencia.")
    .int("Usa un número entero.")
    .min(0, "No puede ser negativo.")
    .max(60, "Máximo 60 años."),
  fgasCertificate: z
    .string()
    .trim()
    .min(4, "Escribe el número de tu certificado.")
    .max(40, "Máximo 40 caracteres."),
  riteNumber: z
    .string()
    .trim()
    .min(3, "Escribe tu número de empresa instaladora habilitada.")
    .max(40, "Máximo 40 caracteres."),
  insurer: z.string().trim().min(2, "Escribe el nombre de la aseguradora.").max(80, "Máximo 80 caracteres."),
  insurancePolicy: z.string().trim().min(3, "Escribe el número de póliza.").max(40, "Máximo 40 caracteres."),
  // Checked against today on every save, so an expired policy can't be saved again unchanged.
  insuranceExpiry: z.iso
    .date("Escribe la fecha de vencimiento del seguro.")
    .refine((date) => date > todayInSpain(), "El seguro tiene que estar en vigor."),
  bio: z
    .string()
    .trim()
    .min(40, "Cuéntanos un poco más sobre tu trabajo (mínimo 40 caracteres).")
    .max(800, "Máximo 800 caracteres."),
});

/** Signing up also requires accepting the platform terms. */
export const installerSignupSchema = installerProfileSchema.extend({
  acceptTerms: z.literal("on", "Necesitamos tu conformidad para revisar tu perfil."),
});

/** Profile photo (self-employed) or logo (companies). */
export type AvatarUploadState = FormState<"avatar">;

export const PHOTO_FIELDS = ["caption"] as const;
export type PhotoUploadState = FormState<(typeof PHOTO_FIELDS)[number] | "photo">;

export const photoCaptionSchema = z
  .string()
  .trim()
  .min(3, "Describe brevemente el trabajo.")
  .max(120, "Máximo 120 caracteres.");
