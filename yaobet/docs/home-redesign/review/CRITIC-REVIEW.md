# Home redesign handoff — adversarial review (critical-planner)

Recorded by the PM on 2026-11-12 from the `critical-planner` return (shard `P3-home-review-critic-1`, read-only). Line numbers refer to `docs/home-redesign/HANDOFF.md`. Arithmetic was done by hand; nothing was executed. The reviewer did not inspect the codebase, so F07 and F08 are assumptions that the SA review and the codebase map settle.

**Verdict: REJECT as a build contract until the BLOCKERs are fixed (58 findings).**

Format: `ID | severity | lines | finding | directive`.

## A. Missing package / unexecutable

- F01 | BLOCKER | 12-26 | Sources of truth 2-4 are absent; "look", "exact sizes" and "timing logic" have no referent. | Obtain the package, or declare HANDOFF.md the sole source of truth and delete every dependent clause.
- F02 | BLOCKER | 585, 607 | Visual diff against `screenshots/` cannot run; no threshold, no masking of live regions, no logged-out mobile or compact reference. | Replace with a new deterministic baseline (frozen clock, seeded mock, stated pixel tolerance).
- F03 | MAJOR | 247 | Icon SVG paths come "from `Main.dc.html`", which is missing. | Map the 8 nav icons to the existing icon set; list the gaps.
- F04 | MAJOR | 519 | Aria strings: "see the prototype". | PM writes the full Vietnamese aria-label table.
- F05 | MAJOR | 26, 303 | `onTick()`/`renderVals()` timing is unavailable; mock cadence can only be inferred from §5. | Make §5 the complete timing contract.
- F06 | MAJOR | 256-258 | The copy for slides 2-5, the promo cards and the tournament exists only in the prototype. | Supply a copy deck with `[OWNER DATA]` slots.
- F07 | MAJOR | 101 | Self-hosted Playfair and Be Vietnam Pro files were not delivered (assumption: they may differ from the audited Wine-Gold fonts). | Reconcile with the delivered design system first.
- F08 | BLOCKER | 30, 67-93 | A second palette is defined while line 29 says to use the existing styling system; precedence against the audited Wine-Gold tokens is unstated. | Produce a token mapping table with owner sign-off before any build.

## B. Internal contradictions

- F09 | MAJOR | 59, 188, 420, 576 | "One badge per game, everywhere" contradicts the mobile Top 10 hiding the badge; "exactly one" also fails for games with `Badge = null` (455). | Reword to "at most one; hidden on mobile Top 10".
- F10 | MINOR | 58, 207, 534 | "No player count" contradicts the Top-10 live-count chip; 577 silently exempts Top 10. | State the exemption explicitly.
- F11 | MAJOR | 57, 172, 293, 320 | "No filter tabs" contradicts the livestream provider tabs and the leaderboard segmented tabs. | Define which tabs are permitted.
- F12 | MAJOR | 40, 52, 233-243, 365-386, 393-398 | "Home page only" contradicts the global shell being specified (header, wallet popover, footer, tab bar, app banner, dock). | Split into a shell shard and a home shard; decide whether the shell changes on other routes.
- F13 | MAJOR | 52, 242, 343, 580 | Bet slip is out of scope, yet odds selection must mutate bet-slip state and the pill. | Specify a local stub store or drop the gate.
- F14 | MAJOR | 394, 580 | The mobile header has no bet-slip pill, so the acceptance item is unsatisfiable on mobile. | Specify mobile feedback.
- F15 | MINOR | 91, 240 | Notification count is `danger.500` in one place and "in gold" in another. | Pick one.
- F16 | MAJOR | 83, 95, 238, 242, 266 | "Gold for primary actions only" and "emerald for live only" are broken by the avatar ring, medals, eyebrows, wagering bar, bet-slip outline and tournament gradient. | Rewrite the rules or the usages.
- F17 | MINOR | 239, 238 | Two gold "Nạp tiền" buttons are visible while the popover is open. | Decide.
- F18 | MAJOR | 34, 253 | "Scroll-snap covers every carousel" contradicts the hero's `translateX` track; swipe and drag are unspecified. | Choose one mechanism.
- F19 | MAJOR | 416, 574 | Mobile: the active slide sits at x=16 with a 10px gap, so the previous slide shows 6px on the left unless a wrapper clips it; this breaks "no left peek". The step `100% − 54px` is only correct if padding-right is 0, which is unstated. | Specify the clip wrapper and padding-right.
- F20 | MINOR | 253 | The desktop step checks out (slide + gap = 100% − 40px), but the last slide leaves 56px empty and loop versus rewind is undefined. | Specify end behaviour.
- F21 | MAJOR | 119, 386 | "Content reaches x=1360" is true only if the 1280 container is content-box (1344 outer). Under border-box the content ends at 1328 and the dock (1352-1420) never overlaps it. | State the box-sizing; it changes every row calculation.
- F22 | MAJOR | 277, 436 | "No jumps over about 3% per tick" versus a 1 s wave or 15 s poll: "tick" is undefined and real data may jump. | Redefine as tween duration only; never clamp real values.
- F23 | MINOR | 208, 447, 520 | RTP is `97,0%` in one place and `96,95%` in another; odds use a dot decimal ("0.86") while vi-VN uses a comma. | Fix the precision and the odds format.
- F24 | MINOR | 202, 455 | The badge is resolved "server-side or by util": two authorities. | Pick one.
- F25 | MAJOR | 188, 322, 362, 522 | Literals `#6E6A62`, `#C9CED6`, `#C9875A`, `#23262C` and `#1A1C21` sit outside the tokens (violating 30); the `#6E6A62` rank numeral breaks "nothing darker than `#8F897E`". | Tokenise or change.
- F26 | MAJOR | 215, 426, 214, 293, 313, 161 | The 44px minimum contradicts 40px hearts and tile icons, 36px tabs and 34px compact odds. | Resolve.
- F27 | MINOR | 231, 275 | "Order is fixed" and Top 10 "shown first" (it comes third). | Reword.
- F28 | MAJOR | 400-412, 581 | The mobile order omits the genre section; the logged-out mobile layout is undefined. | Add it.
- F29 | MINOR | 218 | The rail prev/next buttons are "not in the prototype; recommended", which conflicts with "follow exactly". | Owner decides.
- F30 | MINOR | 518, 584 | Non-modal popovers that close on outside click are also required to trap focus. | Choose modal or non-modal.
- F31 | MINOR | 263, 515, 574, 332 | Slides are CMS-driven, yet "5 slides", "N / 5" and "5 matches" are hard-coded. | Define the minimum and maximum counts.

## C. Underspecification

- F32 | BLOCKER | whole doc | No loading, error, stale or empty states exist except 281, while the project CLAUDE.md requires a skeleton, an error state and "tạm dừng". | Add a state matrix per section.
- F33 | MAJOR | 44-50 | For 768-1023 the header (search pill, wallet, 11 nav items) has no overflow rule; widths below 360 and above 1920 are undefined; the "full-bleed" `−32px` band (362) is not full-bleed beyond the container. | Specify.
- F34 | MAJOR | 250, 306, 329 | Flex gaps are unspecified. 620+320 and 420+560 against 960 of content at 1024 wrap or not depending on the gap. | Give the gaps and the expected layout at 1024.
- F35 | MAJOR | 313, 350 | Favourite hearts have no contract field, no logged-out behaviour and no persistence, and game cards have none. | Define or cut.
- F36 | MAJOR | 236-242, 293, 297, 302, 319, 393 | No defined outcome for search, notifications, avatar, the bet-slip pill, the wallet trigger, provider tabs, mute with no stream, room switch, "Thể lệ", "Hôm nay" or banner-dismiss persistence. | Add an interaction table.
- F37 | MAJOR | 180, 420 | Touch devices have no hover, so tap behaviour and CTA visibility on mobile are undefined; logged-out taps on CTAs and odds are also undefined. | Specify.
- F38 | MAJOR | 414-424 | Mobile lacks: hero tabs, arrows or dots; promo cards about 174px wide holding a 24px countdown; livestream, jackpot (`minmax(220)` gives one column), leaderboard and footer layouts; the layout of two match cards; and whether compact applies. | Complete §4M.
- F39 | MAJOR | 266, 287-289 | Countdown-at-zero states are undefined. | Specify.
- F40 | MAJOR | 452-505 | No contracts for the tournament, offers, wallet, notifications, partners, genres, provider tiles, total viewers or the host. Also missing: row lengths, a Bầu cua road type, the `ctaLabel` logged-in/out split, an `alt` for hero images and a match date. | Complete the contracts.
- F41 | MINOR | 108, 116 | The compact hero sub-heading is "—"; the mobile radius is absent from §2.3; the mobile section title (21) is larger than the hero heading (20). | Fill in.
- F42 | MINOR | 332 | Whether rotation is by one card or by page, the dot count and the stacking direction are unstated. | Specify.
- F43 | MINOR | 48, 582 | The density "flag" mechanism is undefined. | Name it (data attribute plus token set).
- F44 | MINOR | 165 | Compact row fill is undecided. 7 cards = 1122px, 8 = 1284px, 9 = 1446px. | Owner decision.

## D. Untestable gates (§11)

- F45 | MAJOR | 571, 546 | `scrollWidth === innerWidth` fails with classic scrollbars, and the mandated `overflow-x: clip` makes it tautological. | Assert that no element's bounding rect exceeds `clientWidth`.
- F46 | MAJOR | 572, 574, 579 | "Wrap cleanly", "aligned" and "no empty band" are unfalsifiable. | Convert each to a measured assertion.
- F47 | MAJOR | 583 | "Without re-rendering whole sections" has no method; "update text nodes only" (444) is also not idiomatic React. | Define a render-count probe.
- F48 | MINOR | 584 | Lighthouse at or above 95 has no URL, state or viewport. | Specify the four runs.
- F49 | MINOR | 575 | "Exactly two single lines" is ambiguous. | Rewrite as: title height equals one line-height, provider height equals one line-height.

## E. Project-fact conflicts

- F50 | BLOCKER | 132, 207, 272, 293, 326, 438 | The win ticker, player counts, viewer counts, the 4 s leaderboard feed with gold flash, and jackpot ticking are fabricated activity in a no-backend phase; "never down" also masks true values. | Owner ruling; default is static, clearly labelled demo states or hidden sections.
- F51 | BLOCKER | 272, 309, 338, 376, 519, 563, 565 | Invented data outside §10: `Hoa***`, "8 hũ", "+142", free plays 2/1, "6 chưa đọc", `1900 0000`, 7.760/9.000, "vân tay" (393). | Replace all with `[OWNER DATA]`; extend §10.
- F52 | BLOCKER | 368-372, 238, 319, 536 | The terms link, the 18+ line, self-exclusion and limits, the hotline and "mandatory" collide with owner standing rule 1. | Owner ruling before the footer shard.
- F53 | MAJOR | 46, 390, 573, 585 | 390 reference versus project 375-first; 375 is not tested. | Add 375 to the gates.
- F54 | MAJOR | 187, 244, 205, 308 | Mandatory ellipsis, 8 nav icons, badge + chip + rank + heart, and cards inside panels collide with harness gates L-16, T-12, D-09 and L-01. | Pre-agree waivers or redesign.
- F55 | MAJOR | 585 | The redesign invalidates the 72-screenshot baseline. | Plan a re-baseline step with owner approval.

## F. Product / UX

- F56 | MAJOR | 127-136 | Above the fold there are at least 8 concurrent animations; the marquees pause only on hover, with no touch or keyboard control. | Set a motion budget; add a pause control.
- F57 | MAJOR | 121, 129 | Backdrop blur, two infinite marquees and 1 s updates are a risk on low-end Android. | Set a performance budget (CLS, INP, long tasks).
- F58 | MAJOR | 267, 376, 386 | A pulsing "chờ nhận", a red free-play badge for logged-out users, a permanent launcher and urgency countdowns carry dark-pattern risk; the dock overlap is unresolved. | Owner decision.

## Pre-mortem

Format: `cause | earliest signal | prevention`.

1. Visual-diff gate is unexecutable | step 1 of the kick-off prompt | F02 re-baseline.
2. Fabricated-activity audit fails | first mock adapter containing names or amounts | F50/F51 ruling before the data shard.
3. Token fork from Wine-Gold | first new hex in the theme | F08 mapping gate.
4. frontend-qc rejects ellipsis or badges | first GameCard review | F54 waivers.
5. Missing-state audit | first section with no skeleton | F32 matrix.
6. Tablet or mobile overflow and hero drift | 768 and 375 screenshots of the header and hero | F19, F33, F34.

## Decisions the reviewer says only the owner can make (its recommended default first)

1. Missing package: wait for it, or build from the text only.
2. Live widgets in phase 1: static and demo-labelled, hide, or animate the mock.
3. Footer per §4.12: omit under standing rule 1, neutral links only, or as specified.
4. Palette: Wine-Gold stays authoritative, or adopt the handoff palette.
5. Density: default only, or both.
6. Dock: collapse to a single button, or reserve a gutter.
7. Compact row count: 9, or leave the gap.
8. Mobile reference: 375 as the gate plus a 390 check.
9. Shell scope: home only with a scoped shell, or global.
10. Hearts, rail arrows and the hotline: cut until data exists.
