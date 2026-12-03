#!/usr/bin/env node
/* No empty slots on any route (GATES S21), at 375 and 1440, guest and member:
 *   - no shown box of 40×40 px or more that holds no text, no image (`img`,
 *     `picture`, `video`, `canvas`, `iframe`), no `svg`, no `::before` or
 *     `::after` content and no background (fill, gradient or picture), in
 *     itself or in anything inside it; boxes inside `[data-state="loading"]`
 *     are left out, as are form fields and labelled controls (a control named
 *     by `aria-label` is a hit area, not a slot);
 *   - no rendered `<img>` with `naturalWidth` 0 once loaded. The page is
 *     scrolled to its end first, so lazy images get their chance to load; an
 *     image still loading after the wait is a `Skip:` line, counted as "not
 *     verifiable" in the last line.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/slots.mjs --routes <csv|all>
 *        node .unlazy/yaobet-site/checks/slots.mjs --self-test */

import http from "node:http";
import { AUTHS, BOTH, FIXTURE_AUTH, eachContext, fixturePage, mainSite, resolveRoutes, served } from "./_lib/site.mjs";

/* Scrolls the page down and back, so lazy images start loading, then waits for them. */
async function scrollThrough({ waitMs }) {
  const step = Math.max(200, innerHeight * 0.8);
  for (let y = 0; y < document.scrollingElement.scrollHeight; y += step) {
    scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  }
  scrollTo(0, 0);
  const until = Date.now() + waitMs;
  const pending = () => [...document.images].filter((i) => i.getClientRects().length && !i.complete);
  while (pending().length && Date.now() < until) await new Promise((r) => setTimeout(r, 100));
  return pending().length;
}

function measure() {
  const yb = window.__yb;
  const MIN = 40;
  const MEDIA = "img, picture, video, canvas, iframe, svg, object, embed";
  const FIELD = "input, textarea, select";
  const solid = (c) => !/^rgba?\(.*,\s*0\)$|^transparent$/.test(c) && !/\/\s*0\)$/.test(c);
  const paints = (el) => {
    const cs = getComputedStyle(el);
    if (cs.backgroundImage !== "none" || solid(cs.backgroundColor)) return true;
    for (const p of ["::before", "::after"]) {
      const ps = getComputedStyle(el, p);
      if (ps.content !== "none" && ps.content !== "normal" && ps.display !== "none") return true;
    }
    return false;
  };
  /* memo: does the element or anything inside it show content */
  const memo = new Map();
  const content = (el) => {
    if (memo.has(el)) return memo.get(el);
    let has = el.matches(MEDIA) || el.matches(FIELD) || paints(el);
    if (!has) for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { has = true; break; }
    if (!has) for (const c of el.children) if (content(c)) { has = true; break; }
    memo.set(el, has);
    return has;
  };
  const empty = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (yb.isDev(el) || el.closest('[data-state="loading"]') || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK|META)$/.test(el.tagName)) continue;
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    if (el.hasAttribute("aria-label") && el.matches(yb.INTERACTIVE)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < MIN || r.height < MIN || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (!content(el)) empty.push(`${yb.desc(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  const broken = [...document.images]
    .filter((i) => !yb.isDev(i) && i.getClientRects().length && i.complete && i.naturalWidth === 0)
    .map((i) => `${yb.desc(i)} src=${(i.currentSrc || i.getAttribute("src") || "").slice(0, 80)}`);
  return { empty, broken, images: document.images.length };
}

async function check({ browser, base, report, opts }) {
  await eachContext(browser, base, report, { routes: opts.routes, viewports: BOTH, auths: AUTHS, id: "slots" }, async (page, { ctx }) => {
    const pending = await page.evaluate(scrollThrough, { waitMs: opts.imageWait ?? 4000 });
    const m = await page.evaluate(measure);
    report.expect(`${ctx}:empty`, 'no shown 40×40 box without text, image, svg or background outside [data-state="loading"]', m.empty);
    report.expect(`${ctx}:images (${m.images} img)`, "no rendered <img> with naturalWidth 0", m.broken);
    if (pending) report.skip(`${ctx}:images-pending`, `${pending} rendered images still loading after the wait; not judged`);
  });
}

const page = (extra = {}) => (url) =>
  fixturePage(
    `${FIXTURE_AUTH}<main><h1>${url.pathname}</h1>
      <div class="card" style="width:120px;height:80px;background:#222">Thẻ</div>
      <div class="art" style="width:60px;height:60px"><svg width="40" height="40"><rect width="40" height="40"/></svg></div>
      <div class="icon" style="width:48px;height:48px;position:relative"><span style="position:absolute;inset:0;background:linear-gradient(#333,#444)"></span></div>
      <div data-state="loading"><div class="sk" style="width:200px;height:60px"></div></div>
      <a href="/x" aria-label="Mở thẻ" style="display:block;width:60px;height:60px"></a>
      <img alt="" width="48" height="48" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">
      ${extra[url.pathname] ?? ""}</main>`,
  );

/* A server that never answers: an image from it stays loading. */
const stalled = { base: "" };
const stall = async () => {
  const srv = http.createServer(() => {});
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  stalled.base = `http://127.0.0.1:${srv.address().port}`;
  return { cleanup: () => new Promise((r) => { srv.closeAllConnections?.(); srv.close(r); }) };
};
const lazyImage = () => `<div style="height:6000px;background:#111">bên dưới</div><img class="slow" loading="lazy" alt="" width="48" height="48" src="${stalled.base}/slow.png">`;

const routes = ["/", "/vip"];
await mainSite(
  "SLOTS",
  check,
  [
    { label: "boxes with text, svg, a painted child, a loading skeleton and a labelled link pass", setup: served(page(), { routes, imageWait: 500 }), expect: "pass" },
    { label: "an empty 60×60 box on /vip is caught", setup: served(page({ "/vip": '<div class="hole" style="width:60px;height:60px"></div>' }), { routes, imageWait: 500 }), expect: /\/vip:375:guest:empty .*div\.hole 60×60/ },
    { label: "an empty box that holds only an empty child is caught", setup: served(page({ "/": '<div class="shell" style="width:200px;height:100px"><span class="inner"></span></div>' }), { routes, imageWait: 500 }), expect: /\/:1440:member:empty .*div\.shell 200×100/ },
    { label: "a broken image is caught", setup: served(page({ "/vip": '<img class="broken" alt="" width="80" height="80" src="/missing.png">' }), { routes, imageWait: 500 }), expect: /\/vip:1440:guest:images .*img\.broken/ },
    { label: "an image still loading after the wait is not judged and is counted as not verifiable", setup: served((u) => page(u.pathname === "/vip" ? { "/vip": lazyImage() } : {})(u), { routes, imageWait: 500 }, stall), expect: "pass", has: /^SLOTS OK \d+\/\d+, 4 not verifiable$/ },
  ],
  { prepare: (o) => ({ routes: resolveRoutes("SLOTS", o.routes) }) },
);
