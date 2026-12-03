/* ============================================================================
 * GenresSection — "explore by genre", for visitors who are not signed in
 * ----------------------------------------------------------------------------
 * A grid of link tiles: the image, a dark side shade and the label. A signed-in
 * player has personal rows instead, so the section renders nothing for them.
 * With no tiles it is not rendered at all.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Section, SectionError, SkeletonBar } from "@/components/home/primitives";
import { useAuth } from "@/lib/auth/session";
import { HOME_COPY, type GenreTile, type SectionState } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { HeldState } from "../shared";

export interface GenresSectionProps {
  genres: Envelope<GenreTile[]>;
  /** re-runs the fetch behind `genres`; defaults to refreshing the page data */
  onRetry?: () => void;
}

const TILE_SIZES = "(max-width: 767px) calc(50vw - 21px), 220px";
const SKELETON_TILES = 6;

function GenresSkeleton() {
  return (
    <div className="hn-genres">
      {Array.from({ length: SKELETON_TILES }, (_, i) => (
        <SkeletonBar key={i} shape="block" className="hn-genre" />
      ))}
    </div>
  );
}

export function GenresSection({ genres, onRetry }: GenresSectionProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return null;

  let state: SectionState;
  if (genres.status === "loading" || genres.status === "error") state = genres.status;
  else if (genres.status === "absent" || genres.value.length === 0) state = "empty";
  else state = "live";
  const failed = state === "error";

  // The section draws its own error block, in the box of the loaded tiles.
  return (
    <Section
      sectionKey="genres"
      title={HOME_COPY.genres.title}
      state={failed ? "live" : state}
      skeleton={<GenresSkeleton />}
      className="hn-genres-section"
    >
      {failed && (
        <HeldState shape={<GenresSkeleton />}>
          <SectionError
            section={HOME_COPY.inSentence.genres}
            onRetry={onRetry ?? (() => router.refresh())}
          />
        </HeldState>
      )}
      {genres.status === "live" && (
        <ul className="hn-genres">
          {genres.value.map((tile) => (
            <li key={tile.id} className="hn-genre-item">
              <Link href={tile.href} className="hn-genre">
                {tile.imageUrl ? (
                  <Image
                    src={tile.imageUrl}
                    alt=""
                    fill
                    sizes={TILE_SIZES}
                    className="hn-art-img hn-genre-img"
                  />
                ) : (
                  <span className="hn-art-empty" aria-hidden="true" />
                )}
                <span className="hn-genre-shade" aria-hidden="true" />
                <span className="hn-genre-label">{tile.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
