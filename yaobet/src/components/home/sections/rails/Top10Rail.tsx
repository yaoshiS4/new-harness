/* ============================================================================
 * Top10Rail — "Top 10 hôm nay"
 * ----------------------------------------------------------------------------
 * A rail of at most ten ranked game cards, each with its live player count.
 * The rank is the position in the list the source sent, so a shorter list
 * keeps true ranks. A stale payload keeps the cards and freezes the counts.
 * An empty list renders nothing.
 * ==========================================================================*/

"use client";

import { DataChip, GameCard, Rail, RailItem, RailSkeleton, Section } from "@/components/home/primitives";
import { HOME_COPY, type Top10Payload } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { useEnvelopeState } from "./useEnvelopeState";

export const TOP10_SECTION_KEY = "top10";

const TOP10_MAX = 10;

export interface Top10RailProps {
  top10: Envelope<Top10Payload>;
  /** lobby the title links to */
  href?: string;
  /** re-runs the Top 10 fetch */
  onRetry?: () => void;
  className?: string;
}

export function Top10Rail({ top10, href, onRetry, className }: Top10RailProps) {
  const live = top10.status === "live" ? top10 : null;
  const loaded = useEnvelopeState(top10, live?.value.serverNow);
  const items = live ? live.value.items.slice(0, TOP10_MAX) : [];
  const state = live && items.length === 0 ? "empty" : loaded;
  const title = HOME_COPY.rail.top10;

  return (
    <Section
      sectionKey={TOP10_SECTION_KEY}
      title={title}
      href={href}
      state={state}
      skeleton={<RailSkeleton ranked />}
      onRetry={onRetry}
      fit="rail"
      className={className}
    >
      {live && (
        <Rail label={title}>
          {items.map((game, i) => (
            <RailItem key={game.id}>
              <GameCard
                game={game}
                rank={i + 1}
                chip={
                  game.livePlayers !== undefined ? (
                    <DataChip
                      kind="players"
                      value={game.livePlayers}
                      frozen={state === "stale"}
                      sourcedAt={live.sourcedAt}
                      freshnessMs={live.freshnessMs}
                      serverNow={live.value.serverNow}
                    />
                  ) : undefined
                }
              />
            </RailItem>
          ))}
        </Rail>
      )}
    </Section>
  );
}
