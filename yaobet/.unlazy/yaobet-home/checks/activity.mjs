#!/usr/bin/env node
/* Gate H22 (the two mechanical clauses): no invented activity.
 *   - source: `Math.random` appears nowhere under src/lib/home and
 *     src/components/home;
 *   - with `live=0`, at 1440, over 6 s: no `[data-live="number"]` text
 *     changes, and the only text that changes anywhere under `<body>` is in a
 *     clock-driven leaf, `[data-live="countdown"]` or `[data-live="relative"]`.
 * The clause on `[OWNER DATA]` tags is a reading task and is not checked here.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/activity.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/activity.mjs --self-test */

import { ROOT, fixturePage, mainRendered, openHome, standClear, widthsNamed } from "./_lib/core.mjs";
import { grep, tempTree, walk } from "./_lib/static.mjs";

const TIMING = { watch: 6000 };
const SOURCE = ["src/lib/home", "src/components/home"];
const CLOCK = ["countdown", "relative"];

const watch = ({ ms, clock }) =>
  new Promise((resolve) => {
    const yb = window.__yb;
    const numbers = () => [...document.querySelectorAll('[data-live="number"]')].map((el) => el.textContent);
    const first = numbers();
    const stray = new Map();
    let clockChanges = 0;
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!el || !el.isConnected || yb.isDev(el)) continue;
        /* text only: a child-list record counts when it adds or removes text */
        if (r.type === "childList" && ![...r.addedNodes, ...r.removedNodes].some((n) => (n.textContent ?? "").trim())) continue;
        const leaf = el.closest("[data-live]");
        if (leaf && clock.includes(leaf.getAttribute("data-live"))) {
          clockChanges++;
          continue;
        }
        const key = leaf ? `${yb.desc(leaf)} [data-live="${leaf.getAttribute("data-live")}"]` : yb.desc(el);
        stray.set(key, (stray.get(key) ?? 0) + 1);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    setTimeout(() => {
      observer.disconnect();
      const last = numbers();
      resolve({
        numbers: first.length,
        numberChanges: first.flatMap((t, i) => (last[i] === t ? [] : [`${JSON.stringify(t)} → ${JSON.stringify(last[i] ?? "gone")}`])),
        stray: [...stray].map(([k, n]) => `${n}× ${k}`),
        clockChanges,
      });
    }, ms);
  });

async function check({ browser, base, report, root = ROOT, timing = TIMING }) {
  const files = SOURCE.flatMap((dir) => walk(root, dir));
  if (files.length === 0) report.fail("activity:source", `files under ${SOURCE.join(" and ")}`, "none found");
  else {
    let hits = 0;
    for (const f of files) {
      for (const h of grep(root, f, /Math\.random/)) {
        hits++;
        report.fail(`${h.file}:${h.line}`, "no Math.random in the home source", h.text);
      }
    }
    if (hits === 0) report.ok(`activity:no-random (${files.length} files)`);
  }

  const [vp] = widthsNamed("1440");
  const { page, ctx } = await openHome(browser, base, vp, { live: 0 });
  try {
    await standClear(page);
    const m = await page.evaluate(watch, { ms: timing.watch, clock: CLOCK });
    report.expect(`activity:live0:numbers (${m.numbers} leaves)`, 'no [data-live="number"] text changes with live=0', m.numbers === 0 ? ['no [data-live="number"] leaf on the page'] : m.numberChanges);
    report.expect(`activity:live0:clock-only (${m.clockChanges} clock changes)`, "text changes only in countdown and relative leaves", m.stray);
  } finally {
    await ctx.close();
  }
}

const FAST = { watch: 900 };
const page = ({ number = false, stray = false } = {}) => () =>
  fixturePage(`<section data-section="jackpot"><span data-live="number" id="n">330.000.000 ₫</span><span data-live="countdown" id="c">09:59</span><span data-live="relative">1 giờ trước</span><p id="p">8 hũ đang chờ</p></section>
    <script>(() => {
      let k = 0;
      setInterval(() => {
        k++;
        document.getElementById("c").textContent = "09:" + String(59 - k).padStart(2, "0");
        if (${number}) document.getElementById("n").textContent = (330000000 + k) + " ₫";
        if (${stray}) document.getElementById("p").textContent = (8 + k) + " hũ đang chờ";
      }, 150);
    })();</script>`);
const source = (extra = {}) => () => ({
  ...tempTree({ "src/lib/home/mock/replay.ts": "export const frames = [10, 20, 10, 0];\n", "src/components/home/live/LiveNumber.tsx": "export const LiveNumber = () => null;\n", ...extra }),
  timing: FAST,
});

await mainRendered("ACTIVITY", check, [
  { label: "fixed fixtures and a ticking countdown pass", render: page(), setup: source(), expect: "pass" },
  { label: "Math.random in the mock is caught", render: page(), setup: source({ "src/lib/home/mock/replay.ts": "export const next = () =>\n  Math.floor(Math.random() * 10);\n" }), expect: /src\/lib\/home\/mock\/replay\.ts:2 / },
  { label: "a number that ticks with live=0 is caught", render: page({ number: true }), setup: source(), expect: /activity:live0:numbers .*330/ },
  { label: "a text that changes outside a clock leaf is caught", render: page({ stray: true }), setup: source(), expect: /activity:live0:clock-only .*hũ đang chờ/ },
]);
