/* ============================================================================
 * JackpotPanelSection — the running pots, ranked
 * ----------------------------------------------------------------------------
 * The total and every pot amount are live numbers: they show the payload's
 * value as it is, rise by a short tween when the payload changes and swap at
 * once when a pot falls after a hit. While the payload loads the panel shows
 * skeleton shapes, never a number; on error it shows the error block; once
 * the payload is past its freshness window the amounts freeze, read muted and
 * carry the paused label.
 *
 * The three largest pots are wide cards: the art, the rank numeral and the
 * heart over it, and the amount in a strip below the art, never on it. The
 * rest are small cards with the name and the amount under the art. One link
 * covers each card; its name is the rank, the game and the amount on screen.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEnvelopeStale } from "@/components/home/chrome/useEnvelopeStale";
import { LiveNumber, RelativeTime } from "@/components/home/live";
import {
  FavouriteButton,
  Section,
  SectionError,
  SkeletonBar,
  StaleNote,
} from "@/components/home/primitives";
import {
  HOME_ARIA,
  HOME_COPY,
  formatVnd,
  type HomeJackpot,
  type JackpotPanel,
  type SectionState,
} from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { aroundValue } from "../livestream/aroundValue";
import { HeldState, InkBar } from "../shared";

export interface JackpotPanelSectionProps {
  jackpot: Envelope<JackpotPanel>;
  /** re-runs the fetch behind `jackpot`; defaults to refreshing the page data */
  onRetry?: () => void;
}

const TOP_COUNT = 3;
const MAX_POTS = 8;
const TOP_SIZES = "(max-width: 767px) 240px, 300px";
const REST_SIZES = "160px";

interface Fresh {
  frozen: boolean;
  sourcedAt: string;
  freshnessMs: number;
  serverNow: string;
}

interface PotProps {
  pot: HomeJackpot;
  rank: number;
  fresh: Fresh;
}

function PotArt({ pot, sizes, named }: { pot: HomeJackpot; sizes: string; named: boolean }) {
  if (pot.wideArtUrl) {
    return <Image src={pot.wideArtUrl} alt="" fill sizes={sizes} className="hn-art-img hn-pot-img" />;
  }
  // The art carries the game title; without art the name stands in for it.
  return (
    <span className="hn-art-empty hn-pot-empty" aria-hidden="true">
      {named ? pot.name : null}
    </span>
  );
}

/** The card link: rank and game for assistive technology, the amount for everyone. */
function PotLink({ pot, rank, fresh }: PotProps) {
  return (
    <Link href={pot.href} className="hn-pot-link">
      <span className="sr-only">{HOME_ARIA.jackpot.card(rank, pot.name, "")}</span>
      <LiveNumber value={pot.amount} format="vnd" direction="up" {...fresh} />
    </Link>
  );
}

function TopPot({ pot, rank, fresh }: PotProps) {
  return (
    <li className="hn-pot" data-card="">
      <div className="hn-pot-art">
        <PotArt pot={pot} sizes={TOP_SIZES} named />
        <span className="hn-pot-rank" aria-hidden="true">
          {rank}
        </span>
      </div>
      <p className="hn-pot-strip">
        <PotLink pot={pot} rank={rank} fresh={fresh} />
      </p>
      <FavouriteButton id={pot.gameId} name={pot.name} size={40} className="hn-pot-heart" />
    </li>
  );
}

function SmallPot({ pot, rank, fresh }: PotProps) {
  return (
    <li className="hn-pot-sm" data-card="">
      <div className="hn-pot-art">
        <PotArt pot={pot} sizes={REST_SIZES} named={false} />
        <span className="hn-pot-chip" aria-hidden="true">
          {rank}
        </span>
      </div>
      <p className="hn-pot-name" aria-hidden="true" title={pot.name}>
        {pot.name}
      </p>
      <p className="hn-pot-sum">
        <PotLink pot={pot} rank={rank} fresh={fresh} />
      </p>
    </li>
  );
}

function JackpotSkeleton() {
  return (
    <div className="hn-jackpot-body">
      <div className="hn-jackpot-head">
        <div className="hn-jackpot-sum">
          <p className="hn-eyebrow">
            <InkBar width="40%" />
          </p>
          <p className="hn-jackpot-total">
            <InkBar width="70%" />
          </p>
        </div>
        <div className="hn-lasthit">
          <p className="hn-lasthit-label">
            <InkBar width="70%" />
          </p>
          <p className="hn-lasthit-amount">
            <InkBar width="90%" />
          </p>
          <p className="hn-lasthit-meta">
            <InkBar width="60%" />
          </p>
        </div>
      </div>
      <div className="hn-pot-top">
        {[0, 1, 2].map((i) => (
          <div key={i} className="hn-pot">
            <SkeletonBar shape="block" className="hn-pot-art" />
            <span className="hn-pot-strip" />
          </div>
        ))}
      </div>
      <div className="hn-pot-rest">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="hn-pot-sm">
            <SkeletonBar shape="block" className="hn-pot-art" />
            <p className="hn-pot-name">
              <InkBar width="80%" />
            </p>
            <p className="hn-pot-sum">
              <InkBar width="60%" />
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JackpotPanelSection({ jackpot, onRetry }: JackpotPanelSectionProps) {
  const router = useRouter();
  const stale = useEnvelopeStale(jackpot);

  const live = jackpot.status === "live" ? jackpot : null;
  let state: SectionState;
  if (jackpot.status === "loading" || jackpot.status === "error") state = jackpot.status;
  else if (!live || live.value.pots.length === 0) state = "empty";
  else state = stale ? "stale" : "live";
  const failed = state === "error";

  const fresh: Fresh | null = live && {
    frozen: stale,
    sourcedAt: live.sourcedAt,
    freshnessMs: live.freshnessMs,
    serverNow: live.value.serverNow,
  };
  const pots = live ? live.value.pots.slice(0, MAX_POTS) : [];
  const top = pots.slice(0, TOP_COUNT);
  const rest = pots.slice(TOP_COUNT);
  const lastHit = live?.value.lastHit;
  const [hitBefore, hitAfter] = lastHit
    ? aroundValue((time) => HOME_COPY.board.rowSub(lastHit.gameName, time))
    : ["", ""];

  return (
    <div className="hn-panel hn-jackpot-panel" data-panel="jackpot">
      <Section
        sectionKey="jackpot"
        title={HOME_COPY.jackpot.title}
        state={failed ? "live" : state}
        skeleton={<JackpotSkeleton />}
        emptyMessage={HOME_COPY.state.emptyJackpot}
        className="hn-jackpot"
      >
        {/* The panel draws its own error block, in the box of the loaded pots. */}
        {failed && (
          <HeldState shape={<JackpotSkeleton />}>
            <SectionError
              section={HOME_COPY.inSentence.jackpot}
              onRetry={onRetry ?? (() => router.refresh())}
            />
          </HeldState>
        )}
        {live && fresh && (
          <div className="hn-jackpot-body">
            <div className="hn-jackpot-head">
              <div className="hn-jackpot-sum">
                <p className="hn-eyebrow">
                  {HOME_COPY.jackpot.eyebrow(live.value.activeCount)}
                  {stale && (
                    <span className="hn-eyebrow-note" aria-hidden="true">
                      <StaleNote />
                    </span>
                  )}
                </p>
                <p className="hn-jackpot-total">
                  <LiveNumber value={live.value.total} format="vnd" direction="up" {...fresh} />
                </p>
              </div>
              {lastHit && (
                <div className="hn-lasthit">
                  <p className="hn-lasthit-label">{HOME_COPY.jackpot.lastHitLabel}</p>
                  <p className="hn-lasthit-amount">{formatVnd(lastHit.amount)}</p>
                  <p className="hn-lasthit-meta">
                    {hitBefore}
                    <RelativeTime at={lastHit.at} serverNow={fresh.serverNow} frozen={stale} />
                    {hitAfter}
                  </p>
                </div>
              )}
            </div>

            <ol className="hn-pot-top" data-rail="">
              {top.map((pot, i) => (
                <TopPot key={pot.gameId} pot={pot} rank={i + 1} fresh={fresh} />
              ))}
            </ol>

            {rest.length > 0 && (
              <ol className="hn-pot-rest" data-rail="" start={TOP_COUNT + 1}>
                {rest.map((pot, i) => (
                  <SmallPot key={pot.gameId} pot={pot} rank={TOP_COUNT + 1 + i} fresh={fresh} />
                ))}
              </ol>
            )}
          </div>
        )}
      </Section>
    </div>
  );
}
