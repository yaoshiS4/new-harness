/* ============================================================================
 * MemberMenu — avatar dropdown → ~8-item member menu (trimmed from
 * the reference's 12; crypto/yield/sell-coin dropped). Items: Ví · Hoàn trả · Lịch sử ·
 * Tin nhắn · Giới thiệu · Bảo mật · Đại lý/CLB · Hỗ trợ + Đăng xuất.
 * Tin nhắn carries an unread badge from real data. Opens on click/focus (never
 * hover-only); Esc + outside-click close. It opens from the avatar in the
 * home header.
 * ==========================================================================*/

"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";
import { vi } from "@/lib/i18n";
import { Icon, type IconName } from "@/ui/Icon/Icon";

interface MenuItem {
  href: string;
  label: string;
  icon: IconName;
  badge?: number;
}

export function MemberMenu({
  user,
  triggerLabel = user.displayName,
}: {
  user: User;
  /** accessible name of the avatar button; the member's name unless a page names it */
  triggerLabel?: string;
}) {
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();
  const unread = user.unreadMessages;
  const hasUnread = unread !== undefined && unread > 0;

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items: MenuItem[] = [
    { href: "/vi-tien", label: vi.wallet.title, icon: "wallet" },
    { href: "/hoan-tra", label: vi.member.cashback, icon: "cashback" },
    { href: "/lich-su", label: vi.member.history, icon: "history" },
    { href: "/tin-nhan", label: vi.member.messages, icon: "message", badge: hasUnread ? unread : undefined },
    { href: "/gioi-thieu", label: vi.member.referral, icon: "referral" },
    { href: "/bao-mat", label: vi.member.security, icon: "shield" },
    { href: "/cau-lac-bo", label: vi.member.agentClub, icon: "trophy" },
  ];

  return (
    <div ref={wrapRef} className="shell-member-menu">
      <button
        type="button"
        className="shell-member-menu-avatar-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        aria-label={triggerLabel}
      >
        <span className="shell-member-menu-avatar" aria-hidden="true">
          <Icon name="user" size={20} />
        </span>
        {hasUnread && (
          <span className="shell-member-menu-dot" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div id={menuId} role="menu" className="shell-member-menu-menu">
          {/* user-info header */}
          <div className="shell-member-menu-head">
            <span className="shell-member-menu-avatar-lg" aria-hidden="true">
              <Icon name="user" size={24} />
            </span>
            <div className="shell-member-menu-head-text">
              <span className="shell-member-menu-name">{user.displayName}</span>
              <span className="shell-member-menu-meta">
                {user.vipTierName} · {user.memberId}
              </span>
            </div>
          </div>

          <ul className="shell-member-menu-list">
            {items.map((it) => (
              <li key={it.href}>
                <Link
                  href={it.href}
                  role="menuitem"
                  className="shell-member-menu-item"
                  onClick={() => setOpen(false)}
                >
                  <Icon name={it.icon} size={18} className="shell-member-menu-item-icon" />
                  <span>{it.label}</span>
                  {it.badge ? (
                    <span className="shell-member-menu-badge">{it.badge}</span>
                  ) : null}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/ho-tro"
                role="menuitem"
                className="shell-member-menu-item"
                onClick={() => setOpen(false)}
              >
                <Icon name="support" size={18} className="shell-member-menu-item-icon" />
                <span>{vi.member.support}</span>
              </Link>
            </li>
          </ul>

          <button
            type="button"
            className="shell-member-menu-logout"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            <Icon name="close" size={18} className="shell-member-menu-item-icon" />
            <span>{vi.auth.logout}</span>
          </button>
        </div>
      )}
    </div>
  );
}
