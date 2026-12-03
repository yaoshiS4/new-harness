# Home redesign — re-pin log

Each entry: pin, before → after, the merge that moved it, evidence.

## After the home-A merge (2026-11-12, branch `home-redesign`)

| Pin | Before | After | Evidence |
|---|---|---|---|
| `.unlazy/yaobet-rebuild/checks/F1.sh` F1-tokens | 320 | 630 | `CHECKS OK F1 24/24` |
| same file, F1-theme-keys | 143 | 224 | same run |
| same file, F1-components-imports | 11 partials | 13 (adds `home-chrome.css`, `home-panels.css` after `home.css`) | same run |
| new-colour allow-list (`newhex`) | DS + overlay + base file | adds `.unlazy/yaobet-ds/checks/hm-allow.txt` (30 colours, each found in `HANDOFF.md`) | `CHECKS OK newhex 84/84`, 118 → 148 allowed colours; reader change in `css-lib.mjs` (commit `57c0850`); home colours pass only on `--hm-*` declaration lines; `CHECKS OK tier 169/169` |

## After the second home-A merge (2026-11-12, `c2ecd54`, pins in `92d4388`)

| Pin | Before | After | Evidence |
|---|---|---|---|
| `F1.sh` F1-tokens | 630 | 653 | `CHECKS OK F1 24/24` |
| same file, F1-theme-keys | 224 | 237 | same run |
| `.unlazy/yaobet-rebuild/checks/census.sh` CSS file list | 21 files | 23 (adds `home-chrome.css`, `home-panels.css`) | `CHECKS OK census 1/1` |

## After the third home-A merge (2026-11-12)

| Pin | Before | After | Evidence |
|---|---|---|---|
| `F1.sh` F1-tokens | 653 | 666 | `CHECKS OK F1 24/24` |

## Failing on `main` before any home change (control run, 2026-11-12)

These three are not caused by the branch. Each needs an owner decision; none is re-pinned.

| Gate | Result on `main` `db3a8e3` | Cause |
|---|---|---|
| Shot diff against `~/.cache/yaobet-ds/baseline` | `SHOTS FAILED 0/72` | baseline no longer matches today's render of `main`; `main` vs branch is `SHOTS OK 72/72` |
| Mapping parity | `PARITY FAILED 299/301` | `--header-bg: var(--canvas)` at `src/styles/tokens.css:289` gives `#1c1a17`; `docs/design/wine-gold/MAPPING.md:96` expects `#4A1424` |
| `F0.sh` | `CHECKS FAILED F0 1/59` | git ref `rb-F0` does not exist |

Plan amendment: `css-lib.mjs` is a script, so the PM cannot edit it. One file of `.unlazy/yaobet-ds/**` is leased to `dev-be` for this change only.

## Pending re-pins (found by the gate run on `070090e`, 2026-11-12)

| Pin | State | When |
|---|---|---|
| `.unlazy/yaobet-rebuild/genplan.py:450,455` (F1 token and theme-key counts) | still 320 / 143; `F1.sh` holds 666 / 237, so `mirror.sh` reports 2/37 | once, after the token amendment fixes the final counts |
| `.unlazy/yaobet-rebuild/checks/I1.sh:28-35` (text expected on `/`) | 7 strings from the old home are absent | once, after the page step |
| `boxes.json` shell boxes for `/` | 25 boxes differ (header, logo, identity, main, quick rail, footer height, right rail) | once, after the page step |


2026-11-12: `genplan.py:450,455` mirrored (690 / 237) and `F1.sh` token pin set to 690 after the token amendment; `MIRROR OK 37/37`, `CHECKS OK F1 24/24` on `home-redesign`. The I1 and boxes rows above stay pending until the page step.

## 2026-11-13 gate text amendments (PM, after the check scripts ran live on `home-redesign` `e3db45b`)

No application check was loosened to pass a defect; each amendment removes a clause that contradicted the handoff or could not be met by any correct build. Real defects found by the same run stay failing until fixed.

| gate | before | after | reason |
|---|---|---|---|
| H7 | only children of `[data-rail]` / `[data-marquee]` may end right of the viewport | a rect may end past the viewport only when an ancestor clips it | the hero track and the marquee node are clipped by design; 0 elements are drawn past the edge |
| H15 | "the left peek is visible"; eager art unconditional | right peek, no left peek at rest; eager-art clause not verifiable without art | handoff: peek is on the right; all mock art is null (owner data) |
| H17 | `getAnimations()` empty after pause | no running animation after pause | the handoff freezes the hero bar in place, which keeps a paused animation attached |
| H20 | every mutation inside `[data-live]` | same, apart from the hero's slide-state attributes | hero autoplay is not clock-driven live data |

Still failing after these amendments (real, routed to a builder): H17 leaderboard has no pause control and the ticker pulse keeps running while paused; H20 Top 10 screen-reader text and the ticker list mutate outside `[data-live]`; H25 "Đăng nhập" and "Đăng ký" are 5.25 px apart at 360.

### 2026-11-13 H20 second amendment (PM, after the gate-defect fixes merged at `7ed4e49`)

| gate | before | after | reason |
|---|---|---|---|
| H20 | four named hero attributes excepted | any attribute mutation inside the hero section excepted; text and child-list mutations outside `[data-live]` still fail everywhere | the live run showed two more slide-state attributes on the hero (roving `tabindex` on the tabs, `style` on the track); naming attributes one by one misses the rule, which is that the hero changes slide state, never content, outside live nodes |

Fixed by the same merge and no longer failing: leaderboard pause control, ticker pulse while paused, Top 10 and ticker list mutations, 360 px header spacing (`HIT-AREAS OK 36/36`).

### 2026-11-13 H7 second amendment (PM, after the check alignment at `a30d1a9`)

| gate | before | after | reason |
|---|---|---|---|
| H7 | a rect may end past the viewport only if an ancestor clips it | same, plus: a fixed, `inert` element lying entirely outside the viewport does not count; a fixed element straddling the edge still fails | at rest on mobile the dock is tucked off-canvas (rect 360 to 418 at a 360 viewport), as the mobile reference specifies; nothing of it is on screen, it cannot be focused, and the document does not scroll (`scrollWidth` 360). No ancestor can clip a fixed element, so the earlier wording counted an element nobody can see |

Open for the owner: this is the PM's reading of "drawn". The stricter alternative is to stop rendering the dock while tucked (`visibility: hidden` after the slide-out), which costs one small builder pass.

### 2026-11-13 Old home checks re-pinned to the rebuilt home (shard R, branch `home-C`: `3d96a0e`, `10c4457`, `5e817e4`)

All paths are under `.unlazy/yaobet-rebuild/checks/`. "Server HTML" means the page fetched with curl from the running app
(`r5-html-dev-1.html` = `/` under `next dev`, `r5-html-dev-3.html` = `/?force=error` under `next dev`,
`r5-html-start-1.html` = `/` and `r5-html-start-2.html` = `/?force=error` under `next start`), searched with `rg -F`.
Box values are the ones `scripts/box-check.mjs` printed (`r5-boxes-before.txt`); three later runs passed (`r5-boxes-after-{1,2,3}.txt`).

## Counts

| script | before | after |
|---|---|---|
| I1.sh | 9 failed of 36 | 36/36 |
| box check (inside I1) | 25 failures | BOXES OK, 3 runs |
| S5.sh | 3 failed of 6 | 6/6 |
| S6.sh | 8 failed of 19 | 25/25 |
| S6fix.sh | FAIL (S6) | OK |
| FTfix.sh | FAIL census 15 vs 16 | OK, 15 vs 15 |

## Changed pins

| file:line | assertion id | before | after | how measured |
|---|---|---|---|---|
| I1.sh:14 | I1-S2-ssr-1 | `aria-label="Danh mục"` | `aria-label="Danh mục trò chơi"` | server HTML, 1 hit dev and start; `HOME_ARIA.landmarks.categoryNav` |
| I1.sh:15 | I1-S2-ssr-2 | `aria-label="Tiện ích"` | `aria-label="Tìm trò chơi, nhà cung cấp, trận đấu"` | server HTML, 1 hit; `HOME_ARIA.header.search` |
| I1.sh:16 | I1-S2-ssr-3 | `aria-label="Ví tiền"` | `aria-label="Ví của bạn,` | server HTML, 1 hit; common prefix of every `HOME_ARIA.header.wallet*` name, so it holds in any wallet state |
| I1.sh:21 | I1-S2-ssr-8 | `Bộ sưu tập` | `Đổi điểm` | server HTML, 1 hit; `HOME_COPY.nav.links.pointsStore` |
| I1.sh:23 | I1-S2-ssr-10 | `CLB` | `Câu lạc bộ VIP` | server HTML, 1 hit; `HOME_COPY.nav.links.vipClub` |
| I1.sh:25 | I1-S2-ssr-12 | `href="/dai-ly"` | `href="/gioi-thieu"` | server HTML, 1 hit (footer link) |
| I1.sh:32 | I1-S3-ssr-5 | `8.688.888.000 ₫` (mock money) | `Lần nổ gần nhất` | server HTML, 1 hit; `HOME_COPY.jackpot.lastHitLabel` |
| I1.sh:34 | I1-S3-ssr-7 | `Thông tin trực tiếp` | `Vừa thắng` | server HTML, 6 hits; `HOME_COPY.ticker.label` |
| S5.sh:7 | S5-hero-keyframes | `@keyframes heroSeg(Grid)?\b` eq 2 | `@keyframes hs-hero-(copy-in\|fill)\b` eq 2 | `rg -c` on `src/styles/areas/home.css` = 2 |
| S5.sh:10 | S5-dwell | `DWELL_MS = 6000` in `src/components/home/HeroBand.tsx` | `HOLD_MS = 6000` in `src/components/home/sections/hero/HeroSection.tsx` | `rg -n -F`, HeroSection.tsx:46 |
| S5.sh:11 | S5-swipe | `SWIPE_THRESHOLD = 48` in HeroBand.tsx | `SWIPE_MIN_PX = 40` in HeroSection.tsx | `rg -n -F`, HeroSection.tsx:56 |
| S6.sh:7 | S6-no-search-params, now S6-switches-prod-guard | `lacks searchParams src/app/page.tsx` | `has 'if (process.env.NODE_ENV === "production") return { live: true };' 'src/app/(home)/page.tsx'` | `rg -n -F`, page.tsx:52 |
| S6.sh:12 | serve dev | `/`, `/?v=casino` | adds `/?force=error` | needed by S6-force-error-dev |
| S6.sh:17 | S6-ssr-2 | `Chọn khuyến mãi` | `Chọn trang trình chiếu` | server HTML, 1 hit; `HOME_ARIA.hero.tablist` |
| S6.sh:18 | S6-ssr-3 | `Tất cả` | `Nhà cung cấp livestream` | server HTML, 1 hit; `HOME_ARIA.live.providerTabs` |
| S6.sh:19 | S6-ssr-4 | `PG Soft` | `SABA Sports` | server HTML, 3 hits; `HOME_COPY.sports.providers.saba` |
| S6.sh:20 | S6-ssr-5 | `Baccarat Kim Cương` | `Vòng quay vàng` | server HTML, 3 hits; `HOME_COPY.mini.names.wheel` |
| S6.sh:22 | S6-ssr-7 | `Kèo bóng đá trực tiếp` | `Trận đấu nổi bật` | server HTML, 1 hit; `HOME_ARIA.sports.carousel` |
| S6.sh:24 | S6-ssr-9 | `Cược ngay` | `aria-label="Vào trận ` | server HTML, 3 hits; prefix of `HOME_ARIA.sports.matchLink` |
| S6.sh:25 | S6-ssr-10 | `href="/?v=sports&amp;m=sm-live-1"` | `href="/sports"` | server HTML, 2 hits; match links are `href="#"` on the new page |
| S6.sh:27 | S6-force-error-dev (new) | none | `/?force=error` under `next dev` has `data-state="error"` | dev HTML: 15 hits with the switch, 0 without |
| S6.sh:28 | S6-build (new) | none | `npm run build` exit 0, log `/tmp/yb-build-S6.log` | same form as I1.sh:7 |
| S6.sh:29 | serve start (new) | none | `/`, `/?force=error` under `next start` on the script's own port | port reused after the dev server stops |
| S6.sh:30 | S6-force-ignored-prod (new) | none | `/?force=error` under `next start` has no `data-state="error"` | start HTML: 0 hits |
| S6.sh:31 | S6-force-ignored-prod-cards (new) | none | `/?force=error` under `next start` has `aria-label="Chơi ngay ` | start HTML: 31 hits; dev with the switch: 0 |
| S6.sh:32 | S6-force-same-cards-prod (new) | none | same number of `aria-label="Chơi ngay ` on `/` and `/?force=error` under `next start` | 31 = 31; the number itself is not pinned |
| FTfix.sh:7-8 | census | original count over all of the original `src` (16) | original count without `components/home/SportsLifestyle.tsx` (15) | `git diff db3a8e3..HEAD -G'eslint-disable' --stat -- src`: only `src/components/home/SportsLifestyle.tsx` (112 deletions, removed line 94 of the diff, original file line 89) |
| owns/S5.txt:1 | owned path | `src/components/home/HeroBand.tsx` | `src/components/home/sections/hero/HeroSection.tsx` | follows S5.sh:10-11 |
| owns/S6.txt:5 | owned path | `src/app/page.tsx` | `src/app/(home)/page.tsx` | follows S6.sh:7 |
| boxes.json:3 | `_remeasured` (new note) | none | provenance of the re-measured boxes | n/a |
| boxes.json header | header@375 / 768 / 1024 / 1440 | 0,0,375,72 / 0,0,768,121 / 0,0,1024,121 / 0,0,1440,121 | 0,56,375,57 / 0,0,768,108 / 0,0,1024,108 / 0,0,1440,108 | box-check output |
| boxes.json logo | logo@375 / 768 / 1024 / 1440 | 72,13.5,205.8,44 / 16,13.5,205.8,44 / 16,13.5,205.8,44 / 24,13.5,205.8,44 | 16,72,93.3,24 / 32,28,93.3,24 / 32,28,93.3,24 / 64,28,93.3,24 | box-check output |
| boxes.json identity | identity@375 / 768 / 1024 / 1440 | 315,13.5,44,44 / 581,13.5,171,44 / 702,13.5,316.4,44 / 1099.6,13.5,316.4,44 | null x4 (the file's form for absent) | box-check output: "Got: absent" at every width |
| boxes.json main | main@375 / 768 / 1024 / 1440 (x,y,width) | 16,80,343 / 16,129,736 / 16,129,932 / 24,129,1332 | 0,113,375 / 0,108,768 / 0,108,928 / 32,108,1280 | box-check output |
| boxes.json rightRail | rightRail@1440 | 1052,129,304,621.3 | null | box-check output: "Got: absent" |
| boxes.json quickActionRail | quickActionRail@375 / 768 / 1024 / 1440 | null / null / 956,209.8,60,480.4 / 1372,209.8,60,480.4 | 375,698,58,110 / 768,756,68,120 / 936,309.4,68,281.2 / 1352,309.4,68,281.2 | box-check output; below 1024 the dock rests off the right edge (x = viewport width, `data-tucked="true"`) |
| boxes.json footerHeight | footerHeight@375 / 768 / 1024 / 1440 | 690.1 / 415.3 / 415.3 / 365.8 | 502.2 / 450.2 / 305.2 / 305.2 | box-check output |

## Rows removed

None. `S6-no-search-params` was replaced (static guard plus five served rows), not removed.

## Not changed

Every pin that passed at 7ed4e49, the selectors and the 8 key names in boxes.json, `bottomTabBar`, the `grid` entry, ports, `lib.sh`, `F0.sh`, `static.sh`, application code.

## Follow-up after the lease was extended (HF5.sh, genplan.py)

| file:line | assertion id | before | after | reason / how measured |
|---|---|---|---|---|
| HF5.sh:17 | i1-dai-ly | literal pin on `html I1-S2-ssr-12 / 'href="/dai-ly"'` in I1.sh | literal pin on `html I1-S2-ssr-12 / 'href="/gioi-thieu"'` in I1.sh | the pinned I1 row was re-pinned (I1.sh:25); HF5 went from `CHECKS FAILED HF5 1/22` to `CHECKS OK HF5 22/22`; id kept, no other HF5 line changed |
| genplan.py (S5, S6, I1 blocks, boxes.json block) | same ids as above | old pins | the pins of this log | dry run with `GENPLAN_OUT` into the scratchpad: generated `I1.sh`, `S5.sh`, `S6.sh`, `boxes.json` are byte-identical to the committed files; against the dry run of the unedited generator only those four outputs change |

The generator cannot express two hand edits: `owns/S5.txt:1` and `owns/S6.txt:5`. Its ownership asserts require every owns entry
under `src/` to be a path of the original tree (probe: `AssertionError: ('OWNS names no original path and no PR-01/PR-21 file', 'S5',
'src/components/home/sections/hero/HeroSection.tsx')`). A regeneration would put the two old paths back in those files.
`FTfix.sh`, `S6fix.sh` and `HF5.sh` are hand-written and never written by the generator.
Nothing was regenerated in the repo; the dry-run outputs are `r5-gen-base/` (unedited generator) and `r5-gen-new/` (edited).

**PM ruling on the two ownership lines (2026-11-13):** `owns/S5.txt:1` and `owns/S6.txt:5` go back to the generator paths (`src/components/home/HeroBand.tsx`, `src/app/page.tsx`) at the merge. They are the lease record of the finished rebuild shards, read only by `lease.sh <leaf>`; they are not pins on the page, and the hand edit broke the generator ownership assert.

### 2026-11-13 Rulings after review round 1 (PM)

| gate / pin | before | after | reason |
|---|---|---|---|
| H20 (third amendment) | any attribute mutation inside the hero excepted; observed for 10 s at the top of the page | a named list of slide-state attributes excepted, in the hero and in the match carousel; every section brought into view; `[data-live]` leaf kinds hold text only and container kinds are limited to three | the reviewer showed the second amendment was wider than its reason (any hero attribute passed), that the check never saw the sections below the fold, and that a whole panel tagged `[data-live]` hid its re-renders. This amendment narrows the hero exception and widens the observation. It adds the match carousel to the attribute exception only; the carousel's child-list rotation is NOT excepted and goes to a builder as a code change |
| H33 | command names `src/app/page.tsx` (deleted on the branch) | command names `src/app/(home)` and the three home stylesheets | the old path no longer exists, so the command could not run; the new paths cover more files, not fewer |
| `HF5.sh:17` / `I1-S2-ssr-12` | pinned `href="/dai-ly"` | pins `href="/gioi-thieu"` | recorded as a dropped guarantee, not only a changed value: the rebuilt home has no agent link, and `docs/home-redesign/HANDOFF.md` names none (0 hits for the label or the path). The id `i1-dai-ly` is kept for the generator |
| `I1-S3-ssr-5`, `S6-ssr-10` | pinned a money figure and a match deep link | pin a label and `href="/sports"` | the reviewer showed both now assert a different subject. Routed to a builder: add a row for an amount in the server HTML if one is rendered there, make the sports row specific to a match card, and add a production row for `?density=compact` |

Open for the owner: the H20 amendment (third on this gate). If you prefer the first wording, say so and the match carousel and hero go back to a builder.

### 2026-11-13 Rulings after the gate run and the UI inspection (PM)

Gate run at `5d37b90` (test-runner, results in the session scratch file `W5-tr-results.md`): 87 commands, 83 passed, 3 failed, 1 not verifiable, 2 not run.

| Item | Result | Ruling |
|---|---|---|
| H33 static `rg` | exit 2, names the deleted `src/app/page.tsx` | Gate text already corrected (see the round 1 rulings above); re-run on the final head |
| `.unlazy/yaobet-ds/GATES.md` line 6 (merge check) | `MISSING ds-sc … ds-s7` | The `ds-*` branches do not exist in this repository any more (`git branch --list 'ds-*'` prints nothing, on `main` too). Not caused by the home work; reported to the owner as not verifiable, not as passed |
| `static.sh` → `F0` | `CHECKS FAILED F0 1/59` | Waived by name (D-H9) |
| `static.sh` → `F1-tokens` | expected 690, got 695 | Stale pin. `4244faa` (after the pin commit `ce75661`) added 5 token lines to `src/styles/tokens.css`: `--home-header-sticky-h` ×2, `--home-jackpot-col-min`, `--home-jackpot-rest-min` ×2. Re-pin to the measured count on the final head, with the generator mirror; routed to the check builder |
| H15 `hero:slide-1-eager` | `Skip: no art in data` | Not verifiable until the owner supplies hero art; reported as such |
| H5 capture and compare, ds line 92 | not run | `scripts/capture-shots.mjs` hardcodes port 3107; the PM runs it on the final head with captures written outside the reference directory |

UI inspection at `5d37b90` (frontend-qc, H28 and H29 FAIL, 1 major and 8 minor, evidence in `W5-qc-report.md`). Rulings, all "the handoff decides":

| Finding | Ruling |
|---|---|
| Heart on every game card | Remove. The handoff card (`H:176-184`) has a badge, a chip and a full-width CTA; hearts are named only for jackpot pot cards (`H:313`) and provider tiles (`H:350`). PR-H23 described sibling buttons in general and is not a licence for a heart on game cards |
| Register promo tag | Already in fix pass 1 |
| Ghost button border, notification count colour, QR caption and slot, stale last-hit colour, jackpot eyebrow weight, hero arrows offset, avatar button name | Fix as the handoff and refs read |
| Section name inside the error sentence | Per-section in-sentence names in `copy.ts`; no algorithmic lower-casing |
| Dead copy keys (`footer.tagline`, `live.host`, `hero.slot`) | Render where a handoff or ref line asks for them, else remove |
| Promo tile `aria-label` rewritten outside `[data-live]` (oracle round 1) | Move the changing part into a text-only live leaf |
| Mute toggle (`H:297`) | Not verifiable: fixtures carry no stream URL |

### 2026-11-13 Owner decisions (afternoon)

| Point | Decision | Effect |
|---|---|---|
| Root `src/app/loading.tsx` | "yes": empty it | Queued as its own small shard after the merge; old checks reading the loading shell are re-run and re-pinned only if their pinned text was the fallback |
| H28 capture review | "you": image guard stays on, the owner views the post-fix captures | H28 recorded as reviewed by the owner |
| Speed-up | "abc": fix pass 2 folded into the code builder, one merge and one re-verify, designer in parallel (blocked) | Ledger rows W5-fix-F3, W5-audit-DS-1 |

### 2026-11-13 H7 third amendment: owner chose "strict"

| Gate | Before | After | Reason |
|---|---|---|---|
| H7 | a fixed, `inert` element lying entirely outside the viewport does not count | no exception for fixed elements: a tucked element is not rendered while tucked | Owner decision "strict" on the tucked mobile dock. The second amendment is withdrawn. `checks/overflow.mjs` loses the exception (check builder); the dock is changed to match (code builder). Until both land, the check is expected to fail on the dock at mobile widths |

### 2026-11-13 Check builder re-pins (commit `0d6957c`, merged `f19014c`)

| script:line | id | before | after | how measured |
|---|---|---|---|---|
| S6.sh:25 | S6-ssr-10 | `href="/sports"` (2 hits in dev HTML of `/`; the header nav satisfies it alone) | `, tỷ lệ ` | dev HTML of `/`: 12 hits, each inside the `aria-label` of a `button.hn-odd` of a match card (`HOME_ARIA.sports.handicapOdd/overOdd/underOdd`); `, chấp ` 6 hits, same nodes; no hit outside the sports section |
| S6.sh:12 | serve dev URLs | `/ '/?v=casino' '/?force=error'` | adds `'/?density=compact'` | needed by the dev row below |
| S6.sh:28 | S6-density-compact-dev (new) | none | `html … '/?density=compact' 'data-density="compact"'` | dev HTML of `/?density=compact`: 1× `data-density="compact"`, 1× `default`; dev HTML of `/`: 2× `default`, 0 compact |
| S6.sh:30 | serve start URLs | `/ '/?force=error'` | adds `'/?density=compact'` | needed by the prod row below |
| S6.sh:32 | S6-density-ignored-prod (new) | none | `nohtml … '/?density=compact' 'data-density="compact"'` | prod HTML of `/?density=compact`: 0× compact, 2× `data-density="default"` (284289 bytes) |
| I1.sh:36 | I1-S3-ssr-5-amount (new; `I1-S3-ssr-5` keeps the label) | none | `hasre` on the dev page of `/`: `Lần nổ gần nhất(<[^>]+>)*[0-9]{1,3}(\.[0-9]{3})+\s₫` | dev HTML of `/`: 1 match, `Lần nổ gần nhất</p><p class="hn-lasthit-amount">100.000.000 ₫`; the server renders a formatted amount, not a placeholder |
| genplan.py:588, 595, 602, 604, 607, 778-779 | the same pins | as above | as above | dry run with `GENPLAN_OUT=<scratch>/F2-genplan-out`, `GENPLAN_REPO=<main checkout>`: exit 0; `cmp` of generated `I1.sh` and `S6.sh` against the hand-edited ones: byte-identical |

Runs after the re-pin: `I1.sh` CHECKS OK I1 37/37, `S6.sh` CHECKS OK S6 27/27, `S6fix.sh` S6fix OK, `HF5.sh` CHECKS OK HF5 22/22.

PM ruling on the three new H20 findings: gate wording stays; `data-animate` (hero track) and `data-paused` (partner band) go to the code builder as app fixes; promo `aria-label` already fixed in `6875034`, to be confirmed by probe.

### 2026-11-13 16:15 PM re-verify on `d01f774` (log: scratch `V1-summary.txt`)

Pass, exit 0: build, lint, tsc, 3 style lints, 23/23 self-tests, 23/23 live home checks (tightened; `mutation-scope` 10/10 with 1 not verifiable, `overflow` 36/36, `hero` 7/7 with 1 not verifiable), routes 43/43, `S5`, `FTfix`, `HF5`.

Pins to re-measure by the check builder after the asset pass merges (one pass, none edited by PM):

| Pin | Pinned | Measured | Cause |
|---|---|---|---|
| `S6-loading-copy` (`S6.sh:8`, also fails `S6fix`) | `Đang tải trang chủ` in `src/app/loading.tsx` | absent | root loading fallback emptied (owner "yes") |
| `boxes.json` `quickActionRail` @768 (and 375) | `768,756,68,120` (a box parked off-canvas) | absent | tucked dock has no box (owner "strict") |
| `boxes.json` `footerHeight` @375 | 502.2 | 507.2 | footer tagline rendered in fix pass 2 |
| `F1-tokens` (`F1.sh:7`) | 690 | 695 | home tokens added (known) |
| `static.sh` `F0-wipe` | 0 | 355 | `F0` retired (D-H9) |
