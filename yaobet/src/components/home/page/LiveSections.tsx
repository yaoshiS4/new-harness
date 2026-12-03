/* ============================================================================
 * Live islands of the home page
 * ----------------------------------------------------------------------------
 * One small client island per section that has a live topic. Each starts from
 * the envelope the server page fetched, folds every event of its topic into
 * it and hands the result to the section, which only renders. With `live`
 * off an island never subscribes: the section keeps the server envelope.
 * A retry asks the server for the page data again.
 * ==========================================================================*/

"use client";

import { useRouter } from "next/navigation";
import type {
  JackpotPanel,
  LeaderTab,
  LeaderboardPayload,
  LivestreamPayload,
  MatchesPayload,
  SportsProviderTile,
  TickerPayload,
  Top10Payload,
} from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { JackpotSection } from "../sections/jackpot";
import { LivestreamSection } from "../sections/livestream";
import { Top10Rail } from "../sections/rails";
import { SportsSection } from "../sections/sports";
import { WinTicker } from "../sections/ticker";
import {
  withJackpotTick,
  withLiveRound,
  withMatchOdds,
  withPlayerCounts,
  withRecentWin,
  withTickerWin,
} from "./mergeLive";
import { useFedEnvelope, useHomeTopic } from "./useHomeTopic";

interface LiveProps {
  /** follow the live topic of this section */
  live: boolean;
}

function useRefresh(): () => void {
  const router = useRouter();
  return () => router.refresh();
}

export function LiveWinTicker({ ticker, live }: LiveProps & { ticker: Envelope<TickerPayload> }) {
  const [shown, setShown] = useFedEnvelope(ticker);
  useHomeTopic(live, "wins.recent", (event) => setShown((held) => withTickerWin(held, event)));
  return <WinTicker ticker={shown} onRetry={useRefresh()} />;
}

export function LiveTop10Rail({ top10, live }: LiveProps & { top10: Envelope<Top10Payload> }) {
  const [shown, setShown] = useFedEnvelope(top10);
  useHomeTopic(live, "game.players", (event) => setShown((held) => withPlayerCounts(held, event)));
  return <Top10Rail top10={shown} onRetry={useRefresh()} />;
}

export function LiveLivestream({
  livestream,
  live,
}: LiveProps & { livestream: Envelope<LivestreamPayload> }) {
  const [shown, setShown] = useFedEnvelope(livestream);
  useHomeTopic(live, "live.round", (event) => setShown((held) => withLiveRound(held, event)));
  return <LivestreamSection livestream={shown} />;
}

export function LiveJackpot({
  jackpot,
  boards,
  live,
}: LiveProps & {
  jackpot: Envelope<JackpotPanel>;
  boards: Record<LeaderTab, Envelope<LeaderboardPayload>>;
}) {
  const [shownJackpot, setShownJackpot] = useFedEnvelope(jackpot);
  const [shownBoards, setShownBoards] = useFedEnvelope(boards);
  useHomeTopic(live, "jackpot.tick", (event) =>
    setShownJackpot((held) => withJackpotTick(held, event)),
  );
  useHomeTopic(live, "wins.recent", (event) =>
    setShownBoards((held) => ({ ...held, recent: withRecentWin(held.recent, event) })),
  );
  return <JackpotSection jackpot={shownJackpot} boards={shownBoards} />;
}

export function LiveSports({
  matches,
  providers,
  live,
}: LiveProps & {
  matches: Envelope<MatchesPayload>;
  providers: Envelope<SportsProviderTile[]>;
}) {
  const [shown, setShown] = useFedEnvelope(matches);
  useHomeTopic(live, "match.odds", (event) => setShown((held) => withMatchOdds(held, event)));
  return <SportsSection matches={shown} providers={providers} />;
}
