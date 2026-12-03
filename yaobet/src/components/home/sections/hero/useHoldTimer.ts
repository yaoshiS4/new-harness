/* ============================================================================
 * useHoldTimer — a hold time that keeps its remainder across pauses
 * ----------------------------------------------------------------------------
 * Counts `holdMs` of running time, then calls `onElapsed`. Time spent not
 * running is not counted: when `running` comes back the timer waits for what
 * was left, so a progress bar paused with `animation-play-state` and this
 * timer end together. A new `turn` starts a full hold.
 * ==========================================================================*/

"use client";

import { useEffect, useRef } from "react";

export interface HoldTimerOptions {
  /** false holds the timer where it is */
  running: boolean;
  /** length of one hold, ms */
  holdMs: number;
  /** a change starts a full hold: the active slide */
  turn: number;
  onElapsed: () => void;
}

export function useHoldTimer({ running, holdMs, turn, onElapsed }: HoldTimerOptions): void {
  const left = useRef(holdMs);
  const lastTurn = useRef(turn);
  const elapsed = useRef(onElapsed);

  useEffect(() => {
    elapsed.current = onElapsed;
  }, [onElapsed]);

  useEffect(() => {
    if (lastTurn.current !== turn) {
      lastTurn.current = turn;
      left.current = holdMs;
    }
    if (!running) return;
    const startedAt = performance.now();
    const timer = setTimeout(() => {
      left.current = holdMs;
      elapsed.current();
    }, left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(0, left.current - (performance.now() - startedAt));
    };
  }, [running, holdMs, turn]);
}
