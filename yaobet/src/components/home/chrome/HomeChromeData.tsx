/* ============================================================================
 * HomeChromeData — how the home page hands its data to the chrome
 * ----------------------------------------------------------------------------
 * Renders nothing. The page renders it once with the envelopes it fetched;
 * they are written to the chrome store after mount and on every change, and
 * the store goes back to its initial state when this component unmounts. A slot whose
 * prop is left out is not touched.
 *
 * The envelopes are plain data, so a server page can pass them directly. The
 * retry handler is a function: only a client component can pass it.
 * ==========================================================================*/

"use client";

import { useEffect } from "react";
import { chromeStore, type HomeChromeState } from "./chromeStore";

export type HomeChromeDataProps = Partial<HomeChromeState>;

export function HomeChromeData({
  wallet,
  notifications,
  miniGames,
  onRetryMiniGames,
}: HomeChromeDataProps) {
  useEffect(() => {
    const patch: Partial<HomeChromeState> = {};
    if (wallet !== undefined) patch.wallet = wallet;
    if (notifications !== undefined) patch.notifications = notifications;
    if (miniGames !== undefined) patch.miniGames = miniGames;
    if (onRetryMiniGames !== undefined) patch.onRetryMiniGames = onRetryMiniGames;
    chromeStore.set(patch);
  }, [wallet, notifications, miniGames, onRetryMiniGames]);

  useEffect(() => chromeStore.reset, []);

  return null;
}
