# REF-STATES — state matrix per section

Closes: QC-16, SA S1 and S3 (no loading, error, stale or empty state in the handoff; only `H:281`). Applies D-H3, D-H4, PR-H27.
`H:n` = `docs/home-redesign/HANDOFF.md` line n. Message keys are in REF-COPY §10; accessible names in REF-ARIA.

## 1. Rules for every section

| Topic | Rule |
|---|---|
| Source of the state | Each section reads one `Envelope<T>` (`src/lib/types.ts:58-77`): live, stale, absent (= empty) or error. Loading is the `<Suspense>` fallback or a pending client fetch |
| Skeleton | Built from the existing `Skeleton` primitive; it has the exact box of the loaded content (same height, radius and gap), so nothing shifts on load. Shimmer stops under reduced motion. The section title is real text, never a skeleton |
| Error | Inside the section's own box: `warning` icon, the message `state.error.section`, and a ghost button `state.retry`. Retry re-runs that section's fetch only. No toast, no live region. Other sections are unaffected |
| Stale | The last value stays on screen, coloured `text.muted`; a text tag "Tạm dừng" (`state.stale`) sits beside the section title or the value; every tween, pulse, marquee and feed in the section stops; no gold flash, no ▲/▼, no celebration. The value is never hidden and never replaced by zero |
| Empty | A section whose data is optional is not rendered at all (no title, no gap). A section that is always part of the page shows its empty message inside its box |
| Logged-out | Rendered by `AuthGate` from server-rendered slots; switching auth state causes no layout jump inside a section |
| Money | Never shown as a number until the fetch resolves; never tweened from zero on first paint |
| Countdown at zero | Shows `state.ended` ("Đã kết thúc") and stops; no negative value, no restart (PR-H27; existing behaviour at `src/ui/Countdown/Countdown.tsx:83-88`) |
| Captures | In screenshot captures the fixture replay is off: every section shows its first fixture frame (D-H3) |
| Disabled | A control whose target has no route is a link to `#` with `TODO(route)` (`H:52`), not a disabled button. Rail buttons are `disabled` at the scroll ends |

## 2. Matrix

Sizes are desktop default; compact and mobile take the matching values from `H:142-163` and REF-MOBILE.

| Section | Loading (skeleton shape) | Error (message + retry) | Stale ("tạm dừng") | Empty | Logged-out |
|---|---|---|---|---|---|
| Header wallet (`H:238`) | Button keeps its width; label "Ví của bạn" real, balance replaced by a 72×16 bar. Popover: two 16 px bars and two 6 px progress bars | Button shows "—" in place of the balance; popover shows `state.error.wallet` + retry; "Nạp tiền" stays enabled | Balance in `text.muted` with the tag "Tạm dừng"; popover adds `state.stale.wallet`; progress bars freeze | A zero balance is a value, shown as `0 ₫`; bonus block hidden when there is no bonus | Wallet, deposit, notifications, avatar and bet-slip pill are not rendered; "Đăng nhập" and "Đăng ký" take their place (`H:243`) |
| Hero slider (`H:252-263`) | One block 360 high, radius 20, at the slide width, plus the 40 px peek block; tab strip as five 60 px blocks | Block of the same size with `state.error.section` + retry; arrows and tabs hidden | Not applicable: slides are content, not live values. Autoplay keeps running | Fewer than 2 slides: one static slide, no arrows, tabs, autoplay or pause control. Zero slides: section not rendered and the promo column takes the full row | Same slides for both states unless the source returns a different list |
| Promo cards (`H:265-267`) | Two stacked blocks, radius 20, each half of 360 minus the gap | Per card: message + retry inside the card; the other card is unaffected | Countdown frozen in `text.muted` with "Tạm dừng"; offers count frozen, pulsing dot off | Tournament absent: its card is not rendered and the other card fills the column. Offers count zero: `state.empty.offers`, no dot. Countdown at zero: `state.ended` | Card 2 is "Thưởng nạp lần đầu" + "Đăng ký ngay" (`H:267`); card 1 unchanged |
| Win ticker (`H:269-273`) | Bar 52 high, radius 14; label real; three 120×14 bars in the track | Bar keeps its height: `state.error.section` + retry in the track | Marquee stopped at its current offset; label pulse off; "Tạm dừng" after the label; items in `text.muted` | `state.empty.ticker` in the track; no marquee, no pause control | Same |
| Top 10 hôm nay (`H:275-277`) | Six card skeletons: poster 188×235 radius 14, then 14 px and 12 px bars; numeral column reserved | Rail-height block with message + retry | Cards stay; player chips freeze in `text.muted`, no tween; "Tạm dừng" beside the title | Fewer than 10 items: show what exists with true ranks. Zero: section not rendered | Same; shown first in both states (`H:275`) |
| Chơi tiếp (`H:279-281`) | Six card skeletons as above, no numeral column | Rail-height block with message + retry | Not applicable (no live value) | Section not rendered (`H:281`) | Not rendered (`H:279`); no skeleton is shown for it while logged out |
| Vì bạn hay chơi (`H:356`) | Title as a 200×24 bar (it depends on `{genre}`); six card skeletons | Rail-height block with message + retry | Not applicable | No top genre or no items: section not rendered | Not rendered |
| Mới ra mắt (`H:357`) | Six card skeletons | Rail-height block with message + retry | Not applicable | Section not rendered | Same |
| RTP cao nhất (`H:358`) | Six card skeletons; chip area empty | Rail-height block with message + retry | Not applicable (RTP is a catalogue value) | Section not rendered. A game without `rtp` is left out of the row, never shown with an empty chip | Same |
| Mini games (`H:283-290`) | Three blocks, radius 18: image 200 high, then a 17 px bar, a 12 px bar and a 44 px button block | Grid-height block with message + retry | Duration line frozen in `text.muted` with "Tạm dừng"; CTA stays enabled | A game that is absent is not rendered and the grid reflows. Countdown at zero: `state.ended`, CTA hidden for that card. Zero games: section not rendered | Gacha CTA is "Chơi ngay" instead of "Quay miễn phí" (`H:287`) |
| Livestream (`H:292-303`) | Player block 340 high; three room rows with a 120×68 block and two bars; tab strip as three 36 px pills | Player block with message + retry; room list hidden. A stream that fails while the list is fine: poster stays, `state.stream.unavailable` over it, "Vào chơi" hidden | Poster instead of video; phase box shows "Tạm dừng" in `text.muted`; viewer counts and road freeze; red pulse off; "Vào chơi" stays | No rooms for the selected provider: `state.empty.live` in the player box, room list hidden. No rooms at all: section not rendered | Same; "Vào chơi" opens the existing login flow |
| Jackpot (`H:308-316`) | Panel frame real. Total as a 260×44 bar; last-hit box as three bars; three top cards (3:2 block + 44 px strip); five small blocks | Panel keeps its height: message + retry. Equal height with the leaderboard is kept | Total and every amount freeze in `text.muted`, no tween; "Tạm dừng" beside the eyebrow | Fewer than 8 pots: show what exists, grids reflow. No `lastHit`: that box is not rendered. Zero pots: `state.empty.jackpot` in the panel | Same; a heart tap opens the existing login flow |
| Leaderboard (`H:318-326`) | Panel frame, title and tabs real; seven rows: 26 px circle, 34 px square, two bars, value bar | Tabs stay; list area shows message + retry for the active tab only | Rows stay in `text.muted`; feed stops, no drop-in or flash; emerald pulse off; "Tạm dừng" beside "Hôm nay"; relative times freeze | Fewer than 7 rows: rows keep their height, the rest of the list area is blank (no filler rows). Zero rows: `state.empty.board` in the list area | Same |
| Sports (`H:328-350`) | Three match blocks at card height, dots as five 6 px circles; provider grid as four blocks in the 3×2 layout | Each half on its own: carousel block or grid block with message + retry | Odds buttons stay visible but `disabled`, values in `text.muted`, no ▲/▼; "Tạm dừng" beside the title with `state.stale.odds`; live minute and score freeze. Existing picks stay in the slip | Fewer than 4 matches: no rotation, dots and pause control hidden. Zero matches: `state.empty.matches` in the carousel box; provider grid unaffected. A tile without art shows the placeholder slot (PR-H6) | Same; odds selection works on the local stub store in both states (PR-H9) |
| Genres (`H:352-353`) | Six blocks 96 high | Section-height block with message + retry | Not applicable | Section not rendered | Shown only when logged out (`H:353`) |
| Partners (`H:360-363`) | Label real; band with six 140×56 blocks | Section not rendered on error (decorative content; no retry) | Not applicable | Section not rendered | Same |
| Footer (`H:365-372`) | None: static content, rendered on the server | None | Not applicable | Not applicable | Same |
| Dock (`H:374-384`) | Launcher and dock buttons render at once; count badge hidden until the count resolves; popover rows as three 48 px blocks | Popover shows message + retry; CSKH, Tải app and Lên đầu are unaffected | Status lines freeze in `text.muted` with "Tạm dừng"; countdowns stop | Free plays zero: no count badge. No mini games: launcher not rendered, dock stays | Count comes from the source for the logged-out state; the sample values of `H:376` are slots (REF-COPY `mini.freePlays`) |

## 3. Mobile-only chrome

| Element | Loading | Error | Stale | Empty | Logged-out |
|---|---|---|---|---|---|
| App banner (`H:393`) | Rendered on the server; no skeleton | None | Not applicable | Dismissed: not rendered, and the space closes | Same |
| Tab bar (`H:396`) | Rendered at once | None | Not applicable | Bet-slip count zero: no count on Thể thao | "Tài khoản" opens the existing login flow |
| Mini-game sheet (`H:424`) | Three 48 px row blocks | Message + retry inside the sheet | As the dock popover | As the dock popover | As the dock popover |

## 4. Gate probes these states must satisfy

| Probe | Expectation |
|---|---|
| Adapter forced to loading | Every section node exists with `aria-busy="true"` and the same bounding height as its loaded state (± 1 px) |
| Adapter forced to error | Each section shows its message and a `button` named "Thử lại: {section}"; no other section changes |
| Adapter forced to stale | Each live section shows the text "Tạm dừng"; `getAnimations()` inside it returns nothing running |
| Adapter forced to absent | Optional sections are missing from the DOM; always-on sections show their empty message |
| Source scan | No `Math.random` and no timer that generates a value in `src/lib/home` or `src/components/home` (D-H3) |
