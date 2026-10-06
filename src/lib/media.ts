import "server-only";
import sharp from "sharp";
import type { InstallerKind } from "./domain";

// Photos uploaded by installers: checking and re-encoding them. Where they're kept (disk or
// Netlify Blobs) lives in media-store.ts; it's re-exported here so callers import one module.
export { deleteMedia, isValidMediaKey, readMedia, saveMedia } from "./media-store";

// ---- Uploads -------------------------------------------------------------------------

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** A problem with the file the user chose. Its message is safe to show them. */
export class UploadError extends Error {}

/**
 * Re-encodes the photo as WebP, max 1600 px. Sharp drops all metadata by default,
 * which removes GPS coordinates: these photos are taken inside customers' homes.
 */
export async function processPhoto(
  file: File,
): Promise<{ data: Buffer; width: number; height: number }> {
  const input = await readUpload(file);
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  return { data, width: info.width, height: info.height };
}

/** Size of the square profile image, enough for the largest avatar on a retina screen. */
const AVATAR_SIZE = 512;

/**
 * Square profile image. A person's photo fills the square (cropped around what matters);
 * a company logo is fitted whole onto white, so no letters get cut off.
 */
export async function processAvatar(file: File, kind: InstallerKind): Promise<Buffer> {
  const input = await readUpload(file);
  const image = sharp(input).rotate();
  const resized =
    kind === "autonomo"
      ? image.resize({ width: AVATAR_SIZE, height: AVATAR_SIZE, fit: "cover", position: "attention" })
      : image
          .flatten({ background: "#ffffff" })
          .resize({ width: AVATAR_SIZE, height: AVATAR_SIZE, fit: "contain", background: "#ffffff" });
  return resized.webp({ quality: 85 }).toBuffer();
}

async function readUpload(file: File): Promise<Buffer> {
  if (file.size === 0) throw new UploadError("Elige una foto.");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("La foto pesa más de 10 MB.");
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new UploadError("Formato no admitido. Usa una foto JPG, PNG o WebP.");
  }
  return Buffer.from(await file.arrayBuffer());
}
