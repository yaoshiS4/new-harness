#!/usr/bin/env node
/* No sideways scroll on any route (GATES S17), at 375 and 1440, guest and member.
 * The H7 rule of the home gates (.unlazy/yaobet-home/checks/overflow.mjs):
 *   - nothing is drawn right of the viewport: a box may end past the edge only
 *     if an ancestor clips it on the x axis (`overflow-x` other than visible,
 *     `clip` or `clip-path`), as rails and marquees do; a `position: fixed`
 *     box is clipped by nothing above it;
 *   - the document itself never scrolls sideways.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/overflow-routes.mjs --routes <csv|all>
 *        node .unlazy/yaobet-site/checks/overflow-routes.mjs --self-test */

import { AUTHS, BOTH, FIXTURE_AUTH, eachContext, fixturePage, mainSite, resolveRoutes, served } from "./_lib/site.mjs";

function measure() {
  const yb = window.__yb;
  const vw = document.documentElement.clientWidth;
  const drawnRight = (el, right) => {
    if (getComputedStyle(el).position === "fixed") return right;
    for (let a = el.parentElement; a && a !== document.documentElement && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowX !== "visible" || cs.clip !== "auto" || cs.clipPath !== "none") right = Math.min(right, a.getBoundingClientRect().right);
      if (cs.position === "fixed") break;
    }
    return right;
  };
  const drawn = [];
  let past = 0;
  for (const el of document.body.querySelectorAll("*")) {
    if (yb.isDev(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0 || r.right <= vw + 0.5) continue;
    past++;
    const right = drawnRight(el, r.right);
    if (right > vw + 0.5) drawn.push(`${yb.desc(el)} drawn to ${yb.px(right)}`);
  }
  const doc = document.scrollingElement;
  return { vw, drawn, past, elements: document.body.querySelectorAll("*").length, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
}

async function check({ browser, base, report, opts }) {
  await eachContext(browser, base, report, { routes: opts.routes, viewports: BOTH, auths: AUTHS, id: "overflow" }, async (page, { ctx }) => {
    const m = await page.evaluate(measure);
    if (m.elements < 5) {
      report.fail(`${ctx}:drawn`, "a rendered page", `${m.elements} elements`);
      return;
    }
    report.expect(`${ctx}:drawn (${m.past} past the edge, ${m.past - m.drawn.length} clipped)`, `nothing drawn right of ${m.vw} px`, m.drawn);
    report.expect(`${ctx}:scroll`, "the document does not scroll sideways", m.scrollWidth > m.clientWidth + 1 ? [`scrollWidth ${m.scrollWidth} over clientWidth ${m.clientWidth}`] : []);
  });
}

const page = (extra = {}) => (url) =>
  fixturePage(
    `${FIXTURE_AUTH}<main><h1>${url.pathname}</h1>
      <div data-rail style="overflow-x:auto"><div style="display:flex;width:3000px">${"<div style='flex:0 0 188px;height:80px'>thẻ</div>".repeat(10)}</div></div>
      <div style="overflow:hidden"><div style="white-space:nowrap;width:4000px">vừa thắng</div></div>
      ${extra[url.pathname] ?? ""}</main>`,
  );

const routes = ["/", "/vip"];
const wide = '<div class="too-wide" style="width:110vw;height:20px">quá rộng</div>';
await mainSite(
  "OVERFLOW-ROUTES",
  check,
  [
    { label: "clipped rails and marquees pass on two routes", setup: served(page(), { routes }), expect: "pass" },
    { label: "an unclipped block wider than the viewport on /vip is caught as drawn", setup: served(page({ "/vip": wide }), { routes }), expect: /\/vip:375:guest:drawn .*too-wide/ },
    { label: "the same block is caught as a sideways scroll", setup: served(page({ "/vip": wide }), { routes }), expect: /\/vip:1440:member:scroll .*scrollWidth/ },
    { label: "a fixed panel past the edge inside a clipping box is caught", setup: served(page({ "/": '<div style="overflow:hidden"><aside class="fixed-out" style="position:fixed;top:10px;right:-30px;width:80px;height:40px">nổi</aside></div>' }), { routes }), expect: /\/:1440:guest:drawn .*fixed-out/ },
  ],
  { prepare: (o) => ({ routes: resolveRoutes("OVERFLOW-ROUTES", o.routes) }) },
);
