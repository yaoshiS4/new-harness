/* ============================================================================
 * VipSection — a thin titled-section wrapper used by the ladder page: the home
 * section and its head (display-face h2), so the rhythm matches the home page.
 * Presentational, SC-safe.
 * ==========================================================================*/

import type { ReactNode } from "react";

export interface VipSectionProps {
  title: string;
  /** optional right-aligned link/action node */
  action?: ReactNode;
  children: ReactNode;
}

export function VipSection({ title, action, children }: VipSectionProps) {
  return (
    <section className="hp-section" aria-label={title}>
      <div className="hp-head">
        <h2 className="hp-head-title">{title}</h2>
        {action != null && <div className="hp-head-actions">{action}</div>}
      </div>
      {children}
    </section>
  );
}
