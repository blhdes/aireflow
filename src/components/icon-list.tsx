import type { LucideIcon } from "lucide-react";

export type IconListItem = { icon: LucideIcon; text: string };

/** A short list where each line starts with an icon instead of a bullet. */
export function IconList({ items, className = "" }: { items: IconListItem[]; className?: string }) {
  return (
    <ul className={`flex flex-col gap-2.5 text-sm ${className}`}>
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex gap-3">
          <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-mist-deep" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
