/* ============================================================================
 * Tab list keys — arrows, Home and End for a `role="tablist"`
 * ----------------------------------------------------------------------------
 * Put on the tab list element. Selection follows focus: the key selects the
 * tab it lands on and moves focus there. Both arrow pairs work, so the same
 * handler serves a row of tabs and a column of them.
 * ==========================================================================*/

import type { KeyboardEvent } from "react";

export function onTabListKeyDown(
  event: KeyboardEvent<HTMLElement>,
  count: number,
  active: number,
  select: (index: number) => void,
): void {
  if (count < 1) return;
  let next: number;
  switch (event.key) {
    case "ArrowRight":
    case "ArrowDown":
      next = (active + 1) % count;
      break;
    case "ArrowLeft":
    case "ArrowUp":
      next = (active - 1 + count) % count;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = count - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  select(next);
  event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
}
