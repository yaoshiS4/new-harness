/* ============================================================================
 * VipRules — upgrade + rebate rules copy. Static, truthful explanatory rows
 * in one card: how a tier is reached (real turnover, no dressed numbers), how %-of-play cashback works (equal win/loss salience), and the RG
 * line (18+, set limits, support). A Server-Component-safe presentational
 * component — no client state, no fabricated figures.
 * ==========================================================================*/

import { Card } from "@/ui";
import { vipCopy } from "./copy";

export function VipRules() {
  return (
    <Card variant="default" className="py-[0]">
      <ol className="list-none m-[0] p-[0] flex flex-col">
        {vipCopy.rules.map((rule, i) => (
          <li key={rule.title} className="flex items-start gap-space-3 py-space-4 border-b border-b-border last:border-b-0">
            <span className="flex-[0_0_auto] w-[28px] h-[28px] rounded-pill grid place-items-center text-t-sm font-weight-bold text-brand-accent-fg [background:var(--surface-3)] [border:1px_solid_var(--brand-accent-hairline)] font-brand-font-num" aria-hidden>
              {i + 1}
            </span>
            <div className="flex flex-col gap-space-1 min-w-[0]">
              <h3 className="text-t-h3 font-weight-semi text-text-hi">{rule.title}</h3>
              <p className="text-t-sm leading-lh-body text-text-mid">{rule.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
