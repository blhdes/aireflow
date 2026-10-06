import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type HowItWorksStep = {
  title: string;
  text: string;
  /** Beside the title in StepColumns, on the timeline node in StepRows. */
  icon?: LucideIcon;
  /** A ScreenPreview of the screen where this step happens. StepRows can do without. */
  preview?: ReactNode;
  link?: { href: string; label: string };
};

const COLUMNS = { 2: "md:grid-cols-2", 3: "md:grid-cols-3" } as const;

type StepColumnsProps = {
  steps: HowItWorksStep[];
  columns: keyof typeof COLUMNS;
  /** Keeps the page outline right: h2 on their own page, h3 inside a section. */
  headingAs?: "h2" | "h3";
};

/**
 * Steps side by side: the screen on top, then the title and the text. Every step is a
 * subgrid, so titles and texts line up across columns whatever their length.
 */
export function StepColumns({ steps, columns, headingAs: Heading = "h3" }: StepColumnsProps) {
  return (
    <ol className={`grid gap-x-6 gap-y-14 ${COLUMNS[columns]}`}>
      {steps.map(({ icon: Icon, ...step }) => (
        <li key={step.title} className="flex flex-col gap-3 md:row-span-3 md:grid md:grid-rows-subgrid">
          <div className="mb-3">{step.preview}</div>
          <Heading className="flex items-center gap-2.5 text-lg font-medium tracking-tight text-balance">
            {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-mist-deep" />}
            {step.title}
          </Heading>
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-pretty text-ink-soft">{step.text}</p>
            {step.link && (
              <Link
                href={step.link.href}
                className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                {step.link.label}
              </Link>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * The steps in order, one per row, threaded by a thin line that fades in and out. Each step
 * hangs from a glass node on the line; its screen, when it has one, sits on the right.
 */
export function StepRows({ steps }: { steps: HowItWorksStep[] }) {
  return (
    <ol className="relative flex flex-col gap-16 before:absolute before:inset-y-0 before:left-5 before:w-0.5 before:-translate-x-1/2 before:rounded-full before:bg-linear-to-b before:from-transparent before:via-mist-deep/30 before:to-transparent md:gap-24">
      {steps.map(({ icon: Icon, ...step }) => (
        <li key={step.title} className="grid items-center gap-8 pl-16 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col items-start gap-4">
            <h2 className="relative text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {Icon && (
                // Opaque under the glass, so the line stops at the node.
                <span className="glass absolute top-1/2 -left-16 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-canvas">
                  <Icon aria-hidden="true" className="size-5 text-mist-deep" />
                </span>
              )}
              {step.title}
            </h2>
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
