/* ============================================================================
 * Yaobet — HOME / LOBBY loading UI (route "/").
 * ----------------------------------------------------------------------------
 * Shown while the home page waits for its request: the same sections in the
 * same order as `page.tsx`, each in its own loading state, so every block
 * already holds the box its content will fill. The member / guest choice is
 * made by the same client islands as on the page. Density is the default one;
 * the development `?density=compact` switch is only known to the page.
 * ==========================================================================*/

import {
  DevAuthToggle,
  HomeBecauseRail,
  HomeGameRail,
  HomeHero,
  HomePromoTiles,
  LiveJackpot,
  LiveLivestream,
  LiveSports,
  LiveTop10Rail,
  LiveWinTicker,
  MemberOnly,
} from "@/components/home";
import { GenresSection } from "@/components/home/sections/genres";
import { HomeTopRow } from "@/components/home/sections/hero";
import { MiniGamesSection } from "@/components/home/sections/minigames";
import { PartnersSection } from "@/components/home/sections/partners";
import { HOME_COPY } from "@/lib/home";

const LOADING = { status: "loading" } as const;
const LOADING_BOARDS = { bigWins: LOADING, highMultiplier: LOADING, recent: LOADING };

export default function HomeLoading() {
  return (
    <div className="home-root" data-density="default">
      <h1 className="home-chrome-sr">{HOME_COPY.page.h1}</h1>
      <DevAuthToggle />

      <HomeTopRow>
        <HomeHero slides={LOADING} />
        <HomePromoTiles tournament={LOADING} offers={LOADING} firstDeposit={LOADING} />
      </HomeTopRow>

      <LiveWinTicker ticker={LOADING} live={false} />
      <LiveTop10Rail top10={LOADING} live={false} />

      <MemberOnly>
        <HomeGameRail kind="continuePlaying" rail={LOADING} />
      </MemberOnly>

      <MiniGamesSection miniGames={LOADING} />
      <LiveLivestream livestream={LOADING} live={false} />
      <LiveJackpot jackpot={LOADING} boards={LOADING_BOARDS} live={false} />
      <LiveSports matches={LOADING} providers={LOADING} live={false} />

      {/* Hides itself for a signed-in player. */}
      <GenresSection genres={LOADING} />

      <MemberOnly>
        <HomeBecauseRail rail={LOADING} />
      </MemberOnly>

      <HomeGameRail kind="newReleases" rail={LOADING} />
      <HomeGameRail kind="highestRtp" rail={LOADING} />
      <PartnersSection partners={LOADING} />
    </div>
  );
}
