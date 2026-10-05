import type { LucideIcon } from "lucide-react";

type FeatureCardProps = {
  icon: LucideIcon;
  title: string;
  text: string;
  /** Heading level, so every page keeps a correct outline. */
  as?: "h2" | "h3";
  /** Icon beside the text instead of above it, for stacked lists. */
  compact?: boolean;
};

/** Glass card with an icon, a short title and one sentence. Used to explain how things work. */
export function FeatureCard({ icon: Icon, title, text, as: Heading = "h3", compact = false }: FeatureCardProps) {
  if (compact) {
    return (
      <div className="glass flex items-start gap-4 rounded-3xl p-5">
        <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mist-deep" />
        <div className="flex flex-col gap-1">
          <Heading className="font-medium tracking-tight">{title}</Heading>
          <p className="text-sm text-pretty text-ink-soft">{text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass flex flex-col gap-3 rounded-3xl p-6">
      <Icon aria-hidden="true" className="mb-1 size-6 text-mist-deep" />
      <Heading className="text-lg font-medium tracking-tight">{title}</Heading>
      <p className="text-sm text-pretty text-ink-soft">{text}</p>
    </div>
  );
}
