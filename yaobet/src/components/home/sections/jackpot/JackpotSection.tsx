/* ============================================================================
 * JackpotSection — the jackpot panel and the leaderboard panel, side by side
 * ----------------------------------------------------------------------------
 * Two sections in one row: the pots take about seven tenths of the width, the
 * leaderboard the rest. Both panels stretch to the same height; below the
 * wrap point the leaderboard goes under the pots. Each panel reads its own
 * payload and shows its own loading, error, stale and empty state.
 * ==========================================================================*/

import type { JackpotPanel, LeaderTab, LeaderboardPayload } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { JackpotPanelSection } from "./JackpotPanelSection";
import { LeaderboardSection } from "./LeaderboardSection";

export interface JackpotSectionProps {
  jackpot: Envelope<JackpotPanel>;
  /** one leaderboard payload per tab */
  boards: Record<LeaderTab, Envelope<LeaderboardPayload>>;
  onRetryJackpot?: () => void;
  onRetryBoard?: (tab: LeaderTab) => void;
}

export function JackpotSection({
  jackpot,
  boards,
  onRetryJackpot,
  onRetryBoard,
}: JackpotSectionProps) {
  return (
    <div className="hn-vault">
      <JackpotPanelSection jackpot={jackpot} onRetry={onRetryJackpot} />
      <LeaderboardSection boards={boards} onRetry={onRetryBoard} />
    </div>
  );
}
