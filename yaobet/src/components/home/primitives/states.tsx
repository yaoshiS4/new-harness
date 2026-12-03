/* ============================================================================
 * State blocks — loading, error, stale and empty for a home section
 * ----------------------------------------------------------------------------
 * Each block marks itself with `data-state`. None of them is a live region:
 * a section that fails or empties is found by reading, not announced.
 *
 * Skeleton shapes are plain decorative spans that reuse the shared skeleton
 * look, sized to the box of the loaded content so nothing shifts on load.
 * The loading block hides them from assistive technology and offers one
 * hidden line of text instead.
 * ==========================================================================*/

import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/ui";
import { HOME_ARIA, HOME_COPY } from "@/lib/home";
import { GhostButton } from "./buttons";

/** "rail": as tall as a row of game cards. "auto": as tall as its content. */
export type StateFit = "rail" | "auto";

/* ---- skeleton shapes ------------------------------------------------------ */

export interface SkeletonBarProps {
  width?: number | string;
  height?: number | string;
  shape?: "text" | "pill" | "block";
  className?: string;
}

const cssLength = (value: number | string | undefined) =>
  typeof value === "number" ? `${value}px` : value;

/** One decorative skeleton shape. */
export function SkeletonBar({ width, height, shape = "text", className }: SkeletonBarProps) {
  const style: CSSProperties = { width: cssLength(width), height: cssLength(height) };
  return (
    <span
      className={["ui-skeleton", `ui-skeleton-${shape}`, "hp-skel", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
      aria-hidden="true"
    />
  );
}

export interface GameCardSkeletonProps {
  /** keep the numeral column of a Top 10 card */
  ranked?: boolean;
}

/** The box of a `GameCard`: poster, title line, provider line. */
export function GameCardSkeleton({ ranked = false }: GameCardSkeletonProps) {
  return (
    <div className="hp-card" data-ranked={ranked ? "true" : undefined} aria-hidden="true">
      <div className="hp-card-poster">
        <SkeletonBar shape="block" className="hp-skel-poster" />
      </div>
      <div className="hp-card-caption">
        {ranked && <span className="hp-card-rank" />}
        <div className="hp-card-text">
          <span className="hp-skel-line hp-skel-line-title">
            <SkeletonBar width="80%" height="70%" />
          </span>
          <span className="hp-skel-line hp-skel-line-meta">
            <SkeletonBar width="50%" height="70%" />
          </span>
        </div>
      </div>
    </div>
  );
}

export interface RailSkeletonProps {
  /** number of cards; six fill the default row */
  count?: number;
  ranked?: boolean;
}

/** A row of card skeletons with the box of a loaded `Rail`. */
export function RailSkeleton({ count = 6, ranked = false }: RailSkeletonProps) {
  return (
    <div className="hp-rail" aria-hidden="true">
      <div className="ui-scroller-rail hp-rail-list hp-rail-list-static">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="hp-rail-item">
            <GameCardSkeleton ranked={ranked} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- blocks ---------------------------------------------------------------- */

export interface SectionSkeletonProps {
  /** skeleton shapes with the box of the loaded content */
  children: ReactNode;
  className?: string;
}

export function SectionSkeleton({ children, className }: SectionSkeletonProps) {
  return (
    <div
      className={["hp-state-loading", className].filter(Boolean).join(" ")}
      data-state="loading"
      aria-busy="true"
    >
      <span className="sr-only">{HOME_COPY.state.loadingSr}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export interface SectionErrorProps {
  /** the section's in-sentence name; used in the message and in the name of the retry button */
  section: string;
  /** re-runs this section's fetch only */
  onRetry?: () => void;
  fit?: StateFit;
  className?: string;
}

export function SectionError({ section, onRetry, fit = "auto", className }: SectionErrorProps) {
  return (
    <div
      className={["hp-state", className].filter(Boolean).join(" ")}
      data-state="error"
      data-fit={fit}
    >
      <Icon name="warning" size={20} className="hp-state-icon" />
      <p className="hp-state-text">{HOME_COPY.state.errorSection(section)}</p>
      {onRetry && (
        <GhostButton
          size="sm"
          icon="retry"
          onClick={onRetry}
          aria-label={HOME_ARIA.state.retry(section)}
        >
          {HOME_COPY.state.retry}
        </GhostButton>
      )}
    </div>
  );
}

export interface SectionEmptyProps {
  /** defaults to the generic "no data yet" line */
  message?: string;
  fit?: StateFit;
  className?: string;
}

export function SectionEmpty({
  message = HOME_COPY.state.empty,
  fit = "auto",
  className,
}: SectionEmptyProps) {
  return (
    <div
      className={["hp-state", className].filter(Boolean).join(" ")}
      data-state="empty"
      data-fit={fit}
    >
      <Icon name="empty" size={20} className="hp-state-icon" />
      <p className="hp-state-text">{message}</p>
    </div>
  );
}

export interface StaleNoteProps {
  /** defaults to "Tạm dừng" */
  label?: string;
  className?: string;
}

/** The paused tag beside a title or a value whose data has gone stale. */
export function StaleNote({ label = HOME_COPY.state.stale, className }: StaleNoteProps) {
  return (
    <span className={["hp-stale", className].filter(Boolean).join(" ")} data-state="stale">
      {label}
    </span>
  );
}
