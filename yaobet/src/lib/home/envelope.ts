/* ============================================================================
 * Home — envelope helpers
 * ----------------------------------------------------------------------------
 * The four states a section renders, read from one `Envelope<T>`. Stale is
 * not a status of its own: it is a live envelope past the freshness window
 * its server declared.
 * ==========================================================================*/

import { isStale } from "../format";
import type { Envelope } from "../types";

export type SectionState = "live" | "loading" | "error" | "stale" | "empty";

/** True for a live envelope past its freshness window. */
export function isStaleEnvelope<T>(envelope: Envelope<T>, nowMs: number): boolean {
  return envelope.status === "live" && isStale(envelope.sourcedAt, envelope.freshnessMs, nowMs);
}
