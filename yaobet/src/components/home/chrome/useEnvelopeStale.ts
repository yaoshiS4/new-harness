/* ============================================================================
 * useEnvelopeStale — true once a live envelope is past its freshness window
 * ----------------------------------------------------------------------------
 * Read on the shared one-second clock. The server clock is used once a
 * payload has reported one; until then the device clock stands in, so a value
 * still goes stale on a page where nothing has reported a server time. The
 * result is a boolean snapshot: the caller re-renders when it flips, not on
 * every tick.
 * ==========================================================================*/

"use client";

import { useSyncExternalStore } from "react";
import { clock } from "@/lib/home/clock";
import { isStaleEnvelope } from "@/lib/home/envelope";
import type { Envelope } from "@/lib/types";

const neverStaleOnServer = () => false;

export function useEnvelopeStale<T>(envelope: Envelope<T>): boolean {
  return useSyncExternalStore(
    clock.subscribe,
    () => isStaleEnvelope(envelope, clock.getServerNowMs() ?? clock.getSnapshot() * 1000),
    neverStaleOnServer,
  );
}
