/* ============================================================================
 * Home mock — values
 * ----------------------------------------------------------------------------
 * Every value below is a mock placeholder the owner will replace: names,
 * amounts, counts, odds, scores, times and promo terms are made up so the
 * home page reads like a running site. None of it is real and none of it may
 * ship. People are invented and masked; teams, leagues and the studios of the
 * made-up games are invented too.
 *
 * One group is not invented: "Supplied art" lists the files the owner placed
 * under `public/assets/` and the game and provider names those files carry.
 * One file stands in for several games: beside a made-up game it is decoration.
 * ==========================================================================*/

import type { GameArtKey, RoadMark } from "../types";

/** Target of a link whose route does not exist yet. TODO(route) */
export const SLOT_HREF = "#";

/** Masked player names, the way the source masks them: a head, a gap, a tail. */
export const MOCK_MASKED_NAMES: readonly string[] = [
  "min***92",
  "tu***n",
  "ho***88",
  "la***y",
  "qu***07",
  "ng***a",
  "ph***16",
  "th***o",
];

/* ---- Top 10 -------------------------------------------------------------- */

/** Live player counts, rank 1 to 10 */
export const PLACEHOLDER_LIVE_PLAYERS: readonly number[] = [
  3284, 2917, 2451, 2106, 1873, 1542, 1318, 1127, 964, 801,
];

/** Replay: players added to every count, step by step */
export const PLACEHOLDER_PLAYER_WAVE: readonly number[] = [12, 27, 9, 0];

/* ---- RTP ----------------------------------------------------------------- */

/** RTP values, highest first */
export const PLACEHOLDER_RTP: readonly number[] = [98.6, 98.2, 97.9, 97.5, 97.3, 97.1, 96.8, 96.6, 96.5];

/* ---- Wins (ticker, leaderboard) ------------------------------------------ */

/** Win amounts in VND, largest first */
export const PLACEHOLDER_WIN_AMOUNTS: readonly number[] = [
  186_500_000, 92_400_000, 61_750_000, 38_200_000, 24_600_000, 12_850_000, 8_300_000, 5_150_000,
];

/** Win multipliers, largest first */
export const PLACEHOLDER_MULTIPLIERS: readonly number[] = [2450, 1820, 1260, 880, 615, 420, 268, 152];

/** Ages of the "recent" rows at load, in seconds */
export const PLACEHOLDER_RECENT_AGE_S: readonly number[] = [3, 11, 24, 38, 47, 55, 59];

/* ---- Hero ---------------------------------------------------------------- */

/** Tab title, tab sub-line and text alternative of each banner slide, in banner order. */
export const MOCK_BANNER_SLIDES: readonly { title: string; subtitle: string; alt: string }[] = [
  {
    title: "Chào mừng",
    subtitle: "Thành viên mới",
    alt: "Ưu đãi chào mừng dành cho thành viên mới",
  },
  {
    title: "Cúp Ngôi Sao",
    subtitle: "Kèo trực tiếp",
    alt: "Chung kết Cúp Ngôi Sao, kèo trực tiếp cả trận",
  },
  {
    title: "Truy cập",
    subtitle: "Kết nối ổn định",
    alt: "Truy cập nhanh, kết nối ổn định mọi lúc",
  },
];

/** The composed slides that follow the banners. `art` names a file of "Supplied art". */
export const MOCK_COMPOSED_SLIDES: readonly {
  title: string;
  subtitle: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  body: string;
  cta: string;
  art: "reward" | "baccarat";
}[] = [
  {
    title: "Cửa hàng",
    subtitle: "Dùng điểm đổi quà",
    eyebrow: "CỬA HÀNG",
    heading: "Tích điểm đổi quà",
    subheading: "Mỗi lượt cược đều cộng điểm",
    body: "Đổi điểm lấy thưởng trong cửa hàng, quà mới cập nhật mỗi ngày.",
    cta: "Xem cửa hàng",
    art: "reward",
  },
  {
    title: "Casino live",
    subtitle: "Mở cả ngày",
    eyebrow: "CASINO TRỰC TIẾP",
    heading: "Baccarat cả ngày",
    subheading: "Vào bàn chỉ một chạm",
    body: "Chọn bàn, xem phiên và đặt cược cùng người chơi khác.",
    cta: "Vào bàn",
    art: "baccarat",
  },
];

/* ---- Promo cards --------------------------------------------------------- */

export const MOCK_TOURNAMENT = {
  title: "Giải đấu Baccarat tuần",
  prize: "Tổng thưởng 500 triệu",
  /** time until the tournament starts */
  startsInS: 2 * 24 * 60 * 60 + 6 * 60 * 60 + 30 * 60,
} as const;

/** The player's own offers: one summary line for the three that wait. */
export const MOCK_OFFERS = {
  summary: "Hoàn trả và lượt quay",
  pending: 3,
} as const;

/** The first-deposit line; the tag on "Đăng ký" (`copy.ts`) states the same offer. */
export const MOCK_FIRST_DEPOSIT = "100% đến 2 triệu";

/** The genre of the "Vì bạn hay chơi" row. */
export const MOCK_BECAUSE_GENRE = "Nổ hũ";

/* ---- Mini games ---------------------------------------------------------- */

/** Time left on each mini game */
export const PLACEHOLDER_MINI_ENDS_IN_S = {
  gacha: 18 * 60 * 60 + 20 * 60,
  scratch: 5 * 60 * 60 + 45 * 60,
  wheel: 42 * 60,
} as const;

/** Free plays, logged in and logged out */
export const PLACEHOLDER_FREE_PLAYS_IN = 2;
export const PLACEHOLDER_FREE_PLAYS_OUT = 1;

/* ---- Livestream ---------------------------------------------------------- */

/** Viewers per room */
export const PLACEHOLDER_ROOM_VIEWERS: readonly number[] = [1284, 763, 512, 347];

/** Masked host of each room */
export const MOCK_ROOM_HOSTS: readonly string[] = ["Mi***", "Th***", "Ha***", "Li***"];

/** Round number of every room at load */
export const PLACEHOLDER_ROUND = 2318;

/** Pot of a room that shows a pot instead of a road: the Bầu cua room, the
 * third one. It has no entry in the roads below. */
export const PLACEHOLDER_ROOM_POT = 128_400_000;

/** Results of each room that shows a road, oldest first */
export const PLACEHOLDER_BASE_ROADS = {
  "room-1": ["T", "X", "X", "T", "T", "T", "X", "T", "X", "X"],
  "room-2": ["C", "L", "L", "C", "L", "L", "C", "C", "L", "C"],
  "room-4": ["X", "T", "T", "X", "X", "T", "X", "T", "T", "X"],
} as const satisfies Record<string, readonly RoadMark[]>;

/** Replay: the results that follow the ones above, in order */
export const PLACEHOLDER_ROUND_RESULTS: Record<
  keyof typeof PLACEHOLDER_BASE_ROADS,
  readonly RoadMark[]
> = {
  "room-1": ["X", "T", "T"],
  "room-2": ["C", "L", "C"],
  "room-4": ["T", "X", "X"],
};

/* ---- Jackpot ------------------------------------------------------------- */

/** Pot amounts in VND, rank 1 to 8 */
export const PLACEHOLDER_POT_AMOUNTS: readonly number[] = [
  2_486_300_000, 1_275_900_000, 864_500_000, 412_700_000, 268_300_000, 157_600_000, 93_400_000,
  58_200_000,
];

/** Replay: VND added to each pot, rank 1 to 8, step by step; every step is
 * 3k to 24k ₫. The second pot averages 13.6k ₫ a step. */
export const PLACEHOLDER_POT_STEPS: readonly (readonly number[])[] = [
  [21_000, 12_000, 9_000, 6_000, 5_000, 4_000, 3_000, 3_000],
  [17_000, 15_000, 12_000, 8_000, 6_000, 5_000, 4_000, 3_000],
  [24_000, 11_000, 8_000, 5_000, 4_000, 3_000, 3_000, 4_000],
  [15_000, 16_000, 14_000, 9_000, 7_000, 4_000, 5_000, 3_000],
  [19_000, 14_000, 10_000, 7_000, 5_000, 6_000, 3_000, 3_000],
  [23_000, 13_000, 7_000, 6_000, 6_000, 3_000, 4_000, 4_000],
  [14_000, 17_000, 13_000, 8_000, 4_000, 5_000, 3_000, 3_000],
  [20_000, 11_000, 11_000, 5_000, 5_000, 4_000, 4_000, 3_000],
];

/** Last hit: amount, and how long ago it happened. The pot that hit is the
 * second one; growing at 3k to 24k ₫ a second it climbs between about 0.28
 * and 2.25 billion in 26 hours, so its 1,275,900,000 above fits (about 13.6k
 * a second, its replay rate). More than a day ago, the hit is none of today's
 * wins. */
export const PLACEHOLDER_LAST_HIT_AMOUNT = 318_600_000;
export const PLACEHOLDER_LAST_HIT_AGO_S = 26 * 60 * 60;

/* ---- Sports -------------------------------------------------------------- */

export interface MockTeam {
  name: string;
  shortCode: string;
}

export interface MockMatch {
  league: { name: string; code: string };
  home: MockTeam;
  away: MockTeam;
  /** count of further markets */
  markets: number;
  handicap: { line: string; home: number; away: number };
  overUnder: { line: string; over: number; under: number };
  /** a match in play: minute, period and score, home then away */
  live?: { minute: number; period: number; score: readonly [number, number] };
  /** an upcoming match: time until kick-off */
  kickoffInS?: number;
}

const HOUR_S = 60 * 60;

/** The first two are in play; teams and leagues are invented. */
export const MOCK_MATCHES: readonly MockMatch[] = [
  {
    league: { name: "Cúp Ngôi Sao", code: "NS" },
    home: { name: "Rồng Lửa", shortCode: "RLU" },
    away: { name: "Hải Âu Trắng", shortCode: "HAT" },
    markets: 142,
    handicap: { line: "0,5", home: 0.92, away: 0.96 },
    overUnder: { line: "2,5", over: 0.88, under: 1.0 },
    live: { minute: 67, period: 2, score: [2, 1] },
  },
  {
    league: { name: "Giải Miền Đông", code: "MĐ" },
    home: { name: "Thép Xanh", shortCode: "TXA" },
    away: { name: "Sóng Thần", shortCode: "STH" },
    markets: 128,
    handicap: { line: "0,25", home: 0.85, away: 1.03 },
    overUnder: { line: "2,25", over: 0.97, under: 0.91 },
    live: { minute: 23, period: 1, score: [0, 0] },
  },
  {
    league: { name: "Siêu Cúp Biển Xanh", code: "BX" },
    home: { name: "Đại Bàng Núi", shortCode: "DBN" },
    away: { name: "Hổ Vàng", shortCode: "HVA" },
    markets: 96,
    handicap: { line: "1", home: 1.01, away: 0.87 },
    overUnder: { line: "3", over: 0.93, under: 0.95 },
    kickoffInS: 3 * HOUR_S,
  },
  {
    league: { name: "Cúp Mùa Hè", code: "MH" },
    home: { name: "Bình Minh", shortCode: "BMI" },
    away: { name: "Phượng Hoàng", shortCode: "PHO" },
    markets: 87,
    handicap: { line: "0", home: 0.94, away: 0.94 },
    overUnder: { line: "2,75", over: 0.9, under: 0.98 },
    kickoffInS: 26 * HOUR_S,
  },
  {
    league: { name: "Giải Liên Thành", code: "LT" },
    home: { name: "Cá Heo Trắng", shortCode: "CHT" },
    away: { name: "Sao Biển", shortCode: "SBI" },
    markets: 64,
    handicap: { line: "0,75", home: 0.89, away: 0.99 },
    overUnder: { line: "2,5", over: 1.02, under: 0.86 },
    kickoffInS: 50 * HOUR_S,
  },
];

/** Replay: handicap odds of the first match, home then away, step by step.
 * The last step is the pair the match loads with, so a pass ends where it began. */
export const PLACEHOLDER_ODDS_STEPS: readonly (readonly [number, number])[] = [
  [0.94, 0.94],
  [0.97, 0.91],
  [0.94, 0.94],
  [0.92, 0.96],
];

/* ---- Wallet, notifications ----------------------------------------------- */

/** Wallet figures in VND, VIP tiers and VIP points. The balance is not here:
 * it is the one the shared wallet mock gives every route. */
export const PLACEHOLDER_WALLET = {
  bonus: 250_000,
  wageringCurrent: 1_840_000,
  wageringTarget: 5_000_000,
  vipFrom: "Vàng",
  vipTo: "Bạch Kim",
  vipPointsCurrent: 7760,
  vipPointsTarget: 9000,
} as const;

/** Unread notification count */
export const PLACEHOLDER_UNREAD = 3;

/* ---- Freshness ----------------------------------------------------------- */

/** Freshness window declared for every payload */
export const PLACEHOLDER_FRESHNESS_MS = 24 * 60 * 60 * 1000;

/* ---- Supplied art -------------------------------------------------------- */

/** One file under `public/assets/`, in the slot shape of its README. */
export interface AssetSlot {
  id: string;
  imageSrc: string;
  /** Vietnamese text alternative; absent on art that is only ever decoration */
  alt?: string;
  width: number;
  height: number;
}

function asset(id: string, imageSrc: string, width: number, height: number, alt?: string): AssetSlot {
  return { id, imageSrc, width, height, alt };
}

/* Hero banners, 1556 × 620; each carries the text alternative of its slide. */
export const ASSET_BANNERS: readonly AssetSlot[] = [
  asset("banner-1", "/assets/banners/hero-banner-1.jpg", 1556, 620, MOCK_BANNER_SLIDES[0].alt),
  asset("banner-ucl", "/assets/banners/pc-hero-banner-UCLfinal.jpg", 1556, 620, MOCK_BANNER_SLIDES[1].alt),
  asset("banner-vpn", "/assets/banners/pc-banner-vpn.jpg", 1556, 620, MOCK_BANNER_SLIDES[2].alt),
];

/** A game's name, provider and supplied art. A supplied game takes the name and
 * provider its file name gives; a made-up game has its own and borrows the art. */
export interface AssetGame {
  name: string;
  provider: string;
  /** 3:2 key art with the title drawn in; no 4:5 poster was supplied */
  wideArt: AssetSlot & { id: GameArtKey };
}

const PROVIDER_MICROGAMING = "Microgaming";
const PROVIDER_SUNWIN = "Sunwin";
const PROVIDER_VIETLOTT = "Vietlott";

function gameArt(id: GameArtKey, file: string, width: number, height: number) {
  return { ...asset(id, `/assets/casino/${file}`, width, height), id };
}

export const ASSET_GAMES = {
  baccarat: {
    name: "Baccarat",
    provider: PROVIDER_MICROGAMING,
    wideArt: gameArt("baccarat", "mg_baccarat_landscape.png", 702, 480),
  },
  roulette: {
    name: "Roulette",
    provider: PROVIDER_MICROGAMING,
    wideArt: gameArt("roulette", "mg_roulette_landscape.png", 702, 480),
  },
  sicbo: {
    name: "Sicbo",
    provider: PROVIDER_MICROGAMING,
    wideArt: gameArt("sicbo", "mg_sicbo_landscape.png", 702, 480),
  },
  taixiu: {
    name: "Tài Xỉu Trực Tiếp",
    provider: PROVIDER_SUNWIN,
    wideArt: gameArt("taixiu", "sunwin_taixiu-live-landscape.png", 234, 160),
  },
  keno: {
    name: "Keno",
    provider: PROVIDER_VIETLOTT,
    wideArt: gameArt("keno", "keno_vietlott.png", 234, 160),
  },
} as const satisfies Record<GameArtKey, AssetGame>;

/* The second copies the owner supplied, 3:2. The space in each name is encoded once, here. */
export const ASSET_BACCARAT_COPY = asset(
  "baccarat-copy",
  "/assets/casino/mg_baccarat_landscape%20(1).png",
  702,
  480,
);
export const ASSET_TAIXIU_COPY = asset(
  "taixiu-copy",
  "/assets/casino/sunwin_taixiu-live-landscape%20(1).png",
  234,
  160,
);

/* Sports art, 3:2 with lettering drawn in; a provider tile crops it. No file
 * names BTi, so its tile has no entry here and prints its name. */
export const ASSET_SPORTS = {
  saba: asset("saba", "/assets/sports/saba-sports.png", 702, 480),
  ksports: asset("ksports", "/assets/sports/k-sports.png", 468, 320),
  esports: asset("esports", "/assets/sports/e-vitualsports.png", 702, 480),
} as const;

/* A photo used only as decoration of a sports slot: it carries no name, no
 * caption and no team. */
export const ASSET_PITCH = asset("pitch", "/assets/players/konate.jpeg", 739, 415);

/* Reward art, 524 × 416. */
export const ASSET_REWARD = asset("reward", "/assets/store/reward-coins.jpg", 524, 416);

/* Game providers the supplied files name, in the order the partner strip lists them. */
export const ASSET_PROVIDER_NAMES: readonly string[] = [
  PROVIDER_MICROGAMING,
  PROVIDER_SUNWIN,
  PROVIDER_VIETLOTT,
];

/** The live provider with no room on air; a supplied file names it. */
export const LIVE_PROVIDER_IDLE = PROVIDER_VIETLOTT;

/* ---- Genres -------------------------------------------------------------- */

/** The genre tiles: a label and the supplied art that stands behind it. */
export const MOCK_GENRES: readonly { label: string; art: AssetSlot }[] = [
  { label: "Casino trực tiếp", art: ASSET_GAMES.baccarat.wideArt },
  { label: "Nổ hũ", art: ASSET_REWARD },
  { label: "Game bài", art: ASSET_BACCARAT_COPY },
  { label: "Bắn cá", art: ASSET_TAIXIU_COPY },
  { label: "Xổ số", art: ASSET_GAMES.keno.wideArt },
  { label: "Thể thao", art: ASSET_PITCH },
];

/* ---- Made-up games ------------------------------------------------------- */

/** Invented studios of the made-up games; they close the partner strip too. */
export const MOCK_STUDIOS = [
  "Rồng Việt Games",
  "Sao Vàng Studio",
  "Biển Xanh Gaming",
  "Hoa Sen Play",
] as const;

const [STUDIO_RONG, STUDIO_SAO, STUDIO_BIEN, STUDIO_SEN] = MOCK_STUDIOS;

/** A made-up game: its name, its studio and the supplied art that stands in for its own. */
export interface MockGame {
  name: string;
  provider: string;
  art: GameArtKey;
}

const mock = (name: string, provider: string, art: GameArtKey): MockGame => ({ name, provider, art });

/** By id suffix; the ids a supplied image identifies are not here. */
export const MOCK_GAMES: Readonly<Record<string, MockGame>> = {
  "02": mock("Kho Báu Rồng", STUDIO_RONG, "sicbo"),
  "03": mock("Thần Tài Gõ Cửa", STUDIO_SAO, "roulette"),
  "05": mock("Tiến Lên", STUDIO_SEN, "baccarat"),
  "06": mock("Bắn Cá Rồng", STUDIO_BIEN, "roulette"),
  "08": mock("Xổ Số 1 Phút", STUDIO_SAO, "keno"),
  "10": mock("Bầu Cua Tôm Cá", STUDIO_SEN, "sicbo"),
  "11": mock("Ngọc Rồng", STUDIO_RONG, "roulette"),
  "12": mock("Vườn Đào Tiên", STUDIO_SAO, "sicbo"),
  "14": mock("Phỏm Tá Lả", STUDIO_SEN, "baccarat"),
  "15": mock("Săn Cá Đại Dương", STUDIO_BIEN, "sicbo"),
  "16": mock("Roulette Tốc Độ", STUDIO_SAO, "roulette"),
  "17": mock("Xóc Đĩa Nhanh", STUDIO_SEN, "taixiu"),
  "18": mock("Lô Tô Ba Miền", STUDIO_SAO, "keno"),
  "19": mock("Đá Gà Trực Tiếp", STUDIO_BIEN, "sicbo"),
  "20": mock("Kim Long", STUDIO_RONG, "sicbo"),
  "21": mock("Đêm Hội Hoa Đăng", STUDIO_SAO, "roulette"),
  "22": mock("Roulette Kim Cương", STUDIO_SEN, "roulette"),
  "23": mock("Mậu Binh", STUDIO_SEN, "baccarat"),
  "24": mock("Hũ Vàng Tây Du", STUDIO_RONG, "roulette"),
  "25": mock("Xì Dách Cổ Điển", STUDIO_SAO, "baccarat"),
  "26": mock("Lân Sư Rồng", STUDIO_RONG, "sicbo"),
  "27": mock("Xì Tố 5 Lá", STUDIO_SEN, "baccarat"),
  "28": mock("Sen Vàng May Mắn", STUDIO_BIEN, "roulette"),
};

/** The game on air in a livestream room. A supplied game keeps the name and
 * the provider its file gives; a made-up one has its own, and the art behind
 * it is decoration. */
export interface RoomGame {
  name: string;
  provider: string;
  wideArt: AssetSlot;
}

/** The Bầu cua room of the livestream: a made-up game on air under the first
 * live provider. Its name is its own, so no catalogue game shares it under
 * another provider. */
export const MOCK_ROOM_BAU_CUA: RoomGame = {
  name: "Bầu Cua Trực Tiếp",
  provider: PROVIDER_MICROGAMING,
  wideArt: ASSET_GAMES.baccarat.wideArt,
};
