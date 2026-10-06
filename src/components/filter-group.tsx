import Link from "next/link";
import type { FilterLink } from "@/lib/catalog-filters";
import { eyebrow } from "@/lib/styles";

/** A row of links styled as a glass segmented control. Works without JavaScript. */
export function FilterGroup({ label, options }: { label: string; options: FilterLink[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-3">
      <span className={`${eyebrow} w-24 shrink-0`}>{label}</span>
      <div className="glass flex flex-wrap gap-1 rounded-2xl p-1">
        {options.map((option) => (
          <Link
            key={option.label}
            href={option.href}
            scroll={false}
            aria-current={option.active ? "true" : undefined}
            className={`rounded-xl px-3.5 py-1.5 text-sm transition-colors ${
              option.active ? "bg-ink text-canvas" : "text-ink-soft hover:bg-mist-wash hover:text-ink"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
