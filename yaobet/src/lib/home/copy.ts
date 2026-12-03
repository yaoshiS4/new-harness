/* ============================================================================
 * Home — Vietnamese copy
 * ----------------------------------------------------------------------------
 * Every visible string of the home page. Components never hard-code text.
 * Two strings are mock placeholders the owner will replace: the promo tag
 * on "Đăng ký" and the footer tagline.
 * Strings with a runtime value are functions; the caller passes values
 * already formatted (`format.ts`).
 * ==========================================================================*/

import { vi } from "../i18n";
import type { GameCategory, LeaderTab, MiniGameId, RoadMark } from "./types";

const CTA_LIVE = "Vào bàn";
const CTA_DEFAULT = "Chơi ngay";
const CTA_CONTINUE = "Chơi tiếp";

export const HOME_COPY = {
  brand: vi.brand,

  page: {
    h1: "Trang chủ",
  },

  header: {
    search: "Tìm trò chơi, nhà cung cấp, trận đấu",
    depositMobile: "Nạp",
    betslip: (n: number) => `Phiếu cược ${n}`,
    login: "Đăng nhập",
    register: "Đăng ký",
    /** small promo tag on the register button; the first-deposit tile states the same offer */
    registerTag: "+100%",
  },

  nav: {
    items: {
      livestream: "Livestream",
      liveCasino: "Casino trực tiếp",
      sports: "Thể thao",
      slots: "Nổ hũ",
      cards: "Game bài",
      fishing: "Bắn cá",
      lottery: "Xổ số",
      miniGames: "Mini game",
    },
    links: {
      promotions: "Khuyến mãi",
      vipClub: "Câu lạc bộ VIP",
      pointsStore: "Cửa hàng",
    },
  },

  wallet: {
    /** shown in place of the balance when the fetch failed */
    unavailable: "—",
  },

  promo: {
    tournament: {
      startsLabel: "Bắt đầu sau",
      /** the countdown to the start has reached zero */
      started: "Đã bắt đầu",
    },
    offers: {
      title: "Ưu đãi của bạn",
      pending: (n: number) => `${n} ưu đãi đang chờ nhận`,
    },
    firstDeposit: {
      title: "Thưởng nạp lần đầu",
      cta: "Đăng ký ngay",
    },
  },

  ticker: {
    label: "Vừa thắng",
    verb: "thắng",
    item: (maskedName: string, amount: string, game: string) =>
      `${maskedName} thắng ${amount} · ${game}`,
  },

  rail: {
    top10: "Top 10 hôm nay",
    continuePlaying: "Chơi tiếp",
    becauseYouPlay: (genre: string) => `Vì bạn hay chơi ${genre}`,
    newReleases: "Mới ra mắt",
    highestRtp: "RTP cao nhất",
  },

  card: {
    cta: {
      live: CTA_LIVE,
      default: CTA_DEFAULT,
      continue: CTA_CONTINUE,
    },
    rankSr: (n: number) => `Hạng ${n}`,
  },

  badge: {
    new: "Mới",
    hot: "Hot",
    jackpot: "Hũ",
  },

  chip: {
    /** `value` from `formatRtp`, e.g. "97,0%"; the space after RTP is part of the text */
    rtp: (value: string) => `RTP ${value}`,
  },

  mini: {
    title: "Mini game độc quyền",
    names: {
      gacha: "Gacha",
      scratch: "Vé cào",
      wheel: "Vòng quay vàng",
    } satisfies Record<MiniGameId, string>,
    /** text before the countdown; the countdown is its own ticking node */
    durationLabel: {
      gacha: "Kết thúc sau",
      scratch: "Kỳ này còn",
      wheel: "Làm mới sau",
    } satisfies Record<MiniGameId, string>,
    cta: {
      gachaIn: "Quay miễn phí",
      gachaOut: CTA_DEFAULT,
      scratch: "Mua vé",
      wheel: "Quay ngay",
    },
  },

  live: {
    title: "Livestream",
    tag: "TRỰC TIẾP",
    /** `host` is the room's host as `host` words it; when there is one it closes the line */
    session: (provider: string, round: number | string, host?: string) =>
      host ? `${provider} · Phiên #${round} · ${host}` : `${provider} · Phiên #${round}`,
    /** text before the seconds; the seconds are their own ticking node */
    phaseBettingLabel: "Thời gian đặt cược",
    phaseBetting: (seconds: number) => `Thời gian đặt cược ${seconds}s`,
    phaseResult: "Đang mở kết quả",
    enter: "Vào chơi",
    viewers: (n: string) => `${n} người xem`,
    host: (name: string) => `MC ${name}`,
  },

  jackpot: {
    /** name of the region: the words its visible heading opens with */
    title: "Hũ vàng",
    eyebrow: (activeCount: number) => `Hũ vàng · tổng ${activeCount} hũ đang chạy`,
    lastHitLabel: "Lần nổ gần nhất",
  },

  board: {
    title: "Bảng xếp hạng",
    period: "Hôm nay",
    rules: "Thể lệ",
    tabs: {
      bigWins: "Thắng lớn",
      highMultiplier: "Hệ số cao",
      recent: "Vừa thắng",
    } satisfies Record<LeaderTab, string>,
    /** `value` is a formatted multiplier or a formatted amount */
    rowSub: (game: string, value: string) => `${game} · ${value}`,
    timeNow: "vừa xong",
    timeSeconds: (n: number) => `${n} giây trước`,
  },

  sports: {
    title: "Thể thao",
    statusLive: (minute: number) => `Trực tiếp · ${minute}′`,
    statusUpcoming: "Sắp diễn ra",
    more: (n: number) => `+${n} ›`,
    period: (n: number) => `Hiệp ${n}`,
    handicap: (line: string) => `Chấp ${line}`,
    overUnder: (line: string) => `Tài xỉu ${line}`,
    providers: {
      saba: "SABA Sports",
      ksports: "K-Sports",
      bti: "BTi Sports",
      esports: "Esports & thể thao ảo",
    },
    oddsUp: "▲",
    oddsDown: "▼",
  },

  genres: {
    title: "Khám phá theo thể loại",
  },

  partners: {
    label: "ĐỐI TÁC",
  },

  footer: {
    /** brand tagline */
    tagline: "Nạp nhanh · Rút nhanh · Hoàn trả mỗi ngày",
    about: {
      title: "Về chúng tôi",
      links: {
        intro: "Giới thiệu",
        app: "Tải ứng dụng",
      },
    },
    support: {
      title: "Hỗ trợ",
      links: {
        help: "Trung tâm trợ giúp",
        contribution: "Tỷ lệ tính cược theo trò chơi",
        restricted: "Trò chơi không áp dụng khuyến mãi",
      },
    },
    copyright: (year: number) => `© ${year} ${vi.brand}`,
  },

  /**
   * Section names as they stand inside a sentence ("Không tải được {name}."):
   * the title in lower case, except a word that is a name or an initialism.
   * The first group is keyed by the section's `data-section` value.
   */
  inSentence: {
    hero: "khuyến mãi nổi bật",
    promos: "khuyến mãi",
    ticker: "vừa thắng",
    top10: "top 10 hôm nay",
    continue: "chơi tiếp",
    /* the row fails before its genre is known */
    because: "vì bạn hay chơi",
    new: "mới ra mắt",
    rtp: "RTP cao nhất",
    "mini-games": "mini game độc quyền",
    livestream: "Livestream",
    jackpot: "hũ vàng",
    leaderboard: "bảng xếp hạng",
    sports: "thể thao",
    genres: "khám phá theo thể loại",
    partners: "đối tác",

    offers: "ưu đãi của bạn",
    firstDeposit: "thưởng nạp lần đầu",
    matches: "trận đấu nổi bật",
    miniLauncher: "mini game",
  },

  dock: {
    miniLabel: "Mini game",
    support: "CSKH",
    app: "Tải app",
    top: "Lên đầu",
    /** status line of a mini-game row; empty when the count is zero or absent */
    miniFreePlays: (count?: number) =>
      count && count > 0 ? `Còn ${count} lượt miễn phí` : "",
    /** no code is drawn until a real one exists, so nothing here asks the player to scan */
    appCaption: "Ứng dụng cho iOS và Android",
  },

  banner: {
    title: `Ứng dụng ${vi.brand}`,
    body: "Nhanh hơn, đăng nhập bằng vân tay",
    cta: "Tải app",
  },

  tabbar: {
    home: "Trang chủ",
    livestream: "Livestream",
    casino: "Casino",
    sports: "Thể thao",
    account: "Tài khoản",
  },

  state: {
    loadingSr: "Đang tải…",
    retry: "Thử lại",
    stale: "Tạm dừng",
    ended: "Đã kết thúc",
    empty: "Chưa có dữ liệu",
    /** `section` is the section's name as it stands inside a sentence: `inSentence` */
    errorSection: (section: string) => `Không tải được ${section}.`,
    staleLive: "Dữ liệu trực tiếp tạm dừng.",
    staleOdds: "Tỷ lệ tạm dừng.",
    emptyTicker: "Chưa có lượt thắng mới.",
    emptyBoard: "Chưa có kết quả hôm nay.",
    emptyMatches: "Chưa có trận đấu.",
    emptyLive: "Chưa có phòng đang phát.",
    emptyOffers: "Chưa có ưu đãi đang chờ.",
    emptyJackpot: "Chưa có hũ đang chạy.",
    streamUnavailable: "Phòng tạm dừng phát.",
  },
} as const;

/**
 * Card CTA by game category: live tables say "Vào bàn", everything else says
 * "Chơi ngay". The Chơi tiếp row overrides both with `card.cta.continue`.
 */
export const CARD_CTA_BY_CATEGORY: Record<GameCategory, string> = {
  live: CTA_LIVE,
  slot: CTA_DEFAULT,
  table: CTA_DEFAULT,
  lottery: CTA_DEFAULT,
  keno: CTA_DEFAULT,
  fishing: CTA_DEFAULT,
  card: CTA_DEFAULT,
  sports: CTA_DEFAULT,
  cockfight: CTA_DEFAULT,
  arcade: CTA_DEFAULT,
};

/** Spoken and visible name of a road mark. */
export const ROAD_MARK_LABEL: Record<RoadMark, string> = {
  T: "Tài",
  X: "Xỉu",
  C: "Chẵn",
  L: "Lẻ",
};

export type HomeCopy = typeof HOME_COPY;
