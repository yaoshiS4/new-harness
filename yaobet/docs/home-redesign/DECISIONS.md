# Home redesign — owner decisions

Answered by the owner on 2026-11-12 (questions in `review/PM-REVIEW.md` §4).

| ID | Question | Owner decision |
|---|---|---|
| D-H1 | The handoff package folders are not on disk | The owner supplies the package. Builders wait until `screenshots/`, `static-snapshot/`, `prototype-source/` and `assets/` are on disk; "exact" means exact to the screenshots and the visual diff runs |
| D-H2 | Reach of the new look | Home page only. A home-scoped theme carries the handoff palette; the new header, footer and dock render on `/` only. Other routes, Wine-Gold and the 72-shot baseline stay untouched |
| D-H3 | Live widgets on mock data | Replay fixed fixtures: motion as specified, driven by a deterministic, tagged fixture list with no random values; off in screenshot captures |
| D-H4 | Handoff vs the UI gate on the home page | The handoff look wins. Waived by name for the home page: L-16 (one-line caption ellipsis), L-01 and L-13 (cards inside the jackpot panel and parallel framed siblings), D-09 (badge plus chip), and the count of animated regions at load. Still added because they do not change the look: pause control, loading/error/stale states, 44px hit areas, full reduced-motion coverage |

| D-H1a | Package still absent on 2026-11-12; owner replied "build it" to the choice "supply the package, or build from the text" | D-H1 is lifted: build from the handoff text. The visual-diff acceptance item becomes a designer + frontend-qc review of new captures at 1440 and 390. If the package arrives later, the diff runs against it as a follow-up |

PM defaults taken so the build does not stall (owner may object): D-H5 — the footer is built to the handoff layout, and any §4.12 item that standing rule 1 excludes is left out; D-H6 — no new dependency for the accessibility score; the scripted checks in `GATES.md` stand in.

Formerly open: D-H5, footer §4.12 against owner standing rule 1. Asked before the footer shard; until then the footer keeps its current content.

PM rulings PR-H1 to PR-H13 are in `review/PM-REVIEW.md` §5 and apply unless the owner objects.


Owner decisions on 2026-11-12 ("yes to all three"):

| id | decision | effect |
|---|---|---|
| D-H7 | Recapture the 72-shot baseline from current `main` | The old baseline is kept beside the new one as `baseline-old-2026-11-12`. The four home shots are re-captured from the branch at the audit. |
| D-H8 | Header colour: keep the code value (page canvas, D-DS26) and correct the docs | `docs/design/wine-gold/MAPPING.md:96` and the `vip.header.bg` entry in `overlay.proposal.json` now point at the page canvas; `parity.mjs` reports `PARITY OK 301/301` on `home-redesign`. |
| D-H9 | `F0.sh` is retired | `F0.sh` needs the removed ref `rb-F0`; its failure, and the `static.sh` failure that only wraps it, are waived by name in the audit. The scripts are not edited. |

Owner decision on 2026-11-12 (reply "a" to the nav-row options):

| id | decision | effect |
|---|---|---|
| D-H10 | Nav row at 1024-1259: keep sideways scroll with a fade on both edges | The eleven items need at least 1020 px with zero padding and 864 px is available at 1024, so the row cannot fit. It fits from 1260 up. Sideways scroll is therefore accepted at 768-1259, not only 768-1023. No item is removed or wrapped. |
