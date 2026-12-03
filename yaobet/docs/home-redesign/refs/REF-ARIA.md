# REF-ARIA — accessible names, roles and states

Closes: the aria-label strings the handoff points to (`H:519`), QC-9b, QC-11, QC-13, QC-14, SA A1-A5. Applies PR-H21 to PR-H24.
`H:n` = `docs/home-redesign/HANDOFF.md` line n. `{…}` is a runtime value. All names go through the i18n catalogue (`src/lib/i18n.ts`); none is hard-coded in a component.

## 1. Page rules

| Rule | Detail |
|---|---|
| Language and headings | `lang="vi"`; one visually hidden `h1` "Trang chủ" (`H:513`); each section title is an `h2`; each section is `<section aria-labelledby>` |
| Live regions | Exactly one: the bet-slip count (§3). The 10 s win announcement of `H:521` is not built (QC-14). No `role="alert"`, `role="status"`, `role="timer"` or `aria-live` anywhere else, including error blocks and countdowns |
| One control per card | PR-H23: a stretched link on the card; CTA and heart are sibling buttons, never nested in the link |
| Hit area | PR-H21: 44×44 by padding or pseudo-element, ≥ 8 px between hit boxes; visual size as specified |
| Decorative | Icons, pulsing dots, art, sheen, ▲/▼ glyphs and the duplicated marquee copy are `aria-hidden="true"` |
| Hidden text | `.sr-only` nodes sit inside a `position: relative` ancestor (`H:190`) |
| Loading | A section in loading has `aria-busy="true"`; skeleton nodes are `aria-hidden` |
| Numbers in names | Same format as on screen: `6.886.000 ₫` (`H:446`), odds `0,86` with a comma (PR-H25; `H:520` shows a dot, the ruling wins) |

## 2. Landmarks

| Landmark | Element / role | Accessible name |
|---|---|---|
| Skip link (first focusable) | `a` | "Bỏ qua, tới nội dung chính" |
| App banner (mobile) | `section` | "Tải ứng dụng" |
| Header | `header` (banner) | — |
| Category nav | `nav` | "Danh mục trò chơi" (as today, `src/components/layout/Header.tsx:174`) |
| Main | `main`, `id` target of the skip link | — |
| Footer | `footer` (contentinfo) | — |
| Floating dock | `aside`, placed in the DOM after `main` | "Thao tác nhanh" (as today, `QuickActionRail.tsx:158`) |
| Mobile tab bar | `nav` | "Điều hướng chính" (as today, `BottomTabBar.tsx:62`) |

## 3. Header

| Control | Element | Accessible name | State |
|---|---|---|---|
| Logo | `a` | "{brand}, về trang chủ" | — |
| Search pill (a link, PR-H18) | `a` | "Tìm trò chơi, nhà cung cấp, trận đấu" (`H:236`) | — |
| Wallet button | `button` | "Ví của bạn, số dư {amount}" · loading: "Ví của bạn, đang tải số dư" · stale: "Ví của bạn, số dư {amount}, tạm dừng" · error: "Ví của bạn, không tải được số dư" | `aria-expanded`, `aria-controls` |
| Wallet panel | `div role="group"` | "Ví của bạn" | disclosure, no focus trap (PR-H24; `H:518` asks for `dialog`, the ruling wins) |
| Wagering bar | `div role="progressbar"` | "Tiến độ cược thưởng" | `aria-valuenow/min/max` |
| VIP bar | `div role="progressbar"` | "Tiến độ hạng VIP" | `aria-valuenow/min/max` |
| Deposit | `a` | "Nạp tiền" (visible text) | — |
| Notifications | `a` | "Thông báo, {n} chưa đọc" (`H:519`); zero: "Thông báo" | — |
| Avatar | `a` | "Tài khoản của bạn" | — |
| Bet-slip pill | `a` | "Phiếu cược, {n} lựa chọn" | the count node is `aria-live="polite" aria-atomic="true"`; the only live region |
| Đăng nhập / Đăng ký | `button` | visible text | — |
| Nav item | `a` | visible text | no `aria-current` (no "Trang chủ" item, `H:56`) |

## 4. Hero and promo cards

| Control | Element | Accessible name | State |
|---|---|---|---|
| Hero | `section aria-roledescription="carousel"` | "Khuyến mãi nổi bật" | — |
| Slide | `div role="tabpanel" aria-roledescription="slide"` | "{n} / {total}: {title}" (`H:515`) | every slide but the active one is `inert` (PR-H22); the wrap clone is `inert` and `aria-hidden` always |
| Slide CTA | `a` | visible label | — |
| Prev / next | `button` | "Trang trình chiếu trước" / "Trang trình chiếu sau" | — |
| Pause | `button` | "Tạm dừng chuyển động: trình chiếu" | `aria-pressed` (true = paused) |
| Progress tabs | `div role="tablist"` | "Chọn trang trình chiếu" | — |
| Progress tab | `button role="tab"` | "{title}" | `aria-selected`, `aria-controls`; roving `tabindex` |
| Progress bar | `span` | — | `aria-hidden` |
| Tournament card | `a` | "{title}, bắt đầu sau {d} ngày {hh} giờ {mm} phút" (updated on the minute, never announced) | — |
| Offers card [in] | `a` | "Ưu đãi của bạn, {n} ưu đãi đang chờ nhận" | — |
| First-deposit card [out] | `a` | "Thưởng nạp lần đầu, đăng ký ngay" | — |

## 5. Ticker, rails and game cards

| Control | Element | Accessible name | State |
|---|---|---|---|
| Ticker | `section` | "Vừa thắng" | — |
| Ticker list, first copy | `ul` | items read as "{maskedName} thắng {amount}, {game}" | not live; second copy `aria-hidden` (`H:521` hides both; the first copy stays readable so the content is not lost) |
| Ticker pause | `button` | "Tạm dừng chuyển động: vừa thắng" | `aria-pressed` |
| Section header link | `a` inside the `h2` | "{section title}" | — |
| Rail prev / next | `button` | "Cuộn sang trái: {section}" / "Cuộn sang phải: {section}" | `disabled` at the end; always in the DOM and focusable |
| Rail list | `ul` | "{section title}" | — |
| Card link (stretched) | `a` | "{name}, {provider}" · Top 10: "Hạng {n}, {name}, {provider}" (`H:190`) | carries the full, untruncated name (PR-H23) |
| Card CTA | `a`, sibling of the link | "{cta} {name}" (`H:189`), cta = Vào bàn / Chơi ngay / Chơi tiếp | `tabindex="-1"` (same target as the card link; no double tab stop) |
| Badge | `span` | visible text "Mới" / "Hot" / "Hũ" | icon `aria-hidden` |
| Player chip | `span` | "{n} người đang chơi" | not live |
| RTP chip | `span` | visible text "RTP {97,0}%" | — |
| Rank numeral | `span aria-hidden` | spoken through the card link | — |

## 6. Mini games and livestream

| Control | Element | Accessible name | State |
|---|---|---|---|
| Mini-game CTA | `a` | "{cta} {name}" | — |
| Duration line | `p` | visible text | not live |
| Provider tabs | `div role="tablist"` | "Nhà cung cấp livestream" | tabs: `aria-selected`, `aria-controls` |
| Room list | `div role="tablist"` | "Phòng đang phát" | tabs: `aria-selected`, `aria-controls` = the player |
| Room tab | `button role="tab"` | "{title}, {n} người xem" | — |
| Player | `div role="tabpanel"` | "{provider}, phiên {round}, {title}" | — |
| Mute toggle | `button` | muted: "Bật tiếng" (`H:519`) · sound on: "Tắt tiếng" | label swap, no `aria-pressed` |
| Phase box | `p` | visible text | not live |
| Road | `ol` | "10 kết quả gần nhất"; items "Tài" / "Xỉu" / "Chẵn" / "Lẻ" | — |
| Enter | `a` | "Vào chơi {title}" | — |

## 7. Jackpot and leaderboard

| Control | Element | Accessible name | State |
|---|---|---|---|
| Jackpot total | `p` | visible text | not live |
| Jackpot card link | `a` | "Hạng {n}, {name}, hũ {amount}" | — |
| Heart | `button`, sibling | "Yêu thích {name}" (`H:519`) | `aria-pressed` |
| Leaderboard tabs | `div role="tablist"` | "Bảng xếp hạng" | tabs: `aria-selected`, `aria-controls` |
| Leaderboard panel | `div role="tabpanel"` holding an `ol` | labelled by its tab | — |
| Row | `li` | "Hạng {n}, {maskedName}, {game}, {value}" (medal digit `aria-hidden`) | — |
| Feed pause (Vừa thắng tab) | `button` | "Tạm dừng chuyển động: bảng xếp hạng" | `aria-pressed` |
| "Thể lệ" | `a` | "Thể lệ bảng xếp hạng" | — |

## 8. Sports, genres, partners

| Control | Element | Accessible name | State |
|---|---|---|---|
| Match carousel | `section aria-roledescription="carousel"` | "Trận đấu nổi bật" | — |
| Match card | `article` | "{home} – {away}, {league}" | cards outside the visible window are not rendered |
| Match link | `a` | "Vào trận {home} – {away}, thêm {n} kèo" (`H:338`) | — |
| Handicap odd | `button` | "{home} – {away}, chấp {team}, tỷ lệ {0,86}" (`H:520`) | `aria-pressed` |
| Over / under odd | `button` | "{home} – {away}, tài {line}, tỷ lệ {x}" / "…, xỉu {line}, tỷ lệ {x}" | `aria-pressed` |
| Odds movement | `span.sr-only` appended to the name | ", tăng" / ", giảm" | glyph `aria-hidden` |
| Pagination dot | `button` | "Trận {n} / {total}" | `aria-current="true"` on the active dot |
| Match pause | `button` | "Tạm dừng chuyển động: trận đấu" | `aria-pressed` |
| Provider tile | `a` | "{provider}" | — |
| Provider heart | `button`, sibling | "Yêu thích {provider}" | `aria-pressed` |
| Genre tile | `a` | visible label | — |
| Partner strip | `section` | "Đối tác" | first copy readable `ul`, second copy `aria-hidden` |
| Partner pause | `button` | "Tạm dừng chuyển động: đối tác" | `aria-pressed` |

## 9. Dock, banner, sheet, tab bar

| Control | Element | Accessible name | State |
|---|---|---|---|
| Mini-game launcher | `button` | "Mini game, {n} lượt miễn phí"; zero: "Mini game" | `aria-expanded`, `aria-controls` |
| Mini-game panel (desktop) | `div role="group"` | "Mini game" | disclosure (PR-H24) |
| Mini-game sheet (mobile) | `div role="dialog" aria-modal="true"` | "Mini game" | focus trapped; `main`, header, tab bar and floating buttons are `inert` while open (PR-H24) |
| Sheet close | `button` | "Đóng" | — |
| CSKH | `a` | "Chăm sóc khách hàng" (as today, `QuickActionRail.tsx:267`) | — |
| Tải app | `button` | "Tải ứng dụng" (as today, `QuickActionRail.tsx:241`) | `aria-expanded`, `aria-controls` |
| QR panel | `div role="group"` | "Tải ứng dụng" | disclosure |
| Lên đầu | `button` | "Lên đầu trang" | — |
| Banner "Tải app" | `a` | "Tải ứng dụng" | — |
| Banner dismiss | `button` | "Đóng thông báo tải ứng dụng" | — |
| Tab bar item | `a` | visible label; Thể thao with picks: "Thể thao, {n} lựa chọn trong phiếu cược" | `aria-current="page"` on Trang chủ only |

## 10. Focus and keyboard contract

| Topic | Rule |
|---|---|
| Focus ring | Existing `--focus-ring` token, 2 px, on every control; never removed |
| Tab order | Skip link, header, main in page order, footer, dock, tab bar. A scripted Tab walk never lands on an `inert` or off-screen node |
| Tablists | Left / Right move and select, Home / End jump, Tab leaves to the panel |
| Disclosure panels | Enter or Space toggles; Esc closes and returns focus to the trigger; focus leaving the panel closes it; one open at a time (`H:384`) |
| Modal sheet | Focus moves to the close button on open, is trapped, and returns to the launcher on close |
| Retry | The retry button is a plain `button` "Thử lại: {section}" |

## 11. Omitted

Footer items of `H:368` (third link), `H:370` and `H:372` (second sentence): omitted (owner standing rule 1).
