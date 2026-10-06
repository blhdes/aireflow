"use server";

import { and, eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { installers, orders } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { INSTALL_WINDOWS, type OrderStatus } from "@/lib/domain";
import { isSchedulableDate } from "@/lib/install-dates";
import { INSTALLERS_TAG } from "@/lib/installers";

const JOB_STEPS = ["programar", "instalado"] as const;
type JobStep = (typeof JOB_STEPS)[number];

/** The status a job must be in for each step. */
const STEP_FROM: Record<JobStep, OrderStatus> = {
  programar: "recibido",
  instalado: "instalacion_programada",
};

/** The form's date and window checked again on the server; the browser already limits them. */
const scheduleSchema = z.object({
  scheduledDate: z.iso.date().refine((date) => isSchedulableDate(date), "The agreed date is out of range"),
  scheduledWindow: z.enum(INSTALL_WINDOWS),
});

/** What each step writes on the order. */
function stepChanges(step: JobStep, formData: FormData) {
  if (step === "programar") {
    const schedule = scheduleSchema.parse({
      scheduledDate: formData.get("scheduledDate"),
      scheduledWindow: formData.get("scheduledWindow"),
    });
    return { status: "instalacion_programada" as const, ...schedule };
  }
  // Once installed, lifelong follow-up starts right away.
  return { status: "en_seguimiento" as const, installedAt: new Date() };
}

/** The technician moves a job forward: date agreed with the customer, then installed. */
export async function advanceJob(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/entrar?next=/panel");
  const installer = await db.query.installers.findFirst({
    where: eq(installers.userId, session.user.id),
    columns: { id: true },
  });
  if (!installer) redirect("/instaladores/alta");

  const orderId = z.string().min(1).max(64).parse(formData.get("orderId"));
  const step = z.enum(JOB_STEPS).parse(formData.get("step"));
  const changes = stepChanges(step, formData);

  const updated = await db
    .update(orders)
    .set(changes)
    .where(and(eq(orders.id, orderId), eq(orders.installerId, installer.id), eq(orders.status, STEP_FROM[step])))
    .returning({ id: orders.id });
  if (updated.length === 0) {
    throw new Error(`advanceJob: order ${orderId} can't move to "${changes.status}" for this installer`);
  }

  // Workload changes the automatic technician choice.
  updateTag(INSTALLERS_TAG);
}
