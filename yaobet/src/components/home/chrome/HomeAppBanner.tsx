/* ============================================================================
 * HomeAppBanner — the app banner above the mobile header
 * ----------------------------------------------------------------------------
 * Below 768 only. It sits in the page flow above the sticky header and
 * scrolls away with the page. The close button removes it and the page closes
 * the gap; it stays dismissed for the browser session.
 *
 * The dismissal lives in sessionStorage, read as an external store: the
 * server render and the first client paint show the banner, and a session
 * that already dismissed it drops it right after hydration.
 * ==========================================================================*/

"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { HOME_ARIA } from "@/lib/home/aria";
import { HOME_COPY } from "@/lib/home/copy";
import { Icon } from "@/ui/Icon/Icon";

const STORAGE_KEY = "yb.home.banner.dismissed";

const listeners = new Set<() => void>();
/* Kept in memory as well, so a dismissal holds when storage is unavailable. */
let dismissedInMemory = false;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isDismissed(): boolean {
  if (dismissedInMemory) return true;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

const shownOnServer = () => false;

function dismiss(): void {
  dismissedInMemory = true;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* storage unavailable: the in-memory flag still holds for this page */
  }
  listeners.forEach((listener) => listener());
}

export function HomeAppBanner() {
  const dismissed = useSyncExternalStore(subscribe, isDismissed, shownOnServer);
  if (dismissed) return null;

  return (
    <section className="home-chrome-banner" aria-label={HOME_ARIA.landmarks.appBanner}>
      <button
        type="button"
        className="home-chrome-banner-close"
        aria-label={HOME_ARIA.banner.dismiss}
        onClick={dismiss}
      >
        <Icon name="close" size={18} />
      </button>
      <p className="home-chrome-banner-text">
        <span className="home-chrome-banner-title">{HOME_COPY.banner.title}</span>
        <span className="home-chrome-banner-body">{HOME_COPY.banner.body}</span>
      </p>
      <Link
        href="/tai-app"
        className="home-chrome-btn home-chrome-btn-outline home-chrome-banner-cta"
        aria-label={HOME_ARIA.banner.cta}
      >
        {HOME_COPY.banner.cta}
      </Link>
    </section>
  );
}
