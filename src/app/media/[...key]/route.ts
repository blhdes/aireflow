import { isValidMediaKey, readMedia } from "@/lib/media";

/** Serves photos uploaded by installers (stored outside /public). */
export async function GET(_request: Request, context: RouteContext<"/media/[...key]">) {
  const { key } = await context.params;
  const mediaKey = key.join("/");
  if (!isValidMediaKey(mediaKey)) return new Response("Not found", { status: 404 });

  const file = await readMedia(mediaKey);
  if (!file) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "image/webp",
      // Keys are random and never reused, so the file can be cached forever.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
