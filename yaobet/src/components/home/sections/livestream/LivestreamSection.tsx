/* ============================================================================
 * LivestreamSection — the player, its round block and the room list
 * ----------------------------------------------------------------------------
 * The header carries the total viewer count and the provider tabs. A provider
 * tab filters the room list; a room tab puts that room in the player. Both
 * tab lists control the one player panel.
 *
 * Every figure is the payload's own: viewer counts and the pot are live
 * numbers that swap or tween only when the payload changes, and the betting
 * countdown runs to the server's phase deadline, then reads as the result
 * phase until the next payload. A stale payload shows the poster instead of
 * the video, the paused label in the phase box and no pulse.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState, type MouseEvent } from "react";
import { useEnvelopeStale } from "@/components/home/chrome/useEnvelopeStale";
import { CountdownText, LiveNumber } from "@/components/home/live";
import {
  HomeIcon,
  IconButton,
  Section,
  SectionEmpty,
  SkeletonBar,
} from "@/components/home/primitives";
import { useRequireAuth } from "@/lib/auth/guard";
import {
  HOME_ARIA,
  HOME_COPY,
  ROAD_MARK_LABEL,
  type LiveRoom,
  type LivestreamPayload,
  type SectionState,
} from "@/lib/home";
import { usePrefersReducedMotion } from "@/lib/rg";
import type { Envelope } from "@/lib/types";
import { aroundValue } from "./aroundValue";
import { onTabListKeyDown } from "./tabKeys";

export interface LivestreamSectionProps {
  livestream: Envelope<LivestreamPayload>;
  /** re-runs the fetch behind `livestream`; defaults to refreshing the page data */
  onRetry?: () => void;
}

// TODO(route): the watch page of a stream room does not exist yet.
const WATCH_HREF = "#";

const ROAD_LENGTH = 10;
const POSTER_SIZES = "(max-width: 767px) 100vw, 880px";
const THUMB_SIZES = "120px";

const [VIEWERS_BEFORE, VIEWERS_AFTER] = aroundValue(HOME_COPY.live.viewers);

/** The art of a room-list thumb: the room's own thumb, else its poster. */
function RoomThumbArt({ url }: { url: string | null }) {
  if (!url) return <span className="hn-art-empty" />;
  return <Image src={url} alt="" fill sizes={THUMB_SIZES} className="hn-art-img" />;
}

/** Freshness of the payload, handed to every live number of the section. */
interface Fresh {
  frozen: boolean;
  sourcedAt?: string;
  freshnessMs?: number;
  serverNow?: string;
}

interface ViewersProps extends Fresh {
  value: number;
  className?: string;
}

/** "{n} người xem" with the count as its own text node. */
function Viewers({ value, className, ...fresh }: ViewersProps) {
  return (
    <span className={className}>
      {VIEWERS_BEFORE}
      <LiveNumber value={value} format="count" {...fresh} />
      {VIEWERS_AFTER}
    </span>
  );
}

interface PlayerProps {
  room: LiveRoom;
  serverNow: string;
  fresh: Fresh;
  muted: boolean;
  onToggleMuted: () => void;
}

function Player({ room, serverNow, fresh, muted, onToggleMuted }: PlayerProps) {
  const { allowed, promptAuth } = useRequireAuth();
  const reduced = usePrefersReducedMotion();
  const stale = fresh.frozen;
  const playing = room.streamUrl !== undefined && !stale && !reduced;
  const marks = room.road ? room.road.slice(-ROAD_LENGTH) : null;
  const host = room.host ? HOME_COPY.live.host(room.host) : undefined;
  const [sessionBefore, sessionAfter] = aroundValue((round) =>
    HOME_COPY.live.session(room.provider, round, host),
  );

  const onEnter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (allowed) return;
    event.preventDefault();
    promptAuth();
  };

  return (
    <>
      <div className="hn-stream-screen">
        {playing ? (
          <video
            className="hn-stream-video"
            src={room.streamUrl}
            poster={room.posterUrl ?? undefined}
            muted={muted}
            autoPlay
            playsInline
          />
        ) : room.posterUrl ? (
          <Image src={room.posterUrl} alt="" fill sizes={POSTER_SIZES} className="hn-art-img" />
        ) : (
          <span className="hn-art-empty" aria-hidden="true" />
        )}
        <span className="hn-stream-shade" aria-hidden="true" />
        <p className="hn-stream-top">
          <span className="hn-live-tag" data-pulse={stale ? undefined : "true"}>
            {HOME_COPY.live.tag}
          </span>
          <Viewers value={room.viewers} className="hn-stream-viewers" {...fresh} />
        </p>
        {playing && (
          <IconButton
            label={muted ? HOME_ARIA.live.unmute : HOME_ARIA.live.mute}
            size={40}
            onClick={onToggleMuted}
            className="hn-stream-mute"
          >
            <HomeIcon name={muted ? "volumeOff" : "volumeOn"} size={20} />
          </IconButton>
        )}
      </div>

      <div className="hn-stream-bar">
        <div className="hn-stream-info">
          <p className="hn-stream-session">
            {sessionBefore}
            <span data-live="number">{room.round}</span>
            {sessionAfter}
          </p>
          <h3 className="hn-stream-title">{room.title}</h3>
        </div>

        <div className="hn-stream-round" data-live="round">
          <p className="hn-stream-phase" data-phase={stale ? "paused" : room.phase}>
            {stale ? (
              HOME_COPY.state.stale
            ) : room.phase === "betting" ? (
              <>
                <span className="hn-stream-phase-label">{HOME_COPY.live.phaseBettingLabel} </span>
                <CountdownText
                  key={`${room.id}-${room.round}`}
                  endsAt={room.phaseEndsAt}
                  serverNow={serverNow}
                  format="seconds"
                  endedLabel={HOME_COPY.live.phaseResult}
                />
              </>
            ) : (
              HOME_COPY.live.phaseResult
            )}
          </p>
          {marks ? (
            <ol className="hn-road" aria-label={HOME_ARIA.live.road(marks.length)}>
              {marks.map((mark, i) => (
                <li key={i} className="hn-road-mark" data-mark={mark}>
                  <span aria-hidden="true">{mark}</span>
                  <span className="sr-only">{ROAD_MARK_LABEL[mark]}</span>
                </li>
              ))}
            </ol>
          ) : room.pot !== undefined ? (
            <p className="hn-stream-pot">
              <LiveNumber value={room.pot} format="vnd" direction="up" {...fresh} />
            </p>
          ) : null}
        </div>

        <a
          href={WATCH_HREF}
          className="ui-btn ui-btn-gold ui-btn-sm hn-cta hn-stream-enter"
          aria-label={HOME_ARIA.live.enter(room.title)}
          onClick={onEnter}
        >
          {HOME_COPY.live.enter}
        </a>
      </div>
    </>
  );
}

function LivestreamSkeleton() {
  return (
    <div className="hn-live-skel">
      <div className="hn-tabs">
        {[0, 1, 2].map((i) => (
          <SkeletonBar key={i} shape="pill" className="hn-skel-tab" />
        ))}
      </div>
      <div className="hn-live-body">
        {/* The screen; on narrow screens the round block sits under it. */}
        <div className="hn-stream">
          <SkeletonBar shape="block" className="hn-skel-screen" />
          <SkeletonBar width="50%" className="hn-skel-meta hn-skel-phase" />
          <SkeletonBar shape="block" className="hn-skel-cta hn-skel-enter" />
          <SkeletonBar width="60%" className="hn-skel-road" />
        </div>
        <div className="hn-rooms">
          {[0, 1, 2].map((i) => (
            <div key={i} className="hn-room">
              <SkeletonBar shape="block" className="hn-room-thumb" />
              <div className="hn-room-text">
                <SkeletonBar width="80%" className="hn-skel-title" />
                <SkeletonBar width="50%" className="hn-skel-meta" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LivestreamSection({ livestream, onRetry }: LivestreamSectionProps) {
  const router = useRouter();
  const baseId = useId();
  const playerId = `${baseId}-player`;
  const stale = useEnvelopeStale(livestream);
  const [providerId, setProviderId] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);

  const value = livestream.status === "live" ? livestream.value : null;
  let state: SectionState;
  if (livestream.status === "loading" || livestream.status === "error") state = livestream.status;
  else if (!value || value.rooms.length === 0) state = "empty";
  else state = stale ? "stale" : "live";

  const fresh: Fresh =
    livestream.status === "live"
      ? {
          frozen: stale,
          sourcedAt: livestream.sourcedAt,
          freshnessMs: livestream.freshnessMs,
          serverNow: livestream.value.serverNow,
        }
      : { frozen: stale };

  const providers = value?.providers ?? [];
  const providerIndex = Math.max(
    0,
    providers.findIndex((provider) => provider.id === providerId),
  );
  const provider = providers[providerIndex];
  const rooms = (value?.rooms ?? []).filter(
    (room) => provider === undefined || room.providerId === provider.id,
  );
  const roomIndex = Math.max(
    0,
    rooms.findIndex((room) => room.id === roomId),
  );
  const room = rooms[roomIndex];
  const labelId = `${baseId}-player-label`;
  const [labelBefore, labelAfter] = room
    ? aroundValue((round) => HOME_ARIA.live.player(room.provider, round, room.title))
    : ["", ""];

  const selectProvider = (index: number) => {
    setProviderId(providers[index]?.id ?? null);
    setRoomId(null);
  };
  const selectRoom = (index: number) => setRoomId(rooms[index]?.id ?? null);

  return (
    <Section
      id="livestream"
      sectionKey="livestream"
      title={HOME_COPY.live.title}
      state={state}
      skeleton={<LivestreamSkeleton />}
      onRetry={onRetry ?? (() => router.refresh())}
      className="hn-live"
      actions={
        value && (
          <>
            <p className="hn-live-total" data-pulse={stale ? undefined : "true"}>
              <Viewers value={value.totalViewers} {...fresh} />
            </p>
            {providers.length > 1 && (
              <div
                role="tablist"
                aria-label={HOME_ARIA.live.providerTabs}
                className="hn-tabs"
                data-rail=""
                onKeyDown={(event) =>
                  onTabListKeyDown(event, providers.length, providerIndex, selectProvider)
                }
              >
                {providers.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={i === providerIndex}
                    aria-controls={playerId}
                    tabIndex={i === providerIndex ? 0 : -1}
                    className="hn-tab"
                    onClick={() => selectProvider(i)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
          </>
        )
      }
    >
      {value && (
        <div className="hn-live-body">
          <div
            className="hn-stream"
            role="tabpanel"
            id={playerId}
            aria-labelledby={room ? labelId : undefined}
          >
            {room ? (
              <>
                {/* The panel's name. The round is its own node, so a new round
                    changes that text and no attribute of the panel. */}
                <span id={labelId} hidden>
                  {labelBefore}
                  <span data-live="number">{room.round}</span>
                  {labelAfter}
                </span>
                <Player
                  room={room}
                  serverNow={value.serverNow}
                  fresh={fresh}
                  muted={muted}
                  onToggleMuted={() => setMuted((current) => !current)}
                />
              </>
            ) : (
              <SectionEmpty message={HOME_COPY.state.emptyLive} className="hn-stream-state" />
            )}
          </div>

          {rooms.length > 0 && (
            <div
              role="tablist"
              aria-label={HOME_ARIA.live.roomTabs}
              className="hn-rooms"
              data-rail=""
              onKeyDown={(event) => onTabListKeyDown(event, rooms.length, roomIndex, selectRoom)}
            >
              {rooms.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === roomIndex}
                  aria-controls={playerId}
                  tabIndex={i === roomIndex ? 0 : -1}
                  className="hn-room"
                  onClick={() => selectRoom(i)}
                >
                  <span className="hn-room-thumb" aria-hidden="true">
                    <RoomThumbArt url={item.thumbUrl ?? item.posterUrl} />
                    <span className="hn-live-tag hn-room-tag">{HOME_COPY.live.tag}</span>
                  </span>
                  <span className="hn-room-text">
                    <span className="hn-room-title">{item.title}</span>
                    <Viewers value={item.viewers} className="hn-room-meta" {...fresh} />
                    {item.pot !== undefined && (
                      <LiveNumber
                        value={item.pot}
                        format="vnd"
                        direction="up"
                        className="hn-room-pot"
                        {...fresh}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </Section>
  );
}
