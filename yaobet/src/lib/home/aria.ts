/* ============================================================================
 * Home — accessible names
 * ----------------------------------------------------------------------------
 * Every accessible name of the home page that is not simply the visible text.
 * Numbers inside a name use the same format as on screen: the caller passes
 * them already formatted (`format.ts`). Names are never announced on a tick:
 * the page has two live regions, the bet-slip count and the win ticker's
 * status, which speaks a new win at most once every 10 s.
 * ==========================================================================*/

import { vi } from "../i18n";

export const HOME_ARIA = {
  landmarks: {
    skipLink: "Bỏ qua, tới nội dung chính",
    appBanner: "Tải ứng dụng",
    categoryNav: "Danh mục trò chơi",
    dock: "Thao tác nhanh",
    tabBar: "Điều hướng chính",
  },

  header: {
    logo: `${vi.brand}, về trang chủ`,
    search: "Tìm trò chơi, nhà cung cấp, trận đấu",
    wallet: (amount: string) => `Ví của bạn, số dư ${amount}`,
    walletLoading: "Ví của bạn, đang tải số dư",
    walletStale: (amount: string) => `Ví của bạn, số dư ${amount}, tạm dừng`,
    walletError: "Ví của bạn, không tải được số dư",
    /** no wallet data was supplied at all */
    walletUnavailable: "Ví của bạn, số dư chưa khả dụng",
    /** `undefined`: the count is not known, so the name states none */
    notifications: (unread: number | undefined) =>
      unread !== undefined && unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo",
    avatar: "Tài khoản của bạn",
    betslip: (n: number) => `Phiếu cược, ${n} lựa chọn`,
  },

  hero: {
    region: "Khuyến mãi nổi bật",
    slide: (n: number, total: number, title: string) => `${n} / ${total}: ${title}`,
    prev: "Trang trình chiếu trước",
    next: "Trang trình chiếu sau",
    tablist: "Chọn trang trình chiếu",
  },

  promo: {
    tournament: (title: string, days: number, hours: string, minutes: string) =>
      `${title}, bắt đầu sau ${days} ngày ${hours} giờ ${minutes} phút`,
    tournamentStarted: (title: string) => `${title}, đã bắt đầu`,
    offers: (n: number) => `Ưu đãi của bạn, ${n} ưu đãi đang chờ nhận`,
    firstDeposit: "Thưởng nạp lần đầu, đăng ký ngay",
  },

  ticker: {
    region: "Vừa thắng",
    item: (maskedName: string, amount: string, game: string) =>
      `${maskedName} thắng ${amount}, ${game}`,
  },

  rail: {
    prev: (section: string) => `Cuộn sang trái: ${section}`,
    next: (section: string) => `Cuộn sang phải: ${section}`,
  },

  card: {
    link: (name: string, provider: string) => `${name}, ${provider}`,
    linkRanked: (rank: number, name: string, provider: string) =>
      `Hạng ${rank}, ${name}, ${provider}`,
    cta: (cta: string, name: string) => `${cta} ${name}`,
    players: (n: string) => `${n} người đang chơi`,
    favourite: (name: string) => `Yêu thích ${name}`,
  },

  mini: {
    cta: (cta: string, name: string) => `${cta} ${name}`,
  },

  live: {
    providerTabs: "Nhà cung cấp livestream",
    roomTabs: "Phòng đang phát",
    roomTab: (title: string, viewers: string) => `${title}, ${viewers} người xem`,
    player: (provider: string, round: number | string, title: string) =>
      `${provider}, phiên ${round}, ${title}`,
    unmute: "Bật tiếng",
    mute: "Tắt tiếng",
    road: (n: number) => `${n} kết quả gần nhất`,
    enter: (title: string) => `Vào chơi ${title}`,
  },

  jackpot: {
    card: (rank: number, name: string, amount: string) => `Hạng ${rank}, ${name}, hũ ${amount}`,
  },

  board: {
    tablist: "Bảng xếp hạng",
    row: (rank: number, maskedName: string, game: string, value: string) =>
      `Hạng ${rank}, ${maskedName}, ${game}, ${value}`,
    rules: "Thể lệ bảng xếp hạng",
  },

  sports: {
    carousel: "Trận đấu nổi bật",
    match: (home: string, away: string, league: string) => `${home} – ${away}, ${league}`,
    matchLink: (home: string, away: string, more: number) =>
      `Vào trận ${home} – ${away}, thêm ${more} kèo`,
    handicapOdd: (home: string, away: string, team: string, odds: string) =>
      `${home} – ${away}, chấp ${team}, tỷ lệ ${odds}`,
    overOdd: (home: string, away: string, line: string, odds: string) =>
      `${home} – ${away}, tài ${line}, tỷ lệ ${odds}`,
    underOdd: (home: string, away: string, line: string, odds: string) =>
      `${home} – ${away}, xỉu ${line}, tỷ lệ ${odds}`,
    /** appended to an odd's name in a visually hidden node */
    oddsUp: ", tăng",
    oddsDown: ", giảm",
    dot: (n: number, total: number) => `Trận ${n} / ${total}`,
    providerFavourite: (provider: string) => `Yêu thích ${provider}`,
  },

  partners: {
    region: "Đối tác",
  },

  dock: {
    miniLauncher: (freePlays: number) =>
      freePlays > 0 ? `Mini game, ${freePlays} lượt miễn phí` : "Mini game",
    miniPanel: "Mini game",
    sheetClose: "Đóng",
    support: "Chăm sóc khách hàng",
    app: "Tải ứng dụng",
    qrPanel: "Tải ứng dụng",
    top: "Lên đầu trang",
  },

  banner: {
    cta: "Tải ứng dụng",
    dismiss: "Đóng thông báo tải ứng dụng",
  },

  tabBar: {
    sportsWithPicks: (n: number) => `Thể thao, ${n} lựa chọn trong phiếu cược`,
  },

  state: {
    retry: (section: string) => `Thử lại: ${section}`,
  },
} as const;

export type HomeAria = typeof HOME_ARIA;
