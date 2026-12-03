# Home redesign handoff: architecture review (sa)

Status: proposed, 2026-11-12 · Author: sa · Shard: P3-home-review-sa-1 · Input: `docs/home-redesign/HANDOFF.md` (cited as `H:line`).
Method: every repo claim cites `path:line`; contrast figures were computed in this review with the standard relative-luminance formula; anything else is marked `assumption`. Check files under `.unlazy/*/checks/` are cited read-only; only the PM edits pins.

## 1. Verdict

1. **Not buildable as written.** The spec is coherent enough to build, but 3 of its 4 sources of truth are not on disk (H:12-19; `.unlazy/yaobet-home/task.md` Preflight), so its own acceptance line "visual diff against `screenshots/`" (H:585) cannot run, and exact sizes not in the text have no source.
2. **It contradicts binding decisions made two to seven days ago**: the Wine-Gold palette and font rules (ADR-003, D-DS1..26), the no-new-colour gate, the no-700-weight gate, the CSS census and the home pins in `I1.sh`, `boxes.json` and the 72-shot baseline. None of these is a build problem; each needs an owner or PM ruling first.
3. **Decide first, in this order:** (a) recover the package or accept text-only; (b) is the handoff palette home-only or the new brand; (c) is the new header/footer/tab bar/dock home-only or site-wide; (d) which pins the PM may re-pin. With the defaults in section 6 the build is 7 builder leases in 4 waves (section 5).

## 2. Conflict table

| # | Handoff rule | Existing decision or code | Impact | Recommended resolution |
|---|---|---|---|---|
| C1 | Palette: page `#0C0D10`, gold `#D6B97C`, emerald live `#3FB58A` (H:71-93) | Wine-Gold is the default: `--canvas` → `#1C1A17`, gold-500 `#D4AF5A` (`src/styles/tokens.css:47,53,143`); D-DS4 (`docs/design/DS-WINE-GOLD-REVIEW.md:54`); D-DS2 "no new hex" (`:52`) enforced by `.unlazy/yaobet-ds/checks/newhex.sh:2-4` | Every handoff colour is a new value; `newhex.sh` fails on the first line added | Scoped theme, not replacement (ADR-004 a). One owner-approved `newhex` allow-list extension, like D-DS5 (`DS-WINE-GOLD-REVIEW.md:58`) |
| C2 | Fonts: Playfair + Be Vietnam Pro at 400-700, rank numeral 800 (H:99-100, 188) | Both faces are already self-hosted, 400/500/600 only (`src/app/layout.tsx:42-47,96-101`); the gate fails on any 700/800 face (`.unlazy/yaobet-ds/checks/fonts.sh:27-29`); no 700 file exists (`src/app/fonts/be-vietnam-pro/`) | Fonts are a subset of what ships, so no new family. Weight 700/800 would synthesize or fail the gate | Map 700/800 → 600, the ADR-003 precedent (`docs/design/ADR-003-wine-gold.md:59`). Adding real 700 files is a new asset plus a `fonts.sh` pin: owner call |
| C3 | Playfair for section titles at 20-24 px and mobile hero heading at 20 px (H:106-107, 417) | Playfair never below 26 px at 375 (R9, `DS-WINE-GOLD-REVIEW.md:102`); "Playfair stops at h1" (`src/styles/typography.css:10-11`); h2-h6 use the body face (`:50-57`) | Direct rule conflict on every section header | Owner ruling. Default: honour the handoff inside the home scope only, by class (`--type-*` role tokens), leaving `typography.css` element rules untouched |
| C4 | Tabular numerals in the UI face; jackpot total in Playfair 600 (H:102, 109) | Numerals use Inter (`src/styles/typography.css:104-109`; D-DS3) | Two numeral faces on one site; `assumption`: the subsetted Playfair file may lack `tnum`, so a ticking total would jitter | Keep Inter for every changing number via `[data-numeric]`; Playfair only for static display text. Verify `tnum` before any exception |
| C5 | Money in gold: `gold.amount` for jackpot, RTP, ticker wins, leaderboard (H:86, 272, 314) | "Money is never gold" (`docs/design/TOKENS.md:117`); one named exception, the jackpot figure (D-DS25, `DS-WINE-GOLD-REVIEW.md:89`) | Ticker and leaderboard amounts break the rule | PM ruling; default: jackpot gold (already allowed), ticker and leaderboard amounts ivory |
| C6 | Odds ▲ `#7FD9B2` / ▼ `#F0937A` (H:90, 93, 342) | `--odds-up: var(--win)`, `--odds-down: var(--loss)` (`src/styles/tokens.css:414-415`), luminance-matched within 5% (`docs/design/TOKENS.md:116`) | The handoff pair differs by 28.9% in relative luminance (0.574 vs 0.408, computed) | Keep the existing `--odds-up|down` tokens on home; glyphs ▲/▼ stay |
| C7 | Token namespace: "turn every hex into tokens" (H:30) with dotted names (`bg.page`, `gold.500`) | Alias strategy: keep every existing name, primitives only in `tokens.css` `:root`, components never read primitives (`ADR-003-wine-gold.md:54-56`; `tier.sh:2-4`); literals banned outside the 3 definition files (`.unlazy/yaobet-ds/checks/hex.sh:2-3`) | A second parallel namespace would bypass the tier rule; a global re-point would undo Wine-Gold on every other route | ADR-004 a: primitives `--hm-*` + a scoped re-point of the existing semantic names. All `rgba()` in H (e.g. H:121, 199, 207, 214) become tokens or `color-mix(in srgb, …)` (`docs/rebuild/ADR-002.md:32`) |
| C8 | "Home page only" (H:40) but it specifies header, footer, tab bar and floating dock (H:233-247, 365-386, 393-398) | The shell is rendered once by the root layout for all routes (`src/app/layout.tsx:293-294`; `src/components/layout/ShellChrome.tsx:59-80`) | "Home only" leaks: either all 72 shots change, or the chrome differs between `/` and every other route | Owner ruling (Q3). Technical default: home-only chrome variant chosen by pathname, the pattern already used at `src/components/layout/QuickActionRail.tsx:35,155` and `BottomTabBar.tsx:35-41` |
| C9 | Mobile tab bar: Trang chủ · Livestream · Casino · Thể thao · Tài khoản (H:396) | Trang chủ · Khuyến mãi · NẠP · Ví · Tài khoản, one-tap deposit (`src/components/layout/BottomTabBar.tsx:3-5`); no livestream or mini-game vertical exists (`src/lib/mock/lobby.ts:34-42`) | A tab bar that changes when leaving `/` is a navigation defect; two of five targets have no route | Keep the existing tab bar in phase 1; record as an open item. Do not add routes (H:52 allows `#` + `TODO(route)`; `verify-routes` pins 43 URLs, `docs/rebuild/ADR-002.md:104`) |
| C10 | Header: blur `rgba(12,13,16,.9)` + `backdrop-filter` (H:121), search pill, wallet popover (H:236-238) | Header is opaque by decision (`src/styles/tokens.css:289`; `src/styles/areas/shell.css:349-353`; D-DS26, `DS-WINE-GOLD-REVIEW.md:90`); the balance chip is a link (`src/components/layout/Header.tsx:70`); `backdrop-blur-*` utilities are banned (`scripts/rebuild-rules.mjs:22`) | New components plus a reversal of the opaque-header rule | Blur allowed only in the home chrome partial as plain CSS; search pill renders as a link to the existing lobby (search results are out of scope, H:52) |
| C11 | Floating dock: mini-game launcher + CSKH / Tải app / Lên đầu (H:374-384) | `QuickActionRail` is global, with promo and jackpot cards (`src/components/layout/QuickActionRail.tsx:11-19`; `layout.tsx:294`); `I1.sh:31-33` pins its strings on `/` | Two docks on `/` unless one is suppressed | Add `/` to the suppressed set (`QuickActionRail.tsx:35`); home renders its own dock. PM re-pins `I1.sh:31-33` |
| C12 | Right rail removed: jackpot and leaderboard become an in-page section (H:305-326) | Home renders `RightRail` at ≥ 1240 (`src/app/page.tsx:101`; `shell.css:2135`); pinned by `boxes.json` `rightRail` and `I1.sh:34` | Box and string pins fail by design | Drop the rail on `/`; PM re-pins both, logged before → after |
| C13 | Breakpoints: mobile 360-767, tablet 768-1023 = desktop layout, desktop ≥ 1024, container 1280 (H:44-50, 119) | Header already splits at 768 (`shell.css:611,636`); but home frame is 1424 (`tokens.css:291`; `home.css:656`), grid ladder 768/992/1424 (`home.css:731`), dock at 1024 (`QuickActionRail.tsx:6`), rail at 1240. Gates measure 375/768/1024/1440 (`scripts/box-check.mjs:16`) and shoot 375/1440 (`scripts/capture-shots.mjs:17`); project floor is 375 (`CLAUDE.md:22`) | 768 agrees. 1280 vs 1424 and 390 vs 375 do not; 360 is a new floor | Home scope uses 768 and 1024 only, written `min-[768px]:` / `min-[1024px]:` (`ADR-002.md:37`); a home-only `--home-container: 1280px`. Keep gate widths; add 360 and 390 to the home acceptance run only |
| C14 | Density "switched by a flag" (H:48, 140-163) incl. header and footer rows (H:145-146, 163) | No density concept exists; header height is a locked token (`scripts/token-lint.mjs:39`; `tokens.css:286-287`) | Header density sits outside the page subtree | ADR-004 b |
| C15 | New files and new CSS | Census pins exactly 21 CSS files (`ADR-002.md:19`; `census.sh:7`); "no file the original does not have" (`ADR-002.md:52`); token count 320 and theme keys 143 are pinned (`F1.sh:7,12`) | Every new component file and token breaks a pin | PM ruling that D1/PR-33 parity no longer binds the home area (parity is already retired for pixels, D-DS1); PM re-pins `F1.sh:7,12` and, if approved, the census (section 5) |
| C16 | One-line ellipsis captions, "never line-clamp" (H:187) | Ellipsis clipping is a QC defect class L-16 (`CLAUDE.md:21`); "Vietnamese labels never truncate" (`docs/design/TOKENS.md:121`) | frontend-qc fails what the handoff mandates | PM ruling naming this a home exception; the full name must also be exposed without hover (section 4, A2) |
| C17 | Mock cadences: player counts on a 1 s wave, a win every 4 s, jackpots rising each second (H:434-441) | "No fabricated activity" (`CLAUDE.md:22`); home omits the stats strip for that reason (`src/app/page.tsx:69-71`); the dock jackpot is "never animated" (`QuickActionRail.tsx:14-15`) | Phase 1 has no backend (`CLAUDE.md:3`), so every live figure would be invented motion | PM ruling. Technical default: mock feeds are deterministic, replayed from fixtures, and off unless `source.live === true` |
| C18 | Home gates | Grid pin `section[aria-label="Trò chơi"]` with column counts (`scripts/box-check.mjs:20-25`); 72-file baseline with 4 home files (`.unlazy/yaobet-ds/checks/baseline.sha256`); masks cover only timers (`shot-masks.json` selectors); auth flow needs the dev toggle on `/` (`capture-shots.mjs:24`; `page.tsx:75`) | The grid no longer exists; 4 shots (home-only) or 72 (site-wide) must be re-baselined | Keep `DevAuthToggle`. PM removes the grid pin, re-pins shell boxes on `/`, adds `[data-live]` to the masks, re-baselines after designer + frontend-qc review (the D-DS1 procedure) |

## 3. ADR-004 proposal: home redesign architecture

```yaml
adr:
  id: ADR-004
  title: Home redesign as a scoped theme on the alias token system
  status: proposed
  date: 2026-11-12
  yagni_rung_selected: "1 for tokens (config), 2-5 for behaviour (platform CSS, React built-ins, local modules < 100 lines); rung 6 rejected: no new dependency (H:34, package.json dependencies = next, react, react-dom)"
  context: "Handoff palette, density and live behaviour vs ADR-003 alias tokens, shared shell (layout.tsx:293-294) and pinned gates (section 2)"
  decision: "a-f below, each at its default"
  consequences: {positive: "every other route stays byte-stable; one revert restores Wine-Gold on /", negative: "two looks coexist until the owner rules on site-wide roll-out; several pin edits by the PM (Q5)", neutral: "old home components are deleted (only src/app/page.tsx:45 imports them)"}
  alternatives_considered: "see tradeoffs"
```

**(a) Token strategy.**

```yaml
tradeoffs:
  - option: A1 scoped theme (default)
    yagni_rung: 1
    how: "handoff values as --hm-* primitives in the tokens.css :root; one block `:root:has([data-skin='home'])` in themes.css re-points the existing semantic names (--canvas, --surface*, --text-*, --border, --brand-accent*, --header-bg); new component tokens (--home-*, --live-*, --badge-*) read semantic names only"
    pros: [existing primitives (.ui-btn-primary, Skeleton, Modal) re-skin on / with no edit, portals and <body> are inside the scope, SSR-correct with no script, tier rule and token-lint hold (themes.css is a definition file, scripts/token-lint.mjs:61)]
    cons: [":has() on :root is re-evaluated on DOM insertions (low cost; assumption until profiled)", newhex and F1 pins change once]
    blast_radius: "3 style files; 0 other routes"
    risk: low
  - option: A2 global replacement of Wine-Gold values
    yagni_rung: 1
    pros: [one look site-wide]
    cons: [reverses D-DS4 and D-DS26, all 72 shots and the contrast pairs re-run, every other route changes without a design review]
    risk: high
  - option: A3 home-only names read only by home.css, no semantic re-point
    yagni_rung: 5
    pros: [zero coupling]
    cons: [shared primitives stay Wine-Gold on a #0C0D10 page, so every button and popover is duplicated]
    risk: medium
```

**(b) Density.** Default: `data-density="default|compact"` on the home root, set by the server page from one adapter call `getHomeDensity()`; a dev-only `?density=compact` override for QA shots. The H:142-163 table becomes `--home-*` custom properties declared once in `tokens.css` (default values), overridden in one block `:root:has([data-density="compact"])`, and by one `@media (max-width: 767px)` block for the mobile column. Components read the variables only; no component branches on density in JS. Alternative rejected: a React context plus class switches (re-renders, two sources of truth). Compact row count stays undecided in the spec (H:165): the adapter returns the count, the layout does not hard-code it.

**(c) Shared 1 s clock.** Default: one module store `src/lib/home/clock.ts` (rung 5): a single `setInterval(1000)` that starts on the first subscriber, stops on the last, and stops on `visibilitychange` hidden; `getSnapshot()` returns the integer epoch second; `getServerSnapshot()` returns `null`. Only leaf components (`<CountdownText>`, `<LiveNumber>`, `<RelativeTime>`) call `useSyncExternalStore`; each renders one text node, so a tick re-renders only those leaves and no section. The `null` server snapshot renders a fixed-width placeholder, which avoids the hydration mismatch that any server-rendered "05:59:12" would cause; `QuickActionRail.tsx:69-72` documents the same pattern. Every ticking leaf carries `data-live` for the shot masks. Alternatives: context + state at a provider (re-renders every consumer subtree; rejected); imperative `textContent` writes from refs (zero renders but bypasses React; reserve for the jackpot tween if profiling demands). The existing `ui/Countdown` runs one interval per instance (`src/ui/Countdown/Countdown.tsx:70`) and is left untouched; migrating it onto the store is a follow-up.

**(d) Data layer.** Default: `src/lib/home/types.ts` holds the H:455-504 contracts, renamed where they collide (`Jackpot`, `LeaderRow` exist with other shapes at `src/lib/types.ts:288,294`; `Badge` is a UI component, `src/ui/index.ts:19` → `HomeJackpot`, `HomeLeaderRow`, `GameBadge`). `src/lib/home/source.ts` declares `interface HomeDataSource` (one async method per section, each returning the existing `Envelope<T>`, `src/lib/types.ts:77`, plus `subscribe(topic, cb): () => void` for live topics); `src/lib/home/mock/*` implements it; `src/lib/home/index.ts` exports the bound instance. This keeps the repo convention "replace bodies, not call sites" (`src/lib/mock/index.ts:4-6`). `badgeOf` lives in `src/lib/home/badge.ts`: a pure function over `{isNew, isHot, hasJackpot}` returning `GameBadge | null` in the order new > hot > jackpot (H:201), with type-only imports so `node` can run it directly. Alternative: add `getHomeX()` functions to `src/lib/mock` (rung 3, smaller, but no seam for live topics and it grows a 560-line shared `types.ts`).

**(e) Carousel and marquee, no dependency.** `Rail`: compose the existing `Scroller` primitive (scroll-snap, edge fades; `src/ui/Scroller/Scroller.tsx:2-5`) and add prev/next buttons. Hero: transform track exactly as H:253 (its maths, opacity and easing are defined for it), driven by `useAutoCarousel`, which also adds pointer swipe (section 4, D3). Matches: index swap with the H:134 enter animation, no track. Marquees: one CSS `@keyframes` to `translateX(-50%)` over a duplicated list (second copy `aria-hidden`), paused by `:hover`, `:focus-within`, a visible pause button, and a `data-offscreen` flag from one `IntersectionObserver`. Autoplay timing is a JS timeout in the hook, never `animationend`: the global reduced-motion rule forces `animation-duration: 0.001ms` (`src/styles/motion.css:31-38`), which would make an event-driven carousel spin. Keyframe names must be unique and live in the area partial (`ADR-002.md:90`).

**(f) Server/client split.** `src/app/page.tsx` stays an async Server Component (`:47`). Sections are Server Components that render static markup from adapter data; client islands are only: hero slider, rail buttons, ticking leaves, leaderboard tabs, match carousel + odds, livestream panel, popovers/dock, and an `AuthGate`. Auth is client memory (`src/lib/auth/session.tsx:44`), so the server cannot pick [in]/[out]: the server renders both variants as slots and `AuthGate` shows one, as today (`page.tsx:22-23`). "Lazy-load below Chơi tiếp" (H:507) maps to one `<Suspense>` per below-fold section with a skeleton fallback, plus `content-visibility: auto` and lazy images; scroll-triggered fetching needs an API and is deferred. The bet-slip count shared by the sports section and the header pill (H:242, 343) is a second module store, not a context.

## 4. Technical spec defects

**Contradictions**
- D1. Notification count is red in the token table (H:91) and gold in the header spec (H:240).
- D2. "Never use emerald for anything that isn't live" (H:95) vs emerald wagering bar (H:238), bet-slip pill (H:242), tournament gradient (H:266) and odds-up (H:90). "Gold is for primary actions only" (H:83, 95) vs gold eyebrows, chips, active borders, avatar ring, selected odds, Mới badge (H:112, 197, 208, 241, 293, 341).
- D3. "CSS scroll-snap covers every carousel" (H:34) vs a hero built on a translated track (H:253). A translated track has no native touch swipe and none is specified for mobile (H:414-418).
- D4. Minimum hit target 44 px (H:215, 426) vs 40 px tile icon buttons and hearts (H:214, 313), 36 px provider tabs (H:293), 34 px compact odds buttons (H:161).
- D5. RTP shown with one decimal `RTP 97,0%` (H:208) and two `96,95%` (H:447) for a contract value `96.95` (H:465). Odds are spoken as `0.86` (H:520) while every other number uses the comma; the repo formatter emits a dot (`src/lib/format.ts:41-43`).
- D6. `MiniGame.ctaLabel` comes from data (H:503) but the label depends on auth (H:287). `LiveRoom.road` is typed `T|X|C|L` (H:504) but one room shows a pot amount instead (H:301). "tổng 8 hũ" is literal copy (H:309) while the contract has `activeCount` (H:487).
- D7. Acceptance says "exactly two single lines" per caption (H:575) while the Top-10 rank shares the caption row on desktop and moves onto the poster on mobile (H:188).

**Underspecified maths and layout**
- M1. Hero step: slide `100% − 56px`, gap 16, step `100% − 40px` (H:253) is consistent only if the track's own width equals the viewport of the slider; say so. The mobile step `100% − 54px` (H:416) holds only with left padding and no right padding. Neither states what happens after the last slide (wrap, rewind or clone); a 5 → 1 rewind at 0.75 s crosses four slides.
- M2. Rows: 6 default cards fit the 1216 px content width (6 × 188 + 5 × 16 = 1208); 7 compact cards leave 94 px (7 × 150 + 6 × 12 = 1122), the gap H:165 mentions; the contract fixes Top 10 at "exactly 10" (H:471), so "about 9 per row" is undefined for it.
- M3. Dock overlap at 1440 is real by the spec's own numbers: content ends at x = 1360, a 68 px button at right 20 starts at 1352 (H:386). The fix is left open.
- M4. "Tablet uses the desktop layout" (H:50): the two-row header (420 px search, wallet, deposit, bell, avatar, 8 icon items + 3 links) has no overflow rule at 768.
- M5. Equal-height panels (H:306) are defined only side by side; nothing is said once they wrap. Seven leaderboard rows with `space-between` (H:321) plus a feed that inserts a row every 4 s (H:326) needs a rule to drop the oldest.
- M6. Player-count smoothing "about 3% per tick" (H:277) has no tween duration; "poll ≥ 15 s" (H:436) with a 1 s display tick needs an interpolation rule and a floor for small counts.

**Missing states and contracts**
- S1. No loading, error, empty or stale state for any section except an empty Chơi tiếp (H:281). The project requires skeleton, error and "tạm dừng" for money (`CLAUDE.md:22`) and already models them (`src/lib/types.ts:58-77`). The contracts carry no `asOf`/`sourcedAt`, so staleness cannot be computed.
- S2. No contracts for: win-ticker items, the tournament card, personal offers, genre tiles, sports provider tiles, partners, the wallet popover, notification count, bet slip.
- S3. Countdowns "from a server `endsAt`" (H:435) need a server-now value to correct client clock skew; none is in the contracts. No rule for what a card shows at zero; the existing component halts with a label (`src/ui/Countdown/Countdown.tsx:83-88`).
- S4. `HeroSlide.background` is a free string (H:483): raw CSS from a CMS bypasses the token gates. Use an enumerated key. `league.color`, `Team.color` (H:493, 500) are raw colours: hex literals inside mock `.ts` files fail `hex.sh` (`:2-3`), so mock colours must be token keys.
- S5. `GameSummary.category` (H:461) has no value for sports, cockfight or arcade, which exist as verticals (`src/lib/mock/lobby.ts:36-42`); the CTA label rule (H:189) depends on it.

**Performance risks**
- P1. Two infinite marquees with duplicated lists and edge masks (H:132-133, 272, 362) composite continuously; nothing pauses them off-screen.
- P2. A blurred sticky header (H:121) re-filters on every scroll frame over animated content; it is the costliest single rule in the spec on low-end phones (`assumption`, to be profiled).
- P3. Per-second updates: 10 player chips, 8 pots and a total, 5 or more countdowns, the round timer, relative times. Safe only with leaf subscriptions (ADR-004 c).
- P4. Poster hover scale + sheen on every card of five rails (H:129): promote layers on hover only. No LCP rule: slide 1 must be eager with high priority, all other art lazy (H:538 covers only "below the fold").

**Accessibility gaps**
- A1. Marquees and autoplay pause on hover and focus only (H:132-134, 222): touch and keyboard users need a visible pause control.
- A2. The `title` attribute as the only access to a truncated name (H:182) does not work on touch or for keyboard users.
- A3. The card is "reachable as a whole" and also contains a CTA button (H:180, 190): define one interactive element per card or it nests controls. The hover-only CTA has no touch equivalent.
- A4. Inactive slides at opacity 0.45 (H:255) stay focusable; they need `inert`. Rail prev/next appear on hover only (H:218).
- A5. Popovers are asked to trap focus (H:584) while being non-modal popovers (H:384): pick dialog-modal or disclosure semantics.
- A6. Contrast, computed: body pairs pass (`#A8A296` 7.66:1 on page, `#8F897E` 4.76:1 on `bg.raised`); the desktop rank numeral `#6E6A62` is 3.61:1 on the page (large text only); the ghost-button edge `#3A3D44` is 1.79:1 and card border `#2A2D33` 1.41:1 on the page, so neither can be the only boundary of a control.
- A7. "Lighthouse a11y ≥ 95" (H:584) has no tool in the repo (`package.json` devDependencies); it needs a dependency approval or a substitute gate.

## 5. File plan and leases

Assumes Q1-Q5 at their defaults. `src/styles/areas/home.css` is one file by census; to keep leases disjoint the plan asks the PM to approve two more partials (census 21 → 23). If refused, waves 2 and 3 run their two leases one after the other.

| Wave | Lease (globs) | Content | Verification |
|---|---|---|---|
| 0 (PM) | check pins only | rulings Q1-Q8; re-pin `newhex`, `F1.sh:7,12`, census, `I1.sh:31-35`, `boxes.json`, masks | `npm run lint:tokens` |
| 1 | **A tokens**: `src/styles/{tokens,themes,tw-theme}.css`, `src/app/globals.css`, new empty `src/styles/areas/home-{chrome,panels}.css` | `--hm-*`, scoped theme, `--home-*` density sets, theme keys, two import lines | `npm run lint:tokens && npm run lint:classes && bash .unlazy/yaobet-ds/checks/tier.sh` |
| 1 | **B data**: `src/lib/home/**` | types, `HomeDataSource`, mocks, `badgeOf`, clock and bet-slip stores, formatters, home copy | `npx tsc --noEmit && node --input-type=module -e "const {badgeOf}=await import('./src/lib/home/badge.ts'); if (badgeOf({isNew:true,isHot:true,hasJackpot:true})!=='new') process.exit(1)" && bash .unlazy/yaobet-ds/checks/hex.sh src/lib/home` |
| 2 | **C primitives**: `src/components/home/primitives/**`, `src/components/home/hooks/**`, `src/styles/areas/home.css` | SectionHeader, GameCard, badge, chip, Rail, `useAutoCarousel`, ticking leaves; old home rules removed | `npm run lint && npx tsc --noEmit && node scripts/rebuild-rules.mjs src/components/home src/styles/areas/home.css` |
| 2 | **D chrome**: `src/components/home/chrome/**`, `src/styles/areas/home-chrome.css`, `src/components/layout/{ShellChrome,QuickActionRail}.tsx` | home header, wallet popover, footer, dock; pathname switch | `npm run lint && npx tsc --noEmit && node scripts/with-dev-server.mjs --port 3151 -- node scripts/auth-flow.mjs` |
| 3 | **E above the fold**: `src/components/home/sections/{hero,promos,ticker,rails}/**`, `src/styles/areas/home.css` (passes from C) | H:249-281, 355-358 | `npm run lint && npx tsc --noEmit && npm run lint:rules && npm run lint:classes` |
| 3 | **F panels**: `src/components/home/sections/{minigames,livestream,jackpot,sports,genres,partners}/**`, `src/styles/areas/home-panels.css` | H:283-363 | same as E |
| 4 | **G integration** (alone): `src/app/{page,loading}.tsx`, `src/components/home/index.ts`, the six old `src/components/home/*.tsx` band files | composition, Suspense boundaries, deletions, mobile pass | `npm run lint && npx tsc --noEmit && npm run build && bash .unlazy/yaobet-ds/checks/hex.sh && bash .unlazy/yaobet-ds/checks/fonts.sh`, then routes, boxes and new shots through `with-dev-server.mjs` |

Never in a builder lease: `scripts/**`, `.unlazy/**`, `src/ui/**`, `src/styles/areas/shell.css`, `src/lib/{types,format,i18n}.ts`, `src/app/layout.tsx`.

## 6. Risks and open questions for the owner

| # | Question | Recommended default |
|---|---|---|
| Q1 | The package folders are missing. Supply them, or build from text? | Supply them. Without them: build from text, and the H:585 visual diff is replaced by designer + frontend-qc review of new captures (D-DS1 procedure) |
| Q2 | Is the handoff palette home-only or the new site brand? | Home-only scoped theme (ADR-004 a, A1); site-wide roll-out is a later, separate decision |
| Q3 | Header, footer and dock: home-only variant or site-wide? Mobile tab bar: replace? | Home-only header/footer/dock; keep the existing tab bar and its deposit action |
| Q4 | Weight 700/800 and Playfair below 26 px: follow the handoff or the Wine-Gold rules? | 700/800 → 600 (no new font files); Playfair at handoff sizes inside the home scope only; Inter stays for changing numbers |
| Q5 | May the PM re-pin `newhex`, `F1.sh:7,12`, the census (+2 partials), `I1.sh:31-35`, `boxes.json`, the masks and the 4 home baseline files, and lift file parity for the home area? | Yes, at the pin only, logged before → after, as in D-DS6/9/14 |
| Q6 | Mock live motion (counts, wins, jackpots) in a build with no backend? | Deterministic fixture replay behind a `live` flag, default on in dev and off in captures; countdowns to a real `endsAt` always run |
| Q7 | Which rule wins where the handoff breaks a standing rule: gold money in ticker/leaderboard, one-line ellipsis, odds colours, sub-44 px targets? | Standing rules win except the ellipsis (handoff, with the full name exposed) and jackpot gold; raise every control to 44 px |
| Q8 | Density: who sets it, and the compact row count? | Server flag from the adapter, default density ships; compact is built and reachable by a dev query only until the PM decides H:165 |

Residual risks: (1) text-only sizing drifts from the lost prototype; (2) `:has()` scoping cost is unmeasured; (3) two looks across `/` and other routes until Q2/Q3 are revisited; (4) each re-pin weakens a gate if not logged; (5) the Playfair `tnum` assumption in C4 is unverified.
