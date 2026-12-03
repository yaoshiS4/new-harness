/* ============================================================================
 * GameCard — the poster card of every game rail
 * ----------------------------------------------------------------------------
 * A 4:5 poster over a caption of exactly two lines, the title and the
 * provider, one line each, so every card in a row has the same height.
 *
 * One link covers the whole card: the title link, stretched over the card by
 * a pseudo-element, with the full name and provider as its accessible name.
 * The call to action is its sibling, never its child; it goes to the same
 * place as the card link, so it is left out of the tab order.
 *
 * `rank` turns on the Top 10 look: a large numeral beside the caption on
 * desktop, over the poster on narrow screens, where the badge gives way to it.
 * The rank is spoken through the card link, so both numerals are decoration.
 *
 * A game with no art shows the placeholder surface; no image request is made.
 * Art wider than the poster is cropped; `posterArt` names the crop.
 * ==========================================================================*/

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CARD_CTA_BY_CATEGORY, HOME_ARIA, badgeOf, type GameSummary } from "@/lib/home";
import { Badge } from "./Badge";

export interface GameCardProps {
  game: GameSummary;
  /** Top 10 position, 1-based */
  rank?: number;
  /** top right of the poster: a `DataChip` */
  chip?: ReactNode;
  /** label of the call to action; defaults to the label of the game's category */
  cta?: string;
  /** load the art at once; for the first cards of the first row only */
  eager?: boolean;
  className?: string;
}

const POSTER_SIZES = "(max-width: 767px) 120px, 188px";
/** 3:2 key art that fills the height of a 4:5 poster is wider than the poster. */
const KEY_ART_SIZES = "(max-width: 767px) 220px, 344px";

export function GameCard({ game, rank, chip, cta, eager = false, className }: GameCardProps) {
  const badge = badgeOf(game);
  const ctaLabel = cta ?? CARD_CTA_BY_CATEGORY[game.category];
  const ranked = rank !== undefined;
  const linkName = ranked
    ? HOME_ARIA.card.linkRanked(rank, game.name, game.provider)
    : HOME_ARIA.card.link(game.name, game.provider);

  return (
    <div
      className={["hp-card", className].filter(Boolean).join(" ")}
      data-card=""
      data-ranked={ranked ? "true" : undefined}
    >
      <div className="hp-card-poster">
        <div className="hp-card-frame">
          <div className="hp-card-art">
            {game.posterUrl ? (
              <Image
                src={game.posterUrl}
                alt=""
                fill
                sizes={game.posterArt ? KEY_ART_SIZES : POSTER_SIZES}
                loading={eager ? "eager" : "lazy"}
                fetchPriority={eager ? "high" : undefined}
                data-art={game.posterArt}
                className="hp-card-img"
              />
            ) : (
              <span className="hp-card-placeholder" aria-hidden="true" />
            )}
            <span className="hp-card-shade" aria-hidden="true" />
            <span className="hp-card-sheen" aria-hidden="true" />
          </div>
        </div>
        {ranked && (
          <span className="hp-card-rank-art" aria-hidden="true">
            {rank}
          </span>
        )}
        {badge && <Badge badge={badge} className="hp-card-badge" />}
        {chip != null && <div className="hp-card-chip">{chip}</div>}
      </div>

      <div className="hp-card-caption">
        {ranked && (
          <span className="hp-card-rank" aria-hidden="true">
            {rank}
          </span>
        )}
        <div className="hp-card-text">
          <Link
            href={game.launchUrl}
            className="hp-card-link"
            aria-label={linkName}
            title={game.name}
          >
            {game.name}
          </Link>
          <p className="hp-card-provider">{game.provider}</p>
        </div>
      </div>

      <Link
        href={game.launchUrl}
        className="hp-card-cta"
        tabIndex={-1}
        aria-label={HOME_ARIA.card.cta(ctaLabel, game.name)}
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
