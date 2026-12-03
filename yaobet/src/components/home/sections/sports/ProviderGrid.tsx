/* ============================================================================
 * ProviderGrid — the sportsbook provider tiles
 * ----------------------------------------------------------------------------
 * Three columns by two rows from 768 px up, with the tile shape taken from
 * the data (tall, single, wide); a horizontal row of equal tiles below that.
 * The whole tile is one link to the provider lobby and the heart is its
 * sibling. The art carries the provider name at its bottom left, so the image
 * is anchored there; a tile with no art shows the name as text instead.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FavouriteButton,
  SectionError,
  SectionSkeleton,
  SkeletonBar,
} from "@/components/home/primitives";
import { HOME_COPY, type SportsProviderTile } from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { HeldState } from "../shared";

export interface ProviderGridProps {
  providers: Envelope<SportsProviderTile[]>;
  onRetry: () => void;
}

const TILE_SIZES = "(max-width: 767px) 220px, 420px";
const SKELETON_SPANS = ["tall", "single", "single", "wide"] as const;

function TilesSkeleton() {
  return (
    <div className="hn-tiles">
      {SKELETON_SPANS.map((span, i) => (
        <SkeletonBar key={i} shape="block" className={`hn-tile hn-tile-${span}`} />
      ))}
    </div>
  );
}

export function ProviderGrid({ providers, onRetry }: ProviderGridProps) {
  if (providers.status === "loading") {
    return (
      <SectionSkeleton className="hn-tiles-wrap">
        <TilesSkeleton />
      </SectionSkeleton>
    );
  }
  if (providers.status === "error") {
    return (
      <div className="hn-tiles-wrap">
        <HeldState shape={<TilesSkeleton />}>
          <SectionError section={HOME_COPY.inSentence.sports} onRetry={onRetry} />
        </HeldState>
      </div>
    );
  }
  if (providers.status === "absent" || providers.value.length === 0) return null;

  return (
    <div className="hn-tiles-wrap">
      <ul className="hn-tiles" data-rail="">
        {providers.value.map((tile) => (
          <li key={tile.id} className={`hn-tile hn-tile-${tile.span}`} data-card="">
            {tile.imageUrl ? (
              <Image
                src={tile.imageUrl}
                alt=""
                fill
                sizes={TILE_SIZES}
                className="hn-art-img hn-tile-img"
              />
            ) : (
              <span className="hn-art-empty" aria-hidden="true" />
            )}
            <Link href={tile.href} className="hn-tile-link">
              <span className={tile.imageUrl ? "sr-only" : "hn-tile-name"}>{tile.name}</span>
            </Link>
            <FavouriteButton id={tile.id} name={tile.name} size={40} className="hn-tile-heart" />
          </li>
        ))}
      </ul>
    </div>
  );
}
