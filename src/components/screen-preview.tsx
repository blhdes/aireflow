import type { ReactNode } from "react";

type ScreenPreviewProps = {
  /** What the miniature shows. Screen readers read this instead of its contents. */
  label: string;
  /** A shorter tile, for a single miniature that isn't lined up with others (checkout). */
  compact?: boolean;
  children: ReactNode;
};

/**
 * A live miniature of a real screen, to show how something works. It renders the site's own
 * components smaller, on the site's own fog tone, so it reads as part of the page. Every tile
 * is the same size: a long screen runs past the bottom edge, softened by a fade in its last
 * tenth. Nothing inside can be clicked. The section around it says the data is an example.
 */
export function ScreenPreview({ label, compact = false, children }: ScreenPreviewProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative overflow-hidden rounded-3xl bg-mist-wash ${compact ? "h-76" : "h-96"}`}
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_90%,transparent)]">
        {/* Laid out 25 % wider, then drawn at 80 %: the screen fills the tile, a size smaller. */}
        <div inert className="@container w-[125%] origin-top-left scale-80 p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
