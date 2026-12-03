/* ============================================================================
 * Signed-in and signed-out parts of the home page
 * ----------------------------------------------------------------------------
 * The session lives in the browser, so the server page renders both sides'
 * data and these islands pick: a block for members only, the second promo
 * tile (the player's offers when signed in, the first-deposit offer when
 * not), the plain content sections with their retry, and the hand-over of
 * wallet, notification and mini-game data to the page chrome.
 * ==========================================================================*/

"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth/session";
import {
  HOME_COPY,
  type BecauseYouPlayPayload,
  type FirstDepositOffer,
  type GameRailPayload,
  type HeroSlide,
  type MiniGamesPayload,
  type NotificationCount,
  type PersonalOffers,
  type TournamentCard,
  type WalletSummary,
} from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { HomeChromeData } from "../chrome";
import { HeroSection } from "../sections/hero";
import { PromoTiles } from "../sections/promos";
import { BecauseYouPlayRail, GAME_RAIL_KEYS, GameRailSection } from "../sections/rails";

function useRefresh(): () => void {
  const router = useRouter();
  return () => router.refresh();
}

/** Renders its children for a signed-in player only. */
export function MemberOnly({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : null;
}

export function HomeHero({ slides }: { slides: Envelope<HeroSlide[]> }) {
  return <HeroSection slides={slides} onRetry={useRefresh()} />;
}

export interface HomePromoTilesProps {
  tournament: Envelope<TournamentCard>;
  offers: Envelope<PersonalOffers>;
  firstDeposit: Envelope<FirstDepositOffer>;
}

export function HomePromoTiles({ tournament, offers, firstDeposit }: HomePromoTilesProps) {
  const { isAuthenticated } = useAuth();
  const refresh = useRefresh();
  return (
    <PromoTiles
      tournament={tournament}
      second={
        isAuthenticated
          ? { kind: "offers", data: offers }
          : { kind: "firstDeposit", data: firstDeposit }
      }
      onRetryTournament={refresh}
      onRetrySecond={refresh}
    />
  );
}

export type HomeGameRailKind = "continuePlaying" | "newReleases" | "highestRtp";

const RAIL_VARIANT = {
  continuePlaying: "continue",
  newReleases: "default",
  highestRtp: "rtp",
} as const;

export function HomeGameRail({
  kind,
  rail,
}: {
  kind: HomeGameRailKind;
  rail: Envelope<GameRailPayload>;
}) {
  return (
    <GameRailSection
      sectionKey={GAME_RAIL_KEYS[kind]}
      title={HOME_COPY.rail[kind]}
      rail={rail}
      variant={RAIL_VARIANT[kind]}
      onRetry={useRefresh()}
    />
  );
}

export function HomeBecauseRail({ rail }: { rail: Envelope<BecauseYouPlayPayload> }) {
  return <BecauseYouPlayRail rail={rail} onRetry={useRefresh()} />;
}

export interface HomeChromeFeedProps {
  wallet: Envelope<WalletSummary>;
  notifications: Envelope<NotificationCount>;
  miniGames: Envelope<MiniGamesPayload>;
}

/** Fills the header wallet, the bell count and the dock; renders nothing. */
export function HomeChromeFeed({ wallet, notifications, miniGames }: HomeChromeFeedProps) {
  const refresh = useRefresh();
  return (
    <HomeChromeData
      wallet={wallet}
      notifications={notifications.status === "live" ? notifications.value : undefined}
      miniGames={miniGames}
      onRetryMiniGames={refresh}
    />
  );
}
