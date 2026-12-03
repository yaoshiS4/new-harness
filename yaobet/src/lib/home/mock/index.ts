/* ============================================================================
 * Home mock — data source
 * ----------------------------------------------------------------------------
 * The mock `HomeDataSource`. Two switches, both read by the server page:
 *
 *   live   replay the live-topic fixtures on a timer. With `live: false`,
 *          `subscribe` delivers nothing, so after first render only the
 *          countdowns move (they run on the shared clock, not on replay),
 *          and the livestream is the same fixed round on every load.
 *   force  put every section into one state: loading, error, stale or empty.
 *          Stale applies to time-dependent sections; content sections (hero
 *          slides, rails without live values, genres, partners) stay live.
 *          A forced state also turns replay off.
 * ==========================================================================*/

import { getBalance } from "../../mock/wallet";
import type { Envelope } from "../../types";
import type { HomeDataSource, HomeTopicListener } from "../source";
import type { HomeDensity, HomeTopic, LeaderTab, WalletSummary } from "../types";
import {
  RAIL_ITEMS_COMPACT,
  RAIL_ITEMS_DEFAULT,
  buildBecauseYouPlay,
  buildContinuePlaying,
  buildFirstDepositOffer,
  buildGenres,
  buildHeroSlides,
  buildHighestRtp,
  buildJackpotPanel,
  buildLeaderboard,
  buildLivestream,
  buildMatches,
  buildMiniGames,
  buildNewReleases,
  buildNotificationCount,
  buildPartners,
  buildPersonalOffers,
  buildSportsProviders,
  buildTicker,
  buildTop10,
  buildTournament,
  buildWalletSummary,
  isoAt,
  type Stamp,
} from "./fixtures";
import { LIVE_TOPIC_STARTERS } from "./live";
import { PLACEHOLDER_FRESHNESS_MS } from "./slots";

export type MockForcedState = "loading" | "error" | "stale" | "empty";

export interface MockHomeOptions {
  /** replay the live-topic fixtures */
  live: boolean;
  /** force every section into one state */
  force?: MockForcedState;
  /** density returned by `getHomeDensity()`; default when omitted */
  density?: HomeDensity;
}

/** Freshness window the mock declares for every payload. */
const MOCK_FRESHNESS_MS = PLACEHOLDER_FRESHNESS_MS;
/** How far past the window a forced-stale payload is dated. */
const STALE_MARGIN_MS = 60 * 1000;

const noop = () => {};

export function createMockHomeDataSource(options: MockHomeOptions): HomeDataSource {
  const { live, force, density = "default" } = options;
  const railItems = density === "compact" ? RAIL_ITEMS_COMPACT : RAIL_ITEMS_DEFAULT;
  /** A forced state turns replay off. */
  const replaying = live && !force;

  /** The mock server clock. A forced-stale payload is dated past its window. */
  function stampNow(stale: boolean): Stamp {
    const nowMs = Date.now();
    const asOfMs = stale ? nowMs - MOCK_FRESHNESS_MS - STALE_MARGIN_MS : nowMs;
    return { atMs: nowMs, asOf: isoAt(asOfMs), serverNow: isoAt(nowMs) };
  }

  function forced<T>(): Envelope<T> | null {
    if (force === "loading") return { status: "loading" };
    if (force === "error") return { status: "error", canRetry: true };
    if (force === "empty") return { status: "absent" };
    return null;
  }

  function liveEnvelope<T>(value: T, stamp: Stamp): Envelope<T> {
    return { status: "live", value, sourcedAt: stamp.asOf, freshnessMs: MOCK_FRESHNESS_MS };
  }

  /** A section whose values depend on time: can be stale. */
  function timed<T>(build: (stamp: Stamp) => T): Promise<Envelope<T>> {
    const override = forced<T>();
    if (override) return Promise.resolve(override);
    const stamp = stampNow(force === "stale");
    return Promise.resolve(liveEnvelope(build(stamp), stamp));
  }

  /** A content section: no live value, never stale. */
  function content<T>(build: () => T): Promise<Envelope<T>> {
    const override = forced<T>();
    if (override) return Promise.resolve(override);
    return Promise.resolve(liveEnvelope(build(), stampNow(false)));
  }

  return {
    getHomeDensity: () => Promise.resolve(density),

    // The balance is the app's one mock balance, the figure every other route shows.
    getWalletSummary: async () => {
      const balance = await getBalance();
      if (balance.status !== "live") return forced<WalletSummary>() ?? { status: "absent" };
      return timed((stamp) => buildWalletSummary(stamp, balance.value.amount));
    },
    getNotificationCount: () => content(buildNotificationCount),

    getHeroSlides: () => content(buildHeroSlides),
    getTournament: () => timed(buildTournament),
    getPersonalOffers: () => timed(buildPersonalOffers),
    getFirstDepositOffer: () => content(buildFirstDepositOffer),
    getTicker: () => timed(buildTicker),
    getTop10: () => timed(buildTop10),

    getContinuePlaying: () => content(() => buildContinuePlaying(railItems)),
    getBecauseYouPlay: () => content(() => buildBecauseYouPlay(railItems)),
    getNewReleases: () => content(() => buildNewReleases(railItems)),
    getHighestRtp: () => content(() => buildHighestRtp(railItems)),

    getMiniGames: () => timed(buildMiniGames),
    getLivestream: () => timed((stamp) => buildLivestream(stamp, replaying)),
    getJackpotPanel: () => timed(buildJackpotPanel),
    getLeaderboard: (tab: LeaderTab) => timed((stamp) => buildLeaderboard(tab, stamp)),
    getMatches: () => timed(buildMatches),
    getSportsProviders: () => content(buildSportsProviders),
    getGenres: () => content(buildGenres),
    getPartners: () => content(buildPartners),

    subscribe<K extends HomeTopic>(topic: K, cb: HomeTopicListener<K>): () => void {
      if (!replaying) return noop;
      const start = LIVE_TOPIC_STARTERS[topic] as (cb: HomeTopicListener<K>) => () => void;
      return start(cb);
    },
  };
}
