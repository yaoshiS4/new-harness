# REF-ICONS — icon map for the home redesign

Closes: the missing SVG paths the handoff points to (`H:247`), CODEBASE-MAP §7 "Icons".
`H:n` = `docs/home-redesign/HANDOFF.md` line n. Repo paths are relative to the yaobet root.

## 1. Rules

| Rule | Detail |
|---|---|
| Reuse first | An existing glyph is rendered with `<Icon name="…">` from `src/ui/Icon/Icon.tsx`. `src/ui/**` is never in a builder lease, so no glyph is added there |
| New glyphs | Drawn as inline SVG in one home icon module inside the primitives lease (`src/components/home/primitives/`). No third-party art, no icon package |
| Drawing spec for new glyphs | `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.7"` (`H:244`), round caps and joins, `aria-hidden="true"`, `focusable="false"` |
| Existing stroke widths | Existing glyphs carry 1.5-1.8 baked in. They are used as they are; the 1.7 of `H:244` applies to new glyphs only |
| Colour | Always `currentColor`; the parent sets the token. No hex in a glyph |
| Decoration | Every icon is `aria-hidden`; the name comes from the visible label or from REF-ARIA |
| Dots and shapes | Pulsing dots, pagination dots, rank medals and the league shield are CSS shapes, not icons |
| Private glyphs | `QuickActionRail.tsx` glyph functions are module-private. "Redraw" below means: copy the path into the home icon module and cite the source line in the commit message, not in a code comment |

## 2. Category nav and tab bar (`H:244-245`, `H:396`)

| Item | Size | Source | Verdict |
|---|---|---|---|
| Livestream (nav, tab bar) | 18 nav, 22 tab | none | new inline SVG needed: `camera` — rounded video-camera body with a triangular lens flap on the right |
| Livestream red dot | 6 | CSS | not an icon; `rec` colour dot at the glyph's top-right, pulse 1.6 s (`H:135`) |
| Casino trực tiếp (nav), Casino (tab bar) | 18, 22 | `src/ui/Icon/Icon.tsx:58` `chip` | reuse |
| Thể thao (nav, tab bar) | 18, 22 | `src/ui/Icon/Icon.tsx:51` `sports` | reuse |
| Nổ hũ | 18 | `src/ui/Icon/Icon.tsx:50` `slots` | reuse |
| Game bài | 18 | `src/components/layout/QuickActionRail.tsx:299` `CardsIcon` | redraw as `playingCards` (two overlapping playing cards). Not `card` at `Icon.tsx:53`, which is a payment card |
| Bắn cá | 18 | `src/ui/Icon/Icon.tsx:59` `fish` | reuse |
| Xổ số | 18 | `src/ui/Icon/Icon.tsx:60` `ticket` | reuse |
| Mini game | 18 | none | new inline SVG needed: `dice` — rounded square with three pips on the diagonal |
| Khuyến mãi, Câu lạc bộ VIP, Đổi điểm | — | — | no icon (`H:246`) |
| Trang chủ (tab bar only) | 22 | `src/ui/Icon/Icon.tsx:16` `home` | reuse |
| Tài khoản (tab bar) | 22 | `src/ui/Icon/Icon.tsx:20` `account` | reuse |

## 3. Header and wallet popover (`H:234-243`)

| Item | Size | Source | Verdict |
|---|---|---|---|
| Logo mark and wordmark | 24 (compact 20, `H:145`) | `public/assets/brand/logo.svg` | reuse the real brand asset; the diamond mark of `H:235` is a placeholder (`H:558`) |
| Search pill | 18 | `src/ui/Icon/Icon.tsx:33` `search` | reuse |
| Wallet button | 18 | `src/ui/Icon/Icon.tsx:18` `wallet` | reuse |
| Wallet disclosure caret | 14 | `src/ui/Icon/Icon.tsx:39` `chevronDown` | reuse |
| Notifications | 20 | none | new inline SVG needed: `bell` — bell outline with a short clapper arc below |
| Avatar fallback (inside the gold ring) | 20 | `src/ui/Icon/Icon.tsx:21` `user` | reuse |
| "Phiếu cược N" pill | — | — | no icon; text and count only |
| "Đăng ký" promo tag | — | — | no icon; text tag |
| Wallet popover links | — | — | no icon; text links (`H:238`) |

## 4. Badges and data chips (`H:193-208`)

| Item | Size | Source | Verdict |
|---|---|---|---|
| Mới | 11 | none | new inline SVG needed: `sparkle` — four-point star, filled |
| Hot | 11 | none | new inline SVG needed: `flame` — single flame, filled |
| Hũ | 11 | none | new inline SVG needed: `coinRing` — two concentric circles |
| Live player count chip | 11 | `src/ui/Icon/Icon.tsx:21` `user` | reuse, coloured `live.300` |
| RTP chip | — | — | no icon; text `RTP 97,0%` (`H:208`) |

## 5. Section controls

| Item | Size (visual / hit) | Source | Verdict |
|---|---|---|---|
| SectionHeader chevron (`H:172`) | 18 | `src/ui/Icon/Icon.tsx:40` `chevronRight` | reuse |
| Hero prev, rail prev | 20 / 44 | `src/ui/Icon/Icon.tsx:41` `chevronLeft` | reuse |
| Hero next, rail next | 20 / 44 | `src/ui/Icon/Icon.tsx:40` `chevronRight` | reuse |
| Pause motion, running state | 16 / 44 | none | new inline SVG needed: `pause` — two vertical bars |
| Pause motion, paused state | 16 / 44 | none | new inline SVG needed: `play` — right-pointing triangle |
| Ticker "Vừa thắng" pulse | 8 | CSS | not an icon |
| Livestream mute toggle, muted | 20 / 44 | none | new inline SVG needed: `volumeOff` — speaker with a diagonal slash |
| Livestream mute toggle, sound on | 20 / 44 | none | new inline SVG needed: `volumeOn` — speaker with two sound arcs |
| "TRỰC TIẾP" and "LIVE" tags | — | — | no icon; text tag, CSS dot |
| Viewer counts | — | — | no icon; text "N người xem" (`H:302`) |
| Favourite heart, off | 20 / 44 | none | new inline SVG needed: `heart` — outline heart |
| Favourite heart, on | 20 / 44 | none | same path, `fill="currentColor"`, colour `down` (`H:93`) |
| Leaderboard medal (`H:322`) | 26 | CSS | not an icon; circle with the rank digit |
| League shield (`H:335`) | 20×22 | CSS | not an icon; `clip-path` with the league code |
| "+N ›" chevron (`H:338`) | 12 | `src/ui/Icon/Icon.tsx:40` `chevronRight` | reuse |
| Odds movement (`H:342`) | — | text | the characters ▲ and ▼ (PR-H15), not SVG |
| Match pagination dots (`H:332`) | 6, active bar 22 | CSS | not an icon |

## 6. Floating actions, app banner, sheet (`H:374-384`, `H:393`, `H:424`)

| Item | Size (visual / hit) | Source | Verdict |
|---|---|---|---|
| Mini-game launcher | 68 round (mobile 58) | art slot | not an icon; image slot, stand-in `public/assets/placeholders/tile.svg` until art arrives (PR-H6) |
| CSKH | 22 / 44 | `src/ui/Icon/Icon.tsx:31` `support` | reuse (same glyph family as `QuickActionRail.tsx:382` `HeadsetIcon`) |
| Tải app | 22 / 44 | `src/components/layout/QuickActionRail.tsx:371` `QrIcon` | redraw as `qr` |
| QR code inside the popover | 96 | `src/components/layout/QuickActionRail.tsx:406` `QrGlyph` | redraw; decorative placeholder for the `[OWNER DATA]` slot `app.qr` (`H:561`) |
| Lên đầu | 22 / 44 | `src/components/layout/QuickActionRail.tsx:398` `CaretUpIcon` | redraw as `caretUp` |
| Close: app banner, popover, sheet | 18 / 44 | `src/ui/Icon/Icon.tsx:34` `close` | reuse |

## 7. State icons (REF-STATES)

| Item | Size | Source | Verdict |
|---|---|---|---|
| Retry button | 16 | `src/ui/Icon/Icon.tsx:48` `retry` | reuse |
| Error block | 20 | `src/ui/Icon/Icon.tsx:46` `warning` | reuse |
| Empty block | 20 | `src/ui/Icon/Icon.tsx:47` `empty` | reuse |

## 8. New glyph list (complete)

Fourteen glyphs, one module: `camera`, `dice`, `bell`, `sparkle`, `flame`, `coinRing`, `pause`, `play`, `volumeOff`, `volumeOn`, `heart`, `playingCards` (redraw), `qr` (redraw), `caretUp` (redraw). `QrGlyph` is redrawn beside the QR popover, not in the icon module.

## 9. Not used on the home page

No icon on: section eyebrows, footer links, genre tiles, partner pills, leaderboard tabs, livestream provider tabs, promo cards. Adding one there is out of spec.
