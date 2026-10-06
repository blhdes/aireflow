import type { ReactNode } from "react";
import { TWEAKS_ENABLED, type TweakId } from "@/lib/tweaks";

type TweakProps = {
  id: TweakId;
  /** How the place looked before the live miniatures. Null when there was nothing. */
  before: ReactNode;
  after: ReactNode;
  /** Spans instead of divs, for places inside a paragraph or a row of links. */
  inline?: boolean;
};

/**
 * Renders both versions of a place and shows the one chosen in the Tweaks panel ("ahora" until
 * you choose). The wrappers use `display: contents`, so the page lays out as without them.
 * Outside `npm run dev` only the current version is rendered, with no wrappers.
 */
export function Tweak({ id, before, after, inline = false }: TweakProps) {
  if (!TWEAKS_ENABLED) return <>{after}</>;

  const Wrapper = inline ? "span" : "div";
  return (
    <>
      <Wrapper data-tweak={id} data-version="antes" style={{ display: `var(--tweak-${id}-antes, none)` }}>
        {before}
      </Wrapper>
      <Wrapper data-tweak={id} data-version="ahora" style={{ display: `var(--tweak-${id}-ahora, contents)` }}>
        {after}
      </Wrapper>
    </>
  );
}
