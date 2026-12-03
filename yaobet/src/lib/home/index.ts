/* ============================================================================
 * Home — data layer barrel
 * ----------------------------------------------------------------------------
 * Who imports what:
 *
 *   "@/lib/home"            every section, server or client: types, copy,
 *                           aria strings, formatters, `badgeOf` and the
 *                           envelope helpers. Nothing here has state, a timer
 *                           or fixtures, so importing it pulls in no store and no mock data.
 *   "@/lib/home/data"       the server page and the client islands that
 *                           subscribe to live topics: `createHomeDataSource`.
 *   "@/lib/home/clock"      the ticking leaves in "@/components/home/live".
 *   "@/lib/home/betslip"    odds buttons and the bet-slip count.
 *   "@/lib/home/favorites"  the heart on a game tile.
 *
 * The stores and the data source are imported from their own modules, never
 * through this file.
 * ==========================================================================*/

export type { HomeDataSource, HomeTopicListener } from "./source";
export type * from "./types";

export { badgeOf } from "./badge";
export { isStaleEnvelope, type SectionState } from "./envelope";
export {
  countdownParts,
  formatCompactCount,
  formatCount,
  formatCountdown,
  formatHomeOdds,
  formatKickoff,
  formatMultiplier,
  formatRtp,
  formatVnd,
  placeholderFor,
  type CountdownParts,
} from "./format";
export { CARD_CTA_BY_CATEGORY, HOME_COPY, ROAD_MARK_LABEL, type HomeCopy } from "./copy";
export { HOME_ARIA, type HomeAria } from "./aria";
