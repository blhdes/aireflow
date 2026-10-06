import type { InstallerProfileField, InstallerProfileState } from "@/lib/installer-schema";
import { controlProps, Field, fieldError, FormSection } from "./form-fields";

type InstallerCredentialsFieldsProps = {
  state: InstallerProfileState;
  /** Same prefix as the rest of the form (see InstallerProfileForm). */
  idPrefix: string;
};

/**
 * What we check before a profile goes public: the fluorinated gas certificate, the registration
 * as an authorised installation company (RITE) and a civil liability insurance in force.
 */
export function InstallerCredentialsFields({ state, idPrefix }: InstallerCredentialsFieldsProps) {
  const control = (field: InstallerProfileField) => controlProps(state, field, { idPrefix });
  const idOf = (field: InstallerProfileField) => `${idPrefix}${field}`;

  return (
    <FormSection
      title="Certificación y seguro"
      hint="Lo revisamos todo antes de publicar tu perfil. Quien trabaja por su cuenta también se inscribe como empresa instaladora."
    >
      {/* Container queries: the form also shows inside a miniature on the sign-up page. */}
      <div className="@container grid gap-5">
        <div className="grid gap-5 @md:grid-cols-2">
          <Field
            label="Certificado de gases fluorados"
            name="fgasCertificate"
            id={idOf("fgasCertificate")}
            hint="Número del certificado de manipulación."
            error={fieldError(state, "fgasCertificate")}
          >
            <input {...control("fgasCertificate")} required />
          </Field>
          <Field
            label="Empresa instaladora habilitada (RITE)"
            name="riteNumber"
            id={idOf("riteNumber")}
            hint="Número de inscripción en el registro de tu comunidad autónoma."
            error={fieldError(state, "riteNumber")}
          >
            <input {...control("riteNumber")} required />
          </Field>
        </div>
        <div className="grid gap-5 @md:grid-cols-2 @2xl:grid-cols-[1fr_1fr_11rem]">
          <Field
            label="Aseguradora (responsabilidad civil)"
            name="insurer"
            id={idOf("insurer")}
            error={fieldError(state, "insurer")}
          >
            <input {...control("insurer")} required />
          </Field>
          <Field
            label="Número de póliza"
            name="insurancePolicy"
            id={idOf("insurancePolicy")}
            error={fieldError(state, "insurancePolicy")}
          >
            <input {...control("insurancePolicy")} required />
          </Field>
          <Field
            label="Vence el"
            name="insuranceExpiry"
            id={idOf("insuranceExpiry")}
            error={fieldError(state, "insuranceExpiry")}
          >
            <input {...control("insuranceExpiry")} type="date" required />
          </Field>
        </div>
      </div>
    </FormSection>
  );
}
