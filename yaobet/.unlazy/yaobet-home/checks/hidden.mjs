#!/usr/bin/env node
/* Gate H18: a hidden tab, `live=1`, at 1440. With `visibilityState` hidden, no
 * `[data-live]` text changes, no slide advances and no interval fires.
 *
 * The tab is hidden by overriding `document.visibilityState` and
 * `document.hidden` and dispatching `visibilitychange`.
 *
 * How long it stays hidden: the gate's 5 s, or the longest hold on the page
 * plus a margin when that is longer, so that a timer armed just before the tab
 * was hidden has the time to fire once. The longest hold is measured while
 * the tab is visible: the time between two advances of the hero and of the
 * match carousel, each in view, and the longest delay of any timer the page
 * armed (delays over the cap are left out and named in a note).
 *
 * A carousel that is off screen stops by itself, so the tab is hidden once
 * with the hero in view and once with the match carousel in view, each time
 * right after an advance, when its next timer is freshly armed.
 *   - the slide index read when the tab is hidden is the same at the end:
 *     one advance fails;
 *   - no `[data-live]` text changes: the texts are compared, and a mutation
 *     observer counts every text or child change inside a `[data-live]` node.
 *     One second is left for pending callbacks to drain before both start;
 *   - no interval fires: "interval" covers `setInterval` callbacks and any
 *     `setTimeout` chain, that is a timeout armed from one place that fires
 *     twice or more in the window; a single one-shot timeout is not an
 *     interval.
 * The check first proves the page is live: a `[data-live]` text must change
 * and both carousels must advance while the tab is visible.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/hidden.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/hidden.mjs --self-test */

import { MOTION_HELPERS, fixturePage, mainRendered, openHome, standClear, widthsNamed } from "./_lib/core.mjs";

/* `hidden` is the gate's 5 s; `margin` is added to the longest hold;
 * `advanceCap` bounds the wait for one advance and the holds that count. */
const TIMING = { live: 4000, drain: 1000, hidden: 5000, margin: 2000, advanceCap: 30000, poll: 100 };

const REGIONS = [
  { key: "hero", name: "hero" },
  { key: "sports", name: "match carousel" },
];

/* Wraps the timer functions before any page script runs. */
const TIMER_LOG = () => {
  const log = (window.__timers = { on: false, fires: [], arms: [] });
  for (const kind of ["setInterval", "setTimeout"]) {
    const original = window[kind];
    window[kind] = function (fn, ms, ...rest) {
      if (typeof fn !== "function") return original.call(this, fn, ms, ...rest);
      if (!document.hidden) log.arms.push(Number(ms) || 0);
      const site = (new Error().stack ?? "").split("\n").slice(2, 4).map((l) => l.trim().replace(/^at /, "").replace(/https?:\/\/[^/]+/, "").replace(/\?[^:)]*/, "")).join(" < ");
      return original.call(this, function (...args) {
        if (log.on) log.fires.push({ kind, site });
        return fn.apply(this, args);
      }, ms, ...rest);
    };
  }
};

const texts = () => [...document.querySelectorAll("[data-live]")].map((el) => ({ kind: el.getAttribute("data-live"), text: el.textContent, desc: window.__yb.desc(el) }));
const changed = (a, b) =>
  a.flatMap((x, i) => (b[i] && b[i].text === x.text ? [] : [`${x.desc} [data-live="${x.kind}"] ${JSON.stringify(x.text.slice(0, 24))} → ${JSON.stringify((b[i]?.text ?? "gone").slice(0, 24))}`]));

const indexOf = (key) => (key === "hero" ? window.__yb.heroIndex() : window.__yb.matchIndex());
const bring = (key) => document.querySelector(`[data-section="${key}"]`)?.scrollIntoView({ block: "center", behavior: "instant" });

/* Hides or shows the tab; returns the slide index of `key` at that moment. */
const setHidden = ({ hidden, key }) => {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (hidden ? "hidden" : "visible") });
  Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event("visibilitychange"));
  return key === "hero" ? window.__yb.heroIndex() : key === "sports" ? window.__yb.matchIndex() : null;
};

/* Starts the window: timer log on, and an observer on [data-live] content. */
const startWindow = () => {
  const yb = window.__yb;
  window.__timers.fires.length = 0;
  window.__timers.on = true;
  const seen = (window.__liveSeen = new Map());
  window.__liveWatch = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      const live = el?.closest("[data-live]");
      if (!live || yb.isDev(live)) continue;
      const key = `${yb.desc(live)} [data-live="${live.getAttribute("data-live")}"]`;
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
  });
  window.__liveWatch.observe(document.body, { subtree: true, childList: true, characterData: true });
};
const endWindow = () => {
  window.__timers.on = false;
  window.__liveWatch.disconnect();
  return { fires: window.__timers.fires.slice(), mutated: [...window.__liveSeen].map(([k, n]) => `${k} changed ${n}×`) };
};

/* Waits for the slide index of `key` to change; the time it took, or null. */
async function advance(page, key, timing) {
  const first = await page.evaluate(indexOf, key);
  if (first < 0) return null;
  const t0 = Date.now();
  while (Date.now() - t0 < timing.advanceCap) {
    await page.waitForTimeout(timing.poll);
    if ((await page.evaluate(indexOf, key)) !== first) return Date.now() - t0;
  }
  return null;
}

async function check({ browser, base, report, timing = TIMING }) {
  const [vp] = widthsNamed("1440");
  const { page, ctx } = await openHome(browser, base, vp, { live: 1, init: [TIMER_LOG, { content: MOTION_HELPERS }] });
  try {
    const t0 = await page.evaluate(texts);
    if (t0.length === 0) {
      report.fail("hidden:live-nodes", "[data-live] nodes on the page", "none");
      return;
    }
    await page.waitForTimeout(timing.live);
    const t1 = await page.evaluate(texts);
    report.expect("hidden:live-while-visible", `a [data-live] text changes within ${timing.live} ms while the tab is visible`, changed(t0, t1).length > 0 ? [] : ["nothing changed, so the hidden run would prove nothing"]);

    /* the holds, measured while visible: the time between two advances */
    const holds = {};
    for (const { key, name } of REGIONS) {
      await page.evaluate(bring, key);
      await standClear(page);
      const hold = (await advance(page, key, timing)) === null ? null : await advance(page, key, timing);
      if (hold !== null) holds[key] = hold;
      report.expect(`hidden:${key}:advances-while-visible`, `the ${name} advances twice in view while the tab is visible`, hold !== null ? [] : ["no advance, so the hidden run would prove nothing for it"]);
    }
    const arms = await page.evaluate(() => window.__timers.arms.slice());
    const over = [...new Set(arms.filter((ms) => ms > timing.advanceCap))];
    const longest = Math.max(0, ...Object.values(holds), ...arms.filter((ms) => ms <= timing.advanceCap));
    const window = Math.max(timing.hidden, Math.ceil(longest) + timing.margin);
    report.note(`hidden: holds ${REGIONS.map((r) => `${r.name} ${holds[r.key] ?? "none"} ms`).join(", ")}; longest timer armed ${Math.max(0, ...arms.filter((ms) => ms <= timing.advanceCap))} ms${over.length ? `, left out over the cap: ${over.join(", ")} ms` : ""}; hidden for ${window} ms after the drain`);

    const text = [];
    const intervals = [];
    const phases = REGIONS.filter((r) => holds[r.key] !== undefined);
    for (const phase of phases.length ? phases : [{ key: null, name: "page top" }]) {
      if (phase.key) {
        await page.evaluate(bring, phase.key);
        await standClear(page);
        await advance(page, phase.key, timing);
      }
      const at = `with the ${phase.name} in view`;
      const i0 = await page.evaluate(setHidden, { hidden: true, key: phase.key });
      await page.waitForTimeout(timing.drain);
      const h0 = await page.evaluate(startWindow).then(() => page.evaluate(texts));
      await page.waitForTimeout(window);
      const { fires, mutated } = await page.evaluate(endWindow);
      const h1 = await page.evaluate(texts);
      const i1 = phase.key ? await page.evaluate(indexOf, phase.key) : null;
      await page.evaluate(setHidden, { hidden: false, key: null });
      await page.waitForTimeout(timing.drain);

      if (phase.key) report.expect(`hidden:${phase.key}:index`, `the slide index of the ${phase.name} is unchanged ${timing.drain + window} ms after the tab was hidden`, i0 === i1 && i0 >= 0 ? [] : [`index ${i0} → ${i1}`]);
      const moved = h1.length !== h0.length ? [`${h0.length} nodes became ${h1.length}`] : changed(h0, h1);
      text.push(...[...moved, ...(moved.length ? [] : mutated)].map((p) => `${p} (${at})`));
      const bySite = new Map();
      for (const f of fires) {
        const key = `${f.kind} ${f.site}`;
        bySite.set(key, { kind: f.kind, n: (bySite.get(key)?.n ?? 0) + 1 });
      }
      intervals.push(...[...bySite].filter(([, v]) => v.kind === "setInterval" || v.n >= 2).map(([site, v]) => `${v.n}× ${site} (${at})`));
    }
    report.expect("hidden:text", `no [data-live] text changes in ${window} ms hidden`, text);
    report.expect("hidden:intervals", `no interval fires in ${window} ms hidden`, intervals);
  } finally {
    await ctx.close();
  }
}

/* Fixture: a clock leaf on a timeout chain, a hero at the top and a match
 * carousel below the fold, each on its own timeout chain; all stop when
 * hidden, and the match carousel also stops off screen.
 *   stops         false: the clock keeps ticking when hidden
 *   strayInterval a setInterval that never stops
 *   tick          false: the clock never ticks
 *   lateAdvance   the carousel whose pending timeout is not cleared when the
 *                 tab is hidden: it advances once, then stops
 *   lateText      a [data-live] text on a long hold that changes once after
 *                 the tab is hidden */
const FAST = { live: 700, drain: 300, hidden: 1200, margin: 300, advanceCap: 4000, poll: 40 };
const fixture = ({ stops = true, strayInterval = false, tick = true, lateAdvance = "", lateText = false } = {}) => () =>
  fixturePage(`<section data-section="promos"><span data-live="countdown" id="c">10</span><span data-live="number">1.000</span><span data-live="number" id="round">ván 1</span></section>
    <section data-section="hero" id="hero"><div role="tablist">${[0, 1, 2, 3, 4].map((i) => `<button role="tab" aria-selected="${i === 0}">Trang ${i + 1}</button>`).join("")}</div></section>
    <div style="height:1400px"></div>
    <section data-section="sports" id="sports" style="height:200px"><div>${[0, 1, 2, 3, 4].map((i) => `<button${i === 0 ? ' aria-current="true"' : ""} aria-label="Trận ${i + 1} / 5"></button>`).join("")}</div></section>
    <div style="height:900px"></div>
    <script>(() => {
      const el = document.getElementById("c");
      let n = 100, timer = null;
      const arm = () => { if (timer !== null || (${stops} && document.hidden) || !${tick}) return; timer = setTimeout(() => { timer = null; el.textContent = String(--n); arm(); }, 200); };
      document.addEventListener("visibilitychange", () => { if (document.hidden && ${stops}) { clearTimeout(timer); timer = null; } else arm(); });
      arm();
      if (${strayInterval}) setInterval(() => { window.__noop = Date.now(); }, 300);

      /* a carousel: one timeout per hold, armed only while visible and on screen */
      const carousel = (id, step, late) => {
        let on = false, t = null;
        const go = () => { if (t !== null || !on || document.hidden) return; t = setTimeout(() => { t = null; step(); go(); }, 500); };
        new IntersectionObserver(([entry]) => { on = entry.isIntersecting; if (on) go(); else { clearTimeout(t); t = null; } }).observe(document.getElementById(id));
        document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); else if (!late) { clearTimeout(t); t = null; } });
      };
      const tabs = [...document.querySelectorAll("[role=tab]")], dots = [...document.querySelectorAll("#sports button")];
      let h = 0, m = 0;
      carousel("hero", () => { tabs[h].setAttribute("aria-selected", "false"); h = (h + 1) % 5; tabs[h].setAttribute("aria-selected", "true"); }, ${JSON.stringify(lateAdvance)} === "hero");
      carousel("sports", () => { dots[m].removeAttribute("aria-current"); m = (m + 1) % 5; dots[m].setAttribute("aria-current", "true"); }, ${JSON.stringify(lateAdvance)} === "sports");

      if (${lateText}) {
        /* a round on a 2 s hold; hiding the tab leaves one timeout of that hold armed */
        const round = document.getElementById("round");
        let k = 1, r = null;
        const next = () => { r = setTimeout(() => { round.textContent = "ván " + ++k; if (!document.hidden) next(); }, 2000); };
        document.addEventListener("visibilitychange", () => { clearTimeout(r); next(); });
        next();
      }
    })();</script>`);
const fast = () => ({ timing: FAST });

await mainRendered("HIDDEN", check, [
  { label: "a clock that stops when hidden passes", render: fixture(), setup: fast, expect: "pass" },
  { label: "a clock that keeps ticking when hidden is caught", render: fixture({ stops: false }), setup: fast, expect: /hidden:text .*data-live="countdown"/ },
  { label: "a timeout chain that keeps firing when hidden is caught", render: fixture({ stops: false }), setup: fast, expect: /hidden:intervals .*setTimeout/ },
  { label: "a stray setInterval that fires when hidden is caught", render: fixture({ strayInterval: true }), setup: fast, expect: /hidden:intervals .*setInterval/ },
  { label: "a page that never ticks is caught as proving nothing", render: fixture({ tick: false }), setup: fast, expect: /hidden:live-while-visible / },
  { label: "a hero that advances once after the tab is hidden is caught", render: fixture({ lateAdvance: "hero" }), setup: fast, expect: /hidden:hero:index .*index \d → \d/ },
  { label: "a match carousel below the fold that advances once after the tab is hidden is caught", render: fixture({ lateAdvance: "sports" }), setup: fast, expect: /hidden:sports:index .*index \d → \d/ },
  { label: "a text on a long hold that changes once after the tab is hidden is caught", render: fixture({ lateText: true }), setup: fast, expect: /hidden:text .*"ván \d+" → "ván \d+"/ },
]);
