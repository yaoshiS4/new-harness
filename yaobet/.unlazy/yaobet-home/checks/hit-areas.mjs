#!/usr/bin/env node
/* Gate H25: hit areas, at each home width, logged in and logged out.
 *   - every interactive element has a hit box of at least 44×44. The hit box
 *     is the element's box joined with its absolutely positioned `::before`
 *     and `::after` boxes, so an area grown by padding or by a pseudo-element
 *     both count;
 *   - sibling controls are at least 8 px apart, edge to edge. Two controls
 *     are siblings when they share a parent, each taken with the wrappers
 *     that hold nothing else interactive (so `li > a` items of one list are
 *     siblings). A control lying inside another's hit box, such as a button
 *     over a stretched card link, is not measured against it.
 * Inert, disabled and unpainted controls are left out.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/hit-areas.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/hit-areas.mjs --self-test */

import { HOME_WIDTHS, fixtureAuthToggle, fixturePage, mainRendered, openHome } from "./_lib/core.mjs";

function measure() {
  const yb = window.__yb;
  const MIN = 44;
  const APART = 8;
  const controls = [...document.querySelectorAll(yb.INTERACTIVE)].filter(
    (el) => !yb.isDev(el) && yb.shown(el) && !el.closest("[inert]") && !el.disabled && el.getAttribute("aria-disabled") !== "true",
  );

  const hitBox = (el) => {
    const r = el.getBoundingClientRect();
    const box = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    for (const pseudo of ["::before", "::after"]) {
      const cs = getComputedStyle(el, pseudo);
      if (cs.content === "none" || cs.display === "none" || cs.position !== "absolute" || cs.pointerEvents === "none") continue;
      let holder = el;
      while (holder && holder !== document.documentElement && getComputedStyle(holder).position === "static") holder = holder.parentElement;
      holder = holder ?? document.documentElement;
      const hr = holder.getBoundingClientRect();
      const hs = getComputedStyle(holder);
      const [left, top, width, height] = [cs.left, cs.top, cs.width, cs.height].map(parseFloat);
      if ([left, top, width, height].some(Number.isNaN)) continue;
      const shift = /^matrix\(/.test(cs.transform) ? cs.transform.slice(7, -1).split(",").map(parseFloat).slice(4) : [0, 0];
      const x = hr.left + (parseFloat(hs.borderLeftWidth) || 0) + left + shift[0];
      const y = hr.top + (parseFloat(hs.borderTopWidth) || 0) + top + shift[1];
      box.left = Math.min(box.left, x);
      box.top = Math.min(box.top, y);
      box.right = Math.max(box.right, x + width);
      box.bottom = Math.max(box.bottom, y + height);
    }
    return box;
  };

  const boxes = new Map(controls.map((el) => [el, hitBox(el)]));
  const small = [];
  for (const [el, b] of boxes) {
    const w = b.right - b.left;
    const h = b.bottom - b.top;
    if (w < MIN - 0.5 || h < MIN - 0.5) small.push(`${yb.desc(el)}: ${yb.px(w)}×${yb.px(h)}`);
  }

  /* a control with the wrappers that hold nothing else interactive */
  const slot = (el) => {
    let s = el;
    while (s.parentElement && s.parentElement !== document.body && s.parentElement.querySelectorAll(yb.INTERACTIVE).length === 1) s = s.parentElement;
    return s;
  };
  const groups = new Map();
  for (const el of controls) {
    const parent = slot(el).parentElement;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(el);
  }
  const inside = (r, b) => r.left >= b.left - 0.5 && r.right <= b.right + 0.5 && r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5;
  const close = [];
  for (const group of groups.values()) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const [a, b] = [group[i], group[j]];
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        if (inside(ra, boxes.get(b)) || inside(rb, boxes.get(a))) continue;
        const dx = Math.max(0, Math.max(ra.left, rb.left) - Math.min(ra.right, rb.right));
        const dy = Math.max(0, Math.max(ra.top, rb.top) - Math.min(ra.bottom, rb.bottom));
        const gap = dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
        if (gap < APART - 0.5) close.push(`${yb.desc(a)} and ${yb.desc(b)}: ${yb.px(gap)} px`);
      }
    }
  }
  return { controls: controls.length, small, close };
}

async function check({ browser, base, report }) {
  for (const vp of HOME_WIDTHS) {
    for (const auth of ["in", "out"]) {
      const { page, ctx } = await openHome(browser, base, vp, { auth });
      try {
        const m = await page.evaluate(measure);
        const id = `hit-areas:${vp.name}:${auth}`;
        report.expect(`${id}:size (${m.controls} controls)`, "every hit box at least 44×44", m.controls === 0 ? ["no interactive element found"] : m.small);
        report.expect(`${id}:spacing`, "sibling controls at least 8 px apart", m.close);
      } finally {
        await ctx.close();
      }
    }
  }
}

const fixture = ({ heart = "h-grown", gap = 8, extra = "" } = {}) => () =>
  fixturePage(
    `${fixtureAuthToggle()}
    <header><ul class="row" style="gap:${gap}px"><li><a href="#" class="pad">Thể thao</a></li><li><a href="#" class="pad">Casino</a></li></ul></header>
    <div class="card"><a href="#" class="stretch">Tên trò chơi</a><button class="${heart}" aria-label="Yêu thích">♥</button></div>${extra}`,
    {
      head: `<style>.row{display:flex;list-style:none;margin:0 0 20px;padding:0}.pad{display:block;padding:12px 16px;min-height:44px}
      .card{position:relative;width:188px;height:240px}.stretch::after{content:"";position:absolute;inset:0}
      .card button{position:absolute;right:8px;top:8px;width:32px;height:32px;padding:0;border:0}
      .h-grown::before{content:"";position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%)}</style>`,
    },
  );

await mainRendered("HIT-AREAS", check, [
  { label: "padded links, a pseudo-grown 32 px button and a stretched link pass", render: fixture(), expect: "pass" },
  { label: "a 32 px button with no grown area is caught", render: fixture({ heart: "h-bare" }), expect: /hit-areas:360:in:size .*32×32/ },
  { label: "sibling links 4 px apart are caught", render: fixture({ gap: 4 }), expect: /hit-areas:1440:out:spacing .*4 px/ },
  { label: "a text link 20 px tall is caught", render: fixture({ extra: '<p><a href="#" style="line-height:20px">Thể lệ</a></p>' }), expect: /hit-areas:768:in:size .*Thể lệ/ },
]);
