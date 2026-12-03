#!/usr/bin/env node
/* Gate H14: the badge rule.
 *   - `badgeOf` (src/lib/home/badge.ts) returns new > hot > jackpot, and null
 *     for a game with no flag: all eight flag combinations are run;
 *   - at most one `[data-badge]` per `[data-card]`, at each home width;
 *   - no badge is shown on a Top 10 card on mobile (360, 375, 390).
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/badges.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/badges.mjs --self-test */

import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { HOME_WIDTHS, ROOT, fixtureAuthToggle, fixturePage, mainRendered, openHome } from "./_lib/core.mjs";
import { tempTree } from "./_lib/static.mjs";

const BADGE_FILE = "src/lib/home/badge.ts";

function measure() {
  const yb = window.__yb;
  const cards = [...document.querySelectorAll("[data-card]")];
  return {
    cards: cards.length,
    badges: document.querySelectorAll("[data-card] [data-badge]").length,
    many: cards.filter((c) => c.querySelectorAll("[data-badge]").length > 1).map((c) => `${yb.desc(c)}: ${[...c.querySelectorAll("[data-badge]")].map((b) => b.getAttribute("data-badge")).join(" + ")}`),
    top10Cards: document.querySelectorAll('[data-section="top10"] [data-card]').length,
    top10Shown: [...document.querySelectorAll('[data-section="top10"] [data-card] [data-badge]')].filter(yb.shown).map((b) => yb.desc(b)),
  };
}

async function check({ browser, base, report, root = ROOT }) {
  const file = path.join(root, BADGE_FILE);
  if (!existsSync(file)) report.fail(BADGE_FILE, "the badge rule module", "missing");
  else {
    const { badgeOf } = await import(`${pathToFileURL(file).href}?t=${Date.now()}${Math.random()}`);
    const wrong = [];
    for (const isNew of [true, false]) for (const isHot of [true, false]) for (const hasJackpot of [true, false]) {
      const want = isNew ? "new" : isHot ? "hot" : hasJackpot ? "jackpot" : null;
      const got = badgeOf({ isNew, isHot, hasJackpot });
      if (got !== want) wrong.push(`new=${isNew} hot=${isHot} jackpot=${hasJackpot}: ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    }
    report.expect(`badges:badgeOf (${BADGE_FILE})`, "new > hot > jackpot, null with no flag", wrong);
  }

  let seen = 0;
  for (const vp of HOME_WIDTHS) {
    const { page, ctx } = await openHome(browser, base, vp, { auth: "in" });
    try {
      const m = await page.evaluate(measure);
      seen += m.badges;
      report.expect(`badges:${vp.name}:one-per-card`, "at most one [data-badge] per [data-card]", m.cards === 0 ? ["no [data-card] on the page"] : m.many);
      if (vp.width < 768) report.expect(`badges:${vp.name}:top10`, "no badge shown on a Top 10 card", m.top10Cards === 0 ? ["no Top 10 card on the page"] : m.top10Shown);
    } finally {
      await ctx.close();
    }
  }
  report.expect("badges:present", "the page renders badges at all", seen > 0 ? [] : ["no [data-badge] at any width"]);
}

const RULE = (body) => `export function badgeOf(game: { isNew?: boolean; isHot?: boolean; hasJackpot?: boolean }): "new" | "hot" | "jackpot" | null {\n${body}\n  return null;\n}\n`;
const GOOD = RULE('  if (game.isNew) return "new";\n  if (game.isHot) return "hot";\n  if (game.hasJackpot) return "jackpot";');
const HOT_FIRST = RULE('  if (game.isHot) return "hot";\n  if (game.isNew) return "new";\n  if (game.hasJackpot) return "jackpot";');

const page = ({ two = false, mobileTop10 = false } = {}) => () =>
  fixturePage(
    `${fixtureAuthToggle()}
    <section data-section="top10"><div data-card><span data-badge="hot" class="t10">Hot</span>một</div><div data-card>hai</div></section>
    <section data-section="new"><div data-card><span data-badge="new">Mới</span>${two ? '<span data-badge="hot">Hot</span>' : ""}ba</div></section>`,
    { head: `<style>${mobileTop10 ? "" : "@media (max-width:767px){.t10{display:none}}"}</style>` },
  );
const withRule = (source) => () => tempTree({ [BADGE_FILE]: source });

await mainRendered("BADGES", check, [
  { label: "the rule, one badge per card and a bare mobile Top 10 pass", render: page(), setup: withRule(GOOD), expect: "pass" },
  { label: "hot ranked over new is caught", render: page(), setup: withRule(HOT_FIRST), expect: /badges:badgeOf .*new=true hot=true/ },
  { label: "two badges on one card are caught", render: page({ two: true }), setup: withRule(GOOD), expect: /badges:1440:one-per-card .*new \+ hot/ },
  { label: "a badge on a mobile Top 10 card is caught", render: page({ mobileTop10: true }), setup: withRule(GOOD), expect: /badges:390:top10 / },
]);
