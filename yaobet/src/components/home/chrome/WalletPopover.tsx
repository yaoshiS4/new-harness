/* ============================================================================
 * WalletPopover — the header balance, a link to the wallet page
 * ----------------------------------------------------------------------------
 * The balance is shown as the envelope gives it and never invented: a bar
 * while loading, a dash when it could not be read, the last value in a muted
 * tone with the paused tag once it is past its freshness window. A click
 * opens the page given by `href`; its accessible name carries the state.
 * ==========================================================================*/

"use client";

import Link from "next/link";
import { useEffect } from "react";
import { HOME_ARIA } from "@/lib/home/aria";
import { reportServerNow } from "@/lib/home/clock";
import { HOME_COPY } from "@/lib/home/copy";
import { formatVnd } from "@/lib/home/format";
import type { Envelope } from "@/lib/types";
import { Icon } from "@/ui/Icon/Icon";
import { useEnvelopeStale } from "./useEnvelopeStale";

/** What the header reads from the wallet. */
export interface HomeWalletView {
  /** main balance, VND */
  balance: number;
  /** server clock sent with the payload, ISO; corrects the freshness check */
  serverNow?: string;
}

export interface WalletPopoverProps {
  wallet: Envelope<HomeWalletView>;
  /** the wallet page the balance opens */
  href: string;
}

type WalletState = "live" | "loading" | "error" | "stale" | "empty";

/** The loading bar with the box of the amount it stands for; never announced. */
const AMOUNT_BAR = "ui-skeleton ui-skeleton-text home-chrome-bar home-chrome-bar-amount";

export function WalletPopover({ wallet, href }: WalletPopoverProps) {
  const stale = useEnvelopeStale(wallet);
  const serverNow = wallet.status === "live" ? wallet.value.serverNow : undefined;
  useEffect(() => {
    if (serverNow) reportServerNow(serverNow);
  }, [serverNow]);

  const state: WalletState =
    wallet.status === "live"
      ? stale
        ? "stale"
        : "live"
      : wallet.status === "absent"
        ? "empty"
        : wallet.status;
  const view = wallet.status === "live" ? wallet.value : null;
  const amount = view ? formatVnd(view.balance) : HOME_COPY.wallet.unavailable;

  const buttonName =
    state === "loading"
      ? HOME_ARIA.header.walletLoading
      : state === "stale"
        ? HOME_ARIA.header.walletStale(amount)
        : view
          ? HOME_ARIA.header.wallet(amount)
          : state === "error"
            ? HOME_ARIA.header.walletError
            : HOME_ARIA.header.walletUnavailable;

  return (
    <div className="home-chrome-wallet" data-state={state === "live" ? undefined : state}>
      <Link
        href={href}
        className="home-chrome-wallet-btn"
        aria-label={buttonName}
        aria-busy={state === "loading" || undefined}
      >
        <Icon name="wallet" size={18} className="home-chrome-wallet-icon" />
        {state === "loading" ? (
          <span className={AMOUNT_BAR} aria-hidden="true" />
        ) : (
          <span className="home-chrome-wallet-amount">{amount}</span>
        )}
        {state === "stale" && <span className="home-chrome-tag">{HOME_COPY.state.stale}</span>}
      </Link>
    </div>
  );
}
