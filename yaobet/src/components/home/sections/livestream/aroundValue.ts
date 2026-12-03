/* ============================================================================
 * aroundValue — the text of a copy string on either side of its value
 * ----------------------------------------------------------------------------
 * A copy string with a runtime value is a function. When that value is a
 * ticking node rather than text, the string is split around it, so the words
 * still come from the copy file and the value keeps its own text node.
 * ==========================================================================*/

const SLOT = "\u0000";

export function aroundValue(template: (value: string) => string): readonly [string, string] {
  const [before = "", after = ""] = template(SLOT).split(SLOT);
  return [before, after];
}
