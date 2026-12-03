/* ============================================================================
 * InkBar — a skeleton bar that stands on a line of text
 * ----------------------------------------------------------------------------
 * Put inside an element that carries the class of the loaded text. The bar is
 * inline, so that element keeps the line box of the real text and the
 * skeleton is as tall as the loaded content without a height of its own.
 * ==========================================================================*/

import { SkeletonBar } from "@/components/home/primitives";

export interface InkBarProps {
  /** share of the line, or a length in em */
  width: string;
}

export function InkBar({ width }: InkBarProps) {
  return <SkeletonBar width={width} className="hn-ink" />;
}
