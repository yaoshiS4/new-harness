/* ============================================================================
 * HomeIcon — the glyphs the home page needs that the shared Icon set lacks
 * ----------------------------------------------------------------------------
 * Inline SVG on a 24 × 24 grid, drawn with `currentColor` so the parent sets
 * the colour. Always decorative: the name of a control comes from its label.
 * Glyphs the shared set already has are rendered with `Icon` from "@/ui".
 * ==========================================================================*/

import type { ReactNode } from "react";

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const FILL = { fill: "currentColor", stroke: "none" } as const;

const GLYPHS = {
  camera: (
    <g {...STROKE}>
      <rect x="3" y="6.5" width="12" height="11" rx="2.5" />
      <path d="m15 10.5 5.2-3v9l-5.2-3z" />
    </g>
  ),
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.5" {...STROKE} />
      <g {...FILL}>
        <circle cx="8.5" cy="8.5" r="1.3" />
        <circle cx="12" cy="12" r="1.3" />
        <circle cx="15.5" cy="15.5" r="1.3" />
      </g>
    </>
  ),
  bell: (
    <g {...STROKE}>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </g>
  ),
  sparkle: <path d="M12 2.5 14.2 9.8 21.5 12l-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2z" {...FILL} />,
  flame: (
    <path
      d="M12.6 2.5c.5 3.2-1 4.9-2.6 6.7C8.3 11 7 12.7 7 15.2a5 5 0 0 0 10 .1c0-2-.9-3.5-2-4.800-.3 1.3-.9 2.1-1.8 2.600.5-3.3-.2-7.3-.6-10.600z"
      {...FILL}
    />
  ),
  coinRing: (
    <g {...STROKE}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4" />
    </g>
  ),
  volumeOff: (
    <g {...STROKE}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="m16 9.5 5 5m0-5-5 5" />
    </g>
  ),
  volumeOn: (
    <g {...STROKE}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9.5a3.6 3.6 0 0 1 0 5M18 7a7 7 0 0 1 0 10" />
    </g>
  ),
  heart: (
    <path
      d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"
      {...STROKE}
    />
  ),
  heartFilled: (
    <path
      d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"
      {...STROKE}
      fill="currentColor"
    />
  ),
  playingCards: (
    <g {...STROKE}>
      <rect x="8.5" y="4" width="11" height="15" rx="2" />
      <path d="M6 6.5 4.6 7a2 2 0 0 0-1.3 2.5l2.6 8a2 2 0 0 0 2.5 1.3l1-.3" />
      <path d="M14 8.5v6M11 11.5h6" />
    </g>
  ),
  qr: (
    <g {...STROKE}>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2v2M20 14v6h-6M18 18h2" />
    </g>
  ),
  caretUp: <path d="m6 14 6-6 6 6" {...STROKE} />,
} satisfies Record<string, ReactNode>;

export type HomeIconName = keyof typeof GLYPHS;

export interface HomeIconProps {
  name: HomeIconName;
  /** pixel size, or any CSS length; defaults to the surrounding font size */
  size?: number | string;
  className?: string;
}

export function HomeIcon({ name, size = "1em", className }: HomeIconProps) {
  const dim = typeof size === "number" ? `${size}px` : size;
  return (
    <svg
      viewBox="0 0 24 24"
      width={dim}
      height={dim}
      className={className}
      data-icon={name}
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[name]}
    </svg>
  );
}
