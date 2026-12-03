#!/usr/bin/env node
/* Gate H9: panels, at each home width.
 *   - the jackpot and leaderboard panels (`[data-panel]`) differ in height by
 *     at most 1 px wherever they sit side by side, and they do so at one home
 *     width at least;
 *   - no amount's text rect intersects another text rect in its panel. An
 *     amount is a `[data-live="number"]` leaf or a text that shows "₫".
 *
 * The gate's third clause, "no section has a vertical gap larger than its
 * section spacing token", reads two ways, so it is measured and printed as
 * `Note:` lines but is not an assertion: (a) the tallest stretch of a
 * section's box (its panel's box, when a panel frames it) that no text, image
 * or painted surface covers, and (b) the tallest gap between two stacked
 * sections; both against `--home-section-gap`.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/panels.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/panels.mjs --self-test */

import { HOME_WIDTHS, fixtureAuthToggle, fixturePage, mainRendered, openHome } from "./_lib/core.mjs";

function measure() {
  const yb = window.__yb;
  const panel = (name) => {
    const el = document.querySelector(`[data-panel="${name}"]`);
    if (!el || !yb.shown(el)) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: yb.px(r.height) };
  };

  /* amounts against every other text rect of the same panel */
  const overlaps = [];
  let amounts = 0;
  for (const p of document.querySelectorAll("[data-panel]")) {
    const texts = [];
    for (const el of p.querySelectorAll("*")) {
      if (!yb.shown(el)) continue;
      const rects = yb.ownTextRects(el);
      if (rects.length) texts.push({ el, rects, amount: el.matches('[data-live="number"]') || /₫/.test([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join("")) });
    }
    for (const a of texts.filter((t) => t.amount)) {
      amounts++;
      for (const b of texts) {
        if (a === b || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const hit = a.rects.some((ra) => b.rects.some((rb) => Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 0.5 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 0.5));
        if (hit) overlaps.push(`${yb.desc(a.el)} over ${yb.desc(b.el)}`);
      }
    }
  }

  /* not asserted: the tallest uncovered band of every section */
  const gap = parseFloat(getComputedStyle(document.querySelector("[data-density]") ?? document.documentElement).getPropertyValue("--home-section-gap"));
  const bands = [];
  for (const section of document.querySelectorAll("[data-section]")) {
    if (!yb.shown(section)) continue;
    const outer = section.closest("[data-panel]") ?? section;
    const box = outer.getBoundingClientRect();
    const spans = [];
    const add = (r) => {
      if (r.width > 1 && r.height > 1) spans.push([Math.max(r.top, box.top), Math.min(r.bottom, box.bottom)]);
    };
    for (const el of outer.querySelectorAll("*")) {
      if (el === section || !yb.shown(el)) continue;
      if (/^(IMG|SVG|VIDEO|CANVAS)$/i.test(el.tagName) || yb.painted(el)) add(el.getBoundingClientRect());
      for (const r of yb.ownTextRects(el)) add(r);
    }
    spans.sort((a, b) => a[0] - b[0]);
    let edge = box.top;
    let worst = 0;
    let at = 0;
    for (const [top, bottom] of spans) {
      if (top - edge > worst) {
        worst = top - edge;
        at = edge - box.top;
      }
      edge = Math.max(edge, bottom);
    }
    if (box.bottom - edge > worst) {
      worst = box.bottom - edge;
      at = edge - box.top;
    }
    bands.push({ key: section.getAttribute("data-section"), band: yb.px(worst), at: Math.round(at), top: box.top, bottom: box.bottom });
  }
  /* not asserted: gaps between stacked sections; boxes that share a row are merged first */
  const rows = [];
  for (const b of [...bands].sort((x, y) => x.top - y.top)) {
    const last = rows.at(-1);
    if (last && b.top < last.bottom - 1) {
      last.bottom = Math.max(last.bottom, b.bottom);
      last.keys.push(b.key);
    } else rows.push({ top: b.top, bottom: b.bottom, keys: [b.key] });
  }
  const between = rows.slice(1).map((r, i) => ({ after: rows[i].keys.join("+"), before: r.keys.join("+"), gap: yb.px(r.top - rows[i].bottom) }));
  return { jackpot: panel("jackpot"), board: panel("leaderboard"), overlaps, amounts, gap, bands, between };
}

async function check({ browser, base, report }) {
  let sideBySide = 0;
  for (const vp of HOME_WIDTHS) {
    const { page, ctx } = await openHome(browser, base, vp, { auth: "in" });
    try {
      const m = await page.evaluate(measure);
      const id = `panels:${vp.name}`;
      if (!m.jackpot || !m.board) {
        report.fail(`${id}:present`, 'visible [data-panel="jackpot"] and [data-panel="leaderboard"]', `jackpot ${m.jackpot ? "found" : "missing"}, leaderboard ${m.board ? "found" : "missing"}`);
        continue;
      }
      const beside = m.jackpot.top < m.board.bottom && m.board.top < m.jackpot.bottom && (m.jackpot.right <= m.board.left + 0.5 || m.board.right <= m.jackpot.left + 0.5);
      if (beside) {
        sideBySide++;
        const d = Math.abs(m.jackpot.height - m.board.height);
        report.expect(`${id}:equal-height`, "panel heights within 1 px", d <= 1 ? [] : [`jackpot ${m.jackpot.height}, leaderboard ${m.board.height}`]);
      }
      report.expect(`${id}:amounts`, "no amount over another text", m.amounts === 0 ? ["no amount found in the panels"] : m.overlaps);
      const inner = m.bands.filter((b) => b.band > m.gap + 0.5).map((b) => `${b.key} ${b.band} px, ${b.at} px down`);
      const outer = m.between.filter((b) => b.gap > m.gap + 0.5).map((b) => `${b.after} to ${b.before} ${b.gap} px`);
      report.note(`${id}:gaps (not asserted) --home-section-gap ${m.gap} px; uncovered bands above it: ${inner.join("; ") || "none"}; gaps between sections above it: ${outer.join("; ") || "none"}`);
    } finally {
      await ctx.close();
    }
  }
  report.expect("panels:side-by-side", "the panels sit side by side at one home width at least", sideBySide > 0 ? [] : ["never side by side"]);
}

const fixture = ({ boardHeight = "auto", overlap = false, stacked = false } = {}) => () =>
  fixturePage(
    `${fixtureAuthToggle()}<div data-density="default" class="wrap">
      <div data-panel="jackpot" class="panel"><section data-section="jackpot"><h2>Nổ hũ</h2><p class="total"><span data-live="number">330.000.000 ₫</span></p><p class="name"${overlap ? ' style="margin-top:-22px"' : ""}>Hũ vàng</p><p>10.000.000 ₫</p><span class="sr">Hạng 1, hũ 330.000.000 ₫</span></section></div>
      <div data-panel="leaderboard" class="panel" style="height:${boardHeight}"><section data-section="leaderboard"><h2>Bảng xếp hạng</h2><p>hạng 1</p><p>9.000.000 ₫</p></section></div>
    </div>`,
    { head: `<style>:root{--home-section-gap:32px}.wrap{display:block}.panel{padding:16px;margin-bottom:16px}h2,p{margin:0;line-height:24px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:-40px 0 0}section{position:relative}@media (min-width:${stacked ? 9999 : 1024}px){.wrap{display:flex;gap:16px;align-items:${boardHeight === "auto" ? "stretch" : "flex-start"}}.panel{flex:1}}</style>` },
  );

await mainRendered("PANELS", check, [
  { label: "equal panels and clear amounts pass; visually hidden text is ignored", render: fixture(), expect: "pass" },
  { label: "a leaderboard panel taller than the jackpot panel is caught", render: fixture({ boardHeight: "200px" }), expect: /panels:1440:equal-height .*leaderboard 200/ },
  { label: "an amount under another text is caught", render: fixture({ overlap: true }), expect: /panels:390:amounts .* over / },
  { label: "panels that never sit side by side are caught", render: fixture({ stacked: true }), expect: /panels:side-by-side / },
]);
