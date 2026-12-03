/* ============================================================================
 * MemberSidebar — the LEFT member rail hosted ONCE by (member)/layout.tsx so
 * every member surface (/tai-khoan, /vi-tien, …) shares it (.user_info_box +
 * .memberMenu, profile.html). A client island: reads the mock session (useAuth)
 * and the active route (usePathname) for menu highlighting.
 *
 * Composition (top → bottom) — ONE flat Card, blocks split by hairlines:
 *   1. PROFILE  — identity + membership progress (.user_info_box):
 *                     · identity     — avatar initial · displayName · tier
 *                       Badge · verified check overlay ·
 *                       copyable ID · "Nhận huy hiệu" link (→ /vip)
 *                     · progress bar — membership track (header anchor):
 *                       groove + brand-accent fill + dot + next-tier Badge +
 *                       caption. Envelope-gated (live only).
 *   2. WALLET   — the "Ví của tôi" title + the balance (MoneyValue; skeleton /
 *                 error / absent states, never a fallback figure) + Nạp/Rút as
 *                 outlined ghosts (the header "Nạp" is the one gold fill).
 *   3. ACTIONS  — 2 plain rows split by a hairline: Cửa hàng điểm
 *                 (→ /cua-hang) · Trung tâm nhiệm vụ (→ /hoan-tra).
 *   4. ICON GRID  — 12 unframed links, 3-col × 4-row (.menu_box reconciled
 *                   to real routes). Tin nhắn carries a red unread dot; Bảo
 *                   mật stays gold (text and icon) when user.verified.
 *   5. LOGOUT ROW — <LogoutButton/> full-width, OUTSIDE the grid.
 *
 * Truthful-only (§F): a guest sees an honest login prompt (no fabricated
 * identity/balance/points/progress); the live balance arrives as a §F Envelope,
 * the membership progress as its OWN §F Envelope, and the account summary as a
 * typed fixture — the island cannot invent a figure it never receives. The
 * progress bar renders a fill ONLY when progress.status==='live'; loading → a
 * neutral skeleton groove; absent/error → a quiet "đang cập nhật" with an empty
 * track and NO fabricated fill. Money renders on the equal-salience role.
 * ==========================================================================*/

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { vi } from "@/lib/i18n";
import { formatVnd, formatCount } from "@/lib/format";
import type {
  AccountSummary,
  Envelope,
  LiveMoney,
  VipProgress,
} from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  Icon,
  MoneyValue,
  Skeleton,
  type IconName,
} from "@/ui";
import { LogoutButton } from "./LogoutButton";

export interface MemberSidebarProps {
  /** live balance envelope (server-issued) — never a client guess. */
  balance: Envelope<LiveMoney>;
  /** points + accrued rebate (truthful fixture). */
  summary: AccountSummary;
  /** membership turnover-to-next-tier (server-issued §F envelope). The bar
   *  renders a live fill ONLY when status==='live'. */
  progress: Envelope<VipProgress>;
}

interface MenuItem {
  id: string;
  label: string;
  icon: IconName;
  href: string;
}

/* The 12-tile grid: the .menu_box reconciled to our REAL routes (no invented
 * destinations). Two mappings are approximate by design — Sinh lời → /hoan-tra
 * and Bán xu → /cua-hang reuse the nearest real economic surface. Bảo mật is
 * an in-page hash section on /tai-khoan (native <a> so hashchange fires). */
const MENU: MenuItem[] = [
  { id: "wallet", label: vi.member.wallet, icon: "wallet", href: "/vi-tien" },
  { id: "cashback", label: vi.member.cashback, icon: "cashback", href: "/hoan-tra" },
  { id: "yield", label: vi.member.yield, icon: "yield", href: "/hoan-tra" },
  { id: "sellCoin", label: vi.member.sellCoin, icon: "card", href: "/cua-hang" },
  { id: "history", label: vi.member.history, icon: "history", href: "/lich-su" },
  { id: "messages", label: vi.member.messages, icon: "message", href: "/tin-nhan" },
  { id: "referral", label: vi.member.referral, icon: "referral", href: "/gioi-thieu" },
  { id: "security", label: vi.member.security, icon: "shield", href: "/tai-khoan#bao-mat" },
  { id: "universalUpgrade", label: vi.member.universalUpgrade, icon: "vip", href: "/vip" },
  { id: "promo", label: vi.member.promo, icon: "gift", href: "/khuyen-mai" },
  { id: "tutorial", label: vi.member.tutorial, icon: "info", href: "/tro-giup" },
  { id: "honor", label: vi.member.honor, icon: "trophy", href: "/cau-lac-bo" },
];

/* The rail: stacks above the content at 375; from 992 a fixed-width column
 * that sticks just under the shared sticky header. */
const RAIL =
  "w-full min-w-[0] min-[992px]:w-rail-w min-[992px]:sticky min-[992px]:top-[calc(var(--home-header-sticky-h)+var(--space-4))]";

/* One block inside the rail card: a hairline above every block but the first. */
const BLOCK = "flex flex-col border-t border-t-border pt-space-4 first:border-t-0 first:pt-[0]";

/* Nạp / Rút: the outlined ghost of the home page, on a link. */
const WALLET_ACTION = "ui-btn ui-btn-ghost ui-btn-sm hp-btn-ghost no-underline";

/* The two action rows: plain list rows inside the rail card, split by a
 * hairline (no fill or frame of their own at rest). */
const ACTION_ROW =
  "flex items-center gap-space-3 min-h-tap-min py-space-2 px-space-2 -mx-space-2 border-t border-t-border first:border-t-0 text-text-hi no-underline [transition:background_var(--dur-fast)_var(--ease-standard)] hover:[background:var(--surface-hover)] focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:outline-offset-2";

/* ----------------------------------------------------------------------------
 * ProgressBar — the membership track inside the hero (header anchor).
 * Takes the FULL §F envelope and gates rendering on its status: a fill is drawn
 * ONLY for status==='live'. This is the single place the rebuild could regress
 * truthfulness (§F), so the gate lives here, explicit and total.
 * --------------------------------------------------------------------------*/
function ProgressBar({ progress }: { progress: Envelope<VipProgress> }) {
  /* loading → a neutral skeleton groove (no dot, no fill, no caption). */
  if (progress.status === "loading") {
    return (
      <div className="flex flex-col gap-space-2">
        <div className="relative flex-[1_1_auto] min-w-[0] w-full h-[4px] rounded-sm [background-image:linear-gradient(90deg,var(--progress-track)_0%,var(--surface-hover)_50%,var(--progress-track)_100%)] [background-size:200%_100%] motion-safe:animate-[progressShimmer_var(--dur-slow)_var(--ease-standard)_infinite]" aria-hidden="true" />
      </div>
    );
  }

  /* absent / error → an empty track + a quiet "đang cập nhật". NEVER a fill. */
  if (progress.status !== "live") {
    return (
      <div className="flex flex-col gap-space-2">
        <div className="relative flex-[1_1_auto] min-w-[0] w-full h-[4px] rounded-sm [background:var(--progress-track)]" />
        <p className="text-t-micro leading-lh-tight text-text-mid">{vi.account.progressUpdating}</p>
      </div>
    );
  }

  const { current, target, currentTierName, nextTierName } = progress.value;

  /* max tier (nextTierName === null): a full lit track labelled by the current
   * tier; no next-tier tag, no goal caption. */
  if (nextTierName === null) {
    return (
      <div className="flex flex-col gap-space-2">
        <div className="flex items-center gap-space-2">
          <div className="relative flex-[1_1_auto] min-w-[0] w-full h-[4px] rounded-sm [background:var(--progress-track)]">
            <span className="absolute inset-y-[0] left-[0] h-[4px] rounded-sm bg-progress-fill [background-image:var(--progress-fill-grad)]" style={{ width: "100%" }} />
            <span className="absolute top-[50%] w-[6px] h-[6px] rounded-pill [background:var(--progress-dot)] [transform:translate(-50%,-50%)] motion-safe:animate-[pulseDot_1.6s_var(--ease-standard)_infinite_alternate]" style={{ left: "100%" }} aria-hidden="true" />
          </div>
          <Badge tone="gold" variant="subtle" className="flex-[0_0_auto] whitespace-nowrap">{currentTierName}</Badge>
        </div>
      </div>
    );
  }

  /* clamped live percentage — the ONLY inline style; everything else is class
   * driven. Guard target<=0 so a malformed seam never divides by zero. */
  const pct =
    target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0;
  const remaining = Math.max(0, target - current);

  return (
    <div className="flex flex-col gap-space-2">
      <div className="flex items-center gap-space-2">
        <div
          className="relative flex-[1_1_auto] min-w-[0] w-full h-[4px] rounded-sm [background:var(--progress-track)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          aria-label={`${currentTierName} → ${nextTierName}`}
        >
          <span className="absolute inset-y-[0] left-[0] h-[4px] rounded-sm bg-progress-fill [background-image:var(--progress-fill-grad)]" style={{ width: `${pct}%` }} />
          <span className="absolute top-[50%] w-[6px] h-[6px] rounded-pill [background:var(--progress-dot)] [transform:translate(-50%,-50%)] motion-safe:animate-[pulseDot_1.6s_var(--ease-standard)_infinite_alternate]" style={{ left: `${pct}%` }} aria-hidden="true" />
        </div>
        <Badge tone="gold" variant="subtle" className="flex-[0_0_auto] whitespace-nowrap">{nextTierName}</Badge>
      </div>
      <p className="text-t-micro leading-lh-tight text-text-mid">
        {vi.account.progressPrefix} {formatVnd(remaining)} {vi.account.progressSuffix}{" "}
        <span className="text-brand-accent-fg font-weight-semi">{nextTierName}</span>
      </p>
    </div>
  );
}

export function MemberSidebar({ balance, summary, progress }: MemberSidebarProps) {
  const { user } = useAuth();
  const { allowed, promptAuth } = useRequireAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [hash, setHash] = useState("");

  /* track the active member-section hash so the right tile highlights (the
   * content column swaps by hash; pathname alone can't tell sections apart). */
  useEffect(() => {
    const sync = () => setHash(window.location.hash.replace(/^#/, ""));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  /* ---- guest: honest prompt, no fabricated identity/balance/progress ---- */
  if (!allowed || !user) {
    return (
      <aside className={RAIL} aria-label={vi.nav.account}>
        <Card variant="default" className="flex flex-col items-center gap-space-3 text-center">
          <span className="w-[44px] h-[44px] grid place-items-center rounded-pill [background:var(--surface-3)] [border:1px_solid_var(--brand-accent-hairline)] text-brand-accent-fg" aria-hidden="true">
            <Icon name="user" size={28} />
          </span>
          <p className="text-t-h3 font-weight-semi text-text-hi">Khách</p>
          <p className="text-t-sm text-text-mid leading-lh-body">
            {vi.auth.login} để xem tài khoản của bạn.
          </p>
          <Button variant="ghost" size="md" fullWidth className="hp-btn-ghost" onClick={() => promptAuth()}>
            {vi.auth.login}
          </Button>
        </Card>
      </aside>
    );
  }

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user.memberId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const tierLabel = user.vipLevel === 0 ? vi.account.newMember : user.vipTierName;

  return (
    <aside className={RAIL} aria-label={vi.nav.account}>
      <Card variant="default" className="flex flex-col gap-space-4">
        {/* 1. PROFILE — identity + membership progress (.user_info_box). */}
        <section className={`${BLOCK} gap-space-3`}>
          {/* top-right corner — "Nhận huy hiệu" on its OWN row (never the name
           *  line). The link is a 44px hit box; it rides up into the card
           *  padding so the row stays compact. */}
          <div className="flex justify-end">
            <Link href="/vip" className="inline-flex items-center gap-space-1 min-h-tap-min -mt-space-3 -mr-space-2 px-space-2 rounded-pill text-brand-accent-fg text-t-micro font-weight-semi no-underline whitespace-nowrap [transition:background_var(--dur-fast)_var(--ease-standard)] hover:[background:var(--brand-accent-hairline)] focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:outline-offset-2">
              <Icon name="trophy" size={14} />
              <span>{vi.account.getBadge}</span>
              <Icon name="chevronRight" size={14} />
            </Link>
          </div>

          {/* identity — avatar (with a verified check overlay) + name·tier on one
           *  line + plain-text ID (no chip), per .user_info. */}
          <div className="flex items-center gap-space-3 min-w-[0]">
            <span className="relative flex-[0_0_auto]">
              <span className="w-[44px] h-[44px] grid place-items-center rounded-pill [background:var(--surface-3)] [border:1px_solid_var(--brand-accent-hairline)] text-brand-accent-fg" aria-hidden="true">
                <span className="text-t-h3 font-weight-bold font-brand-font-num">
                  {user.displayName.trim().charAt(0).toUpperCase() || "Y"}
                </span>
              </span>
              {user.verified && (
                <span
                  className="absolute right-[-2px] bottom-[-2px] grid place-items-center w-[18px] h-[18px] rounded-pill [background:var(--green)] text-brand-on-accent [border:2px_solid_var(--surface)]"
                  title={vi.account.statusVerified}
                >
                  <Icon name="check" size={11} />
                </span>
              )}
            </span>

            <div className="flex flex-col gap-space-1 min-w-[0]">
              <div className="flex items-center gap-space-2 min-w-[0]">
                <span className="min-w-[0] text-t-body font-weight-semi text-text-hi overflow-hidden text-ellipsis whitespace-nowrap">{user.displayName}</span>
                <Badge tone="gold" variant="subtle" className="flex-[0_0_auto] whitespace-nowrap">{tierLabel}</Badge>
              </div>

              {/* the ID copy control: a 44px hit box around the 14px line,
               *  pulled into the gap so the visible rhythm is unchanged. */}
              <button type="button" className="relative inline-flex items-center gap-space-1 min-h-tap-min -my-space-2 p-[0] [border:0] [background:none] text-text-mid text-t-sm cursor-pointer w-max max-w-full whitespace-nowrap [transition:color_var(--dur-fast)_var(--ease-standard)] hover:text-brand-accent-fg" onClick={copyId}>
                <span className="text-text-dim">ID</span>
                <span className="font-brand-font-num text-text tracking-[0.02em]">{user.memberId}</span>
                <Icon name="copy" size={13} />
                {copied && <span className="absolute left-[0] bottom-[calc(100%+6px)] py-[2px] px-space-2 [background:var(--shell)] border border-brand-accent-hairline rounded-sm text-brand-accent-fg whitespace-nowrap text-t-micro">Đã sao chép</span>}
              </button>
            </div>
          </div>

          {/* membership progress (envelope-gated) */}
          <ProgressBar progress={progress} />
        </section>

        {/* 2. WALLET — title + balance + Nạp/Rút. */}
        <section className={`${BLOCK} gap-space-2`}>
          <span className="text-t-sm font-weight-semi text-text-hi">{vi.member.wallet}</span>
          {balance.status === "live" ? (
            <MoneyValue value={balance.value} kind="balance" size="num-lg" freshnessMs={balance.freshnessMs} className="text-text-hi" />
          ) : balance.status === "loading" ? (
            <Skeleton width="11ch" height="1.2em" className="inline-block" />
          ) : balance.status === "error" ? (
            /* unframed inside the rail card: plain title + retry, no panel */
            <div className="flex flex-wrap items-center justify-between gap-space-2" role="alert">
              <p className="text-t-body text-text-mid">Không tải được số dư</p>
              <Button variant="ghost" size="sm" className="hp-btn-ghost" onClick={() => router.refresh()}>
                {vi.state.retry}
              </Button>
            </div>
          ) : (
            <p className="text-t-body text-text-mid">Tạm chưa có số dư.</p>
          )}
          {/* shortcuts: deep-link to /vi-tien and select the matching WalletTabs
           * tab via #hash — never a second set of action buttons. */}
          <div className="grid grid-cols-[1fr_1fr] gap-gap-sm mt-space-1">
            <Link href="/vi-tien#deposit" className={WALLET_ACTION}>
              <span className="ui-btn-label">{vi.wallet.deposit}</span>
            </Link>
            <Link href="/vi-tien#withdraw" className={WALLET_ACTION}>
              <span className="ui-btn-label">{vi.wallet.withdraw}</span>
            </Link>
          </div>
        </section>

        {/* 3. ACTIONS — Cửa hàng điểm · Trung tâm nhiệm vụ ---------------- */}
        <div className={BLOCK}>
          <div className="flex flex-col">
            <Link href="/cua-hang" className={ACTION_ROW}>
              <span className="flex flex-[0_0_auto] items-center text-brand-accent-fg">
                <Icon name="gift" size={18} className="text-brand-accent-fg" />
              </span>
              <span className="flex-[1_1_auto] min-w-[0] text-t-sm font-weight-semi text-text-hi leading-lh-tight">{vi.account.pointsStore}</span>
              <span className="flex flex-col items-end gap-[2px] text-right">
                <span className="text-t-micro text-text-mid">{vi.account.myPoints}</span>
                <span className="text-t-body font-weight-bold font-brand-font-num text-text-hi">{formatCount(summary.points)}</span>
              </span>
            </Link>

            <Link href="/hoan-tra" className={ACTION_ROW}>
              <span className="flex flex-[0_0_auto] items-center text-brand-accent-fg">
                <Icon name="cashback" size={18} className="text-brand-accent-fg" />
              </span>
              <span className="flex-[1_1_auto] min-w-[0] text-t-sm font-weight-semi text-text-hi leading-lh-tight">{vi.account.taskCenter}</span>
              <span className="flex flex-col items-end gap-[2px] text-right">
                <span className="text-t-micro text-text-mid">{vi.account.waitingUnlock}</span>
                <span className="text-t-body font-weight-bold font-brand-font-num text-text-hi">0</span>
              </span>
            </Link>
          </div>
        </div>

        {/* 4. ICON GRID — 12 unframed links (.menu_box) ------------- */}
        <nav className={BLOCK} aria-label={vi.nav.account}>
          <ul className="grid grid-cols-[repeat(3,1fr)] gap-gap-sm m-[0] p-[0] list-none">
            {MENU.map((m) => {
              const [mPath, mHash = ""] = m.href.split("#");
              const isSection = mPath === "/tai-khoan" && mHash !== "";
              const onAccount = pathname === "/tai-khoan";

              let active: boolean;
              if (isSection && onAccount) {
                active = mHash === hash;
              } else {
                active = m.href === pathname;
              }

              /* Bảo mật stays gold (text and icon) when the member is verified,
               * independent of the current route. No fill, radius or border at
               * rest. The current route reads gold too, keeps the soft hover
               * fill and gets a gold bar along its bottom edge (as the header's
               * current tab), so it is not marked by colour alone. */
              const lit = m.id === "security" && user.verified;

              const className = `relative w-full h-[86px] flex flex-col items-center justify-center gap-space-2 text-t-micro text-center no-underline cursor-pointer [transition:transform_var(--dur-fast)_var(--ease-standard),color_var(--dur-fast)_var(--ease-standard),background_var(--dur-fast)_var(--ease-standard)] hover:text-tab-text-active hover:rounded-lg hover:[background:var(--surface-hover)] hover:[transform:scale(1.02)] active:rounded-lg active:[background:var(--surface-hover)] focus-visible:rounded-lg focus-visible:[background:var(--surface-hover)] focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:outline-offset-2 motion-reduce:[transform:none] motion-reduce:hover:[transform:none] ${
                active
                  ? "text-tab-text-active rounded-lg [background:var(--surface-hover)] [box-shadow:inset_0_-2px_0_var(--brand-accent)]"
                  : lit
                    ? "text-tab-text-active"
                    : "text-tab-text-rest"
              }`;

              const showUnread =
                m.id === "messages" && user.unreadMessages !== undefined && user.unreadMessages > 0;

              /* In-page section switch while already on /tai-khoan: use a native
               * anchor. next/link does a soft history.pushState for same-page hash
               * targets and never fires `hashchange`, so the content column + tile
               * highlight (both hash-driven islands) would stay stuck. A native
               * <a href="#…"> mutates the hash through the browser, which DOES fire
               * hashchange. Path-changing tiles keep next/link. */
              const inner = (
                <>
                  <span className="relative inline-flex">
                    <Icon name={m.icon} size={24} className="w-[24px] h-[24px]" />
                    {showUnread && <span className="absolute top-[-2px] right-[-4px] w-[8px] h-[8px] rounded-pill [background:var(--loss)] border [border-color:var(--card-bg)]" aria-hidden="true" />}
                  </span>
                  <span className="font-weight-semi leading-lh-tight">{m.label}</span>
                </>
              );

              return (
                <li key={m.id}>
                  {isSection && onAccount ? (
                    <a
                      href={`#${mHash}`}
                      className={className}
                      aria-current={active ? "page" : undefined}
                    >
                      {inner}
                    </a>
                  ) : (
                    <Link
                      href={m.href}
                      className={className}
                      aria-current={active ? "page" : undefined}
                    >
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* 5. LOGOUT ROW — full-width, OUTSIDE the grid ----------------- */}
        <div className={BLOCK}>
          <LogoutButton />
        </div>
      </Card>
    </aside>
  );
}
