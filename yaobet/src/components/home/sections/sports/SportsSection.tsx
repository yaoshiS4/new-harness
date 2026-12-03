/* ============================================================================
 * SportsSection — the match carousel beside the provider grid
 * ----------------------------------------------------------------------------
 * One zone in two halves, each with its own payload and its own loading,
 * error and empty state. The section is stale when the matches are: the odds
 * are then disabled, and the paused note and the odds line sit beside the
 * title, where they add no height. The section is always part of the page:
 * with no matches the carousel box shows its empty line.
 * ==========================================================================*/

"use client";

import { useRouter } from "next/navigation";
import { useEnvelopeStale } from "@/components/home/chrome/useEnvelopeStale";
import { StaleNote } from "@/components/home/primitives";
import { HOME_COPY, type MatchesPayload, type SportsProviderTile } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { PartsSection } from "../shared";
import { MatchCarousel } from "./MatchCarousel";
import { ProviderGrid } from "./ProviderGrid";

export interface SportsSectionProps {
  matches: Envelope<MatchesPayload>;
  providers: Envelope<SportsProviderTile[]>;
  /** re-run the fetch behind one half; both default to refreshing the page data */
  onRetryMatches?: () => void;
  onRetryProviders?: () => void;
}

export function SportsSection({
  matches,
  providers,
  onRetryMatches,
  onRetryProviders,
}: SportsSectionProps) {
  const router = useRouter();
  const stale = useEnvelopeStale(matches);
  const refresh = () => router.refresh();

  return (
    <PartsSection
      sectionKey="sports"
      title={HOME_COPY.sports.title}
      busy={matches.status === "loading" || providers.status === "loading"}
      stale={stale}
      staleMeta={
        <>
          <StaleNote />
          <span className="hn-sports-note">{HOME_COPY.state.staleOdds}</span>
        </>
      }
      className="hn-sports"
    >
      <div className="hn-sports-zone">
        <MatchCarousel matches={matches} stale={stale} onRetry={onRetryMatches ?? refresh} />
        <ProviderGrid providers={providers} onRetry={onRetryProviders ?? refresh} />
      </div>
    </PartsSection>
  );
}
