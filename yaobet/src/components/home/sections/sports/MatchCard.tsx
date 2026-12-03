/* ============================================================================
 * MatchCard — one match: league line, teams and score, two odds markets
 * ----------------------------------------------------------------------------
 * The "+N" link goes to the match; the four odds buttons are its siblings.
 * An odds button is a toggle on the shared bet-slip store: picking the other
 * side of a market releases the first. A value that differs from its previous
 * one carries an up or down mark beside the number, so colour is never the
 * only signal. When the payload is stale the buttons stay visible but
 * disabled and the marks are dropped.
 *
 * Whatever a feed changes is a text node of its own: the button's name, its
 * value and its mark, each number of the score and the line under it.
 * ==========================================================================*/

import Link from "next/link";
import { LeagueDot, TeamCrest } from "@/components/home/primitives";
import {
  HOME_ARIA,
  HOME_COPY,
  formatHomeOdds,
  formatKickoff,
  type BetMarket,
  type BetSide,
  type BetSlipSelection,
  type Match,
  type Odd,
} from "@/lib/home";

export interface MatchCardProps {
  match: Match;
  /** stale payload: odds disabled, no movement marks */
  frozen: boolean;
  /** ids of the odds in the bet slip */
  picked: ReadonlySet<string>;
  onPick: (selection: BetSlipSelection) => void;
}

interface OddButtonProps {
  odd: Odd;
  name: string;
  selected: boolean;
  frozen: boolean;
  onPick: () => void;
}

function OddButton({ odd, name, selected, frozen, onPick }: OddButtonProps) {
  const moved = !frozen && odd.prev !== undefined && odd.prev !== odd.value;
  const dir = moved && odd.prev !== undefined ? (odd.value > odd.prev ? "up" : "down") : null;
  const spoken =
    dir === "up" ? HOME_ARIA.sports.oddsUp : dir === "down" ? HOME_ARIA.sports.oddsDown : "";

  return (
    <button
      type="button"
      className="hn-odd"
      aria-pressed={selected}
      disabled={frozen}
      onClick={onPick}
    >
      {/* The button's name: the visible value and mark are hidden from it. */}
      <span className="sr-only" data-live="number">
        {`${name}${spoken}`}
      </span>
      <span className="hn-odd-value" data-live="number" aria-hidden="true">
        {formatHomeOdds(odd.value)}
      </span>
      <span className="hn-odd-move" data-live="number" data-dir={dir ?? undefined} aria-hidden="true">
        {dir === "up" ? HOME_COPY.sports.oddsUp : dir === "down" ? HOME_COPY.sports.oddsDown : null}
      </span>
    </button>
  );
}

export function MatchCard({ match, frozen, picked, onPick }: MatchCardProps) {
  const { home, away, league, handicap, overUnder } = match;
  const live = match.status === "live";
  const kickoff = match.kickoff !== undefined ? formatKickoff(match.kickoff) : null;

  const pick = (odd: Odd, market: BetMarket, side: BetSide, line: string) => () =>
    onPick({ oddId: odd.id, matchId: match.id, market, side, line, value: odd.value });

  return (
    <article
      className="hn-match"
      data-card=""
      aria-label={HOME_ARIA.sports.match(home.name, away.name, league.name)}
    >
      <div className="hn-match-top">
        <LeagueDot league={league} />
        <span className="hn-match-league">{league.name}</span>
        <span className="hn-match-status" data-status={match.status} data-live="number">
          {live && match.minute !== undefined
            ? HOME_COPY.sports.statusLive(match.minute)
            : HOME_COPY.sports.statusUpcoming}
        </span>
        <Link
          href={match.href}
          className="hn-match-more"
          aria-label={HOME_ARIA.sports.matchLink(home.name, away.name, match.marketsCount)}
        >
          {HOME_COPY.sports.more(match.marketsCount)}
        </Link>
      </div>

      <div className="hn-match-teams">
        <span className="hn-team" data-side="home">
          <span className="hn-team-name">{home.name}</span>
          <TeamCrest team={home} />
        </span>
        <span className="hn-score">
          {live && match.score ? (
            <>
              <span className="hn-score-main">
                <span data-live="number">{match.score[0]}</span>
                <span aria-hidden="true"> – </span>
                <span className="sr-only">, </span>
                <span data-live="number">{match.score[1]}</span>
              </span>
              {match.period !== undefined && (
                <span className="hn-score-sub" data-live="number">
                  {HOME_COPY.sports.period(match.period)}
                </span>
              )}
            </>
          ) : kickoff ? (
            <>
              <span className="hn-score-main" data-live="number">
                {kickoff.time}
              </span>
              <span className="hn-score-sub" data-live="number">
                {kickoff.date}
              </span>
            </>
          ) : (
            <span className="hn-score-main" data-live="number">
              {HOME_COPY.wallet.unavailable}
            </span>
          )}
        </span>
        <span className="hn-team" data-side="away">
          <TeamCrest team={away} />
          <span className="hn-team-name">{away.name}</span>
        </span>
      </div>

      <div className="hn-match-odds">
        <div className="hn-market">
          <p className="hn-market-label">{HOME_COPY.sports.handicap(handicap.line)}</p>
          <div className="hn-market-odds">
            <OddButton
              odd={handicap.home}
              name={HOME_ARIA.sports.handicapOdd(
                home.name,
                away.name,
                home.name,
                formatHomeOdds(handicap.home.value),
              )}
              selected={picked.has(handicap.home.id)}
              frozen={frozen}
              onPick={pick(handicap.home, "handicap", "home", handicap.line)}
            />
            <OddButton
              odd={handicap.away}
              name={HOME_ARIA.sports.handicapOdd(
                home.name,
                away.name,
                away.name,
                formatHomeOdds(handicap.away.value),
              )}
              selected={picked.has(handicap.away.id)}
              frozen={frozen}
              onPick={pick(handicap.away, "handicap", "away", handicap.line)}
            />
          </div>
        </div>
        <span className="hn-market-rule" aria-hidden="true" />
        <div className="hn-market">
          <p className="hn-market-label">{HOME_COPY.sports.overUnder(overUnder.line)}</p>
          <div className="hn-market-odds">
            <OddButton
              odd={overUnder.over}
              name={HOME_ARIA.sports.overOdd(
                home.name,
                away.name,
                overUnder.line,
                formatHomeOdds(overUnder.over.value),
              )}
              selected={picked.has(overUnder.over.id)}
              frozen={frozen}
              onPick={pick(overUnder.over, "overUnder", "over", overUnder.line)}
            />
            <OddButton
              odd={overUnder.under}
              name={HOME_ARIA.sports.underOdd(
                home.name,
                away.name,
                overUnder.line,
                formatHomeOdds(overUnder.under.value),
              )}
              selected={picked.has(overUnder.under.id)}
              frozen={frozen}
              onPick={pick(overUnder.under, "overUnder", "under", overUnder.line)}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
