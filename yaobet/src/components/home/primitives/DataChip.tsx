/* ============================================================================
 * DataChip — the data pill at the top right of a poster
 * ----------------------------------------------------------------------------
 * Two kinds only. "players" is the live player count of a Top 10 game: the
 * number is a `LiveNumber`, shown in full on desktop and abbreviated on
 * narrow screens, with the full count always in the spoken name. "rtp" is a
 * catalogue value and static text; the space between "RTP" and the value is
 * part of the copy string.
 * ==========================================================================*/

import { Icon } from "@/ui";
import { LiveNumber } from "@/components/home/live";
import { HOME_ARIA, HOME_COPY, formatCount, formatRtp } from "@/lib/home";

export type DataChipProps =
  | {
      kind: "players";
      value: number;
      /** stale section: the number swaps without a tween and reads muted */
      frozen?: boolean;
      /** freshness of the value, passed on to the number */
      sourcedAt?: string;
      freshnessMs?: number;
      serverNow?: string;
      className?: string;
    }
  | {
      kind: "rtp";
      /** e.g. 96.95 */
      value: number;
      className?: string;
    };

export function DataChip(props: DataChipProps) {
  const className = ["hp-chip", props.className].filter(Boolean).join(" ");

  if (props.kind === "rtp") {
    return (
      <span className={className} data-chip="rtp">
        {HOME_COPY.chip.rtp(formatRtp(props.value))}
      </span>
    );
  }

  const { value, frozen = false, sourcedAt, freshnessMs, serverNow } = props;
  const live = { value, frozen, sourcedAt, freshnessMs, serverNow };
  return (
    <span className={className} data-chip="players" data-frozen={frozen ? "true" : undefined}>
      <Icon name="user" className="hp-chip-icon" />
      <span aria-hidden="true">
        <LiveNumber {...live} format="count" className="hp-chip-full" />
        <LiveNumber {...live} format="compact" className="hp-chip-short" />
      </span>
      <span className="sr-only" data-live="number">
        {HOME_ARIA.card.players(formatCount(value))}
      </span>
    </span>
  );
}
