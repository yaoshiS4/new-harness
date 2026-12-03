/* ============================================================================
 * Section — the root of a home section and its state switch
 * ----------------------------------------------------------------------------
 * Sets `data-section`, names the section by its title and picks what goes
 * under the header from one `SectionState`:
 *
 *   live     the children
 *   stale    the children, a paused note beside the title, `data-stale`
 *   loading  the `skeleton`, `aria-busy`; the title stays real text
 *   error    the error block with the retry button
 *   empty    nothing at all, unless `emptyMessage` is given: a section that
 *            is always part of the page shows that line in its own box
 * ==========================================================================*/

import type { ReactNode } from "react";
import { HOME_COPY, type SectionState } from "@/lib/home";
import { SectionHeader } from "./SectionHeader";
import {
  SectionEmpty,
  SectionError,
  SectionSkeleton,
  StaleNote,
  type StateFit,
} from "./states";

export interface SectionProps {
  /** value of `data-section`; also the stem of the title id */
  sectionKey: string;
  /** id of the root element, for an in-page link to the section */
  id?: string;
  title: string;
  /** lobby the title links to */
  href?: string;
  state: SectionState;
  /** far end of the header: the section's own controls */
  actions?: ReactNode;
  /** shown while loading; has the box of the loaded content */
  skeleton?: ReactNode;
  /** re-runs this section's fetch */
  onRetry?: () => void;
  /** set for a section that stays on the page when it has no data */
  emptyMessage?: string;
  /** height of the error and empty blocks */
  fit?: StateFit;
  className?: string;
  children?: ReactNode;
}

export function Section({
  sectionKey,
  id,
  title,
  href,
  state,
  actions,
  skeleton,
  onRetry,
  emptyMessage,
  fit = "auto",
  className,
  children,
}: SectionProps) {
  if (state === "empty" && emptyMessage === undefined) return null;

  const titleId = `home-${sectionKey}-title`;
  const settled = state === "live" || state === "stale";
  // The error sentence takes the section's in-sentence name; a section without one keeps its title.
  const names: Record<string, string | undefined> = HOME_COPY.inSentence;

  return (
    <section
      id={id}
      className={["hp-section", className].filter(Boolean).join(" ")}
      data-section={sectionKey}
      data-stale={state === "stale" ? "true" : undefined}
      aria-labelledby={titleId}
      aria-busy={state === "loading" ? "true" : undefined}
    >
      <SectionHeader
        id={titleId}
        title={title}
        href={href}
        meta={state === "stale" ? <StaleNote /> : undefined}
        actions={settled ? actions : undefined}
      />
      {settled && children}
      {state === "loading" && <SectionSkeleton>{skeleton}</SectionSkeleton>}
      {state === "error" && <SectionError section={names[sectionKey] ?? title} onRetry={onRetry} fit={fit} />}
      {state === "empty" && <SectionEmpty message={emptyMessage} fit={fit} />}
    </section>
  );
}
