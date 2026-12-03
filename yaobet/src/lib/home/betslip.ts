/* ============================================================================
 * Home — bet-slip stub store
 * ----------------------------------------------------------------------------
 * A module store shared by the odds buttons and the header pill (mobile: the
 * Thể thao tab count). Local memory only: nothing is sent anywhere. One side
 * per market: picking the other side of a market replaces the first pick.
 * ==========================================================================*/

import type { BetSlipSelection } from "./types";

const EMPTY: readonly BetSlipSelection[] = Object.freeze([]);

const listeners = new Set<() => void>();
let selections: readonly BetSlipSelection[] = EMPTY;

function commit(next: readonly BetSlipSelection[]): void {
  selections = next.length === 0 ? EMPTY : next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The current picks. The array identity changes only when the picks change. */
export function getSnapshot(): readonly BetSlipSelection[] {
  return selections;
}

export function getServerSnapshot(): readonly BetSlipSelection[] {
  return EMPTY;
}

/**
 * Toggle a pick. The same odd again removes it; another side of the same
 * market of the same match replaces it; anything else is added.
 */
export function toggle(selection: BetSlipSelection): void {
  if (selections.some((s) => s.oddId === selection.oddId)) {
    commit(selections.filter((s) => s.oddId !== selection.oddId));
    return;
  }
  const others = selections.filter(
    (s) => !(s.matchId === selection.matchId && s.market === selection.market),
  );
  commit([...others, selection]);
}

export const betslip = {
  subscribe,
  getSnapshot,
  getServerSnapshot,
  toggle,
} as const;
