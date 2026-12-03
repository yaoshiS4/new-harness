/* ============================================================================
 * useAutoCarousel — index and autoplay for a rotating region
 * ----------------------------------------------------------------------------
 * Shared by the hero and the match carousel. The slide advances on a plain
 * timeout; nothing waits for a CSS animation or transition event.
 *
 * Autoplay stops while the pointer is over the region, while focus is inside
 * it, while the tab is hidden, while the region is off screen and under
 * reduced motion; each lifts on its own. Any manual move restarts the hold
 * time.
 *
 * With `wrapClone` the caller renders a copy of the first slide after the
 * last one. Going forward from the last slide then glides onto that copy
 * (`position === count`) and, once `slideMs` has passed, the track is told to
 * jump back to the real first slide with `animate === false`. Under reduced
 * motion the clone is never used and every move is a jump.
 * ==========================================================================*/

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type RefCallback,
} from "react";
import { usePrefersReducedMotion } from "@/lib/rg";
import {
  goToCarousel,
  initialCarouselState,
  resumeCarousel,
  settleCarousel,
  stepCarousel,
  type CarouselConfig,
  type CarouselState,
} from "./carouselState";

interface AutoCarouselBaseOptions {
  /** number of real slides */
  count: number;
  /** hold time per slide, ms */
  intervalMs: number;
  /** false turns autoplay off (a stale section, a single slide); manual moves still work */
  autoplay?: boolean;
}

/** A clone of the first slide is rendered after the last one. */
interface AutoCarouselCloneOptions extends AutoCarouselBaseOptions {
  wrapClone: true;
  /** length of the track transition, ms: the wait before the jump off the clone */
  slideMs: number;
}

/** No clone: the track sits on the active slide and wraps by index. */
interface AutoCarouselPlainOptions extends AutoCarouselBaseOptions {
  wrapClone?: false;
  slideMs?: never;
}

export type UseAutoCarouselOptions = AutoCarouselCloneOptions | AutoCarouselPlainOptions;

export interface AutoCarouselRegionProps {
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
}

export interface AutoCarousel {
  /** the active slide, 0-based */
  index: number;
  /** where the track sits; equals `count` while it rests on the clone */
  position: number;
  /** false: move the track to `position` with no transition */
  animate: boolean;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  /** true while the autoplay timer is armed */
  running: boolean;
  /** spread on the region root: pauses on hover and on focus inside */
  regionProps: AutoCarouselRegionProps;
  /** optional ref for the region root: pauses while it is off screen */
  regionRef: RefCallback<HTMLElement>;
}

interface Machine {
  carousel: CarouselState;
  /** grows on every step and manual move, so the hold time restarts */
  turn: number;
}

type Action =
  | { type: "step"; dir: -1 | 1; config: CarouselConfig }
  | { type: "goTo"; index: number; config: CarouselConfig }
  | { type: "settle"; config: CarouselConfig }
  | { type: "resume" };

function reduce(machine: Machine, action: Action): Machine {
  switch (action.type) {
    case "step":
      return {
        carousel: stepCarousel(machine.carousel, action.dir, action.config),
        turn: machine.turn + 1,
      };
    case "goTo":
      return {
        carousel: goToCarousel(machine.carousel, action.index, action.config),
        turn: machine.turn + 1,
      };
    case "settle": {
      const carousel = settleCarousel(machine.carousel, action.config);
      return carousel === machine.carousel ? machine : { ...machine, carousel };
    }
    case "resume": {
      const carousel = resumeCarousel(machine.carousel);
      return carousel === machine.carousel ? machine : { ...machine, carousel };
    }
  }
}

function subscribeVisibility(listener: () => void): () => void {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}
function isTabHidden(): boolean {
  return document.hidden;
}
function isTabHiddenOnServer(): boolean {
  return false;
}

export function useAutoCarousel(options: UseAutoCarouselOptions): AutoCarousel {
  const { count, intervalMs, autoplay = true } = options;
  const wrapClone = options.wrapClone === true;
  const slideMs = options.wrapClone === true ? options.slideMs : 0;

  const reduced = usePrefersReducedMotion();
  const tabHidden = useSyncExternalStore(subscribeVisibility, isTabHidden, isTabHiddenOnServer);

  const [machine, dispatch] = useReducer(reduce, undefined, () => ({
    carousel: initialCarouselState(),
    turn: 0,
  }));
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [offScreen, setOffScreen] = useState(false);
  // The element the region handlers are spread on, learnt from its focus event.
  const regionElement = useRef<HTMLElement | null>(null);

  const clone = wrapClone && !reduced && count > 1;
  const config = useMemo<CarouselConfig>(() => ({ count, clone }), [count, clone]);

  const { carousel, turn } = machine;
  const last = Math.max(0, count - 1);
  const index = Math.min(carousel.index, last);
  // Without the clone the track simply sits on the active slide.
  const position = clone ? Math.min(carousel.position, count) : index;
  const animate = !reduced && (clone ? carousel.animate : true);

  const next = useCallback(() => dispatch({ type: "step", dir: 1, config }), [config]);
  const prev = useCallback(() => dispatch({ type: "step", dir: -1, config }), [config]);
  const goTo = useCallback(
    (target: number) => dispatch({ type: "goTo", index: target, config }),
    [config],
  );

  const running =
    autoplay && count > 1 && !hovered && !focused && !tabHidden && !offScreen && !reduced;

  // Autoplay: one timeout per hold; restarted by every step and manual move.
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => dispatch({ type: "step", dir: 1, config }), intervalMs);
    return () => clearTimeout(timer);
  }, [running, intervalMs, config, turn]);

  // Resting on the clone: after the glide, jump to the real first slide.
  const onClone = clone && carousel.position === count && carousel.animate;
  useEffect(() => {
    if (!onClone) return;
    const timer = setTimeout(() => dispatch({ type: "settle", config }), slideMs);
    return () => clearTimeout(timer);
  }, [onClone, slideMs, config]);

  // An instant jump is painted first; two frames later the glide starts.
  const pending = carousel.then !== null;
  useEffect(() => {
    if (!pending) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => dispatch({ type: "resume" }));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [pending, turn]);

  // A focused control that is removed or disabled sends no blur, which would
  // leave the focus pause on for good. After each move, once the frame is
  // painted, the pause is dropped if focus is no longer inside the region.
  useEffect(() => {
    if (!focused) return;
    const frame = requestAnimationFrame(() => {
      const region = regionElement.current;
      if (region && !region.contains(document.activeElement)) setFocused(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [focused, turn]);

  const regionProps = useMemo<AutoCarouselRegionProps>(
    () => ({
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onFocus: (event) => {
        regionElement.current = event.currentTarget;
        setFocused(true);
      },
      onBlur: (event) => {
        const to = event.relatedTarget;
        if (!(to instanceof Node) || !event.currentTarget.contains(to)) setFocused(false);
      },
    }),
    [],
  );

  const regionRef = useCallback<RefCallback<HTMLElement>>((element) => {
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setOffScreen(!entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return {
    index,
    position,
    animate,
    next,
    prev,
    goTo,
    running,
    regionProps,
    regionRef,
  };
}
