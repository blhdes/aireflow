/** Initials instead of a photo until installers can upload their own picture. */
export function InitialsAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-mist-wash font-semibold text-mist-deep ${
        size === "lg" ? "size-20 text-2xl" : "size-12 text-sm"
      }`}
    >
      {initials}
    </span>
  );
}
