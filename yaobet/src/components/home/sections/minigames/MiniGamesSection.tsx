/* ============================================================================
 * MiniGamesSection — the three exclusive mini games
 * ----------------------------------------------------------------------------
 * A card holds an image, the name, one duration line and one call to action,
 * and nothing else. The name is the card's link, stretched over the card; the
 * call to action goes to the same place and is left out of the tab order.
 *
 * The duration line counts to the server deadline on the shared clock. At the
 * deadline it shows the ended label and the call to action of that card is
 * hidden by the stylesheet, which reads the mark the countdown leaves. A stale
 * payload freezes the countdowns; the calls to action stay.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEnvelopeStale } from "@/components/home/chrome/useEnvelopeStale";
import { CountdownText } from "@/components/home/live";
import { Section, SectionError, SkeletonBar } from "@/components/home/primitives";
import { useAuth } from "@/lib/auth/session";
import {
  HOME_ARIA,
  HOME_COPY,
  type MiniGame,
  type MiniGameId,
  type MiniGamesPayload,
  type SectionState,
} from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { HeldState, InkBar } from "../shared";

export interface MiniGamesSectionProps {
  miniGames: Envelope<MiniGamesPayload>;
  /** re-runs the fetch behind `miniGames`; defaults to refreshing the page data */
  onRetry?: () => void;
}

const ART_SIZES = "(max-width: 767px) 260px, 420px";

function knownId(id: string): MiniGameId | null {
  return id === "gacha" || id === "scratch" || id === "wheel" ? id : null;
}

function ctaLabel(id: MiniGameId | null, signedIn: boolean): string {
  switch (id) {
    case "gacha":
      return signedIn ? HOME_COPY.mini.cta.gachaIn : HOME_COPY.mini.cta.gachaOut;
    case "scratch":
      return HOME_COPY.mini.cta.scratch;
    case "wheel":
      return HOME_COPY.mini.cta.wheel;
    default:
      return HOME_COPY.card.cta.default;
  }
}

interface MiniCardProps {
  game: MiniGame;
  serverNow: string;
  signedIn: boolean;
  frozen: boolean;
}

function MiniCard({ game, serverNow, signedIn, frozen }: MiniCardProps) {
  const id = knownId(game.id);
  const cta = ctaLabel(id, signedIn);

  return (
    <li className="hn-mini" data-card="" data-tone={game.tint}>
      <div className="hn-mini-art">
        {game.imageUrl ? (
          <Image src={game.imageUrl} alt="" fill sizes={ART_SIZES} className="hn-art-img" />
        ) : (
          <span className="hn-art-empty" aria-hidden="true" />
        )}
      </div>
      <div className="hn-mini-row">
        <div className="hn-mini-text">
          <h3 className="hn-mini-name">
            <Link href={game.href} className="hn-mini-link">
              {game.name}
            </Link>
          </h3>
          <p className="hn-mini-time">
            {id && <span className="hn-mini-time-label">{HOME_COPY.mini.durationLabel[id]} </span>}
            <CountdownText
              endsAt={game.endsAt}
              serverNow={serverNow}
              endedLabel={HOME_COPY.state.ended}
              frozen={frozen}
              className="hn-mini-count"
            />
          </p>
        </div>
        <Link
          href={game.href}
          className="ui-btn ui-btn-gold ui-btn-sm hn-cta hn-mini-cta"
          tabIndex={-1}
          aria-label={HOME_ARIA.mini.cta(cta, game.name)}
        >
          {cta}
        </Link>
      </div>
    </li>
  );
}

function MiniGamesSkeleton() {
  return (
    <div className="hn-mini-grid">
      {[0, 1, 2].map((i) => (
        <div key={i} className="hn-mini">
          <SkeletonBar shape="block" className="hn-mini-art" />
          <div className="hn-mini-row">
            <div className="hn-mini-text">
              <p className="hn-mini-name">
                <InkBar width="60%" />
              </p>
              <p className="hn-mini-time">
                <span className="hn-mini-time-label">
                  <InkBar width="40%" />
                </span>{" "}
                <InkBar width="30%" />
              </p>
            </div>
            <SkeletonBar shape="block" className="hn-skel-cta" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MiniGamesSection({ miniGames, onRetry }: MiniGamesSectionProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const stale = useEnvelopeStale(miniGames);

  const value = miniGames.status === "live" ? miniGames.value : null;
  let state: SectionState;
  if (miniGames.status === "loading" || miniGames.status === "error") state = miniGames.status;
  else if (!value || value.items.length === 0) state = "empty";
  else state = stale ? "stale" : "live";
  const failed = state === "error";

  // The section draws its own error block, in the box of the loaded grid.
  return (
    <Section
      sectionKey="mini-games"
      title={HOME_COPY.mini.title}
      state={failed ? "live" : state}
      skeleton={<MiniGamesSkeleton />}
      className="hn-minis"
    >
      {failed && (
        <HeldState shape={<MiniGamesSkeleton />}>
          <SectionError
            section={HOME_COPY.inSentence["mini-games"]}
            onRetry={onRetry ?? (() => router.refresh())}
          />
        </HeldState>
      )}
      {value && (
        <ul className="hn-mini-grid" data-rail="">
          {value.items.map((game) => (
            <MiniCard
              key={game.id}
              game={game}
              serverNow={value.serverNow}
              signedIn={isAuthenticated}
              frozen={stale}
            />
          ))}
        </ul>
      )}
    </Section>
  );
}
