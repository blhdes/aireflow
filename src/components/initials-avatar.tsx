// Little words that shouldn't become an initial: "Fred i Calor" is "FC", not "FI".
const CONNECTORS = new Set(["i", "y", "e", "de", "del", "la", "el", "les", "los", "las"]);

export type AvatarSize = "sm" | "md" | "lg";

const SIZE_STYLES: Record<AvatarSize, string> = {
  sm: "size-10 text-xs",
  md: "size-12 text-sm",
  lg: "size-20 text-2xl",
};

/** Initials, until the installer uploads a photo or a logo. */
export function InitialsAvatar({
  name,
  size = "md",
  round = false,
}: {
  name: string;
  size?: AvatarSize;
  /** Round for people, rounded square for companies. */
  round?: boolean;
}) {
  const initials = name
    .split(/\s+/)
    .filter((word) => word && !CONNECTORS.has(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center bg-mist-wash font-semibold text-mist-deep ${
        round ? "rounded-full" : "rounded-2xl"
      } ${SIZE_STYLES[size]}`}
    >
      {initials}
    </span>
  );
}
