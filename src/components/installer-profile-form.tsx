"use client";

import { useActionState } from "react";
import { createInstallerProfile, updateInstallerProfile } from "@/app/actions/installers";
import { INSTALLER_KINDS, type InstallerKind } from "@/lib/domain";
import type { InstallerProfileField, InstallerProfileState } from "@/lib/installer-schema";
import { buttonStyles } from "@/lib/styles";
import { controlProps, Field, FieldError, fieldError, FormNotice, FormSection } from "./form-fields";

/** Self-employed technicians and companies sign up the same way; this is the only difference. */
const KIND_OPTIONS: Record<InstallerKind, { label: string; hint: string }> = {
  autonomo: {
    label: "Por mi cuenta",
    hint: "Trabajas como autónomo o autónoma. Tu perfil lleva tu nombre y tu foto.",
  },
  empresa: {
    label: "Con mi empresa",
    hint: "Tienes una empresa instaladora. Tu perfil lleva su nombre y su logotipo.",
  },
};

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

      <FormSection title="Cómo trabajas">
        <fieldset aria-describedby={fieldError(state, "kind") ? "kind-error" : undefined}>
          <legend className="sr-only">Cómo trabajas</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {INSTALLER_KINDS.map((kind) => (
              <label
                key={kind}
                className="flex cursor-pointer items-start gap-3 rounded-xl bg-field px-4 py-3 text-sm ring-1 ring-field-ring ring-inset has-checked:ring-2 has-checked:ring-mist-deep"
              >
                <input
                  type="radio"
                  name="kind"
                  value={kind}
                  required
                  defaultChecked={state.values?.kind === kind}
                  className="mt-0.5 size-4 accent-mist-deep"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">{KIND_OPTIONS[kind].label}</span>
                  <span className="text-ink-soft">{KIND_OPTIONS[kind].hint}</span>
                </span>
              </label>
            ))}
          </div>
          <FieldError id="kind-error" message={fieldError(state, "kind")} />
        </fieldset>
      </FormSection>

      <FormSection title="Tus datos">
        <Field
          label="Nombre que verán los clientes"
          name="businessName"
          hint="Tu nombre y apellido, o el nombre de tu empresa."
          error={fieldError(state, "businessName")}
        >
          <input {...controlProps(state, "businessName")} required />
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
