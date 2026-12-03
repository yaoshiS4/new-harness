/* ============================================================================
 * HomeChrome — the page chrome of every route
 * ----------------------------------------------------------------------------
 * Skip link, mobile app banner, sticky header, the main column, footer,
 * floating dock and the mobile tab bar, inside the element that carries
 * data-skin="home". Every rule of the home chrome stylesheet hangs off that
 * attribute.
 *
 * `main` is the 1280 content container. Up to 1500 wide the chrome keeps a
 * right gutter for the dock, so the dock never sits over the container; the
 * header and footer bands stay full width and their content keeps the same
 * left and right edges as `main`.
 *
 * Each data slot (the wallet, the notification count, the mini games) comes
 * from the page's override in the chrome store (HomeChromeData), else from
 * the shell's server-fetched `base`, else from the fallback: the wallet
 * loading, no unread count, no mini games. A page that drives its own states
 * gets no base, so nothing shows before its own data arrives.
 * ==========================================================================*/

"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { HOME_ARIA } from "@/lib/home/aria";
import type { MiniGamesPayload, NotificationCount, WalletSummary } from "@/lib/home/types";
import type { Envelope } from "@/lib/types";
import { chromeStore, type HomeChromeState } from "./chromeStore";
import { HomeAppBanner } from "./HomeAppBanner";
import { HomeDock } from "./HomeDock";
import { HomeFooter } from "./HomeFooter";
import { HomeHeader } from "./HomeHeader";
import { HomeTabBar } from "./HomeTabBar";

/** The shell's data for the chrome; plain data, so a server component can pass it. */
export interface ChromeBase {
  wallet: Envelope<WalletSummary>;
  /** undefined unless the count arrived live */
  notifications: NotificationCount | undefined;
  miniGames: Envelope<MiniGamesPayload>;
}

export interface HomeChromeProps {
  /** the page content */
  children: ReactNode;
  /** the shell's data, used for every slot the page does not set */
  base?: ChromeBase;
  /** re-runs the base fetch; used by the retry buttons only when `base` is set */
  onRetry?: () => void;
}

const FALLBACK: Pick<HomeChromeState, "wallet" | "miniGames"> = Object.freeze({
  wallet: { status: "loading" },
  miniGames: { status: "absent" },
});

const SKIP_LINK_ID = "home-skip";
const MAIN_ID = "home-main";

export function HomeChrome({ children, base, onRetry }: HomeChromeProps) {
  const overrides = useSyncExternalStore(
    chromeStore.subscribe,
    chromeStore.getSnapshot,
    chromeStore.getServerSnapshot,
  );
  const baseRetry = base ? onRetry : undefined;
  const data: HomeChromeState = {
    wallet: overrides.wallet ?? base?.wallet ?? FALLBACK.wallet,
    notifications: overrides.notifications ?? base?.notifications,
    miniGames: overrides.miniGames ?? base?.miniGames ?? FALLBACK.miniGames,
    onRetryMiniGames: overrides.onRetryMiniGames ?? baseRetry,
  };

  return (
    <div className="home-chrome" data-skin="home">
      <a id={SKIP_LINK_ID} className="home-chrome-skip" href={`#${MAIN_ID}`}>
        {HOME_ARIA.landmarks.skipLink}
      </a>
      <HomeAppBanner />
      <HomeHeader wallet={data.wallet} notifications={data.notifications} />
      <main id={MAIN_ID} className="home-chrome-main" tabIndex={-1}>
        {children}
      </main>
      <HomeFooter />
      <HomeDock
        miniGames={data.miniGames}
        onRetryMiniGames={data.onRetryMiniGames}
        skipLinkId={SKIP_LINK_ID}
      />
      <HomeTabBar />
    </div>
  );
}
