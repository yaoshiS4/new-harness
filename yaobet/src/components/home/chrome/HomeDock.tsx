/* ============================================================================
 * HomeDock — the floating quick actions of the home route
 * ----------------------------------------------------------------------------
 * From 1024 up: a fixed column at the right edge, vertically centred. The
 * mini-game launcher opens a list panel; below it a bar holds CSKH, "Tải app"
 * (opens the app-code panel) and "Lên đầu". Panels are disclosures and only
 * one is open at a time.
 *
 * Below 1024 the bar is replaced by a pair at the bottom right: a round CSKH
 * button above the mini-game button, in that order in the document as well. Each time scrolling comes to rest the pair is checked
 * against the page's links and buttons; when one of them sits under it the
 * pair is tucked: it fades out and then has no box at all, so it never takes
 * a tap meant for the page and nothing of it lies outside the viewport. It
 * starts tucked, in the server markup too, and is shown once it is known to
 * be clear. There the launcher opens a modal sheet instead of a panel.
 *
 * The launcher is rendered only when mini games were provided.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type AnimationEvent } from "react";
import { createPortal } from "react-dom";
import { CountdownText } from "@/components/home/live";
import { useFocusTrap } from "@/components/layout/_internal/useFocusTrap";
import { useAuth } from "@/lib/auth";
import { HOME_ARIA } from "@/lib/home/aria";
import { HOME_COPY } from "@/lib/home/copy";
import type { MiniGame, MiniGameTintKey, MiniGamesPayload } from "@/lib/home/types";
import type { Envelope } from "@/lib/types";
import { Icon } from "@/ui/Icon/Icon";
import { ChromeGlyph } from "./icons";
import { useDisclosure } from "./useDisclosure";
import { useEnvelopeStale } from "./useEnvelopeStale";

export interface HomeDockProps {
  /** mini games for the launcher; absent renders no launcher */
  miniGames?: Envelope<MiniGamesPayload>;
  /** re-runs the mini-game fetch from the panel's error state */
  onRetryMiniGames?: () => void;
  /** id of the skip link, which takes focus after "Lên đầu" */
  skipLinkId?: string;
}

const MINI_ABSENT: Envelope<MiniGamesPayload> = { status: "absent" };
const ART_PLACEHOLDER = "/assets/placeholders/tile.svg";
const DESKTOP_QUERY = "(min-width: 1024px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const REST_MS = 150;
const HIT_MIN = 44;
const HIT_GAP = 8;

/** The longest of a computed `animation-duration` list, in ms; 0 when none. */
function longestMs(durations: string): number {
  return durations.split(",").reduce((longest, part) => {
    const value = part.trim();
    const ms = value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
    return Number.isFinite(ms) ? Math.max(longest, ms) : longest;
  }, 0);
}

const TINT_CLASS: Record<MiniGameTintKey, string> = {
  "tint-gacha": "home-chrome-mini-status home-chrome-mini-tint-gacha",
  "tint-scratch": "home-chrome-mini-status home-chrome-mini-tint-scratch",
  "tint-wheel": "home-chrome-mini-status home-chrome-mini-tint-wheel",
};

const DURATION_LABEL: Record<string, string> = HOME_COPY.mini.durationLabel;

function MiniRow({
  game,
  serverNow,
  stale,
  guest,
  onPick,
}: {
  game: MiniGame;
  serverNow: string;
  stale: boolean;
  /** logged out: the game's free plays are a member's and are not shown */
  guest: boolean;
  onPick: () => void;
}) {
  const label = DURATION_LABEL[game.id];
  const freePlaysLabel = HOME_COPY.dock.miniFreePlays(guest ? undefined : game.freePlays);
  return (
    <li>
      <Link href={game.href} className="home-chrome-mini-row" onClick={onPick}>
        <Image
          src={game.imageUrl ?? ART_PLACEHOLDER}
          alt=""
          width={48}
          height={48}
          unoptimized
          className="home-chrome-mini-thumb"
        />
        <span className="home-chrome-mini-text">
          <span className="home-chrome-mini-name">{game.name}</span>
          <span className={stale ? "home-chrome-mini-status" : TINT_CLASS[game.tint]}>
            {freePlaysLabel || (
              <>
                {label ? `${label} ` : null}
                <CountdownText endsAt={game.endsAt} serverNow={serverNow} frozen={stale} />
              </>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

function MiniList({
  miniGames,
  stale,
  guest,
  onPick,
  onRetry,
}: {
  miniGames: Envelope<MiniGamesPayload>;
  stale: boolean;
  guest: boolean;
  onPick: () => void;
  onRetry?: () => void;
}) {
  if (miniGames.status === "loading") {
    return (
      <ul className="home-chrome-mini-list" aria-busy="true">
        {[0, 1, 2].map((row) => (
          <li key={row} className="ui-skeleton ui-skeleton-text home-chrome-mini-skel" aria-hidden="true" />
        ))}
      </ul>
    );
  }
  if (miniGames.status === "error") {
    return (
      <div className="home-chrome-mini-note" data-state="error">
        <p>{HOME_COPY.state.errorSection(HOME_COPY.inSentence.miniLauncher)}</p>
        {onRetry && (
          <button
            type="button"
            className="home-chrome-link-btn"
            aria-label={HOME_ARIA.state.retry(HOME_COPY.inSentence.miniLauncher)}
            onClick={onRetry}
          >
            {HOME_COPY.state.retry}
          </button>
        )}
      </div>
    );
  }
  if (miniGames.status !== "live") return null;
  return (
    <>
      {stale && <p className="home-chrome-tag home-chrome-mini-stale">{HOME_COPY.state.stale}</p>}
      <ul className="home-chrome-mini-list" data-state={stale ? "stale" : undefined}>
        {miniGames.value.items.map((game) => (
          <MiniRow
            key={game.id}
            game={game}
            serverNow={miniGames.value.serverNow}
            stale={stale}
            guest={guest}
            onPick={onPick}
          />
        ))}
      </ul>
    </>
  );
}

/** "leaving": tucked already, still drawn while it fades out. */
type Tuck = "pending" | "tucked" | "leaving" | "shown";

interface Zone {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The pair's place in the viewport plus its clearance. The dock must have a box. */
function pairZone(dock: HTMLElement): Zone {
  const style = getComputedStyle(dock);
  const right = document.documentElement.clientWidth - parseFloat(style.right);
  const bottom = window.innerHeight - parseFloat(style.bottom);
  return {
    left: right - dock.offsetWidth - HIT_GAP,
    right: right + HIT_GAP,
    top: bottom - dock.offsetHeight - HIT_GAP,
    bottom: bottom + HIT_GAP,
  };
}

/**
 * The zone of a dock that has no box: it is laid out in place, unseen, for
 * this one read and put back before anything is painted.
 */
function measureTuckedZone(dock: HTMLElement): Zone {
  dock.setAttribute("data-measure", "");
  const zone = pairZone(dock);
  dock.removeAttribute("data-measure");
  return zone;
}

/** Whether the bottom-right pair must hide: true when a page control sits under it. */
function zoneCoversControl(dock: HTMLElement, zone: Zone): boolean {
  const root = dock.closest("[data-skin]");
  if (!root) return false;
  const controls = root.querySelectorAll("main a, main button, footer a, footer button");
  for (const control of controls) {
    const box = control.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) continue;
    const growX = Math.max(0, (HIT_MIN - box.width) / 2);
    const growY = Math.max(0, (HIT_MIN - box.height) / 2);
    if (
      box.right + growX > zone.left &&
      box.left - growX < zone.right &&
      box.bottom + growY > zone.top &&
      box.top - growY < zone.bottom
    ) {
      return true;
    }
  }
  return false;
}

export function HomeDock({ miniGames = MINI_ABSENT, onRetryMiniGames, skipLinkId }: HomeDockProps) {
  const { authState } = useAuth();
  const {
    open: miniOpen,
    toggle: toggleMini,
    close: closeMini,
    wrapRef: miniWrapRef,
    triggerRef: launcherRef,
    panelId: miniPanelId,
  } = useDisclosure();
  const {
    open: appOpen,
    toggle: toggleApp,
    close: closeApp,
    wrapRef: appWrapRef,
    triggerRef: appTriggerRef,
    panelId: appPanelId,
  } = useDisclosure();
  const dockRef = useRef<HTMLElement | null>(null);
  const [tuck, setTuck] = useState<Tuck>("pending");
  const [sheetOpen, setSheetOpen] = useState(false);
  const stale = useEnvelopeStale(miniGames);

  const hasLauncher =
    miniGames.status === "loading" ||
    miniGames.status === "error" ||
    (miniGames.status === "live" && miniGames.value.items.length > 0);
  const guest = authState === "guest";
  const freePlays =
    miniGames.status === "live"
      ? guest
        ? miniGames.value.freePlaysOut
        : miniGames.value.freePlaysIn
      : 0;
  const launcherArt =
    (miniGames.status === "live" ? miniGames.value.launcherImageUrl : null) ?? ART_PLACEHOLDER;

  // The pair is checked only once things have come to rest: after a scroll of
  // the page or of a rail inside it, after a resize, and after the content
  // changes height (data arriving below the first paint moves the controls).
  // The pair's zone is read while it has a box and kept for the checks made
  // while it has none; a resize or a change of its content drops it.
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const still = window.matchMedia(REDUCED_QUERY);
    let zone: Zone | null = null;
    let timer: number | undefined;
    const check = () => {
      const dock = dockRef.current;
      if (!dock) return;
      if (desktop.matches) {
        setTuck("shown");
        return;
      }
      if (dock.offsetWidth > 0) zone = pairZone(dock);
      zone ??= measureTuckedZone(dock);
      const covers = zoneCoversControl(dock, zone);
      // A shown pair fades out before it loses its box; with reduced motion,
      // or when it has none already, it is simply tucked.
      setTuck((current) =>
        !covers ? "shown" : current === "shown" && !still.matches ? "leaving" : "tucked",
      );
    };
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(check, REST_MS);
    };
    const onResize = () => {
      zone = null;
      schedule();
    };
    schedule();
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", onResize);
    const content = dockRef.current?.closest("[data-skin]")?.querySelector("main");
    const observer = new ResizeObserver(schedule);
    if (content) observer.observe(content);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, [hasLauncher]);

  // The fade-out ends in `animationend`. Should that never come (the
  // animation cancelled, overridden or never started), the pair still settles
  // once the fade's own duration has passed.
  useEffect(() => {
    if (tuck !== "leaving") return;
    const dock = dockRef.current;
    const ms = dock ? longestMs(getComputedStyle(dock).animationDuration) : 0;
    const timer = window.setTimeout(
      () => setTuck((current) => (current === "leaving" ? "tucked" : current)),
      ms,
    );
    return () => window.clearTimeout(timer);
  }, [tuck]);

  const settleLeave = (event: AnimationEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    setTuck((current) => (current === "leaving" ? "tucked" : current));
  };

  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const sheetRef = useFocusTrap<HTMLDivElement>({ open: sheetOpen, onClose: closeSheet, returnFocus: false });

  // While the sheet is open the page behind it is inert and does not scroll;
  // on close both are restored and the launcher takes focus back once it can
  // be focused again.
  useEffect(() => {
    if (!sheetOpen) return;
    const root = dockRef.current?.closest<HTMLElement>("[data-skin]");
    const launcher = launcherRef.current;
    const page = document.documentElement;
    const overflow = page.style.overflow;
    if (root) root.inert = true;
    page.style.overflow = "hidden";
    return () => {
      if (root) root.inert = false;
      page.style.overflow = overflow;
      launcher?.focus();
    };
  }, [sheetOpen, launcherRef]);

  const onLauncher = () => {
    if (window.matchMedia(DESKTOP_QUERY).matches) toggleMini();
    else setSheetOpen(true);
  };

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    if (skipLinkId) document.getElementById(skipLinkId)?.focus({ preventScroll: true });
  };

  return (
    <aside
      ref={dockRef}
      className="home-chrome-dock"
      data-dock=""
      data-tucked={tuck === "shown" ? "false" : "true"}
      data-phase={tuck === "leaving" ? "leave" : undefined}
      inert={tuck !== "shown"}
      aria-label={HOME_ARIA.landmarks.dock}
      onAnimationEnd={settleLeave}
    >
      {/* Shown below 1024 only, where it sits above the launcher. */}
      <Link
        href="/ho-tro"
        className="home-chrome-dock-btn home-chrome-dock-support"
        aria-label={HOME_ARIA.dock.support}
      >
        <Icon name="support" size={22} />
      </Link>

      {hasLauncher && (
        <div ref={miniWrapRef} className="home-chrome-dock-mini">
          <button
            ref={launcherRef}
            type="button"
            className="home-chrome-fab"
            aria-label={HOME_ARIA.dock.miniLauncher(freePlays)}
            aria-expanded={miniOpen || sheetOpen}
            aria-controls={miniPanelId}
            onClick={onLauncher}
          >
            <Image
              src={launcherArt}
              alt=""
              width={68}
              height={68}
              unoptimized
              className="home-chrome-fab-art"
            />
            {freePlays > 0 && (
              <span className="home-chrome-fab-count" aria-hidden="true">
                {freePlays}
              </span>
            )}
          </button>
          <span className="home-chrome-fab-label" aria-hidden="true">
            {HOME_COPY.dock.miniLabel}
          </span>
          {miniOpen && (
            <div
              id={miniPanelId}
              className="home-chrome-pop home-chrome-dock-panel home-chrome-mini-panel"
              role="group"
              aria-label={HOME_ARIA.dock.miniPanel}
            >
              <MiniList
                miniGames={miniGames}
                stale={stale}
                guest={guest}
                onPick={closeMini}
                onRetry={onRetryMiniGames}
              />
            </div>
          )}
        </div>
      )}

      <div className="home-chrome-dock-bar">
        <Link href="/ho-tro" className="home-chrome-dock-btn" aria-label={HOME_ARIA.dock.support}>
          <Icon name="support" size={22} />
          <span className="home-chrome-dock-label">{HOME_COPY.dock.support}</span>
        </Link>

        <div ref={appWrapRef} className="home-chrome-dock-app">
          <button
            ref={appTriggerRef}
            type="button"
            className="home-chrome-dock-btn"
            aria-label={HOME_ARIA.dock.app}
            aria-expanded={appOpen}
            aria-controls={appPanelId}
            onClick={toggleApp}
          >
            <ChromeGlyph name="qr" size={22} />
            <span className="home-chrome-dock-label">{HOME_COPY.dock.app}</span>
          </button>
          {appOpen && (
            <div
              id={appPanelId}
              className="home-chrome-pop home-chrome-dock-panel home-chrome-qr-panel"
              role="group"
              aria-label={HOME_ARIA.dock.qrPanel}
            >
              {/* No code is drawn until a real one exists, and nothing asks for a scan. */}
              <p className="home-chrome-qr-caption">{HOME_COPY.dock.appCaption}</p>
              <Link href="/tai-app" className="home-chrome-text-link" onClick={closeApp}>
                {HOME_COPY.footer.about.links.app}
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="home-chrome-dock-btn"
          aria-label={HOME_ARIA.dock.top}
          onClick={toTop}
        >
          <ChromeGlyph name="caretUp" size={22} />
          <span className="home-chrome-dock-label">{HOME_COPY.dock.top}</span>
        </button>
      </div>

      {sheetOpen &&
        createPortal(
          <div className="home-chrome-sheet-layer">
            <div className="home-chrome-sheet-backdrop" onClick={closeSheet} />
            <div
              ref={sheetRef}
              id={miniPanelId}
              className="home-chrome-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={HOME_ARIA.dock.miniPanel}
            >
              <div className="home-chrome-sheet-head">
                <span className="home-chrome-sheet-title">{HOME_COPY.dock.miniLabel}</span>
                <button
                  type="button"
                  className="home-chrome-sheet-close"
                  aria-label={HOME_ARIA.dock.sheetClose}
                  onClick={closeSheet}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
              <MiniList
                miniGames={miniGames}
                stale={stale}
                guest={guest}
                onPick={closeSheet}
                onRetry={onRetryMiniGames}
              />
            </div>
          </div>,
          document.body,
        )}
    </aside>
  );
}
