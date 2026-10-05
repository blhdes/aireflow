"use client";

import { useActionState } from "react";
import { createInstallerProfile, updateInstallerProfile } from "@/app/actions/installers";
import type { InstallerProfileField, InstallerProfileState } from "@/lib/installer-schema";
import { buttonStyles } from "@/lib/styles";
import { controlProps, Field, FieldError, fieldError, FormNotice, FormSection } from "./form-fields";

type InstallerProfileFormProps = {
  mode: "create" | "update";
  /** Current profile values when editing. */
  defaults?: Partial<Record<InstallerProfileField, string>>;
};

export function InstallerProfileForm({ mode, defaults = {} }: InstallerProfileFormProps) {
  const [state, action, pending] = useActionState(
    mode === "create" ? createInstallerProfile : updateInstallerProfile,
    { values: defaults } satisfies InstallerProfileState,
  );

  return (
    <form action={action} className="glass flex flex-col gap-10 rounded-3xl p-6 sm:p-8">
      <FormNotice state={state} />

      <FormSection title="Tu empresa">
        <Field label="Nombre comercial" name="businessName" error={fieldError(state, "businessName")}>
          <input {...controlProps(state, "businessName")} autoComplete="organization" required />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Teléfono" name="phone" error={fieldError(state, "phone")}>
            <input {...controlProps(state, "phone")} type="tel" autoComplete="tel" required />
          </Field>
          <Field label="Años de experiencia" name="yearsExperience" error={fieldError(state, "yearsExperience")}>
            <input {...controlProps(state, "yearsExperience")} type="number" min={0} max={60} required />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Zona de trabajo" hint="Te enviaremos pedidos dentro de esta distancia.">
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <Field label="Código postal" name="basePostalCode" error={fieldError(state, "basePostalCode")}>
            <input
              {...controlProps(state, "basePostalCode")}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              required
            />
          </Field>
          <Field label="Población" name="baseCity" error={fieldError(state, "baseCity")}>
            <input {...controlProps(state, "baseCity")} autoComplete="address-level2" required />
          </Field>
        </div>
        <Field
          label="Distancia máxima (km)"
          name="serviceRadiusKm"
          hint="Entre 5 y 150 km desde tu código postal."
          error={fieldError(state, "serviceRadiusKm")}
        >
          <input {...controlProps(state, "serviceRadiusKm", { fallback: "30" })} type="number" min={5} max={150} required />
        </Field>
      </FormSection>

      <FormSection
        title="Certificación"
        hint="Para instalar aire acondicionado es obligatorio el certificado de manipulación de gases fluorados. Lo revisamos antes de publicar tu perfil."
      >
        <Field label="Número de certificado" name="fgasCertificate" error={fieldError(state, "fgasCertificate")}>
          <input {...controlProps(state, "fgasCertificate")} required />
        </Field>
      </FormSection>

      <FormSection title="Sobre ti" hint="Aparece en tu perfil público. Cuenta cómo trabajas y en qué te especializas.">
        <Field label="Presentación" name="bio" error={fieldError(state, "bio")}>
          <textarea {...controlProps(state, "bio", { multiline: true })} rows={5} maxLength={800} required />
        </Field>
      </FormSection>

      <div className="flex flex-col gap-5">
        {mode === "create" && (
          <>
            <label className="flex items-start gap-3 text-sm text-ink-soft">
              <input
                type="checkbox"
                name="acceptTerms"
                required
                defaultChecked={state.values?.acceptTerms === "on"}
                className="mt-0.5 size-4 accent-mist-deep"
              />
              <span>
                Confirmo que los datos son ciertos y acepto que Aireflow verifique mi certificado antes
                de publicar mi perfil.
              </span>
            </label>
            <FieldError id="acceptTerms-error" message={fieldError(state, "acceptTerms")} />
          </>
        )}
        <button type="submit" disabled={pending} className={`${buttonStyles.primary} sm:self-start`}>
          {pending ? "Guardando…" : mode === "create" ? "Enviar solicitud" : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
