/* ============================================================================
 * Rail — a horizontal, snapping row with previous and next buttons
 * ----------------------------------------------------------------------------
 * Follows the shared Scroller pattern and reuses its rail classes: native
 * scrolling, scroll snap, no scroll chaining onto the page. The list is a
 * `ul` named after its section; each child is a `RailItem`.
 *
 * The two buttons are always in the DOM. They scroll by the visible width
 * minus one item and are disabled at the matching end. CSS shows them on
 * hover and on focus from 768 px up and hides them below that; item width
 * and gap come from the density tokens, so nothing here reads the density.
 * ==========================================================================*/

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/ui";
import { HOME_ARIA } from "@/lib/home";
import { IconButton } from "./buttons";

export interface RailProps {
  /** the section title: names the list and both buttons */
  label: string;
  /** `RailItem` elements */
  children: ReactNode;
  className?: string;
}

interface Edges {
  start: boolean;
  end: boolean;
}

export function Rail({ label, children, className }: RailProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [edges, setEdges] = useState<Edges>({ start: true, end: false });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      const start = list.scrollLeft <= 1;
      const end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
      // A button about to be disabled hands its focus on: to the other button,
      // or to the list itself when everything fits and both are disabled.
      const focused = document.activeElement;
      const onPrev = focused === prevRef.current;
      const onNext = focused === nextRef.current;
      if (start && end && (onPrev || onNext)) list.focus();
      else if (start && onPrev) nextRef.current?.focus();
      else if (end && onNext) prevRef.current?.focus();
      setEdges((current) =>
        current.start === start && current.end === end ? current : { start, end },
      );
    };
    update();
    list.addEventListener("scroll", update, { passive: true });
    // The ends move when the list is resized and when items come or go.
    const resized = new ResizeObserver(update);
    resized.observe(list);
    const changed = new MutationObserver(update);
    changed.observe(list, { childList: true });
    return () => {
      list.removeEventListener("scroll", update);
      resized.disconnect();
      changed.disconnect();
    };
  }, []);

  const scrollByPage = (dir: -1 | 1) => {
    const list = listRef.current;
    if (!list) return;
    const item = list.firstElementChild;
    const itemWidth = item instanceof HTMLElement ? item.offsetWidth : 0;
    // Smooth or instant is the list's own `scroll-behavior`, set in CSS.
    list.scrollBy({ left: dir * Math.max(itemWidth, list.clientWidth - itemWidth) });
  };

  return (
    <div className={["hp-rail", className].filter(Boolean).join(" ")} data-rail="">
      <IconButton
        ref={prevRef}
        label={HOME_ARIA.rail.prev(label)}
        disabled={edges.start}
        onClick={() => scrollByPage(-1)}
        className="hp-rail-btn hp-rail-prev"
      >
        <Icon name="chevronLeft" size={20} />
      </IconButton>
      <IconButton
        ref={nextRef}
        label={HOME_ARIA.rail.next(label)}
        disabled={edges.end}
        onClick={() => scrollByPage(1)}
        className="hp-rail-btn hp-rail-next"
      >
        <Icon name="chevronRight" size={20} />
      </IconButton>
      <ul
        ref={listRef}
        className="ui-scroller-rail ui-scroller-snap hp-rail-list"
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </ul>
    </div>
  );
}

export interface RailItemProps {
  children: ReactNode;
  className?: string;
}

/** One snapping item of a `Rail`. */
export function RailItem({ children, className }: RailItemProps) {
  return <li className={["hp-rail-item", className].filter(Boolean).join(" ")}>{children}</li>;
}
