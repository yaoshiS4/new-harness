#!/usr/bin/env node
/* Gate H11: the dock's rect does not intersect the content container at 1280,
 * 1440 (default and compact) or 1920. The dock is `[data-dock]`; the content
 * container is the home root, `[data-density]`.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/dock.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/dock.mjs --self-test */

import { fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

function measure() {
  const yb = window.__yb;
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { left: yb.px(r.left), right: yb.px(r.right), top: yb.px(r.top), bottom: yb.px(r.bottom), width: r.width, height: r.height };
  };
  const dock = document.querySelector("[data-dock]");
  const root = document.querySelector("[data-density]");
  return { dock: dock && yb.shown(dock) ? box(dock) : null, root: root ? box(root) : null };
}

async function check({ browser, base, report }) {
  for (const vp of widthsNamed("1280", "1440", "1440c", "1920")) {
    const id = `dock:${vp.name}`;
    const { page, ctx } = await openHome(browser, base, vp);
    try {
      const m = await page.evaluate(measure);
      if (!m.dock || !m.root) {
        report.fail(id, "a visible [data-dock] and a [data-density] container", `dock ${m.dock ? "found" : "missing or hidden"}, container ${m.root ? "found" : "missing"}`);
        continue;
      }
      const hit = m.dock.left < m.root.right && m.dock.right > m.root.left && m.dock.top < m.root.bottom && m.dock.bottom > m.root.top;
      report.expect(id, "the dock clear of the content container", hit ? [`dock x ${m.dock.left} to ${m.dock.right}, container x ${m.root.left} to ${m.root.right}`] : []);
    } finally {
      await ctx.close();
    }
  }
}

const fixture = ({ gutter = 96, dock = '<aside data-dock style="position:fixed;right:20px;top:40%;width:64px;height:200px">dock</aside>' } = {}) => () =>
  fixturePage(`<main style="padding:0 ${gutter}px 0 32px"><div data-density="default" style="max-width:1280px;margin:0 auto;height:1600px">nội dung</div></main>${dock}`);

await mainRendered("DOCK", check, [
  { label: "a dock in the right gutter passes", render: fixture(), expect: "pass" },
  { label: "a dock over a full-width container is caught", render: fixture({ gutter: 0 }), expect: /dock:1280 .*dock x/ },
  { label: "a missing dock is caught", render: fixture({ dock: "" }), expect: /dock:1440 .*missing/ },
]);
