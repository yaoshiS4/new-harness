/* ============================================================================
 * ShellChrome — the client chrome island. One chrome on every route: the
 * home chrome (header, footer, dock, tab bar), plus the AuthModal and the
 * FTD auth→deposit handoff.
 *
 * The server-fetched chrome data (wallet, notification count, mini games)
 * arrives from the AppShell server component as `base`. On "/" the base is
 * not passed: the home page fills the chrome itself, including its forced
 * states, so no shell value shows before the page's own data.
 *
 * FTD handoff: AuthModal calls onResumeDeposit after a successful register
 * carrying a deposit intent → here we route to /vi-tien (the wallet's deposit
 * tab is the first-deposit surface).
 * ==========================================================================*/

"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { HomeChrome, type ChromeBase } from "../home/chrome/HomeChrome";
import { AuthModal } from "../auth/AuthModal";

export interface ShellChromeProps {
  /** the chrome's data for every route but "/" */
  base: ChromeBase;
  /** the page content column. */
  children: ReactNode;
}

export function ShellChrome({ base, children }: ShellChromeProps) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <>
      <HomeChrome base={pathname === "/" ? undefined : base} onRetry={router.refresh}>
        {children}
      </HomeChrome>
      {/* the single auth surface + FTD handoff. Lazy: not in DOM until
       *  openAuthModal is called. /nap-tien does not exist; /vi-tien is the
       *  deposit surface. */}
      <AuthModal onResumeDeposit={() => router.push("/vi-tien")} />
    </>
  );
}
