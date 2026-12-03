/* ============================================================================
 * Home — number and time formatters
 * ----------------------------------------------------------------------------
 * Comma decimal everywhere on the home page. Money, grouped counts and the
 * percent sign come from the app formatter; this file adds only what the home
 * page needs on top. A value is never changed to a nicer figure. Rounding
 * happens only where the format has fewer digits than the value, and always
 * to the nearest step: one decimal for RTP and multipliers, two for odds, and
 * the abbreviated count.
 * ==========================================================================*/

import { HOME_COPY } from "./copy";
import { formatCount, formatOdds, formatPercent, formatVnd } from "../format";

export { formatCount, formatVnd };

/** RTP, one decimal, comma: 96.95 → "97,0%". */
export function formatRtp(rtp: number): string {
  return formatPercent(rtp, 1);
}

/** Odds, two decimals, comma: 0.86 → "0,86". */
export function formatHomeOdds(odds: number): string {
  return formatOdds(odds).replace(".", ",");
}

/**
 * Thousand, million ("triệu") and billion ("tỷ"). `decimalBelow` is how many
 * of the unit still leave room for one decimal within five characters.
 */
const COMPACT_UNITS = [
  { suffix: "K", decimalBelow: 100 },
  { suffix: "Tr", decimalBelow: 10 },
  { suffix: "Tỷ", decimalBelow: 10 },
] as const;

/**
 * Abbreviated count, at most five characters. Below 1.000 the number is shown
 * whole. From there it is shown in the largest unit that fits, with one comma
 * decimal while the result stays within five characters (under 100K, under
 * 10Tr, under 10Tỷ) and none above: 1234 → "1,2K", 99 949 → "99,9K",
 * 99 950 → "100K", 999 950 → "1,0Tr", 12 345 678 → "12Tr",
 * 1 234 567 890 → "1,2Tỷ". Anything past the last unit shows "999Tỷ".
 */
export function formatCompactCount(n: number): string {
  const whole = Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
  if (whole < 1000) return String(whole);
  let size = 1;
  for (const { suffix, decimalBelow } of COMPACT_UNITS) {
    size *= 1000;
    const tenths = Math.round((whole * 10) / size);
    if (tenths < decimalBelow * 10) return `${Math.floor(tenths / 10)},${tenths % 10}${suffix}`;
    const units = Math.round(whole / size);
    if (units < 1000) return `${units}${suffix}`;
  }
  return `999${COMPACT_UNITS[COMPACT_UNITS.length - 1].suffix}`;
}

/**
 * Win multiplier, thousands grouped the same way with or without a decimal:
 * 125 → "×125", 12.5 → "×12,5", 1234 → "×1.234", 1234.5 → "×1.234,5".
 */
export function formatMultiplier(multiplier: number): string {
  if (Number.isInteger(multiplier)) return `×${formatCount(multiplier)}`;
  const tenths = Math.round(multiplier * 10);
  return `×${formatCount(Math.trunc(tenths / 10))},${Math.abs(tenths % 10)}`;
}

/* ----------------------------------------------------------------------------
 * Countdown
 * --------------------------------------------------------------------------*/

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export function countdownParts(totalSeconds: number): CountdownParts {
  const total = Math.max(0, Math.floor(totalSeconds));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** "14 ngày 05:59:12", or "05:59:12" inside the last day. */
export function formatCountdown(totalSeconds: number): string {
  const { days, hours, minutes, seconds } = countdownParts(totalSeconds);
  const clock = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  return days > 0 ? `${days} ngày ${clock}` : clock;
}

/* ----------------------------------------------------------------------------
 * Kick-off time
 * --------------------------------------------------------------------------*/

/** Viet Nam is UTC+7 all year; a fixed offset renders the same on server and client. */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Shown for a time that cannot be read; the same dash as an unavailable balance. */
export const UNREADABLE = HOME_COPY.wallet.unavailable;

/**
 * Kick-off as time and date in Viet Nam time: "19:30" and "24/08". A date
 * that cannot be parsed gives the dash for both.
 */
export function formatKickoff(iso: string): { time: string; date: string } {
  const atMs = Date.parse(iso);
  if (Number.isNaN(atMs)) return { time: UNREADABLE, date: UNREADABLE };
  const local = new Date(atMs + VN_OFFSET_MS);
  return {
    time: `${pad2(local.getUTCHours())}:${pad2(local.getUTCMinutes())}`,
    date: `${pad2(local.getUTCDate())}/${pad2(local.getUTCMonth() + 1)}`,
  };
}

/* ----------------------------------------------------------------------------
 * Placeholder
 * --------------------------------------------------------------------------*/

const FIGURE_SPACE = " ";
const PUNCTUATION_SPACE = " ";

/**
 * A blank of the same width as `text`: digits and letters become figure
 * spaces, separators become punctuation spaces. Used by ticking leaves for
 * the server snapshot, so the first client value causes no layout shift.
 */
export function placeholderFor(text: string): string {
  return text.replace(/[^ ]/g, (ch) => (/[.,:]/.test(ch) ? PUNCTUATION_SPACE : FIGURE_SPACE));
}
