/* ============================================================================
 * PromoTiles — the two promo tiles beside the hero
 * ----------------------------------------------------------------------------
 * Tile 1 is the tournament with its countdown. Tile 2 is the player's own
 * offers when logged in and the first-deposit offer when logged out; the page
 * says which by the `kind` of `second`.
 *
 * Each tile is one link and has its own envelope, so each one loads, fails
 * and goes stale by itself: a block of the tile's size while loading, the
 * error block with its retry in the tile's place, and the last values, muted
 * and marked paused, when stale. A tile with no data is not rendered and the
 * other one takes the room. With neither, the section renders nothing.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useSyncExternalStore, type ReactNode } from "react";
import { countdownLabel } from "@/components/home/live/CountdownText";
import { useLiveNowMs } from "@/components/home/live";
import {
  SectionError,
  SectionSkeleton,
  SkeletonBar,
  StaleNote,
} from "@/components/home/primitives";
import {
  HOME_ARIA,
  HOME_COPY,
  countdownParts,
  type ArtUrl,
  type FirstDepositOffer,
  type PersonalOffers,
  type TournamentCard,
} from "@/lib/home";
import { clock, isReadableTime, secondsUntil } from "@/lib/home/clock";
import type { Envelope } from "@/lib/types";
import { envelopeState, useEnvelopeState } from "../rails/useEnvelopeState";
import { PartsSection } from "../shared";

export const PROMOS_SECTION_KEY = "promos";

export type PromoSecondTile =
  | { kind: "offers"; data: Envelope<PersonalOffers> }
  | { kind: "firstDeposit"; data: Envelope<FirstDepositOffer> };

export interface PromoTilesProps {
  tournament: Envelope<TournamentCard>;
  /** logged in: the player's offers; logged out: the first-deposit offer */
  second: PromoSecondTile;
  /** re-runs the tournament fetch */
  onRetryTournament?: () => void;
  /** re-runs the fetch of the second tile */
  onRetrySecond?: () => void;
  className?: string;
}

/* ---- shared tile parts ------------------------------------------------------ */

function TileArt({ url }: { url: ArtUrl }) {
  return (
    <span className="hs-promo-art" aria-hidden="true">
      {url ? (
        <Image src={url} alt="" fill sizes="(max-width: 767px) 82px, 170px" className="hs-promo-art-img" />
      ) : (
        <span className="hs-art-slot" />
      )}
    </span>
  );
}

function TileLoading() {
  return (
    <SectionSkeleton className="hs-promo-slot">
      <SkeletonBar shape="block" className="hs-promo-skel" />
    </SectionSkeleton>
  );
}

interface TileLinkProps {
  href: string;
  /** the tile's name; or `labelId`, the id of a node among the children that holds it */
  label?: string;
  labelId?: string;
  tint: string;
  stale: boolean;
  art: ArtUrl;
  children: ReactNode;
}

function TileLink({ href, label, labelId, tint, stale, art, children }: TileLinkProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-labelledby={labelId}
      className="hs-promo"
      data-tint={tint}
      data-stale={stale ? "true" : undefined}
    >
      <TileArt url={art} />
      <span className="hs-promo-body">{children}</span>
    </Link>
  );
}

/* ---- tournament --------------------------------------------------------------- */

/**
 * Whole minutes left to `endsAt`, rounded up; `null` when a time cannot be
 * read. The clock is read every second but the value changes once a minute,
 * so the text of the tile's name changes on the minute only.
 */
function useMinutesLeft(endsAt: string, serverNow: string): number | null {
  const readable = isReadableTime(endsAt) && isReadableTime(serverNow);
  const atSend = readable ? Math.ceil(secondsUntil(endsAt, Date.parse(serverNow)) / 60) : null;

  const read = useCallback(() => {
    if (!readable) return null;
    const nowMs = clock.getServerNowMs();
    return nowMs === null ? atSend : Math.ceil(secondsUntil(endsAt, nowMs) / 60);
  }, [readable, atSend, endsAt]);
  const readAtSend = useCallback(() => atSend, [atSend]);

  return useSyncExternalStore(clock.subscribe, read, readAtSend);
}

/** The countdown as two text nodes, so narrow tiles can stack days over the clock.
 * It counts to the start: at zero it says the tournament has started. */
function TournamentCountdown({
  endsAt,
  serverNow,
  frozen,
}: {
  endsAt: string;
  serverNow: string;
  frozen: boolean;
}) {
  const nowMs = useLiveNowMs(serverNow, frozen);
  const text = countdownLabel(endsAt, serverNow, nowMs, "clock", HOME_COPY.promo.tournament.started);

  if (text.kind !== "running" && text.kind !== "pending") {
    return (
      <span className="hs-promo-count">
        <span
          className="hs-promo-count-clock"
          data-live="countdown"
          data-ended={text.kind === "ended" ? "true" : undefined}
        >
          {text.label}
        </span>
      </span>
    );
  }

  // "14 ngày 05:59:12": the clock is the last word, the days are what precedes it.
  const cut = text.label.lastIndexOf(" ");
  const days = cut > 0 ? text.label.slice(0, cut) : "";
  const time = text.label.slice(cut + 1);
  // Each text node is a leaf of its own and carries the state of the count;
  // the box around them never changes.
  const state = {
    "data-live": "countdown",
    "data-frozen": frozen ? "true" : undefined,
    "aria-hidden": text.kind === "pending" ? ("true" as const) : undefined,
  };
  return (
    <span className="hs-promo-count">
      {days !== "" && (
        <span className="hs-promo-count-days" {...state}>
          {days}
        </span>
      )}
      <span className="hs-promo-count-clock" {...state}>
        {time}
      </span>
    </span>
  );
}

function TournamentTile({ card, stale }: { card: TournamentCard; stale: boolean }) {
  const minutesLeft = useMinutesLeft(card.endsAt, card.serverNow);
  const labelId = useId();

  let label: string = card.title;
  if (minutesLeft !== null && minutesLeft > 0) {
    const { days, hours, minutes } = countdownParts(minutesLeft * 60);
    label = HOME_ARIA.promo.tournament(
      card.title,
      days,
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
    );
  } else if (minutesLeft !== null) {
    label = HOME_ARIA.promo.tournamentStarted(card.title);
  }

  return (
    <TileLink href={card.href} labelId={labelId} tint={card.tint} stale={stale} art={card.artUrl}>
      {/* The tile's name. The time left is its own node, so the minute changes
          that text and no attribute of the link. */}
      <span id={labelId} hidden>
        {card.title}
        <span data-live="countdown">{label.slice(card.title.length)}</span>
      </span>
      <span className="hs-promo-title">{card.title}</span>
      <span className="hs-promo-line">{card.prize}</span>
      <span className="hs-promo-foot">
        <span className="hs-promo-label">
          <span className="hs-promo-label-text">{HOME_COPY.promo.tournament.startsLabel}</span>
          {stale && <StaleNote />}
        </span>
        <TournamentCountdown endsAt={card.endsAt} serverNow={card.serverNow} frozen={stale} />
      </span>
    </TileLink>
  );
}

function TournamentSlot({
  tournament,
  onRetry,
}: {
  tournament: Envelope<TournamentCard>;
  onRetry?: () => void;
}) {
  const live = tournament.status === "live" ? tournament.value : null;
  const state = useEnvelopeState(tournament, live?.serverNow);

  if (state === "loading") return <TileLoading />;
  if (state === "error") {
    return (
      <SectionError section={HOME_COPY.inSentence.promos} onRetry={onRetry} className="hs-promo-slot" />
    );
  }
  if (!live) return null;
  return <TournamentTile card={live} stale={state === "stale"} />;
}

/* ---- second tile -------------------------------------------------------------- */

function OffersSlot({ offers, onRetry }: { offers: Envelope<PersonalOffers>; onRetry?: () => void }) {
  const live = offers.status === "live" ? offers.value : null;
  const state = useEnvelopeState(offers, live?.serverNow);

  if (state === "loading") return <TileLoading />;
  if (state === "error") {
    return (
      <SectionError section={HOME_COPY.inSentence.offers} onRetry={onRetry} className="hs-promo-slot" />
    );
  }
  if (!live) return null;

  const stale = state === "stale";
  const waiting = live.pendingCount > 0;
  return (
    <TileLink
      href={live.href}
      label={HOME_ARIA.promo.offers(live.pendingCount)}
      tint="tint-offers"
      stale={stale}
      art={live.artUrl}
    >
      <span className="hs-promo-title">{HOME_COPY.promo.offers.title}</span>
      <span className="hs-promo-line">{live.summary}</span>
      <span className="hs-promo-foot">
        <span className="hs-promo-pending">
          {waiting && !stale && <span className="hs-promo-dot" aria-hidden="true" />}
          {waiting ? HOME_COPY.promo.offers.pending(live.pendingCount) : HOME_COPY.state.emptyOffers}
          {stale && <StaleNote />}
        </span>
      </span>
    </TileLink>
  );
}

function FirstDepositSlot({
  offer,
  onRetry,
}: {
  offer: Envelope<FirstDepositOffer>;
  onRetry?: () => void;
}) {
  const state = envelopeState(offer);

  if (state === "loading") return <TileLoading />;
  if (state === "error") {
    return (
      <SectionError
        section={HOME_COPY.inSentence.firstDeposit}
        onRetry={onRetry}
        className="hs-promo-slot"
      />
    );
  }
  if (offer.status !== "live") return null;

  return (
    <TileLink
      href={offer.value.href}
      label={HOME_ARIA.promo.firstDeposit}
      tint="tint-first-deposit"
      stale={false}
      art={offer.value.artUrl}
    >
      <span className="hs-promo-title">{HOME_COPY.promo.firstDeposit.title}</span>
      <span className="hs-promo-line">{offer.value.value}</span>
      <span className="hs-promo-foot">
        <span className="hs-promo-cta">{HOME_COPY.promo.firstDeposit.cta}</span>
      </span>
    </TileLink>
  );
}

/* ---- section ------------------------------------------------------------------ */

export function PromoTiles({
  tournament,
  second,
  onRetryTournament,
  onRetrySecond,
  className,
}: PromoTilesProps) {
  if (tournament.status === "absent" && second.data.status === "absent") return null;

  return (
    <PartsSection
      sectionKey={PROMOS_SECTION_KEY}
      title={HOME_COPY.nav.links.promotions}
      busy={tournament.status === "loading" || second.data.status === "loading"}
      className={["hs-promos", className].filter(Boolean).join(" ")}
    >
      <div className="hs-promos-list">
        <TournamentSlot tournament={tournament} onRetry={onRetryTournament} />
        {second.kind === "offers" ? (
          <OffersSlot offers={second.data} onRetry={onRetrySecond} />
        ) : (
          <FirstDepositSlot offer={second.data} onRetry={onRetrySecond} />
        )}
      </div>
    </PartsSection>
  );
}
