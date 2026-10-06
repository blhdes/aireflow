import { SignUpForm } from "@/components/auth-forms";
import { InstallerProfileForm } from "@/components/installer-profile-form";
import { JobsList, type JobSummary } from "@/components/panel/jobs-list";
import { InstallerPanelHeader } from "@/components/panel/panel-header";
import { ScreenPreview } from "@/components/screen-preview";
import {
  EXAMPLE_ADDRESS,
  EXAMPLE_CUSTOMER,
  EXAMPLE_ORDER_CODE,
  EXAMPLE_NEW_INSTALLER,
  getExampleDates,
} from "@/lib/examples";
import type { DateBounds } from "@/lib/install-dates";

// Miniatures of the screens a technician goes through when joining, built from the real
// components. Each one shows the top of its screen; the rest runs past the bottom of the tile.

/** The "Trabajos asignados" section of the panel. */
function JobsSection({ jobs, dateBounds }: { jobs: JobSummary[]; dateBounds: DateBounds }) {
  return (
    <section className="glass flex flex-col gap-6 rounded-3xl p-6 sm:p-8">
      <p className="text-xl font-semibold tracking-tight">Trabajos asignados</p>
      <JobsList jobs={jobs} dateBounds={dateBounds} />
    </section>
  );
}

export function SignUpPreview() {
  return (
    <ScreenPreview label="Formulario para crear tu cuenta: nombre y apellidos, email y contraseña.">
      <SignUpForm next="/instaladores/alta" />
    </ScreenPreview>
  );
}

/** The real application form. Its ids get a prefix: the form itself can be on the same page. */
export function ApplicationPreview() {
  return (
    <ScreenPreview
      label="Solicitud de alta: si trabajas por tu cuenta o con tu empresa, tus datos, tu zona y tu certificado."
    >
      <InstallerProfileForm mode="create" idPrefix="ejemplo-" defaults={{ kind: "autonomo" }} />
    </ScreenPreview>
  );
}

export async function PendingPanelPreview() {
  const { today } = await getExampleDates();

  return (
    <ScreenPreview label="Tu panel mientras revisamos tu certificado: «Pendiente de verificación».">
      <div className="flex flex-col gap-10">
        <InstallerPanelHeader as="p" installer={{ ...EXAMPLE_NEW_INSTALLER, status: "pendiente" }} />
        <JobsSection jobs={[]} dateBounds={{ min: today, max: today }} />
      </div>
    </ScreenPreview>
  );
}

/** A job waiting for its date, with the customer's preference already filled in. */
export async function JobPreview() {
  const { today, nextWeek } = await getExampleDates();
  const job: JobSummary = {
    id: "ejemplo",
    code: EXAMPLE_ORDER_CODE,
    status: "recibido",
    customerName: EXAMPLE_CUSTOMER.fullName,
    ...EXAMPLE_ADDRESS,
    phone: EXAMPLE_CUSTOMER.phone,
    contactChannel: EXAMPLE_CUSTOMER.contactChannel,
    preferredDate: nextWeek,
    installWindow: "tarde",
    scheduledDate: null,
    scheduledWindow: null,
    notes: null,
    items: [{ quantity: 1, productName: "Daikin Perfera FTXM35A" }],
  };

  return (
    <ScreenPreview
      label="Un trabajo en tu panel: el equipo, los datos del cliente y cómo prefiere que le contactes y la fecha, lista para confirmar."
    >
      <JobsSection jobs={[job]} dateBounds={{ min: today, max: nextWeek }} />
    </ScreenPreview>
  );
}
