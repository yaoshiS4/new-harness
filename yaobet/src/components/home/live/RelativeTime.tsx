/* ============================================================================
 * RelativeTime — how long ago, as one text node
 * ----------------------------------------------------------------------------
 * "vừa xong" under five seconds, then "{n} giây trước"; from a minute up it
 * uses the app's relative-time wording. Runs on the shared clock, corrected
 * by `serverNow`. Not a live region.
 * ==========================================================================*/

"use client";

import { relativeTime } from "@/lib/format";
import { isReadableTime, secondsSince } from "@/lib/home/clock";
import { HOME_COPY } from "@/lib/home/copy";
import { UNREADABLE, placeholderFor } from "@/lib/home/format";
import { useLiveNowMs } from "./useLiveNowMs";

export interface RelativeTimeProps {
  /** when it happened, ISO, server clock */
  at: string;
  /** server clock sent with the payload, ISO */
  serverNow: string;
  /** paused or stale: hold the current text */
  frozen?: boolean;
  className?: string;
}

const JUST_NOW_BELOW_S = 5;
const SECONDS_BELOW_S = 60;

/** How long ago `at` was at `nowMs`; the dash when either cannot be read. */
export function relativeTimeLabel(at: string, nowMs: number): string {
  const age = secondsSince(at, nowMs);
  if (Number.isNaN(age)) return UNREADABLE;
  if (age < JUST_NOW_BELOW_S) return HOME_COPY.board.timeNow;
  if (age < SECONDS_BELOW_S) return HOME_COPY.board.timeSeconds(age);
  return relativeTime(at, nowMs);
}

export function RelativeTime({ at, serverNow, frozen = false, className }: RelativeTimeProps) {
  const nowMs = useLiveNowMs(serverNow, frozen);

  // Known from the props alone, so the dash is in the server markup too.
  if (!isReadableTime(at) || !isReadableTime(serverNow)) {
    return (
      <span className={className} data-live="relative">
        {UNREADABLE}
      </span>
    );
  }

  if (nowMs === null) {
    return (
      <span className={className} data-live="relative" aria-hidden="true">
        {placeholderFor(relativeTimeLabel(at, Date.parse(serverNow)))}
      </span>
    );
  }

  return (
    <span className={className} data-live="relative" data-frozen={frozen ? "true" : undefined}>
      {relativeTimeLabel(at, nowMs)}
    </span>
  );
}
