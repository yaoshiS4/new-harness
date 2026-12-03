#!/usr/bin/env node
/* Gate H10: game rows at 1440, logged in. Default density shows 6 full cards.
 * Compact shows at least 7 full cards, the row holds 9 items and scrolls.
 * Top 10 holds exactly 10 cards in both. A card is full when its whole rect is
 * inside the visible part of the row's scroller, with the row at its start.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/rows.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/rows.mjs --self-test */

import { fixtureAuthToggle, fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

const ROWS = ["top10", "continue", "because", "new", "rtp"];

function measure(keys) {
  const yb = window.__yb;
  const vw = document.documentElement.clientWidth;
  return keys.map((key) => {
    const section = document.querySelector(`[data-section="${key}"]`);
    const rail = section?.querySelector("[data-rail]");
    const cards = rail ? [...rail.querySelectorAll("[data-card]")].filter(yb.shown) : [];
    if (!section || !rail || cards.length === 0) return { key, missing: !section ? "section" : !rail ? "[data-rail]" : "[data-card]" };
    /* the scroller: the nearest box around the cards that clips or scrolls sideways */
    let scroller = cards[0].parentElement;
    while (scroller !== section && getComputedStyle(scroller).overflowX === "visible") scroller = scroller.parentElement;
    const overflowX = getComputedStyle(scroller).overflowX;
    scroller.scrollLeft = 0;
    const box = scroller.getBoundingClientRect();
    const left = Math.max(box.left, 0);
    const right = Math.min(box.right, vw);
    const full = cards.filter((c) => {
      const r = c.getBoundingClientRect();
      return r.left >= left - 0.5 && r.right <= right + 0.5;
    }).length;
    return { key, count: cards.length, full, scrolls: (overflowX === "auto" || overflowX === "scroll") && scroller.scrollWidth > scroller.clientWidth + 1 };
  });
}

async function check({ browser, base, report }) {
  for (const vp of widthsNamed("1440", "1440c")) {
    const compact = vp.density === "compact";
    const tag = compact ? "compact" : "default";
    const { page, ctx } = await openHome(browser, base, vp, { auth: "in" });
    try {
      for (const row of await page.evaluate(measure, ROWS)) {
        const id = `rows:${tag}:${row.key}`;
        if (row.missing) {
          report.fail(id, "a game row with cards", `${row.missing} not found`);
          continue;
        }
        if (compact) {
          report.expect(`${id}:full`, "at least 7 full cards", row.full >= 7 ? [] : [`${row.full} full`]);
          if (row.key !== "top10") report.expect(`${id}:items`, "9 items", row.count === 9 ? [] : [`${row.count} items`]);
          report.expect(`${id}:scrolls`, "the row scrolls", row.scrolls ? [] : ["content does not exceed a scrolling box"]);
        } else {
          report.expect(`${id}:full`, "6 full cards", row.full === 6 ? [] : [`${row.full} full`]);
        }
        if (row.key === "top10") report.expect(`${id}:items`, "exactly 10 cards", row.count === 10 ? [] : [`${row.count} cards`]);
      }
    } finally {
      await ctx.close();
    }
  }
}

/* Fixture: a 1216 px row; 188 px cards with a 16 px gap give 6 full, 150 px
 * cards with a 12 px gap give 7 full. */
const fixture = ({ compactCount = 9, top10 = 10, defaultCard = 188, compactCard = 150, overflow = "auto" } = {}) => (url) => {
  const compact = url.searchParams.get("density") === "compact";
  const w = compact ? compactCard : defaultCard;
  const gap = compact ? 12 : 16;
  const row = (key) => {
    const n = key === "top10" ? top10 : compact ? compactCount : 8;
    return `<section data-section="${key}"><div data-rail><ul style="display:flex;gap:${gap}px;overflow-x:${overflow};margin:0;padding:0;list-style:none">${`<li style="flex:0 0 ${w}px"><div data-card style="height:120px">thẻ</div></li>`.repeat(n)}</ul></div></section>`;
  };
  return fixturePage(`${fixtureAuthToggle()}<div data-density="${compact ? "compact" : "default"}" style="width:1216px;margin:0 auto">${ROWS.map(row).join("")}</div>`);
};

await mainRendered("ROWS", check, [
  { label: "6 full by default, 7 full of 9 in compact, 10 in Top 10 pass", render: fixture(), expect: "pass" },
  { label: "a compact row of 8 items is caught", render: fixture({ compactCount: 8 }), expect: /rows:compact:new:items .*8 items/ },
  { label: "a Top 10 of 9 is caught", render: fixture({ top10: 9 }), expect: /rows:default:top10:items .*9 cards/ },
  { label: "a default row with 5 full cards is caught", render: fixture({ defaultCard: 220 }), expect: /rows:default:rtp:full .*5 full/ },
  { label: "a compact row that cannot scroll is caught", render: fixture({ overflow: "hidden" }), expect: /rows:compact:continue:scrolls / },
]);
