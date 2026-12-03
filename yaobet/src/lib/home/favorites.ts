/* ============================================================================
 * Home — favourites stub store
 * ----------------------------------------------------------------------------
 * A module store shared by every game tile, so one game shows the same heart
 * state in every row it appears in. Local memory only: nothing is saved and
 * nothing is sent anywhere, so the set is empty again after a reload.
 * ==========================================================================*/

const EMPTY: ReadonlySet<string> = new Set<string>();

const listeners = new Set<() => void>();
let favorites: ReadonlySet<string> = EMPTY;

function commit(next: ReadonlySet<string>): void {
  favorites = next.size === 0 ? EMPTY : next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The favourite game ids. The set identity changes only when the set changes. */
export function getSnapshot(): ReadonlySet<string> {
  return favorites;
}

export function getServerSnapshot(): ReadonlySet<string> {
  return EMPTY;
}

/** Add the game if it is not a favourite, remove it if it is. */
export function toggle(gameId: string): void {
  const next = new Set(favorites);
  if (!next.delete(gameId)) next.add(gameId);
  commit(next);
}

export const favoritesStore = {
  subscribe,
  getSnapshot,
  getServerSnapshot,
  toggle,
} as const;
