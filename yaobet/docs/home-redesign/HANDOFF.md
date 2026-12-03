# Home page redesign — implementation guide for Claude Code

This guide is the build spec for the redesigned home page: desktop, desktop compact, and mobile. It was written for Claude Code (or any engineer) building it into the existing frontend codebase.

---

## 0. How to use this package

```
yaobet-home-handoff/
├─ HANDOFF.md                ← this file (the spec)
├─ screenshots/              ← full-page renders, the visual source of truth
│   desktop-logged-in.png · desktop-logged-out.png · desktop-compact.png · mobile-logged-in.png
├─ static-snapshot/          ← rendered DOM frozen at one moment; open in a browser
│   desktop.html · desktop-logged-out.html · compact.html · mobile.html
├─ prototype-source/         ← prototype source: markup plus a JS class holding all behaviour and sample data
│   Main.dc.html (desktop) · Compact.dc.html · Mobile.dc.html
└─ assets/                   ← all sample imagery, named by slug
    hero/ games/ jackpot-wide/ mini-games/ livestream/ sports/
```

**Source-of-truth order:**
1. This file, for behaviour, data contracts and rules.
2. The screenshots, for the look.
3. `static-snapshot/*.html`, for exact sizes, spacing and colours (inspect with devtools).
4. `prototype-source/*.dc.html`, for timing and state logic. Look in the `class Component` block at the bottom: `onTick()` and `renderVals()`.

**Rules for Claude Code:**
- **Read the repo first.** Use the project's existing framework, router, styling system, i18n, data-fetching and component library. Do **not** copy the prototype's inline styles or its `<sc-for>`/`<sc-if>`/`{{…}}` template syntax. It's a design-tool format, not production code.
- **Turn every hex value and size below into design tokens or theme variables.** Don't scatter literals.
- **Build shared primitives first** (§3), then sections (§4) in page order. Get each section reviewed before moving on.
- **Sample data in the prototype is fake.** Wire every section to a data source through the contracts in §6. Where no API exists yet, use a typed mock adapter behind the same interface. Never hard-code the data in components.
- **Prototype images are placeholders** made for the redesign. Production art comes from the content team (artwork spec in §8).
- **Ask before** adding a new dependency (carousel library, animation library, etc.). CSS scroll-snap plus a small hook covers every carousel here.

---

## 1. Scope

**In scope:** the home page only, in three layouts:

| Layout | Viewport | Reference |
|---|---|---|
| Desktop (default density) | ≥ 1024 px, content max 1280 px | `Main.dc.html`, `desktop-*.png` |
| Desktop compact | same widths, denser | `Compact.dc.html`, `desktop-compact.png` |
| Mobile | 360–767 px (designed at 390 × 844) | `Mobile.dc.html`, `mobile-logged-in.png` |

**Compact is a density variant, not a separate page.** Implement it as a density token set (§2.6) switched by a flag. A user setting or an A/B test decides which density ships; the PM decides that, not the build.

Tablet (768–1023 px) has no dedicated design. Use the desktop layout. Its flex-wrap rules already reflow there (§4); verify it doesn't overflow.

**Out of scope:** lobby/detail pages, bet slip, login flows, wallet flows, search results. Home-page links point to them; use the existing routes or `#` placeholders with a `TODO(route)`.

**Product rules (from the PM; do not "improve" these away):**
- The header has **no "Rút tiền" (withdraw) button**. Withdraw lives only inside the wallet popover.
- There is **no "Trang chủ" item** in the category nav. The logo goes home.
- The home page shows the **main component only**. No filter or sort tabs on rows or sports; those belong to lobby pages.
- Game card captions show **game name and provider only**. No last-played time, release date, player count text, or volatility text.
- **One badge per game**, the same everywhere (§3.3).
- There's **no "Chơi thử miễn phí" (free demo) anywhere**.
- There's **no trust strip** (Nạp nhanh / Hỗ trợ 24/7 …).

---

## 2. Design tokens

### 2.1 Colour (dark theme only)

| Token | Hex | Use |
|---|---|---|
| `bg.page` | `#0C0D10` | page background |
| `bg.footer` | `#090A0C` | footer |
| `bg.surface` | `#15171B` | cards, inputs, popovers |
| `bg.surface-2` | `#111215` | ticker, partner strip |
| `bg.raised` | `#1C1F24` | odds buttons, avatar |
| `border.subtle` | `#22252B` | dividers, header bottom |
| `border.default` | `#2A2D33` | card borders |
| `border.strong` | `#3A3D44` | ghost button |
| `text.primary` | `#F2EDE3` | ivory body text |
| `text.secondary` | `#C9C3B8` | |
| `text.muted` | `#A8A296` | captions, provider line, nav |
| `text.faint` | `#8F897E` | |
| `gold.500` | `#D6B97C` | **primary actions only** (Nạp tiền, CTAs), active states |
| `gold.400` | `#E4CB93` | gold hover |
| `gold.300` | `#E8D3A4` | secondary gold text |
| `gold.amount` | `#F7D27A` | money amounts in jackpot and RTP |
| `gold.border` | `#6B5D3E` / `#4A4335` / `#3A3426` | jackpot frames, Hũ badge |
| `on-gold` | `#14110A` | text on gold |
| `live.500` | `#3FB58A` | live/online states only |
| `live.300` | `#7FD9B2` | live text, odds up ▲ |
| `danger.500` | `#C9363B` | Hot badge, LIVE tag, notification count |
| `rec` | `#E5484D` | pulsing "live" dot |
| `down` | `#F0937A` | odds down ▼, favourited heart |

**Rule:** gold is spent on primary actions. If everything is gold, nothing is. Never use emerald for anything that isn't live.

### 2.2 Typography

- **Display:** `Playfair Display` 500/600. Section titles, hero headings, jackpot total, brand wordmark.
- **UI/body:** `Be Vietnam Pro` 400/500/600/700. Everything else. It was chosen for Vietnamese diacritics; don't swap it.
- Self-host both (subset `latin` + `vietnamese`); don't load them from Google Fonts in production.
- Use `font-variant-numeric: tabular-nums` on **every** changing number: balances, jackpots, counters, odds, timers.

| Role | Desktop | Compact | Mobile |
|---|---|---|---|
| Section title (Playfair 500) | 24 | 20 | 21 |
| Hero heading (Playfair 600) | 48 / 1.08 | 38 | 20 |
| Hero sub-heading | 26 | — | 12 |
| Jackpot total (Playfair 600) | 44 | 34 | 28 |
| Card title | 14 / 600 | 14 | 12 / 600 |
| Card provider | 12, `text.muted` | 12 | 11 |
| Eyebrow / kicker | 12, 600, `letter-spacing .16em`, uppercase, gold | | 10 |
| Body | 15 / 1.5 | 15 | 14 / 1.5 |

### 2.3 Radius
Pills `999px` · hero `20` (compact 18) · jackpot/leaderboard panels `22` · cards and posters `14` · mini, sports and stream tiles `18` · buttons `10–12` · small chips `7–8`.

### 2.4 Spacing and layout
- Content container: `max-width: 1280px; margin: 0 auto; padding-inline: 32px` (mobile 16).
- Section gap: **32px** desktop, **22px** compact, **20px** mobile.
- Header: sticky, `rgba(12,13,16,.9)` + `backdrop-filter: blur(14px)`, bottom border `border.subtle`.
- Row gap between cards: 16 (compact 12, mobile 10).

### 2.5 Motion
| Name | Spec |
|---|---|
| hero autoplay | 6 s per slide; track `transform` 0.75 s `cubic-bezier(.2,.7,.2,1)` |
| hero content in | fade + 14px rise, 0.8 s |
| card hover | poster `scale(1.04)` + shadow, 0.25 s; diagonal sheen sweep 0.7 s |
| tile hover | inner image `scale(1.05)`, 0.4 s |
| lift | `translateY(-3px)` + border to `#4A4335`, 0.18 s |
| win ticker | marquee 60 s linear, infinite, pause on hover |
| partner strip | marquee 45 s linear, infinite, pause on hover |
| match carousel | advance every 5 s; slide-in 18px + fade 0.6 s; pause on hover |
| live dot | opacity pulse 1.6 s |
| new leaderboard row | drop-in 10px with gold flash, 0.6 s |

`prefers-reduced-motion: reduce` turns off marquees and autoplay. Keep content static, keep manual controls working, and set transition durations to 0.

### 2.6 Density tokens (compact vs default)

| Token | Default | Compact |
|---|---|---|
| section gap | 32 | 22 |
| header padding-y / logo | 18 / 24px | 10 / 20px |
| nav item padding-y | 12 | 8 |
| hero height | 360 | 296 |
| hero art height | 272 | 214 |
| hero thumb | 44 | 34 |
| promo-card art height | 170 | 136 |
| win-ticker height | 52 | 42 |
| game card width | 188 | 150 |
| Top-10 rank numeral | 40px | 32px |
| row gap | 16 | 12 |
| mini-game image height | 200 | 136 |
| livestream player height / room thumb | 340 / 120×68 | 270 / 100×56 |
| jackpot top-3 row min / image min | 194 / 150 | 150 / 112 |
| jackpot rank numeral | 56 | 44 |
| leaderboard row padding / avatar | 8 / 34 | 5 / 28 |
| sports tile row min | 196 | 150 |
| odds button height | 40 | 34 |
| partner pill | 56 × min 140 | 42 × min 120 |
| footer padding | 48/32 | 32/24 |

Known compact issue: at 150px cards a row of 7 doesn't fill 1280px. Return about 9 items per row in compact (§6), or leave the gap; the PM hasn't decided.

---

## 3. Shared primitives (build these first)

### 3.1 `SectionHeader`
Playfair title plus a chevron icon; the whole thing is a link to the matching lobby (`align-self: flex-start`). **No subtitle line, no "Xem tất cả" text, no filter chips.**

### 3.2 `GameCard` (used by Top 10, Chơi tiếp, Vì bạn…, Mới ra mắt, RTP cao nhất)

```
┌──────────────┐  poster: aspect-ratio 4/5, radius 14, 1px border.default, object-fit cover
│[Badge]  [Chip]│ ← top-left: status badge (§3.3); top-right: data chip (§3.4)
│              │
│   artwork    │ ← hover/focus-within: dark gradient overlay + full-width gold CTA (44px)
└──────────────┘
 [N] Game name…   ← 14/600, ONE line, ellipsis, title attr = full name
     Provider     ← 12, text.muted, ONE line, ellipsis
```

- **Width:** 188 desktop, 150 compact, 120 mobile (poster 120×150).
- **Caption rule (the PM flagged this):** the title and provider are each **exactly one line**, with `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`, and a `min-width: 0` flex parent. Every card in every row has the same caption height. Never use `line-clamp: 2`.
- **Top 10 variant:** a large rank numeral (40px, 700, `#6E6A62`, tabular) sits **to the left of the caption, below the poster** (Apple TV desktop style). On mobile it's overlaid at the poster's top-left (34px, 800, white, text-shadow) and the status badge is hidden. Rank 10 needs `min-width` so "10" doesn't push the caption.
- **CTA label:** live tables say "Vào bàn"; slots and others say "Chơi ngay"; the Chơi tiếp row says "Chơi tiếp". `aria-label="{cta} {name}"`.
- **Accessibility:** the whole card is reachable by keyboard, the overlay shows on `:focus-within`, and the rank is announced via a visually-hidden "Hạng N". **The `.sr-only` element needs a positioned ancestor (`.card { position: relative }`).** Without one it caused a 480px horizontal page scroll in the prototype.

### 3.3 Badge system: one badge per game, everywhere
Pill, 22px tall (mobile 18), radius 999, 11px/700, 4px icon gap, top-left 8px.

| Badge | Bg | Text | Border | Icon |
|---|---|---|---|---|
| **Mới** (new) | `#D6B97C` | `#14110A` | same | 4-point sparkle |
| **Hot** | `#C9363B` | `#FFFFFF` | same | flame |
| **Hũ** (jackpot) | `rgba(12,13,16,.82)` | `#F7D27A` | `#6B5D3E` | coin ring |

- **Priority when a game qualifies for several: Mới > Hot > Hũ.** Show only one.
- The badge comes from the **game entity** (backend flags `isNew`, `isHot`, `hasJackpot`) and is resolved by one shared `badgeOf(game)` util. Never set it per row.
- Badges are never baked into artwork.

### 3.4 Data chip (top-right of the poster)
Same pill shape as the badge, with a dark translucent background:
- **Live player count** (Top 10 only): person icon in `#7FD9B2`, number `tabular-nums`, border `rgba(63,181,138,.5)`. Updates live (§5).
- **RTP** (RTP row only): text `RTP 97,0%`. Keep the space between "RTP" and the value (it went missing once); gold text, border `#6B5D3E`.
- No other chips.

### 3.5 Buttons
- **Primary (gold):** bg `gold.500`, text `on-gold`, 700, height 44–48, radius 12, hover `gold.400`.
- **Ghost:** 1px `border.strong`, ivory text, hover border gold.
- **Icon button:** 44×44 (40×40 on tiles), radius full or 12, bg `rgba(12,13,16,.55–.7)`.
- **Minimum hit target is 44px** on anything touch-reachable.

### 3.6 `Rail` (horizontal row)
Horizontal scroll, `scroll-snap-type: x mandatory`, hidden scrollbar, `padding: 8px 4px 12px; margin: -8px -4px 0` so the hover scale isn't clipped. Add prev/next buttons on desktop hover (not in the prototype; recommended for mouse users).

### 3.7 `AutoCarousel` hook
Shared by the hero (6 s) and matches (5 s):
- Index, auto-advance, pause on hover and focus.
- Pause when the tab is hidden (`visibilitychange`).
- Reset the timer on manual navigation.
- Honour reduced motion.

---

## 4. Page sections (desktop order)

Order is fixed. Logged-in vs logged-out differences are marked **[in]** / **[out]**.

### 4.0 Header (sticky)
- **Row 1:**
  - Logo (diamond mark plus `YAOBET` wordmark in Playfair 600, 24px, letter-spacing .2em). The brand name is a placeholder; use the real one.
  - Search pill: max 420px, 44px tall, radius 22, placeholder "Tìm trò chơi, nhà cung cấp, trận đấu".
  - Right side **[in]**:
    - Wallet button (label "Ví của bạn" + balance) opens the **wallet popover**: real balance, bonus balance with wagering progress bar (emerald), VIP tier progress (gold), a primary "Nạp tiền" button, and text links "Rút tiền · Lịch sử giao dịch · Đặt giới hạn".
    - Primary **Nạp tiền** button.
    - Notifications (count badge in gold).
    - Avatar ring in gold (tier).
    - If the bet slip has picks, also show a "Phiếu cược N" pill (emerald outline).
  - Right side **[out]**: ghost "Đăng nhập" + gold "Đăng ký" (with a small promo tag).
- **Row 2, category nav with an 18px line icon before each item** (stroke 1.7):
  - Livestream (camera icon with a pulsing red dot) · Casino trực tiếp · Thể thao · Nổ hũ · Game bài · Bắn cá · Xổ số · Mini game.
  - Right-aligned text links with no icons: Khuyến mãi · Câu lạc bộ VIP · Đổi điểm.
  - Colour `text.muted`, hover ivory. Use the codebase's icon set if it has equivalents; otherwise take the SVG paths from `Main.dc.html`.

### 4.1 Hero: slider plus two promo cards
Layout is flex-wrap. The slider column is `flex: 999 1 620px`; the promo column is `flex: 1 1 320px`, height 360, so it wraps under on narrow screens.

**Slider:**
- **Slides:** height 360, radius 20. Each slide is `flex: 0 0 calc(100% − 56px)` and **`box-sizing: border-box`**. The gap is 16px. The track moves by `translateX(calc((100% − 40px) × −index))`, so the next slide peeks 40px on the right.
- **Without `border-box`, the 1px borders make each slide 2px wider**, the track drifts, and the previous slide shows on the left. This was a real bug in the prototype.
- **Inactive slides** have opacity 0.45.
- **Slide 1** is a full-bleed image banner (`assets/hero/slide-1-banner.jpg`, `object-fit: cover; object-position: left center`).
- **Slides 2–5** are text plus transparent PNG art:
  - Each has a radial gradient background, an eyebrow, Playfair heading plus sub-heading, a body line and a gold CTA. The text column is max-width 440 with 44/48 padding.
  - The art sits on the right (`right 48; top 16; height 272`).
  - **Never combine `transform: translateY(-50%)` centring with an animation that animates `transform`.** The animation's end state (`transform: none`) overrides it and the art drops half out of view. Position the art without transforms, or wrap it.
- **Arrows:** prev/next, 44px circles, bottom-right (right 72, bottom 18).
- **Progress tabs:** a strip below the slider, `auto-fit minmax(150px,1fr)`. Each tab has a 2px progress bar that fills over 6 s (paused while the slider is hovered), a 44px thumbnail, and a title plus a one-line ellipsis sub-line. Clicking a tab jumps to that slide.
- **Data:** slides come from the CMS/promotions API (§6), not hard-coded. Each slide is either `type: image` (banner) or `type: composed` (eyebrow/heading/sub/body/cta/art/bg).

**Promo cards** (two stacked, each `flex: 1`, radius 20, padding 22, art bottom-right overflowing):
1. Tournament card (emerald gradient): title, prize line, "Bắt đầu sau" plus a **live countdown** (`14 ngày 05:59:12`, 24px tabular).
2. **[in]** "Ưu đãi của bạn": personal offers summary plus "N ưu đãi đang chờ nhận" with a pulsing dot. **[out]** "Thưởng nạp lần đầu" + "Đăng ký ngay".

### 4.2 Live win ticker
- Height 52, radius 14, `bg.surface-2`. Pulled up under the hero (`margin-top: −16px`).
- **Left label:** "Vừa thắng" with an emerald pulse.
- **Track:** an infinite marquee. Each item is a 26px game thumb, masked name `Hoa***`, "thắng", amount in gold, and "· game name". Edge fade mask.
- Duplicate the list for a seamless loop. Pause on hover.

### 4.3 Top 10 hôm nay (always; shown first, logged in or not)
- A `Rail` of 10 `GameCard`s, Top-10 variant, with the live player-count chip.
- Counts update in real time (smoothly; no jumps of more than about 3% per tick).

### 4.4 Chơi tiếp **[in only]**
- The same `GameCard` (same size as Top 10), CTA "Chơi tiếp", caption is name plus provider.
- Shows the user's recent games, newest first. **No "last played" text.** Hide the section if the list is empty.

### 4.5 Mini game độc quyền
- A three-card grid (`auto-fit minmax(300px,1fr)`), radius 18, each with its own tinted bg and border.
- **Card content:** an image (height 200, cover); then a row with the name (17/600, one line), a **live duration line** and a gold CTA.
- **Duration lines:**
  - Gacha "Kết thúc sau {d h:m:s}", CTA **[in]** "Quay miễn phí" / **[out]** "Chơi ngay".
  - Vé cào "Kỳ này còn {…}", CTA "Mua vé".
  - Vòng quay vàng "Làm mới sau {…}", CTA "Quay ngay".
- **Nothing else on the card** (the PM asked for only image, name, duration and CTA).

### 4.6 Livestream
- **Header row:** title, total viewers with a red pulse, and on the right a provider tab strip (pills, 36px, the active one gold-bordered).
- **Player** (`flex: 7 1 520px`, height 340):
  - Stream poster or video.
  - Top-left: "TRỰC TIẾP" red tag plus a viewer count.
  - Top-right: mute toggle (default **muted**).
  - Bottom gradient bar:
    - "{Provider} · Phiên #{round}" and the room title.
    - A round-phase box: "Thời gian đặt cược 18s" (emerald) or "Đang mở kết quả" (gold), plus a **road** of the last 10 results as 16px dots (T/X or C/L) or a pot amount for Bầu cua.
    - A gold "Vào chơi" button.
- **Room list** (`flex: 3 1 280px`): three tab buttons, each with a 120×68 thumb plus LIVE tag, title (one line), "N người xem" and an optional pot. The active one gets a gold-tinted border and background.
- **Round cycle in the mock:** 30 s (20 s betting + 10 s result). Real data comes from the stream provider.

### 4.7 Hũ vàng (70%) plus Bảng xếp hạng (30%)
Flex-wrap: `flex: 7 1 620px` and `flex: 3 1 320px`, `align-items: stretch`. **Both panels must end at the same height, with no empty band.**

**Jackpot panel** (radius 22, radial gold-brown gradient, border `#3A3426`, padding 24):
- **Head:** the eyebrow "Hũ vàng · tổng 8 hũ đang chạy"; the **total** in Playfair 44, ticking up live. On the right, a "Lần nổ gần nhất" box (amount, game, time).
- **Top 3** (grid `auto-fit minmax(220px,1fr)`, rows `minmax(194px,1fr)`). Each card is a column:
  - The wide art image (3:2, `object-position: center 80%`).
  - Rank numeral top-left (Playfair 56, white with a dark stroke).
  - Favourite heart top-right (40px).
  - **A 44px amount strip below the image** (gold `#F7D27A`, 18px, top border). **Never overlay the amount on the art**, because it covers the baked-in game title.
- **Ranks 4–8:** a grid of small cards (`auto-fit minmax(140px,1fr)`), each with a 3:2 image plus rank chip, and below it the name (one line) and amount.
- No "Tất cả game Nổ hũ" button (removed).

**Leaderboard panel** (radius 22, `bg.surface`, padding 22):
- **Head:** emerald pulse, "Bảng xếp hạng", "Hôm nay", and a "Thể lệ" link.
- **Segmented tabs:** Thắng lớn · Hệ số cao · Vừa thắng.
- **Seven rows** spread evenly (`justify-content: space-between`, `flex: 1`). Each row has:
  - A rank medal, 26px (gold `#D6B97C`, silver `#C9CED6`, bronze `#C9875A`, then `#23262C`).
  - A 34px game thumb.
  - The masked name, with "game · ×multiplier" (or "game · amount") below.
  - The main value on the right (amount, or ×multiplier on the Hệ số cao tab).
- **Vừa thắng tab:** a live feed. A new row drops in at the top every ~4 s with a gold flash; the time is shown as "vừa xong" or "N giây trước".

### 4.8 Thể thao (one zone, split into two)
Flex-wrap: match carousel `flex: 38 1 420px` and provider grid `flex: 62 1 560px`. **No filter tabs.**

**Match carousel:**
- **Three compact match cards visible**, rotating through 5 every 5 s (pause on hover), with dot pagination below (the active dot is a 22px gold bar).
- **Card** (radius 14, padding 10/14):
  - **Top line:**
    - A league **shield** (20×22, league colour, `clip-path` shield shape, league code).
    - League name in uppercase, muted.
    - Status: "Trực tiếp · 71′" (emerald) or "Sắp diễn ra".
    - "+142 ›" link to the match (`aria-label` "Vào trận A – B, thêm 142 kèo").
  - **Teams row:** home name plus a 26px crest circle | a score box (live score with "Hiệp 2", or kick-off time with the date) | away crest plus name.
  - **Odds row:** "Chấp {line}" with two odds buttons | divider | "Tài xỉu {line}" with two odds buttons.
    - Buttons are 40px tall; selected is gold.
    - Live odds show ▲ in `#7FD9B2` or ▼ in `#F0937A` when they move.
    - Selecting an odd adds it to the bet slip (header pill count). Only one side per market at a time.

**Provider grid:**
- 3 columns × 2 rows (`minmax(196px,1fr)`):
  - **SABA Sports** is tall: column 1, rows 1–2.
  - **K-Sports** and **BTi Sports** take the top-right cells.
  - **Esports & thể thao ảo** is wide: columns 2–3, row 2.
- Each tile is a full-bleed image (`object-position: left bottom`, so the provider name baked into the bottom-left is never cropped), the whole tile links to the provider lobby, and a favourite heart sits top-right.

### 4.9 Khám phá theo thể loại **[out only]**
Six genre tiles (`auto-fit minmax(180px,1fr)`), each 96px tall with an image, a left-to-right dark gradient and the label. **Not shown when logged in.**

### 4.10 Personal and discovery rows (`GameCard` rails)
1. **[in]** "Vì bạn hay chơi {genre}": recommendations driven by the user's top genre. Caption is name and provider. **No player count.**
2. "Mới ra mắt": newest games. Caption is name and provider. **No release date.** These games will naturally carry the Mới badge.
3. "RTP cao nhất": the RTP chip on the poster. Caption is name and provider. **No volatility text.**

### 4.11 Đối tác (partner strip)
- A small uppercase label "ĐỐI TÁC".
- A full-bleed band (`margin-inline: −32px`) with an infinite marquee of partner pills, 56px tall, radius 12, `#1A1C21`, edge fade mask.
- Use real partner logos (monochrome or ivory) when available; the prototype shows text.

### 4.12 Footer
Four columns (`auto-fit minmax(220px,1fr)`):
- Brand.
- "Về chúng tôi" (Giới thiệu, Tải ứng dụng, Điều khoản và điều kiện).
- "Hỗ trợ" (Trung tâm trợ giúp, Tỷ lệ tính cược theo trò chơi, Trò chơi không áp dụng khuyến mãi).
- "18+ Chơi có trách nhiệm" (Đặt giới hạn nạp và thua, Nhắc thời gian chơi, Tạm nghỉ hoặc tự loại trừ, hotline).

The bottom bar holds the copyright and the "Chỉ dành cho người từ 18 tuổi trở lên." line. **Responsible-gaming links are mandatory; don't drop them.**

### 4.13 Floating quick actions (fixed, right 20px, vertically centred, z above content)
1. **Mini-game launcher:**
   - A 68px round button with the gacha art, a red count badge (free plays: 2 **[in]**, 1 **[out]**) and a gold "Mini game" label below.
   - It opens a 300px popover listing the 3 mini games (48px thumb, name, status line in each game's colour).
   - The status shows the free spins left or a live countdown.
2. **Dock** (64px wide, radius 16):
   - **CSKH** (live-chat entry).
   - **Tải app**, which opens a QR popover ("Quét mã để tải ứng dụng · iOS và Android").
   - **Lên đầu** (scroll to top).

Only one popover is open at a time; close on outside click and Esc.

**Known issue:** at 1440px the dock (right 20, 64–68px wide) overlaps the hero promo cards, whose content reaches x=1360. Either reserve a right gutter of 96px or more at widths below 1500, or collapse the dock into one button that expands. Raise this with the PM.

---

## 4M. Mobile (390 × 844 reference)

**Structure:**
1. A dismissible **app banner** at the very top ("Ứng dụng Yaobet / Nhanh hơn, đăng nhập bằng vân tay" with a "Tải app" button).
2. A **header**: logo, then **[in]** wallet button and gold "Nạp", or **[out]** Đăng nhập and Đăng ký.
3. A scrollable body (padding 16, section gap 20, bottom padding 96 to clear the tab bar).
4. A **bottom tab bar** with 5 items (Trang chủ · Livestream · Casino · Thể thao · Tài khoản), min-height 48, safe-area padding.

The bottom tab bar is the one place "Trang chủ" exists; this is intentional, because mobile has no nav row.

**Section order:**
1. Hero slider.
2. Two promo cards side by side.
3. Ticker.
4. Top 10.
5. Chơi tiếp.
6. Mini game (horizontal rail).
7. Livestream.
8. Jackpot plus leaderboard, stacked.
9. Sports.
10. Vì bạn / Mới ra mắt / RTP.
11. Đối tác.
12. Footer.

**Hero:**
- Height 150, radius 16, slide `flex: 0 0 calc(100% − 48px)` with `box-sizing: border-box` and a 10px gap.
- The track has `padding-left: 16px`, so the translate step is **`calc((100% − 54px) × −index)`**: 100% is the track's border-box (padding included), while slide widths are percentages of its content box. Getting this wrong drifts 16px per slide.
- Text column max 224px; heading is Playfair 20, one line.
- Art is 118px tall, at right −6, vertically centred with `top:0; bottom:0; margin:auto 0`.

**Cards:** 120×150 posters, caption 12/11px with a one-line ellipsis. Top-10 rank is overlaid top-left on the poster and the status badge is hidden there.

**Sports:** two match cards visible, provider tiles in a horizontal rail.

**Floating:** CSKH (44px) plus a mini-game button (58px) at bottom-right, above the tab bar (bottom 92). The mini-game sheet opens as a bottom sheet (left/right 12, bottom 82).

**Touch targets:** at least 44px everywhere.

---

## 5. Real-time behaviour

| Element | Mock cadence | Production source |
|---|---|---|
| Hero autoplay | 6 s | client timer |
| Countdowns (tournament, mini games) | 1 s | client timer from a server `endsAt` (ISO); never trust a client-computed start |
| Top-10 player counts | 1 s smooth wave | WS/SSE `game.players`, or poll ≥ 15 s; tween between values |
| Win ticker and "Vừa thắng" | new item every 4 s | WS `wins.recent` |
| Jackpot values and total | +3–24k ₫/s per pot | WS `jackpot.tick`, or poll; animate up, never down except on a hit |
| Live match minute, score, odds | 6 s odds drift | sportsbook feed; show ▲/▼ vs the previous value |
| Match carousel | 5 s | client timer |
| Livestream round phase and road | 30 s cycle | stream provider feed |

**Rules:**
- **Stop all timers when the page is hidden.** Don't remount sections on each tick; update text nodes only.
- **One shared 1 s clock** (context or store) drives all countdowns. Don't run one `setInterval` per card.
- **Format money** with `vi-VN` grouping (`6.886.000 ₫`, with a space before ₫).
- **Format RTP** with a comma decimal (`96,95%`).
- **Mask usernames** as first 3–4 characters plus `***`. Masking happens **server-side**.

---

## 6. Data contracts (suggested; align with the real API)

```ts
type Badge = 'new' | 'hot' | 'jackpot' | null;          // resolved server-side or by one shared util

interface GameSummary {
  id: string; slug: string;
  name: string;                // shown on one line, ellipsis
  provider: string;            // caption line 2
  category: 'live' | 'slot' | 'table' | 'lottery' | 'keno' | 'fishing' | 'card';
  posterUrl: string;           // 4:5
  wideArtUrl?: string;         // 3:2 (jackpot)
  isNew: boolean; isHot: boolean; hasJackpot: boolean;
  rtp?: number;                // 96.95
  livePlayers?: number;        // Top 10 only
  launchUrl: string;
}

interface HomeRows {
  top10: GameSummary[];                  // ranked, exactly 10
  continuePlaying?: GameSummary[];       // [in]
  becauseYouPlay?: { genre: string; items: GameSummary[] };  // [in]
  newReleases: GameSummary[];
  highestRtp: GameSummary[];
}

interface HeroSlide {
  id: string; title: string; subtitle: string; thumbUrl: string;  // for the progress tabs
  type: 'image' | 'composed';
  imageUrl?: string;                                               // type=image
  eyebrow?: string; heading?: string; subheading?: string; body?: string;
  cta?: { label: string; href: string }; artUrl?: string; background?: string;
}

interface Jackpot { gameId: string; name: string; provider: string; amount: number; wideArtUrl: string; }
interface JackpotPanel { total: number; activeCount: number; lastHit?: { amount: number; gameName: string; at: string }; pots: Jackpot[] /* top 8, ranked */; }

interface LeaderRow { rank?: number; maskedName: string; gameId: string; gameName: string; amount: number; multiplier: number; at?: string; }
type LeaderTab = 'bigWins' | 'highMultiplier' | 'recent';

interface Match {
  id: string; league: { name: string; code: string; color: string };
  home: Team; away: Team; status: 'live' | 'upcoming';
  minute?: number; period?: string; score?: [number, number]; kickoff?: string;
  marketsCount: number;
  handicap: { line: string; home: Odd; away: Odd };
  overUnder: { line: string; over: Odd; under: Odd };
}
interface Team { name: string; shortCode: string; crestUrl?: string; color: string; textColor: string; }
interface Odd { id: string; value: number; prev?: number; }

interface MiniGame { id: 'gacha' | 'scratch' | 'wheel' | string; name: string; imageUrl: string; endsAt: string; freePlays?: number; ctaLabel: string; }
interface LiveRoom { id: string; provider: string; title: string; posterUrl: string; streamUrl?: string; viewers: number; round: number; phase: 'betting' | 'result'; phaseEndsAt: string; road?: ('T'|'X'|'C'|'L')[]; pot?: number; }
```

Fetch the above-the-fold data (header, hero, ticker, Top 10) first; lazy-load everything below Chơi tiếp on scroll into view.

---

## 7. Accessibility checklist

- `lang="vi"`; add one visually hidden `h1` ("Trang chủ") — the prototype has none; section titles are `h2`.
- **Carousels:**
  - `aria-roledescription="carousel"`; slides labelled "N / 5: title".
  - The tab strip uses `role="tablist"` / `tab` / `aria-selected`.
  - Autoplay pauses on focus.
- **Popovers** (wallet, mini game, QR): `role="dialog"`, an `aria-label`, focus management, Esc closes, and the trigger has `aria-expanded`.
- **Icon-only buttons have Vietnamese `aria-label`s** (see the prototype for exact strings, e.g. "Thông báo, 6 chưa đọc", "Yêu thích {name}", "Bật tiếng").
- **Odds buttons:** `aria-pressed`, with a label like "Liverpool – Chelsea, chấp Liverpool, tỷ lệ 0.86".
- **Live regions:** keep marquees `aria-hidden`, and expose the latest win via a polite live region at most every 10 s. Don't announce every tick.
- **Contrast:** muted text `#A8A296` on `#0C0D10` passes AA for body text; don't go darker than `#8F897E` for any text.
- **Reduced motion:** see §2.5.

---

## 8. Artwork spec (for the content team; the build should assume it)

- **Game poster 4:5**, at least 600×750, JPG/WebP:
  - The **top 20% is badge-safe**: no key art there.
  - The subject/object band is in the middle.
  - The **title zone is the bottom 30%**: game name in heavy display type, with a small kicker above it (CASINO TRỰC TIẾP / NỔ HŨ / KENO). Leave clearance above the title for Vietnamese tone marks.
  - A thin gold inner frame.
  - **No badges, RTP or player counts baked in.**
- **Jackpot wide 3:2**, at least 900×600: the same rules plus a "HŨ VÀNG" kicker. The amount is rendered by code below the image.
- **Sports provider tiles:** the provider wordmark sits **bottom-left** (code anchors `left bottom`). Real player photography needs licensing; the prototype art avoids people on purpose.
- **Hero art:** a **transparent PNG**, about 600px tall. Export with a transparent background (an earlier export had a black background and showed as boxes).
- Serve responsive `srcset` (1×/2×), `loading="lazy"` below the fold, explicit `width`/`height` or `aspect-ratio` to avoid layout shift.

---

## 9. Bugs we already hit in the prototype (don't repeat them)

1. **Hero art half-hidden:** a `transform` used for centring was overridden by an animation's `transform`. Don't stack transforms with animated transforms on the same element.
2. **Slider drift:** percentage slide widths plus borders without `box-sizing: border-box`. On mobile, a padded track needs the translate step adjusted for the padding.
3. **Horizontal page scroll (480px):** absolutely positioned visually-hidden labels with no positioned ancestor. Keep `.sr-only` inside `position: relative` parents. As a safety net, use `overflow-x: clip` on the page root; never `overflow-x: hidden` on `body` together with a sticky header, because it breaks `position: sticky`.
4. **Ragged captions:** two-line clamping made cards different heights. Titles are one line with an ellipsis (§3.2).
5. **Amount covering the art title:** the jackpot amount lives in a strip below the image.
6. **Cropped provider names:** sports tiles use `object-position: left bottom`.
7. **"RTP97,0%":** keep an explicit gap between the label and the value.

---

## 10. Placeholders to replace before release

| Placeholder | Where |
|---|---|
| `YAOBET` wordmark and diamond mark | header, footer, app banner, hero slide 4 art |
| `[X ₫]`, `[X%]` | tournament prize, first-deposit bonus |
| `[số tiền] ₫ · [tên game] · [thời gian]` | jackpot "Lần nổ gần nhất" |
| `[Mã QR]` | Tải app popover |
| `MC [Tên]` | livestream host |
| `1900 0000` | responsible-gaming hotline |
| All sample images in `assets/` | content team replaces (spec §8) |
| Wallet numbers, tier "Vàng → Bạch Kim 7.760 / 9.000" | wallet API |

---

## 11. Acceptance checklist

- [ ] At 1280, 1440 and 1920: no horizontal scroll (`document.documentElement.scrollWidth === innerWidth`).
- [ ] At 1024 and 768: sections wrap cleanly; nothing overflows.
- [ ] At 360 and 390 on mobile: no horizontal scroll outside the rails.
- [ ] Hero: all 5 slides show their art fully, aligned, with no left peek at rest. Autoplay, pause on hover, arrows, tabs and the progress bar all work; reduced motion stops autoplay.
- [ ] Every game caption is exactly two single lines (name, provider) in every row, at every density.
- [ ] Exactly one badge per poster, following Mới > Hot > Hũ; the same game shows the same badge in every row.
- [ ] Chơi tiếp, Vì bạn, Mới ra mắt and RTP captions contain no time, date, player count or volatility text.
- [ ] The header has no withdraw button and the nav has no "Trang chủ"; each category has an icon.
- [ ] Jackpot and leaderboard panels are equal height with no empty band; amounts never overlap the art.
- [ ] Sports: 3 matches visible (2 on mobile), auto-advancing every 5 s with pause on hover; selecting an odd updates the bet-slip pill; no filter tabs.
- [ ] Logged out: Chơi tiếp and Vì bạn are hidden, the genres section is shown, and the header shows Đăng nhập / Đăng ký.
- [ ] Compact density: the token table (§2.6) is applied with one switch.
- [ ] All live values tick without re-rendering whole sections, and timers stop on a hidden tab.
- [ ] Lighthouse a11y ≥ 95; keyboard can reach every CTA, popovers trap focus, and Esc closes them.
- [ ] Visual diff against `screenshots/` at 1440 (desktop and compact) and 390 (mobile).

---

## 12. Suggested build order

1. Tokens, fonts and the density switch.
2. Primitives: `SectionHeader`, `GameCard` + `badgeOf`, `Rail`, buttons, pills, the `AutoCarousel` hook and the shared clock.
3. Header (with wallet popover) and footer.
4. Hero, then ticker.
5. Top 10, Chơi tiếp, and the discovery rows (all `GameCard`).
6. Mini games, then livestream.
7. Jackpot plus leaderboard.
8. Sports.
9. Partner strip and the floating actions.
10. The mobile layout pass.
11. Real-time wiring, a11y pass, reduced-motion pass, visual QA against the screenshots.

---

### Kick-off prompt (paste into Claude Code)

> Read `docs/home-redesign/HANDOFF.md` fully, then look through our codebase to find the framework, styling system, component library and data layer. Before writing code, reply with: (1) where the home page lives, (2) how you'll map the tokens in §2 into our theme, (3) which existing components you'll reuse and which you'll create, and (4) any conflicts between the spec and our codebase. Then build in the order in §12, one step per commit, checking each step against `screenshots/` and the acceptance checklist in §11.
