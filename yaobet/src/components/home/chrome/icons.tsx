/* ============================================================================
 * Home chrome glyphs — the line icons the shared Icon set does not carry.
 * 24 px grid, stroke 1.7, round caps and joins, currentColor. Every glyph is
 * decorative: the name comes from the label beside it or from the control.
 * ==========================================================================*/

import type { ReactNode } from "react";

export type ChromeGlyphName = "camera" | "dice" | "bell" | "playingCards" | "qr" | "caretUp";

const GLYPHS: Record<ChromeGlyphName, ReactNode> = {
  camera: (
    <>
      <rect x="3" y="7" width="12" height="10" rx="2.5" />
      <path d="m15 11 5.2-2.8a.5.5 0 0 1 .8.4v6.8a.5.5 0 0 1-.8.4L15 13" />
    </>
  ),
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <path d="M8.5 8.5h.01M12 12h.01M15.5 15.5h.01" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  playingCards: (
    <>
      <rect x="8.5" y="4" width="11" height="15" rx="2" />
      <path d="M6 6.5 4.6 7a2 2 0 0 0-1.3 2.5l2.6 8a2 2 0 0 0 2.5 1.3l1-.3" />
      <path d="M14 8.5v6M11 11.5h6" />
    </>
  ),
  qr: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2v2M20 14v6h-6M18 18h2" />
    </>
  ),
  caretUp: <path d="m6 14 6-6 6 6" />,
};

export interface ChromeGlyphProps {
  name: ChromeGlyphName;
  /** pixel size */
  size?: number;
  className?: string;
}

export function ChromeGlyph({ name, size = 18, className }: ChromeGlyphProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[name]}
    </svg>
  );
}
