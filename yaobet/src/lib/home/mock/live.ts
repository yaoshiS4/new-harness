/* ============================================================================
 * Home mock — live topic frames
 * ----------------------------------------------------------------------------
 * The ordered frame list of every live topic. Each list is fixed: the same
 * frames in the same order on every run. Values come from `./slots` and
 * `./fixtures`; the only thing added at delivery is the mock server time.
 * The livestream round is the one topic without a frame list: its state is
 * a fixed function of the mock server clock.
 * ==========================================================================*/

import type { HomeTopicListener } from "../source";
import type { HomeTopic, ServerTime } from "../types";
import {
  LIVE_MATCH_IDS,
  ROOM_IDS,
  TOP10_GAME_IDS,
  buildPots,
  isoAt,
  leaderRow,
  oddId,
  roadAt,
  roundAt,
} from "./fixtures";
import { replay, replayOnClock, type ReplayFrame } from "./replay";
import {
  PLACEHOLDER_LIVE_PLAYERS,
  PLACEHOLDER_ODDS_STEPS,
  PLACEHOLDER_PLAYER_WAVE,
  PLACEHOLDER_POT_STEPS,
  PLACEHOLDER_ROOM_POT,
  PLACEHOLDER_ROOM_VIEWERS,
} from "./slots";

/* Cadence of each topic. */
const PLAYERS_STEP_MS = 1000;
const WINS_STEP_MS = 4000;
const JACKPOT_STEP_MS = 1000;
const ODDS_STEP_MS = 6000;

function serverTime(): ServerTime & { atMs: number } {
  const atMs = Date.now();
  const iso = isoAt(atMs);
  return { asOf: iso, serverNow: iso, atMs };
}

const stamp = (): ServerTime => {
  const { asOf, serverNow } = serverTime();
  return { asOf, serverNow };
};

/* ---- game.players: a small wave on every Top 10 count, looping ----------- */

const PLAYER_FRAMES: readonly ReplayFrame<number>[] = PLACEHOLDER_PLAYER_WAVE.map((added) => ({
  afterMs: PLAYERS_STEP_MS,
  value: added,
}));

function startPlayers(cb: HomeTopicListener<"game.players">): () => void {
  return replay(
    PLAYER_FRAMES,
    (added) =>
      cb({
        ...stamp(),
        counts: TOP10_GAME_IDS.map((gameId, i) => ({
          gameId,
          livePlayers: PLACEHOLDER_LIVE_PLAYERS[i] + added,
        })),
      }),
    { loop: true },
  );
}

/* ---- wins.recent: one row per step, looping ------------------------------ */

/** Which placeholder row each step delivers. */
const WIN_FRAMES: readonly ReplayFrame<number>[] = [3, 6, 1, 5, 0, 4, 2, 7].map((slot) => ({
  afterMs: WINS_STEP_MS,
  value: slot,
}));

function startWins(cb: HomeTopicListener<"wins.recent">): () => void {
  return replay(
    WIN_FRAMES,
    (slot, delivered) => {
      const time = stamp();
      cb({ ...time, row: { ...leaderRow(`recent-live-${delivered + 1}`, slot), at: time.asOf } });
    },
    { loop: true },
  );
}

/* ---- jackpot.tick: every pot climbs, looping ----------------------------- */

/** VND added to each pot since the start of one pass, after each step. */
const POT_FRAMES: readonly ReplayFrame<readonly number[]>[] = (() => {
  let running: readonly number[] = [];
  return PLACEHOLDER_POT_STEPS.map((step) => {
    running = step.map((added, i) => (running[i] ?? 0) + added);
    return { afterMs: JACKPOT_STEP_MS, value: running };
  });
})();

/** VND one full pass adds. Each pass starts where the last one ended: a pot never goes down. */
const POT_PASS_TOTAL: readonly number[] = POT_FRAMES[POT_FRAMES.length - 1]?.value ?? [];

function startJackpot(cb: HomeTopicListener<"jackpot.tick">): () => void {
  const pots = buildPots();
  return replay(
    POT_FRAMES,
    (added, delivered) => {
      const passes = Math.floor(delivered / POT_FRAMES.length);
      const amounts = pots.map((pot, i) => ({
        gameId: pot.gameId,
        amount: pot.amount + passes * (POT_PASS_TOTAL[i] ?? 0) + (added[i] ?? 0),
      }));
      cb({
        ...stamp(),
        total: amounts.reduce((sum, pot) => sum + pot.amount, 0),
        pots: amounts,
      });
    },
    { loop: true },
  );
}

/* ---- match.odds: the handicap of the first live match drifts, looping ---- */

const ODDS_FRAMES: readonly ReplayFrame<readonly [number, number]>[] = PLACEHOLDER_ODDS_STEPS.map(
  (pair) => ({ afterMs: ODDS_STEP_MS, value: pair }),
);

function startOdds(cb: HomeTopicListener<"match.odds">): () => void {
  const matchId = LIVE_MATCH_IDS[0];
  return replay(
    ODDS_FRAMES,
    ([home, away]) =>
      cb({
        ...stamp(),
        matchId,
        odds: [
          { id: oddId(matchId, "home"), value: home },
          { id: oddId(matchId, "away"), value: away },
        ],
      }),
    { loop: true },
  );
}

/* ---- live.round: betting, result, next round; follows the mock clock ----- */

/**
 * The round cycle is a function of the mock server clock (`roundAt`), the
 * same one the first payload was built from. A frame goes out right after the
 * start and at every phase change, so the phase end a listener holds is never
 * left in the past, the round number keeps counting and the road only moves
 * forward.
 */
function startRounds(cb: HomeTopicListener<"live.round">): () => void {
  return replayOnClock(
    () => roundAt(Date.now()).phaseEndsAtMs - Date.now(),
    () => {
      const time = serverTime();
      const state = roundAt(time.atMs);
      ROOM_IDS.forEach((roomId, i) => {
        const road = roadAt(roomId, state.completed);
        cb({
          asOf: time.asOf,
          serverNow: time.serverNow,
          roomId,
          round: state.round,
          phase: state.phase,
          phaseEndsAt: isoAt(state.phaseEndsAtMs),
          road,
          pot: road ? undefined : PLACEHOLDER_ROOM_POT,
          viewers: PLACEHOLDER_ROOM_VIEWERS[i],
        });
      });
    },
  );
}

/* ---- registry ------------------------------------------------------------ */

export const LIVE_TOPIC_STARTERS: {
  [K in HomeTopic]: (cb: HomeTopicListener<K>) => () => void;
} = {
  "game.players": startPlayers,
  "wins.recent": startWins,
  "jackpot.tick": startJackpot,
  "match.odds": startOdds,
  "live.round": startRounds,
};
