#!/usr/bin/env node
/* Gate H26: keyboard, logged in.
 *   - a scripted Tab walk from the top of the page, at 1440 and 390, never
 *     lands on an element that is off screen (nothing of it left inside the
 *     viewport and its clipping ancestors) or inside `[inert]`;
 *   - Esc closes each popover and returns focus to its trigger, at 1440. A
 *     popover trigger is a shown `button[aria-expanded]`;
 *   - no interactive element is nested in another, at 1440 and 390;
 *   - the page has two live regions (`[aria-live]` other than "off", or a
 *     status, alert or log role): the bet-slip count, a polite `aria-live` in
 *     the header, and the newest win, the `role="status"` of the ticker
 *     section; the bet-slip one reads the count once an odd is selected.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/keyboard.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/keyboard.mjs --self-test */

import { fixtureAuthToggle, fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

const MAX_TABS = 600;
const LIVE = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]';
const ODD = '[data-section="sports"] [data-card] button[aria-pressed]:not([aria-label^="Yêu thích"])';

/* Where the focus is, and whether any of it can be seen. */
const focused = () => {
  const yb = window.__yb;
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return { none: true };
  if (!window.__walk) window.__walk = new WeakMap();
  const seen = window.__walk.get(el) ?? 0;
  window.__walk.set(el, seen + 1);
  const r = el.getBoundingClientRect();
  const clip = yb.clipBox(el.parentElement ?? el);
  const w = Math.min(r.right, clip.right, innerWidth) - Math.max(r.left, clip.left, 0);
  const h = Math.min(r.bottom, clip.bottom, innerHeight) - Math.max(r.top, clip.top, 0);
  return { desc: yb.desc(el), dev: yb.isDev(el), seen, inert: !!el.closest("[inert]"), onScreen: r.width > 0 && r.height > 0 && w > 0 && h > 0, box: `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}` };
};

const nested = () => {
  const yb = window.__yb;
  return [...document.querySelectorAll(yb.INTERACTIVE)]
    .filter((el) => !yb.isDev(el) && el.parentElement?.closest(yb.INTERACTIVE))
    .map((el) => `${yb.desc(el)} inside ${yb.desc(el.parentElement.closest(yb.INTERACTIVE))}`);
};

const liveRegions = (sel) =>
  [...document.querySelectorAll(sel)]
    .filter((el) => !window.__yb.isDev(el))
    .map((el) => ({
      desc: window.__yb.desc(el),
      text: el.textContent.trim(),
      slip: !!el.closest("header") && !el.closest("[data-section]") && el.getAttribute("aria-live") === "polite" && !el.hasAttribute("role"),
      ticker: el.closest("[data-section]")?.getAttribute("data-section") === "ticker" && el.getAttribute("role") === "status",
    }));

async function tabWalk(page, report, id) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    if (document.activeElement) document.activeElement.blur();
  });
  const bad = [];
  let steps = 0;
  let stops = 0;
  for (; steps < MAX_TABS; steps++) {
    await page.keyboard.press("Tab");
    let f = await page.evaluate(focused);
    if (f.none) {
      if (stops > 0) break;
      continue;
    }
    if (f.seen > 0) break;
    if (f.dev) continue;
    stops++;
    if (!f.onScreen) {
      /* a scroll set off by the focus may still be running */
      await page.waitForTimeout(450);
      f = await page.evaluate(focused);
    }
    if (f.inert) bad.push(`stop ${stops}: ${f.desc} is inside [inert]`);
    else if (!f.onScreen) bad.push(`stop ${stops}: ${f.desc} is off screen (${f.box})`);
  }
  report.expect(`${id}:tab-walk (${stops} stops)`, "every focused element on screen and outside [inert]", stops === 0 ? ["Tab reached no element"] : steps >= MAX_TABS ? [`no end after ${MAX_TABS} Tab presses`, ...bad] : bad);
}

async function popovers(page, report, id) {
  const triggers = await page.evaluate(() => {
    const yb = window.__yb;
    return [...document.querySelectorAll("button[aria-expanded]")].filter((b) => yb.shown(b) && !yb.isDev(b) && !b.closest("[inert]")).map((b, i) => {
      b.setAttribute("data-yb-trigger", String(i));
      return yb.desc(b);
    });
  });
  if (triggers.length === 0) {
    report.fail(`${id}:popovers`, "popover triggers (button[aria-expanded])", "none found");
    return;
  }
  for (const [i, desc] of triggers.entries()) {
    const trigger = page.locator(`[data-yb-trigger="${i}"]`);
    const problems = [];
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await page.waitForTimeout(300);
    if ((await trigger.getAttribute("aria-expanded")) !== "true") problems.push("a click does not open it");
    else {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      const expanded = await trigger.getAttribute("aria-expanded");
      const back = await trigger.evaluate((el) => document.activeElement === el);
      if (expanded !== "false") problems.push(`aria-expanded=${JSON.stringify(expanded)} after Esc`);
      if (!back) problems.push(`focus on ${await page.evaluate(() => window.__yb.desc(document.activeElement))} after Esc`);
      if (expanded !== "false") await trigger.click().catch(() => {});
    }
    report.expect(`${id}:popover ${desc}`, "Esc closes it and focus returns to the trigger", problems);
  }
}

async function liveRegion(page, report, id) {
  const regions = await page.evaluate(liveRegions, LIVE);
  const odd = page.locator(ODD).first();
  const problems = [];
  const descs = regions.map((r) => r.desc).join(", ") || "none";
  if (regions.length !== 2) problems.push(`${regions.length} live regions: ${descs}`);
  else if (regions.filter((r) => r.slip).length !== 1 || regions.filter((r) => r.ticker).length !== 1) problems.push(`live regions ${descs} are not the header bet-slip count and the ticker status`);
  if ((await odd.count()) === 0) problems.push("no odds button to select");
  else if (regions.length >= 1) {
    await odd.scrollIntoViewIfNeeded();
    await odd.click();
    await page.waitForTimeout(400);
    const after = await page.evaluate(liveRegions, LIVE);
    const counting = after.filter((r) => r.slip && /\b1\b/.test(r.text));
    if (counting.length !== 1) problems.push(`after one pick the live text is ${after.map((r) => JSON.stringify(r.text)).join(", ")}`);
    await odd.click();
    await page.waitForTimeout(200);
  }
  report.expect(`${id}:aria-live`, "two live regions, the header bet-slip count and the ticker status, and the bet-slip one reads the count", problems);
}

async function check({ browser, base, report }) {
  for (const vp of widthsNamed("1440", "390")) {
    const id = `keyboard:${vp.name}`;
    const { page, ctx } = await openHome(browser, base, vp, { auth: "in" });
    try {
      report.expect(`${id}:nesting`, "no interactive element inside another", await page.evaluate(nested));
      await tabWalk(page, report, id);
      if (vp.name === "1440") {
        await popovers(page, report, id);
        await liveRegion(page, report, id);
      }
    } finally {
      await ctx.close();
    }
  }
}

const fixture = ({ offscreen = false, escFocus = true, escCloses = true, nest = false, extraLive = false, tickerLive = true } = {}) => () =>
  fixturePage(
    `${fixtureAuthToggle()}
    <header><a href="/">Yaobet</a><button id="wallet" aria-expanded="false" aria-controls="panel">Ví của bạn</button><div id="panel" hidden><a href="/vi-tien">Rút tiền</a></div><span aria-live="polite" id="slip" class="sr"></span>${extraLive ? '<span role="status">Đã cập nhật</span>' : ""}</header>
    <section data-section="ticker">${tickerLive ? '<span role="status" aria-atomic="true" class="sr"></span>' : ""}</section>
    <section data-section="hero"><div inert><a href="#a">Trang 2</a></div><a href="#b" class="${offscreen ? "away" : ""}">Nhận ngay</a></section>
    <section data-section="sports"><div data-card><button aria-pressed="false" id="odd">1,00</button></div></section>
    <section data-section="new"><div data-card><a href="#c">Tên trò chơi${nest ? "<button>Chơi</button>" : ""}</a></div><div style="height:1400px"></div><a href="#d">Xem tất cả</a></section>
    <script>(() => {
      const wallet = document.getElementById("wallet"), panel = document.getElementById("panel");
      const set = (open) => { wallet.setAttribute("aria-expanded", String(open)); panel.hidden = !open; };
      wallet.onclick = () => { set(wallet.getAttribute("aria-expanded") !== "true"); if (!panel.hidden) panel.querySelector("a").focus(); };
      document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || panel.hidden) return; if (${escCloses}) set(false); if (${escFocus}) wallet.focus(); else document.activeElement.blur(); });
      const odd = document.getElementById("odd"), slip = document.getElementById("slip");
      odd.onclick = () => { const on = odd.getAttribute("aria-pressed") !== "true"; odd.setAttribute("aria-pressed", String(on)); slip.textContent = on ? "Phiếu cược, 1 lựa chọn" : ""; };
    })();</script>`,
    { head: "<style>.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.away{position:absolute;left:-9999px}a,button{display:inline-block;min-height:24px}</style>" },
  );

await mainRendered("KEYBOARD", check, [
  { label: "a clean walk, a disclosure that closes on Esc and the two live regions pass", render: fixture(), expect: "pass" },
  { label: "a focusable link parked off screen is caught", render: fixture({ offscreen: true }), expect: /keyboard:1440:tab-walk .*off screen/ },
  { label: "Esc that leaves the popover open is caught", render: fixture({ escCloses: false }), expect: /keyboard:1440:popover .*aria-expanded="true" after Esc/ },
  { label: "Esc that drops the focus is caught", render: fixture({ escFocus: false }), expect: /keyboard:1440:popover .*focus on/ },
  { label: "a button inside a link is caught", render: fixture({ nest: true }), expect: /keyboard:390:nesting .*inside/ },
  { label: "a third live region is caught", render: fixture({ extraLive: true }), expect: /keyboard:1440:aria-live .*3 live regions/ },
  { label: "a second live region that is not the ticker status is caught", render: fixture({ extraLive: true, tickerLive: false }), expect: /keyboard:1440:aria-live .*are not the header bet-slip count and the ticker status/ },
  { label: "a page with only the bet-slip live region is caught", render: fixture({ tickerLive: false }), expect: /keyboard:1440:aria-live .*1 live regions/ },
]);
