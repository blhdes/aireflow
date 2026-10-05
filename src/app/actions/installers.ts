"use server";

import { and, count, eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { installerPhotos, installers, orders, user } from "@/db/schema";
import { getSession } from "@/lib/auth";
import type { OrderStatus } from "@/lib/domain";
import { readFormValues } from "@/lib/form-state";
import { lookupPostalCode } from "@/lib/geo";
import {
  INSTALLER_PROFILE_FIELDS,
  installerProfileSchema,
  installerSignupSchema,
  photoCaptionSchema,
  type AvatarUploadState,
  type InstallerProfileState,
  type PhotoUploadState,
} from "@/lib/installer-schema";
import { INSTALLERS_TAG } from "@/lib/installers";
import { deleteMedia, processAvatar, processPhoto, saveMedia, UploadError } from "@/lib/media";
import { slugify } from "@/lib/slug";

const MAX_PHOTOS = 24;

/** Readable and unique: "clima-gracia-7k2m". */
function installerSlug(businessName: string): string {
  const suffix = crypto.randomUUID().slice(0, 4);
  return `${slugify(businessName) || "instalador"}-${suffix}`;
}

async function ownInstallerId(userId: string): Promise<string | null> {
  const row = await db.query.installers.findFirst({
    where: eq(installers.userId, userId),
    columns: { id: true },
  });
  return row?.id ?? null;
}

export async function createInstallerProfile(
  _previous: InstallerProfileState,
  formData: FormData,
): Promise<InstallerProfileState> {
  const session = await getSession();
  if (!session) return { message: "Inicia sesión para darte de alta como instalador." };
  if (await ownInstallerId(session.user.id)) redirect("/panel");

  const values = readFormValues(formData, INSTALLER_PROFILE_FIELDS);
  const parsed = installerSignupSchema.safeParse(values);
  if (!parsed.success) {
    return { values, errors: z.flattenError(parsed.error).fieldErrors, message: "Revisa los campos marcados." };
  }
  if (!lookupPostalCode(parsed.data.basePostalCode)) {
    return { values, errors: { basePostalCode: ["No encontramos este código postal."] } };
  }

  const { kind, businessName, phone, basePostalCode, baseCity, serviceRadiusKm, yearsExperience, fgasCertificate, bio } =
    parsed.data;
  await db.batch([
    db.insert(installers).values({
      kind,
      businessName,
      phone,
      basePostalCode,
      baseCity,
      serviceRadiusKm,
      yearsExperience,
      fgasCertificate,
      bio,
      id: crypto.randomUUID(),
      userId: session.user.id,
      slug: installerSlug(businessName),
      status: "pendiente",
      createdAt: new Date(),
    }),
    db.update(user).set({ role: "installer" }).where(eq(user.id, session.user.id)),
  ]);

  redirect("/panel");
}

export async function updateInstallerProfile(
  _previous: InstallerProfileState,
  formData: FormData,
): Promise<InstallerProfileState> {
  const session = await getSession();
  if (!session) return { message: "Tu sesión ha caducado. Vuelve a entrar." };
  const installerId = await ownInstallerId(session.user.id);
  if (!installerId) redirect("/instaladores/alta");

  const values = readFormValues(formData, INSTALLER_PROFILE_FIELDS);
  const parsed = installerProfileSchema.safeParse(values);
  if (!parsed.success) {
    return { values, errors: z.flattenError(parsed.error).fieldErrors, message: "Revisa los campos marcados." };
  }
  if (!lookupPostalCode(parsed.data.basePostalCode)) {
    return { values, errors: { basePostalCode: ["No encontramos este código postal."] } };
  }

  await db.update(installers).set(parsed.data).where(eq(installers.id, installerId));
  updateTag(INSTALLERS_TAG);
  return { values, success: "Perfil guardado." };
}

export async function uploadInstallerPhoto(
  _previous: PhotoUploadState,
  formData: FormData,
): Promise<PhotoUploadState> {
  const session = await getSession();
  if (!session) return { message: "Tu sesión ha caducado. Vuelve a entrar." };
  const installerId = await ownInstallerId(session.user.id);
  if (!installerId) redirect("/instaladores/alta");

  const caption = String(formData.get("caption") ?? "");
  const parsedCaption = photoCaptionSchema.safeParse(caption);
  if (!parsedCaption.success) {
    return { values: { caption }, errors: { caption: [parsedCaption.error.issues[0]?.message ?? "Revisa la descripción."] } };
  }

  const [{ total }] = await db
    .select({ total: count() })
    .from(installerPhotos)
    .where(eq(installerPhotos.installerId, installerId));
  if (total >= MAX_PHOTOS) {
    return { values: { caption }, message: `Puedes tener hasta ${MAX_PHOTOS} fotos. Borra alguna para subir otra.` };
  }

  const file = formData.get("photo");
  if (!(file instanceof File)) return { values: { caption }, errors: { photo: ["Elige una foto."] } };

  let photo: Awaited<ReturnType<typeof processPhoto>>;
  try {
    photo = await processPhoto(file);
  } catch (error) {
    if (error instanceof UploadError) return { values: { caption }, errors: { photo: [error.message] } };
    console.error("[installers] Could not process an uploaded photo", error);
    throw error;
  }

  const storageKey = `installers/${installerId}/${crypto.randomUUID()}.webp`;
  await saveMedia(storageKey, photo.data);
  await db.insert(installerPhotos).values({
    id: crypto.randomUUID(),
    installerId,
    storageKey,
    width: photo.width,
    height: photo.height,
    caption: parsedCaption.data,
    createdAt: new Date(),
  });

  updateTag(INSTALLERS_TAG);
  return { success: "Foto añadida a tu perfil." };
}

export async function uploadInstallerAvatar(
  _previous: AvatarUploadState,
  formData: FormData,
): Promise<AvatarUploadState> {
  const session = await getSession();
  if (!session) return { message: "Tu sesión ha caducado. Vuelve a entrar." };
  const installer = await db.query.installers.findFirst({
    where: eq(installers.userId, session.user.id),
    columns: { id: true, kind: true, avatarKey: true },
  });
  if (!installer) redirect("/instaladores/alta");

  const file = formData.get("avatar");
  if (!(file instanceof File)) return { errors: { avatar: ["Elige una imagen."] } };

  let data: Buffer;
  try {
    data = await processAvatar(file, installer.kind);
  } catch (error) {
    if (error instanceof UploadError) return { errors: { avatar: [error.message] } };
    console.error("[installers] Could not process an uploaded avatar", error);
    throw error;
  }

  // A new name every time: the media route tells browsers to cache files forever.
  const avatarKey = `installers/${installer.id}/avatar-${crypto.randomUUID()}.webp`;
  await saveMedia(avatarKey, data);
  await db.update(installers).set({ avatarKey }).where(eq(installers.id, installer.id));
  if (installer.avatarKey) await deleteMedia(installer.avatarKey);

  updateTag(INSTALLERS_TAG);
  return { success: installer.kind === "autonomo" ? "Foto de perfil actualizada." : "Logotipo actualizado." };
}

export async function removeInstallerAvatar(): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/entrar?next=/panel");
  const installer = await db.query.installers.findFirst({
    where: eq(installers.userId, session.user.id),
    columns: { id: true, avatarKey: true },
  });
  if (!installer) redirect("/instaladores/alta");
  if (!installer.avatarKey) return;

  await db.update(installers).set({ avatarKey: null }).where(eq(installers.id, installer.id));
  await deleteMedia(installer.avatarKey);
  updateTag(INSTALLERS_TAG);
}

export async function deleteInstallerPhoto(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/entrar?next=/panel");
  const installerId = await ownInstallerId(session.user.id);
  if (!installerId) redirect("/instaladores/alta");

  const photoId = z.string().min(1).max(64).parse(formData.get("photoId"));
  const photo = await db.query.installerPhotos.findFirst({
    where: and(eq(installerPhotos.id, photoId), eq(installerPhotos.installerId, installerId)),
  });
  if (!photo) throw new Error(`deleteInstallerPhoto: photo ${photoId} not found for this installer`);

  await db.delete(installerPhotos).where(eq(installerPhotos.id, photo.id));
  await deleteMedia(photo.storageKey);
  updateTag(INSTALLERS_TAG);
}

/** The two steps an installer can move a job through. */
const JOB_TRANSITIONS: Record<"programar" | "instalado", { from: OrderStatus; to: OrderStatus }> = {
  programar: { from: "recibido", to: "instalacion_programada" },
  // Once installed, lifelong follow-up starts right away.
  instalado: { from: "instalacion_programada", to: "en_seguimiento" },
};

export async function advanceJob(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/entrar?next=/panel");
  const installerId = await ownInstallerId(session.user.id);
  if (!installerId) redirect("/instaladores/alta");

  const orderId = z.string().min(1).max(64).parse(formData.get("orderId"));
  const step = z.enum(["programar", "instalado"]).parse(formData.get("step"));
  const transition = JOB_TRANSITIONS[step];

  const updated = await db
    .update(orders)
    .set({ status: transition.to })
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.installerId, installerId),
        eq(orders.status, transition.from),
      ),
    )
    .returning({ id: orders.id });
  if (updated.length === 0) {
    throw new Error(`advanceJob: order ${orderId} can't move to "${transition.to}" for this installer`);
  }

  updateTag(INSTALLERS_TAG);
}
