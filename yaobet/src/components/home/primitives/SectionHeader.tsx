/* ============================================================================
 * SectionHeader — the title row of a home section
 * ----------------------------------------------------------------------------
 * A display-face `h2`. With `href` the whole title is the "see all" link to
 * the matching lobby and carries a chevron; there is no separate link text
 * and no subtitle. `meta` sits beside the title (a count, the paused note);
 * `actions` sits at the far end (rail arrows, the section's own controls).
 * ==========================================================================*/

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/ui";

export interface SectionHeaderProps {
  title: string;
  /** id of the `h2`, for the section's `aria-labelledby` */
  id?: string;
  /** lobby the title links to; without it the title is plain text */
  href?: string;
  /** beside the title: a count or the paused note */
  meta?: ReactNode;
  /** far end of the row: rail arrows, the section's own controls */
  actions?: ReactNode;
  className?: string;
}

export function SectionHeader({ title, id, href, meta, actions, className }: SectionHeaderProps) {
  return (
    <div className={["hp-head", className].filter(Boolean).join(" ")}>
      <h2 id={id} className="hp-head-title">
        {href ? (
          <Link href={href} className="hp-head-link">
            {title}
            <Icon name="chevronRight" size={18} className="hp-head-chevron" />
          </Link>
        ) : (
          title
        )}
      </h2>
      {meta != null && <div className="hp-head-meta">{meta}</div>}
      {actions != null && <div className="hp-head-actions">{actions}</div>}
    </div>
  );
}
