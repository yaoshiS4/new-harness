/* ============================================================================
 * Home mock — fixtures
 * ----------------------------------------------------------------------------
 * Fixed, ordered data for every home section. Nothing here is random and
 * nothing is derived from a generator: structure (how many items, which
 * flags, which category) is written out, and every value comes from
 * `./slots`: mock placeholders the owner will replace. Time stamps are
 * offsets from the mock server clock passed in as `Stamp`.
 * ==========================================================================*/

import { HOME_COPY } from "../copy";
import type {
  BecauseYouPlayPayload,
  FirstDepositOffer,
  GameCategory,
  GameRailPayload,
  GameSummary,
  GenreTile,
  HeroBackgroundKey,
  HeroSlide,
  HomeJackpot,
  HomeLeaderRow,
  JackpotPanel,
  LeaderTab,
  LeaderboardPayload,
  LeagueColorKey,
  LivePhase,
  LiveRoom,
  LivestreamPayload,
  Match,
  MatchesPayload,
  MiniGamesPayload,
  NotificationCount,
  Partner,
  PersonalOffers,
  RoadMark,
  ServerTime,
  SportsProviderTile,
  Team,
  TeamColorKey,
  TickerPayload,
  Top10Payload,
  TournamentCard,
  WalletSummary,
} from "../types";
import {
  ASSET_BACCARAT_COPY,
  ASSET_BANNERS,
  ASSET_GAMES,
  ASSET_PROVIDER_NAMES,
  ASSET_REWARD,
  ASSET_SPORTS,
  type AssetGame,
  LIVE_PROVIDER_IDLE,
  MOCK_BANNER_SLIDES,
  MOCK_BECAUSE_GENRE,
  MOCK_COMPOSED_SLIDES,
  MOCK_FIRST_DEPOSIT,
  MOCK_GAMES,
  MOCK_GENRES,
  MOCK_MASKED_NAMES,
  MOCK_MATCHES,
  MOCK_OFFERS,
  MOCK_ROOM_BAU_CUA,
  MOCK_ROOM_HOSTS,
  MOCK_STUDIOS,
  MOCK_TOURNAMENT,
  type MockTeam,
  type RoomGame,
  PLACEHOLDER_FREE_PLAYS_IN,
  PLACEHOLDER_FREE_PLAYS_OUT,
  PLACEHOLDER_LAST_HIT_AGO_S,
  PLACEHOLDER_LAST_HIT_AMOUNT,
  PLACEHOLDER_LIVE_PLAYERS,
  PLACEHOLDER_MINI_ENDS_IN_S,
  PLACEHOLDER_MULTIPLIERS,
  PLACEHOLDER_POT_AMOUNTS,
  PLACEHOLDER_RECENT_AGE_S,
  PLACEHOLDER_BASE_ROADS,
  PLACEHOLDER_ROOM_POT,
  PLACEHOLDER_ROOM_VIEWERS,
  PLACEHOLDER_ROUND,
  PLACEHOLDER_ROUND_RESULTS,
  PLACEHOLDER_RTP,
  PLACEHOLDER_UNREAD,
  PLACEHOLDER_WALLET,
  PLACEHOLDER_WIN_AMOUNTS,
  SLOT_HREF,
} from "./slots";

/* ----------------------------------------------------------------------------
 * Time
 * --------------------------------------------------------------------------*/

/** The mock server clock for one payload. */
export interface Stamp extends ServerTime {
  /** `serverNow` in epoch milliseconds; deadlines and ages are offsets from it */
  atMs: number;
}

export function isoAt(atMs: number, offsetSeconds = 0): string {
  return new Date(atMs + offsetSeconds * 1000).toISOString();
}

const time = (stamp: Stamp): ServerTime => ({ asOf: stamp.asOf, serverNow: stamp.serverNow });

/* ----------------------------------------------------------------------------
 * Game catalogue
 * --------------------------------------------------------------------------*/

type Flag = 0 | 1;
/** id suffix, category, isNew, isHot, hasJackpot */
type GameSeed = readonly [string, GameCategory, Flag, Flag, Flag];

/**
 * The seeds a supplied image identifies. Each image names one game, so each
 * sits on one seed of its own category; every other seed is a made-up game
 * that borrows one of those images.
 */
const KNOWN_GAMES: Readonly<Record<string, AssetGame>> = {
  "01": ASSET_GAMES.baccarat,
  "04": ASSET_GAMES.taixiu,
  "07": ASSET_GAMES.roulette,
  "09": ASSET_GAMES.keno,
  "13": ASSET_GAMES.sicbo,
};

/** Name, provider and art of a seed: the supplied game's own, else the made-up game's. */
function identify(n: string): AssetGame {
  const known: AssetGame | undefined = KNOWN_GAMES[n];
  if (known) return known;
  const made = MOCK_GAMES[n];
  return { name: made.name, provider: made.provider, wideArt: ASSET_GAMES[made.art].wideArt };
}

function game([n, category, isNew, isHot, hasJackpot]: GameSeed): GameSummary {
  const { name, provider, wideArt } = identify(n);
  return {
    id: `game-${n}`,
    slug: `game-${n}`,
    name,
    provider,
    category,
    // no 4:5 poster was supplied: the 3:2 key art fills the poster, cropped as `posterArt` says
    posterUrl: wideArt.imageSrc,
    posterArt: wideArt.id,
    wideArtUrl: wideArt.imageSrc,
    isNew: isNew === 1,
    isHot: isHot === 1,
    hasJackpot: hasJackpot === 1,
    launchUrl: SLOT_HREF,
  };
}

/** Ranked 1 to 10. The flags cover every badge case, including all three at once. */
const TOP10_SEEDS: readonly GameSeed[] = [
  ["01", "live", 0, 1, 0],
  ["02", "slot", 1, 1, 1],
  ["03", "slot", 0, 0, 1],
  ["04", "live", 0, 0, 0],
  ["05", "card", 0, 1, 1],
  ["06", "fishing", 1, 0, 0],
  ["07", "table", 0, 0, 0],
  ["08", "lottery", 0, 1, 0],
  ["09", "keno", 0, 0, 0],
  ["10", "arcade", 1, 0, 1],
];

const NEW_SEEDS: readonly GameSeed[] = [
  ["11", "slot", 1, 0, 0],
  ["12", "slot", 1, 1, 0],
  ["13", "live", 1, 0, 0],
  ["14", "card", 1, 0, 0],
  ["15", "fishing", 1, 0, 1],
  ["16", "table", 1, 0, 0],
  ["17", "arcade", 1, 1, 0],
  ["18", "lottery", 1, 0, 0],
  ["19", "cockfight", 1, 0, 0],
];

const RTP_SEEDS: readonly GameSeed[] = [
  ["20", "slot", 0, 0, 0],
  ["21", "slot", 0, 1, 0],
  ["22", "table", 0, 0, 0],
  ["23", "card", 0, 0, 0],
  ["24", "slot", 0, 0, 1],
  ["25", "table", 0, 0, 0],
  ["26", "slot", 1, 0, 0],
  ["27", "card", 0, 1, 0],
  ["28", "slot", 0, 0, 0],
];

const TOP10: readonly GameSummary[] = TOP10_SEEDS.map((seed, i) => ({
  ...game(seed),
  livePlayers: PLACEHOLDER_LIVE_PLAYERS[i],
}));
const NEW_RELEASES: readonly GameSummary[] = NEW_SEEDS.map(game);
const HIGHEST_RTP: readonly GameSummary[] = RTP_SEEDS.map((seed, i) => ({
  ...game(seed),
  rtp: PLACEHOLDER_RTP[i],
}));

const CATALOGUE: readonly GameSummary[] = [...TOP10, ...NEW_RELEASES, ...HIGHEST_RTP];

function findGame(id: string): GameSummary | undefined {
  return CATALOGUE.find((g) => g.id === id);
}

function pick(ids: readonly string[]): GameSummary[] {
  return ids.flatMap((id) => {
    const found = findGame(`game-${id}`);
    if (!found) return [];
    // rail captions carry no player count and no RTP chip outside their own row
    return [{ ...found, livePlayers: undefined, rtp: undefined }];
  });
}

/** Newest first; none of them is in the "Nổ hũ" row below. */
const CONTINUE_IDS = ["04", "05", "14", "23", "07", "13", "22", "09", "16"] as const;
/** Slot games only: the row is the "Nổ hũ" genre. */
const BECAUSE_IDS = ["03", "24", "12", "21", "26", "28", "02", "11", "20"] as const;

/** Items a rail returns: enough to fill a row at each density. */
export const RAIL_ITEMS_DEFAULT = 8;
export const RAIL_ITEMS_COMPACT = 9;

export const TOP10_GAME_IDS: readonly string[] = TOP10.map((g) => g.id);

export function buildTop10(stamp: Stamp): Top10Payload {
  return { ...time(stamp), items: TOP10.map((g) => ({ ...g })) };
}

export function buildContinuePlaying(limit: number): GameRailPayload {
  return { items: pick(CONTINUE_IDS).slice(0, limit) };
}

export function buildBecauseYouPlay(limit: number): BecauseYouPlayPayload {
  return { genre: MOCK_BECAUSE_GENRE, items: pick(BECAUSE_IDS).slice(0, limit) };
}

export function buildNewReleases(limit: number): GameRailPayload {
  return { items: NEW_RELEASES.slice(0, limit).map((g) => ({ ...g })) };
}

export function buildHighestRtp(limit: number): GameRailPayload {
  return { items: HIGHEST_RTP.slice(0, limit).map((g) => ({ ...g })) };
}

/* ----------------------------------------------------------------------------
 * Hero and promo cards
 * --------------------------------------------------------------------------*/

const COMPOSED_BACKGROUNDS: readonly HeroBackgroundKey[] = ["hero-1", "hero-2", "hero-3", "hero-4"];

/** Slides of the hero: one banner per supplied banner file, composed slides after them. */
const HERO_SLIDES = 5;

export function buildHeroSlides(): HeroSlide[] {
  const banners = ASSET_BANNERS.slice(0, HERO_SLIDES).map(
    (art, i): HeroSlide => ({
      id: `hero-s${i + 1}`,
      title: MOCK_BANNER_SLIDES[i].title,
      subtitle: MOCK_BANNER_SLIDES[i].subtitle,
      thumbUrl: art.imageSrc,
      type: "image",
      imageUrl: art.imageSrc,
      imageAlt: art.alt,
    }),
  );
  const composed = MOCK_COMPOSED_SLIDES.slice(0, HERO_SLIDES - banners.length).map(
    (slide, i): HeroSlide => {
      const art = slide.art === "reward" ? ASSET_REWARD : ASSET_GAMES[slide.art].wideArt;
      return {
        id: `hero-s${banners.length + i + 1}`,
        title: slide.title,
        subtitle: slide.subtitle,
        thumbUrl: art.imageSrc,
        type: "composed",
        eyebrow: slide.eyebrow,
        heading: slide.heading,
        subheading: slide.subheading,
        body: slide.body,
        cta: { label: slide.cta, href: SLOT_HREF },
        artUrl: art.imageSrc,
        background: COMPOSED_BACKGROUNDS[i % COMPOSED_BACKGROUNDS.length],
      };
    },
  );
  return [...banners, ...composed];
}

export function buildTournament(stamp: Stamp): TournamentCard {
  return {
    ...time(stamp),
    id: "tournament-1",
    title: MOCK_TOURNAMENT.title,
    prize: MOCK_TOURNAMENT.prize,
    endsAt: isoAt(stamp.atMs, MOCK_TOURNAMENT.startsInS),
    href: SLOT_HREF,
    artUrl: ASSET_GAMES.baccarat.wideArt.imageSrc,
    tint: "tint-tournament",
  };
}

export function buildPersonalOffers(stamp: Stamp): PersonalOffers {
  return {
    ...time(stamp),
    summary: MOCK_OFFERS.summary,
    pendingCount: MOCK_OFFERS.pending,
    href: SLOT_HREF,
    artUrl: ASSET_REWARD.imageSrc,
  };
}

export function buildFirstDepositOffer(): FirstDepositOffer {
  return { value: MOCK_FIRST_DEPOSIT, href: SLOT_HREF, artUrl: ASSET_REWARD.imageSrc };
}

/* ----------------------------------------------------------------------------
 * Wins: ticker and leaderboard
 * --------------------------------------------------------------------------*/

/** The game of a win row: its name and thumb are the catalogue's, never the row's own. */
function wonOn(gameId: string): Pick<HomeLeaderRow, "gameId" | "gameName" | "gameThumbUrl"> {
  const found = findGame(gameId);
  return {
    gameId,
    gameName: found?.name ?? "",
    gameThumbUrl: found?.wideArtUrl ?? null,
  };
}

const maskedName = (slot: number): string => MOCK_MASKED_NAMES[slot % MOCK_MASKED_NAMES.length];

export function buildTicker(stamp: Stamp): TickerPayload {
  return {
    ...time(stamp),
    items: PLACEHOLDER_WIN_AMOUNTS.map((amount, i) => ({
      id: `ticker-${i + 1}`,
      maskedName: maskedName(i),
      ...wonOn(TOP10_GAME_IDS[i]),
      amount,
      at: stamp.asOf,
    })),
  };
}

/** Rows kept by the leaderboard list. */
export const LEADERBOARD_ROWS = 7;

export function leaderRow(id: string, slot: number): HomeLeaderRow {
  return {
    id,
    maskedName: maskedName(slot),
    ...wonOn(TOP10_GAME_IDS[slot % TOP10_GAME_IDS.length]),
    amount: PLACEHOLDER_WIN_AMOUNTS[slot % PLACEHOLDER_WIN_AMOUNTS.length],
    multiplier: PLACEHOLDER_MULTIPLIERS[slot % PLACEHOLDER_MULTIPLIERS.length],
  };
}

export function buildLeaderboard(tab: LeaderTab, stamp: Stamp): LeaderboardPayload {
  const rows = Array.from({ length: LEADERBOARD_ROWS }, (_, i): HomeLeaderRow => {
    const row = leaderRow(`${tab}-${i + 1}`, i);
    if (tab === "recent") {
      return { ...row, at: isoAt(stamp.atMs, -PLACEHOLDER_RECENT_AGE_S[i]) };
    }
    return { ...row, rank: i + 1 };
  });
  return { ...time(stamp), tab, rows };
}

/* ----------------------------------------------------------------------------
 * Mini games and livestream
 * --------------------------------------------------------------------------*/

export function buildMiniGames(stamp: Stamp): MiniGamesPayload {
  return {
    ...time(stamp),
    freePlaysIn: PLACEHOLDER_FREE_PLAYS_IN,
    freePlaysOut: PLACEHOLDER_FREE_PLAYS_OUT,
    launcherImageUrl: ASSET_REWARD.imageSrc,
    items: [
      {
        id: "gacha",
        name: HOME_COPY.mini.names.gacha,
        imageUrl: ASSET_REWARD.imageSrc,
        endsAt: isoAt(stamp.atMs, PLACEHOLDER_MINI_ENDS_IN_S.gacha),
        freePlays: PLACEHOLDER_FREE_PLAYS_IN,
        href: SLOT_HREF,
        tint: "tint-gacha",
      },
      {
        id: "scratch",
        name: HOME_COPY.mini.names.scratch,
        imageUrl: ASSET_BACCARAT_COPY.imageSrc,
        endsAt: isoAt(stamp.atMs, PLACEHOLDER_MINI_ENDS_IN_S.scratch),
        href: SLOT_HREF,
        tint: "tint-scratch",
      },
      {
        id: "wheel",
        name: HOME_COPY.mini.names.wheel,
        imageUrl: ASSET_GAMES.roulette.wideArt.imageSrc,
        endsAt: isoAt(stamp.atMs, PLACEHOLDER_MINI_ENDS_IN_S.wheel),
        href: SLOT_HREF,
        tint: "tint-wheel",
      },
    ],
  };
}

/** Round cycle of the mock stream: betting, then result. */
export const ROUND_BETTING_S = 20;
export const ROUND_RESULT_S = 10;

/**
 * Room ids in list order. Provider 1 has three rooms, provider 2 has one and
 * provider 3 has none, so the "no room for this provider" state is reachable.
 */
export const ROOM_IDS = ["room-1", "room-2", "room-3", "room-4"] as const;

/**
 * The game of each room, in the order of `ROOM_IDS`: the first three are one
 * provider's and the fourth is another's, and a room with a Tài/Xỉu or a
 * Chẵn/Lẻ road holds a game that has those results. The third is the Bầu cua
 * room: a pot and no road. The art of the fourth is small: the player scales
 * it up.
 */
const ROOM_GAMES: readonly RoomGame[] = [
  ASSET_GAMES.sicbo,
  ASSET_GAMES.roulette,
  MOCK_ROOM_BAU_CUA,
  ASSET_GAMES.taixiu,
];

const ROUND_CYCLE_MS = (ROUND_BETTING_S + ROUND_RESULT_S) * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Marks a road shows. */
const ROAD_LENGTH = 10;

export interface RoundState {
  /** round number; counts up through the day of the mock server clock (UTC) */
  round: number;
  phase: LivePhase;
  phaseEndsAtMs: number;
  /** rounds that have a result so far; never goes back */
  completed: number;
}

/**
 * Where the mock stream is at `atMs` on the mock server clock. The cycle is
 * tied to the clock, not to the moment somebody starts listening, so the
 * first payload and every later frame agree on the round, on its road and on
 * when its phase ends.
 */
export function roundAt(atMs: number): RoundState {
  const cycle = Math.floor(atMs / ROUND_CYCLE_MS);
  const startMs = cycle * ROUND_CYCLE_MS;
  const bettingEndsAtMs = startMs + ROUND_BETTING_S * 1000;
  const betting = atMs < bettingEndsAtMs;
  return {
    round: PLACEHOLDER_ROUND + Math.floor((atMs % DAY_MS) / ROUND_CYCLE_MS),
    phase: betting ? "betting" : "result",
    phaseEndsAtMs: betting ? bettingEndsAtMs : startMs + ROUND_CYCLE_MS,
    completed: betting ? cycle : cycle + 1,
  };
}

type RoadRoomId = keyof typeof PLACEHOLDER_BASE_ROADS;

/**
 * The last results of a room after `completed` rounds, oldest first. The
 * placeholder results repeat in order, so one more round drops the oldest
 * mark and adds one; a room without a road gives `undefined`.
 */
export function roadAt(roomId: string, completed: number): RoadMark[] | undefined {
  if (!(roomId in PLACEHOLDER_BASE_ROADS)) return undefined;
  const id = roomId as RoadRoomId;
  const pattern: readonly RoadMark[] = [
    ...PLACEHOLDER_BASE_ROADS[id],
    ...PLACEHOLDER_ROUND_RESULTS[id],
  ];
  const first = Math.max(0, completed - ROAD_LENGTH);
  return Array.from({ length: ROAD_LENGTH }, (_, i) => pattern[(first + i) % pattern.length]);
}

/**
 * The round a page shows when nothing is replayed: the first round, open for
 * betting for a full betting phase from the mock server clock, on the base
 * road. The same on every load, whatever the time.
 */
export function fixedRound(atMs: number): RoundState {
  return {
    round: PLACEHOLDER_ROUND,
    phase: "betting",
    phaseEndsAtMs: atMs + ROUND_BETTING_S * 1000,
    completed: 0,
  };
}

/**
 * `replaying` follows the clock-driven cycle the `live.round` topic continues
 * from; without it the payload is the fixed round.
 */
export function buildLivestream(stamp: Stamp, replaying: boolean): LivestreamPayload {
  const state = replaying ? roundAt(stamp.atMs) : fixedRound(stamp.atMs);
  const room = (index: number, providerId: string): LiveRoom => {
    const road = roadAt(ROOM_IDS[index], state.completed);
    const game = ROOM_GAMES[index];
    return {
      id: ROOM_IDS[index],
      providerId,
      provider: game.provider,
      title: game.name,
      host: MOCK_ROOM_HOSTS[index],
      posterUrl: game.wideArt.imageSrc,
      thumbUrl: game.wideArt.imageSrc,
      viewers: PLACEHOLDER_ROOM_VIEWERS[index],
      round: state.round,
      phase: state.phase,
      phaseEndsAt: isoAt(state.phaseEndsAtMs),
      road,
      pot: road ? undefined : PLACEHOLDER_ROOM_POT,
      href: SLOT_HREF,
    };
  };
  const rooms: LiveRoom[] = [
    room(0, "live-provider-1"),
    room(1, "live-provider-1"),
    room(2, "live-provider-1"),
    room(3, "live-provider-2"),
  ];
  return {
    ...time(stamp),
    totalViewers: rooms.reduce((sum, r) => sum + r.viewers, 0),
    providers: [
      { id: "live-provider-1", name: ROOM_GAMES[0].provider },
      { id: "live-provider-2", name: ROOM_GAMES[3].provider },
      { id: "live-provider-3", name: LIVE_PROVIDER_IDLE },
    ],
    rooms,
  };
}

/* ----------------------------------------------------------------------------
 * Jackpot
 * --------------------------------------------------------------------------*/

/** Ranked 1 to 8. The five games a supplied image identifies take ranks 4 to 8. */
const POT_GAME_IDS = ["02", "03", "05", "01", "07", "13", "04", "09"] as const;

export function buildPots(): HomeJackpot[] {
  return POT_GAME_IDS.map((n, i) => {
    const found = findGame(`game-${n}`);
    return {
      gameId: `game-${n}`,
      name: found?.name ?? "",
      provider: found?.provider ?? "",
      amount: PLACEHOLDER_POT_AMOUNTS[i],
      wideArtUrl: found?.wideArtUrl ?? null,
      href: SLOT_HREF,
    };
  });
}

export function buildJackpotPanel(stamp: Stamp): JackpotPanel {
  const pots = buildPots();
  return {
    ...time(stamp),
    total: pots.reduce((sum, p) => sum + p.amount, 0),
    activeCount: pots.length,
    lastHit: {
      amount: PLACEHOLDER_LAST_HIT_AMOUNT,
      // the last pot to hit is the one ranked second, more than a day ago
      gameName: pots[1]?.name ?? "",
      at: isoAt(stamp.atMs, -PLACEHOLDER_LAST_HIT_AGO_S),
    },
    pots,
  };
}

/* ----------------------------------------------------------------------------
 * Sports
 * --------------------------------------------------------------------------*/

const LEAGUE_COLORS: readonly LeagueColorKey[] = [
  "league-1",
  "league-2",
  "league-3",
  "league-4",
  "league-5",
];

const CREST_PAIRS: readonly (readonly [TeamColorKey, TeamColorKey])[] = [
  ["crest-1", "crest-2"],
  ["crest-3", "crest-4"],
  ["crest-5", "crest-6"],
  ["crest-2", "crest-5"],
  ["crest-4", "crest-1"],
];

/** The two matches in play; the other three are upcoming. */
export const LIVE_MATCH_IDS = ["match-1", "match-2"] as const;

export function oddId(matchId: string, side: "home" | "away" | "over" | "under"): string {
  return `${matchId}-${side}`;
}

function team({ name, shortCode }: MockTeam, color: TeamColorKey): Team {
  return {
    name,
    shortCode,
    color,
    textColor: color === "crest-2" || color === "crest-5" ? "on-light" : "on-dark",
  };
}

export function buildMatches(stamp: Stamp): MatchesPayload {
  const items = LEAGUE_COLORS.map((color, i): Match => {
    const id = `match-${i + 1}`;
    const mock = MOCK_MATCHES[i];
    const base: Match = {
      id,
      league: { ...mock.league, color },
      home: team(mock.home, CREST_PAIRS[i][0]),
      away: team(mock.away, CREST_PAIRS[i][1]),
      status: mock.live ? "live" : "upcoming",
      marketsCount: mock.markets,
      handicap: {
        line: mock.handicap.line,
        home: { id: oddId(id, "home"), value: mock.handicap.home },
        away: { id: oddId(id, "away"), value: mock.handicap.away },
      },
      overUnder: {
        line: mock.overUnder.line,
        over: { id: oddId(id, "over"), value: mock.overUnder.over },
        under: { id: oddId(id, "under"), value: mock.overUnder.under },
      },
      href: SLOT_HREF,
    };
    if (mock.live) {
      return {
        ...base,
        minute: mock.live.minute,
        period: mock.live.period,
        score: [...mock.live.score],
      };
    }
    return {
      ...base,
      kickoff: mock.kickoffInS === undefined ? undefined : isoAt(stamp.atMs, mock.kickoffInS),
    };
  });
  return { ...time(stamp), items };
}

export function buildSportsProviders(): SportsProviderTile[] {
  const names = HOME_COPY.sports.providers;
  return [
    { id: "saba", name: names.saba, imageUrl: ASSET_SPORTS.saba.imageSrc, href: SLOT_HREF, span: "tall" },
    { id: "ksports", name: names.ksports, imageUrl: ASSET_SPORTS.ksports.imageSrc, href: SLOT_HREF, span: "single" },
    // no supplied file names BTi: the tile prints its name
    { id: "bti", name: names.bti, imageUrl: null, href: SLOT_HREF, span: "single" },
    { id: "esports", name: names.esports, imageUrl: ASSET_SPORTS.esports.imageSrc, href: SLOT_HREF, span: "wide" },
  ];
}

/* ----------------------------------------------------------------------------
 * Genres, partners
 * --------------------------------------------------------------------------*/

export function buildGenres(): GenreTile[] {
  return MOCK_GENRES.map(({ label, art }, i) => ({
    id: `genre-${i + 1}`,
    label,
    imageUrl: art.imageSrc,
    href: SLOT_HREF,
  }));
}

const PARTNER_IDS = [
  "partner-1",
  "partner-2",
  "partner-3",
  "partner-4",
  "partner-5",
  "partner-6",
  "partner-7",
  "partner-8",
] as const;

/** No logo file was supplied: every partner is shown by name, never by a drawn mark. */
export function buildPartners(): Partner[] {
  const sports = HOME_COPY.sports.providers;
  const named = [...ASSET_PROVIDER_NAMES, sports.saba, sports.ksports, sports.bti, ...MOCK_STUDIOS];
  return PARTNER_IDS.flatMap((id, i) => (named[i] ? [{ id, name: named[i], logoUrl: null }] : []));
}

/* ----------------------------------------------------------------------------
 * Header
 * --------------------------------------------------------------------------*/

/** `balance` is handed in: the home mock reads it from the app's shared wallet mock. */
export function buildWalletSummary(stamp: Stamp, balance: number): WalletSummary {
  return {
    ...time(stamp),
    balance,
    bonus: PLACEHOLDER_WALLET.bonus,
    wagering: {
      current: PLACEHOLDER_WALLET.wageringCurrent,
      target: PLACEHOLDER_WALLET.wageringTarget,
    },
    vip: {
      from: PLACEHOLDER_WALLET.vipFrom,
      to: PLACEHOLDER_WALLET.vipTo,
      points: {
        current: PLACEHOLDER_WALLET.vipPointsCurrent,
        target: PLACEHOLDER_WALLET.vipPointsTarget,
      },
    },
  };
}

export function buildNotificationCount(): NotificationCount {
  return { unread: PLACEHOLDER_UNREAD };
}
