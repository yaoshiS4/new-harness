/* ============================================================================
 * HomeTabBar — the mobile tab bar
 * ----------------------------------------------------------------------------
 * Five items: Trang chủ · Livestream · Casino · Thể thao · Tài khoản. Shown
 * below 768 only. The tab that owns the route (activeTab) is current; on a
 * route no tab owns, none is. Livestream leads to the home section.
 * "Thể thao" carries the bet-slip count as a dot while picks exist; the count
 * is in the link's name and is not announced on change. A guest's
 * "Tài khoản" opens the login flow.
 * ==========================================================================*/

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type MouseEvent } from "react";
import { useAuth, useAuthModal } from "@/lib/auth";
import { HOME_ARIA } from "@/lib/home/aria";
import { betslip } from "@/lib/home/betslip";
import { HOME_COPY } from "@/lib/home/copy";
import { Icon } from "@/ui/Icon/Icon";
import { activeTab, type TabId } from "./active";
import { ChromeGlyph } from "./icons";

const TAB_CLASS = "home-chrome-tab";
const CURRENT_TAB_CLASS = "home-chrome-tab home-chrome-tab-current";

export function HomeTabBar() {
  const { authState } = useAuth();
  const { openAuthModal } = useAuthModal();
  const picks = useSyncExternalStore(betslip.subscribe, betslip.getSnapshot, betslip.getServerSnapshot);
  const pickCount = picks.length;
  const current = activeTab(usePathname());
  /** class and aria-current for the tab `id` */
  const tab = (id: TabId) =>
    id === current
      ? { className: CURRENT_TAB_CLASS, "aria-current": "page" as const }
      : { className: TAB_CLASS };

  const guardedAccount = (event: MouseEvent) => {
    if (authState !== "guest") return;
    event.preventDefault();
    openAuthModal({ mode: "login", resumeIntent: { action: "none" } });
  };

  return (
    <nav className="home-chrome-tabbar" aria-label={HOME_ARIA.landmarks.tabBar}>
      <Link href="/" {...tab("home")}>
        <Icon name="home" size={22} />
        <span className="home-chrome-tab-label">{HOME_COPY.tabbar.home}</span>
      </Link>

      <Link href="/#livestream" {...tab("livestream")}>
        <ChromeGlyph name="camera" size={22} />
        <span className="home-chrome-tab-label">{HOME_COPY.tabbar.livestream}</span>
      </Link>

      <Link href="/casino" {...tab("casino")}>
        <Icon name="chip" size={22} />
        <span className="home-chrome-tab-label">{HOME_COPY.tabbar.casino}</span>
      </Link>

      <Link
        href="/sports"
        {...tab("sports")}
        aria-label={pickCount > 0 ? HOME_ARIA.tabBar.sportsWithPicks(pickCount) : undefined}
      >
        <span className="home-chrome-tab-icon">
          <Icon name="sports" size={22} />
          {pickCount > 0 && (
            <span className="home-chrome-tab-count" aria-hidden="true">
              {pickCount}
            </span>
          )}
        </span>
        <span className="home-chrome-tab-label">{HOME_COPY.tabbar.sports}</span>
      </Link>

      <Link href="/tai-khoan" {...tab("account")} onClick={guardedAccount}>
        <Icon name="account" size={22} />
        <span className="home-chrome-tab-label">{HOME_COPY.tabbar.account}</span>
      </Link>
    </nav>
  );
}
