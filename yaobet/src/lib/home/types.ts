/* ============================================================================
 * Home — data contracts
 * ----------------------------------------------------------------------------
 * The shapes every home section reads. Names that already exist elsewhere in
 * the app with another shape carry a `Home`/`Game` prefix here. Three rules
 * hold for every contract in this file:
 *
 *   1. Colours and backgrounds are TOKEN KEYS (string unions), never raw
 *      colour strings. The stylesheet maps a key to a token.
 *   2. A payload whose meaning depends on time carries `asOf` (when the value
 *      was true) and `serverNow` (the server clock when it was sent), so the
 *      client can correct its own clock and decide staleness.
 *   3. Art fields are `string | null`; `null` renders the placeholder slot.
 * ==========================================================================*/

/* ----------------------------------------------------------------------------
 * Shared
 * --------------------------------------------------------------------------*/

/** Server time stamps carried by every time-dependent payload (ISO strings). */
export interface ServerTime {
  /** when the values in this payload were true, server clock */
  asOf: string;
  /** the server clock at the moment the payload was sent */
  serverNow: string;
}

/** Row density of the home page; set once by the server page. */
export type HomeDensity = "default" | "compact";

/** An art URL, or `null` when no art exists yet (placeholder slot). */
export type ArtUrl = string | null;

/* ----------------------------------------------------------------------------
 * Token keys
 * --------------------------------------------------------------------------*/

/** Background of a composed hero slide. */
export type HeroBackgroundKey = "hero-1" | "hero-2" | "hero-3" | "hero-4";

/** League shield colour. */
export type LeagueColorKey =
  | "league-1"
  | "league-2"
  | "league-3"
  | "league-4"
  | "league-5";

/** Team crest fill. */
export type TeamColorKey =
  | "crest-1"
  | "crest-2"
  | "crest-3"
  | "crest-4"
  | "crest-5"
  | "crest-6";

/** Text colour on a crest fill. */
export type TeamTextColorKey = "on-dark" | "on-light";

/** Key art of a game; the stylesheet maps it to the crop of a 4:5 poster. */
export type GameArtKey = "baccarat" | "roulette" | "sicbo" | "taixiu" | "keno";

/** Tint of a mini-game card and of its status line. */
export type MiniGameTintKey = "tint-gacha" | "tint-scratch" | "tint-wheel";

/** Tint of the tournament promo card. */
export type PromoTintKey = "tint-tournament";

/* ----------------------------------------------------------------------------
 * Games and rails
 * --------------------------------------------------------------------------*/

/** The single status badge of a game. Resolved by `badgeOf`, never per row. */
export type GameBadge = "new" | "hot" | "jackpot";

export type GameCategory =
  | "live"
  | "slot"
  | "table"
  | "lottery"
  | "keno"
  | "fishing"
  | "card"
  | "sports"
  | "cockfight"
  | "arcade";

/** The three flags `badgeOf` reads. */
export interface GameBadgeFlags {
  isNew: boolean;
  isHot: boolean;
  hasJackpot: boolean;
}

export interface GameSummary extends GameBadgeFlags {
  id: string;
  slug: string;
  /** full name; shown on one line, always complete in the accessible name */
  name: string;
  provider: string;
  category: GameCategory;
  /** 4:5 */
  posterUrl: ArtUrl;
  /** set when `posterUrl` is wider key art: which crop keeps its title in the poster */
  posterArt?: GameArtKey;
  /** 3:2, jackpot games */
  wideArtUrl?: ArtUrl;
  /** e.g. 96.95; formatted by `formatRtp` */
  rtp?: number;
  /** Top 10 only */
  livePlayers?: number;
  launchUrl: string;
}

/** Top 10: ranked, with live player counts. */
export interface Top10Payload extends ServerTime {
  items: GameSummary[];
}

/** A plain rail of games (Chơi tiếp, Mới ra mắt, RTP cao nhất). */
export interface GameRailPayload {
  items: GameSummary[];
}

/** "Vì bạn hay chơi {genre}". */
export interface BecauseYouPlayPayload {
  genre: string;
  items: GameSummary[];
}

/* ----------------------------------------------------------------------------
 * Hero and promo cards
 * --------------------------------------------------------------------------*/

export interface HeroCta {
  label: string;
  href: string;
}

export interface HeroSlide {
  id: string;
  /** progress-tab title and sub-line */
  title: string;
  subtitle: string;
  thumbUrl: ArtUrl;
  type: "image" | "composed";
  /** type = image */
  imageUrl?: ArtUrl;
  /** type = image: text alternative of the banner */
  imageAlt?: string;
  /** type = composed */
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  body?: string;
  cta?: HeroCta;
  artUrl?: ArtUrl;
  background?: HeroBackgroundKey;
}

export interface TournamentCard extends ServerTime {
  id: string;
  title: string;
  /** prize line, already formatted by the source */
  prize: string;
  /** server deadline of the "Bắt đầu sau" countdown */
  endsAt: string;
  href: string;
  artUrl: ArtUrl;
  tint: PromoTintKey;
}

/** Logged-in promo card: the player's own offers. */
export interface PersonalOffers extends ServerTime {
  summary: string;
  /** offers waiting to be claimed; zero is a value */
  pendingCount: number;
  href: string;
  artUrl: ArtUrl;
}

/** Logged-out promo card. */
export interface FirstDepositOffer {
  /** bonus line, already formatted by the source */
  value: string;
  href: string;
  artUrl: ArtUrl;
}

/* ----------------------------------------------------------------------------
 * Win ticker
 * --------------------------------------------------------------------------*/

export interface TickerItem {
  id: string;
  /** masked by the source, never by a component */
  maskedName: string;
  gameId: string;
  gameName: string;
  gameThumbUrl: ArtUrl;
  amount: number;
  at: string;
}

export interface TickerPayload extends ServerTime {
  items: TickerItem[];
}

/* ----------------------------------------------------------------------------
 * Mini games and livestream
 * --------------------------------------------------------------------------*/

export type MiniGameId = "gacha" | "scratch" | "wheel";

export interface MiniGame {
  id: MiniGameId | (string & {});
  name: string;
  imageUrl: ArtUrl;
  /** server deadline of the duration line */
  endsAt: string;
  /** free plays left; zero or absent shows no count */
  freePlays?: number;
  href: string;
  tint: MiniGameTintKey;
}

export interface MiniGamesPayload extends ServerTime {
  items: MiniGame[];
  /** picture of the dock launcher */
  launcherImageUrl: ArtUrl;
  /** free plays shown on the launcher for a logged-in / logged-out player */
  freePlaysIn: number;
  freePlaysOut: number;
}

/** One mark of the result road: Tài, Xỉu, Chẵn, Lẻ. */
export type RoadMark = "T" | "X" | "C" | "L";

export type LivePhase = "betting" | "result";

export interface LiveRoom {
  id: string;
  providerId: string;
  provider: string;
  title: string;
  host?: string;
  posterUrl: ArtUrl;
  /** room-list thumb, when the room has art too small for the player */
  thumbUrl?: ArtUrl;
  streamUrl?: string;
  viewers: number;
  round: number;
  phase: LivePhase;
  phaseEndsAt: string;
  /** last results, oldest first; a room shows either a road or a pot */
  road?: RoadMark[];
  pot?: number;
  href: string;
}

export interface LiveProvider {
  id: string;
  name: string;
}

export interface LivestreamPayload extends ServerTime {
  totalViewers: number;
  providers: LiveProvider[];
  rooms: LiveRoom[];
}

/* ----------------------------------------------------------------------------
 * Jackpot and leaderboard
 * --------------------------------------------------------------------------*/

export interface HomeJackpot {
  gameId: string;
  name: string;
  provider: string;
  amount: number;
  wideArtUrl: ArtUrl;
  href: string;
}

export interface JackpotLastHit {
  amount: number;
  gameName: string;
  at: string;
}

export interface JackpotPanel extends ServerTime {
  total: number;
  activeCount: number;
  lastHit?: JackpotLastHit;
  /** ranked, at most 8 */
  pots: HomeJackpot[];
}

export type LeaderTab = "bigWins" | "highMultiplier" | "recent";

export interface HomeLeaderRow {
  id: string;
  rank?: number;
  /** masked by the source */
  maskedName: string;
  gameId: string;
  gameName: string;
  gameThumbUrl: ArtUrl;
  amount: number;
  multiplier: number;
  /** "recent" tab: when the win happened */
  at?: string;
}

export interface LeaderboardPayload extends ServerTime {
  tab: LeaderTab;
  /** at most 7 */
  rows: HomeLeaderRow[];
}

/* ----------------------------------------------------------------------------
 * Sports
 * --------------------------------------------------------------------------*/

export interface League {
  name: string;
  code: string;
  color: LeagueColorKey;
}

export interface Team {
  name: string;
  shortCode: string;
  crestUrl?: ArtUrl;
  color: TeamColorKey;
  textColor: TeamTextColorKey;
}

export interface Odd {
  id: string;
  value: number;
  /** previous value; drives the up / down mark */
  prev?: number;
}

export type MatchStatus = "live" | "upcoming";

export interface Match {
  id: string;
  league: League;
  home: Team;
  away: Team;
  status: MatchStatus;
  minute?: number;
  /** half or period number */
  period?: number;
  score?: [number, number];
  kickoff?: string;
  marketsCount: number;
  handicap: { line: string; home: Odd; away: Odd };
  overUnder: { line: string; over: Odd; under: Odd };
  href: string;
}

export interface MatchesPayload extends ServerTime {
  items: Match[];
}

/** Cell of a provider tile in the 3 × 2 grid. */
export type SportsTileSpan = "tall" | "single" | "wide";

export interface SportsProviderTile {
  id: string;
  name: string;
  imageUrl: ArtUrl;
  href: string;
  span: SportsTileSpan;
}

/* ----------------------------------------------------------------------------
 * Genres and partners
 * --------------------------------------------------------------------------*/

export interface GenreTile {
  id: string;
  label: string;
  imageUrl: ArtUrl;
  href: string;
}

export interface Partner {
  id: string;
  name: string;
  logoUrl: ArtUrl;
}

/* ----------------------------------------------------------------------------
 * Header: wallet, notifications
 * --------------------------------------------------------------------------*/

export interface WalletProgress {
  current: number;
  target: number;
}

export interface WalletSummary extends ServerTime {
  /** main balance, VND */
  balance: number;
  /** bonus balance, VND; absent when the player has no bonus */
  bonus?: number;
  /** wagering progress on the bonus, VND */
  wagering?: WalletProgress;
  vip: {
    from: string;
    to: string;
    points: WalletProgress;
  };
}

export interface NotificationCount {
  unread: number;
}

/* ----------------------------------------------------------------------------
 * Bet slip (local stub store)
 * --------------------------------------------------------------------------*/

export type BetMarket = "handicap" | "overUnder";
export type BetSide = "home" | "away" | "over" | "under";

export interface BetSlipSelection {
  /** the picked `Odd.id` */
  oddId: string;
  matchId: string;
  market: BetMarket;
  side: BetSide;
  line: string;
  /** odds at the moment of the pick */
  value: number;
}

/* ----------------------------------------------------------------------------
 * Live topics
 * --------------------------------------------------------------------------*/

export interface PlayerCountsEvent extends ServerTime {
  counts: { gameId: string; livePlayers: number }[];
}

export interface RecentWinEvent extends ServerTime {
  row: HomeLeaderRow;
}

export interface JackpotTickEvent extends ServerTime {
  total: number;
  pots: { gameId: string; amount: number }[];
}

export interface MatchOddsEvent extends ServerTime {
  matchId: string;
  minute?: number;
  score?: [number, number];
  /** new values by `Odd.id` */
  odds: { id: string; value: number }[];
}

export interface LiveRoundEvent extends ServerTime {
  roomId: string;
  round: number;
  phase: LivePhase;
  phaseEndsAt: string;
  road?: RoadMark[];
  pot?: number;
  viewers: number;
}

/** Every live topic and the event it delivers. */
export interface HomeTopicMap {
  "game.players": PlayerCountsEvent;
  "wins.recent": RecentWinEvent;
  "jackpot.tick": JackpotTickEvent;
  "match.odds": MatchOddsEvent;
  "live.round": LiveRoundEvent;
}

export type HomeTopic = keyof HomeTopicMap;
