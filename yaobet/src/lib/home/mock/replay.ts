/* ============================================================================
 * Home mock — fixture replay
 * ----------------------------------------------------------------------------
 * Plays a fixed, ordered list of frames on a timer: wait `afterMs`, deliver
 * the frame, move to the next one. The timer only decides WHEN a frame is
 * delivered; it never produces a value. Replay stops while the document is
 * hidden and resumes on the same frame.
 * ==========================================================================*/

export interface ReplayFrame<T> {
  /** wait before this frame is delivered */
  afterMs: number;
  value: T;
}

export interface ReplayOptions {
  /** start again from the first frame after the last one */
  loop: boolean;
}

/**
 * Start a replay. `emit` receives the frame value and the count of frames
 * delivered before it. Returns the stop function.
 */
export function replay<T>(
  frames: readonly ReplayFrame<T>[],
  emit: (value: T, delivered: number) => void,
  options: ReplayOptions,
): () => void {
  if (typeof document === "undefined" || frames.length === 0) return () => {};

  let index = 0;
  let delivered = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let stopped = false;

  const cancel = () => {
    if (timer === null) return;
    clearTimeout(timer);
    timer = null;
  };

  const schedule = () => {
    if (stopped || timer !== null || document.hidden || index >= frames.length) return;
    const frame = frames[index];
    timer = setTimeout(() => {
      timer = null;
      emit(frame.value, delivered);
      delivered += 1;
      index += 1;
      if (index >= frames.length && options.loop) index = 0;
      schedule();
    }, frame.afterMs);
  };

  const onVisibilityChange = () => {
    if (document.hidden) cancel();
    else schedule();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  schedule();

  return () => {
    stopped = true;
    cancel();
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

/**
 * Follow a state that is a fixed function of the clock. `emit` is called once
 * right after the start, once each time the document becomes visible again,
 * and then every time `nextDelayMs()` has passed, so a listener that joins
 * between two changes is not left on an old state. As above, the timer only
 * decides WHEN `emit` runs. Returns the stop function.
 */
export function replayOnClock(nextDelayMs: () => number, emit: () => void): () => void {
  if (typeof document === "undefined") return () => {};

  let timer: ReturnType<typeof setTimeout> | null = null;
  let stopped = false;

  const cancel = () => {
    if (timer === null) return;
    clearTimeout(timer);
    timer = null;
  };

  const arm = (delayMs: number) => {
    if (stopped || timer !== null || document.hidden) return;
    timer = setTimeout(() => {
      timer = null;
      emit();
      arm(Math.max(0, nextDelayMs()));
    }, delayMs);
  };

  const onVisibilityChange = () => {
    if (document.hidden) cancel();
    else arm(0);
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  arm(0);

  return () => {
    stopped = true;
    cancel();
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
