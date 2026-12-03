/* ============================================================================
 * Home — data source seam
 * ----------------------------------------------------------------------------
 * One async method per section, each returning the app's `Envelope<T>`:
 * live (stale once past its freshness window), loading, error or absent.
 * Live topics are pushed through `subscribe`. Sections talk to this interface
 * only; the real API replaces the implementation, not the call sites.
 * ==========================================================================*/

import type { Envelope } from "../types";
import type {
  BecauseYouPlayPayload,
  FirstDepositOffer,
  GameRailPayload,
  GenreTile,
  HeroSlide,
  HomeDensity,
  HomeTopic,
  HomeTopicMap,
  JackpotPanel,
  LeaderTab,
  LeaderboardPayload,
  LivestreamPayload,
  MatchesPayload,
  MiniGamesPayload,
  NotificationCount,
  Partner,
  PersonalOffers,
  SportsProviderTile,
  TickerPayload,
  Top10Payload,
  TournamentCard,
  WalletSummary,
} from "./types";

export type HomeTopicListener<K extends HomeTopic> = (event: HomeTopicMap[K]) => void;

export interface HomeDataSource {
  getHomeDensity(): Promise<HomeDensity>;

  /* header */
  getWalletSummary(): Promise<Envelope<WalletSummary>>;
  getNotificationCount(): Promise<Envelope<NotificationCount>>;

  /* above the fold */
  getHeroSlides(): Promise<Envelope<HeroSlide[]>>;
  getTournament(): Promise<Envelope<TournamentCard>>;
  getPersonalOffers(): Promise<Envelope<PersonalOffers>>;
  getFirstDepositOffer(): Promise<Envelope<FirstDepositOffer>>;
  getTicker(): Promise<Envelope<TickerPayload>>;
  getTop10(): Promise<Envelope<Top10Payload>>;

  /* rails */
  getContinuePlaying(): Promise<Envelope<GameRailPayload>>;
  getBecauseYouPlay(): Promise<Envelope<BecauseYouPlayPayload>>;
  getNewReleases(): Promise<Envelope<GameRailPayload>>;
  getHighestRtp(): Promise<Envelope<GameRailPayload>>;

  /* panels */
  getMiniGames(): Promise<Envelope<MiniGamesPayload>>;
  getLivestream(): Promise<Envelope<LivestreamPayload>>;
  getJackpotPanel(): Promise<Envelope<JackpotPanel>>;
  getLeaderboard(tab: LeaderTab): Promise<Envelope<LeaderboardPayload>>;
  getMatches(): Promise<Envelope<MatchesPayload>>;
  getSportsProviders(): Promise<Envelope<SportsProviderTile[]>>;
  getGenres(): Promise<Envelope<GenreTile[]>>;
  getPartners(): Promise<Envelope<Partner[]>>;

  /** Listen to a live topic. Returns the unsubscribe function. */
  subscribe<K extends HomeTopic>(topic: K, cb: HomeTopicListener<K>): () => void;
}
