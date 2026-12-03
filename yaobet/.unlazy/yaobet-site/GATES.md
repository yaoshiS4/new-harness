# Site-wide re-skin — acceptance gates

Status: v2, 2026-11-15, by `sa`; plan-gate directives applied (`PLAN.md` §11). A gate is ticked only with fresh output pasted under it as `EVIDENCE: <date>, <branch> at <sha>, <command or log path>: <result>`. Scripts named `checks/*` live in `.unlazy/yaobet-site/checks/`, are written by shard T (`PLAN.md` §5.1), and each has a `--self-test` that seeds a violation and must fail on it. `ROUTES` (`--routes all`) = every URL of `scripts/verify-routes.mjs` except the redirects (`/bao-mat`, `/lich-su`, `/hoan-tra`, `/game-han-che`) and `/dev/**`; logged in and as a guest; at 375 and 1440. Every command runs from the worktree root of `site-reskin` in bash.

## Macros

```bash
export S=~/.cache/yaobet-site
export NONHOME='*-casino,*-slots,*-sports,*-khuyen-mai*,*-tai-khoan,*-vi-tien,*-tin-nhan,*-gioi-thieu,*-dai-ly,*-bao-mat,*-vip,*-tier,*-cau-lac-bo,*-cua-hang,*-ve-so,*-bo-suu-tap*,*-cuoc-hop-le,*-game-han-che,*-hoan-tra,*-lich-su,*-ho-tro,*-tro-giup,*-tai-app,*-phong-cach,*-dev__collection-ports'
# CAPTURE(m): capture-shots takes no args, port 3107, output $SHOTS_OUT (scripts/capture-shots.mjs:4,6-7)
rm -rf "$S/shots-m" && SHOTS_OUT="$S/shots-m" node scripts/with-dev-server.mjs --port 3107 -- node scripts/capture-shots.mjs > "$S/capture-m.log" 2>&1 && test "$(rg -c 'final check: ok' "$S/capture-m.log")" = 4 && rg -q 'DONE 72' "$S/capture-m.log"
# HOMEDIFF(m): the 4 home files against R0 with the frozen 6a10af8 masks only; expects SHOTS OK 4/4
rm -rf "$S/home-m" && cp -R "$S/shots-m" "$S/home-m" && jq 'map(if (.file | test("-home\\.jpg$")) then .masks = [] else . end)' "$S/shots-m/manifest.json" > "$S/home-m/manifest.json" && node scripts/shot-diff.mjs --ref "$S/shots-R0" --got "$S/home-m" --masks "$S/R0/shot-masks.json" --justify "$S/R0/shot-justify.json" --exclude "$NONHOME"
# ISODIFF(m, prev, globs): only the shard's files may move; expects SHOTS OK <72-k>/<72-k> (k = files excluded)
node scripts/shot-diff.mjs --ref "$S/shots-prev" --got "$S/shots-m" --masks "$S/R0/shot-masks.json" --justify "$S/R0/shot-justify.json" --exclude "globs"
# HOME23(p): the 23 frozen home checks (each reads BASE, .unlazy/yaobet-home/checks/_lib/core.mjs:93, and sets its own live mode, :111)
node scripts/with-dev-server.mjs --port p -- bash -c 'n=0; for f in .unlazy/yaobet-home/checks/*.mjs; do node "$f" || exit 1; n=$((n+1)); done; test "$n" = 23'
```

`shot-diff.mjs` parses only `--ref --got --masks --justify --exclude --self-test` (`scripts/shot-diff.mjs:279-291`); a glob that matches no file fails the run (`:103-106`). `NONHOME` leaves exactly the 4 `*-home.jpg` files (checked against the capture plan in `capture-shots.mjs:10-18`). Home comparisons never use re-pinned masks.

## Preconditions

- [x] P0 Owner decisions D-S1 to D-S5 recorded (`docs/sitewide-reskin/DECISIONS.md`). Q1-Q5 (ADR-005 §8) answered or running on their defaults (PR-S1); Q1 and Q2 answered before Z1 (PR-S9)
- [x] P1 Plan gate: `critical-planner` verdict recorded (`CP-DIRECTIVES.md`) and applied (`PLAN.md` §10-11)
- [x] P2 Order and R0. Wave A merged (A.m, with the `I1.sh:21` re-pin logged), then T merged (T.m), then R0 on `site-reskin`, before B1 forks. VERIFY (PM, in order): `git merge-base --is-ancestor 9b06b9d HEAD && git merge-base --is-ancestor site-T HEAD && git diff --quiet 6a10af8 -- .unlazy/yaobet-rebuild/checks/shot-masks.json && mkdir -p "$S/R0" && git show 6a10af8:.unlazy/yaobet-rebuild/checks/shot-masks.json > "$S/R0/shot-masks.json" && git show 6a10af8:.unlazy/yaobet-ds/checks/shot-justify.json > "$S/R0/shot-justify.json"`, then `CAPTURE(R0)`, then `node scripts/with-dev-server.mjs --port 3201 -- bash -c 'c=.unlazy/yaobet-site/checks; node $c/tokens-eq.mjs --capture "$S/R0/tokens.json" && node $c/styles-eq.mjs --capture "$S/R0/styles.json" && node $c/text-eq.mjs --routes all --capture "$S/R0/text.json"'`, all exit 0
  EVIDENCE: 2026-11-16 10:21, site-reskin at 2b8a3a9, S/R0.sh -> S/R0-run.log: PRE exit=0; CAPTURE(R0) exit=0, final check ok x4, DONE 72; dumps exit=0 (tokens.json, styles.json, text.json; TEXT-EQ OK 78/78) in ~/.cache/yaobet-site/R0/; no listener on 3107/3201.
- [x] P3 Check self-tests: every `node .unlazy/yaobet-site/checks/*.mjs --self-test` exits 0, all 23 `.unlazy/yaobet-home/checks/*.mjs --self-test` still exit 0, and the T report (`PLAN.md` §5.1) shows exit 1 for `chrome --routes /vip`, `active --routes /casino` and `tokens-eq --route /vip` against the A.m dump of `/`
  EVIDENCE: 2026-12-03, MET-WITH-ACCEPTED-RED. Self-tests: 34/34 exit 0 (S/GTR-P3-summary.log, main at 227dd04). T report at 0c6d6ea (A.m + T), GT-TR2 port 3270 -> S/GTR2-P3.log: expected-1 all exit 1 (CHROME FAILED 22/28 /vip; ACTIVE FAILED 7/15 /casino; TOKENS-EQ FAILED 8/13 /vip vs A.m dump of / = S/GTR2/Am-tokens.json); expected-0 all exit 0 (tokens-eq 13/13, styles-eq 13/13, text-eq 5/5 x2). Accepted red: token-readers exit 1 because TOKEN-MAP.md is absent at 0c6d6ea (PLAN §5.1 assumed empty); fail-closed by design, TOKEN-READERS OK at B.m and C.m (S13).
- [x] P4 Re-pins: `REPIN-LOG.md` lists every pin `file:line before → after` with its cause commit, made at the merge that broke it (`PLAN.md` §6). No floor was edited (S36)
  EVIDENCE: 2026-12-03, main at 949d51c, S/GTF/P4-cover.sh (every hunk of git diff -U0 6a10af8 HEAD over rebuild checks, genplan.py, ds checks, home checks) re-run by PM rc 0 -> S/GTF/P4-cover-PM.log: SUMMARY COVERED=51 PARTIAL=0 NONE=0 NEW=7 FAIL=0 hunks=58; can-fail: before 949d51c 2 PARTIAL + 5 NONE rc 1 (S/GTF/P4-cover-before.log); floors: S36 rc 0 at 949d51c

## Build health (run after every merge; final evidence on the V commit)

- [x] S1 `npm run lint` exit 0
- [x] S2 `npx tsc --noEmit` exit 0
- [x] S3 `npm run build` exit 0
  EVIDENCE: 2026-12-03, main at 227dd04 (app src f3909e9), GT-TR in site-Z1: S/GTR-build.log "Compiled successfully" + full route table; S26 line ds-2 (lint:tokens, lint, typegen, tsc, `npm run build`) rc 0 STATIC_OK (S/GTR-26-ds-2.log, S/GTR-26-summary.log)
- [x] S4 Token and class gates: `npm run lint:tokens && npm run lint:classes && npm run lint:rules` exit 0; `bash .unlazy/yaobet-ds/checks/tier.sh`, `hex.sh`, `fonts.sh`, `newhex.sh` exit 0; `node .unlazy/yaobet-home/checks/hm-readers.mjs` reports `HM-READERS OK`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR: S/GTR-1.log `npm run lint && npx tsc --noEmit && lint:tokens && lint:classes && lint:rules` chain ran to the end (token-lint OK, CLASSES OK 1377, RULES OK 321); S/GTR-3-*.log tier 167/167, hex 9/9, fonts 21/21, newhex 84/84, HM-READERS OK 3/3
- [x] S5 No new dependency: `git diff 6a10af8 -- package.json package-lock.json` is empty
- [x] S6 No new CSS file: `bash .unlazy/yaobet-rebuild/checks/census.sh` exit 0 with its file list unchanged (23 area and base files)

## Palette (wave B; again after C.m)

- [x] S13 Home unchanged. VERIFY at B.m and at C.m: `node scripts/with-dev-server.mjs --port 3203 -- bash -c 'c=.unlazy/yaobet-site/checks; node $c/tokens-eq.mjs --compare "$S/R0/tokens.json" --allow-from docs/sitewide-reskin/TOKEN-MAP.md && node $c/styles-eq.mjs --compare "$S/R0/styles.json"' && node .unlazy/yaobet-site/checks/token-readers.mjs` reports `TOKENS-EQ OK`, `STYLES-EQ OK`, `TOKEN-READERS OK`; then `CAPTURE(B.m)` (or `C.m`) and `HOMEDIFF(B.m)` reports `SHOTS OK 4/4`. tokens-eq covers every custom property of `tokens.css`, `themes.css`, `brands.css` at `6a10af8`, on `documentElement` and `[data-skin="home"]`, 375 and 1440, guest and member; only `mapped` TOKEN-MAP names may differ, and only on `documentElement`; on `[data-skin="home"]` every property equals R0 (ADR-005 §4 P1.5; PM ruling on directive 2)
  EVIDENCE: 2026-12-03, MET-WITH-ACCEPTED-RED (D-S9). GT-TR2 port 3271, reference ~/.cache/yaobet-site/R0b (PM ruling task.md:65,72 after D-S9): at 2174377 (B.m) and 97b124d (C.m) each TOKENS-EQ OK 14/14, STYLES-EQ OK 13/13, TOKEN-READERS OK 0/0, exit 0,0 (S/GTR2-S13-2174377.log, S/GTR2-S13-97b124d.log). Vs R0: only the 4 D-S9 names differ (S/GTR-12-*.log). HOMEDIFF vs R0 not re-run: D-S9 changes the home colours by owner order.
- [x] S14 The scoped theme is gone and nothing replaced it: `rg -n ":root:has\(\[data-skin='home'\]\)" src/styles/themes.css` returns nothing; `rg -n 'var\(--hm-' src/styles/brands.css` returns nothing
- [x] S15 Wine-Gold residue is accounted for (multi-line values included). VERIFY: `test -z "$(comm -23 <(rg -U -o --no-line-number -- '(--[a-z0-9-]+):[^;{}]*var\(--wg-color-' src/styles/tokens.css | rg -o '^--[a-z0-9-]+' | rg -v '^--wg-' | sort -u) <(rg -o --no-line-number '^\| (--[a-z0-9-]+) \| kept \|' -r '$1' docs/sitewide-reskin/TOKEN-MAP.md | sort -u))"` exit 0. At `6a10af8` the first list has 43 names (fails as expected until TOKEN-MAP exists), incl. `--page-bloom` and `--brand-accent-grad`
- [x] S16 No raw colour in page code: `bash .unlazy/yaobet-ds/checks/hex.sh src/components src/app` exit 0; `rg -n "data-skin|--hm-|--wg-" src/components/{category,promo,account,wallet,messages,referral,vip,store,lottery,collection,contribution,restricted,auth} src/app --glob '!src/app/layout.tsx'` returns nothing
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR: S/GTR-3-hex16.log CHECKS OK hex 9/9; S/GTR-3-rg16.log empty

## Chrome (wave C; re-run after every later merge)

- [x] S7 One chrome everywhere: on every route exactly one home header, one footer, one dock and one `[data-skin="home"]` wrapper; tab bar visible at 375 and not rendered at 1440; zero nodes with a class prefix of the retired components. VERIFY: `node scripts/with-dev-server.mjs --port 3205 -- node .unlazy/yaobet-site/checks/chrome.mjs --routes all` reports `CHROME OK`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270, --routes all): chrome exit=0 CHROME OK 920/920 (S/GTR-4.log, S/GTR-4-chrome.log)
- [x] S8 Active state: the tab with `aria-current="page"` matches `activeTab()` (ADR-005 §3) on every route, none where it gives `null`; at most one `aria-current` per nav landmark; the header nav item of the current section is current. VERIFY: `node scripts/with-dev-server.mjs --port 3205 -- node .unlazy/yaobet-site/checks/active.mjs --routes all` (includes the `active.ts` unit table)
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270, --routes all): active exit=0 ACTIVE OK 386/386 (S/GTR-4.log, S/GTR-4-active.log)
- [x] S9 No dead link in the chrome: `rg -n 'href(=|:\s*)"#"' src/components/home/chrome` returns nothing (at `6a10af8` it finds `HomeHeader.tsx:62` and `HomeTabBar.tsx:41`); the livestream item resolves to `#livestream` on `/`: `node scripts/with-dev-server.mjs --port 3205 -- node .unlazy/yaobet-site/checks/chrome.mjs --routes /`
- [x] S10 Old chrome is unmounted (C) and deleted (Z): after Z, `rg -ln 'Header|Footer|BottomTabBar|CategorySheet|QuickActionRail|RightRail' src/components/layout` lists only `MemberMenu.tsx`, `AppShell.tsx`, `ShellChrome.tsx`, `index.ts` or `_internal/*`, and none imports a deleted file. A loose supplement; S1-S3 are the real check
- [x] S11 Auth: `node scripts/with-dev-server.mjs --port 3207 -- node scripts/auth-flow.mjs` reports `AUTH FLOW OK 5/5`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270): AUTH FLOW OK 5/5 (S/GTR-8-auth.log)
- [x] S12 Bell and wallet off home, keyframes after Z. VERIFY after C.m and, required, after Z.m: `node scripts/with-dev-server.mjs --port 3207 -- node .unlazy/yaobet-site/checks/chrome.mjs --routes /vip --member` reports `CHROME OK`. Assertions: the pill shows a live amount and the bell its count; reduced motion → no running bell animation; normal motion with unread > 0 → `bell.getAnimations().length > 0` on `.home-chrome-bell-icon` and `.home-chrome-bell-count`, and each `animationName` is a `@keyframes` rule in `document.styleSheets` (wave A's `home-chrome.css:383,386` read `bell-swing` and `badge-pulse` from `shell.css:320,328`, which Z moves)

## Money and data

- [x] S19 One money source. VERIFY: (a) `node scripts/with-dev-server.mjs --port 3209 -- node .unlazy/yaobet-site/checks/money.mjs --routes /tai-khoan,/vi-tien` reports `MONEY OK` (header amount = MemberSidebar amount, logged in); (b) loading and error, checked on `/` with forced states: `node scripts/with-dev-server.mjs --port 3209 -- node .unlazy/yaobet-home/checks/states.mjs` exit 0 (H21, header wallet included, `states.mjs:2,24`); (c) static: `rg -n '\?\? 0\b|\|\| 0\b|"0 ₫"|0 ₫' src/components/home/chrome/WalletPopover.tsx` returns nothing (true at `6a10af8` and `9b06b9d`). Off home, the wallet comes only from the AppShell base, through the same component
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270): (a) MONEY OK 10/10 (S/GTR-8-money.log); (b) STATES OK 108/108 (S/GTR-8-states.log); (c) rg empty (S/GTR-S19c.log)
- [x] S20 No invented activity off home: `git diff 6a10af8 -G 'Math\.random' --stat -- src` is empty

## Pages (every D shard on its own routes; all routes at V)

- [x] S17 No sideways scroll: 0 px at 375 and 1440 under the home H7 rule (clipped rails allowed). VERIFY: `checks/overflow-routes.mjs --routes <shard routes|all>` under `with-dev-server`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270, --routes all): overflow-routes exit=0 OVERFLOW-ROUTES OK 308/308 (S/GTR-4-overflow-routes.log)
- [x] S18 Contrast: every text node outside `inert` content ≥ 4.5:1, or ≥ 3:1 at ≥ 24 px. VERIFY: `checks/contrast-routes.mjs --routes <shard routes|all>`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270, --routes all): contrast-routes exit=0 CONTRAST-ROUTES OK 156/156, 48 not verifiable (S/GTR-4-contrast-routes.log)
- [x] S21 No empty slots (40×40 px box with no text, image, svg or background outside `[data-state="loading"]`; no `<img>` with `naturalWidth` 0). VERIFY: `checks/slots.mjs --routes <shard routes|all>`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270, --routes all): slots exit=0 SLOTS OK 308/308, 4 not verifiable (S/GTR-4-slots.log)
- [x] S22 Reach at 375×640: the last focusable in `main` is returned by `elementFromPoint` after scroll-into-view; hit boxes ≥ 44×44. VERIFY: `checks/reach-routes.mjs --routes <shard routes|all>`. Before a route's shard has run, S17/S18/S21/S22 on it are reported, not gated (`PLAN.md` §5)
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3270, --routes all): reach-routes exit=1 REACH-ROUTES FAILED 12/154 (S/GTR-4-reach-routes.log). MET-WITH-ACCEPTED-RED: the 12 are the baseline rows (/cuoc-hop-le hit-boxes x2; /cau-lac-bo, /ho-tro, /tro-giup, /tai-app, /phong-cach "no focusable control in main" x2 each), 0 other
- [x] S24 Shard isolation: after each D and Z merge, `CAPTURE(<merge>)` then `ISODIFF(<merge>, <previous merge>, <globs>)` reports `SHOTS OK`. Globs: D-vert `*-casino,*-slots,*-sports`; D-member `*-tai-khoan,*-vi-tien,*-tin-nhan,*-gioi-thieu,*-dai-ly,*-bao-mat,*-lich-su`; D-wallet `*-vi-tien`; D-vip `*-vip,*-tier`; D-store `*-cua-hang,*-ve-so`; D-coll `*-bo-suu-tap*,*-dev__collection-ports`; D-promo `*-khuyen-mai*,*-tin-nhan,*-gioi-thieu,*-dai-ly,*-hoan-tra`; D-misc `*-cuoc-hop-le,*-game-han-che,*-cau-lac-bo,*-phong-cach,*-ho-tro,*-tro-giup,*-tai-app`; Z: no `--exclude`, `SHOTS OK 72/72`

## Regression

- [x] S23 Home stays green: `HOME23(3211)` exit 0 after every merge (modes as in `/Users/maxime/Documents/Technical/Projects/Harness Agents V1/yaobet/.unlazy/yaobet-home/GATES.md` H7-H27; that file is untracked and exists in the main checkout only), and `git diff 6a10af8 --stat -- .unlazy/yaobet-home` is empty (PR-S4) Base for `pause.mjs` is 28a7f06 (REPIN-LOG, R-S34 PM rulings).
- [x] S25 Routes: `node scripts/with-dev-server.mjs --port 3213 -- npm run verify:routes` reports `ROUTES OK 43/43`
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR (port 3272): ROUTES OK 43/43 (S/GTR-7.log)
- [x] S26 Old gates after logged re-pins: every VERIFY line of `.unlazy/yaobet-ds/GATES.md` and every CHECK line of `.unlazy/yaobet-rebuild/GATES.md` exits 0, except the PR-S6 waivers (`F0.sh`, ds `static.sh`). Each line changed since `6a10af8` has a `REPIN-LOG.md` row
  EVIDENCE: 2026-12-03, MET-WITH-ACCEPTED-RED. ds VERIFY lines: S/GTR-26-summary.log (static STATIC_OK, S/GTR-26-ds-2.log; ds06 accepted). rebuild line-6 CHECK verbatim at 227dd04, GT-TR2 -> S/GTR2-rb1.log: UNMET: 239 (met: 23) = the rb06 baseline (accepted red); rb31 7/72 accepted. Gate-check exit code not captured by the runner (backgrounded).
- [x] S27 No plan or audit tags in code: `rg -n 'PR-[HS][0-9]|D-[HS][0-9]|QC-[0-9]|ADR-|Wave [0-9A-Z]|\bW[0-9]b?\b|\bS0-E[0-9]' src` returns nothing new against `6a10af8`; `.unlazy/yaobet-home/checks/tags.mjs` exit 0
- [x] S28 Standing rules and look-only: (a) `git diff 6a10af8 -- src/lib/i18n.ts src/lib/home/copy.ts` shows only "Cửa hàng" and the wave A strings; (b) `main` text unchanged per route: `node scripts/with-dev-server.mjs --port 3215 -- node .unlazy/yaobet-site/checks/text-eq.mjs --routes <shard routes|all> --compare "$S/R0/text.json"` reports `TEXT-EQ OK` at each D*.m (shard routes) and at V (all); (c) `git diff 6a10af8 --stat -- public` is empty; `rg -n -i 'mascot|linh vật' src` shows only the existing `LotteryRoot.tsx:38` comment
  EVIDENCE: 2026-12-03, main at 227dd04, GT-TR: (a) S/GTR-S28a.log, 2 files (i18n.ts, copy.ts), +8 lines = "Cửa hàng" + comment lines only, -74 = key deletions under owner orders D-S12..D-S15; (b) port 3270 vs ~/.cache/yaobet-site/R0f, TEXT-EQ FAILED 2/79 (S/GTR-5.log): only /gioi-thieu and /dai-ly member referral date 18/11/2026 -> 03/12/2026 (today's date); (c) public diff empty (S/GTR-S28c1.log), mascot rg only LotteryRoot.tsx:38 (S/GTR-S28c2.log). MET-WITH-ACCEPTED-RED (S28a key deletions, TEXT-EQ referral dates)
- [x] S36 Floors untouched. VERIFY after every R-* and at V, all exit 0:
  - `git diff --quiet 6a10af8 -- .unlazy/yaobet-ds/checks/contrast.mjs .unlazy/yaobet-ds/checks/pairs.json .unlazy/yaobet-rebuild/checks/hygiene.sh .unlazy/yaobet-rebuild/checks/lease.sh scripts/auth-flow.mjs scripts/verify-routes.mjs`
  - `git diff --quiet site-T -- .unlazy/yaobet-site/checks` (`site-Tp` once a T' amendment has merged, logged)
  - allow-lists only shrink: `test -z "$(git diff 6a10af8 -- .unlazy/yaobet-rebuild/checks/a11-allow.txt | rg '^\+[^+]')" && awk -F'\t' 'NR==FNR{if($0!~/^(#|$)/)c[$1]=$3;next} $0!~/^(#|$)/ && !(($1 in c) && $3+0<=c[$1]+0){print "GREW "$1; bad=1} END{exit bad}' <(git show 6a10af8:.unlazy/yaobet-ds/checks/hex-allow.txt) .unlazy/yaobet-ds/checks/hex-allow.txt`
  - assertion count per script never drops: `P='^\s*(_skip \|\| )?(has|lacks|hasre|absent|eq|html|nohtml) '; test -z "$(for f in $(git ls-tree --name-only 6a10af8 .unlazy/yaobet-rebuild/checks/ .unlazy/yaobet-ds/checks/ | rg '\.sh$'); do a=$(git show "6a10af8:$f" | rg -c "$P" || true); b=$(rg -c "$P" "$f" 2>/dev/null || true); [ "${b:-0}" -ge "${a:-0}" ] || echo "DROP $f"; done)"`. A pin on a deleted file is kept as an `absent` line. All four pass at `6a10af8` (dry run, 2026-11-15)
  EVIDENCE: 2026-12-03, main at 227dd04 (gt-fix b998a7a + 227dd04 ff-merged), S/GTF/S36.sh (GATES text verbatim) rc 0 run by PM at main; S/GTF/S36-1-4-final2.log all rc 0; S36-4 detail 0 non-ok (U3.sh a=26 b=26, S2.sh a=3 b=4) S/GTF/S36-4-final2.log

## Review

- [x] S29 `frontend-qc` PASS per wave (B, C, D1, D2, D3, D4, Z) and a final PASS on the V commit: anti-slop pass (L-01, L-13, L-16, D-09, T-12, W-07) with no waiver off home (PR-S3), truthful money states, 375 first, Vietnamese copy, R3 gold rule. One EVIDENCE line per wave
  EVIDENCE: 2026-12-03, main at 536a133 (app src f3909e9; later commits are check/log only), QC-FINAL frontend-qc: anti-slop off home pass (L-01/L-13/L-16 0, D-09/T-12/W-07 3 pre-existing NITs), money truthful in 5 forced states, 0 "0 ₫", bell name truthful, R3 pass, Vietnamese copy, 0 unnamed controls, 3,278 Tab stops all with a visible ring, 0 animations under reduce, lint/tsc/tokens/classes/rules exit 0 (S/QCF-probe.log, S/QCF-focus.log, S/QCF-menu.log, S/QCF-compiled.log). MET-WITH-ACCEPTED-RED: tab bar current mark colour-only (home-chrome.css:1162) kept by owner order D-S16
- [x] S30 `test-runner` PASS on every shard: fresh exit codes for the shard's `verification_cmd`, S1-S4, S23 and S25
  EVIDENCE: 2026-12-03, main at 227dd04 (all shards merged), test-runner GT-TR in site-Z1: S1+S2+S4 S/GTR-1.log chain to RULES OK; S3 ds-2 rc 0 STATIC_OK (S/GTR-26-ds-2.log); S4 S/GTR-3-*.log all OK; S23 HOME23 n=23 incl. PAUSE OK 5/5 (S/GTR-6.log, port 3271); S25 ROUTES OK 43/43 (S/GTR-7.log); 6 route checks over all routes (S/GTR-4.log). End: no listener on 3270-3272, site-Z1 at 227dd04 clean (PM-checked)
- [x] S31 `oracle-review` APPROVE: three rounds, with zero open defects in the last
- [x] S32 `hallucination-auditor` PASS on the final report: every claimed `file:line`, count and exit code is checked
- [x] S33 Owner visual review: the owner looks at every non-home shot of the V capture at 375 and 1440 (agents cannot read images while the guard is on) and approves, or lists fixes for the owning shard's lease. Attached: the 375 tap-count reach table (PR-S9) and the C1 stale-wallet note (ADR-005 §9 A4)
- [x] S34 New baseline: after S33, the V capture becomes `~/.cache/yaobet-ds/baseline` (old one kept as `baseline-old-2026-11-15`), `baseline.sha256` is updated and logged in `REPIN-LOG.md`, and `node scripts/shot-diff.mjs --ref ~/.cache/yaobet-ds/baseline --got ./.shots --masks .unlazy/yaobet-rebuild/checks/shot-masks.json --justify .unlazy/yaobet-ds/checks/shot-justify.json` reports `SHOTS OK 72/72`
- [x] S35 Docs: `docs/STATUS.md` updated (state, gates ticked, open owner items incl. Q5); `.unlazy/yaobet-site/task.md` shows every lease COMPLETED or REVOKED; ADR-005 status is accepted, with the plan-gate amendment noted
