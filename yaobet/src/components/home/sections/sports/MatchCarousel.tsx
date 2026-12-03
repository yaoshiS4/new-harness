/* ============================================================================
 * MatchCarousel — a window of match cards that steps through the list
 * ----------------------------------------------------------------------------
 * Three cards show from 1024 px up and two below. With more matches than the
 * window holds, the window moves on by one match on a timeout. Every card
 * stays in the list, in the order of the payload, and the first matches are
 * listed once more after the last, so a window that wraps past the end is a
 * run of the list too: what shows and the Tab order agree. A card outside
 * the window is `hidden` and `inert`, so a move changes attributes only.
 * When a swipe or a resize hides the card that holds the focus, the focus goes
 * to the same control of the same match in the window, else to the carousel.
 * With every match in the window, the window starts at the first one.
 * The shared carousel hook stops the rotation on hover,
 * on focus inside, in a hidden tab, off screen and under reduced motion. A
 * stale payload stops it too.
 *
 * Loading, error and empty are shown in the carousel's own box, at the height
 * of the loaded cards, so the provider grid beside it is not affected. The
 * error names the matches, so its retry button differs from the grid's.
 * ==========================================================================*/

"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore, type TouchEvent } from "react";
import { useAutoCarousel } from "@/components/home/carousel";
import {
  SectionEmpty,
  SectionError,
  SectionSkeleton,
  SkeletonBar,
} from "@/components/home/primitives";
import { HOME_ARIA, HOME_COPY, type Match, type MatchesPayload } from "@/lib/home";
import { betslip } from "@/lib/home/betslip";
import type { Envelope } from "@/lib/types";
import { HeldState, InkBar } from "../shared";
import { MatchCard } from "./MatchCard";

export interface MatchCarouselProps {
  matches: Envelope<MatchesPayload>;
  /** the payload is past its freshness window */
  stale: boolean;
  onRetry: () => void;
}

/** Hold time per step; the same value as the match hold token of the stylesheet. */
const HOLD_MS = 5000;
const SWIPE_MIN_PX = 40;
const WIDE_QUERY = "(min-width: 1024px)";
const WINDOW_WIDE = 3;
const WINDOW_NARROW = 2;
const CONTROLS = "a[href], button";

/** A control a move is about to hide: its slot, its match and its place in the card. */
interface Refocus {
  slot: HTMLElement;
  match: number;
  control: number;
}

/** The focused control of a card of the list, if any. */
function focusedControl(list: HTMLElement): Refocus | null {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return null;
  const slot = active.closest<HTMLElement>(".hn-match-slot");
  if (!slot || slot.parentElement !== list) return null;
  const control = Array.from(slot.querySelectorAll<HTMLElement>(CONTROLS)).indexOf(active);
  return { slot, match: Number(slot.dataset.match), control };
}

function subscribeWide(listener: () => void): () => void {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
function isWide(): boolean {
  return window.matchMedia(WIDE_QUERY).matches;
}
// The server renders the wide window; below 1024 px the stylesheet hides the
// third card until the client has measured, so nothing shifts.
function isWideOnServer(): boolean {
  return true;
}

function MarketSkeleton() {
  return (
    <div className="hn-market">
      <p className="hn-market-label">
        <InkBar width="40%" />
      </p>
      <div className="hn-market-odds">
        <SkeletonBar shape="block" className="hn-skel-odd" />
        <SkeletonBar shape="block" className="hn-skel-odd" />
      </div>
    </div>
  );
}

/** The rows of a match card, each built on the box of the loaded row. */
function MatchSkeleton() {
  return (
    <div className="hn-match">
      <div className="hn-match-top">
        <SkeletonBar width="45%" className="hn-skel-meta" />
      </div>
      <div className="hn-match-teams">
        <SkeletonBar width="70%" className="hn-skel-meta hn-skel-team" />
        <span className="hn-score">
          <span className="hn-score-main">
            <InkBar width="3em" />
          </span>
          <span className="hn-score-sub">
            <InkBar width="3em" />
          </span>
        </span>
        <SkeletonBar width="70%" className="hn-skel-meta" />
      </div>
      <div className="hn-match-odds">
        <MarketSkeleton />
        <span className="hn-market-rule" />
        <MarketSkeleton />
      </div>
    </div>
  );
}

/** Three cards, then the row of the dots. */
function MatchesSkeleton() {
  return (
    <>
      <div className="hn-match-list">
        {[0, 1, 2].map((i) => (
          <div key={i} className="hn-match-slot">
            <MatchSkeleton />
          </div>
        ))}
      </div>
      <div className="hn-match-nav" />
    </>
  );
}

interface RotatorProps {
  items: Match[];
  stale: boolean;
}

function Rotator({ items, stale }: RotatorProps) {
  const wide = useSyncExternalStore(subscribeWide, isWide, isWideOnServer);
  const picks = useSyncExternalStore(
    betslip.subscribe,
    betslip.getSnapshot,
    betslip.getServerSnapshot,
  );
  const picked = new Set(picks.map((pick) => pick.oddId));

  const count = items.length;
  const size = Math.min(wide ? WINDOW_WIDE : WINDOW_NARROW, count);
  const rotates = count > size;
  const { index, animate, next, prev, goTo, regionProps, regionRef } =
    useAutoCarousel({ count, intervalMs: HOLD_MS, autoplay: rotates && !stale });

  // The window that wraps furthest, at the last index, runs past the end by
  // one less than the widest window; that many matches are listed again.
  const again = count > WINDOW_NARROW ? Math.min(WINDOW_WIDE, count) - 1 : 0;
  // A window that holds every match starts at the first, whatever the index.
  const start = rotates ? index : 0;
  const slots = [
    ...items.map((match, i) => ({ match, i, key: match.id })),
    ...items.slice(0, again).map((match, i) => ({ match, i, key: `${match.id}:again` })),
  ];
  // The window before the last move: a match that was in it does not enter again.
  const [step, setStep] = useState({ index: start, from: start });
  if (step.index !== start) setStep({ index: start, from: step.index });
  const inWindow = (i: number, from: number) => (i - from + count) % count < size;

  // No entrance on the first paint: only a card that enters after a move slides in.
  const [moved, setMoved] = useState(false);
  if (!moved && start !== 0) setMoved(true);
  // From the first move on, each slot says whether its match has just come
  // into the window; the stylesheet gives the entrance to those slots only.
  const marked = moved && animate;

  const listRef = useRef<HTMLUListElement>(null);
  const refocus = useRef<Refocus | null>(null);
  // After the window changes, by a swipe or a resize: if the focused card is
  // now hidden, focus the same control of that match in the window, else the
  // carousel itself.
  useLayoutEffect(() => {
    const list = listRef.current;
    const want = refocus.current ?? (list ? focusedControl(list) : null);
    refocus.current = null;
    if (!want || !list || !want.slot.hidden) return;
    const shown = Array.from(list.children).find(
      (slot): slot is HTMLElement =>
        slot instanceof HTMLElement && !slot.hidden && slot.dataset.match === String(want.match),
    );
    const controls = shown ? Array.from(shown.querySelectorAll<HTMLElement>(CONTROLS)) : [];
    const target = controls[want.control] ?? list.closest<HTMLElement>(".hn-matches");
    target?.focus();
  }, [start, size]);

  // Before a swipe: note the focused control of a card, if any.
  const holdFocus = () => {
    const list = listRef.current;
    refocus.current = list ? focusedControl(list) : null;
  };

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const origin = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!origin || !touch || !rotates) return;
    const dx = touch.clientX - origin.x;
    const dy = touch.clientY - origin.y;
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) <= Math.abs(dy)) return;
    holdFocus();
    if (dx < 0) next();
    else prev();
  };

  return (
    <section
      className="hn-matches"
      aria-roledescription="carousel"
      aria-label={HOME_ARIA.sports.carousel}
      ref={regionRef}
      tabIndex={-1}
      {...regionProps}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <ul ref={listRef} className="hn-match-list">
        {slots.map(({ match, i, key }, at) => {
          const outside = at < start || at >= start + size;
          const entering = !outside && !inWindow(i, step.from);
          return (
            <li
              key={key}
              className="hn-match-slot"
              data-match={i}
              data-active={marked ? (entering ? "true" : "false") : undefined}
              hidden={outside}
              inert={outside}
            >
              <MatchCard match={match} frozen={stale} picked={picked} onPick={betslip.toggle} />
            </li>
          );
        })}
      </ul>

      {rotates && (
        <div className="hn-match-nav">
          <div className="hn-dots">
            {items.map((match, i) => (
              <button
                key={match.id}
                type="button"
                className="hn-dot"
                aria-label={HOME_ARIA.sports.dot(i + 1, count)}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function MatchCarousel({ matches, stale, onRetry }: MatchCarouselProps) {
  if (matches.status === "loading") {
    return (
      <div className="hn-matches">
        <SectionSkeleton>
          <MatchesSkeleton />
        </SectionSkeleton>
      </div>
    );
  }
  if (matches.status === "error") {
    return (
      <div className="hn-matches">
        <HeldState shape={<MatchesSkeleton />}>
          <SectionError section={HOME_COPY.inSentence.matches} onRetry={onRetry} />
        </HeldState>
      </div>
    );
  }
  if (matches.status === "absent" || matches.value.items.length === 0) {
    return (
      <div className="hn-matches">
        <HeldState shape={<MatchesSkeleton />}>
          <SectionEmpty message={HOME_COPY.state.emptyMatches} />
        </HeldState>
      </div>
    );
  }
  return <Rotator items={matches.value.items} stale={stale} />;
}
