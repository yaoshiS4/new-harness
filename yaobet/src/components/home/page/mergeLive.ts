/* ============================================================================
 * Home page — folding a live event into the envelope a section renders
 * ----------------------------------------------------------------------------
 * One pure function per live topic. Each takes the envelope on screen and one
 * event and returns the next envelope: the values the event carries replace
 * the old ones, and the envelope is re-dated with the event's server time, so
 * a section that keeps receiving events never turns stale. Nothing is
 * computed here that the event did not send. An envelope that is not live
 * (loading, error, absent) is returned as it is.
 * ==========================================================================*/

import type {
  JackpotPanel,
  JackpotTickEvent,
  LeaderboardPayload,
  LiveRoundEvent,
  LivestreamPayload,
  MatchOddsEvent,
  MatchesPayload,
  Odd,
  PlayerCountsEvent,
  RecentWinEvent,
  ServerTime,
  TickerItem,
  TickerPayload,
  Top10Payload,
} from "@/lib/home";
import type { Envelope } from "@/lib/types";

/** Re-date a live envelope with the server time of the event that changed it. */
function redated<T extends ServerTime>(
  envelope: Envelope<T> & { status: "live" },
  event: ServerTime,
  value: Omit<T, keyof ServerTime>,
): Envelope<T> {
  return {
    ...envelope,
    sourcedAt: event.asOf,
    value: { ...value, asOf: event.asOf, serverNow: event.serverNow } as T,
  };
}

/** `game.players`: the live player count of each Top 10 game. */
export function withPlayerCounts(
  envelope: Envelope<Top10Payload>,
  event: PlayerCountsEvent,
): Envelope<Top10Payload> {
  if (envelope.status !== "live") return envelope;
  const counts = new Map(event.counts.map((count) => [count.gameId, count.livePlayers]));
  return redated(envelope, event, {
    ...envelope.value,
    items: envelope.value.items.map((game) => {
      const livePlayers = counts.get(game.id);
      return livePlayers === undefined ? game : { ...game, livePlayers };
    }),
  });
}

/**
 * `wins.recent` on the ticker: the new win takes the place of the oldest one.
 * The list keeps its length and every other entry keeps its place, so the
 * moving strip does not jump.
 */
export function withTickerWin(
  envelope: Envelope<TickerPayload>,
  event: RecentWinEvent,
): Envelope<TickerPayload> {
  if (envelope.status !== "live") return envelope;
  const { items } = envelope.value;
  const { row } = event;
  if (items.some((item) => item.id === row.id)) return envelope;

  const entry: TickerItem = {
    id: row.id,
    maskedName: row.maskedName,
    gameId: row.gameId,
    gameName: row.gameName,
    gameThumbUrl: row.gameThumbUrl,
    amount: row.amount,
    at: row.at ?? event.asOf,
  };
  if (items.length === 0) return redated(envelope, event, { ...envelope.value, items: [entry] });

  let oldest = 0;
  items.forEach((item, index) => {
    if (Date.parse(item.at) < Date.parse(items[oldest].at)) oldest = index;
  });
  return redated(envelope, event, {
    ...envelope.value,
    items: items.map((item, index) => (index === oldest ? entry : item)),
  });
}

/** `wins.recent` on the "recent" leaderboard tab: newest first, same length. */
export function withRecentWin(
  envelope: Envelope<LeaderboardPayload>,
  event: RecentWinEvent,
): Envelope<LeaderboardPayload> {
  if (envelope.status !== "live") return envelope;
  const { rows } = envelope.value;
  if (rows.some((row) => row.id === event.row.id)) return envelope;
  const length = Math.max(rows.length, 1);
  return redated(envelope, event, {
    ...envelope.value,
    rows: [event.row, ...rows].slice(0, length),
  });
}

/** `jackpot.tick`: the total and the amount of each pot the event names. */
export function withJackpotTick(
  envelope: Envelope<JackpotPanel>,
  event: JackpotTickEvent,
): Envelope<JackpotPanel> {
  if (envelope.status !== "live") return envelope;
  const amounts = new Map(event.pots.map((pot) => [pot.gameId, pot.amount]));
  return redated(envelope, event, {
    ...envelope.value,
    total: event.total,
    pots: envelope.value.pots.map((pot) => {
      const amount = amounts.get(pot.gameId);
      return amount === undefined ? pot : { ...pot, amount };
    }),
  });
}

/** `match.odds`: new odds (the old value is kept as `prev`), minute and score. */
export function withMatchOdds(
  envelope: Envelope<MatchesPayload>,
  event: MatchOddsEvent,
): Envelope<MatchesPayload> {
  if (envelope.status !== "live") return envelope;
  const values = new Map(event.odds.map((odd) => [odd.id, odd.value]));
  const moved = (odd: Odd): Odd => {
    const value = values.get(odd.id);
    return value === undefined || value === odd.value ? odd : { ...odd, value, prev: odd.value };
  };
  return redated(envelope, event, {
    ...envelope.value,
    items: envelope.value.items.map((match) =>
      match.id !== event.matchId
        ? match
        : {
            ...match,
            minute: event.minute ?? match.minute,
            score: event.score ?? match.score,
            handicap: {
              ...match.handicap,
              home: moved(match.handicap.home),
              away: moved(match.handicap.away),
            },
            overUnder: {
              ...match.overUnder,
              over: moved(match.overUnder.over),
              under: moved(match.overUnder.under),
            },
          },
    ),
  });
}

/** `live.round`: the round, phase, road or pot, and viewers of one room. */
export function withLiveRound(
  envelope: Envelope<LivestreamPayload>,
  event: LiveRoundEvent,
): Envelope<LivestreamPayload> {
  if (envelope.status !== "live") return envelope;
  return redated(envelope, event, {
    ...envelope.value,
    rooms: envelope.value.rooms.map((room) =>
      room.id !== event.roomId
        ? room
        : {
            ...room,
            round: event.round,
            phase: event.phase,
            phaseEndsAt: event.phaseEndsAt,
            road: event.road,
            pot: event.pot,
            viewers: event.viewers,
          },
    ),
  });
}
