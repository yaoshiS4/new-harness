#!/usr/bin/env node
/* Gate H19: reduced motion, `live=1`, at 1440, with
 * `prefers-reduced-motion: reduce` emulated.
 *
 * A region that is off screen stops by itself, so every moving region is
 * watched while it is in view. The moving regions are the hero, the match
 * carousel in the sports section and every section that holds a marquee
 * (`[data-marquee]`) or a feed (`[data-live="feed"]`). They are taken top to
 * bottom; regions that fit on one screen together share a stop, and the page
 * rests on each stop for the whole watch.
 *   - no running animation: at every stop `document.getAnimations()` is
 *     sampled twice a second for 15 s and never holds one whose play state
 *     is "running";
 *   - no autoplay advance: the hero index and the match-carousel index are
 *     the same after the 15 s of their own stop, with pointer and focus off
 *     the page content;
 *   - the ticker is scrollable: the ticker section holds a box whose
 *     `overflow-x` is auto or scroll and whose content is wider than it.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/reduced-motion.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/reduced-motion.mjs --self-test */

import { MOTION_HELPERS, fixturePage, mainRendered, openHome, standClear, widthsNamed } from "./_lib/core.mjs";

const TIMING = { watch: 15000 };

/* The stops: moving regions top to bottom, grouped while a group fits in
 * four fifths of the screen (the rest is left to the sticky header). */
const plan = () => {
  const keys = new Set(["hero", "sports"]);
  for (const el of document.querySelectorAll('[data-marquee], [data-live="feed"]')) {
    const key = el.closest("[data-section]")?.getAttribute("data-section");
    if (key) keys.add(key);
  }
  const found = [];
  const missing = [];
  for (const key of keys) {
    const root = document.querySelector(`[data-section="${key}"]`);
    if (!root || !window.__yb.shown(root)) {
      missing.push(key);
      continue;
    }
    const r = root.getBoundingClientRect();
    found.push({ key, top: r.top + scrollY, bottom: r.bottom + scrollY });
  }
  found.sort((a, b) => a.top - b.top);
  const stops = [];
  for (const region of found) {
    const last = stops.at(-1);
    if (last && Math.max(last.bottom, region.bottom) - last.top <= innerHeight * 0.8) {
      last.keys.push(region.key);
      last.bottom = Math.max(last.bottom, region.bottom);
    } else stops.push({ keys: [region.key], top: region.top, bottom: region.bottom });
  }
  return { stops, missing };
};

/* Rests on one stop and watches it. */
const watch = ({ ms, stop }) =>
  new Promise((resolve) => {
    const yb = window.__yb;
    scrollTo({ top: Math.max(0, stop.top - (innerHeight - (stop.bottom - stop.top)) / 2), behavior: "instant" });
    const inView = () =>
      stop.keys.filter((key) => {
        const r = document.querySelector(`[data-section="${key}"]`)?.getBoundingClientRect();
        return !r || r.bottom <= 0 || r.top >= innerHeight || Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < Math.min(r.height, innerHeight) / 2;
      });
    const start = performance.now();
    const index = () => ({ hero: stop.keys.includes("hero") ? yb.heroIndex() : null, sports: stop.keys.includes("sports") ? yb.matchIndex() : null });
    let first = null;
    const running = new Map();
    const sample = () => {
      for (const a of document.getAnimations()) {
        if (a.playState !== "running") continue;
        const target = a.effect?.target;
        if (target && yb.isDev(target)) continue;
        const key = `${a.animationName || a.transitionProperty || "animation"} on ${target ? yb.desc(target) : "?"}`;
        running.set(key, (running.get(key) ?? 0) + 1);
      }
    };
    /* two frames for the scroll and the observers that follow it */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        first = index();
        const away = inView();
        sample();
        const timer = setInterval(() => {
          sample();
          if (performance.now() - start < ms) return;
          clearInterval(timer);
          const ticker = stop.keys.includes("ticker") ? document.querySelector('[data-section="ticker"]') : null;
          const scrollers = ticker ? [ticker, ...ticker.querySelectorAll("*")].filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowX)) : [];
          resolve({
            first,
            last: index(),
            away: [...new Set([...away, ...inView()])],
            running: [...running].map(([k, n]) => `${k} (${n} samples)`),
            ticker: !!ticker,
            scrollable: scrollers.some((el) => el.scrollWidth > el.clientWidth + 1),
            scrollers: scrollers.map((el) => `${yb.desc(el)} ${el.scrollWidth}/${el.clientWidth}`),
            reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          });
        }, 500);
      }),
    );
  });

async function check({ browser, base, report, timing = TIMING }) {
  const [vp] = widthsNamed("1440");
  const { page, ctx } = await openHome(browser, base, vp, { live: 1, reducedMotion: true, init: { content: MOTION_HELPERS } });
  try {
    if (!(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches))) {
      report.fail("reduced-motion:emulated", "prefers-reduced-motion: reduce in the page", "not matched");
      return;
    }
    const { stops, missing } = await page.evaluate(plan);
    const running = [];
    const moved = [];
    const away = [];
    let ticker = null;
    for (const key of ["hero", "sports"]) if (missing.includes(key)) moved.push(`${key === "hero" ? "hero" : "match carousel"} index not found`);
    for (const stop of stops) {
      await standClear(page);
      const m = await page.evaluate(watch, { ms: timing.watch, stop });
      const at = stop.keys.join(" + ");
      away.push(...m.away.map((key) => `${key} not in view at its stop`));
      running.push(...m.running.map((r) => `${r} with ${at} in view`));
      if (m.first.hero !== null) {
        if (m.first.hero < 0) moved.push("hero index not found");
        else if (m.first.hero !== m.last.hero) moved.push(`hero ${m.first.hero + 1} → ${m.last.hero + 1}`);
      }
      if (m.first.sports !== null) {
        if (m.first.sports < 0) moved.push("match carousel index not found");
        else if (m.first.sports !== m.last.sports) moved.push(`match carousel ${m.first.sports + 1} → ${m.last.sports + 1}`);
      }
      if (m.ticker) ticker = m;
    }
    report.expect(`reduced-motion:regions (${stops.map((s) => s.keys.join(" + ")).join(", ")})`, "each moving region in view for its watch", away);
    report.expect("reduced-motion:animations", `no running animation over ${timing.watch} ms at each stop`, running);
    report.expect("reduced-motion:autoplay", `no autoplay advance in ${timing.watch} ms in view`, moved);
    report.expect("reduced-motion:ticker", "the ticker is scrollable", !ticker ? ["no ticker section"] : ticker.scrollable ? [] : [ticker.scrollers.length ? `no overflow: ${ticker.scrollers.join(", ")}` : "no box with overflow-x auto or scroll"]);
  } finally {
    await ctx.close();
  }
}

/* Fixture: a page that honours the preference, with switches to break it.
 * The match carousel and the partner band sit below the fold and, like the
 * app's, only move while they are on screen. */
const FAST = { watch: 1600 };
const fixture = ({ pulse = false, autoplay = false, tickerOverflow = "auto", matchAutoplay = false, bandRuns = false } = {}) => () =>
  fixturePage(
    `<section data-section="hero"><div role="tablist">${[0, 1, 2, 3, 4].map((i) => `<button role="tab" aria-selected="${i === 0}">Trang ${i + 1}</button>`).join("")}</div></section>
    <section data-section="ticker"><div class="track" data-marquee><span class="run">vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng vừa thắng</span></div><i class="dot"></i></section>
    <div style="height:1400px"></div>
    <section data-section="sports" id="sports" style="height:300px"><div>${[0, 1, 2, 3, 4].map((i) => `<button${i === 0 ? ' aria-current="true"' : ""} aria-label="Trận ${i + 1} / 5"></button>`).join("")}</div></section>
    <div style="height:1400px"></div>
    <section data-section="partners" id="partners" style="height:120px"><div data-marquee class="band">đối tác</div></section>
    <script>(() => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const onScreen = (el, fn) => new IntersectionObserver(([entry]) => fn(entry.isIntersecting)).observe(el);
      onScreen(document.getElementById("partners"), (on) => document.getElementById("partners").classList.toggle("on", on));
      if (!reduce || ${matchAutoplay}) {
        const dots = [...document.querySelectorAll("#sports button")];
        let m = 0, timer = null;
        const step = () => { dots[m].removeAttribute("aria-current"); m = (m + 1) % 5; dots[m].setAttribute("aria-current", "true"); };
        onScreen(document.getElementById("sports"), (on) => { clearInterval(timer); timer = on ? setInterval(step, 400) : null; });
      }
      if (reduce && !${autoplay}) return;
      const tabs = [...document.querySelectorAll("[role=tab]")];
      let h = 0;
      setInterval(() => { tabs[h].setAttribute("aria-selected", "false"); h = (h + 1) % 5; tabs[h].setAttribute("aria-selected", "true"); }, 500);
    })();</script>`,
    {
      head: `<style>.track{white-space:nowrap;overflow:hidden;width:600px}.run{display:inline-block;animation:run 9s linear infinite}.dot{display:block;width:8px;height:8px;animation:pulse 1s infinite}
      .on .band{animation:band 9s linear infinite}
      @keyframes run{to{transform:translateX(-50%)}}@keyframes pulse{50%{opacity:.4}}@keyframes band{to{transform:translateX(-40px)}}
      @media (prefers-reduced-motion: reduce){.run{animation:none}.track{overflow-x:${tickerOverflow}}${pulse ? "" : ".dot{animation:none}"}${bandRuns ? "" : ".on .band{animation:none}"}}</style>`,
    },
  );
const fast = () => ({ timing: FAST });

await mainRendered("REDUCED-MOTION", check, [
  { label: "a still page with a scrollable ticker passes", render: fixture(), setup: fast, expect: "pass", has: /^OK reduced-motion:regions \(hero \+ ticker, sports, partners\)$/ },
  { label: "a pulse that keeps running is caught", render: fixture({ pulse: true }), setup: fast, expect: /reduced-motion:animations .*pulse/ },
  { label: "autoplay that keeps advancing is caught", render: fixture({ autoplay: true }), setup: fast, expect: /reduced-motion:autoplay .*hero/ },
  { label: "a ticker that is clipped instead of scrollable is caught", render: fixture({ tickerOverflow: "hidden" }), setup: fast, expect: /reduced-motion:ticker / },
  { label: "a match carousel below the fold that advances once in view is caught", render: fixture({ matchAutoplay: true }), setup: fast, expect: /reduced-motion:autoplay .*match carousel/ },
  { label: "a partner band below the fold that runs once in view is caught", render: fixture({ bandRuns: true }), setup: fast, expect: /reduced-motion:animations .*band on .* with partners in view/ },
]);
