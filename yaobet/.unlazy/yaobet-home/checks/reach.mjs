#!/usr/bin/env node
/* Gate H12: mobile reach at 360×640. `elementFromPoint` at the centre of each
 * odds button and each call to action must return it (or a node inside it),
 * so nothing fixed sits on top of it.
 *
 * Each target is probed in four places, because the fixed bars do not sit in
 * the middle of the screen: at the centre, at the bottom edge and at the
 * bottom right (where the tab bar and the dock are), and at the top (under
 * the sticky header). Every place is reached with `scrollIntoView`, which is
 * how the browser brings a focused control into view: a page that keeps room
 * for its bars (scroll padding, scroll margin, a bar that hides) moves the
 * target clear by itself and passes; a target left under a bar fails. The
 * bottom right also scrolls a rail or a carousel sideways, so its last column
 * is probed under the dock. A target that the page cannot scroll to an edge
 * is probed where it stops.
 *
 * Odds buttons are the `button[aria-pressed]` of a match card in the sports
 * section (favourite hearts are not odds). A call to action is a shown link or button whose class carries a
 * `cta` word (`hs-hero-cta`, `hp-card-cta`, `hn-cta`, …). Controls that are
 * inert, disabled or not painted are not targets.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/reach.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/reach.mjs --self-test */

import { fixtureAuthToggle, fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

const POSITIONS = [
  { name: "centre", block: "center", inline: "center" },
  { name: "bottom edge", block: "end", inline: "nearest" },
  { name: "bottom right", block: "end", inline: "end" },
  { name: "top", block: "start", inline: "nearest" },
];

/* The wait after each scroll, for chrome that reacts to scrolling. */
const TIMING = { settle: 450 };

async function measure({ positions, settleMs }) {
  const yb = window.__yb;
  const live = (el) =>
    yb.shown(el) && !yb.isDev(el) && !el.closest("[inert]") && !el.disabled && getComputedStyle(el).pointerEvents !== "none" && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const odds = [...document.querySelectorAll('[data-section="sports"] [data-card] button[aria-pressed]:not([aria-label^="Yêu thích"])')].filter(live);
  const ctas = [...document.querySelectorAll("a[href], button")].filter((el) => typeof el.className === "string" && /(^|[\s_-])cta([\s_-]|$)/.test(el.className) && live(el));
  const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, settleMs))));
  const blocked = Object.fromEntries(positions.map((p) => [p.name, []]));
  /* how far from the screen edge the page left the targets, per position */
  const gaps = Object.fromEntries(positions.map((p) => [p.name, []]));
  for (const el of [...odds, ...ctas]) {
    for (const p of positions) {
      el.scrollIntoView({ block: p.block, inline: p.inline, behavior: "instant" });
      await settle();
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) {
        blocked[p.name].push(`${yb.desc(el)}: centre ${Math.round(x)},${Math.round(y)} stays off screen`);
        continue;
      }
      if (p.block === "end") gaps[p.name].push(Math.round(innerHeight - r.bottom));
      if (p.block === "start") gaps[p.name].push(Math.round(r.top));
      const hit = document.elementFromPoint(x, y);
      if (hit !== el && !el.contains(hit)) blocked[p.name].push(`${yb.desc(el)} at ${Math.round(x)},${Math.round(y)}: got ${yb.desc(hit)}`);
    }
  }
  const root = getComputedStyle(document.documentElement);
  const least = (list) => (list.length ? Math.min(...list) : null);
  return {
    odds: odds.length,
    ctas: ctas.length,
    blocked,
    padding: `${root.scrollPaddingTop} top, ${root.scrollPaddingBottom} bottom`,
    least: Object.fromEntries(positions.map((p) => [p.name, least(gaps[p.name])])),
  };
}

async function check({ browser, base, report, timing = TIMING }) {
  const [vp] = widthsNamed("360");
  for (const auth of ["in", "out"]) {
    const { page, ctx } = await openHome(browser, base, vp, { auth });
    try {
      const m = await page.evaluate(measure, { positions: POSITIONS, settleMs: timing.settle });
      const id = `reach:360x640:${auth}`;
      report.expect(`${id}:targets`, "odds buttons and calls to action on the page", [...(m.odds ? [] : ["no odds button"]), ...(m.ctas ? [] : ["no call to action"])]);
      report.note(`${id}: scroll padding of the page ${m.padding}; nearest a target came to the bottom edge ${m.least["bottom edge"]} px, to the top ${m.least.top} px`);
      for (const p of POSITIONS) {
        const where = p.name === "centre" ? "" : ` at the ${p.name}`;
        report.expect(`${id}:reachable${where} (${m.odds} odds, ${m.ctas} calls to action)`, `elementFromPoint at the centre returns the control${p.name === "centre" ? "" : `, with the control brought to the ${p.name} of the screen`}`, m.blocked[p.name]);
      }
    } finally {
      await ctx.close();
    }
  }
}

/* Fixture: a sticky header and a fixed tab bar. `clear` is the scroll padding
 * that keeps a control brought to an edge out from under them. */
const fixture = ({ floating = "", cover = false, clear = "56px 0" } = {}) => () =>
  fixturePage(
    `${fixtureAuthToggle()}
    <header style="position:sticky;top:0;height:56px;background:#222">Yaobet</header>
    <section data-section="hero" style="height:900px"><a href="#" class="hs-hero-cta" style="display:inline-block;padding:12px">Nhận ngay</a></section>
    <section data-section="sports" style="height:500px"><div data-card style="position:relative"><button aria-pressed="false" style="width:80px;height:40px">1,00</button><button aria-pressed="false" style="width:80px;height:40px;float:right">2,00</button>${cover ? '<a href="#" class="stretch" style="position:absolute;inset:0">trận</a>' : ""}</div></section>
    <section data-section="mini-games" style="height:600px"><button class="hn-cta" style="width:100%;height:44px">Chơi ngay</button></section>
    <footer style="height:700px">Yaobet</footer>
    <nav style="position:fixed;left:0;right:0;bottom:0;height:56px;background:#222">tab</nav>${floating}`,
    { head: clear ? `<style>html{scroll-padding:${clear}}</style>` : "" },
  );

const fast = () => ({ timing: { settle: 40 } });

await mainRendered("REACH", check, [
  { label: "controls clear of the fixed bars pass", render: fixture(), setup: fast, expect: "pass" },
  { label: "a floating button over the screen centre is caught", render: fixture({ floating: '<button class="fab" style="position:fixed;left:0;right:0;top:35%;height:30%;width:100%">nổi</button>' }), setup: fast, expect: /reach:360x640:in:reachable .*got button\.fab/ },
  { label: "a stretched link over the odds buttons is caught", render: fixture({ cover: true }), setup: fast, expect: /reach:360x640:out:reachable .*got .*a\.stretch/ },
  { label: "a fixed button over the bottom right is caught", render: fixture({ floating: '<button class="fab" style="position:fixed;right:8px;bottom:64px;width:56px;height:56px">nổi</button>' }), setup: fast, expect: /reach:360x640:in:reachable at the bottom (edge|right) .*got button\.fab/ },
  { label: "a tab bar the page does not clear is caught", render: fixture({ clear: "56px 0 0" }), setup: fast, expect: /reach:360x640:in:reachable at the bottom edge .*got nav/ },
  { label: "a sticky header the page does not clear is caught", render: fixture({ clear: "0 0 56px" }), setup: fast, expect: /reach:360x640:out:reachable at the top .*got header/ },
]);
