/* ============================================================================
 * FavouriteButton — the heart on a game or provider tile
 * ----------------------------------------------------------------------------
 * Reads and writes the shared favourites store, so one id shows the same
 * heart state wherever it appears. A visitor who is not signed in gets the
 * sign-in prompt instead, and nothing is stored.
 * ==========================================================================*/

"use client";

import { useSyncExternalStore } from "react";
import { useRequireAuth } from "@/lib/auth/guard";
import { HOME_ARIA } from "@/lib/home";
import { favoritesStore } from "@/lib/home/favorites";
import { HomeIcon } from "./HomeIcon";
import { IconButton } from "./buttons";

export interface FavouriteButtonProps {
  /** id in the favourites store */
  id: string;
  /** game or provider name, for the accessible name */
  name: string;
  /** visual diameter in px; the hit area stays at least 44 */
  size?: 44 | 40 | 32;
  className?: string;
}

export function FavouriteButton({ id, name, size = 32, className }: FavouriteButtonProps) {
  const { allowed, promptAuth } = useRequireAuth();
  const favourites = useSyncExternalStore(
    favoritesStore.subscribe,
    favoritesStore.getSnapshot,
    favoritesStore.getServerSnapshot,
  );
  const on = favourites.has(id);

  return (
    <IconButton
      label={HOME_ARIA.card.favourite(name)}
      size={size}
      aria-pressed={on}
      onClick={() => (allowed ? favoritesStore.toggle(id) : promptAuth())}
      className={["hp-heart", className].filter(Boolean).join(" ")}
    >
      <HomeIcon name={on ? "heartFilled" : "heart"} size={size === 32 ? 18 : 20} />
    </IconButton>
  );
}
