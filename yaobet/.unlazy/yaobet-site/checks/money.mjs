#!/usr/bin/env node
/* One money source (GATES S19 a), logged in, at 375 and 1440, on /tai-khoan
 * and /vi-tien by default:
 *   - the header wallet amount (`.home-chrome-header .home-chrome-wallet-amount`,
 *     live) equals the MemberSidebar amount: the first VND amount after the
 *     "Ví của tôi" title in the sidebar (`main aside`);
 *   - the header never shows "0 ₫" while its wallet is not live. An observer
 *     installed before any page script records every state the header wallet
 *     passes through, from the first load of `/` to the last route.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/money.mjs [--routes /tai-khoan,/vi-tien]
 *        node .unlazy/yaobet-site/checks/money.mjs --self-test */

import { BOTH, FIXTURE_AUTH, eachContext, fixturePage, mainSite, pace, resolveRoutes, served } from "./_lib/site.mjs";

const WALLET_TITLE = "Ví của tôi";
const MONEY = "^-?\\d{1,3}(?:\\.\\d{3})*\\s*₫$";

/* Records header wallet texts shown while the wallet is not live. */
const OBSERVER = `(() => {
  const seen = (window.__ybZero = []);
  const ZERO = /(^|[^\\d.])0\\s*₫/u;
  const look = () => {
    for (const w of document.querySelectorAll(".home-chrome-header .home-chrome-wallet")) {
      const state = w.getAttribute("data-state") || (w.querySelector('[aria-busy="true"]') ? "loading" : "live");
      const text = (w.textContent || "").replace(/\\s+/g, " ").trim();
      if (state !== "live" && ZERO.test(text) && !seen.some((s) => s.text === text && s.state === state)) seen.push({ state, text, at: location.pathname });
    }
  };
  const start = () => { look(); new MutationObserver(look).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-state", "aria-busy"] }); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();`;

function measure({ title, money }) {
  const re = new RegExp(money, "u");
  const w = document.querySelector(".home-chrome-header .home-chrome-wallet");
  const header = w ? { state: w.getAttribute("data-state") ?? "live", amount: w.querySelector(".home-chrome-wallet-amount")?.textContent.trim() ?? null } : null;
  const aside = document.querySelector("main aside");
  let sidebar = null;
  if (aside) {
    const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join("").replace(/\s+/g, " ").trim();
    const els = [...aside.querySelectorAll("*")];
    const at = els.findIndex((el) => own(el) === title);
    const amount = els.slice(at < 0 ? 0 : at + 1).map(own).find((t) => re.test(t)) ?? null;
    sidebar = { titled: at >= 0, amount };
  }
  return { header, sidebar, zero: window.__ybZero ?? null };
}

async function check({ browser, base, report, opts }) {
  await eachContext(browser, base, report, { routes: opts.routes, viewports: BOTH, auths: ["member"], init: [OBSERVER], id: "money" }, async (page, { ctx }) => {
    /* the header wallet gets the time the page body gets to leave loading */
    await page
      .waitForFunction(() => document.querySelector(".home-chrome-header .home-chrome-wallet")?.getAttribute("data-state") !== "loading", null, { timeout: pace.busy, polling: 100 })
      .catch(() => {});
    const m =await page.evaluate(measure, { title: WALLET_TITLE, money: MONEY });
    const re = new RegExp(MONEY, "u");
    const problems = [];
    if (!m.header) problems.push("no .home-chrome-header .home-chrome-wallet");
    else if (m.header.state !== "live" || !re.test(m.header.amount ?? "")) problems.push(`header wallet ${m.header.state}, amount "${m.header.amount}"`);
    if (!m.sidebar) problems.push("no MemberSidebar (main aside)");
    else if (!m.sidebar.titled) problems.push(`no "${WALLET_TITLE}" title in the sidebar`);
    else if (!m.sidebar.amount) problems.push("no VND amount after the sidebar wallet title");
    if (!problems.length && m.header.amount !== m.sidebar.amount) problems.push(`header ${m.header.amount}, sidebar ${m.sidebar.amount}`);
    report.expect(`${ctx}:equal`, "the header amount equals the MemberSidebar amount", problems);
    report.expect(
      `${ctx}:no-zero`,
      'no "0 ₫" in the header while its wallet is not live',
      m.zero === null ? ["the wallet observer did not run"] : m.zero.map((z) => `${z.state} "${z.text}" on ${z.at}`),
    );
  });
}

/* Header wallet starts in `start` (with `startText`) and goes live after 150 ms. */
const page = ({ header = "1.250.000 ₫", sidebar = "1.250.000 ₫", start = "loading", startText = "" } = {}) => (url) =>
  fixturePage(
    `${FIXTURE_AUTH}<header class="home-chrome-header"><span data-auth-only="member" hidden><span class="home-chrome-purse"><span class="home-chrome-wallet" data-state="${start}"><span class="home-chrome-wallet-amount">${startText}</span></span></span></span></header>
    <main><aside aria-label="Tài khoản"><section><span>Hội viên</span><span>Điểm: 1.200</span></section><section><span>${WALLET_TITLE}</span><span class="amount">${sidebar}</span></section></aside><h1>${url.pathname}</h1></main>
    <script>setTimeout(() => { const w = document.querySelector(".home-chrome-wallet"); w.removeAttribute("data-state"); w.querySelector(".home-chrome-wallet-amount").textContent = ${JSON.stringify(header)}; }, 150);</script>`,
  );

const routes = ["/tai-khoan", "/vi-tien"];
await mainSite(
  "MONEY",
  check,
  [
    { label: "equal amounts and a wallet that loads without a 0 pass", setup: served(page(), { routes }), expect: "pass" },
    { label: "a header amount that differs from the sidebar is caught", setup: served(page({ sidebar: "1.200.000 ₫" }), { routes }), expect: /\/vi-tien:375:member:equal .*header 1\.250\.000 ₫, sidebar 1\.200\.000 ₫/ },
    { label: 'a header that shows "0 ₫" while loading is caught', setup: served(page({ startText: "0 ₫" }), { routes }), expect: /\/tai-khoan:1440:member:no-zero .*loading "0 ₫"/ },
    { label: "a header wallet stuck in error is caught", setup: served((u) => page({ start: "error", startText: "Lỗi" })(u).replace("w.removeAttribute(\"data-state\");", ""), { routes }), expect: /:equal .*header wallet error/ },
  ],
  { prepare: (o) => ({ routes: resolveRoutes("MONEY", o.routes, "/tai-khoan,/vi-tien") }) },
);
