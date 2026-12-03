/* ============================================================================
 * useDisclosure — one open panel at a time across the home chrome
 * ----------------------------------------------------------------------------
 * A plain disclosure: the trigger toggles its panel, focus stays on the
 * trigger and is never trapped. The panel closes on Esc (focus returns to the
 * trigger), on a press outside, when focus leaves the trigger and panel, and
 * when another panel of the chrome opens.
 * ==========================================================================*/

"use client";

import { useCallback, useEffect, useId, useRef, useSyncExternalStore, type RefObject } from "react";

const listeners = new Set<() => void>();
let openId: string | null = null;

function setOpenId(next: string | null): void {
  if (openId === next) return;
  openId = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const closedOnServer = () => false;

export interface Disclosure<W extends HTMLElement, T extends HTMLElement> {
  open: boolean;
  toggle: () => void;
  close: () => void;
  /** element holding both the trigger and the panel */
  wrapRef: RefObject<W | null>;
  triggerRef: RefObject<T | null>;
  /** id for the panel, and for `aria-controls` on the trigger */
  panelId: string;
}

export function useDisclosure<
  W extends HTMLElement = HTMLDivElement,
  T extends HTMLElement = HTMLButtonElement,
>(): Disclosure<W, T> {
  const id = useId();
  const open = useSyncExternalStore(subscribe, () => openId === id, closedOnServer);
  const wrapRef = useRef<W | null>(null);
  const triggerRef = useRef<T | null>(null);

  const close = useCallback(() => {
    if (openId === id) setOpenId(null);
  }, [id]);
  const toggle = useCallback(() => {
    setOpenId(openId === id ? null : id);
  }, [id]);

  useEffect(() => {
    if (!open) return;
    const outside = (target: EventTarget | null) =>
      !(target instanceof Node && wrapRef.current?.contains(target));
    const onPointerDown = (event: MouseEvent) => {
      if (outside(event.target)) close();
    };
    const onFocusIn = (event: FocusEvent) => {
      if (outside(event.target)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  // A panel that unmounts while open must not leave the slot taken.
  useEffect(() => close, [close]);

  return { open, toggle, close, wrapRef, triggerRef, panelId: `${id}-panel` };
}
