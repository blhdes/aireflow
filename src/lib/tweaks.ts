import { z } from "zod";

// Temporary "antes / ahora" switches to compare, place by place, the explanations as they were
// (cards with icons) with the live miniatures. Only with `npm run dev` on your machine: any
// build shows the miniatures alone. Once decided, keep the chosen version in each place and
// delete the tweaks (this file, tweak.tsx, tweaks-panel.tsx and the two lines in layout.tsx).

export const TWEAKS_ENABLED = process.env.NODE_ENV === "development";

export const TWEAK_IDS = ["checkout"] as const;
export type TweakId = (typeof TWEAK_IDS)[number];

export const TWEAK_VERSIONS = ["antes", "ahora"] as const;
export type TweakVersion = (typeof TWEAK_VERSIONS)[number];

export const TWEAK_COPY: Record<TweakId, { label: string } & Record<TweakVersion, string>> = {
  checkout: {
    label: "Checkout · Qué pasa después",
    antes: "Solo la lista.",
    ahora: "Con «Así verás tu pedido».",
  },
};

export const tweakChoicesSchema = z.partialRecord(z.enum(TWEAK_IDS), z.enum(TWEAK_VERSIONS));
export type TweakChoices = z.infer<typeof tweakChoicesSchema>;

export const TWEAKS_STORAGE_KEY = "aireflow:tweaks";
export const TWEAKS_STYLE_ID = "aireflow-tweaks";

/**
 * CSS variables read by each Tweak wrapper: `contents` shows a version, `none` hides it.
 * Nothing chosen means "ahora". The boot script below writes the same rules.
 */
export function tweaksCss(choices: TweakChoices): string {
  const rules = Object.entries(choices).map(([id, version]) => {
    const before = version === "antes";
    return `--tweak-${id}-antes:${before ? "contents" : "none"};--tweak-${id}-ahora:${before ? "none" : "contents"};`;
  });
  return `:root{${rules.join("")}}`;
}

/** Runs before the page paints, so a saved "antes" never flashes the "ahora" version first. */
export const TWEAKS_BOOT_SCRIPT = `try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(TWEAKS_STORAGE_KEY)})||"{}"),r="";for(var k in c){var b=c[k]==="antes";r+="--tweak-"+k+"-antes:"+(b?"contents":"none")+";--tweak-"+k+"-ahora:"+(b?"none":"contents")+";"}var s=document.createElement("style");s.id=${JSON.stringify(TWEAKS_STYLE_ID)};s.textContent=":root{"+r+"}";document.head.appendChild(s)}catch(e){console.error("[tweaks] Could not restore the saved versions",e)}`;
