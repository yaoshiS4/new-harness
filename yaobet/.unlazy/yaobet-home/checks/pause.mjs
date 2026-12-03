#!/usr/bin/env node
/* Gate H17: pause, `live=1`, at 1440. The moving regions are the sections
 * that hold a marquee (`[data-marquee]`) or a feed (`[data-live="feed"]`),
 * plus the hero and the match carousel in the sports section.
 *
 * The site carries no pause control: each moving region is on the page and
 * holds no toggle `button[aria-pressed]` whose accessible name starts with
 * "Tạm dừng" or contains "Tạm dừng chuyển động", whether it is shown or not
 * and whatever its pressed state. The regions still hold by themselves; that
 * is not checked here: reduced motion is checked by `reduced-motion.mjs`, a
 * hidden tab by `hidden.mjs`.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/pause.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/pause.mjs --self-test */

import { fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

const regions = () => {
  const yb = window.__yb;
  const keys = new Set(["hero", "sports"]);
  for (const el of document.querySelectorAll('[data-marquee], [data-live="feed"]')) {
    const key = el.closest("[data-section]")?.getAttribute("data-section");
    if (key) keys.add(key);
  }
  const pause = /^tạm dừng|tạm dừng chuyển động/i;
  return [...keys].map((key) => {
    const root = document.querySelector(`[data-section="${key}"]`);
    const toggles = root ? [...root.querySelectorAll("button[aria-pressed]")].map((b) => yb.name(b).normalize("NFC")).filter((n) => pause.test(n)) : [];
    return { key, present: !!root, toggles };
  });
};

async function check({ browser, base, report }) {
  const [vp] = widthsNamed("1440");
  const { page, ctx } = await openHome(browser, base, vp, { live: 1 });
  try {
    for (const r of await page.evaluate(regions)) {
      if (!r.present) {
        report.fail(`pause:${r.key}:control`, `[data-section="${r.key}"] on the page`, "missing");
        continue;
      }
      report.expect(`pause:${r.key}:control`, 'no button[aria-pressed] named "Tạm dừng…" in the region', r.toggles.map((n) => JSON.stringify(n)));
    }
  } finally {
    await ctx.close();
  }
}

/* Fixture: the five moving regions of the home page, as static markup.
 *   toggle    region -> the name of a button[aria-pressed] left in it
 *   pressed   the pressed state of that button
 *   drop      the region left out of the page
 *   other     a toggle with another name in the leaderboard (a tab filter) */
const fixture = ({ toggle = {}, pressed = "false", drop = "", other = false } = {}) => () => {
  const t = (key) => (toggle[key] ? `<button aria-pressed="${pressed}" aria-label="${toggle[key]}">‖</button>` : "");
  const sections = {
    hero: `<section data-section="hero"><div role="tablist"><button role="tab" aria-selected="true">Trang 1</button></div>${t("hero")}</section>`,
    ticker: `<section data-section="ticker"><div data-marquee>vừa thắng</div>${t("ticker")}</section>`,
    leaderboard: `<section data-section="leaderboard">${other ? '<button aria-pressed="true">Thắng lớn</button>' : ""}<ol data-live="feed"><li>hạng 1</li></ol>${t("leaderboard")}</section>`,
    sports: `<section data-section="sports"><div><button aria-current="true" aria-label="Trận 1 / 5"></button></div>${t("sports")}</section>`,
    partners: `<section data-section="partners"><div data-marquee>đối tác</div>${t("partners")}</section>`,
  };
  return fixturePage(Object.entries(sections).filter(([key]) => key !== drop).map(([, html]) => html).join(""));
};

await mainRendered("PAUSE", check, [
  { label: "five moving regions with no pause control pass", render: fixture(), expect: "pass", has: /^OK pause:partners:control$/ },
  { label: "a toggle with another name in a region passes", render: fixture({ other: true }), expect: "pass", has: /^OK pause:leaderboard:control$/ },
  { label: "a pause toggle left in the leaderboard is caught", render: fixture({ toggle: { leaderboard: "Tạm dừng chuyển động: bảng xếp hạng" } }), expect: /pause:leaderboard:control .*Tạm dừng chuyển động: bảng xếp hạng/ },
  { label: "a pressed pause toggle in the hero is caught", render: fixture({ toggle: { hero: "Tạm dừng chuyển động: trình chiếu" }, pressed: "true" }), expect: /pause:hero:control .*trình chiếu/ },
  { label: "a toggle named only \"Tạm dừng\" in the partner strip is caught", render: fixture({ toggle: { partners: "Tạm dừng" } }), expect: /pause:partners:control .*"Tạm dừng"/ },
  { label: "a match carousel missing from the page is caught", render: fixture({ drop: "sports" }), expect: /pause:sports:control .*missing/ },
]);
