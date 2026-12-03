/* ============================================================================
 * WalletSection — one wallet block in the home look: the shared section
 * heading over ONE Card. The card is the only frame of the block; info rows
 * sit flat on it, fields and chips keep their own control fill and edge.
 * ==========================================================================*/

import { useId, type ReactNode } from "react";
import { Card } from "@/ui";

export interface WalletSectionProps {
  title: string;
  className?: string;
  children?: ReactNode;
}

export function WalletSection({ title, className, children }: WalletSectionProps) {
  const titleId = useId();
  return (
    <section className="hp-section" aria-labelledby={titleId}>
      <div className="hp-head">
        <h2 id={titleId} className="hp-head-title">{title}</h2>
      </div>
      <Card variant="default" className={["flex flex-col gap-space-4", className].filter(Boolean).join(" ")}>
        {children}
      </Card>
    </section>
  );
}
