# ADR-005 — Site-wide re-skin: one chrome, the home palette as the site default, home patterns on every page

Status: accepted, 2026-12-02 (site GATES S35; owner approved the screenshots at S33). Proposed 2026-11-15 by `sa` under owner decision D-S3 (`docs/sitewide-reskin/DECISIONS.md:17`). Plan gate: `critical-planner` APPROVE WITH DIRECTIVES (`.unlazy/yaobet-site/CP-DIRECTIVES.md`), applied in v2 (directive trace: `PLAN.md` §11).
Supersedes ADR-004 §7 ("chrome renders on `/` only") and ADR-004's rejected option "replacing Wine-Gold values globally". Amends ADR-003 §3.5: `:root` carries the home palette, not Wine-Gold. ADR-003 §3.1 (no token name is deleted or renamed) and §3.3 (tier rule) stay.
Plan and gates: `.unlazy/yaobet-site/PLAN.md`, `.unlazy/yaobet-site/GATES.md`.

Evidence prefix `W:` = worktree `.claude/worktrees/home-int`, branch `site-reskin` at `6a10af8` (read only). `S:` = the session scratch dir (explorer maps `S0-E1..E3`).

## 1. Context

- Two chromes today. `W:src/components/layout/ShellChrome.tsx:62-69` renders `<HomeChrome>` when `usePathname() === "/"`, else the old `Header` (:73), the `main` plus `rightRail` slot (:79-82), `footer` (:84), `CategorySheet` (:87), `BottomTabBar` (:94). `W:src/app/layout.tsx:293-294` mounts `<AppShell footer={<Footer />}>` and `<QuickActionRail />`.
- The home palette is a scoped theme. `W:src/styles/themes.css:47-95` (`:root:has([data-skin='home'])`) re-points 41 names (32 semantic, 9 `--brand-*`) to `--hm-*` primitives. `data-skin="home"` is set only at `W:src/components/home/chrome/HomeChrome.tsx:46`.
- The `[data-brand="yaobet"]` block on `<html>` (`W:src/styles/brands.css:19-33`) is imported after `tokens.css` (`W:src/app/globals.css:5-7`). It wins over plain `:root` and reads two Wine-Gold primitives directly (`brands.css:21`, `:23`). That is why the home theme needs the higher-specificity `:root:has()` selector (`themes.css:44-46`).
- Chrome data is fed by the page. `W:src/components/home/chrome/chromeStore.ts:31-35` starts with the wallet loading, 0 unread, mini games absent. Only the home page fills it: the feed source at `W:src/app/(home)/page.tsx:81` and `<HomeChromeFeed>` at `:103`. `HomeChromeData` resets it on unmount (`W:src/components/home/chrome/HomeChromeData.tsx:37`). Off home, the store would show a permanent loading wallet.
- There is one money source. `W:src/lib/home/mock/index.ts:110-113`: `getWalletSummary()` derives from `getBalance()`, the same function `AppShell` (`W:src/components/layout/AppShell.tsx:35`) and the member layout (`W:src/app/(member)/layout.tsx:41-45`) call.
- Tab bar and nav have no active logic. `W:src/components/home/chrome/HomeTabBar.tsx:35` hard-codes "Trang chủ" as current; livestream is `href="#"` (`:40-41`, `HomeHeader.tsx:61-62`).
- `RightRail` has no caller. Only `layout/{RightRail,ShellChrome,AppShell,index}` and `shell.css` mention it (rg, 2026-11-15).
- `shell.css` is global (`W:src/app/globals.css:50`), so the old bell keyframes already load on `/`. This answers the open point in `S:S0-E1-header.md:28`.
- `src/ui` primitives (Button, Card, Pill, Tabs, Skeleton, EmptyState, ErrorState, Tile, Badge) are imported through the `@/ui` barrel by 51 files (`rg -l 'from "@/ui"' src`, 2026-11-15; 81 with sub-path imports such as `HomeHeader.tsx:28`). Most page bodies are Tailwind utilities in TSX (`S:S0-E3-routes.md:27`).
- `.hp-section`, `.hp-head*`, `.hp-btn-ghost` and `.hp-icon-btn` already apply globally (`W:src/styles/areas/home.css:117-248`; home.css has 0 `data-skin` selectors, `S:S0-E2-chrome.md:17`).

## 2. Decisions (summary)

| # | Decision | YAGNI rung |
|---|---|---|
| 1 | One chrome on every route: the home chrome. The pathname branch goes; old chrome is unmounted in wave C and deleted in wave Z | 1 (deletion) + 3 (reuse) |
| 2 | Chrome data: AppShell fetches a server base (wallet, notifications, mini games). The store holds page overrides only. On `/` the base is ignored, so the home page behaves exactly as today | 5 (local change, under 100 lines) |
| 3 | Active state: one pure module `active.ts`, read with `usePathname()` by the tab bar and the header nav | 5 |
| 4 | Palette: promote the home values to the `:root` defaults in `tokens.css`, re-point the two Wine-Gold reads in the yaobet brand block, delete the scoped block in `themes.css`. No new token name, no new hex | 1 (config) |
| 5 | Page bodies: reuse the global `.hp-*` classes and the `@/ui` primitives, restyled once in wave B. No new CSS file | 3 |
| 6 | Builder rule R1-R8 (§5.3) is the only styling contract for page shards | — |

## 3. Chrome

```yaml
tradeoffs:
  - option: C1 one chrome, the home chrome generalised (chosen)
    yagni_rung: 1+3
    pros: [one look, no remount on "/" <-> other routes, retires 6 components, reuses tested home code (23 checks)]
    cons: [old-chrome extras disappear (QuickActionRail cards, CategorySheet, tabs Khuyến mãi/Nạp/Ví), ~20 structural pins re-pinned]
    blast_radius: "ShellChrome, AppShell, layout.tsx, chromeStore, HomeChrome, HomeHeader, HomeTabBar; S1-S8, F5, FTfix, HF1, HF5, boxes.json, owns/*, shot-masks.json"
    risk: "medium - home checks must stay green; mitigated by ignoring the base on '/'"
    cost: "~4 h build + ~1 h re-pin"
  - option: C2 keep two chromes, restyle the old Header/Footer/BottomTabBar to look like home
    yagni_rung: 7
    pros: [old checks barely move]
    cons: [two code paths for one look, double maintenance, wallet/bell logic twice, remount stays]
    risk: "high - drift between the twins; the old BalanceChip is untruthful on error (S0-E1:4)"
    cost: "~8 h, then permanent upkeep"
```

**Decision C1.** Contract for wave C:

```ts
// src/components/home/chrome/chromeStore.ts — the store holds overrides only
export type HomeChromeOverrides = Partial<HomeChromeState>;     // HomeChromeState shape unchanged
const INITIAL: HomeChromeOverrides = Object.freeze({});         // was: loading / 0 / absent
// set(patch) and reset() keep their signatures; reset() returns to {}.

// src/components/home/chrome/HomeChrome.tsx
export interface ChromeBase {                                   // plain data, server-serialisable
  wallet: Envelope<WalletSummary>;
  notifications: NotificationCount;                             // { unread: 0 } unless the envelope is live
  miniGames: Envelope<MiniGamesPayload>;
}
export interface HomeChromeProps { children: ReactNode; base?: ChromeBase; onRetry?: () => void }
// Each slot is resolved as: overrides[slot] ?? base?.[slot] ?? FALLBACK[slot]
// FALLBACK = the old INITIAL (wallet loading, unread 0, mini games absent).
// The retry handlers are overrides.onRetry* ?? (base ? onRetry : undefined).

// src/components/layout/AppShell.tsx (server)
const source = createHomeDataSource({ live: false });
const [wallet, count, miniGames] = await Promise.all([
  source.getWalletSummary(), source.getNotificationCount(), source.getMiniGames()]);
// It passes base={{ wallet, notifications: count.status === "live" ? count.value : { unread: 0 }, miniGames }}.
// The props verticals, balance and rightRail are removed.

// src/components/layout/ShellChrome.tsx (client)
// <HomeChrome base={pathname === "/" ? undefined : base} onRetry={router.refresh}>{children}</HomeChrome>
// <AuthModal onResumeDeposit={() => router.push("/vi-tien")} />
```

Why the base is ignored on `/`: the home page drives forced states (`?force=`, PR-H31). If a live base showed before its feed mounts, the header would flash a live amount under `?force=loading`. With no base on `/`, `/` renders exactly as at `6a10af8`. This is assumption A1 (§9), verified by the 23 home checks.

Active state (`src/components/home/chrome/active.ts`, pure, unit-checked by `checks/active.mjs --self-test`):

```ts
export function isActiveHref(pathname: string, href: string): boolean;
// href "#" or starting "/#" -> false; "/" -> pathname === "/"; else pathname === href || pathname.startsWith(href + "/")
export type TabId = "home" | "livestream" | "casino" | "sports" | "account";
export function activeTab(pathname: string): TabId | null;
// "/" -> home; "/casino*" -> casino; "/sports*" -> sports;
// "/tai-khoan*", "/vi-tien*", "/tin-nhan*", "/gioi-thieu*", "/dai-ly*" (the (member) group) -> account; anything else -> null
```

The active tab and nav item carry `aria-current="page"` and the existing `home-chrome-tab-current` class. With `null`, no tab is current, and no tab claims a route it does not own.

Fate of the old chrome parts:

| Part | Fate | Replaced by |
|---|---|---|
| `Header.tsx`, `NotificationBell.tsx` | unmounted in C, deleted in Z (`NotificationBell` only when `rg` finds no importer) | `HomeHeader` with the wave A pill and bell; one count source, `chromeStore` |
| `Footer.tsx` | unmounted in C (layout passes no `footer`), deleted in Z | `HomeFooter` |
| `BottomTabBar.tsx` | unmounted in C, deleted in Z | `HomeTabBar` with `activeTab()`. Deposit moves to the fused header "Nạp", the wallet to `WalletPopover` |
| `CategorySheet.tsx` | unmounted in C, deleted in Z | the header nav row (≥ 768), the tab bar plus lobby pages (< 768). Owner question Q1 |
| `QuickActionRail.tsx` | removed from `layout.tsx` in C, deleted in Z | `HomeDock`: CSKH, Tải app, Lên đầu, mini games (`W:src/lib/home/copy.ts:256-266`). Owner question Q2 |
| `RightRail.tsx` and the `rightRail` slot | deleted (no caller) | — |
| `MemberMenu.tsx`, `_internal/*`, `AppShell`, `ShellChrome` | stay; AppShell and ShellChrome are simplified | — |
| `MemberSidebar` | stays as the (member) page body: a 304 px rail at ≥ 992, stacked at 375. Its sticky top reads `--home-header-sticky-h` instead of `--header-h + --nav-h` | — |
| livestream `#` (tab and nav) | `href="/#livestream"`; C adds `id="livestream"` to the home livestream section root | Owner question Q3 |
| `--header-h`, `--rail-w`, `--bottombar-h` | names stay (ADR-003 §3.1). `--bottombar-h` stays the tab bar height (`W:home-chrome.css:1170`). `--rail-w` stays for MemberSidebar. `--header-h` keeps only the dev toggle reader (`W:home.css:14`) | — |
| old `shell.css` rules | deleted in Z when no reader is left. Keyframes still referenced move to `keyframes.css` | — |

## 4. Palette

```yaml
tradeoffs:
  - option: P1 promote the home values to the :root defaults (chosen)
    yagni_rung: 1
    pros: [one source of truth, plain :root cascade, no :has() on every route, the home look is the default for anything new]
    cons: [ds parity table and value pins change; Wine-Gold colour primitives keep fewer readers]
    blast_radius: "tokens.css (:root semantic block 131+, raw ramps 434-450, 344-349), brands.css:21,23, themes.css:47-95 deleted; ds parity.mjs, F1.sh pins"
    risk: "low on '/' (computed values must be equal, checked by tokens-eq); medium elsewhere (every shot changes)"
    cost: "~2 h"
  - option: P2 site-wide data-skin (the chrome wrapper already sets it on every route after C1)
    yagni_rung: 1
    pros: [zero token edits; reversible by removing an attribute]
    cons: [palette and chrome flip in the same wave; Wine-Gold :root becomes dead defaults read by nothing; every future token edit has to land in the scoped block; :root:has() stays on every route]
    risk: "medium - misleading token file; the explorer advised splitting chrome from palette (S0-E2:25)"
    cost: "~0 h now, recurring confusion"
```

**Decision P1, in wave B (before the chrome).**

1. For each of the 32 non-`--brand-*` names in `W:themes.css:47-95`, the `:root` declaration in `tokens.css` takes the value that block gives (e.g. `--canvas: var(--hm-bg-page)`, `--radius-sm: var(--hm-radius-12)`). On `/` nothing computed may change (gate S13, see "Home equality" below). `tokens.css` may read `--hm-*` (`W:.unlazy/yaobet-home/checks/hm-readers.mjs:17`).
2. Raw ramps in `tokens.css` re-point to the home gold: `--gold-500`, `--gold-grad`, `--cta-grad`, `--cta-accent` → `--hm-gold-500`; `--gold-600` → `--hm-gold-600`; `--gold-hairline` → `--hm-gold-border-1`; `--text-on-gold` → `--hm-on-gold`; `--cta` → `--hm-gold-300`. In `brands.css`, `[data-brand="yaobet"]` changes only `--brand-accent-fg: var(--cta)` and `--brand-accent-grad: linear-gradient(var(--gold-grad), var(--gold-grad))`. With these, each of the 9 `--brand-*` names in the old block resolves to the same `--hm-*` value it had on `/`. Declaring them on `:root` would not work, because the brand block on `<html>` wins (§1). brands.css reads no `--hm-*`, and A1 still holds.
3. Delete the `:root:has([data-skin='home'])` block from `themes.css`. Obsidian (`themes.css:16`) and emerald stay opt-in, unchanged.
4. Radii 12/14/18 become site-wide (`--radius-sm|md|lg|card`). `--radius-pill` is unchanged.
5. Names with no home value. Every `:root` name that still reads a `--wg-color-*` anywhere in its value (multi-line values included, e.g. `--page-bloom` at `W:tokens.css:344-347` and `--brand-accent-grad` at `:472`) gets one TOKEN-MAP row, status `mapped` (to the `--hm-*` primitive of the same role) or `kept` (with a reason). `TOKEN-MAP.md` is written by B1 as a table `| name | status | before | after | reason |`, status ∈ `promoted|mapped|kept`, one row per name.
   - Kept, read by `@/ui` (`W:src/ui/ui.css:45,54,76,89-90`): `--info`, `--caution`, `--on-caution` (`W:tokens.css:159-161`).
   - Kept, read by home through an alias: `--surface-wine-deep`. `--progress-track` reads it (`W:tokens.css:373`) and the home wallet meter reads `--progress-track` (`W:home-chrome.css:487`), so remapping it would move `/`. `--vip-bg` (`:416`) follows it unchanged; D-vip restyles the page that reads it.
   - Mapped: `--page-bloom` → `var(--canvas)` (flat). Its only reader is `W:src/app/(member)/layout.tsx:48`. `--member-canvas` stays `var(--canvas)`.
   - A row may be `mapped` only when T's static check `token-readers` passes: no reader of the name, or of any custom property or Tailwind `--color-*` utility derived from it in `tokens.css`, `themes.css`, `brands.css`, `tw-theme.css`, in `src/components/home/**`, `src/styles/areas/home*.css` or `src/ui/**`. This replaces "verified by reading".

   Home equality (gate S13). T's `tokens-eq` dumps the computed value of every custom property declared in `tokens.css`, `themes.css` and `brands.css` at `6a10af8` (names read with `git show`), on `document.documentElement` and on the `[data-skin="home"]` wrapper, at 375 and 1440, guest and member. After B every value equals R0, except names in `mapped` rows, which `--allow-from TOKEN-MAP.md` lets differ. They differ on `documentElement` by construction; `token-readers` and `styles-eq` prove no element on `/` changed. T's `styles-eq` compares, for every element on `/`, computed colour, background, `border-*`, `border-radius`, `padding`, `font-*` and `box-shadow` with R0. It is required at B.m and C.m because the `@/ui` Button restyle reaches `/` (`W:HomeHeader.tsx:28`, `W:src/components/home/primitives/buttons.tsx:11`).
6. `--wg-*` primitives stay declared (ADR-003 §3.1). Non-colour primitives (space, type, motion) still drive the site. Unread colour primitives are listed in TOKEN-MAP for a later clean-up, not deleted here.
7. `data-skin="home"` stays on the chrome wrapper as the scope for the home chrome and panel rules. It no longer switches the palette. Renaming the attribute or the `Home*` components is out of scope.

Guard impact: `lint:tokens` A1-A3 still pass (brand block declares only `--brand-*`; the pinned four read `--hm-*` primitives, as themes.css does today, `:70-74`). `hm-readers` 3/3 unchanged (only tokens.css gains readers). `hm-allow.txt`, `css-lib.mjs:491-513`, `hex-allow.txt`, `newhex`: no new hex, no change expected. `tier.sh` checks only `--wg-*` readers outside the definition files, so it is unchanged. ds `parity.mjs` (Wine-Gold value parity, 301 rows) is re-pinned to the promoted values by the check builder after B. ds `contrast.mjs` and `pairs.json` are re-run, never edited (frozen by GATES S36): a contrast failure is fixed in tokens.

**Amendment, 2026-11-16 (after B1 `3d3cdf5`; frontend-qc accepted both).** S13 as frozen requires every property on the `[data-skin="home"]` wrapper to equal R0, and the wrapper inherits every `:root` name it does not redeclare (R0 `tokens.json`, 375:guest: `--gold-500` root `#d4af5a` = home `#d4af5a`). So any `:root` value change that reaches `/` fails S13, `mapped` or not. Two rules change:

- **P1.2 becomes D1.** The raw ramps (`--gold-500|600|grad|hairline`, `--text-on-gold`, `--cta|cta-grad|cta-accent`) keep their Wine-Gold values. Instead, the 9 `--brand-*` aliases read `--hm-*` on `:root` (`tokens.css:475-483`), and the yaobet block in `brands.css` declares no colour. `rg` finds no reader of the raw ramps in `src`. TOKEN-MAP lists them as `kept`, for a later clean-up.
- **P1.5's `--page-bloom` mapping becomes D2: `kept`.** Its only reader is `src/app/(member)/layout.tsx:48`. D-member moves that reader to the flat `--canvas` (PLAN row D-member).

Consequences:

- TOKEN-MAP has 0 `mapped` rows, so `--allow-from` exempts nothing and `token-readers` reports `OK 0/0`. This is expected under the frozen S13.
- A future `mapped` row is possible only if a T' shard narrows the wrapper rule to the names the wrapper declares.

## 5. Page bodies

### 5.1 Options

```yaml
tradeoffs:
  - option: B1 reuse the global .hp-* classes + restyle the @/ui primitives once (chosen)
    yagni_rung: 3
    pros: [no new CSS file (census stays 23), 50 importers inherit the look, the classes are the exact home look]
    cons: [".hp-" prefix on non-home pages; a home CSS edit reaches every page"]
    risk: "medium - a @/ui restyle could move '/'; gate S13 holds the 4 home shots equal"
  - option: B2 new src/styles/areas/site.css with .site-* copies of the home patterns
    yagni_rung: 5
    pros: [clean names, decoupled from home CSS]
    cons: [duplicate rules that drift, census 23 -> 24 re-pin, two classes for one look]
  - option: B3 per-page bespoke restyle in each area CSS
    yagni_rung: 7
    cons: [10 shards invent 10 looks; the opposite of D-S3]
```

### 5.2 The shared pattern set (B owns it; page shards only use it)

| Pattern | Use | Lives in |
|---|---|---|
| Section and its heading | `.hp-section` wrapper and `SectionHeader` (or `.hp-head`, `.hp-head-title`, `.hp-head-link`) | `home.css:117-180`, `components/home/primitives` (read only) |
| Panel surface | `Card` from `@/ui`, restyled in B to the home panel (surface, 1 px `--border`, `--radius-card`) | `src/ui/Card` |
| Tabs | `Tabs` from `@/ui`, restyled in B to the home tab look | `src/ui/Tabs` |
| Pills and chips | `Pill` / `Badge` from `@/ui` | `src/ui/Pill`, `src/ui/Badge` |
| Buttons | `Button` from `@/ui` (filled gold, ghost); icon buttons `.hp-icon-btn`; text ghost `.hp-btn-ghost` | `src/ui/Button`, `home.css:189-248` |
| Loading, empty, error | `Skeleton`, `EmptyState`, `ErrorState` from `@/ui`, restyled in B | `src/ui/*` |

### 5.3 Builder rule (every page shard)

- R1 Colour: semantic names only (`--canvas`, `--surface*`, `--text*`, `--border`, `--brand-*`, `--win`, `--loss`). No hex, no `--hm-*`, no `--wg-*`, no `[data-skin]` selector in page TSX or area CSS.
- R2 Structure: sections and panels use §5.2 only. A panel never sits in a panel (L-01). Framed siblings only for a real set (L-13). At most one badge per item (D-09).
- R3 Controls: `@/ui` Tabs, Pill, Button. PR-H35 site-wide: in the first fold the header "Nạp" (member) or "Đăng ký" (guest) is the one filled gold button, so a page body adds no filled gold control above the fold; below the fold, at most one filled gold button per view. Hit area ≥ 44 px. Sibling controls ≥ 8 px apart.
- R4 Layout: the chrome `main` gives the 1280 container, the gutters and the tab-bar clearance. Remove page-level outer gutters and `pb-[calc(var(--bottombar-h)…)]` clearance (`W:src/app/cuoc-hop-le/page.tsx:71`, `W:src/components/lottery/LotteryRoot.tsx:78`, `W:src/components/collection/CollectionApp.tsx:269-282`, `MyCards.tsx:180`). Keep an inner reading max-width. 375 first; no sideways scroll except clipped rails.
- R5 Money: existing truthful components only. Skeleton while loading, error state on error, "tạm dừng" when stale, never a fallback 0. The old "Số dư: 0 ₫" pattern (`S:S0-E1-header.md:4`) is not copied.
- R6 Copy: Vietnamese UI, English code, existing strings unchanged. No legal or regulatory text, no mascots, no new icons (T-12), no plan or audit tags in code.
- R7 Behaviour: look only. No new feature, data, route or dependency. FIX-LIST defects stay as they are unless the owner rules otherwise (Q4); one removed by a restyle is logged in the shard report.
- R8 Scope: an area CSS file in the lease may be rewritten; any value missing from the tokens goes back to the PM as `needs_tokens:`, and is never hard-coded.

## 6. Consequences

- Positive: one look and one chrome; the header wallet everywhere comes from the single money source; the six old chrome components and their CSS go; `/` ↔ route navigation no longer remounts the chrome.
- Negative: all 68 non-home shots change, and the new baseline needs an owner visual review. About 40 old pins are re-pinned and each is logged. Old chrome extras are lost (Q1, Q2). The `.hp-` and `Home*` names now serve the whole site.
- Neutral: Wine-Gold primitives stay declared; obsidian and emerald stay opt-in; ADR-003's tier and alias rules are kept.

## 7. Rejected

C2 (two chromes), P2 (site-wide `data-skin` as the palette switch), B2 (`site.css` copies), B3 (per-page looks), and renaming `data-skin` or the `Home*` components in this effort (high churn on 23 green checks, no user value).

## 8. Owner questions (PM defaults apply until answered)

- Q1 Mobile reach off home: below 768 the home header hides the nav row, the three links and the bell (`W:home-chrome.css:1054-1062`). Default: keep it as on home (tab bar and lobby pages). Alternative: show the nav row as a scroll row below 768 on every route.
- Q2 Retire the old extras: the QuickActionRail promo and jackpot cards, CategorySheet, and the old tabs Khuyến mãi, Nạp and Ví. Default: retire them.
- Q3 Livestream target: default `/#livestream` (the home section). Alternative: hide the item until a lobby route exists.
- Q4 D1 (exact rebuild, FIX-LIST) against D-S3: default, D-S3 changes the look only, and behaviour and listed defects stay.
- Q5 Browser theme colour: `W:src/app/layout.tsx:267` `themeColor: "#1C1A17"` is the Wine-Gold canvas. Answered by D-S6: `#0C0D10`, changed in C1. Changing it is a new hex in `layout.tsx` (`newhex`, `hex-allow.txt:2`) and moves the `I1.sh:13` pin, so it needs an owner answer and a logged re-pin.

Q1 and Q2 must have recorded owner answers, not defaults, before wave Z deletes anything (`PLAN.md` §4).

## 9. Assumptions (verified by gates, not by reading)

- A1 Ignoring the base on `/` keeps the 23 home checks green (GATES S23).
- A2 `WalletSummary` is assignable to the store's wallet slot (`AuthSections.tsx:109-115` passes it today; tsc confirms).
- A3 No home or `@/ui` code reads a name that rule P1.5 maps: `token-readers` (static, transitive through aliases and `tw-theme.css`) plus `styles-eq` on `/` (GATES S13).
- A4 `createHomeDataSource({ live: false })` is safe to call from a layout server component (build plus `verify-routes`). No route calls `cookies()` or `headers()` (rg on `W:src/app`, `W:src/components/layout`, 2026-11-15), so non-home routes prerender. The AppShell wallet `sourcedAt` is then the build time. With a 24 h freshness (`W:src/lib/home/mock/index.ts:61`, `W:src/lib/home/mock/slots.ts:310`), a `next start` server older than 24 h shows the header wallet as "tạm dừng" off home. That is truthful, not a defect, but it is visible: C1 reports the build route table (static or dynamic per route) and this behaviour, and the PM takes it to the owner if it matters. `next dev` renders per request and does not show it.
