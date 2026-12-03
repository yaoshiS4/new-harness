/* ============================================================================
 * Yaobet — HOME / LOBBY (route "/").
 * ----------------------------------------------------------------------------
 * A Server Component. It builds one home data source per request, starts
 * every section's fetch and renders the sections in the design's order, each
 * under its own Suspense with the section's own loading state as fallback.
 * The page chrome (header, footer, dock, tab bar) is mounted by the shell; the
 * page hands it the wallet, the notification count and the mini games.
 *
 * Order: hero beside the promo tiles → win ticker → Top 10 → continue playing
 * (members) → mini games → livestream → jackpot beside the leaderboard →
 * sports → genres (guests) → because-you-play (members) → new releases →
 * highest RTP → partners.
 *
 * The session lives in the browser, so the member / guest choice is made by
 * client islands. Sections that follow a live topic get `live`, and subscribe
 * only then: with the feed off the page is the server render and stays so.
 *
 * Development switches, ignored in a production build:
 *   ?live=0|1       follow the live topics (default 1)
 *   ?force=<state>  loading | error | stale | empty, for every section
 *   ?density=compact
 * ==========================================================================*/

import { Suspense, type ReactNode } from "react";
import {
  DevAuthToggle,
  HomeBecauseRail,
  HomeChromeFeed,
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
import { createHomeDataSource, type HomeDataOptions } from "@/lib/home/data";

type SearchParams = Record<string, string | string[] | undefined>;

const FORCED_STATES = ["loading", "error", "stale", "empty"] as const;

function readSwitches(search: SearchParams): HomeDataOptions {
  if (process.env.NODE_ENV === "production") return { live: true };
  const first = (key: string) => {
    const value = search[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const forced = first("force");
  return {
    live: first("live") !== "0",
    force: FORCED_STATES.find((state) => state === forced),
    density: first("density") === "compact" ? "compact" : undefined,
  };
}

/** Waits for a section's data, then renders the section with it. */
async function Await<T>({
  data,
  children,
}: {
  data: Promise<T>;
  children: (value: T) => ReactNode;
}) {
  return children(await data);
}

const LOADING = { status: "loading" } as const;
const LOADING_BOARDS = { bigWins: LOADING, highMultiplier: LOADING, recent: LOADING };

export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const options = readSwitches(await searchParams);
  const source = createHomeDataSource(options);
  /* A forced state has no feed to follow. */
  const live = options.live && !options.force;
  const density = await source.getHomeDensity();

  const miniGames = source.getMiniGames();
  const boards = Promise.all([
    source.getLeaderboard("bigWins"),
    source.getLeaderboard("highMultiplier"),
    source.getLeaderboard("recent"),
  ]).then(([bigWins, highMultiplier, recent]) => ({ bigWins, highMultiplier, recent }));

  return (
    <div className="home-root" data-density={density}>
      <h1 className="home-chrome-sr">{HOME_COPY.page.h1}</h1>
      <DevAuthToggle />

      <Suspense fallback={null}>
        <Await
          data={Promise.all([source.getWalletSummary(), source.getNotificationCount(), miniGames])}
        >
          {([wallet, notifications, games]) => (
            <HomeChromeFeed wallet={wallet} notifications={notifications} miniGames={games} />
          )}
        </Await>
      </Suspense>

      <HomeTopRow>
        <Suspense fallback={<HomeHero slides={LOADING} />}>
          <Await data={source.getHeroSlides()}>{(slides) => <HomeHero slides={slides} />}</Await>
        </Suspense>
        <Suspense
          fallback={<HomePromoTiles tournament={LOADING} offers={LOADING} firstDeposit={LOADING} />}
        >
          <Await
            data={Promise.all([
              source.getTournament(),
              source.getPersonalOffers(),
              source.getFirstDepositOffer(),
            ])}
          >
            {([tournament, offers, firstDeposit]) => (
              <HomePromoTiles tournament={tournament} offers={offers} firstDeposit={firstDeposit} />
            )}
          </Await>
        </Suspense>
      </HomeTopRow>

      <Suspense fallback={<LiveWinTicker ticker={LOADING} live={false} />}>
        <Await data={source.getTicker()}>
          {(ticker) => <LiveWinTicker ticker={ticker} live={live} />}
        </Await>
      </Suspense>

      <Suspense fallback={<LiveTop10Rail top10={LOADING} live={false} />}>
        <Await data={source.getTop10()}>
          {(top10) => <LiveTop10Rail top10={top10} live={live} />}
        </Await>
      </Suspense>

      <MemberOnly>
        <Suspense fallback={<HomeGameRail kind="continuePlaying" rail={LOADING} />}>
          <Await data={source.getContinuePlaying()}>
            {(rail) => <HomeGameRail kind="continuePlaying" rail={rail} />}
          </Await>
        </Suspense>
      </MemberOnly>

      <Suspense fallback={<MiniGamesSection miniGames={LOADING} />}>
        <Await data={miniGames}>{(games) => <MiniGamesSection miniGames={games} />}</Await>
      </Suspense>

      <Suspense fallback={<LiveLivestream livestream={LOADING} live={false} />}>
        <Await data={source.getLivestream()}>
          {(livestream) => <LiveLivestream livestream={livestream} live={live} />}
        </Await>
      </Suspense>

      <Suspense fallback={<LiveJackpot jackpot={LOADING} boards={LOADING_BOARDS} live={false} />}>
        <Await data={Promise.all([source.getJackpotPanel(), boards])}>
          {([jackpot, tabs]) => <LiveJackpot jackpot={jackpot} boards={tabs} live={live} />}
        </Await>
      </Suspense>

      <Suspense fallback={<LiveSports matches={LOADING} providers={LOADING} live={false} />}>
        <Await data={Promise.all([source.getMatches(), source.getSportsProviders()])}>
          {([matches, providers]) => (
            <LiveSports matches={matches} providers={providers} live={live} />
          )}
        </Await>
      </Suspense>

      {/* Hides itself for a signed-in player. */}
      <Suspense fallback={<GenresSection genres={LOADING} />}>
        <Await data={source.getGenres()}>{(genres) => <GenresSection genres={genres} />}</Await>
      </Suspense>

      <MemberOnly>
        <Suspense fallback={<HomeBecauseRail rail={LOADING} />}>
          <Await data={source.getBecauseYouPlay()}>
            {(rail) => <HomeBecauseRail rail={rail} />}
          </Await>
        </Suspense>
      </MemberOnly>

      <Suspense fallback={<HomeGameRail kind="newReleases" rail={LOADING} />}>
        <Await data={source.getNewReleases()}>
          {(rail) => <HomeGameRail kind="newReleases" rail={rail} />}
        </Await>
      </Suspense>

      <Suspense fallback={<HomeGameRail kind="highestRtp" rail={LOADING} />}>
        <Await data={source.getHighestRtp()}>
          {(rail) => <HomeGameRail kind="highestRtp" rail={rail} />}
        </Await>
      </Suspense>

      <Suspense fallback={<PartnersSection partners={LOADING} />}>
        <Await data={source.getPartners()}>
          {(partners) => <PartnersSection partners={partners} />}
        </Await>
      </Suspense>
    </div>
  );
}
