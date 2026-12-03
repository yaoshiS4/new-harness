/* ============================================================================
 * Badge — the one status badge of a game: Mới, Hot or Hũ
 * ----------------------------------------------------------------------------
 * Which badge a game shows is decided by `badgeOf` alone, never per row, so
 * the same game carries the same badge everywhere. The icon is decoration;
 * the visible word is the name.
 * ==========================================================================*/

import { HOME_COPY, type GameBadge } from "@/lib/home";
import { HomeIcon, type HomeIconName } from "./HomeIcon";

const BADGE_ICON: Record<GameBadge, HomeIconName> = {
  new: "sparkle",
  hot: "flame",
  jackpot: "coinRing",
};

export interface BadgeProps {
  badge: GameBadge;
  className?: string;
}

export function Badge({ badge, className }: BadgeProps) {
  return (
    <span className={["hp-badge", className].filter(Boolean).join(" ")} data-badge={badge}>
      <HomeIcon name={BADGE_ICON[badge]} className="hp-badge-icon" />
      {HOME_COPY.badge[badge]}
    </span>
  );
}
