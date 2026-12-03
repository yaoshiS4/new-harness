#!/usr/bin/env node
/* Gate H13: `?density=compact` sets `data-density="compact"` and the computed
 * values match the handoff density table (default and compact columns), at
 * 1440. Each table row is read as the computed value of its `--home-*`
 * variable on the home root; five rows are also measured on rendered boxes
 * (card width, odds button height, hero slide height, ticker height and the
 * gap between two stacked sections), so a variable that is set but not applied
 * is caught.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/density.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/density.mjs --self-test */

import { fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

/* Copied from the handoff density table: [row, variable, default px, compact px]. */
const TABLE = [
  ["section gap", "--home-section-gap", 32, 22],
  ["header padding-y", "--home-header-pad-y", 18, 10],
  ["logo", "--home-logo", 24, 20],
  ["nav item padding-y", "--home-nav-pad-y", 12, 8],
  ["hero height", "--home-hero-h", 360, 296],
  ["hero art height", "--home-hero-art-h", 272, 214],
  ["hero thumb", "--home-hero-thumb", 44, 34],
  ["promo-card art height", "--home-promo-art-h", 170, 136],
  ["win-ticker height", "--home-ticker-h", 52, 42],
  ["game card width", "--home-card-w", 188, 150],
  ["Top-10 rank numeral", "--home-rank-size", 40, 32],
  ["row gap", "--home-row-gap", 16, 12],
  ["mini-game image height", "--home-mini-img-h", 200, 136],
  ["livestream player height", "--home-stream-h", 340, 270],
  ["room thumb width", "--home-room-thumb-w", 120, 100],
  ["room thumb height", "--home-room-thumb-h", 68, 56],
  ["jackpot top-3 row min", "--home-jackpot-row-min", 194, 150],
  ["jackpot image min", "--home-jackpot-img-min", 150, 112],
  ["jackpot rank numeral", "--home-jackpot-rank", 56, 44],
  ["leaderboard row padding", "--home-board-row-pad", 8, 5],
  ["leaderboard avatar", "--home-board-avatar", 34, 28],
  ["sports tile row min", "--home-sports-row-min", 196, 150],
  ["odds button height", "--home-odds-h", 40, 34],
  ["partner pill height", "--home-partner-h", 56, 42],
  ["partner pill min width", "--home-partner-min", 140, 120],
  ["footer padding-y", "--home-footer-pad-y", 48, 32],
  ["footer padding-x", "--home-footer-pad-x", 32, 24],
];
const ROW = Object.fromEntries(TABLE.map(([row, , d, c]) => [row, { default: d, compact: c }]));
const GAME_ROWS = ["top10", "continue", "because", "new", "rtp"];

function measure({ names, gameRows }) {
  const yb = window.__yb;
  const root = document.querySelector("[data-density]");
  if (!root) return { density: null };
  const cs = getComputedStyle(root);
  const vars = Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()]));
  const size = (el, dim) => (el && yb.shown(el) ? yb.px(el.getBoundingClientRect()[dim]) : null);
  const card = gameRows.map((k) => document.querySelector(`[data-section="${k}"] [data-card]`)).find((el) => el && yb.shown(el));
  const stacked = (() => {
    const a = document.querySelector('[data-section="ticker"]');
    const b = document.querySelector('[data-section="top10"]');
    return a && b && yb.shown(a) && yb.shown(b) ? yb.px(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : null;
  })();
  return {
    density: root.getAttribute("data-density"),
    vars,
    boxes: {
      "game card width": size(card, "width"),
      "odds button height": size(document.querySelector('[data-section="sports"] button[aria-pressed]'), "height"),
      "hero height": size(document.querySelector('[data-section="hero"] [aria-roledescription="slide"]'), "height"),
      "win-ticker height": size(document.querySelector('[data-section="ticker"]'), "height"),
      "section gap": stacked,
    },
  };
}

async function check({ browser, base, report }) {
  const [vp] = widthsNamed("1440");
  for (const column of ["default", "compact"]) {
    const { page, ctx } = await openHome(browser, base, vp, { density: column === "compact" ? "compact" : undefined });
    try {
      const m = await page.evaluate(measure, { names: TABLE.map((t) => t[1]), gameRows: GAME_ROWS });
      report.expect(`density:${column}:attribute`, `data-density="${column}" on the home root`, m.density === column ? [] : [`data-density=${JSON.stringify(m.density)}`]);
      if (m.density === null) continue;
      for (const [row, name] of TABLE) {
        const want = `${ROW[row][column]}px`;
        report.expect(`density:${column}:${row}`, `${name} = ${want}`, m.vars[name] === want ? [] : [m.vars[name] || "unset"]);
      }
      for (const [row, got] of Object.entries(m.boxes)) {
        const want = ROW[row][column];
        report.expect(`density:${column}:rendered ${row}`, `${want} px on the rendered box`, got !== null && Math.abs(got - want) <= 0.5 ? [] : [got === null ? "element not found" : `${got} px`]);
      }
    } finally {
      await ctx.close();
    }
  }
}

/* Fixture: the server reads ?density and renders the attribute; the variable
 * set has a compact override block, as the app's token file does. */
const fixture = ({ ignoreParam = false, compactOverride = {}, cardWidth = "var(--home-card-w)" } = {}) => (url) => {
  const density = !ignoreParam && url.searchParams.get("density") === "compact" ? "compact" : "default";
  const decl = (col) => TABLE.map(([, name, d, c]) => `${name}:${col === "compact" ? compactOverride[name] ?? c : d}px`).join(";");
  return fixturePage(
    `<div data-density="${density}">
      <section data-section="hero"><div aria-roledescription="slide" style="height:var(--home-hero-h)">slide</div></section>
      <section data-section="ticker" style="height:var(--home-ticker-h);margin-top:var(--home-section-gap)">vừa thắng</section>
      <section data-section="top10" style="margin-top:var(--home-section-gap)"><div data-card style="width:${cardWidth};height:100px">thẻ</div></section>
      <section data-section="sports"><button aria-pressed="false" style="height:var(--home-odds-h);width:80px;padding:0;border:0">1,00</button></section>
    </div>`,
    { head: `<style>:root{${decl("default")}}:root:has([data-density='compact']){${decl("compact")}}section{display:block}</style>` },
  );
};

await mainRendered("DENSITY", check, [
  { label: "both columns of the table pass", render: fixture(), expect: "pass" },
  { label: "a page that ignores ?density=compact is caught", render: fixture({ ignoreParam: true }), expect: /density:compact:attribute / },
  { label: "a compact value left at its default is caught", render: fixture({ compactOverride: { "--home-odds-h": 40 } }), expect: /density:compact:odds button height .*40px/ },
  { label: "a variable that is set but not applied is caught", render: fixture({ cardWidth: "188px" }), expect: /density:compact:rendered game card width .*188 px/ },
]);
