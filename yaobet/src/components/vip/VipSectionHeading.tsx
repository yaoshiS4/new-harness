/* VIP section heading: the home section head (display-face h2). */
import type { ReactNode } from "react";

export function VipSectionHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div className="hp-head">
      <h2 id={id} className="hp-head-title">
        {children}
      </h2>
    </div>
  );
}
