/* ============================================================================
 * LeaderboardSection — today's wins in three tabs
 * ----------------------------------------------------------------------------
 * Each tab has its own payload, so a tab that is loading or failed shows its
 * skeleton or error block in the list area while the title and the tabs stay.
 * The list is an ordered list of at most seven rows; names arrive masked.
 *
 * The "recent" tab is a feed: a row that was not in the previous payload
 * drops in at the top with a short flash. A stale payload stops the list and
 * freezes the relative times.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useEnvelopeStale } from "@/components/home/chrome/useEnvelopeStale";
import { RelativeTime } from "@/components/home/live";
import {
  SectionEmpty,
  SectionError,
  SectionSkeleton,
  SkeletonBar,
  StaleNote,
} from "@/components/home/primitives";
import {
  HOME_ARIA,
  HOME_COPY,
  formatMultiplier,
  formatVnd,
  type HomeLeaderRow,
  type LeaderTab,
  type LeaderboardPayload,
} from "@/lib/home";
import type { Envelope } from "@/lib/types";
import { aroundValue } from "../livestream/aroundValue";
import { onTabListKeyDown } from "../livestream/tabKeys";
import { InkBar, PartsSection } from "../shared";

export interface LeaderboardSectionProps {
  /** one payload per tab */
  boards: Record<LeaderTab, Envelope<LeaderboardPayload>>;
  /** re-runs the fetch behind one tab; defaults to refreshing the page data */
  onRetry?: (tab: LeaderTab) => void;
}

// TODO(route): the leaderboard rules page does not exist yet.
const RULES_HREF = "#";

const TABS: readonly LeaderTab[] = ["bigWins", "highMultiplier", "recent"];
const MAX_ROWS = 7;
const NO_FRESH: ReadonlySet<string> = new Set();

interface BoardRowProps {
  row: HomeLeaderRow;
  rank: number;
  tab: LeaderTab;
  serverNow: string;
  frozen: boolean;
  fresh: boolean;
}

function BoardRow({ row, rank, tab, serverNow, frozen, fresh }: BoardRowProps) {
  const amount = formatVnd(row.amount);
  const multiplier = formatMultiplier(row.multiplier);
  const main = tab === "highMultiplier" ? multiplier : amount;
  const timed = tab === "recent" && row.at !== undefined;
  // The game name is its own node, so it is the part that gives way when the
  // line is short; the separator and the value stay whole. A time stands
  // under the amount instead: beside the name the line is too short for both.
  const [subBefore, subAfter] = aroundValue((value) => HOME_COPY.board.rowSub("", value));

  return (
    <li className="hn-row" data-fresh={fresh ? "true" : undefined}>
      <span className="sr-only">
        {HOME_ARIA.board.row(rank, row.maskedName, row.gameName, main)}
      </span>
      <span className="hn-medal" data-rank={rank <= 3 ? rank : "rest"} aria-hidden="true">
        {rank}
      </span>
      <span className="hn-row-thumb" aria-hidden="true">
        {row.gameThumbUrl ? (
          <Image src={row.gameThumbUrl} alt="" fill sizes="34px" className="hn-art-img" />
        ) : (
          <span className="hn-art-empty" />
        )}
      </span>
      <span className="hn-row-text" aria-hidden="true">
        <span className="hn-row-name">{row.maskedName}</span>
        <span className="hn-row-sub">
          <span className="hn-row-game">{row.gameName}</span>
          {!timed && (
            <span className="hn-row-detail">
              {subBefore}
              {tab === "highMultiplier" ? amount : multiplier}
              {subAfter}
            </span>
          )}
        </span>
      </span>
      <span className="hn-row-value" aria-hidden="true">
        {main}
        {timed && row.at !== undefined && (
          <RelativeTime at={row.at} serverNow={serverNow} frozen={frozen} className="hn-row-when" />
        )}
      </span>
    </li>
  );
}

interface BoardListProps {
  rows: HomeLeaderRow[];
  tab: LeaderTab;
  serverNow: string;
  frozen: boolean;
}

function BoardList({ rows, tab, serverNow, frozen }: BoardListProps) {
  // Rows that were not in the previous payload; none on the first render, so
  // opening the tab flashes nothing.
  const [seen, setSeen] = useState<{ rows: HomeLeaderRow[]; fresh: ReadonlySet<string> }>({
    rows,
    fresh: NO_FRESH,
  });
  if (seen.rows !== rows) {
    const before = new Set(seen.rows.map((row) => row.id));
    const added = rows.filter((row) => !before.has(row.id)).map((row) => row.id);
    setSeen({ rows, fresh: added.length > 0 ? new Set(added) : NO_FRESH });
  }
  const feed = tab === "recent" && !frozen;

  return (
    <ol className="hn-board-list" data-live="feed" data-held={frozen ? "true" : undefined}>
      {rows.slice(0, MAX_ROWS).map((row, i) => (
        <BoardRow
          key={row.id}
          row={row}
          rank={row.rank ?? i + 1}
          tab={tab}
          serverNow={serverNow}
          frozen={frozen}
          fresh={feed && seen.fresh.has(row.id)}
        />
      ))}
    </ol>
  );
}

function BoardSkeleton() {
  return (
    <div className="hn-board-list">
      {Array.from({ length: MAX_ROWS }, (_, i) => (
        <div key={i} className="hn-row">
          <SkeletonBar shape="pill" className="hn-medal" />
          <SkeletonBar shape="block" className="hn-row-thumb" />
          <span className="hn-row-text">
            <span className="hn-row-name">
              <InkBar width="55%" />
            </span>
            <span className="hn-row-sub">
              <InkBar width="75%" />
            </span>
          </span>
          <span className="hn-row-value">
            <InkBar width="5em" />
          </span>
        </div>
      ))}
    </div>
  );
}

export function LeaderboardSection({ boards, onRetry }: LeaderboardSectionProps) {
  const router = useRouter();
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const tabId = (tab: LeaderTab) => `${baseId}-tab-${tab}`;

  const [tab, setTab] = useState<LeaderTab>("bigWins");

  const board = boards[tab];
  const stale = useEnvelopeStale(board);
  const live = board.status === "live" ? board.value : null;
  const rows = live?.rows ?? [];

  const select = (index: number) => setTab(TABS[index]);

  return (
    <div className="hn-panel hn-board-panel" data-panel="leaderboard">
      <PartsSection
        sectionKey="leaderboard"
        title={HOME_COPY.board.title}
        busy={board.status === "loading"}
        stale={stale}
        staleMeta={null}
        className="hn-board"
        actions={
          <>
            {/* The paused note stands under the period, inside the row's own
                height, so a stale list widens and heightens nothing. */}
            <span className="hn-board-period">
              {HOME_COPY.board.period}
              {stale && <StaleNote className="hn-board-stale" />}
            </span>
            <a href={RULES_HREF} className="hn-board-rules" aria-label={HOME_ARIA.board.rules}>
              {HOME_COPY.board.rules}
            </a>
          </>
        }
      >
        <div
          role="tablist"
          aria-label={HOME_ARIA.board.tablist}
          className="hn-seg"
          onKeyDown={(event) => onTabListKeyDown(event, TABS.length, TABS.indexOf(tab), select)}
        >
          {TABS.map((item, i) => (
            <button
              key={item}
              type="button"
              role="tab"
              id={tabId(item)}
              aria-selected={item === tab}
              aria-controls={panelId}
              tabIndex={item === tab ? 0 : -1}
              className="hn-seg-tab"
              onClick={() => select(i)}
            >
              {HOME_COPY.board.tabs[item]}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={panelId}
          aria-labelledby={tabId(tab)}
          tabIndex={0}
          className="hn-board-body"
        >
          {board.status === "loading" && (
            <SectionSkeleton className="hn-board-state">
              <BoardSkeleton />
            </SectionSkeleton>
          )}
          {board.status === "error" && (
            <SectionError
              section={HOME_COPY.inSentence.leaderboard}
              onRetry={onRetry ? () => onRetry(tab) : () => router.refresh()}
              className="hn-board-state"
            />
          )}
          {(board.status === "absent" || (live !== null && rows.length === 0)) && (
            <SectionEmpty message={HOME_COPY.state.emptyBoard} className="hn-board-state" />
          )}
          {live !== null && rows.length > 0 && (
            <BoardList
              key={tab}
              rows={rows}
              tab={tab}
              serverNow={live.serverNow}
              frozen={stale}
            />
          )}
        </div>
      </PartsSection>
    </div>
  );
}
