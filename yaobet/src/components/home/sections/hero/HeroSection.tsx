/* ============================================================================
 * HeroSection — the promotion slider at the top of the home page
 * ----------------------------------------------------------------------------
 * A translated track of slides; the next slide peeks in on the right. Index,
 * autoplay and every pause come from `useAutoCarousel`. A copy of the first
 * slide follows the last one, so going forward from the end keeps moving
 * forward; that copy is always inert and hidden from assistive technology.
 *
 * Only the active slide can be reached: every other slide is `inert`, derived
 * from the carousel index. Arrows and progress tabs are real buttons. The
 * tabs are one tablist: a strip of thumbnails with a progress bar on wide
 * screens, a row of dots on narrow ones (CSS only).
 *
 * The progress bar of the active tab fills over one hold. While autoplay is
 * held (hover, focus inside, a hidden tab, off screen) the bar freezes where
 * it is, and both the bar and the hold resume for the time that was left. A
 * touch drag moves the track with the finger; released short of the swipe
 * distance, the track glides back.
 *
 * One slide: no arrows, tabs or autoplay. No slide: nothing.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useAutoCarousel } from "@/components/home/carousel";
import { IconButton, Section, SkeletonBar } from "@/components/home/primitives";
import { HOME_ARIA, type HeroSlide } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { Icon } from "@/ui";
import { envelopeState } from "../rails/useEnvelopeState";
import { useHoldTimer } from "./useHoldTimer";

export const HERO_SECTION_KEY = "hero";

/** Hold time per slide; the same value as the progress-bar fill in the stylesheet. */
const HOLD_MS = 6000;
/**
 * The shared carousel starts its own timeout from zero after every pause, so
 * the hold is timed here, where the remainder is kept. Its timeout is set long
 * enough never to come first.
 */
const BACKSTOP_MS = HOLD_MS * 2;
/** Length of the track transition in the stylesheet: the wait before leaving the copy. */
const SLIDE_MS = 750;
/** A horizontal drag shorter than this is not a swipe. */
const SWIPE_MIN_PX = 40;

const TITLE_ID = `home-${HERO_SECTION_KEY}-title`;
const slideId = (i: number) => `home-hero-slide-${i}`;
const tabId = (i: number) => `home-hero-tab-${i}`;

export interface HeroSectionProps {
  slides: Envelope<HeroSlide[]>;
  /** re-runs the slides fetch */
  onRetry?: () => void;
  className?: string;
}

/* ---- one slide -------------------------------------------------------------- */

interface SlideProps {
  slide: HeroSlide;
  /** 1-based position among the real slides */
  n: number;
  total: number;
  /** shown at full strength */
  lit: boolean;
  /** reachable by pointer, keyboard and assistive technology */
  reachable: boolean;
  /** the copy of the first slide after the last one */
  copy?: boolean;
}

function Slide({ slide, n, total, lit, reachable, copy = false }: SlideProps) {
  const first = n === 1 && !copy;
  const composed = slide.type === "composed";

  return (
    <div
      id={copy ? undefined : slideId(n - 1)}
      role={copy ? undefined : total > 1 ? "tabpanel" : "group"}
      aria-roledescription={copy ? undefined : "slide"}
      aria-label={copy ? undefined : HOME_ARIA.hero.slide(n, total, slide.title)}
      aria-hidden={copy ? "true" : undefined}
      inert={!reachable}
      className="hs-hero-slide"
      data-active={lit ? "true" : "false"}
      data-kind={slide.type}
      data-bg={composed ? slide.background : undefined}
    >
      {composed ? (
        <>
          <span className="hs-hero-art" aria-hidden="true">
            {slide.artUrl ? (
              <Image src={slide.artUrl} alt="" fill sizes="(max-width: 767px) 173px, 272px" className="hs-hero-art-img" />
            ) : (
              <span className="hs-art-slot" />
            )}
          </span>
          <div className="hs-hero-copy">
            {slide.eyebrow && <p className="hs-hero-eyebrow">{slide.eyebrow}</p>}
            {slide.heading && <h3 className="hs-hero-heading">{slide.heading}</h3>}
            {slide.subheading && <p className="hs-hero-sub">{slide.subheading}</p>}
            {slide.body && <p className="hs-hero-body">{slide.body}</p>}
            {slide.cta && (
              <Link href={slide.cta.href} className="hs-hero-cta">
                {slide.cta.label}
              </Link>
            )}
          </div>
        </>
      ) : slide.imageUrl ? (
        <Image
          src={slide.imageUrl}
          alt={copy ? "" : (slide.imageAlt ?? slide.title)}
          fill
          sizes="(max-width: 767px) max(372px, calc(100vw - 64px)), 1180px"
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : undefined}
          className="hs-hero-banner"
        />
      ) : (
        <div className="hs-hero-banner-slot">
          <p className="hs-hero-sub">{slide.imageAlt ?? slide.title}</p>
        </div>
      )}
    </div>
  );
}

/* ---- the carousel ------------------------------------------------------------- */

function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length;
  const multi = count > 1;
  const {
    index,
    position,
    animate,
    running,
    next,
    prev,
    goTo,
    regionProps,
    regionRef,
  } = useAutoCarousel({
    count,
    intervalMs: BACKSTOP_MS,
    wrapClone: true,
    slideMs: SLIDE_MS,
  });
  useHoldTimer({ running, holdMs: HOLD_MS, turn: index, onElapsed: next });

  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const track = useRef<HTMLDivElement | null>(null);
  const dragFrom = useRef<number | null>(null);
  const glideTimer = useRef<number | undefined>(undefined);
  const swiped = useRef(false);

  useEffect(() => () => window.clearTimeout(glideTimer.current), []);

  // The tab strip may scroll sideways; the active tab is kept in view. Only
  // the strip is scrolled, never the page.
  useEffect(() => {
    const tab = tabs.current[index];
    const strip = tab?.parentElement;
    if (!tab || !strip || strip.scrollWidth <= strip.clientWidth) return;
    const tabBox = tab.getBoundingClientRect();
    const stripBox = strip.getBoundingClientRect();
    if (tabBox.left >= stripBox.left && tabBox.right <= stripBox.right) return;
    strip.scrollLeft += tabBox.left - stripBox.left - (stripBox.width - tabBox.width) / 2;
  }, [index]);

  const selectTab = (target: number) => {
    goTo(target);
    tabs.current[target]?.focus();
  };

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let target: number;
    if (event.key === "ArrowRight") target = (index + 1) % count;
    else if (event.key === "ArrowLeft") target = (index - 1 + count) % count;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = count - 1;
    else return;
    event.preventDefault();
    selectTab(target);
  };

  // Touch and pen only. While the finger is down the track follows it, with
  // no transition; on release the offset is dropped. Past the threshold the
  // carousel moves on; short of it the track glides back to its place, and
  // the mark that lets it glide is taken off on a plain timeout.
  const releaseTrack = (glideBack: boolean) => {
    const element = track.current;
    if (!element) return;
    window.clearTimeout(glideTimer.current);
    element.style.removeProperty("--hs-hero-drag");
    if (glideBack && element.hasAttribute("data-dragging")) {
      element.setAttribute("data-dragging", "release");
      glideTimer.current = window.setTimeout(
        () => element.removeAttribute("data-dragging"),
        SLIDE_MS,
      );
    } else {
      element.removeAttribute("data-dragging");
    }
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swiped.current = false;
    window.clearTimeout(glideTimer.current);
    dragFrom.current = multi && event.pointerType !== "mouse" ? event.clientX : null;
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const from = dragFrom.current;
    const element = track.current;
    if (from === null || !element) return;
    element.setAttribute("data-dragging", "true");
    element.style.setProperty("--hs-hero-drag", `${event.clientX - from}px`);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const from = dragFrom.current;
    dragFrom.current = null;
    const moved = from === null ? 0 : event.clientX - from;
    const swipe = Math.abs(moved) >= SWIPE_MIN_PX;
    releaseTrack(!swipe);
    if (!swipe) return;
    // Raised for the click this release fires, if it fires one: that click is
    // dispatched before any timer runs, so the mark is dropped right after it
    // and never meets a later activation.
    swiped.current = true;
    window.setTimeout(() => {
      swiped.current = false;
    }, 0);
    if (moved < 0) next();
    else prev();
  };
  const onPointerCancel = () => {
    dragFrom.current = null;
    releaseTrack(true);
  };
  // The click that ends a swipe must not follow the link under the finger.
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!swiped.current) return;
    swiped.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  // Where the track sits and, for a jump that must not glide, a zero duration:
  // both are part of the track's style, so a move changes nothing else on it.
  const trackStyle = {
    "--hs-hero-pos": position,
    "--hs-hero-glide": animate ? undefined : "0s",
  } as CSSProperties;

  return (
    <div
      ref={regionRef}
      {...regionProps}
      className="hs-hero-stage"
      role="group"
      aria-roledescription="carousel"
      aria-labelledby={TITLE_ID}
    >
      <div className="hs-hero-viewport">
        <div
          className="hs-hero-clip"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onClickCapture={onClickCapture}
        >
          <div
            ref={track}
            className="hs-hero-track"
            style={trackStyle}
            data-single={multi ? undefined : "true"}
          >
            {slides.map((slide, i) => (
              <Slide
                key={slide.id}
                slide={slide}
                n={i + 1}
                total={count}
                lit={i === index}
                reachable={i === index}
              />
            ))}
            {multi && (
              <Slide slide={slides[0]} n={1} total={count} lit={position === count} reachable={false} copy />
            )}
          </div>
        </div>

        {multi && (
          <div className="hs-hero-arrows">
            <IconButton label={HOME_ARIA.hero.prev} onClick={prev}>
              <Icon name="chevronLeft" size={20} />
            </IconButton>
            <IconButton label={HOME_ARIA.hero.next} onClick={next}>
              <Icon name="chevronRight" size={20} />
            </IconButton>
          </div>
        )}
      </div>

      {multi && (
        <div className="hs-hero-bar">
          <div
            className="hs-hero-tabs"
            role="tablist"
            aria-label={HOME_ARIA.hero.tablist}
            onKeyDown={onTabKey}
          >
            {slides.map((slide, i) => {
              const selected = i === index;
              return (
                <button
                  key={slide.id}
                  ref={(element) => {
                    tabs.current[i] = element;
                  }}
                  type="button"
                  role="tab"
                  id={tabId(i)}
                  aria-label={slide.title}
                  aria-selected={selected}
                  aria-controls={slideId(i)}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => goTo(i)}
                  className="hs-hero-tab"
                >
                  <span className="hs-hero-tab-bar" aria-hidden="true">
                    <span
                      className="hs-hero-tab-fill"
                      data-running={selected ? (running ? "true" : "false") : undefined}
                    />
                  </span>
                  <span className="hs-hero-tab-thumb" aria-hidden="true">
                    {slide.thumbUrl && (
                      <Image src={slide.thumbUrl} alt="" fill sizes="44px" className="hs-hero-tab-img" />
                    )}
                  </span>
                  <span className="hs-hero-tab-text" aria-hidden="true">
                    <span className="hs-hero-tab-title">{slide.title}</span>
                    <span className="hs-hero-tab-sub">{slide.subtitle}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- section ------------------------------------------------------------------ */

const HERO_SKELETON = (
  <div className="hs-hero-skel">
    <div className="hs-hero-skel-row">
      <SkeletonBar shape="block" className="hs-hero-skel-slide" />
      <SkeletonBar shape="block" className="hs-hero-skel-peek" />
    </div>
    <div className="hs-hero-skel-tabs">
      <SkeletonBar shape="block" className="hs-hero-skel-tab" />
      <SkeletonBar shape="block" className="hs-hero-skel-tab" />
      <SkeletonBar shape="block" className="hs-hero-skel-tab" />
      <SkeletonBar shape="block" className="hs-hero-skel-tab" />
      <SkeletonBar shape="block" className="hs-hero-skel-tab" />
    </div>
  </div>
);

export function HeroSection({ slides, onRetry, className }: HeroSectionProps) {
  const items = slides.status === "live" ? slides.value : [];
  const state = slides.status === "live" && items.length === 0 ? "empty" : envelopeState(slides);

  return (
    <Section
      sectionKey={HERO_SECTION_KEY}
      title={HOME_ARIA.hero.region}
      state={state}
      skeleton={HERO_SKELETON}
      onRetry={onRetry}
      className={["hs-hero", className].filter(Boolean).join(" ")}
    >
      {items.length > 0 && <HeroCarousel slides={items} />}
    </Section>
  );
}
