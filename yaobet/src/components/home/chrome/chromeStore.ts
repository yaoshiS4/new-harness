/* ============================================================================
 * Home chrome — data store
 * ----------------------------------------------------------------------------
 * The chrome is rendered by the shell, above the page, so the page cannot
 * hand it props. The page fills this module store instead (through
 * <HomeChromeData>) and the chrome reads it with useSyncExternalStore. Local
 * memory only. The snapshot identity changes only when a value changes.
 *
 * The store holds the page's overrides only and starts empty. The chrome
 * resolves each slot from the override, then the shell's base data, then its
 * own fallback (wallet loading, no unread count, mini games absent).
 * ==========================================================================*/

import type { MiniGamesPayload, NotificationCount } from "@/lib/home/types";
import type { Envelope } from "@/lib/types";
import type { HomeWalletView } from "./WalletPopover";

export interface HomeChromeState {
  /** wallet for the header: the page's override, else the shell's base, else loading */
  wallet: Envelope<HomeWalletView>;
  /** unread notifications; absent until the count is live */
  notifications?: NotificationCount;
  /** mini games for the dock launcher; absent renders no launcher */
  miniGames: Envelope<MiniGamesPayload>;
  /** re-runs the mini-game fetch; the retry button is shown only when set */
  onRetryMiniGames?: () => void;
}

/** The slots a page sets; a slot left out falls back to the shell's data. */
export type HomeChromeOverrides = Partial<HomeChromeState>;

const INITIAL: HomeChromeOverrides = Object.freeze<HomeChromeOverrides>({});

const listeners = new Set<() => void>();
let state: HomeChromeOverrides = INITIAL;

function commit(next: HomeChromeOverrides): void {
  state = next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): HomeChromeOverrides {
  return state;
}

export function getServerSnapshot(): HomeChromeOverrides {
  return INITIAL;
}

/** Replace the given slots; slots left out keep their value. */
export function set(patch: Partial<HomeChromeState>): void {
  const keys = Object.keys(patch) as (keyof HomeChromeState)[];
  if (keys.every((key) => state[key] === patch[key])) return;
  commit({ ...state, ...patch });
}

/** Back to no overrides, as when the page that filled the store goes away. */
export function reset(): void {
  if (state !== INITIAL) commit(INITIAL);
}

export const chromeStore = {
  subscribe,
  getSnapshot,
  getServerSnapshot,
  set,
  reset,
} as const;
