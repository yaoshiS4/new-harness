/* ============================================================================
 * useLiveNowMs — the shared clock, on server time, for one ticking leaf
 * ----------------------------------------------------------------------------
 * Returns the start of the current device second as epoch milliseconds on the
 * SERVER clock, or `null` on the server render, on the hydration pass and
 * while no clock correction is known (the leaf shows its placeholder). A
 * `serverNow` that cannot be parsed gives `null` for good: the leaf never
 * runs on the uncorrected device clock.
 *
 * The device clock is corrected by one offset shared by the whole page. Each
 * leaf reports the `serverNow` of its payload after mounting and reads the
 * shared value from the clock store, so a better correction reported by any
 * leaf reaches all of them. Two things keep the returned instant at or before
 * the true server time, never after it: the clock snapshot is the start of
 * the second, and the correction includes the transit time of the freshest
 * payload seen. A countdown that rounds the time left up from this instant
 * can therefore read late (by under two seconds plus that transit time: up to
 * a second from the start-of-second snapshot, up to a second from the
 * round-up) and cannot read early.
 *
 * `frozen` holds the instant it had when it was frozen and drops the tick
 * subscription, so a stale section stops ticking without losing its value.
 * ==========================================================================*/

"use client";

import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { clock, isReadableTime, reportServerNow } from "@/lib/home/clock";

export function useLiveNowMs(serverNow: string, frozen = false): number | null {
  const nowMs = useSyncExternalStore(
    frozen ? clock.subscribeOffset : clock.subscribe,
    clock.getServerNowMs,
    clock.getServerSnapshot,
  );
  // A layout effect, so a leaf mounted on the client corrects the clock
  // before its first paint.
  useLayoutEffect(() => {
    reportServerNow(serverNow);
  }, [serverNow]);
  const [held, setHeld] = useState<number | null>(null);

  // Derived state: remember the instant at the moment of freezing, forget it on thaw.
  if (frozen && held === null && nowMs !== null) setHeld(nowMs);
  if (!frozen && held !== null) setHeld(null);

  if (!isReadableTime(serverNow)) return null;
  return frozen ? (held ?? nowMs) : nowMs;
}
