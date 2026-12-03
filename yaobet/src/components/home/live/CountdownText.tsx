/* ============================================================================
 * CountdownText — time left to a server deadline, as one text node
 * ----------------------------------------------------------------------------
 * Counts toward `endsAt` on the shared clock, corrected by `serverNow`. The
 * time left is rounded up to the whole second, so the halted label appears at
 * the deadline or just after it, never before. Once there it stays: no
 * negative value, no restart. Not a live region: a countdown is never
 * announced on a tick.
 *
 * Before hydration it renders a blank of the same width as the first value,
 * computed from the props alone, so server and client markup match and
 * nothing shifts when the first second arrives. A deadline or a server time
 * that cannot be parsed shows the dash, on the server and after.
 * ==========================================================================*/

"use client";

import { isReadableTime, secondsUntil } from "@/lib/home/clock";
import { HOME_COPY } from "@/lib/home/copy";
import { UNREADABLE, formatCountdown, placeholderFor } from "@/lib/home/format";
import { useLiveNowMs } from "./useLiveNowMs";

export interface CountdownTextProps {
  /** server deadline, ISO */
  endsAt: string;
  /** server clock sent with the payload, ISO */
  serverNow: string;
  /** "clock": 14 ngày 05:59:12 · "seconds": 18s */
  format?: "clock" | "seconds";
  /** text shown at and after the deadline */
  endedLabel?: string;
  /** stale section: hold the current value */
  frozen?: boolean;
  className?: string;
}

function label(remaining: number, format: "clock" | "seconds"): string {
  return format === "seconds" ? `${remaining}s` : formatCountdown(remaining);
}

export interface CountdownLabel {
  /** "pending": blank of the first value's width · "unreadable": the dash */
  kind: "unreadable" | "pending" | "running" | "ended";
  label: string;
}

/**
 * The text for one instant. `nowMs` is `null` before the corrected clock is
 * known. A deadline or a server time that cannot be parsed gives the dash,
 * never the ended label: nothing is known to have ended.
 */
export function countdownLabel(
  endsAt: string,
  serverNow: string,
  nowMs: number | null,
  format: "clock" | "seconds",
  endedLabel: string,
): CountdownLabel {
  if (!isReadableTime(endsAt) || !isReadableTime(serverNow)) {
    return { kind: "unreadable", label: UNREADABLE };
  }
  if (nowMs === null) {
    const atSend = secondsUntil(endsAt, Date.parse(serverNow));
    return { kind: "pending", label: placeholderFor(atSend > 0 ? label(atSend, format) : endedLabel) };
  }
  const remaining = secondsUntil(endsAt, nowMs);
  if (remaining > 0) return { kind: "running", label: label(remaining, format) };
  return { kind: "ended", label: endedLabel };
}

export function CountdownText({
  endsAt,
  serverNow,
  format = "clock",
  endedLabel = HOME_COPY.state.ended,
  frozen = false,
  className,
}: CountdownTextProps) {
  const nowMs = useLiveNowMs(serverNow, frozen);
  const text = countdownLabel(endsAt, serverNow, nowMs, format, endedLabel);

  if (text.kind === "unreadable") {
    return (
      <span className={className} data-live="countdown">
        {text.label}
      </span>
    );
  }

  if (text.kind === "pending") {
    return (
      <span className={className} data-live="countdown" aria-hidden="true">
        {text.label}
      </span>
    );
  }

  if (text.kind === "ended") {
    return (
      <span className={className} data-live="countdown" data-ended="true">
        {endedLabel}
      </span>
    );
  }

  return (
    <span className={className} data-live="countdown" data-frozen={frozen ? "true" : undefined}>
      {text.label}
    </span>
  );
}
