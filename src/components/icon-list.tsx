import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** `extra` goes under the text, e.g. the payment marks. */
export type IconListItem = { icon: LucideIcon; text: string; extra?: ReactNode };

/** A short list where each line starts with an icon instead of a bullet. */
export function IconList({ items, className = "" }: { items: IconListItem[]; className?: string }) {
  return (
    <ul className={`flex flex-col gap-2.5 text-sm ${className}`}>
      {items.map(({ icon: Icon, text, extra }) => (
        <li key={text} className="flex gap-3">
          <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-mist-deep" />
          {extra ? (
            <div className="flex flex-col gap-3">
              <span>{text}</span>
              {extra}
            </div>
          ) : (
            <span>{text}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
