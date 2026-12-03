/* ============================================================================
 * HomeTopRow — the row that holds the hero and the promo tiles
 * ----------------------------------------------------------------------------
 * A wrapping row: the hero takes the room, the promo tiles sit beside it when
 * there is space and drop under it when there is not. It adds no container
 * and no side padding of its own.
 * ==========================================================================*/

import type { ReactNode } from "react";

export interface HomeTopRowProps {
  /** the hero section, then the promo tiles */
  children: ReactNode;
}

export function HomeTopRow({ children }: HomeTopRowProps) {
  return <div className="hs-top">{children}</div>;
}
