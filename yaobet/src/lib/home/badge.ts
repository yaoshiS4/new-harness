/* ============================================================================
 * Home — badgeOf
 * ----------------------------------------------------------------------------
 * The one place a game's status badge is decided: at most one badge, in the
 * order Mới > Hot > Hũ. The same game shows the same badge in every row.
 * Pure, with type-only imports, so plain Node can run it.
 * ==========================================================================*/

import type { GameBadge, GameBadgeFlags } from "./types";

export function badgeOf(game: GameBadgeFlags): GameBadge | null {
  if (game.isNew) return "new";
  if (game.isHot) return "hot";
  if (game.hasJackpot) return "jackpot";
  return null;
}
