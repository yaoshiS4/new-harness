/* ============================================================================
 * LiveNumber — a server value that may change, as one text node
 * ----------------------------------------------------------------------------
 * Shows exactly the value it is given. When the value changes it tweens from
 * the number on screen to the new one over 600 ms and stops there; it never
 * runs past the last server value and never tweens on first paint. No tween
 * under reduced motion, when frozen, or once the value is past its freshness
 * window: the number simply swaps.
 *
 * The formatted value is in the server markup and in the first client render:
 * a server value needs no clock to be shown. The clock is read for one thing
 * only, whether the value has gone past its freshness window, and only when
 * the freshness props are passed; the answer changes at most once, so a tick
 * does not re-render the leaf. `data-stale` can appear only after hydration.
 * Not a live region.
 * ==========================================================================*/

"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { formatCount, formatVnd } from "@/lib/format";
import { clock, reportServerNow, subscribeNever } from "@/lib/home/clock";
import { formatCompactCount } from "@/lib/home/format";
import { usePrefersReducedMotion } from "@/lib/rg";

export type LiveNumberFormat = "vnd" | "count" | "compact";

export interface LiveNumberProps {
  value: number;
  /** "vnd": 6.886.000 ₫ · "count": 12.345 · "compact": 1,2K */
  format?: LiveNumberFormat;
  /** "up": a lower value swaps at once (a pot after a hit) instead of tweening down */
  direction?: "both" | "up";
  /** stale or paused section: swap, never tween */
  frozen?: boolean;
  /** freshness of the value, from its envelope; past the window it stops tweening */
  sourcedAt?: string;
  freshnessMs?: number;
  /** server clock sent with the payload, ISO; feeds the page's clock correction for the freshness check */
  serverNow?: string;
  className?: string;
}

const TWEEN_MS = 600;

const FORMATTERS: Record<LiveNumberFormat, (n: number) => string> = {
  vnd: formatVnd,
  count: formatCount,
  compact: formatCompactCount,
};

function notStale(): boolean {
  return false;
}

export function LiveNumber({
  value,
  format = "count",
  direction = "both",
  frozen = false,
  sourcedAt,
  freshnessMs,
  serverNow,
  className,
}: LiveNumberProps) {
  const reduced = usePrefersReducedMotion();

  const staleAtMs =
    sourcedAt !== undefined && freshnessMs !== undefined
      ? Date.parse(sourcedAt) + freshnessMs
      : null;
  const corrected = serverNow !== undefined;
  useLayoutEffect(() => {
    if (serverNow !== undefined) reportServerNow(serverNow);
  }, [serverNow]);
  // The page's shared clock correction, read on every check so a later, better
  // one is used at once. Without it the device clock is used only when the
  // caller passed no `serverNow`; otherwise the value is not called stale.
  const isPastWindow = useCallback(() => {
    if (staleAtMs === null) return false;
    const nowMs = clock.getServerNowMs() ?? (corrected ? null : clock.getSnapshot() * 1000);
    return nowMs !== null && nowMs > staleAtMs;
  }, [staleAtMs, corrected]);
  // Not stale on the server and the hydration pass; afterwards a boolean that
  // changes at most once, so the 1 s tick causes no render here. Without
  // freshness props there is nothing to watch and no clock subscription.
  const stale = useSyncExternalStore(
    staleAtMs === null ? subscribeNever : clock.subscribe,
    isPastWindow,
    notStale,
  );

  const animatable = !stale && !reduced && !frozen;

  // The number currently on screen; the next tween starts from it.
  const onScreen = useRef(value);
  // Non-null only while a tween is in flight.
  const [tweened, setTweened] = useState<number | null>(null);

  // A new value that will tween is met with the number on screen, so the new
  // one is never painted ahead of the climb towards it.
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    const from = tweened ?? seen;
    const tween = animatable && from !== value && !(direction === "up" && value < from);
    setTweened(tween ? from : null);
  }

  useEffect(() => {
    const from = onScreen.current;
    const tween = animatable && from !== value && !(direction === "up" && value < from);

    let frame: number;
    if (!tween) {
      onScreen.current = value;
      frame = requestAnimationFrame(() => setTweened(null));
      return () => cancelAnimationFrame(frame);
    }

    const start = performance.now();
    const step = (now: number) => {
      // A frame's time stamp can be earlier than `start`; never go below `from`.
      const t = Math.min(1, Math.max(0, (now - start) / TWEEN_MS));
      if (t < 1) {
        const eased = 1 - Math.pow(1 - t, 3);
        const next = Math.round(from + (value - from) * eased);
        onScreen.current = next;
        setTweened(next);
        frame = requestAnimationFrame(step);
      } else {
        onScreen.current = value;
        setTweened(null);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, animatable, direction]);

  const formatter = FORMATTERS[format];

  const shown = animatable && tweened !== null ? tweened : value;

  return (
    <span className={className} data-live="number" data-stale={stale ? "true" : undefined}>
      {formatter(shown)}
    </span>
  );
}
