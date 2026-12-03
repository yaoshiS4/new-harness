#!/usr/bin/env node
/* Gate H16: the sports zone, `live=1`.
 *   - 3 matches show at 1024 and above (1024, 1440), 2 below (390, 768). A
 *     match is a `[data-card]` of the sports section that holds odds buttons
 *     (toggles other than the favourite heart of a provider tile);
 *   - the match carousel advances every 5 s: two advances in a row, by one
 *     each, 5 s apart (± 0.6 s), with pointer and focus off the page content;
 *   - selecting an odd adds one to the bet-slip count and deselecting it
 *     restores the count. The count is the number in the page's `[aria-live]`
 *     text (no number = 0).
 * The carousel index is the position of the `[aria-current="true"]` dot.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/sports.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/sports.mjs --self-test */

import { MOTION_HELPERS, fixturePage, mainRendered, openHome, standClear, widthsNamed } from "./_lib/core.mjs";

const TIMING = { every: 5000, tolerance: 600 };
/* an odds button: a toggle in a sports card that is not a favourite heart */
const ODD = '[data-section="sports"] [data-card] button[aria-pressed]:not([aria-label^="Yêu thích"])';

const matchCount = (odd) => {
  const yb = window.__yb;
  return new Set([...document.querySelectorAll(odd)].map((b) => b.closest("[data-card]")).filter(yb.shown)).size;
};

/* Time stamps of the first two index changes, or fewer after `max` ms. */
const advances = ({ max }) =>
  new Promise((resolve) => {
    const yb = window.__yb;
    const start = performance.now();
    let last = yb.matchIndex();
    const out = [];
    const timer = setInterval(() => {
      const now = performance.now() - start;
      const i = yb.matchIndex();
      if (i !== last) {
        out.push({ at: Math.round(now), from: last, to: i });
        last = i;
      }
      if (out.length >= 2 || now >= max) {
        clearInterval(timer);
        resolve({ changes: out, dots: document.querySelector('[data-section="sports"] [aria-current="true"]')?.parentElement.children.length ?? 0 });
      }
    }, 50);
  });

const slipCount = () => {
  const text = [...document.querySelectorAll("[aria-live]")].map((el) => el.textContent).join(" ");
  const m = text.match(/\d+/);
  return m ? Number(m[0]) : 0;
};

async function check({ browser, base, report, timing = TIMING }) {
  for (const vp of widthsNamed("390", "768", "1024", "1440")) {
    const { page, ctx } = await openHome(browser, base, vp, { live: 1, init: { content: MOTION_HELPERS } });
    try {
      const want = vp.width >= 1024 ? 3 : 2;
      const got = await page.evaluate(matchCount, ODD);
      report.expect(`sports:${vp.name}:matches`, `${want} matches shown`, got === want ? [] : [`${got} shown`]);
      if (vp.name !== "1440") continue;

      await page.locator('[data-section="sports"]').scrollIntoViewIfNeeded();
      await page.evaluate(() => document.querySelector('[data-section="sports"]').scrollIntoView({ block: "center", behavior: "instant" }));
      await standClear(page);
      const a = await page.evaluate(advances, { max: timing.every * 2 + timing.tolerance + 1500 });
      const problems = [];
      if (a.dots < 2) problems.push("no carousel dots with aria-current");
      else if (a.changes.length < 2) problems.push(`${a.changes.length} advance(s) in ${timing.every * 2 + timing.tolerance + 1500} ms`);
      else {
        const gap = a.changes[1].at - a.changes[0].at;
        if (Math.abs(gap - timing.every) > timing.tolerance) problems.push(`${gap} ms between two advances`);
        for (const c of a.changes) if (c.to !== (c.from + 1) % a.dots) problems.push(`moved from ${c.from + 1} to ${c.to + 1}`);
      }
      report.expect("sports:advance", `the carousel advances by one every ${timing.every} ms`, problems);

      const odd = page.locator(ODD).first();
      if ((await odd.count()) === 0) {
        report.fail("sports:bet-slip", "an odds button", "none found");
        continue;
      }
      const c0 = await page.evaluate(slipCount);
      await odd.click();
      await page.waitForTimeout(400);
      const c1 = await page.evaluate(slipCount);
      const pressed = await odd.getAttribute("aria-pressed");
      await odd.click();
      await page.waitForTimeout(400);
      const c2 = await page.evaluate(slipCount);
      report.expect("sports:bet-slip", "select adds one to the count, deselect restores it", c1 === c0 + 1 && c2 === c0 && pressed === "true" ? [] : [`count ${c0} → ${c1} → ${c2}, aria-pressed after select ${JSON.stringify(pressed)}`]);
    } finally {
      await ctx.close();
    }
  }
}

const FAST = { every: 600, tolerance: 200 };
const fixture = ({ wideCount = 3, every = FAST.every, slip = "toggle" } = {}) => () =>
  fixturePage(
    `<header><span aria-live="polite" id="slip"></span></header>
    <section data-section="sports"><ul id="list">${[0, 1, 2].map((i) => `<li class="m${i}"><div data-card><button aria-pressed="false" class="odd">1,0${i}</button></div></li>`).join("")}</ul>
      <div id="dots">${[0, 1, 2, 3, 4].map((i) => `<button aria-label="Trận ${i + 1} / 5"${i === 0 ? ' aria-current="true"' : ""}></button>`).join("")}</div>
      <div data-card><a href="#">SABA Sports</a><button aria-pressed="false" aria-label="Yêu thích SABA Sports">♥</button></div></section>
    <script>(() => {
      const dots = [...document.getElementById("dots").children];
      let index = 0, picks = 0;
      setInterval(() => { dots[index].removeAttribute("aria-current"); index = (index + 1) % 5; dots[index].setAttribute("aria-current", "true"); }, ${every});
      const slip = document.getElementById("slip");
      for (const b of document.querySelectorAll(".odd")) b.onclick = () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(on));
        picks += ${slip === "toggle" ? "on ? 1 : -1" : slip === "stuck" ? "on ? 1 : 0" : "0"};
        slip.textContent = picks ? "Phiếu cược, " + picks + " lựa chọn" : "";
      };
    })();</script>`,
    { head: `<style>ul{list-style:none;margin:0;padding:0}.m2{display:none}@media (min-width:1024px){.m2{display:${wideCount === 3 ? "block" : "none"}}}button{min-width:20px;min-height:20px}</style>` },
  );
const fast = () => ({ timing: FAST });

await mainRendered("SPORTS", check, [
  { label: "3 and 2 matches, a steady carousel and a counting bet slip pass", render: fixture(), setup: fast, expect: "pass" },
  { label: "2 matches at 1440 are caught", render: fixture({ wideCount: 2 }), setup: fast, expect: /sports:1440:matches .*2 shown/ },
  { label: "a carousel that advances twice as slowly is caught", render: fixture({ every: 1200 }), setup: fast, expect: /sports:advance / },
  { label: "a bet slip that ignores the pick is caught", render: fixture({ slip: "dead" }), setup: fast, expect: /sports:bet-slip .*0 → 0/ },
  { label: "a bet slip that keeps the pick after deselect is caught", render: fixture({ slip: "stuck" }), setup: fast, expect: /sports:bet-slip .*0 → 1 → 1/ },
]);
