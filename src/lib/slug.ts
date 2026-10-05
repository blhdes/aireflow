/**
 * Readable URL piece from a name: "Instal·lacions Rifà" becomes "installacions-rifa".
 * Accents go away, the Catalan "l·l" keeps both letters, anything else becomes a hyphen.
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/·/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}
