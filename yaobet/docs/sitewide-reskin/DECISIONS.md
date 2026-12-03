# Site-wide re-skin — owner request and decisions

Opened 2026-11-15. Builds on the home redesign (`docs/home-redesign/`), local branch `home-redesign` at `6a10af8`.

## Owner request (2026-11-15, verbatim intent)

1. Home page: the balance must look like the old version (reference screenshot: wallet icon, amount `6.886.000 đ`, gold "Nạp" button joined to the pill, chat-bubble notification icon with a count badge). The notification must animate as in the previous version.
2. "Đổi điểm" becomes the store label. "Khuyến mãi", "VIP" and the like get icons.
3. Then apply the home header, footer and colour palette to every other page so the whole site is consistent.

## Decisions

| ID | Decision | Source |
|---|---|---|
| D-S1 | The store link label is "Cửa hàng" (Vietnamese, sentence case) on the home link and the home promo tile. The VIP page wording "Đổi điểm ưu đãi" stays. | Owner answer 2026-11-15 |
| D-S2 | Icons go on the 3 header links only: Khuyến mãi, Câu lạc bộ VIP, Cửa hàng. No other nav item gains an icon. | Owner answer 2026-11-15 |
| D-S3 | Full re-skin: every non-home page gets the home header, footer, mobile tab bar and home colour tokens, and page bodies are restyled to the home look. | Owner answer 2026-11-15 |
| D-S4 | Work stacks on `home-redesign` (`6a10af8`) in a new local branch. `main` stays untouched; one merge at the end, owner-approved. No push. | Owner answer 2026-11-15 |
| D-S5 | The old balance pill and notification come from the pre-redesign header (`src/components/layout/Header.tsx`, `NotificationBell.tsx`, `src/components/wallet/WalletBalanceHeader.tsx`, keyframes `bell-swing`, `badge-pulse`, `notif-in` in `src/styles/areas/shell.css`). The owner screenshot is the visual reference. | PM default, from the request |
| D-S6 | Q5: the phone browser bar colour (`themeColor`, `src/app/layout.tsx:267`) changes from Wine-Gold `#1C1A17` to the home page black `#0C0D10` (`--hm-bg-page`, `tokens.css:553`). It needs an amendment shard and a logged re-pin of `I1.sh:13` (`I1-F5-theme-color`). | Owner answer 2026-11-15 |
| D-S7 | Q1: below 768 px every page hides the header nav row and the 3 links, exactly as on home. Phones navigate with the home tab bar and the lobby pages. | Owner answer 2026-11-15 (recorded, not a default; unblocks Z1 per PR-S9) |
| D-S8 | Q2: retire all 3 old extras: `QuickActionRail` (promo and jackpot cards), `CategorySheet`, and the old tabs Khuyến mãi, Nạp, Ví. Promo, deposit and wallet stay reachable from the header link, the gold "Nạp" and the balance pill. | Owner answer 2026-11-15 (recorded, not a default; unblocks Z1 per PR-S9) |
| D-S9 | Fix the home palette's two design-system colour misses in wave B, accepting a small change on `/`. (1) `--win` / `--loss` (`tokens.css:157-158`, today `#3fb58a` / `#f0937a`, luminance gap 11.9%) are brought within the 5% WINLOSS rule. (2) `--modal-border`, `--toast-border`, `--tooltip-border` (`tokens.css:420-424`, `#3a3d44` on `--surface-3` `#1c1f24`, 1.52:1) reach the 3:1 ui rule. S13 against R0 may differ only in these 5 names and the elements that read them; the PM records that diff, then captures a new home reference `R0b` (new folder, R0 kept) that C.m onward compares against. | Owner answer 2026-11-16 |
| D-S10 | (2026-11-16) The dropdown panel (`.ui-dropdown-panel`, `src/ui/ui.css:1335`, used by the restricted-games, message-centre and contribution-rate filters) gets the same overlay border as modals, toasts and tooltips; today it uses `--line-default` at 1.52:1 on `--surface-3`. Lands in Z1 with the other ui.css cleanups. |
| D-S11 | (2026-11-16) The Livestream links (header nav and tab bar) go to `/#livestream`. When the home livestream feed is empty the section renders nothing, so the link lands at the top of home. Accepted as is: no hidden or placeholder anchor, and the home look stays frozen. |
| D-S12 | (2026-11-16) Unknown pages show the app's own 404 inside the shared chrome: code 404, heading "Không tìm thấy trang", body "Trang bạn tìm không tồn tại hoặc đã được di chuyển. Hãy quay lại trang chủ để tiếp tục.", gold button "Về trang chủ" to `/`. Owner approved the wording. |
| D-S13 | (2026-12-01) Owner order: remove every pause button on the site ("not need it"). Today they sit in 5 home sections: hero, win ticker, leaderboard, match carousel, partners (`PauseButton`). Accepted: `/` changes for this; the home check `pause.mjs` is re-pinned to assert no pause button. Automatic pausing (hover, focus, off-screen, reduced motion) stays where it exists. |

## Known consequences (told to the owner)

- Every reference screenshot of a non-home page will change. The shot gate needs a new baseline after an owner visual review, which only the owner can do while the image-read guard is on.
- Old exact-rebuild checks that pin the previous header, footer or colours will need re-pins through a check builder, logged before and after.
- Standing rules still apply: no legal or regulatory text, no mascots, no plan or audit tags in code, Vietnamese UI copy, English code, 375 px first, money shown truthfully.
- 2026-11-30 Owner decision: keep the `vi.rg` copy (18+, hotline, self-exclusion, limits) in `src/lib/i18n.ts`, even though the retired Footer was its only reader.

- D-S14 (2026-12-01, owner, final): remove the header wallet dropdown on every route; the balance pill and the "Nạp" end stay; the amount links to /vi-tien.

- D-S15 (2026-12-02, owner): the member menu item "Hỗ trợ" links to `/ho-tro`, not `/`.

- D-S16 (2026-12-03, owner, final): keep the bottom tab bar current-tab mark as colour only (`src/styles/areas/home-chrome.css:1162`, gold text, 1.34:1 vs a resting tab). No top bar or other mark; `/` stays unchanged. Logged as an accepted red for site gate S29 (WCAG 1.4.1 finding from QC-FINAL).

- D-S17 (2026-12-03, owner, "yes to all" on the 5 open items): (1) drop the unused `vi.notifications.feed` strings (`src/lib/i18n.ts:322`); (2) drop the unused `ui/Sheet` (`src/ui/Sheet/`, `src/ui/index.ts:25-26`); (3) unknown routes return HTTP 404, not 200 (cause: `src/app/[vertical]/loading.tsx` streams before `notFound()`), with the same 404 look (D-S12 gold "Về trang chủ"); (4) the PrivilegeComparison state label and (5) the "Trung tâm nhiệm vụ" 0 stay as they are until the owner supplies copy and data. Item 1 is an owner-approved change to site gate S28(a) (i18n diff vs `6a10af8`).

- D-S18 (2026-12-03, owner, "Keep, update checks"): keep the real 404 (be939aa: root `src/app/loading.tsx` deleted, slug check in `src/app/[vertical]/layout.tsx`) and its side effect: the 4 redirect stubs (/bao-mat, /lich-su, /hoan-tra, /game-han-che) answer a real 307 instead of 200 + 1 s meta refresh. Supersedes PR-40/PR-41 (`docs/rebuild/PM-RULINGS.md:96,102`). `scripts/verify-routes.mjs` is updated to expect 404 and 307; rebuild checks that assert the old behaviour or `src/app/loading.tsx` (S6-loading-copy, HF3, HF4) are accepted reds; the 3 PR-45 redirect shots are re-captured for owner approval.
