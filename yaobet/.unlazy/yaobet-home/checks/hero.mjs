#!/usr/bin/env node
/* Gate H15: the hero slider, `live=1`, at 1440.
 *   - slide 1 art is loaded eagerly when the slide has art: its image carries
 *     `loading="eager"`. With no image in slide 1 the clause cannot be judged:
 *     it is printed as a `Skip:` line and named in the last line as not
 *     verifiable, never as passed;
 *   - at rest, the next slide peeks on the right and nothing peeks on the
 *     left, measured on slide 1 and on a middle slide;
 *   - the arrows move the index by one each way;
 *   - a tab moves the index to its slide;
 *   - the progress bar moves with the index: the one running animation of the
 *     tab strip sits in the selected tab, before and after a move;
 *   - autoplay advances by one after a hold, and from the last slide it wraps
 *     to the first while the track keeps moving forward (no rewind across the
 *     slides).
 * The index is the position of the `[role="tab"][aria-selected="true"]`. A
 * peek is the width of a neighbouring slide left visible by the track's clip.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/hero.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/hero.mjs --self-test */

import { MOTION_HELPERS, fixturePage, mainRendered, openHome, standClear, widthsNamed } from "./_lib/core.mjs";

const TIMING = { hold: 6000, slide: 750 };
const HERO = '[data-section="hero"]';

const state = () => {
  const yb = window.__yb;
  const hero = document.querySelector('[data-section="hero"]');
  if (!hero) return null;
  const slides = [...hero.querySelectorAll('[aria-roledescription="slide"]')];
  const tabs = [...hero.querySelectorAll('[role="tab"]')];
  const arrows = [...hero.querySelectorAll("button")].filter((b) => b.getAttribute("role") !== "tab" && !b.hasAttribute("aria-pressed") && yb.shown(b));
  const first = slides[0];
  const img = first?.querySelector("img");
  const index = yb.heroIndex();
  /* peeks: how much of a neighbouring slide shows beside the active one */
  const active = slides[index];
  let peek = null;
  if (active) {
    const clip = yb.clipBox(active.parentElement);
    const a = active.getBoundingClientRect();
    const boxes = [...active.parentElement.children].filter((s) => s !== active).map((s) => s.getBoundingClientRect());
    const seen = (r) => Math.max(0, Math.min(r.right, clip.right) - Math.max(r.left, clip.left));
    peek = {
      left: yb.px(Math.max(0, ...boxes.filter((r) => r.right <= a.left + 1).map(seen))),
      right: yb.px(Math.max(0, ...boxes.filter((r) => r.left >= a.right - 1).map(seen))),
    };
  }
  const running = tabs.map((t) => t.getAnimations({ subtree: true }).filter((an) => an.playState === "running").length);
  return {
    slides: slides.length,
    tabs: tabs.length,
    arrows: arrows.map((b) => yb.name(b)),
    index,
    firstImg: img ? { loading: img.getAttribute("loading"), priority: img.getAttribute("fetchpriority") } : null,
    peek,
    running,
  };
};

/* Samples the track's left edge every frame, until the index has been 0 for
 * `tail` ms or `max` ms have passed. */
const trackSamples = ({ max, tail }) =>
  new Promise((resolve) => {
    const slide = document.querySelector('[data-section="hero"] [aria-roledescription="slide"]');
    const track = slide.parentElement;
    const out = [];
    const start = performance.now();
    let wrappedAt = null;
    const step = () => {
      const now = performance.now();
      const i = window.__yb.heroIndex();
      out.push({ x: Math.round(track.getBoundingClientRect().left * 10) / 10, i });
      if (i === 0 && wrappedAt === null) wrappedAt = now;
      if ((wrappedAt !== null && now - wrappedAt >= tail) || now - start >= max) resolve({ samples: out, wrapped: wrappedAt !== null });
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

/* Resolves with the first index that differs from `from`, or `from` after `ms`. */
const nextIndex = (page, from, ms) =>
  page
    .waitForFunction((was) => window.__yb.heroIndex() !== was, from, { timeout: ms, polling: 50 })
    .then(() => page.evaluate(() => window.__yb.heroIndex()))
    .catch(() => from);

async function check({ browser, base, report, timing = TIMING }) {
  const [vp] = widthsNamed("1440");
  const { page, ctx } = await openHome(browser, base, vp, { live: 1, init: { content: MOTION_HELPERS } });
  const settle = () => page.waitForTimeout(timing.slide + 250);
  const index = () => page.evaluate(() => window.__yb.heroIndex());
  try {
    const s = await page.evaluate(state);
    if (!s || s.slides < 2 || s.tabs < 2) {
      report.fail("hero:present", "a hero with slides and tabs", s ? `${s.slides} slides, ${s.tabs} tabs` : "no [data-section=hero]");
      return;
    }
    const n = s.tabs;
    if (!s.firstImg) report.skip("hero:slide-1-eager", "no art in data");
    else report.expect("hero:slide-1-eager", 'the image of slide 1 has loading="eager"', s.firstImg.loading === "eager" ? [] : [`loading=${JSON.stringify(s.firstImg.loading)}`]);

    /* arrows */
    const arrows = page.locator(`${HERO} button:not([role="tab"]):not([aria-pressed]):visible`);
    const prev = arrows.nth(0);
    const next = arrows.nth(1);
    if (s.arrows.length !== 2) {
      report.fail("hero:arrows", "a previous and a next arrow", `buttons: ${s.arrows.join(", ") || "none"}`);
    } else {
      const from = await index();
      await next.click();
      await settle();
      const afterNext = await index();
      await prev.click();
      await settle();
      const afterPrev = await index();
      report.expect("hero:arrows", "next adds one, previous takes one off", afterNext === (from + 1) % n && afterPrev === from ? [] : [`from ${from}: next gave ${afterNext}, previous gave ${afterPrev}`]);
    }

    /* tabs */
    const target = n - 2;
    await page.locator(`${HERO} [role="tab"]`).nth(target).click();
    await settle();
    const afterTab = await index();
    report.expect("hero:tabs", `tab ${target + 1} selects slide ${target + 1}`, afterTab === target ? [] : [`index ${afterTab}`]);

    /* peeks at rest: slide 1 as loaded, and the middle slide the tab chose
     * (the pointer is still on the tab, which holds autoplay) */
    const mid = await page.evaluate(state);
    const rests = [s, mid].filter((x) => x.peek).map((x) => ({ at: `slide ${x.index + 1}`, ...x.peek }));
    report.expect("hero:peek-right", "the next slide peeks on the right at rest", rests.length < 2 ? ["peek not measurable"] : rests.filter((r) => r.right <= 0.5).map((r) => `${r.at}: right peek ${r.right} px`));
    report.expect("hero:no-left-peek", "no left peek at rest", rests.length < 2 ? ["peek not measurable"] : rests.filter((r) => r.left > 0.5).map((r) => `${r.at}: left peek ${r.left} px`));

    /* the progress bar follows the index */
    await standClear(page);
    await page.waitForTimeout(400);
    const p = await page.evaluate(state);
    const others = p.running.reduce((sum, c, i) => sum + (i === p.index ? 0 : c), 0);
    report.expect("hero:progress", "a running progress animation in the selected tab and in no other", p.running[p.index] > 0 && others === 0 ? [] : [`selected tab ${p.index + 1}; running animations per tab ${p.running.join(",")}`]);

    /* autoplay: one step, then the wrap from the last slide */
    const before = await index();
    const window_ = timing.hold + timing.slide + 1200;
    const stepped = await nextIndex(page, before, window_);
    report.expect("hero:autoplay", "the index advances by one after a hold", stepped === (before + 1) % n ? [] : [stepped === before ? `still ${before} after ${window_} ms` : `from ${before} to ${stepped}`]);

    await settle();
    await page.locator(`${HERO} [role="tab"]`).nth(n - 1).click();
    await standClear(page);
    await settle();
    const { samples, wrapped } = await page.evaluate(trackSamples, { max: timing.hold + timing.slide * 2 + 2500, tail: timing.slide + 300 });
    /* forward = the track's left edge falls; a rewind shows as many frames of it rising */
    let falls = 0;
    let rises = 0;
    for (let k = 1; k < samples.length; k++) {
      const d = samples[k].x - samples[k - 1].x;
      if (d < -0.5) falls++;
      else if (d > 0.5) rises++;
    }
    const problems = [];
    if (!wrapped) problems.push(`index ${samples.at(-1).i + 1} of ${n} after the last slide's hold`);
    if (falls < 3) problems.push(`track moved forward on ${falls} frames`);
    if (rises > 1) problems.push(`track moved backward on ${rises} frames`);
    report.expect("hero:wrap", `slide ${n} wraps to slide 1 moving forward`, problems);
  } finally {
    await ctx.close();
  }
}

/* Fixture: five slides and a copy of the first on a translated track, fast timers. */
const FAST = { hold: 700, slide: 150 };
const fixture = ({ art = "eager", clip = 440, offset = 0, rewind = false, deadArrow = false, barOn = "selected", autoplay = true } = {}) => () =>
  fixturePage(
    `<header style="height:40px">Yaobet</header><section data-section="hero" id="hero"><div class="clip"><div class="track">${[1, 2, 3, 4, 5, 1].map((k, i) => `<div class="slide"${i < 5 ? ' aria-roledescription="slide"' : ' aria-hidden="true"'}>${k === 1 && art !== "none" ? `<img alt="" loading="${i === 0 ? art : "lazy"}" width="10" height="10" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">` : ""}Trang ${k}</div>`).join("")}</div></div>
      <button aria-label="Trang trình chiếu trước" id="prev">‹</button><button aria-label="Trang trình chiếu sau" id="next">›</button>
      <div role="tablist">${[0, 1, 2, 3, 4].map((i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}"><span class="bar"><span class="fill"></span></span>Trang ${i + 1}</button>`).join("")}</div>
      <button aria-pressed="false" aria-label="Tạm dừng chuyển động: trình chiếu">‖</button></section>
    <script>(() => {
      const HOLD = ${FAST.hold}, SLIDE = ${FAST.slide}, N = 5;
      const track = document.querySelector(".track"), tabs = [...document.querySelectorAll("[role=tab]")];
      let index = 0, pos = 0, timer, over = false;
      const hero = document.getElementById("hero");
      const arm = () => { clearTimeout(timer); if (${autoplay} && !over) timer = setTimeout(() => go(index + 1), HOLD); };
      hero.onmouseenter = () => { over = true; clearTimeout(timer); };
      hero.onmouseleave = () => { over = false; arm(); };
      const place = (to, animate) => { pos = to; track.style.transition = animate ? "transform " + SLIDE + "ms linear" : "none"; track.style.transform = "translateX(" + (${offset} - to * 400) + "px)"; };
      const show = (i) => {
        index = i;
        tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.classList.toggle("on", ${barOn === "selected" ? "k === i" : "k === 0"}); });
        arm();
      };
      const go = (to) => {
        if (to >= N) {
          if (${rewind}) { place(0, true); show(0); return; }
          place(N, true); show(0); setTimeout(() => { if (pos === N) place(0, false); }, SLIDE + 20); return;
        }
        if (to < 0) to = N - 1;
        place(to, true); show(to);
      };
      document.getElementById("next").onclick = () => { ${deadArrow ? "" : "go(index + 1);"} };
      document.getElementById("prev").onclick = () => go(index - 1);
      tabs.forEach((t) => (t.onclick = () => go(Number(t.dataset.i))));
      show(0);
    })();</script>`,
    { head: `<style>.clip{width:${clip}px;overflow:hidden}.track{display:flex;width:2400px}.slide{flex:0 0 400px;height:120px}.bar{display:block;height:2px}.fill{display:block;height:2px;width:0;background:#fc0}.on .fill{animation:fill 5s linear forwards}@keyframes fill{to{width:100%}}</style>` },
  );
const fast = () => ({ timing: FAST });

await mainRendered("HERO", check, [
  { label: "eager art, a right peek only, working controls and a forward wrap pass", render: fixture(), setup: fast, expect: "pass", has: /^HERO OK 8\/8$/ },
  { label: "lazy art on slide 1 is caught", render: fixture({ art: "lazy" }), setup: fast, expect: /hero:slide-1-eager .*lazy/ },
  { label: "slide 1 with no art is reported as not verifiable, not as passed", render: fixture({ art: "none" }), setup: fast, expect: "pass", has: /^HERO OK 7\/7, 1 not verifiable$/ },
  { label: "the no-art run prints its Skip line", render: fixture({ art: "none" }), setup: fast, expect: "pass", has: /^Skip: hero:slide-1-eager \| no art in data$/ },
  { label: "a left peek at rest is caught", render: fixture({ offset: 20 }), setup: fast, expect: /hero:no-left-peek .*slide 4: left peek 20 px/ },
  { label: "a missing right peek is caught", render: fixture({ clip: 400 }), setup: fast, expect: /hero:peek-right .*right peek 0 px/ },
  { label: "a dead next arrow is caught", render: fixture({ deadArrow: true }), setup: fast, expect: /hero:arrows / },
  { label: "a progress bar that stays on tab 1 is caught", render: fixture({ barOn: "first" }), setup: fast, expect: /hero:progress / },
  { label: "no autoplay is caught", render: fixture({ autoplay: false }), setup: fast, expect: /hero:autoplay / },
  { label: "a wrap that rewinds across the slides is caught", render: fixture({ rewind: true }), setup: fast, expect: /hero:wrap .*backward/ },
]);
