/* ============================================================================
 * PartsSection — the root of a section whose parts each carry their own state
 * ----------------------------------------------------------------------------
 * The promo tiles, the leaderboard and the sports zone keep their frame on
 * screen while a part loads, fails or empties, so the root cannot swap its
 * whole content for one state block. It has the same markup as `Section`:
 * `data-section`, the title as the accessible name, `data-stale` and
 * `aria-busy`. The parts render their own skeleton, error and empty blocks.
 * ==========================================================================*/

import type { ReactNode } from "react";
import { SectionHeader, StaleNote } from "@/components/home/primitives";

export interface PartsSectionProps {
  /** value of `data-section`; also the stem of the title id */
  sectionKey: string;
  title: string;
  /** a part is still loading */
  busy?: boolean;
  /** the section's live data is past its freshness window */
  stale?: boolean;
  /** beside the title while stale; defaults to the paused note, `null` for none */
  staleMeta?: ReactNode;
  /** far end of the header */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function PartsSection({
  sectionKey,
  title,
  busy = false,
  stale = false,
  staleMeta,
  actions,
  className,
  children,
}: PartsSectionProps) {
  const titleId = `home-${sectionKey}-title`;

  return (
    <section
      className={["hp-section", className].filter(Boolean).join(" ")}
      data-section={sectionKey}
      data-stale={stale ? "true" : undefined}
      aria-labelledby={titleId}
      aria-busy={busy ? "true" : undefined}
    >
      <SectionHeader
        id={titleId}
        title={title}
        meta={stale ? (staleMeta === undefined ? <StaleNote /> : staleMeta) : undefined}
        actions={actions}
      />
      {children}
    </section>
  );
}
