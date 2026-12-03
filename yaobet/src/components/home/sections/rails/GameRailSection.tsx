/* ============================================================================
 * GameRailSection — one titled row of game cards
 * ----------------------------------------------------------------------------
 * The page renders it once per row: Chơi tiếp, Vì bạn hay chơi, Mới ra mắt,
 * RTP cao nhất. The caption of every card is the name and the provider, and
 * nothing else. `variant` is the only thing that differs between rows:
 *
 *   default    the card as it is
 *   continue   the call to action reads "Chơi tiếp"
 *   rtp        the RTP chip on the poster; a game with no RTP is left out
 *
 * A row with nothing to show renders nothing. `BecauseYouPlayRail` is the
 * same row with its title built from the genre in the payload.
 * ==========================================================================*/

"use client";

import { DataChip, GameCard, Rail, RailItem, RailSkeleton, Section } from "@/components/home/primitives";
import { HOME_COPY, type BecauseYouPlayPayload, type GameSummary } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { envelopeState } from "./useEnvelopeState";

export type GameRailVariant = "default" | "continue" | "rtp";

/** Suggested `sectionKey` of each row. */
export const GAME_RAIL_KEYS = {
  continuePlaying: "continue",
  becauseYouPlay: "because",
  newReleases: "new",
  highestRtp: "rtp",
} as const;

export interface GameRailSectionProps {
  /** value of `data-section` */
  sectionKey: string;
  title: string;
  rail: Envelope<{ items: GameSummary[] }>;
  variant?: GameRailVariant;
  /** lobby the title links to */
  href?: string;
  /** re-runs this row's fetch */
  onRetry?: () => void;
  className?: string;
}

export function GameRailSection({
  sectionKey,
  title,
  rail,
  variant = "default",
  href,
  onRetry,
  className,
}: GameRailSectionProps) {
  const loaded = rail.status === "live" ? rail.value.items : [];
  const items = variant === "rtp" ? loaded.filter((game) => game.rtp !== undefined) : loaded;
  const state = rail.status === "live" && items.length === 0 ? "empty" : envelopeState(rail);

  return (
    <Section
      sectionKey={sectionKey}
      title={title}
      href={href}
      state={state}
      skeleton={<RailSkeleton />}
      onRetry={onRetry}
      fit="rail"
      className={className}
    >
      <Rail label={title}>
        {items.map((game) => (
          <RailItem key={game.id}>
            <GameCard
              game={game}
              cta={variant === "continue" ? HOME_COPY.card.cta.continue : undefined}
              chip={
                variant === "rtp" && game.rtp !== undefined ? (
                  <DataChip kind="rtp" value={game.rtp} />
                ) : undefined
              }
            />
          </RailItem>
        ))}
      </Rail>
    </Section>
  );
}

export interface BecauseYouPlayRailProps {
  rail: Envelope<BecauseYouPlayPayload>;
  href?: string;
  onRetry?: () => void;
  className?: string;
}

/** "Vì bạn hay chơi {genre}". With no genre known the title stops before it. */
export function BecauseYouPlayRail({ rail, href, onRetry, className }: BecauseYouPlayRailProps) {
  const genre = rail.status === "live" ? rail.value.genre.trim() : "";
  // A payload with no top genre has nothing to recommend from.
  const shown: Envelope<BecauseYouPlayPayload> =
    rail.status === "live" && genre === "" ? { status: "absent" } : rail;

  return (
    <GameRailSection
      sectionKey={GAME_RAIL_KEYS.becauseYouPlay}
      title={HOME_COPY.rail.becauseYouPlay(genre).trim()}
      rail={shown}
      href={href}
      onRetry={onRetry}
      className={className}
    />
  );
}
