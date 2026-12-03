/* ============================================================================
 * AppShell — the build-once chrome wrapper. A Server Component: it fetches
 * the chrome's truthful data server-side (the wallet, the notification count,
 * the mini games) and passes it as `base` to the ShellChrome client island —
 * the SC-by-default seam that keeps the client from fabricating a number it
 * was never handed.
 *
 * The wallet comes from the app's one money source, the same balance every
 * route shows. Chrome renders ONCE; the content column (children) swaps
 * without re-rendering the shell (App-Router nested layouts).
 *
 * Usage (root layout):
 *   <AppShell>{children}</AppShell>
 * ==========================================================================*/

import type { ReactNode } from "react";
import { createHomeDataSource } from "@/lib/home/data";
import { ShellChrome } from "./ShellChrome";

export interface AppShellProps {
  children: ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  // server fetches — typed truthful envelopes. The real-API swap replaces
  // the data-source binding, not this call site.
  const source = createHomeDataSource({ live: false });
  const [wallet, count, miniGames] = await Promise.all([
    source.getWalletSummary(),
    source.getNotificationCount(),
    source.getMiniGames(),
  ]);
  const notifications = count.status === "live" ? count.value : undefined;

  return <ShellChrome base={{ wallet, notifications, miniGames }}>{children}</ShellChrome>;
}
