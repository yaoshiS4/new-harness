/* ============================================================================
 * Sports marks — the team crest and the league shield
 * ----------------------------------------------------------------------------
 * Both are decoration beside a visible name, so both are hidden from
 * assistive technology. Fills come from the token key carried by the data;
 * no colour is chosen here. The crest has a hairline border, because some
 * fills sit close to the surface behind them.
 * ==========================================================================*/

import Image from "next/image";
import type { League, Team } from "@/lib/home";

export interface TeamCrestProps {
  team: Pick<Team, "shortCode" | "crestUrl" | "color" | "textColor">;
  className?: string;
}

/** A round crest: the team art when it exists, the short code on the team fill otherwise. */
export function TeamCrest({ team, className }: TeamCrestProps) {
  return (
    <span
      className={["hp-crest", className].filter(Boolean).join(" ")}
      data-tone={team.color}
      data-on={team.textColor}
      aria-hidden="true"
    >
      {team.crestUrl ? (
        <Image src={team.crestUrl} alt="" fill sizes="26px" className="hp-crest-img" />
      ) : (
        team.shortCode
      )}
    </span>
  );
}

export interface LeagueDotProps {
  league: Pick<League, "code" | "color">;
  className?: string;
}

/** The league shield: a clipped shape in the league fill, carrying the league code. */
export function LeagueDot({ league, className }: LeagueDotProps) {
  return (
    <span
      className={["hp-league", className].filter(Boolean).join(" ")}
      data-tone={league.color}
      aria-hidden="true"
    >
      {league.code}
    </span>
  );
}
