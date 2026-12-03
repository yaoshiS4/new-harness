/* ============================================================================
 * Pager — the client-side numbered pager over the per-game rows (owner
 * conventional-table override, decisions/2026-08-10). It REPLACES the old
 * "Xem thêm / Xem tất cả" progressive-reveal controls. It owns no data: the
 * island computes the filtered rows + the page count and slices the current
 * page; this component only renders the control and forwards a page request.
 *
 *   · a labelled <nav> (aria-label) wrapping Prev / numbered pages / Next.
 *   · aria-current="page" on the active page button; a disabled Prev at page 1
 *     and a disabled Next at the last page (unfocusable, unclickable).
 *   · ellipsis (…) collapses long ranges to first · current±1 · last.
 *   · the home look: Prev / Next are home icon buttons, the active page is
 *     drawn as the selected home chip (gold edge and gold text).
 *   · pages are NOT deep-linkable (no ?page= URL param) — page state lives in the
 *     island only, which limits scrape-addressability per the decision doc.
 * Renders nothing when there is a single page (or none).
 * ==========================================================================*/

"use client";

import { Icon } from "@/ui/Icon/Icon";
import { t, vi } from "@/lib/i18n";

/** The visible page-token list: always page 1, the last page and the current
 *  page ±1; any gap between kept pages collapses to one "ellipsis" token. Pure. */
export function pageTokens(
  page: number,
  pageCount: number,
): (number | "ellipsis")[] {
  const wanted = new Set<number>([1, pageCount, page - 1, page, page + 1]);
  const shown = [...wanted]
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b);
  const out: (number | "ellipsis")[] = [];
  let prev = 0;
  for (const p of shown) {
    if (p - prev > 1) out.push("ellipsis");
    out.push(p);
    prev = p;
  }
  return out;
}

export function Pager({
  page,
  pageCount,
  onPage,
}: {
  /** the active 1-based page */
  page: number;
  /** total pages (rows / pageSize, ceil) */
  pageCount: number;
  /** request a page change (island clamps + re-slices) */
  onPage: (n: number) => void;
}) {
  if (pageCount <= 1) return null;
  const tokens = pageTokens(page, pageCount);
  const atFirst = page <= 1;
  const atLast = page >= pageCount;

  return (
    <nav className="flex items-center justify-center flex-wrap gap-space-2 [border-top:1px_solid_var(--border)] p-space-3 min-w-[0]" aria-label={vi.contribution.pagerLabel}>
      <button
        type="button"
        className="hp-icon-btn disabled:cursor-not-allowed"
        onClick={() => onPage(page - 1)}
        disabled={atFirst}
        aria-label={vi.contribution.pagerPrev}
      >
        <Icon name="chevronLeft" aria-hidden />
      </button>

      <ol className="flex items-center flex-wrap justify-center gap-space-2 list-none m-[0] p-[0] min-w-[0]">
        {tokens.map((tok, i) =>
          tok === "ellipsis" ? (
            <li key={`gap-${i}`} className="inline-flex items-center justify-center min-w-space-4 h-tap-min text-text-mid text-t-sm" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={tok}>
              <button
                type="button"
                className={`inline-flex items-center justify-center min-w-tap-min h-tap-min py-[0] px-space-2 rounded-pill font-brand-font-num [font-variant-numeric:tabular-nums] text-t-sm font-weight-semi cursor-pointer [transition:border-color_var(--dur-fast)_var(--ease-standard),color_var(--dur-fast)_var(--ease-standard)] hover:text-text-hi focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:outline-offset-2 motion-reduce:[transition:none] ${tok === page ? "[background:var(--surface-2)] [border:1px_solid_var(--brand-accent)] text-brand-accent-fg hover:text-brand-accent-fg" : "[background:transparent] [border:1px_solid_transparent] text-text-mid hover:border-border"}`}
                onClick={() => onPage(tok)}
                aria-label={t(vi.contribution.pagerPage, { n: tok })}
                aria-current={tok === page ? "page" : undefined}
              >
                {tok}
              </button>
            </li>
          ),
        )}
      </ol>

      <button
        type="button"
        className="hp-icon-btn disabled:cursor-not-allowed"
        onClick={() => onPage(page + 1)}
        disabled={atLast}
        aria-label={vi.contribution.pagerNext}
      >
        <Icon name="chevronRight" aria-hidden />
      </button>
    </nav>
  );
}
