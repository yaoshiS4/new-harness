#!/usr/bin/env node
/* Gate H7: no horizontal overflow at each home width, logged in and logged out.
 *   - no element is drawn right of the viewport: a bounding rect may end past
 *     the edge only if an ancestor clips it on the x axis (`overflow-x` other
 *     than visible, `clip` or `clip-path`), as rails, marquees, the hero track
 *     and the nav row do. A fixed element is clipped by nothing above it;
 *   - a `position: fixed` element gets no exception: one that is tucked away
 *     must not be rendered (`hidden` or `display: none`) while tucked, so it
 *     has no rect past the edge. A fixed element with a box past the edge
 *     fails, inert or not, straddling the edge or wholly outside it;
 *   - the document itself never scrolls sideways.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/overflow.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/overflow.mjs --self-test */

import { HOME_WIDTHS, fixtureAuthToggle, fixturePage, mainRendered, openHome } from "./_lib/core.mjs";

function measure() {
  const yb = window.__yb;
  const vw = document.documentElement.clientWidth;
  /* the right edge that the x-clipping ancestors leave of an element */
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
    if (right > vw + 0.5) drawn.push({ desc: yb.desc(el), right: yb.px(right), section: el.closest("[data-section]")?.getAttribute("data-section") ?? "chrome" });
  }
  const doc = document.scrollingElement;
  return { vw, drawn, past, elements: document.body.querySelectorAll("*").length, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
}

async function check({ browser, base, report }) {
  for (const vp of HOME_WIDTHS) {
    for (const auth of ["in", "out"]) {
      const id = `overflow:${vp.name}:${auth}`;
      const { page, ctx } = await openHome(browser, base, vp, { auth });
      try {
        const m = await page.evaluate(measure);
        if (m.elements < 5) {
          report.fail(id, "a rendered page", `${m.elements} elements`);
          continue;
        }
        const by = {};
        for (const b of m.drawn) by[b.section] = (by[b.section] ?? 0) + 1;
        report.expect(
          `${id}:drawn (${m.past} rects end past the edge, ${m.past - m.drawn.length} clipped)`,
          `nothing drawn right of ${m.vw} px`,
          m.drawn.length ? [`${m.drawn.length} elements (${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(", ")}); first: ${m.drawn[0].desc} drawn to ${m.drawn[0].right}`] : [],
        );
        report.expect(`${id}:scroll`, "the document does not scroll sideways", m.scrollWidth > m.clientWidth + 1 ? [`scrollWidth ${m.scrollWidth} over clientWidth ${m.clientWidth}`] : []);
      } finally {
        await ctx.close();
      }
    }
  }
}

const fixture = ({ extra = "" } = {}) => () =>
  fixturePage(
    `${fixtureAuthToggle()}
    <header><nav aria-label="Danh mục"><ul class="nav-row">${"<li><a href='#'>Mục điều hướng</a></li>".repeat(11)}</ul></nav></header>
    <main data-density="default">
      <section data-section="hero"><div style="overflow:hidden"><div class="track" style="display:flex;width:4000px;transform:translateX(-40px)">${"<div style='flex:0 0 700px;height:60px'>trang</div>".repeat(5)}</div></div></section>
      <section data-section="top10"><div data-rail style="overflow-x:auto"><div style="display:flex;width:3000px">${"<div data-card style='flex:0 0 188px;height:80px'>thẻ</div>".repeat(10)}</div></div></section>
      <section data-section="ticker" style="overflow:hidden"><div data-marquee style="white-space:nowrap;width:4000px">vừa thắng</div></section>
      <section data-section="mini-games"><p>nội dung</p>${extra}</section>
    </main>`,
    { head: "<style>.nav-row{display:flex;gap:8px;margin:0;padding:0;list-style:none;overflow-x:auto}.nav-row li{flex:0 0 110px}</style>" },
  );

/* a fixed panel at the right edge, shifted right by `shift` px; 58 px wide */
const panel = (shift, inert, hidden = false) => `<aside class="side-panel" style="position:fixed;right:0;top:40%;width:58px;height:110px;transform:translateX(${shift}px)"${inert ? " inert" : ""}${hidden ? " hidden" : ""}><button class="side-button" style="width:58px;height:44px">nổi</button></aside>`;

await mainRendered("OVERFLOW", check, [
  { label: "overflow clipped by a rail, a marquee, a hero track and a nav row passes", render: fixture(), expect: "pass" },
  { label: "a fixed, inert panel parked fully outside the viewport is caught", render: fixture({ extra: panel(70, true) }), expect: /overflow:360:in:drawn .*side-panel.* drawn to 430/ },
  { label: "the same panel not rendered while tucked (hidden) passes", render: fixture({ extra: panel(70, true, true) }), expect: "pass" },
  { label: "the same panel with display none while tucked passes", render: fixture({ extra: panel(70, true).replace("position:fixed", "position:fixed;display:none") }), expect: "pass" },
  { label: "a fixed, inert panel that straddles the right edge is caught", render: fixture({ extra: panel(30, true) }), expect: /overflow:390:in:drawn .*side-panel.* drawn to 420/ },
  { label: "a fixed panel fully outside that is not inert is caught", render: fixture({ extra: panel(70, false) }), expect: /overflow:360:out:drawn .*side-panel.* drawn to 430/ },
  { label: "an unclipped block wider than the viewport is caught as drawn", render: fixture({ extra: '<div class="too-wide" style="width:110vw;height:20px">quá rộng</div>' }), expect: /overflow:360:in:drawn .*too-wide/ },
  { label: "the same block is caught as a sideways scroll", render: fixture({ extra: '<div class="too-wide" style="width:110vw;height:20px">quá rộng</div>' }), expect: /overflow:1440:out:scroll .*scrollWidth/ },
  { label: "a fixed panel past the edge inside a clipping section is caught", render: fixture({ extra: '<div style="overflow:hidden"><aside class="fixed-out" style="position:fixed;top:10px;right:-30px;width:80px;height:40px">nổi</aside></div>' }), expect: /overflow:1280:in:drawn .*fixed-out/ },
]);
