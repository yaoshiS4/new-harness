# REF-INTERACTIONS — behaviour table

Closes: the timing logic the handoff leaves in the missing prototype (`H:26`), QC-11, QC-13, QC-15, QC-19, SA M1, M5, M6, A1, A4, A5, D3. Applies PR-H9, PR-H10, PR-H21 to PR-H24, PR-H28 to PR-H30, D-H3.
`H:n` = `docs/home-redesign/HANDOFF.md` line n. `PM default` = a value the handoff does not give.

## 1. Rules for every behaviour

| Topic | Rule |
|---|---|
| Animated properties | `transform` and `opacity` only. Exits run at about 0,6 × the entrance |
| Easing | `cubic-bezier(.2,.7,.2,1)` (`H:127`) for movement; `linear` for marquees and progress bars |
| Timers | Autoplay and feeds are JS timeouts, never `animationend` or `transitionend` (ADR-004 e). Countdowns read the one shared 1 s clock (`H:445`). All timers stop while the tab is hidden (`H:444`) |
| Reduced motion (`H:138`, QC-15) | No autoplay, marquee, pulse, sheen, tween, drop-in or flash; every transition is 0 ms; manual controls keep working; `document.getAnimations()` is empty |
| Pause control (PR-H22) | One button per moving region: hero, ticker, match carousel, leaderboard feed, partner strip. `aria-pressed="true"` = paused; the state holds until pressed again and survives hover and focus changes |
| Automatic pause | Hover or focus inside the region (`H:222`), tab hidden (`H:223`), region off-screen (PR-H30). Automatic pauses resume on their own; the button does not |
| Fixture replay (D-H3) | Every "live" change replays a fixed, tagged fixture list in order; no random value; off in captures |
| Stale | A stale section stops all motion (REF-STATES §1) |

## 2. Hero

| Behaviour | Trigger | Result | Timing and easing | Keyboard | Touch | Reduced motion | Pause |
|---|---|---|---|---|---|---|---|
| Autoplay | 6 s timeout (`H:127`) | Next slide becomes active; previous one becomes `inert`, opacity .45 (`H:255`) | Track `transform` 0,75 s `cubic-bezier(.2,.7,.2,1)` (`H:127`) | Focus inside the hero pauses it (`H:517`) | Touch-down pauses; resumes 6 s after release | Off | Button, hover, focus, hidden tab |
| Wrap 5 → 1 (PR-H28) | Advance from the last slide | Track moves forward to a clone of slide 1 placed after slide 5; when the 0,75 s timeout ends, the track jumps to the real slide 1 with `transition: none` | Same 0,75 s; jump is instant | Same | Same | Jump only | — |
| Wrap 1 → 5 | Prev on slide 1 | Track jumps to the clone with no transition, then moves back to slide 5 | 0,75 s after the instant jump | Prev button | Swipe right | Jump only | — |
| Slide content in | Slide becomes active | Text column fades in and rises 14 px (`H:128`) on a wrapper, never on the art (`H:260`) | 0,8 s | — | — | No animation | — |
| Arrows | Click prev / next (`H:261`) | One slide back / forward; autoplay timer resets (`H:224`) | 0,75 s | Enter or Space on the button | Tap; arrows are hidden on mobile (REF-MOBILE) | Instant | — |
| Progress tab | Click a tab (`H:262`) | Jumps to that slide; timer resets | 0,75 s whatever the distance | Left / Right select, Home / End | Tap | Instant | — |
| Progress bar | Active slide timer | 2 px bar fills by `scaleX` 0 → 1 | 6 s linear (`H:262`); freezes while paused | — | — | Shown full, static | Follows the hero |
| Swipe (PR-H10) | Horizontal pointer drag on the track; `touch-action: pan-y` | Track follows the finger; release past 40 px or 20% of the slide width (PM default) changes slide, otherwise snaps back | Settle 0,3 s (PM default), same easing | Arrows and tabs | Native gesture | Settle instant | Drag pauses autoplay |

## 3. Rails and game cards

| Behaviour | Trigger | Result | Timing and easing | Keyboard | Touch | Reduced motion | Pause |
|---|---|---|---|---|---|---|---|
| Rail scroll | Wheel, drag, swipe | Native scroll, `scroll-snap-type: x mandatory` (`H:218`), `overscroll-behavior-x: contain` (QC-19) | Native | Tab moves card to card; the focused card scrolls into view | Swipe | Same | — |
| Rail prev / next (PR-H10) | Click; buttons show on rail hover and on focus, desktop only | Scrolls by the visible width minus one card; `disabled` at the ends | `scroll-behavior: smooth`; button fade 0,18 s (PM default) | Enter or Space; buttons are always focusable | Not rendered below 768 | `scroll-behavior: auto`, no fade | — |
| Card hover | Pointer over a card | Poster `scale(1.04)` + shadow; sheen sweep; gradient overlay and gold CTA appear (`H:129`, `H:180`) | 0,25 s; sheen 0,7 s once per hover | `:focus-within` shows the overlay and CTA, no scale | No hover state; a tap follows the card link (PR-H23) | Overlay appears instantly; no scale, no sheen | — |
| Card open | Click anywhere on the card | Follows the stretched link to the game | — | Enter on the card link | Tap | Same | — |
| Tile hover (sports, genres, mini) | Pointer over a tile | Inner image `scale(1.05)` (`H:130`) | 0,4 s | Focus ring only | None | None | — |
| Lift (promo cards, room tabs, jackpot cards) | Pointer over | `translateY(-3px)`, border to `gold.border` (`H:131`) | 0,18 s | Focus ring only | None | Border change only | — |
| Heart | Click the heart | Toggles `aria-pressed`; on = filled, colour `down` (`H:93`); written to a local stub store | Colour change 0,15 s (PM default); no scale | Enter or Space | Tap, 44 px hit area (PR-H21) | Instant | — |
| Heart, logged out | Click the heart | Opens the existing login modal; state does not change (PM default) | — | Same | Same | Same | — |

## 4. Marquees

| Behaviour | Trigger | Result | Timing and easing | Keyboard | Touch | Reduced motion | Pause |
|---|---|---|---|---|---|---|---|
| Win ticker (`H:132`, `H:272-273`) | In viewport | Duplicated list moves to `translateX(-50%)` and loops; edge fade mask | 60 s linear, infinite | Tab to the pause button | Tap the pause button | Static; the track becomes a horizontal scroller, the second copy is not rendered, the mask stays only on the trailing edge (QC-15) | Button, hover, focus, hidden tab, off-screen |
| Partner strip (`H:133`, `H:362`) | In viewport | Same mechanism | 45 s linear, infinite | Same | Same | Same | Same |
| Live dot pulse (`H:135`) | Section is live | Opacity pulse on the dot | 1,6 s, infinite | — | — | Static dot | Stops when its region is paused or stale |

## 5. Sports

| Behaviour | Trigger | Result | Timing and easing | Keyboard | Touch | Reduced motion | Pause |
|---|---|---|---|---|---|---|---|
| Match rotation (`H:332`) | 5 s timeout | The window of 3 cards (2 on mobile) advances by one match through the 5; the entering card slides in 18 px and fades (`H:134`); the active dot moves | 0,6 s; leaving card is removed with no exit animation (PM default) | Focus inside pauses | Touch-down pauses; horizontal swipe moves one match (PM default) | No rotation; dots still switch, instantly | Button, hover, focus, hidden tab, off-screen |
| Pagination dot | Click a dot | Window starts at that match; timer resets | 0,6 s | Enter or Space | Tap, 44 px hit area | Instant | — |
| Odds select (`H:343`, PR-H9) | Click an odds button | Button turns gold, `aria-pressed="true"`; the pick is written to the local bet-slip stub store; header pill count (mobile: Thể thao tab count) updates | Colour 0,15 s (PM default) | Enter or Space | Tap, 44 px hit area with ≥ 8 px gap | Instant | — |
| Odds switch side | Click the other side of the same market | The first side is released, the new one selected; count unchanged (`H:343`) | Same | Same | Same | Same | — |
| Odds deselect | Click the selected button | Pick removed; count drops; the pill disappears at zero | Same | Same | Same | Same | — |
| Odds movement (`H:342`, PR-H15) | Fixture value differs from the previous one | ▲ in `live.300` or ▼ in `down` beside the value, until the next value for that odd; the number swaps with no tween | Instant; replay step 6 s (`H:439`) | — | — | Same (no motion involved) | Replay stops when the region is paused |
| Bet-slip count announce | Count changes | The polite live region reads "Phiếu cược, {n} lựa chọn" | — | — | — | Same | — |

## 6. Leaderboard, tabs, numbers

| Behaviour | Trigger | Result | Timing and easing | Keyboard | Touch | Reduced motion | Pause |
|---|---|---|---|---|---|---|---|
| Tab change (leaderboard, livestream providers, rooms) | Click a tab | Panel content swaps; no slide | Instant (PM default) | Left / Right select, Home / End; Tab enters the panel | Tap, 44 px hit area | Same | — |
| Feed row (`H:326`, PR-H29) | Fixture step every 4 s on the Vừa thắng tab | New row enters at the top: drops 10 px with a gold flash (`H:136`); the list keeps 7 rows and the oldest is removed with no animation | 0,6 s | Focus inside the list pauses | Tap the pause button | Row appears with no drop or flash | Button, hover, focus, hidden tab, off-screen |
| Relative time | Shared clock | "vừa xong" under 5 s, then "{n} giây trước" (`H:326`); text node only | 1 s step | — | — | Same | Freezes when paused or stale |
| Player-count tween (PR-H29) | Value changes | Number tweens from the old to the new value; unchanged values do not re-render | 600 ms, on change only | — | — | Value swaps | Freezes when stale |
| Jackpot tween (`H:438`) | Value changes | Number tweens up; it goes down only on a hit, as an instant swap | 600 ms, on change only | — | — | Value swaps | Freezes when stale |
| Countdown (`H:435`) | Shared clock | Text swaps each second from `endsAt` and `serverNow` (PR-H27); `state.ended` at zero | 1 s step, no tween | — | — | Same | Never paused by a motion control |
| Round phase (`H:300`, `H:303`) | Fixture step | Phase text and road update as text | Text swap | — | — | Same | Freezes when stale |
| Mute | Click the toggle | Sound on / off; default muted (`H:297`) | Instant | Enter or Space | Tap | Same | — |

## 7. Popovers, sheet, dock, banner

| Behaviour | Trigger | Result | Timing and easing | Keyboard | Touch | Reduced motion | Pause |
|---|---|---|---|---|---|---|---|
| Popover open (wallet, mini game, QR) — disclosure (PR-H24) | Click the trigger | Panel opens beside the trigger; any other open panel closes (`H:384`); focus stays on the trigger | Fade + 4 px rise, 0,15 s (PM default) | Enter or Space; Tab moves into the panel | Tap | Instant | — |
| Popover close | Esc, outside click, trigger again, or focus leaving the panel | Panel closes; on Esc focus returns to the trigger | 0,09 s fade (PM default) | Esc | Tap outside | Instant | — |
| Mobile sheet open — modal (PR-H24, `H:424`) | Tap the mini-game button | Sheet rises from the bottom over a backdrop; background `inert`; floating buttons hidden; focus on the close button | `translateY` 0,24 s `cubic-bezier(.2,.7,.2,1)` (PM default) | Tab cycles inside the sheet | Tap | Instant | — |
| Mobile sheet close | Close button, backdrop tap, Esc, or drag down past 64 px (PM default) | Sheet leaves; focus returns to the launcher | 0,15 s (PM default) | Esc | Drag down or tap the backdrop | Instant | — |
| Lên đầu (`H:382`) | Click | Scrolls to the top; focus moves to the skip link | `scroll-behavior: smooth` | Enter or Space | Desktop only | `scroll-behavior: auto` | — |
| Dock gutter (PR-H4) | Width below 1500 px | Content keeps a right gutter so the dock covers nothing (`H:386`) | — | — | — | — | — |
| App banner dismiss (`H:393`) | Tap the close button | Banner is removed and the page closes the gap; stays dismissed for the browser session (PM default) | Instant (PM default; no height animation) | Enter or Space | Tap | Same | — |
| Mobile floating tuck | Scroll comes to rest (150 ms after the last scroll event) | If a control's hit box lies under the floating pair, the pair slides off the right edge and becomes `inert`; it returns at the next rest with a clear zone (REF-MOBILE §6) | `transform` + `opacity`, 0,15 s (PM default) | Not focusable while tucked | — | Instant | — |
| Wallet "Nạp tiền", nav, search pill, CTAs | Click | Plain navigation to the existing route, or `#` with `TODO(route)` (`H:52`) | — | Enter | Tap | Same | — |
