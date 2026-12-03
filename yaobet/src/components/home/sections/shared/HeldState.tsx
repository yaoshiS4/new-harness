/* ============================================================================
 * HeldState — an error or empty block that keeps the box of the loaded content
 * ----------------------------------------------------------------------------
 * The section's skeleton is laid out unseen behind the block, and both share
 * one grid cell. The block is therefore exactly as tall as the loaded content
 * at every width, and it can still grow if its own message needs more room.
 * The unseen shape is hidden from assistive technology and does not animate.
 * ==========================================================================*/

import type { ReactNode } from "react";

export interface HeldStateProps {
  /** the skeleton of the loaded content */
  shape: ReactNode;
  /** the error or empty block */
  children: ReactNode;
  className?: string;
}

export function HeldState({ shape, children, className }: HeldStateProps) {
  return (
    <div className={["hn-held", className].filter(Boolean).join(" ")}>
      <div className="hn-held-shape" aria-hidden="true">
        {shape}
      </div>
      {children}
    </div>
  );
}
