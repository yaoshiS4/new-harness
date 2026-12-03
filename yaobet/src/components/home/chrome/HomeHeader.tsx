/* ============================================================================
 * HomeHeader — the sticky header
 * ----------------------------------------------------------------------------
 * Row 1: logo, search pill (a link to the lobby), then the member cluster
 * (bet-slip pill, the wallet pill with its gold "Nạp" end, notifications,
 * member menu) or the two auth buttons. Row 2: the category nav and three
 * links, each item an icon beside its label; the items whose section holds
 * the route (isActiveHref) are current. One filled gold action per state:
 * "Nạp" for a member, "Đăng ký" for a guest.
 *
 * From 768 to 1023 the search pill is an icon button and the text links join
 * the nav row's horizontal scroll. Wherever the nav row does not fit, it
 * scrolls, and an edge fades while more items lie beyond it. Below 768 the
 * bar is one fixed row: logo, wallet and "Nạp", or the two auth buttons.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { MemberMenu } from "@/components/layout/MemberMenu";
import { useAuth, useAuthModal } from "@/lib/auth";
import { HOME_ARIA } from "@/lib/home/aria";
import { betslip } from "@/lib/home/betslip";
import { HOME_COPY } from "@/lib/home/copy";
import type { NotificationCount } from "@/lib/home/types";
import type { Envelope } from "@/lib/types";
import { Button } from "@/ui/Button/Button";
import { Icon, type IconName } from "@/ui/Icon/Icon";
import { isActiveHref } from "./active";
import { ChromeGlyph, type ChromeGlyphName } from "./icons";
import { WalletPopover, type HomeWalletView } from "./WalletPopover";

export interface HomeHeaderProps {
  /** wallet envelope; loading until the page provides one */
  wallet?: Envelope<HomeWalletView>;
  /** unread notifications; zero shows no count, and an unknown count (undefined) states none */
  notifications?: NotificationCount;
}

const WALLET_ABSENT: Envelope<HomeWalletView> = { status: "absent" };

/** the wallet page: both the balance and "Nạp" lead there */
const DEPOSIT_HREF = "/vi-tien";
/* TODO(route): there is no search page yet; the pill opens the casino lobby. */
const SEARCH_HREF = "/casino";
const BETSLIP_HREF = "/sports";
const REGISTER_TAG_ID = "home-register-tag";

interface NavItem {
  id: keyof typeof HOME_COPY.nav.items;
  href: string;
  icon: ReactNode;
}

const shared = (name: IconName) => <Icon name={name} size={18} />;
const glyph = (name: ChromeGlyphName) => <ChromeGlyph name={name} size={18} />;

const NAV_ITEMS: NavItem[] = [
  /* Livestream has no lobby route; it leads to the home section. */
  { id: "livestream", href: "/#livestream", icon: glyph("camera") },
  { id: "liveCasino", href: "/casino", icon: shared("chip") },
  { id: "sports", href: "/sports", icon: shared("sports") },
  { id: "slots", href: "/slots", icon: shared("slots") },
  { id: "cards", href: "/card", icon: glyph("playingCards") },
  { id: "fishing", href: "/fishing", icon: shared("fish") },
  { id: "lottery", href: "/lottery", icon: shared("ticket") },
  /* TODO(route): mini games have no lobby of their own; the quick-game lobby is the nearest. */
  { id: "miniGames", href: "/arcade", icon: glyph("dice") },
];

const NAV_LINKS: { id: keyof typeof HOME_COPY.nav.links; href: string; icon: ReactNode }[] = [
  { id: "promotions", href: "/khuyen-mai", icon: shared("gift") },
  { id: "vipClub", href: "/vip", icon: shared("vip") },
  { id: "pointsStore", href: "/cua-hang", icon: shared("store") },
];

const NAV_ITEM_CLASS = "home-chrome-nav-item";
const CURRENT_NAV_ITEM_CLASS = "home-chrome-nav-item home-chrome-tab-current";

/** The unread count as the badge shows it: two characters at most. */
const unreadBadge = (unread: number) => (unread > 9 ? "9+" : String(unread));

export function HomeHeader({ wallet = WALLET_ABSENT, notifications }: HomeHeaderProps) {
  const { authState, user } = useAuth();
  const { openAuthModal } = useAuthModal();
  const picks = useSyncExternalStore(betslip.subscribe, betslip.getSnapshot, betslip.getServerSnapshot);
  const isMember = authState !== "guest";
  /** the unread count, undefined while it is not known */
  const unread = notifications?.unread;
  const hasUnread = unread !== undefined && unread > 0;
  const pickCount = picks.length;
  const pathname = usePathname();
  /** class and aria-current for a nav link to `href` */
  const navItem = (href: string) =>
    isActiveHref(pathname, href)
      ? { className: CURRENT_NAV_ITEM_CLASS, "aria-current": "page" as const }
      : { className: NAV_ITEM_CLASS };

  // When the nav row is wider than its box it scrolls; while more of it lies
  // past an edge, that edge fades so the hidden items have a cue.
  const navRef = useRef<HTMLUListElement | null>(null);
  const [navMore, setNavMore] = useState(false);
  const [navLess, setNavLess] = useState(false);
  useEffect(() => {
    const list = navRef.current;
    if (!list) return;
    const update = () => {
      setNavMore(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
      setNavLess(list.scrollLeft > 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <header className="home-chrome-header">
      <div className="home-chrome-header-row">
        <Link href="/" className="home-chrome-logo" aria-label={HOME_ARIA.header.logo}>
          <Image
            src="/assets/brand/logo.svg"
            alt=""
            width={140}
            height={36}
            unoptimized
            className="home-chrome-logo-img"
          />
        </Link>

        <Link href={SEARCH_HREF} className="home-chrome-search" aria-label={HOME_ARIA.header.search}>
          <Icon name="search" size={18} />
          <span className="home-chrome-search-text">{HOME_COPY.header.search}</span>
        </Link>

        <div className="home-chrome-actions">
          {isMember ? (
            <>
              {pickCount > 0 && (
                <Link
                  href={BETSLIP_HREF}
                  className="home-chrome-slip"
                  aria-label={HOME_ARIA.header.betslip(pickCount)}
                >
                  {HOME_COPY.header.betslip(pickCount)}
                </Link>
              )}
              {/* The balance and "Nạp" share one pill; "Nạp" is its gold right end. */}
              <div className="home-chrome-purse">
                <WalletPopover wallet={wallet} href={DEPOSIT_HREF} />
                <Link href={DEPOSIT_HREF} className="home-chrome-deposit">
                  {HOME_COPY.header.depositMobile}
                </Link>
              </div>
              <Link
                href="/tin-nhan"
                className={hasUnread ? "home-chrome-bell home-chrome-bell-unread" : "home-chrome-bell"}
                aria-label={HOME_ARIA.header.notifications(unread)}
              >
                <span className="home-chrome-bell-icon">
                  <Icon name="message" size={20} />
                </span>
                {hasUnread && (
                  <span className="home-chrome-bell-count" aria-hidden="true">
                    {unreadBadge(unread)}
                  </span>
                )}
              </Link>
              {/* The menu's unread count is the bell's: one source on this page. */}
              {user && (
                <MemberMenu
                  user={{ ...user, unreadMessages: unread }}
                  triggerLabel={HOME_ARIA.header.avatar}
                />
              )}
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => openAuthModal({ mode: "login" })}>
                {HOME_COPY.header.login}
              </Button>
              <Button
                variant="primary"
                size="sm"
                aria-describedby={REGISTER_TAG_ID}
                onClick={() => openAuthModal({ mode: "register" })}
              >
                {HOME_COPY.header.register}
              </Button>
              {/* Beside the button, not inside it: its name and hit area stay as they are. */}
              <span id={REGISTER_TAG_ID} className="home-chrome-register-tag">
                {HOME_COPY.header.registerTag}
              </span>
            </>
          )}
        </div>
      </div>

      <nav className="home-chrome-nav" aria-label={HOME_ARIA.landmarks.categoryNav}>
        <ul
          ref={navRef}
          className="home-chrome-nav-list"
          data-more={navMore ? "true" : undefined}
          data-less={navLess ? "true" : undefined}
        >
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <Link href={item.href} {...navItem(item.href)}>
                <span
                  className={
                    item.id === "livestream"
                      ? "home-chrome-nav-icon home-chrome-nav-icon-rec"
                      : "home-chrome-nav-icon"
                  }
                >
                  {item.icon}
                </span>
                {HOME_COPY.nav.items[item.id]}
              </Link>
            </li>
          ))}
          {NAV_LINKS.map((link, index) => (
            <li key={link.id} className={index === 0 ? "home-chrome-nav-links-start" : undefined}>
              <Link href={link.href} {...navItem(link.href)}>
                <span className="home-chrome-nav-icon">{link.icon}</span>
                {HOME_COPY.nav.links[link.id]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* One of the page's two live regions (the other is the win ticker's
          status): it speaks the bet-slip count when it changes. */}
      <span className="home-chrome-sr" aria-live="polite" aria-atomic="true">
        {pickCount > 0 ? HOME_ARIA.header.betslip(pickCount) : ""}
      </span>
    </header>
  );
}
