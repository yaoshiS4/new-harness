/* ============================================================================
 * useEnvelopeState — the state a section shows for its envelope
 * ----------------------------------------------------------------------------
 * `envelopeState` reads the status alone: for content that has no freshness
 * to lose (slides, catalogue rows). `useEnvelopeState` adds stale: a live
 * envelope past the window its server declared, judged on the shared clock
 * corrected by the payload's `serverNow`. The clock is read on every tick but
 * the answer is a boolean, so the section re-renders once, when it flips.
 * Before hydration, and while no clock correction is known, nothing is stale.
 * ==========================================================================*/

"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { isStaleEnvelope, type SectionState } from "@/lib/home";
import { clock, reportServerNow, subscribeNever } from "@/lib/home/clock";
import type { Envelope } from "@/lib/types";

/** Status to state, with no clock: absent is empty, live is never stale. */
export function envelopeState<T>(envelope: Envelope<T>): SectionState {
  return envelope.status === "absent" ? "empty" : envelope.status;
}

function neverStale(): boolean {
  return false;
}

/** `serverNow` is the server clock sent with the payload, when it is live. */
export function useEnvelopeState<T>(envelope: Envelope<T>, serverNow?: string): SectionState {
  useLayoutEffect(() => {
    if (serverNow !== undefined) reportServerNow(serverNow);
  }, [serverNow]);

  const readStale = useCallback(() => {
    const nowMs = clock.getServerNowMs();
    return nowMs !== null && isStaleEnvelope(envelope, nowMs);
  }, [envelope]);

  const stale = useSyncExternalStore(
    envelope.status === "live" ? clock.subscribe : subscribeNever,
    readStale,
    neverStale,
  );

  const state = envelopeState(envelope);
  return state === "live" && stale ? "stale" : state;
}
