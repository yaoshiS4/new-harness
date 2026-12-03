# Home redesign — codebase map (frontend-explorer)

Recorded by the PM on 2026-11-12 from the `frontend-explorer` return (shard `P3-home-review-explore-1`, read-only, direct reads and `rg`; CodeGraph not used). Not inspected: the shot reference-image location and `shot-masks.json`.

## 1. Home composition and shell

- `src/app/page.tsx:47-108` is an async Server Component: `Promise.all` of 8 mock fetches (:58-67), then `DevAuthToggle` (:75), `HeroBand` (:83), `CategoryLauncher` (:88), `StatsBar` (:91, always `absent`), `ProviderGameGrid` (:94), `SportsLifestyle` (:97), `RightRail` (:101, desktop from 1240px).
- Not present today: ticker, Top 10, rails, mini games, livestream, partner strip (`page.tsx:15-17` says no partner band by design).
- The shell is shared by every route: `src/app/layout.tsx:285-298` renders `<Providers><AppShell footer={<Footer/>}>` plus `<QuickActionRail/>`; `AppShell.tsx:32-46` renders the client `ShellChrome.tsx:57-90` (Header, main, CategorySheet, BottomTabBar, AuthModal, footer slot).
- Blast radius: Header, Footer, BottomTabBar or QuickActionRail changes touch all 28 routes in `scripts/capture-shots.mjs:12-17`. `RightRail` is home only.
- CSS: `src/styles/areas/shell.css` (2141 lines), `src/styles/areas/home.css` (1152 lines).

## 2. Tokens

- Layers: raw `--wg-*` ramps and semantic aliases in `src/styles/tokens.css` (GROUP A locked; `--wg-color-*` :40-74, aliases :130-200); Tailwind v4 mapping in `src/styles/tw-theme.css:2-60` (`--*: initial`, so only mapped names exist); overrides in `themes.css`, `brands.css`.
- Current values: `--canvas` #1C1A17, `--surface` #26221D, `--surface-2` #2E2A24, `--surface-3` #38332C, `--border` #3A352E, `--text-hi` #F4EFE6, `--text` #B8B0A3, `--text-mid` #9A9387, gold-500 #D4AF5A (400 #E0BC6A, 300 #E8C877), `--win` #4CC38F, `--loss` #F2968E, `--error` #EF7B71. No equivalent of the handoff danger #C9363B. A wine ramp exists; the handoff has none.
- Fonts: `layout.tsx:42-147` self-hosts Be Vietnam Pro 400/500/600 and Playfair Display (one latin file declared 400/500/600); Inter is the numeric face (:150-201, `tokens.css:79`); Montserrat for the emerald brand (:205-255). No weight 700 is loaded (`--weight-bold` aliases 600).
- Radius tokens are 4/8/999 only (`tokens.css:110-112,263-267`); spacing 4/8/12/16/24/32/48; motion `--dur-*`/`--ease-*` (`motion.css:15-17` zeroes them under reduced motion); layout `--header-h` 72, `--frame-w` 1424, `--rail-w` 304, `--bottombar-h` 56, `--tap-min` 44 (`tokens.css:286-326`).
- Switches: `[data-theme="obsidian"]` exists (`themes.css:16`) but is not set; `[data-brand="yaobet"]` on `<html>` (`layout.tsx:287`); no density switch.

## 3. Reuse map

| Handoff item | Closest existing | Verdict |
|---|---|---|
| SectionHeader | none | create |
| GameCard | `src/ui/Tile/Tile.tsx:33` | extend or create |
| Badge | `src/ui/Badge/Badge.tsx:26` | extend, add `badgeOf` |
| Data chip | `src/ui/Pill/Pill.tsx:21` | extend |
| Buttons | `src/ui/Button/Button.tsx:32` | reuse and extend |
| Rail | `src/ui/Scroller/Scroller.tsx:29` | extend (snap, prev/next) |
| AutoCarousel | inline timer `HeroBand.tsx:56-76` | extract to hook; add visibility pause |
| Shared 1 s clock | none (`src/ui/Countdown/Countdown.tsx:70` is per instance) | create |
| Popover/dialog | `src/ui/Dropdown/Dropdown.tsx:45`, `Modal.tsx:35`, `Sheet.tsx:33`, `layout/_internal/Overlay.tsx:41`, `useFocusTrap.ts:30` | reuse |
| Marquee | none | create |
| Money | `src/ui/MoneyValue/MoneyValue.tsx:36`, `Odometer.tsx:30` | reuse |
| Reduced motion | `layout/_internal/usePrefersReducedMotion.ts:11` | reuse |

## 4. Data layer

- Home reads async mocks from `src/lib/mock/index.ts` returning `Envelope<T>` (`src/lib/types.ts`) with live, stale, absent and error states: `getPromos` (`mock/promos.ts:41`), `getProviders`/`getGames` (`mock/games.ts:71,75`), `getJackpot`, `getLeaderboard`, `getSportsMatches`, `getLiveMatch` (`mock/lobby.ts:51,95,121,244`).
- `GameTile` is `{id, name, imageSrc, provider}` (`types.ts:265`); `Jackpot` is a single pool (:288). No win-feed, livestream, mini-game or tournament types. No adapter interface for the home (only `src/lib/collection` has ports).
- Auth is a mock client context: `src/lib/auth/session.tsx:25-74` (`useAuth()`, `cycleDevState`), `DevAuthToggle.tsx:24`, `guard.ts:29-48`. "[in]-only" sections need client components or an auth-aware wrapper.
- `src/lib/format.ts:27-30` `formatVnd` already gives `1.234.567 ₫`; `formatPercent(value, dp)` at :41-56 (comma decimal unverified).
- i18n: one catalog `src/lib/i18n.ts` (`vi`, 691 lines). Components must not hard-code Vietnamese strings.

## 5. Gates that pin the look

- `scripts/token-lint.mjs` (`npm run lint:tokens`): A1 `[data-brand]` blocks declare only `--brand-*`; A2 components may not read raw ramps; A3 `--focus-ring`, `--win`, `--loss`, `--error` are standalone literals; GROUP_A_EXACT denylist (:34-47) locks `--canvas` through `--radius-*`, `--header-h` etc. A new palette must re-point the names in `tokens.css` or add new non-locked names.
- `scripts/rebuild-rules.mjs` (`npm run lint:rules`) bans in class strings: `sm:/md:/lg:/xl:/2xl:`, `max-[`, `scale|rotate|translate|skew`, `bg-(--x)`, gradients, `/NN` opacity, shadow/ring/blur, `rounded-full`, transition utilities, `divide-`, `grid-cols-N`, `!important`; plan tags and legal terms in comments. In `src/styles/areas/*.css` it bans `@utility/@apply/@theme/@layer/@import`; `@keyframes` names must be unique. So gradients, hover scale, marquee, sheen and radii must be plain CSS under `src/styles/areas/`.
- `scripts/tw-unknown-classes.mjs` flags class tokens that compile to no CSS.
- `scripts/shot-diff.mjs:16` expects 72 shots (28 routes + 8 guest routes, at 375 and 1440; `capture-shots.mjs:12-20`). The capture script depends on `DevAuthToggle`'s aria-label and class names (`capture-shots.mjs:22-39`) and on `.unlazy/yaobet-rebuild/checks/shot-masks.json`.
- Also `box-check.mjs`, `verify-routes.mjs`, and `npm run lint && npx tsc --noEmit && npm run build`.

## 6. Assets

- Usable stand-ins in `public/assets`: three hero banners (`banners/`), landscape casino art (`casino/mg_*`, `sunwin_taixiu-live-landscape.png`, `keno_vietlott.png`), sports tiles (`sports/saba-sports.png`, `k-sports.png`, `e-vitualsports.png`, `Betgming_football_grid.png`).
- Nothing exists for: 4:5 game posters (only `placeholders/poster.svg`), 3:2 jackpot art, gacha/scratch/wheel art, partner logos, composed-hero PNG art, crests, genre tiles, a BTi tile. `public/assets/README.md` says no third-party art enters the repo.

## 7. Conflicts

- Breakpoints: handoff 360-767 / 1024+ / max 1280 vs codebase 768 (`shell.css:611`), 1024 (:623, :1502), 1240 (RightRail), `--frame-w` 1424; shots at 375, handoff reference 390.
- Header today: two-tier, six icon-over-label links (`Header.tsx:57-63`), wallet is a plain link to `/vi-tien` (`Header.tsx:70`); no search pill, no wallet popover.
- Nav: verticals fixture uses `/?v=casino` placeholders (`mock/lobby.ts:34-42`); no Livestream or Mini game entries; extra Đá gà, Bàn chơi, Game nhanh.
- Icons: `src/ui/Icon/Icon.tsx:16-63` has 40 glyphs; missing camera, mini-game, bell, heart, flame, sparkle, person, volume/mute, QR, headset.
- Bottom tab bar today: Home, Khuyến mãi, Nạp, Ví, Tài khoản (`BottomTabBar.tsx:6-54`). No app banner.
- `QuickActionRail.tsx` (430 lines) is already a fixed right rail on all routes; the shell reserves its column from 1024px (`shell.css:1490-1502`).
- Footer §4.12 vs owner standing rule 1; "no fabricated activity" vs ticker, live counts and ticking jackpots on mock data.
- No carousel dependency in `package.json`.
