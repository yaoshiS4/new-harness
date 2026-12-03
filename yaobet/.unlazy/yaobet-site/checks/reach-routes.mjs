#!/usr/bin/env node
/* Mobile reach on every route (GATES S22), at 375×640, guest and member:
 *   - the last focusable control in `main` is returned by `elementFromPoint`
 *     at its centre (or a node inside it) after it is scrolled into view, both
 *     as `focus()` scrolls it and with `scrollIntoView({ block: "end" })`, the
 *     bottom edge where the tab bar and the dock sit. A page that keeps room
 *     for its fixed bars (scroll padding) passes; a control left under one fails;
 *   - every control in `main` has a hit box of at least 44×44: its box joined
 *     with absolutely positioned `::before` / `::after` boxes, as the home
 *     gate H25 measures it; an `input`, `select` or `textarea` also passes
 *     when one of its shown labels (a wrapping `label` or `label[for=id]`) is
 *     itself 44×44. A label's box is never merged with the field's.
 * Inert, disabled and unpainted controls are left out.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/reach-routes.mjs --routes <csv|all>
 *        node .unlazy/yaobet-site/checks/reach-routes.mjs --self-test */

import { AUTHS, FIXTURE_AUTH, eachContext, fixturePage, mainSite, resolveRoutes, served } from "./_lib/site.mjs";

const VP = { name: "375x640", width: 375, height: 640 };

async function measure({ settleMs }) {
  const yb = window.__yb;
  const FOCUSABLE = `${yb.INTERACTIVE}, [tabindex]`;
  const main = document.querySelector("main");
  if (!main) return { main: false };
  const live = (el) =>
    yb.shown(el) && !yb.isDev(el) && !el.closest("[inert]") && !el.disabled && el.getAttribute("tabindex") !== "-1" && el.getAttribute("aria-disabled") !== "true" &&
    getComputedStyle(el).pointerEvents !== "none" && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const controls = [...main.querySelectorAll(FOCUSABLE)].filter(live);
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
  const big = (w, h) => w >= 43.5 && h >= 43.5;
  /* a click on a field's label focuses the field: one shown label (wrapping or `for`) that is itself 44×44 is a hit box for it; label boxes are never merged with the field's */
  const labelHit = (el) =>
    el.matches("input, select, textarea") &&
    [...(el.labels ?? [])].some((label) => {
      if (!yb.shown(label) || getComputedStyle(label).pointerEvents === "none") return false;
      const lr = label.getBoundingClientRect();
      return big(lr.width, lr.height);
    });
  const small = [];
  for (const el of controls) {
    const b = hitBox(el);
    const w = b.right - b.left;
    const h = b.bottom - b.top;
    if (!big(w, h) && !labelHit(el)) small.push(`${yb.desc(el)}: ${yb.px(w)}×${yb.px(h)}`);
  }
  const last = controls.at(-1) ?? null;
  const blocked = [];
  if (last) {
    const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, settleMs))));
    const probe = (how) => {
      const r = last.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return `${how}: centre ${Math.round(x)},${Math.round(y)} stays off screen`;
      const hit = document.elementFromPoint(x, y);
      return hit === last || last.contains(hit) ? null : `${how}: at ${Math.round(x)},${Math.round(y)} got ${yb.desc(hit)}`;
    };
    scrollTo(0, 0);
    last.focus({ preventScroll: false });
    await settle();
    const a = probe("focus()");
    if (a) blocked.push(a);
    last.blur();
    last.scrollIntoView({ block: "end", inline: "nearest", behavior: "instant" });
    await settle();
    const b = probe('scrollIntoView({ block: "end" })');
    if (b) blocked.push(b);
  }
  return { main: true, controls: controls.length, last: last ? yb.desc(last) : null, blocked, small };
}

async function check({ browser, base, report, opts }) {
  await eachContext(browser, base, report, { routes: opts.routes, viewports: [VP], auths: AUTHS, id: "reach" }, async (page, { ctx }) => {
    const m = await page.evaluate(measure, { settleMs: opts.settleMs ?? 450 });
    if (!m.main) {
      report.fail(`${ctx}:last`, "a main element", "no main");
      return;
    }
    report.expect(`${ctx}:last (${m.last ?? "none"})`, "the last focusable in main is hit by elementFromPoint after scroll", m.last ? m.blocked : ["no focusable control in main"]);
    report.expect(`${ctx}:hit-boxes (${m.controls} controls)`, "every control in main has a hit box of at least 44×44", m.small);
  });
}

/* A sticky header and a fixed tab bar; `clear` is the page's scroll padding. */
const page = ({ clear = "56px 0 64px", extra = "", last = '<button class="last" style="width:100%;height:48px">Gửi</button>' } = {}) => (url) =>
  fixturePage(
    `${FIXTURE_AUTH}<header style="position:sticky;top:0;height:56px;background:#222">Yaobet</header>
    <main><h1>${url.pathname}</h1><a href="/a" style="display:inline-block;padding:12px 16px">Nhận ngay</a>
      <div style="height:1200px"></div>${extra}${last}<div style="height:20px"></div></main>
    <footer style="height:300px">Chân trang</footer>
    <nav style="position:fixed;left:0;right:0;bottom:0;height:56px;background:#222">tab</nav>`,
    { head: clear ? `<style>html{scroll-padding:${clear}}</style>` : "" },
  );

const FIELD = '<input class="q" id="q" aria-label="Tìm" style="display:block;width:200px;height:25px;padding:0;border:0;box-sizing:border-box">';
const LABELLED = `<label class="search" style="display:flex;align-items:center;min-height:44px">${FIELD}</label>`;
const LABEL_FOR = `<div style="min-height:44px">${FIELD}</div><label for="q" style="display:block;min-height:44px">Tìm trò chơi</label>`;
const SMALL_LABEL = (gap) => `<label for="q" style="display:block;height:20px;margin-bottom:${gap}px">Tìm</label>${FIELD}`;
const LABEL_44 = `${FIELD}<div style="height:16px"></div><label for="q" style="display:block;width:44px;height:44px">Tìm</label>`;

const routes = ["/", "/vip"];
await mainSite(
  "REACH-ROUTES",
  check,
  [
    { label: "a last control kept clear of the bars by scroll padding passes", setup: served(page(), { routes, settleMs: 40 }), expect: "pass" },
    { label: "a tab bar the page does not clear is caught", setup: served(page({ clear: "56px 0 0" }), { routes, settleMs: 40 }), expect: /\/vip:375x640:guest:last .*block: "end".*got nav/ },
    { label: "a floating button over the last control is caught", setup: served(page({ extra: '<button class="fab" style="position:fixed;left:0;right:0;bottom:56px;height:120px">nổi</button>' }), { routes, settleMs: 40 }), expect: /\/:375x640:member:last .*got button\.fab/ },
    { label: "a 24×24 control in main is caught", setup: served(page({ extra: '<button class="tiny" style="width:24px;height:24px;padding:0">x</button>' }), { routes, settleMs: 40 }), expect: /\/vip:375x640:member:hit-boxes .*button\.tiny.*24×24/ },
    { label: "a 25 px field inside a 44 px label passes (the label focuses it)", setup: served(page({ extra: LABELLED }), { routes, settleMs: 40 }), expect: "pass" },
    { label: "a 25 px field labelled by label[for] passes", setup: served(page({ extra: LABEL_FOR }), { routes, settleMs: 40 }), expect: "pass" },
    { label: "the same 25 px field with no label is caught", setup: served(page({ extra: `<div style="min-height:44px">${FIELD}</div>` }), { routes, settleMs: 40 }), expect: /\/:375x640:guest:hit-boxes .*input\.q.*200×25/ },
    { label: "a 25 px field with a 20 px label[for] 8 px above it is caught (boxes are not merged)", setup: served(page({ extra: SMALL_LABEL(8) }), { routes, settleMs: 40 }), expect: /\/:375x640:guest:hit-boxes .*input\.q.*200×25/ },
    { label: "a 25 px field with a 20 px label[for] 300 px away is caught", setup: served(page({ extra: SMALL_LABEL(300) }), { routes, settleMs: 40 }), expect: /\/vip:375x640:member:hit-boxes .*input\.q.*200×25/ },
    { label: "a 25 px field with a separate 44×44 label[for] passes (the label is a tap target)", setup: served(page({ extra: LABEL_44 }), { routes, settleMs: 40 }), expect: "pass" },
  ],
  { prepare: (o) => ({ routes: resolveRoutes("REACH-ROUTES", o.routes) }) },
);
