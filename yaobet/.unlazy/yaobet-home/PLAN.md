# Home redesign — plan (Path 3)

Status: v2, 2026-11-12. Plan gate: `critical-planner` APPROVE WITH CHANGES (R1-R14), all applied in this version (§8). D-H1 is lifted (D-H1a): build from the handoff text.
Spec: `docs/home-redesign/HANDOFF.md` (cited `H:line`). Inputs: `docs/home-redesign/DECISIONS.md`, `review/PM-REVIEW.md` §5 (PR-H1 to PR-H13), `review/SA-REVIEW.md` (conflicts C1-C18, defects), `review/CRITIC-REVIEW.md`, `review/QC-REVIEW.md`, `review/CODEBASE-MAP.md`, `docs/design/ADR-004-home-redesign.md`.

## 1. Goal and order of authority

Rebuild `/` to the handoff, at 1440 (default and compact) and at 360/375/390, on mock data, with no change to any other route.

Where sources disagree, the order is: owner decisions D-H* > PM rulings PR-H* > `docs/home-redesign/refs/REF-*.md` > `HANDOFF.md` text. Repo rules outside the home scope are unchanged.

## 2. Architecture (ADR-004)

| Part | Decision |
|---|---|
| a. Tokens | Handoff values enter as `--hm-*` primitives in `tokens.css`. One block `:root:has([data-skin='home'])` in `themes.css` re-points the existing semantic names. Components read semantic or `--home-*` names only |
| b. Density | `data-density` (`default` or `compact`) on the home root, set by the server page from `getHomeDensity()`; `?density=compact` in dev. The H:142-163 table is a `--home-*` variable set; no JS branch on density |
| c. Clock | One store `src/lib/home/clock.ts`: a single 1 s interval, started by the first subscriber, stopped when hidden. Only leaf text components subscribe; each carries `data-live` |
| d. Data | `src/lib/home/types.ts` (H:455-504 contracts, renamed on collision: `HomeJackpot`, `HomeLeaderRow`, `GameBadge`), `HomeDataSource` interface returning `Envelope<T>`, mock implementation, `badgeOf` pure util |
| e. Motion | Rails: existing `Scroller` + prev/next buttons. Hero: `translateX` track in a clip wrapper with pointer swipe. Marquee: CSS keyframes over a duplicated list. Autoplay timing is a JS timeout, never `animationend`. No new dependency |
| f. Server/client | `page.tsx` stays a Server Component. Client islands: hero, rail buttons, ticking leaves, tabs, match carousel and odds, livestream panel, popovers, dock, `AuthGate`. One `<Suspense>` per below-fold section |

## 3. PM rulings (extend PR-H1 to PR-H13)

Each applies inside the home scope only and stands unless the owner objects.

| ID | Ruling | Resolves |
|---|---|---|
| PR-H14 | Amounts follow the handoff: `gold.amount` for jackpot, RTP, ticker wins and leaderboard (D-H4). `docs/design/TOKENS.md:117` keeps binding every other route | C5 |
| PR-H15 | Odds colours follow the handoff pair (`#7FD9B2` / `#F0937A`) with the ▲/▼ glyphs kept, so colour is never the only signal | C6 |
| PR-H16 | Mobile tab bar: home-only variant per H:396, consistent with D-H2. Targets with no route link to the nearest existing lobby route or to `#` with a `TODO(route)` marker; no route is added | C9 |
| PR-H17 | File parity with the original no longer binds the home area. CSS census goes 21 → 23 (`home-chrome.css`, `home-panels.css`) | C15 |
| PR-H18 | Header blur is plain CSS in the home chrome partial; the search pill is a link to the existing lobby | C10 |
| PR-H19 | `QuickActionRail` and `RightRail` are suppressed on `/`; the home renders its own dock and in-page jackpot/leaderboard | C11, C12 |
| PR-H20 | Home layout uses 768 and 1024 only; `--home-container: 1280px`. Existing gate widths stay; 360 and 390 are added to the home run | C13 |
| PR-H21 | Visual size stays as specified; every control gets a 44 px hit area by padding or a pseudo-element | D4, QC-10 |
| PR-H22 | One "Tạm dừng chuyển động" control per moving region (marquee, hero, match carousel, feed); inactive slides are `inert` | QC-11, A4 |
| PR-H23 | One interactive element per card: a stretched link on the card, CTA and heart as sibling buttons. The full game name is the link's accessible name | A2, A3 |
| PR-H24 | Popovers use disclosure semantics (no focus trap, Esc closes and returns focus); the mobile sheet is a modal dialog with an inert background | A5 |
| PR-H25 | Number formats: comma decimal everywhere, RTP at one decimal on the chip (H:208), odds at two decimals | D5 |
| PR-H26 | Raw colour and background strings in contracts become token keys (`HeroSlide.background`, `league.color`, `Team.color`) | S4 |
| PR-H27 | Contracts gain `asOf` and a `serverNow` value; a countdown at zero shows the existing halted label | S1, S3 |
| PR-H28 | Hero wraps 5 → 1 by a cloned first slide, not a rewind | M1 |
| PR-H29 | Leaderboard feed keeps 7 rows and drops the oldest; player counts tween over 600 ms only when the value changes | M5, M6 |
| PR-H30 | Slide 1 art is eager with high priority; all other art is lazy; marquees pause off-screen | P1, P4 |
| PR-H31 | Dev-only switches read by the server page and passed to the adapter: `?live=0` or `?live=1` (fixture replay; default 1 in dev, captures use 0), `?force=` with one of loading, error, stale, empty, `?density=compact`. All three are ignored in production builds | R11 |
| PR-H32 | The ≥ 8 px spacing rule applies between sibling controls only, not between a control and the stretched card link under it | R10 |
| PR-H33 | Home copy, aria labels and contracts live in `src/lib/home/` only; `src/lib/i18n.ts` is not edited | R2 |
| PR-H34 | Tablet header at 768-1023: the search pill shrinks to an icon button and the three text links join the nav row's horizontal scroll | SA M4 |
| PR-H35 | One filled gold button per fold state: "Nạp tiền" logged in, "Đăng ký" logged out; other gold CTAs in the first fold use the ghost variant | QC-8 |
| PR-H36 | `GameSummary.category` gains `sports`, `cockfight` and `arcade`; the CTA label rule reads from one map in `copy.ts` | S5 |
| PR-H37 | Win and positive amounts on home use the emerald already in the palette; no second green is added. Emerald stays off decoration: it marks live state and a real positive amount only. Owner may veto | Shard A return |
| PR-H38 | The home radius re-points (12/14/18) apply to shared buttons, cards and tiles on `/`, as the handoff specifies; other routes keep Wine-Gold radii | Shard A return |
| PR-H39 | Hero heading leading stays 1.08 per the handoff. The capture review (H28) checks Vietnamese diacritics on every hero slide at 390 and 1440; any clipped or touching mark raises the leading for that size only | Shard A return |
| PR-H40 | Ticking numerals (jackpot, countdowns, live amounts) use Inter with tabular figures, because the Playfair files carry no fixed-width digits. Playfair stays for static display text | Shard A return |
| PR-H41 | League, team and per-slide hero colours have no values in the handoff: sections use the four generic washes and no brand colour is invented. Values are `[OWNER DATA]` | Shard A return |
| PR-H42 | The new-colour check accepts the home palette from `hm-allow.txt` on `--hm-*` declarations only (one-file builder lease on the reader; logged in `REPIN-LOG.md`) | Plan amendment |

PM defaults (owner may object, `DECISIONS.md`): D-H5 footer built to the handoff layout with rule-1 items left out; D-H6 no new dependency, scripted checks stand in for the accessibility score. PR-H16 was shown to the owner on 2026-11-12 and not objected to before "build it"; it is repeated in the next report so it can be vetoed before shard D.

## 4. Depth tree

```
W0  PM groundwork
    W0.1 ADR-004 recorded                                    (done)
    W0.2 Reference docs REF-* (designer, docs lease)          (PR-H11)
    W0.3 Integration branch `home-redesign` from main; plan, docs and refs committed there; worktree bootstrap proven
W1  A tokens (designer)       | B data + live leaves (dev-fe)
W2  C primitives (dev-fe)     | D chrome, sets data-skin (dev-fe)
W3  E above the fold (dev-fe) | F panels (dev-fe)
W4  G integration (dev-fe)    | T check scripts (dev-be)
W4b fix shards from W5 findings, one at a time, lease = G's lease
W5  Audit: test-runner, checks, frontend-qc, designer capture review, oracle-review x3, hallucination-auditor, re-baseline 4 home shots, STATUS and doc sync
```

Between waves: amendment shards A' (lease of A) and B' (lease of B) run alone when a later shard returns a `needs_tokens:` or `needs_data:` list. Builders never hard-code a value or a string to avoid an amendment.

Re-pins happen at the merge that changes the pinned value, never before, each logged before → after in `REPIN-LOG.md`: after A — `newhex` allow-list, `F1.sh:7,12`, census; after D — `I1.sh:28-35`, `boxes.json` shell boxes; after G — box-check grid pin, shot masks (`[data-live]`), the 4 home baseline files. Pins in shell or JSON files under `.unlazy/` are edited by the PM; a pin inside a `.mjs` script goes to shard T. After each re-pin the Wine-Gold audit (`.unlazy/yaobet-ds/GATES.md` VERIFY lines; home shots excepted until W5) must exit 0.

Other-route guard: after A merges and after D merges, the 72-shot diff runs with `live=0`; the only files allowed to differ are the 4 home files.

## 5. Leases

All work happens on the integration branch `home-redesign` (local, never pushed); `main` is untouched until W5 passes and the owner approves the merge. The PM creates each worktree with `git worktree add .claude/worktrees/home-<shard> -b home-<shard> home-redesign`, bootstraps it (`rsync -a --link-dest=<main>/node_modules/ <main>/node_modules/ node_modules/`, `npx next typegen`, baseline `npm run lint && npx tsc --noEmit` exit 0) and passes the absolute path. A lease is fixed at spawn; a wider lease is a new spawn.

| Shard | Agent | allowed_files | Content | verification_cmd |
|---|---|---|---|---|
| A | designer | `src/styles/{tokens,themes,tw-theme}.css`, `src/app/globals.css`, `src/styles/areas/home-chrome.css`, `src/styles/areas/home-panels.css` | `--hm-*`, scoped theme, `--home-*` density sets (default, compact, mobile), focus-ring and tint tokens, theme keys, two imports | `npm run lint:tokens && npm run lint:classes && bash .unlazy/yaobet-ds/checks/tier.sh` |
| B | dev-fe | `src/lib/home/**`, `src/components/home/live/**` | types incl. the contracts the handoff omits (ticker item, tournament, offers, genre tile, sports provider tile, partner, wallet, notification count, bet slip) with `asOf`/`serverNow`; `HomeDataSource`; mocks with tagged fixture slots and the `live`/`force` switches; `badgeOf`; clock and bet-slip stores; formatters; `copy.ts` and `aria.ts` from REF-COPY/REF-ARIA; ticking leaves `CountdownText`, `LiveNumber`, `RelativeTime` | `npm run lint && npx tsc --noEmit && bash .unlazy/yaobet-ds/checks/hex.sh src/lib/home`, plus a `badgeOf` assertion run with `node` |
| C | dev-fe | `src/components/home/primitives/**`, `src/components/home/carousel/**`, `src/styles/areas/home.css` | SectionHeader, GameCard, badge, chip, Rail, PauseButton, `useAutoCarousel`, skeleton/error/stale blocks; new rules under new class names, old rules untouched | `npm run lint && npx tsc --noEmit && node scripts/rebuild-rules.mjs src/components/home src/styles/areas/home.css` |
| D | dev-fe | `src/components/home/chrome/**`, `src/styles/areas/home-chrome.css`, `src/components/layout/{ShellChrome,QuickActionRail,BottomTabBar}.tsx` | home header, wallet popover, footer, dock, tab bar variant; pathname switch that also sets `data-skin="home"`. Constraint: the selectors `scripts/auth-flow.mjs:45-48,57,117` uses keep working (`header button[aria-haspopup="menu"]`, `[role="menu"]`, header "Đăng nhập" opening the dialog) by reusing the existing member menu and login trigger | `npm run lint && npx tsc --noEmit && node scripts/with-dev-server.mjs --port 3151 -- node scripts/auth-flow.mjs` |
| E | dev-fe | `src/components/home/sections/{hero,promos,ticker,rails}/**`, `src/styles/areas/home.css` | H:249-281, 355-358 | `npm run lint && npx tsc --noEmit && npm run lint:rules && npm run lint:classes` |
| F | dev-fe | `src/components/home/sections/{minigames,livestream,jackpot,sports,genres,partners}/**`, `src/styles/areas/home-panels.css` | H:283-363 | same as E |
| G | dev-fe | `src/app/page.tsx`, `src/components/home/**`, `src/lib/home/**`, `src/styles/areas/{home,home-chrome,home-panels}.css` | composition, Suspense fallbacks in `page.tsx`, mobile pass at 360/375/390, removal of `HeroBand`, `CategoryLauncher`, `StatsBar`, `ProviderGameGrid`, `SportsLifestyle`, `SportsMatchCard` and their old CSS rules. `DevAuthToggle.tsx` stays | `npm run lint && npx tsc --noEmit && npm run build` |
| T | dev-be | `.unlazy/yaobet-home/checks/**`, `scripts/shot-diff.mjs` | the check scripts `GATES.md` names, each with a seeded-violation self-test; an `--exclude` filter for the shot diff; a reader check that no file outside the three token files reads `--hm-*` | every `checks/*.mjs --self-test` exits 0; `node scripts/shot-diff.mjs --self-test` |

DOM contract shared by builders and checks: `[data-skin="home"]`, `[data-density]`, `[data-section="<key>"]` on each section root, `[data-rail]`, `[data-marquee]`, `[data-live]`, `[data-panel]`, `[data-state="loading|error|stale|empty"]`, `[data-card]`, `[data-badge]`, `[data-dock]`.

Never in a builder lease: `.unlazy/yaobet-ds/**`, `.unlazy/yaobet-rebuild/**`, `src/ui/**`, `src/styles/areas/shell.css`, `src/lib/{types,format,i18n}.ts`, `src/app/layout.tsx`, `src/app/loading.tsx`, `public/**`, `package.json`.

## 6. Review of every return

Stage A (PM): `git diff --name-only` inside the lease, fresh `exit_code: 0` from the shard's `verification_cmd` re-run by the PM in the worktree, no unrequested feature. Stage B: `test-runner` on every shard; `frontend-qc` on C-G with the D-H4 waiver list attached; `oracle-review` per wave; `hallucination-auditor` at W5. A failed return is revoked and re-issued as a fresh lease. A branch merges into `home-redesign` only after both stages.

## 7. Risks

1. No reference images: sizes not in the text are PM defaults in the REF docs, and "exact" means exact to the text. If the package arrives later, a visual diff is a follow-up.
2. Art is missing (PR-H6): most posters render as placeholder slots.
3. Two looks: header, footer, dock and tab bar change on leaving `/` (D-H2, PR-H16).
4. Each re-pin weakens a gate; every one is logged and followed by the Wine-Gold audit.
5. Between D's merge and G's merge the integration branch shows the old home content under the new theme. Nothing ships from that state.
6. `:has()` scope cost and the Playfair `tnum` assumption are unmeasured; lease A reports both.
7. No performance budget is set; the header blur is profiled at W5 and reported, not gated.

## 8. Plan-gate changes applied

R1 G's lease covers all home files; D sets `data-skin` in W2; W4b fix shards defined. R2 amendment shards A'/B', omitted contracts in B, PR-H33. R3 ticking leaves moved to B. R4 re-pins at the merge, audit after each. R5 other-route guard after A and D; shot-diff filter in T. R6 `GATES.md` H10 and H28. R7 integration branch, committed docs, bootstrap step. R8 auth-flow selectors are a D constraint. R9 `loading.tsx` removed from G. R10 PR-H32. R11 PR-H31 and per-gate mode. R12 self-tests in T. R13 PR-H16 re-shown to the owner. R14 `--hm-*` reader check, wider tag regex, six files named; package art is moot under D-H1a.
