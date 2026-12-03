# ADR-004 — Home redesign as a scoped theme on the alias token system

Status: accepted, 2026-11-12. Proposed by `sa` (`docs/home-redesign/review/SA-REVIEW.md` §3, which holds the tradeoff analysis); accepted by the PM under owner decisions D-H1a to D-H4 (`docs/home-redesign/DECISIONS.md`).

## Context

The home handoff (`docs/home-redesign/HANDOFF.md`) defines its own palette, a density setting and live behaviour. ADR-003 (Wine-Gold) stays the look of every other route. The shell is shared by all routes and several gates pin the current home.

## Decision

1. **Tokens.** Handoff values are `--hm-*` primitives in `src/styles/tokens.css`. One block `:root:has([data-skin='home'])` in `src/styles/themes.css` re-points the existing semantic names. Components read semantic names or `--home-*` component tokens, never primitives.
2. **Density.** `data-density="default|compact"` on the home root, set by the server page; the handoff density table is one `--home-*` variable set with a compact override block and a mobile block. No component branches on density in JavaScript.
3. **Clock.** One module store with a single 1 s interval, paused when the tab is hidden. Only leaf text components subscribe, each marked `data-live`. The server snapshot is `null`, rendered as a fixed-width placeholder.
4. **Data.** Home contracts and a `HomeDataSource` interface live in `src/lib/home/`, returning the existing `Envelope<T>`. Mock adapters replay fixed, tagged fixtures; nothing is generated at random.
5. **Motion.** Rails use the existing `Scroller` with prev/next buttons; the hero uses a translated track in a clip wrapper; marquees are CSS keyframes over a duplicated list. Autoplay timing is a JavaScript timeout. No new dependency.
6. **Server/client.** `src/app/page.tsx` stays a Server Component; interactive parts are client islands; each below-fold section sits in its own `<Suspense>`.
7. **Chrome.** The home header, footer, dock and mobile tab bar are variants chosen by pathname and render on `/` only.

## Consequences

- Every other route is unchanged; removing the `data-skin` attribute restores Wine-Gold on `/`.
- Two looks coexist: the chrome changes when a player leaves `/`. A site-wide roll-out is a separate decision.
- Gates pinned to the old home are re-pinned by the PM, each logged before and after in `.unlazy/yaobet-home/REPIN-LOG.md`.
- The old home band components are deleted once the new page no longer imports them.

## Rejected

Replacing Wine-Gold values globally (reverses ADR-003 and changes every route without review); home-only token names with no semantic re-point (shared buttons and popovers would keep the old look on the new page).
