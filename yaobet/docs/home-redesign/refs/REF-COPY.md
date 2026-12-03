# REF-COPY — Vietnamese copy deck with slots

Closes: the copy the handoff leaves in missing files (`H:256-258`), QC-1, QC-2, QC-18, PR-H5.
`H:n` = `docs/home-redesign/HANDOFF.md` line n. Source column: `H:n` = quoted from the handoff; `i18n:n` = existing string in `src/lib/i18n.ts`; `PM default` = written here because the handoff gives only an English description.

## 1. Rules

| Rule | Detail |
|---|---|
| Slots | Anything the handoff does not give is the literal text `[OWNER DATA]`, carried by the fixture under the slot key in the Key column. No number, person's name, brand or mascot is invented (PR-H5) |
| Home of the strings | Keys live under `home.*` in the home copy module (`src/lib/home/`), not in components |
| Brand | `{brand}` = the existing `vi.brand`; "YAOBET" in the handoff is a placeholder (`H:558`) |
| Money | `vi-VN` grouping, space before ₫: `6.886.000 ₫` (`H:446`) |
| RTP | One decimal, comma: `RTP 97,0%`, space kept (`H:208`, PR-H25) |
| Odds | Two decimals, comma: `0,86` (PR-H25) |
| Masked names | Masked by the data source, never by the component (`H:448`); fixture values are slots |
| Budget | Characters including spaces, estimated as box width ÷ (0,56 × font size). Copy and fixtures must fit the budget; the one-line ellipsis stays as a safety net (D-H4), and the full name is always in the accessible name (PR-H23) |

## 2. Character budgets (narrow boxes)

| Text | Narrowest box | Budget |
|---|---|---|
| Game name on a card | 120 px at 12 px, mobile (`H:186`); 140 px beside the Top-10 numeral on desktop | 17 |
| Game name, Top 10 in compact | 110 px at 14 px beside the 32 px numeral (`H:153`) | 14 |
| Provider on a card | 120 px at 11 px | 19 |
| Hero tab title and sub-line | about 80 px at 12 px (`H:262`) | 12 each |
| Hero heading | 224 px, Playfair 20, one line on mobile (`H:417`) | 20 |
| Hero sub-heading, mobile | 224 px at 12 px | 32 |
| Hero eyebrow | 224 px at 10 px, tracking .16em | 24 |
| Hero CTA | 44 px button | 14 |
| Promo card title, mobile | 135 px at 13 px, two lines | 32 |
| Promo prize or offer line, mobile | 135 px at 12 px, one line | 20 |
| Mini-game name | 17 px beside the CTA in a 300 px card (`H:285`) | 15 |
| Mini-game CTA | 44 px button | 13 |
| Livestream room title | about 130 px at 13 px (`H:302`) | 16 |
| Jackpot rank 4-8 name | 124 px at 12 px (`H:315`) | 16 |
| Leaderboard masked name | row minus medal, thumb and value | 8 |
| League name | match-card top line | 18 |
| Team name | one third of a 300 px card at 13 px | 12 |
| Tab bar label | 72 px at 10 px (360 wide) | 10 |
| Genre tile label | 159 px tile at 14 px | 18 |
| Partner pill | min 120 px at 13 px | 14 |

## 3. Header, nav, wallet popover

| Key | Text | Source |
|---|---|---|
| `header.search` | Tìm trò chơi, nhà cung cấp, trận đấu | `H:236` |
| `header.wallet.label` | Ví của bạn | `H:238` |
| `header.deposit` | Nạp tiền | `H:239` |
| `header.deposit.mobile` | Nạp | `H:394` |
| `header.betslip` | Phiếu cược {n} | `H:242` |
| `header.login` / `header.register` | Đăng nhập / Đăng ký | `H:243`, `i18n:21`, `i18n:20` |
| `header.register.tag` | `[OWNER DATA]` | not given (`H:243` "small promo tag") |
| `nav.items` | Livestream · Casino trực tiếp · Thể thao · Nổ hũ · Game bài · Bắn cá · Xổ số · Mini game | `H:245` |
| `nav.links` | Khuyến mãi · Câu lạc bộ VIP · Đổi điểm | `H:246` |
| `wallet.balance.label` | Số dư chính | PM default (`H:238` "real balance") |
| `wallet.bonus.label` | Số dư thưởng | PM default (`H:238`) |
| `wallet.wagering.label` | Tiến độ cược thưởng | PM default (`H:238`) |
| `wallet.vip.label` | Hạng VIP | PM default (`H:238`) |
| `wallet.balance`, `wallet.bonus`, `wallet.wagering.value`, `wallet.vip.from`, `wallet.vip.to`, `wallet.vip.points` | `[OWNER DATA]` | `H:565` |
| `wallet.links` | Rút tiền · Lịch sử giao dịch · Đặt giới hạn | `H:238` |
| `notifications.count` | `[OWNER DATA]` | sample in `H:519` |

## 4. Hero and promo cards

| Key | Text | Source |
|---|---|---|
| `hero.s1.title`, `hero.s1.subtitle`, `hero.s1.alt` | `[OWNER DATA]` | slide 1 is an image banner (`H:256`); tab text not given |
| `hero.s2.*` to `hero.s5.*`: `eyebrow`, `heading`, `subheading`, `body`, `cta`, `title`, `subtitle` | `[OWNER DATA]` (28 slots) | `H:257-258`; copy was in the missing prototype |
| `promo.tournament.title` | `[OWNER DATA]` | `H:266` |
| `promo.tournament.prize` | `[OWNER DATA]` | `H:559` |
| `promo.tournament.startsLabel` | Bắt đầu sau | `H:266` |
| `promo.tournament.countdown` | {d} ngày {hh}:{mm}:{ss} | `H:266`; the value comes from `endsAt`, slot `promo.tournament.endsAt` = `[OWNER DATA]` |
| `promo.offers.title` | Ưu đãi của bạn | `H:267` |
| `promo.offers.summary` | `[OWNER DATA]` | `H:267` |
| `promo.offers.pending` | {n} ưu đãi đang chờ nhận | `H:267`; `{n}` = slot `promo.offers.count` = `[OWNER DATA]` |
| `promo.firstDeposit.title` | Thưởng nạp lần đầu | `H:267` |
| `promo.firstDeposit.value` | `[OWNER DATA]` | `H:559` |
| `promo.firstDeposit.cta` | Đăng ký ngay | `H:267`, `i18n:493` |

## 5. Ticker, rails, cards

| Key | Text | Source |
|---|---|---|
| `ticker.label` | Vừa thắng | `H:271` |
| `ticker.item` | {maskedName} thắng {amount} · {game} | `H:272`; all three values are slots `ticker.items[]` = `[OWNER DATA]` |
| `rail.top10.title` | Top 10 hôm nay | `H:275` |
| `rail.continue.title` | Chơi tiếp | `H:279` |
| `rail.because.title` | Vì bạn hay chơi {genre} | `H:356`; `{genre}` from the user's data |
| `rail.new.title` | Mới ra mắt | `H:357` |
| `rail.rtp.title` | RTP cao nhất | `H:358` |
| `card.cta.live` / `card.cta.default` / `card.cta.continue` | Vào bàn / Chơi ngay / Chơi tiếp | `H:189` |
| `badge.new` / `badge.hot` / `badge.jackpot` | Mới / Hot / Hũ | `H:197-199` |
| `chip.rtp` | RTP {value}% | `H:208` |
| `card.rank.sr` | Hạng {n} | `H:190` |
| Game names, providers, player counts, RTP values | `[OWNER DATA]`, keys `games[].name`, `.provider`, `.livePlayers`, `.rtp` | not given |

## 6. Mini games and livestream

| Key | Text | Source |
|---|---|---|
| `mini.title` | Mini game độc quyền | `H:283` |
| `mini.gacha.duration` | Kết thúc sau {time} | `H:287` |
| `mini.gacha.cta.in` / `.out` | Quay miễn phí / Chơi ngay | `H:287` |
| `mini.scratch.duration` / `.cta` | Kỳ này còn {time} / Mua vé | `H:288` |
| `mini.wheel.duration` / `.cta` | Làm mới sau {time} / Quay ngay | `H:289` |
| `mini.names` | Gacha · Vé cào · Vòng quay vàng | `H:287-289` |
| `mini.freePlays` | `[OWNER DATA]` | sample in `H:376` |
| `live.title` | Livestream | `H:292` |
| `live.tag` | TRỰC TIẾP | `H:296`, `i18n:162` |
| `live.session` | {provider} · Phiên #{round} | `H:299` |
| `live.phase.betting` | Thời gian đặt cược {n}s | `H:300` |
| `live.phase.result` | Đang mở kết quả | `H:300` |
| `live.enter` | Vào chơi | `H:301` |
| `live.viewers` | {n} người xem | `H:302` |
| `live.rooms[].title`, `.provider`, `.viewers`, `.round`, `.pot`, `.host`, `live.providers[]`, `live.totalViewers` | `[OWNER DATA]` | not given; host is `H:562` |

## 7. Jackpot and leaderboard

| Key | Text | Source |
|---|---|---|
| `jackpot.eyebrow` | Hũ vàng · tổng {activeCount} hũ đang chạy | `H:309`; the count is `activeCount` (`H:487`), slot `[OWNER DATA]` |
| `jackpot.lastHit.label` | Lần nổ gần nhất | `H:309` |
| `jackpot.lastHit.amount`, `.game`, `.time` | `[OWNER DATA]` | `H:560` |
| `jackpot.total`, `jackpot.pots[].name`, `.amount` | `[OWNER DATA]` | not given |
| `board.title` | Bảng xếp hạng | `H:319` |
| `board.period` | Hôm nay | `H:319` |
| `board.rules` | Thể lệ | `H:319` |
| `board.tabs` | Thắng lớn · Hệ số cao · Vừa thắng | `H:320` |
| `board.row.sub` | {game} · ×{multiplier} or {game} · {amount} | `H:324` |
| `board.time.now` / `board.time.seconds` | vừa xong / {n} giây trước | `H:326` |
| `board.rows[]` (masked name, game, amount, multiplier) | `[OWNER DATA]` | not given |

## 8. Sports, genres, partners

| Key | Text | Source |
|---|---|---|
| `sports.title` | Thể thao | `H:328` |
| `sports.status.live` | Trực tiếp · {minute}′ | `H:337` |
| `sports.status.upcoming` | Sắp diễn ra | `H:337` |
| `sports.more` | +{n} › | `H:338` |
| `sports.period` | Hiệp {n} | `H:339` |
| `sports.handicap` / `sports.overUnder` | Chấp {line} / Tài xỉu {line} | `H:340` |
| `sports.providers` | SABA Sports · K-Sports · BTi Sports · Esports & thể thao ảo | `H:347-349` |
| `sports.matches[]` (league, teams, score, kick-off, lines, odds, market count) | `[OWNER DATA]` | not given |
| `genres.title` | Khám phá theo thể loại | `H:352` |
| `genres.items[].label` (six) | `[OWNER DATA]` | `H:353` gives the count, not the labels |
| `partners.label` | ĐỐI TÁC | `H:361` |
| `partners.items[].name` | `[OWNER DATA]` | `H:363` |

## 9. Footer, dock, mobile chrome

| Key | Text | Source |
|---|---|---|
| `footer.brand.tagline` | `[OWNER DATA]` | `H:367` gives "Brand" only |
| `footer.about.title` / links | Về chúng tôi / Giới thiệu · Tải ứng dụng | `H:368` |
| `footer.support.title` / links | Hỗ trợ / Trung tâm trợ giúp · Tỷ lệ tính cược theo trò chơi · Trò chơi không áp dụng khuyến mãi | `H:369` |
| `footer.copyright` | © {year} {brand} | `H:372` |
| `H:368` third link, `H:370`, `H:372` second sentence, `H:563` | omitted (owner standing rule 1) | D-H5 |
| `dock.mini.label` | Mini game | `H:376` |
| `dock.cskh` / `dock.app` / `dock.top` | CSKH / Tải app / Lên đầu | `H:380-382` |
| `dock.app.caption` | Quét mã để tải ứng dụng · iOS và Android | `H:381` |
| `app.qr` | `[OWNER DATA]` | `H:561` |
| `banner.title` | Ứng dụng {brand} | `H:393` |
| `banner.body` | Nhanh hơn, đăng nhập bằng vân tay | `H:393` |
| `banner.cta` | Tải app | `H:393` |
| `tabbar.items` | Trang chủ · Livestream · Casino · Thể thao · Tài khoản | `H:396` |
| `page.h1` | Trang chủ | `H:513`, `i18n:11` |

## 10. State messages (used by REF-STATES)

All are PM default except where an `i18n` line is cited. `{section}` is the section title in lower case.

| Key | Text | Source |
|---|---|---|
| `state.loading.sr` | Đang tải… | `i18n:154` |
| `state.retry` | Thử lại | `i18n:158` |
| `state.stale` | Tạm dừng | `i18n:160` |
| `state.ended` | Đã kết thúc | `i18n:161` |
| `state.empty` | Chưa có dữ liệu | `i18n:155` |
| `state.error.section` | Không tải được {section}. | PM default |
| `state.error.wallet` | Không tải được số dư. | PM default |
| `state.stale.wallet` | Số dư tạm dừng cập nhật. | PM default |
| `state.stale.live` | Dữ liệu trực tiếp tạm dừng. | PM default |
| `state.stale.odds` | Tỷ lệ tạm dừng. | PM default |
| `state.empty.ticker` | Chưa có lượt thắng mới. | PM default |
| `state.empty.board` | Chưa có kết quả hôm nay. | PM default |
| `state.empty.matches` | Chưa có trận đấu. | PM default |
| `state.empty.live` | Chưa có phòng đang phát. | PM default |
| `state.empty.offers` | Chưa có ưu đãi đang chờ. | PM default |
| `state.empty.jackpot` | Chưa có hũ đang chạy. | PM default |
| `state.motion.pause` | Tạm dừng chuyển động | PR-H22 |
| `state.stream.unavailable` | Phòng tạm dừng phát. | PM default |
