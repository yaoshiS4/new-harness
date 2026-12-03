# REF-MOBILE — layout addendum for 360, 375 and 390

Closes: PM-REVIEW §3.7, QC-17, QC-18, SA M5 (what `H:390-426` leaves out). Applies PR-H1, PR-H7, PR-H9, PR-H16, PR-H21, PR-H24.
`H:n` = `docs/home-redesign/HANDOFF.md` line n. All sizes are px. `PM default` = a value the handoff does not give; the "Extends" column names the handoff line it builds on. Applies from 360 to 767 (`H:46`).

## 1. Width-dependent values

| Value | 360 | 375 | 390 | Formula | Extends |
|---|---|---|---|---|---|
| Body padding-inline | 16 | 16 | 16 | fixed | `H:395` |
| Content width | 328 | 343 | 358 | W − 32 | `H:395` |
| Hero slide width | 296 | 311 | 326 | (W − 16) − 48 | `H:415-416` |
| Hero translate step | 306 | 321 | 336 | W − 54 | `H:416` |
| Next-slide peek | 38 | 38 | 38 | W − 16 − slide − 10 | `H:415` |
| Promo card width (two side by side) | 159 | 166,5 | 174 | (content − 10) ÷ 2 | `H:402` |
| Promo card inner width | 135 | 142,5 | 150 | card − 2 × 12 | PM default |
| Game card / poster | 120 / 120×150 | same | same | fixed | `H:420` |
| Third rail card visible | 84 | 99 | 114 | W − 276 | `H:420` |
| Odds button width | 66 | 70 | 74 | (content − 28 − 17 − 16) ÷ 4, rounded down | `H:340-341` |
| Genre tile width (2 columns) | 159 | 166,5 | 174 | (content − 10) ÷ 2 | `H:353` |
| Tab bar item width | 72 | 75 | 78 | W ÷ 5 | `H:396` |

## 2. Fixed chrome heights

| Element | Height | Behaviour | Source |
|---|---|---|---|
| App banner | 56 | In the page flow above the header; scrolls away; removed when dismissed | PM default, extends `H:393` |
| Header | 56 | Sticky at top 0, blur background as desktop (`H:121`) | PM default, extends `H:394` |
| Tab bar | 56 + `env(safe-area-inset-bottom)` | Fixed at the bottom | PM default, extends `H:396` (min-height 48); 56 is the existing `--bottombar-h` |
| Body bottom padding | 96 + `env(safe-area-inset-bottom)` | Clears the tab bar | `H:395` |
| Section gap / row gap | 20 / 10 | — | `H:120`, `H:122` |
| Visible height at 360×640, banner scrolled away | 528 | 640 − 56 − 56 | derived |

## 3. Header content

| State | Left | Right | Notes |
|---|---|---|---|
| Logged in | Logo mark 24; wordmark 16 px shown from 375 up, hidden at 360 (PM default) | Wallet button (balance only; "Ví của bạn" is in the accessible name), then gold "Nạp" (`H:394`) | Buttons 36 high visually, 44 hit area (PR-H21), 8 gap. The balance is never truncated. No notifications, avatar or bet-slip pill on mobile: the account is the Tài khoản tab and the pick count sits on the Thể thao tab (PR-H9) |
| Logged out | Logo mark 24 + wordmark 16 px at every width | Ghost "Đăng nhập", gold "Đăng ký" (`H:394`) | Same button sizes. The promo tag on "Đăng ký" (`H:243`) is not shown on mobile (PM default) |

No search pill and no category nav row on mobile (`H:398`).

## 4. Section order

Extends `H:400-412`; the genres row is added from the desktop order (`H:352`), which the mobile list leaves out.

| # | Section | Logged in | Logged out |
|---|---|---|---|
| 1 | Hero slider | yes | yes |
| 2 | Two promo cards | tournament + Ưu đãi của bạn | tournament + Thưởng nạp lần đầu |
| 3 | Ticker | yes | yes |
| 4 | Top 10 hôm nay | yes | yes |
| 5 | Chơi tiếp | yes, hidden when empty | no |
| 6 | Mini game (rail) | yes | yes, gacha CTA "Chơi ngay" |
| 7 | Livestream | yes | yes |
| 8 | Jackpot, then leaderboard | yes | yes |
| 9 | Sports | yes | yes |
| 10 | Khám phá theo thể loại | no | yes (PM default position, extends `H:352`) |
| 11 | Vì bạn hay chơi | yes | no |
| 12 | Mới ra mắt, RTP cao nhất | yes | yes |
| 13 | Đối tác | yes | yes |
| 14 | Footer | yes | yes |

## 5. Section layouts

| Section | Layout | Sizes | Source |
|---|---|---|---|
| Hero | Translated track in a clip wrapper; swipe; no arrows. The desktop progress-tab strip is replaced by a 44-high row under the slider: five dots (6, active bar 22, as `H:332`) on the left, pause button on the right | Height 150, radius 16, gap 10, text column 224, heading Playfair 20 on one line, art 118 high at right −6 | `H:415-418`; the row is PM default |
| Promo cards | Two side by side, equal height; text top-left, art bottom-right at most 56 high and behind the text | Height 132, radius 16, padding 12, title 13/600 on up to two lines | `H:402`; sizes PM default, extend `H:265` |
| Promo countdown | Stacked so it fits the 135 px inner width: line 1 "Bắt đầu sau" 10 px; line 2 "{d} ngày" 12/600; line 3 "{hh}:{mm}:{ss}" 20 px tabular (about 98 px wide). Never on one line | 24 px on desktop becomes 20 px here | PM default, extends `H:266`; closes QC-18a |
| Ticker | Label, track, pause button at the right end inside the bar | Height 42 (the compact value of `H:151`), radius 14, thumb 26; pause 44 hit area | PM default, extends `H:270` |
| Game rails | Scroll-snap rail bleeding to both screen edges (`margin-inline: −16`, `scroll-padding-inline: 16`); no prev/next buttons | Card 120, caption 12 / 11 px, one line each | `H:420` |
| Top 10 card | Rank numeral over the poster top-left on a 48-high top scrim; status badge hidden (PR-H7); player chip top-right | Numeral 34 px in a box at most 48 wide; chip at most 58 wide, 18 high; counts of 1.000 or more are abbreviated to one comma decimal plus "K" (`12,4K`, at most 5 characters), with the full count in the accessible name, so chip and numeral never touch | `H:188`; scrim and widths PM default; closes QC-18b, QC-9c |
| Mini game | Horizontal rail of three cards; image, then one row: name and duration line stacked on the left, CTA on the right | Card 260 wide, radius 18, image 136 high (compact value of `H:155`), name 15/600, duration 12, CTA 44 high | `H:406`; sizes PM default |
| Livestream header | Line 1: title and total viewers. Line 2: provider tabs in a horizontal scroller | Tabs 36 high visually, 44 hit area, 8 gap | PM default, extends `H:293` |
| Livestream player | Full content width, `aspect-ratio: 16 / 9` (184 / 193 / 201 high). Over the video: "TRỰC TIẾP" tag and viewers top-left, mute top-right, and a bottom gradient with the session line and room title only | Mute 40 visual, 44 hit area | PM default, extends `H:294-299` (340 high on desktop) |
| Livestream round block | Below the player, not over it. Row A: phase text on the left, gold "Vào chơi" on the right. Row B: the road (ten 16 px dots, 4 gap = 196 wide) or the pot amount | "Vào chơi" 44 high, min-width 112; rows 8 apart | PM default, extends `H:300-301` |
| Livestream rooms | Horizontal rail of the three room tabs under the round block | Tab 248×72: thumb 100×56 (compact value of `H:156`), text column 124; title one line, viewers below | PM default, extends `H:302` |
| Jackpot panel | Stacked above the leaderboard (`H:408`). Head: eyebrow, total, then the "Lần nổ gần nhất" group full width under a hairline. Top 3: horizontal snap rail. Ranks 4-8: a second horizontal rail | Panel radius 18, padding 16; total Playfair 28 (`H:109`); top-3 card 240 wide = image 240×160 + 44 strip; rank numeral 44 (compact value of `H:158`); heart 40 visual, 44 hit; small card 140 wide = image 140×93 + name + amount | PM default, extends `H:308-315` |
| Leaderboard panel | Full width under the jackpot, 20 gap. The equal-height rule of `H:306` applies only when the panels sit side by side. Three equal segmented tabs; seven rows | Radius 18, padding 16; tabs 36 visual, 44 hit; row 50 high (avatar 34 + 2 × 8, `H:159`); list area fixed at 350 so a new feed row never moves the page | PM default, extends `H:318-326` |
| Sports matches | Two match cards stacked vertically (`H:422`), 10 apart; dots and pause button in one 44-high row below. Top line may wrap the status under the league name | Card radius 14, padding 10/14; odds buttons 40 high visually, 44 hit area, 8 between hit boxes; widths in §1 | `H:422`; stacking is PM default |
| Sports providers | Horizontal rail of four tiles, all the same size (no tall or wide tile) | Tile 220×140, radius 18, `object-position: left bottom`; heart 40 visual, 44 hit | `H:422`; sizes PM default |
| Genres (logged out) | Two-column grid, three rows | Tile 72 high (96 on desktop), radius 14, gap 10, label 14/600 | PM default, extends `H:353` |
| Partners | Full-bleed band, `margin-inline: −16` | Pill 42 × min 120 (compact value of `H:162`), pause button 44 at the right of the label row | PM default, extends `H:362` |
| Footer | One column: brand block, "Về chúng tôi", "Hỗ trợ", bottom bar. Link lists are open, not accordions | Padding 32/16, 24 between groups, each link row 44 high | PM default, extends `H:366`; items of `H:368` (third link), `H:370`, `H:372` (second sentence): omitted (owner standing rule 1) |

## 6. Floating buttons (`H:424`)

| Topic | Rule | Source |
|---|---|---|
| Position | One column at the right edge. Mini-game button 58 round: right 12, bottom 92 + safe area. CSKH 44 round above it, 8 apart, centred on the same axis (right 19). No "Mini game" text label on mobile | `H:424`; offsets PM default |
| Zone they occupy | x from W − 70 to W − 12; y from 202 to 92 above the viewport bottom (110 high) | derived |
| Covering no control | The pair is evaluated each time scrolling comes to rest (150 ms after the last scroll event). If the hit box of any link or button in the page intersects the zone grown by 8, the pair slides off the right edge and is `inert`; otherwise it shows. It never changes during a scroll. Both destinations stay reachable while it is tucked: mini games in section 6, support in the footer | PM default; closes QC-17 |
| Scroll rest positions | The page root has `scroll-padding-bottom: 212` (tab bar 56 + clearance 36 + zone 110 + 10), so keyboard focus and "scroll into view" never rest a control under the zone | PM default |
| First paint | The pair is rendered tucked and runs its first check after the above-the-fold data has loaded, so it never appears and then hides | PM default |
| Sheet | The mini-game sheet is a modal: left 12, right 12, bottom 82 (`H:424`), radius 18, max-height `100dvh − 56 − 82 − 24`, inner scroll. Both floating buttons are hidden while it is open; the page behind is `inert` (PR-H24) | `H:424`; rest PM default |
| Stacking order | Content, sticky header, tab bar, floating pair, sheet backdrop, sheet (lowest to highest), using the existing z-index scale | PM default |
| Gate | At 360×640, 375×812 and 390×844, with the page at rest at any scroll offset, `elementFromPoint` at the centre of every link and button returns that element or one of its descendants | QC-17 |

## 7. Tab bar (PR-H16)

Home-only variant; the existing tab bar returns on every other route (D-H2).

| # | Label | Icon (REF-ICONS) | Target | State |
|---|---|---|---|---|
| 1 | Trang chủ | `home` | `/` | `aria-current="page"`, gold |
| 2 | Livestream | `camera` (new) | `#` with `TODO(route)` — no route exists | — |
| 3 | Casino | `chip` | `/?v=casino`, the existing vertical target (`src/lib/mock/lobby.ts:35`) | — |
| 4 | Thể thao | `sports` | `/?v=sports` (`src/lib/mock/lobby.ts:37`) | Shows the bet-slip count as a `danger.500` count dot when picks exist (PR-H9) |
| 5 | Tài khoản | `account` | The target of the current tab bar's account item (`src/components/layout/BottomTabBar.tsx`); logged out: opens the existing login flow | — |

| Measure | Value | Source |
|---|---|---|
| Item | W ÷ 5 wide, 56 high; icon 22, label 10/600 on one line, 4 between them | `H:396`; PM default |
| Colour | `text.muted`; active `gold.500` | `H:247`, `H:83` |
| No route is added | Items 2-4 keep their placeholder targets until the lobby routes exist | PR-H16 |

## 8. Touch and fit checks

| Check | Expectation |
|---|---|
| Hit area | Every control ≥ 44×44 with ≥ 8 between hit boxes (PR-H21, `H:426`) |
| Horizontal overflow | No element outside a rail has a bounding box wider than the viewport at 360, 375 and 390 (`H:573`) |
| Countdown fit | The promo countdown node has `scrollWidth <= clientWidth` at 360 |
| Chip and numeral | Their boxes do not intersect on any Top-10 card |
| Thumb zone | "Nạp" stays in the header as specified (`H:394`); noted by QC-17 as outside the thumb zone and left as specified |
