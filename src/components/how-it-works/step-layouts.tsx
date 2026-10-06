import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type HowItWorksStep = {
  title: string;
  text: string;
  /** Beside the title when StepColumns gets `showIcons`, like the icon cards it replaced. */
  icon?: LucideIcon;
  /** A ScreenPreview of the screen where this step happens. */
  preview: ReactNode;
  link?: { href: string; label: string };
};

type StepLayoutProps = {
  steps: HowItWorksStep[];
  /** Keeps the page outline right: h2 on their own page, h3 inside a section. */
  headingAs?: "h2" | "h3";
};

const COLUMNS = { 2: "md:grid-cols-2", 3: "md:grid-cols-3" } as const;

/**
 * Steps side by side: the screen on top, then the title and the text. Every step is a
 * subgrid, so titles and texts line up across columns whatever their length.
 */
export function StepColumns({
  steps,
  columns,
  headingAs: Heading = "h3",
  showIcons = false,
}: StepLayoutProps & { columns: keyof typeof COLUMNS; showIcons?: boolean }) {
  return (
    <ol className={`grid gap-x-6 gap-y-14 ${COLUMNS[columns]}`}>
      {steps.map(({ icon: Icon, ...step }) => (
        <li key={step.title} className="flex flex-col gap-3 md:row-span-3 md:grid md:grid-rows-subgrid">
          <div className="mb-3">{step.preview}</div>
          <Heading className="flex items-center gap-2.5 text-lg font-medium tracking-tight text-balance">
            {showIcons && Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-mist-deep" />}
            {step.title}
          </Heading>
          <p className="text-sm text-pretty text-ink-soft">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** One step per row: the text on the left and its screen on the right, the same on every row. */
export function StepRows({ steps, headingAs: Heading = "h2" }: StepLayoutProps) {
  return (
    <ol className="flex flex-col gap-16 md:gap-20">
      {steps.map((step) => (
        <li key={step.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col items-start gap-4">
            <Heading className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{step.title}</Heading>
            <p className="max-w-md text-pretty text-ink-soft">{step.text}</p>
            {step.link && (
              <Link
                href={step.link.href}
                className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                {step.link.label}
              </Link>
            )}
          </div>
          {step.preview}
        </li>
      ))}
    </ol>
  );
}
