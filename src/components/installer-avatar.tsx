import Image from "next/image";
import type { InstallerKind } from "@/lib/domain";
import { InitialsAvatar, type AvatarSize } from "./initials-avatar";

const PIXELS: Record<AvatarSize, number> = { sm: 40, md: 48, lg: 80 };

type InstallerAvatarProps = {
  name: string;
  kind: InstallerKind;
  /** Profile photo or logo, or null to show initials. */
  avatarUrl: string | null;
  size?: AvatarSize;
};

/**
 * A person's photo in a circle, a company's logo in a rounded square, so the shape alone
 * tells them apart. Decorative: the name is always written next to it.
 */
export function InstallerAvatar({ name, kind, avatarUrl, size = "md" }: InstallerAvatarProps) {
  const round = kind === "autonomo";
  if (!avatarUrl) return <InitialsAvatar name={name} size={size} round={round} />;

  const pixels = PIXELS[size];
  return (
    <Image
      src={avatarUrl}
      alt=""
      width={pixels}
      height={pixels}
      sizes={`${pixels}px`}
      className={`shrink-0 bg-white object-cover ring-1 ring-ink/5 ${round ? "rounded-full" : "rounded-2xl"}`}
      style={{ width: pixels, height: pixels }}
    />
  );
}
