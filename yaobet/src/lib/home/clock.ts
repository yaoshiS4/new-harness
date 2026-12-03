/* ============================================================================
 * Home — shared 1 s clock
 * ----------------------------------------------------------------------------
 * One module store drives every countdown and relative time on the page. It
 * keeps at most one pending timer, set to fire on the next second boundary of
 * the device clock, so every leaf changes on the same frame and a late timer
 * does not drift. The timer starts with the first subscriber, stops with the
 * last, and stops while the document is hidden. Only leaf text components
 * subscribe (through `useSyncExternalStore`), so a tick re-renders text nodes,
 * never a section.
 *
 * `getSnapshot()` is the integer epoch second. `getServerSnapshot()` is
 * `null`: the server cannot know the second the client will paint, so leaves
 * that show a clock-derived value render a fixed-width placeholder until
 * hydration is done.
 * ==========================================================================*/

const TICK_MS = 1000;

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;
let second = epochSecond();

function epochSecond(): number {
  return Math.floor(Date.now() / TICK_MS);
}

function advance(): void {
  const next = epochSecond();
  if (next === second) return;
  second = next;
  listeners.forEach((listener) => listener());
}

function schedule(): void {
  if (timer !== null || listeners.size === 0 || document.hidden) return;
  timer = setTimeout(onTimer, TICK_MS - (Date.now() % TICK_MS));
}

function onTimer(): void {
  timer = null;
  advance();
  schedule();
}

function stop(): void {
  if (timer === null) return;
  clearTimeout(timer);
  timer = null;
}

function onVisibilityChange(): void {
  if (document.hidden) {
    stop();
    return;
  }
  advance();
  schedule();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", onVisibilityChange);
    // No notification needed: nobody else is listening, and the new
    // subscriber reads the snapshot again right after subscribing.
    second = epochSecond();
    schedule();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };
}

/**
 * Integer epoch second on the device clock. A pure read: while no timer is
 * keeping the stored second current, the second is read from the device clock
 * without being stored.
 */
export function getSnapshot(): number {
  return timer === null ? epochSecond() : second;
}

export function getServerSnapshot(): null {
  return null;
}

/** A subscribe that never fires: a leaf with nothing to watch keeps no timer alive. */
export function subscribeNever(): () => void {
  return noop;
}

function noop(): void {}

/* ----------------------------------------------------------------------------
 * Server time
 * --------------------------------------------------------------------------*/

const offsetListeners = new Set<() => void>();
let offsetMs: number | null = null;

/** False for a time stamp that cannot be parsed. */
export function isReadableTime(iso: string): boolean {
  return !Number.isNaN(Date.parse(iso));
}

/**
 * Milliseconds the server clock is ahead of this device (negative: behind),
 * one value for the whole page, or `null` until a readable `serverNow` has
 * been reported. Every report measures `serverNow - Date.now()`, which is the
 * true offset minus the time since that payload was stamped (transit, plus
 * however long it waited before a leaf mounted). A measure can therefore only
 * be too small, never too large, so the largest one seen so far is kept: it
 * is the closest, and a leaf that mounts long after its payload arrived does
 * not pull the correction back.
 */
export function getOffsetMs(): number | null {
  return offsetMs;
}

/**
 * Report the `serverNow` of a payload. Call it from an effect, not during
 * render. An unreadable value is ignored. When the shared offset grows, every
 * subscribed leaf is notified and reads the new value from its snapshot.
 */
export function reportServerNow(serverNow: string): void {
  const server = Date.parse(serverNow);
  if (Number.isNaN(server)) return;
  const measured = server - Date.now();
  if (offsetMs !== null && measured <= offsetMs) return;
  offsetMs = measured;
  listeners.forEach((listener) => listener());
  offsetListeners.forEach((listener) => listener());
}

/**
 * Start of the current device second on the server clock, epoch milliseconds,
 * or `null` while no offset is known. A pure read, like `getSnapshot`.
 */
export function getServerNowMs(): number | null {
  return offsetMs === null ? null : getSnapshot() * TICK_MS + offsetMs;
}

/**
 * Subscribe to changes of the shared offset only: no tick, no timer. For a
 * frozen leaf, which still has to learn the offset if it mounted before any
 * was known.
 */
export function subscribeOffset(listener: () => void): () => void {
  offsetListeners.add(listener);
  return () => {
    offsetListeners.delete(listener);
  };
}

/**
 * Whole seconds from `nowMs` until `deadline`, rounded up: the result is
 * never less than the time really left, and reaches 0 only at the deadline.
 * Negative once the deadline has passed. `NaN` for an unreadable deadline.
 */
export function secondsUntil(deadline: string, nowMs: number): number {
  return Math.ceil((Date.parse(deadline) - nowMs) / 1000);
}

/**
 * Whole seconds elapsed from `at` to `nowMs`, rounded down, never negative.
 * `NaN` for an unreadable `at`.
 */
export function secondsSince(at: string, nowMs: number): number {
  const atMs = Date.parse(at);
  if (Number.isNaN(atMs)) return Number.NaN;
  return Math.max(0, Math.floor((nowMs - atMs) / 1000));
}

export const clock = {
  subscribe,
  subscribeOffset,
  getSnapshot,
  getServerNowMs,
  getServerSnapshot,
} as const;
