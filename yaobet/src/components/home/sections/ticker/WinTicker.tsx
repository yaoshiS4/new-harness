/* ============================================================================
 * WinTicker — the "Vừa thắng" bar
 * ----------------------------------------------------------------------------
 * One bar: the label and a marquee of recent wins. Every entry comes from
 * the envelope; nothing is made up to fill the track.
 *
 * The list is rendered twice so the loop has no seam; the second copy is
 * hidden from assistive technology. The marquee is a CSS animation whose play
 * state follows `data-running`: it holds where it is while the payload is
 * stale, while the bar is off screen and while the tab is hidden. Hover and
 * focus inside hold it in CSS. The dot of the label pulses only while the
 * marquee runs. The track is the live node of the bar: new entries land in
 * its two lists and its status, nowhere else.
 *
 * The marquee announces nothing by itself. A polite status in the track
 * speaks the newest win that came after the first load, at most once every
 * 10 s, and stays silent while reduced motion keeps it still and while the
 * tab is hidden. Each announcement is a new node, so a win worded like the
 * one before is spoken too.
 *
 * Under reduced motion nothing moves: the second copy is not rendered and the
 * track is a plain horizontal scroller.
 *
 * The section root is the bar itself and its title is the visible label, so
 * the paused note of a stale payload, the error line and the empty line all
 * sit inside the bar, after the label.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type RefCallback } from "react";
import { Section, SkeletonBar } from "@/components/home/primitives";
import { HOME_ARIA, HOME_COPY, formatVnd, type TickerItem, type TickerPayload } from "@/lib/home";
import { usePrefersReducedMotion } from "@/lib/rg";
import type { Envelope } from "@/lib/types";
import { useEnvelopeState } from "../rails/useEnvelopeState";

export const TICKER_SECTION_KEY = "ticker";

export interface WinTickerProps {
  ticker: Envelope<TickerPayload>;
  /** re-runs the ticker fetch */
  onRetry?: () => void;
  className?: string;
}

/** Shortest time between two announcements of a new win. */
const ANNOUNCE_GAP_MS = 10_000;

/**
 * The announcement of the newest win: empty until a win arrives after the
 * first loaded list, then the newest such win, at most once every
 * `ANNOUNCE_GAP_MS`. While `silent` it does not change; the newest win is
 * spoken once it is no longer silent. `count` goes up with each one.
 */
function useLatestWin(
  items: readonly TickerItem[],
  loaded: boolean,
  silent: boolean,
): { text: string; count: number } {
  const [message, setMessage] = useState({ text: "", count: 0 });
  const firstIds = useRef<ReadonlySet<string> | null>(null);
  const spokenId = useRef<string | null>(null);
  const spokenAt = useRef(Number.NEGATIVE_INFINITY);

  useEffect(() => {
    if (!loaded) return;
    if (firstIds.current === null) {
      firstIds.current = new Set(items.map((item) => item.id));
      return;
    }
    if (silent) return;
    const seen = firstIds.current;
    let newest: TickerItem | null = null;
    for (const item of items) {
      if (seen.has(item.id)) continue;
      if (!newest || Date.parse(item.at) >= Date.parse(newest.at)) newest = item;
    }
    if (!newest || newest.id === spokenId.current) return;
    const win = newest;
    const wait = Math.max(0, spokenAt.current + ANNOUNCE_GAP_MS - Date.now());
    const timer = window.setTimeout(() => {
      spokenId.current = win.id;
      spokenAt.current = Date.now();
      setMessage(({ count }) => ({
        text: HOME_ARIA.ticker.item(win.maskedName, formatVnd(win.amount), win.gameName),
        count: count + 1,
      }));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [items, loaded, silent]);

  return message;
}

function TickerEntry({ item }: { item: TickerItem }) {
  const amount = formatVnd(item.amount);
  return (
    <li className="hs-ticker-item">
      <span className="hs-ticker-thumb" aria-hidden="true">
        {item.gameThumbUrl && (
          <Image
            src={item.gameThumbUrl}
            alt=""
            fill
            sizes="39px"
            loading="eager"
            className="hs-ticker-thumb-img"
          />
        )}
      </span>
      <span className="hs-ticker-text" aria-hidden="true">
        <span className="hs-ticker-name">{item.maskedName}</span>
        <span>{HOME_COPY.ticker.verb}</span>
        <span className="hs-ticker-amount">{amount}</span>
        <span className="hs-ticker-game">{item.gameName}</span>
      </span>
      <span className="sr-only">{HOME_ARIA.ticker.item(item.maskedName, amount, item.gameName)}</span>
    </li>
  );
}

const TICKER_SKELETON = (
  <div className="hs-ticker-skel">
    <SkeletonBar width={120} height={14} />
    <SkeletonBar width={120} height={14} />
    <SkeletonBar width={120} height={14} />
  </div>
);

export function WinTicker({ ticker, onRetry, className }: WinTickerProps) {
  const live = ticker.status === "live" ? ticker : null;
  const loaded = useEnvelopeState(ticker, live?.value.serverNow);
  const items = live ? live.value.items : [];
  const state = live && items.length === 0 ? "empty" : loaded;

  const reduced = usePrefersReducedMotion();
  const [offScreen, setOffScreen] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const update = () => setTabHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const viewRef = useCallback<RefCallback<HTMLDivElement>>((element) => {
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setOffScreen(!entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const running = state === "live" && !offScreen && !tabHidden && !reduced;
  const latest = useLatestWin(
    items,
    live !== null,
    state !== "live" || reduced || tabHidden,
  );
  const classes = ["hs-ticker", className].filter(Boolean).join(" ");

  return (
    <Section
      sectionKey={TICKER_SECTION_KEY}
      title={HOME_COPY.ticker.label}
      state={state}
      skeleton={TICKER_SKELETON}
      onRetry={onRetry}
      emptyMessage={HOME_COPY.state.emptyTicker}
      className={classes}
    >
      <div ref={viewRef} className="hs-ticker-view">
        <div
          className="hs-ticker-track"
          data-marquee=""
          data-live="feed"
          data-running={running ? "true" : "false"}
        >
          <ul className="hs-ticker-list">
            {items.map((item) => (
              <TickerEntry key={item.id} item={item} />
            ))}
          </ul>
          {!reduced && (
            <ul className="hs-ticker-list hs-ticker-copy" aria-hidden="true">
              {items.map((item) => (
                <TickerEntry key={item.id} item={item} />
              ))}
            </ul>
          )}
          <span className="sr-only" role="status" aria-atomic="true">
            {latest.text && <span key={latest.count}>{latest.text}</span>}
          </span>
        </div>
      </div>
    </Section>
  );
}
