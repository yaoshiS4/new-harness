/* ============================================================================
 * Carousel state — the pure moves behind `useAutoCarousel`
 * ----------------------------------------------------------------------------
 * `index` is the slide the user is on. `position` is where the track sits: it
 * equals `index`, except while the track rests on the clone of the first
 * slide, which sits after the last one at position `count`. `animate` tells
 * the track whether the move to `position` is a transition or an instant
 * jump. `then` is a slide to move to once an instant jump has been painted.
 * No imports, so plain Node can run it.
 * ==========================================================================*/

export interface CarouselState {
  index: number;
  position: number;
  animate: boolean;
  then: number | null;
}

export interface CarouselConfig {
  /** number of real slides */
  count: number;
  /** a clone of the first slide follows the last one */
  clone: boolean;
}

export function initialCarouselState(index = 0): CarouselState {
  return { index, position: index, animate: false, then: null };
}

function wrap(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/** Move to `target`. `dir` is 1 or -1 for a step, 0 for a direct jump to a slide. */
function move(
  state: CarouselState,
  target: number,
  dir: -1 | 0 | 1,
  { count, clone }: CarouselConfig,
): CarouselState {
  if (!clone) return { index: target, position: target, animate: true, then: null };

  const settled = state.position !== count && state.then === null;

  if (settled) {
    // Last slide forward: glide onto the clone; `settleCarousel` jumps back later.
    if (dir === 1 && state.position === count - 1) {
      return { index: 0, position: count, animate: true, then: null };
    }
    // First slide backward: jump onto the clone, then glide to the last slide.
    if (dir === -1 && state.position === 0) {
      return { index: target, position: count, animate: false, then: target };
    }
    return { index: target, position: target, animate: true, then: null };
  }

  // On the clone, or a jump still waiting to be painted. Either way the track
  // shows the first slide: a pending jump only ever rests on slide 0 or on its
  // clone. So the first slide needs no glide at all, a step back leaves from
  // the clone and everything else leaves from slide 0. No glide ever runs
  // against the direction of the step that asked for it.
  if (target === 0) return { index: 0, position: 0, animate: false, then: null };
  return { index: target, position: dir === -1 ? count : 0, animate: false, then: target };
}

/** One slide forward (1) or back (-1), wrapping at both ends. */
export function stepCarousel(
  state: CarouselState,
  dir: -1 | 1,
  config: CarouselConfig,
): CarouselState {
  if (config.count < 2) return state;
  return move(state, wrap(state.index + dir, config.count), dir, config);
}

/** Straight to a slide; an out-of-range target is clamped. */
export function goToCarousel(
  state: CarouselState,
  target: number,
  config: CarouselConfig,
): CarouselState {
  if (config.count < 1) return state;
  const clamped = Math.min(Math.max(0, Math.trunc(target)), config.count - 1);
  const resting = state.then === null && state.position === clamped;
  if (clamped === state.index && resting) return state;
  return move(state, clamped, 0, config);
}

/** After the glide onto the clone has ended: jump to the real first slide. */
export function settleCarousel(state: CarouselState, { count }: CarouselConfig): CarouselState {
  if (state.position !== count || !state.animate || state.then !== null) return state;
  return { ...state, position: 0, animate: false };
}

/** After an instant jump has been painted: glide to the slide it was for. */
export function resumeCarousel(state: CarouselState): CarouselState {
  if (state.then === null) return state;
  return { index: state.index, position: state.then, animate: true, then: null };
}
