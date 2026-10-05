// Shared Tailwind class sets, so every page uses the same building blocks.

export const container = "mx-auto w-full max-w-6xl px-4 sm:px-6";

export const eyebrow = "text-[11px] font-medium uppercase tracking-[0.2em] text-ink-faint";

const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";

export const buttonStyles = {
  primary: `${buttonBase} bg-ink text-canvas hover:bg-ink/85`,
  glass: `${buttonBase} glass text-ink hover:bg-mist-wash`,
} as const;

export type ButtonVariant = keyof typeof buttonStyles;

/** Text inputs and textareas. Add a height (inputs) or vertical padding (textareas). */
export const fieldStyles =
  "w-full rounded-xl bg-field px-4 text-sm text-ink ring-1 ring-field-ring ring-inset placeholder:text-ink-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mist-deep aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[#b4645a]";
