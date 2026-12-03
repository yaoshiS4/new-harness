/* ============================================================================
 * Chrome active state — which tab and which nav items mark the current page
 * ----------------------------------------------------------------------------
 * Pure functions of the pathname, read by the tab bar and the header nav. An
 * in-page anchor ("#", "/#…") is never current. A route no tab owns gives
 * `null`: then no tab is current, rather than one claiming a page it does
 * not lead to.
 * ==========================================================================*/

export type TabId = "home" | "livestream" | "casino" | "sports" | "account";

/** The member area: every route here belongs to the "Tài khoản" tab. */
const ACCOUNT_ROUTES = ["/tai-khoan", "/vi-tien", "/tin-nhan", "/gioi-thieu", "/dai-ly"];

const isUnder = (pathname: string, base: string): boolean =>
  pathname === base || pathname.startsWith(base + "/");

/** True when `href` is the current page or the section that holds it. */
export function isActiveHref(pathname: string, href: string): boolean {
  if (href === "#" || href.startsWith("/#")) return false;
  if (href === "/") return pathname === "/";
  return isUnder(pathname, href);
}

/** The tab that owns `pathname`, or null when no tab does. */
export function activeTab(pathname: string): TabId | null {
  if (pathname === "/") return "home";
  if (isUnder(pathname, "/casino")) return "casino";
  if (isUnder(pathname, "/sports")) return "sports";
  if (ACCOUNT_ROUTES.some((route) => isUnder(pathname, route))) return "account";
  return null;
}
