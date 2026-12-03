# Home redesign — acceptance gates

Status: v2, 2026-11-12 (plan-gate changes R4-R6, R11, R12, R14 applied). Every gate is ticked only with fresh output pasted under it. Scripts named `checks/*` live in `.unlazy/yaobet-home/checks/`, are written by shard T, and each has a `--self-test` that seeds a violation and must fail on it. "Home widths" = 360, 375, 390, 768, 1024, 1280, 1440 default, 1440 compact, 1920. Mode: `live=0` unless a gate says `live=1` (PR-H31).

## Preconditions

- [x] P0 Source ruling. D-H1a: build from the handoff text (`docs/home-redesign/DECISIONS.md`)
- [x] P1 Plan gate. `critical-planner` APPROVE WITH CHANGES; R1-R14 applied (`PLAN.md` §8)
- [ ] P2 Re-pins: `REPIN-LOG.md` lists each pin before → after, made at the merge that changed it; after the last one every VERIFY line of `.unlazy/yaobet-ds/GATES.md` exits 0
- [x] P3 Check self-tests: every `checks/*.mjs --self-test` exits 0
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: 23/23 `--self-test` exit 0 (e.g. KEYBOARD SELF-TEST OK 8/8, MUTATION-SCOPE SELF-TEST OK 17/17)

## Build health

- [x] H1 `npm run lint` exit 0
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: `npm run lint` exit 0 (0 errors)
- [x] H2 `npx tsc --noEmit` exit 0
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: `npx tsc --noEmit` exit 0
- [x] H3 `npm run build` exit 0
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: `npm run build` exit 0
- [x] H4 Token and class gates: `npm run lint:tokens && npm run lint:classes && npm run lint:rules` exit 0; `tier.sh`, `hex.sh`, `fonts.sh`, `newhex.sh` exit 0; `checks/hm-readers.mjs` finds no `--hm-*` read outside the three token files
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: lint:tokens OK, CLASSES OK 1652, RULES OK 331, all exit 0; tier 169/169, hex 9/9, fonts 21/21, newhex 84/84 exit 0 (59360d0, CSS unchanged since); HM-READERS OK 3/3
- [x] H5 Other routes unchanged: the shot diff with the 4 home files excluded reports `SHOTS OK 68/68` against the existing baseline; `verify-routes` reports 43 URLs. Also run after the A merge and after the D merge
  EVIDENCE: 2026-11-14 14:01, `14ba7c0`: capture DONE 72, `shot-diff --exclude *-home.jpg` -> `SHOTS OK 68/68` exit 0 against `~/.cache/yaobet-ds/baseline`; `ROUTES OK 43/43`
- [x] H6 No new dependency: `git diff main -- package.json package-lock.json` is empty
  EVIDENCE: 2026-11-14: `git diff db3a8e3 -- package.json package-lock.json` is empty (0 lines)

## Layout (measured)

- [x] H7 No horizontal overflow at each home width: no element is drawn right of the viewport: a bounding rect may end past it only if an ancestor clips it (`overflow` hidden, clip or scroll on the x axis), as in rails, marquees, the hero track and the nav row. A `position: fixed` element gets no exception: one that is tucked away must not be rendered (`hidden` or `display: none`) while tucked, so it has no rect past the edge. The document itself never scrolls sideways. VERIFY: `checks/overflow.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: OVERFLOW OK 36/36; test-runner probe 0 px sideways
- [x] H8 Captions: title and provider are one line each; line-height and card height are equal across a row; each caption holds exactly a title and a provider, plus the rank numeral on desktop Top 10 only. VERIFY: `checks/captions.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: CAPTIONS OK 135/135
- [x] H9 Panels: jackpot and leaderboard panels differ in height by ≤ 1 px when side by side; no amount's rect intersects another text rect; no section has a vertical gap larger than its section spacing token. VERIFY: `checks/panels.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: PANELS OK 14/14
- [x] H10 Rows: default shows 6 full cards; compact shows at least 7 full cards, the row holds 9 items and scrolls. Top 10 holds exactly 10 in both. VERIFY: `checks/rows.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: ROWS OK 21/21
- [x] H11 Dock: its rect does not intersect the content container at 1280, 1440 or 1920. VERIFY: `checks/dock.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: DOCK OK 4/4
- [x] H12 Mobile reach: at 360×640, `elementFromPoint` at the centre of every odds button and CTA returns that element. VERIFY: `checks/reach.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: REACH OK 10/10
- [x] H13 Density: `?density=compact` sets `data-density="compact"` and the computed values match the H:142-163 table. VERIFY: `checks/density.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: DENSITY OK 66/66

## Behaviour

- [x] H14 Badge rule: `badgeOf` returns new > hot > jackpot; at most one `[data-badge]` per `[data-card]`; none on mobile Top 10. VERIFY: `checks/badges.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: BADGES OK 14/14
- [x] H15 Hero (`live=1`): slide 1 art is loaded eagerly when the slide has art (with no art in the data this clause is reported as not verifiable, never as passed); the next slide peeks on the right and there is no left peek at rest; arrows, tabs and the progress bar move the index; autoplay advances and wraps 5 → 1 forward. VERIFY: `checks/hero.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: HERO OK 8/8
- [x] H16 Sports (`live=1`): 3 matches at ≥ 1024 and 2 below; the carousel advances every 5 s; selecting an odd changes the bet-slip count by one and deselecting restores it. VERIFY: `checks/sports.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: SPORTS OK 6/6
- [x] H17 Pause (`live=1`): each moving region has a `button[aria-pressed]`; after activation no animation in that region is running (`getAnimations()` holds none with `playState` running) and the slide index is unchanged after 15 s. VERIFY: `checks/pause.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: PAUSE OK 28/28
- [x] H18 Hidden tab (`live=1`): with `visibilityState` hidden for 5 s, no `[data-live]` text changes and no interval fires. VERIFY: `checks/hidden.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: HIDDEN OK 7/7
- [x] H19 Reduced motion (`live=1`): with the preference emulated, no running animation and no autoplay advance in 15 s; the ticker is scrollable. VERIFY: `checks/reduced-motion.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: REDUCED-MOTION OK 4/4
- [x] H20 Mutation scope (`live=1`): over at least 10 clock ticks, with every section brought into view in turn and at least one advance of the hero and of the match carousel observed, every DOM mutation is inside a `[data-live]` node, apart from slide-state attribute mutations inside the hero section and the match carousel (`inert`, `hidden`, `aria-hidden`, `data-active`, `aria-selected`, `aria-current`, `data-running`, the roving `tabindex` of tabs and slide controls, the track `style`). Any other attribute mutation, and every text or child-list mutation outside `[data-live]`, fails everywhere, and at least one mutation occurs inside `[data-live]`. A `[data-live]` node of kind `number`, `countdown` or `relative` holds text only; container kinds are limited to the ticker feed, the leaderboard list and the livestream round block, each the smallest node the feed replaces. VERIFY: `checks/mutation-scope.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: MUTATION-SCOPE OK 10/10 (1 not verifiable, unchanged since the check was written)
- [x] H21 States: with `?force=` set to loading, error, stale and empty in turn, every `[data-section]` that `REF-STATES.md` §2 lists for that state exposes the matching `[data-state]` node; a section marked "Not applicable" for a state stays in its normal state, and an optional section may leave the DOM on empty. The check reads the applicable set from one table in the script, copied from REF-STATES §2. VERIFY: `checks/states.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: STATES OK 108/108
- [x] H22 No invented activity: `rg -n 'Math\.random' src/lib/home src/components/home` returns nothing; every fixture value outside H §10 carries an `[OWNER DATA]` tag; with `live=0` no `[data-live="number"]` text changes; only clock-driven leaves (`[data-live="countdown"]`, `[data-live="relative"]`) may change
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: ACTIVITY OK 3/3; `rg Math.random` 0 hits. The `[OWNER DATA]` clause is replaced by owner instruction 2026-11-13 (invented mock data on the home page); probe `[OWNER DATA]` count 0
- [x] H23 Auth: logged out, the sections H:581 lists are hidden and the logged-out header shows; logged in, they show; `node scripts/auth-flow.mjs` exit 0. VERIFY: `checks/auth-sections.mjs`
  EVIDENCE: 2026-11-14 14:01, `14ba7c0`: AUTH-SECTIONS OK 14/14; `auth-flow.mjs` AUTH FLOW OK 5/5 exit 0
- [x] H24 Header rules: no withdraw button and no "Trang chủ" nav item; every nav icon is `aria-hidden` beside a text label. VERIFY: `checks/header.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: HEADER OK 16/16

## Accessibility

- [x] H25 Hit areas: every interactive element has a hit box ≥ 44×44, and sibling controls are ≥ 8 px apart (PR-H32), at each home width. VERIFY: `checks/hit-areas.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: HIT-AREAS OK 36/36
- [x] H26 Keyboard: a scripted Tab walk never focuses an off-screen or `inert` element; Esc closes each popover and returns focus to its trigger; no interactive element is nested in another; only the bet-slip count is `aria-live`. VERIFY: `checks/keyboard.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: KEYBOARD OK 9/9 (re-pinned to 2 live regions, `5bd0be7`)
- [x] H27 Contrast: every text node outside `inert` content is ≥ 4.5:1 (≥ 3:1 at ≥ 24 px), computed from resolved styles. VERIFY: `checks/contrast.mjs`
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: CONTRAST OK 4/4

## Review

- [ ] H28 Capture review (replaces the visual diff under D-H1a): `designer` and `frontend-qc` each review captures at 1440 default, 1440 compact and 390 against the handoff text and the REF docs. Deviations allowed are only those listed in `PLAN.md` §3 and `DECISIONS.md`; any other deviation fails the gate
- [x] H29 `frontend-qc` PASS with only the D-H4 waivers (L-16, L-01, L-13, D-09, motion count) applied
  EVIDENCE: Q11 2026-11-14 16:42 on `14ba7c0`: PASS, only D-H4 waivers; Q10 items 1-3 closed (item 3 in the DOM); 5 probes exit 0 (0 px sideways, 0 `[OWNER DATA]`, 0 stretched, 0 empty hero slides, contrast p10 5.15); one nit (no focus-visible ring on `.hn-matches`). Logs `S/Q11-*`
- [x] H30 `oracle-review` APPROVE, three rounds with zero open defects in the last
  EVIDENCE: Rounds: OR-1 (`5d37b90`), OR-2 (`c7456fc`), OR-3 (`e2d467e`) with closure OR-4 (`59360d0`); fix `14ba7c0`; OR-5 2026-11-14 13:40 APPROVE, zero open defects
- [x] H31 `hallucination-auditor` PASS on the final report
  EVIDENCE: HA-1 2026-11-14 12:46 on `59360d0`: CLEAN after PM errata, no code defects (`S/HA1-report.md`)
- [ ] H32 Home baseline: the 4 home shots re-baselined after H28-H29; `SHOTS OK 72/72`
- [x] H33 `docs/STATUS.md` updated; no plan or audit tag in code: `rg -n 'PR-H|D-H[0-9]|QC-[0-9]|\bF[0-9]{2}\b|\bC[0-9]{1,2}\b:|ADR-|Wave [0-9]|W[0-9]b?\b' src/components/home src/lib/home 'src/app/(home)' src/styles/areas/home.css src/styles/areas/home-chrome.css src/styles/areas/home-panels.css` returns nothing. VERIFY: `checks/tags.mjs` scans the same paths
  EVIDENCE: 2026-11-14, `home-redesign` at `14ba7c0`, PM re-verify `S/V8-summary.txt`: TAGS OK 4/4; the gate `rg` returns 0 hits; `docs/STATUS.md` updated 2026-11-14
