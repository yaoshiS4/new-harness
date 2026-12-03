#!/usr/bin/env node
/* One chrome on every route (GATES S7, S9, S12), at 375 and 1440, guest and member:
 *   - exactly one home header, one footer, one dock and one `[data-skin="home"]` wrapper;
 *   - the tab bar is shown at 375 and not rendered at 1440;
 *   - no node carries a class prefix of a retired component. The prefixes are
 *     read from the sources of Header, Footer, BottomTabBar, CategorySheet,
 *     QuickActionRail, RightRail and NotificationBell at 6a10af8, minus any
 *     prefix that a component that stays (MemberMenu, _internal, ShellChrome,
 *     AppShell) also uses;
 *   - on `/`, the livestream items of the tab bar and of the header nav resolve
 *     to `/#livestream`, and an element with id `livestream` exists.
 * With `--member`, on each route, logged in:
 *   - the header shows the balance pill with a live amount and the bell with its count;
 *   - under reduced motion nothing in the bell runs an animation;
 *   - under normal motion, with unread > 0, `.home-chrome-bell-icon` and
 *     `.home-chrome-bell-count` each have `getAnimations().length > 0`, and each
 *     animation's `animationName` is the name of a `@keyframes` rule in
 *     `document.styleSheets`.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/chrome.mjs --routes <csv|all> [--member]
 *        node .unlazy/yaobet-site/checks/chrome.mjs --self-test */

import { AUTHS, BOTH, FIXTURE_AUTH, eachContext, fixturePage, mainSite, resolveRoutes, retiredPrefixes, served } from "./_lib/site.mjs";

function measure({ prefixes, route }) {
  const yb = window.__yb;
  const all = (sel) => [...document.querySelectorAll(sel)].filter((el) => !yb.isDev(el));
  const shownCount = (sel) => all(sel).filter((el) => yb.shown(el)).length;
  const retired = [];
  for (const el of document.querySelectorAll("[class]")) {
    if (yb.isDev(el)) continue;
    const cls = typeof el.className === "string" ? el.className : el.getAttribute("class") || "";
    for (const token of cls.split(/\s+/)) {
      const hit = prefixes.find(([, p]) => token === p || token.startsWith(p + "-"));
      if (hit) {
        retired.push(`${hit[0]}: ${yb.desc(el)}`);
        break;
      }
    }
  }
  let livestream = null;
  if (route === "/") {
    const items = all(".home-chrome-tabbar a, .home-chrome-nav a").filter((a) => /livestream/i.test(yb.name(a)));
    livestream = {
      items: items.map((a) => {
        const u = new URL(a.getAttribute("href") ?? "", location.href);
        return { desc: yb.desc(a), where: a.closest(".home-chrome-tabbar") ? "tab bar" : "header nav", ok: u.origin === location.origin && u.pathname === "/" && u.hash === "#livestream", href: a.getAttribute("href") };
      }),
      target: !!document.getElementById("livestream"),
    };
  }
  return {
    header: all(".home-chrome-header").length,
    headerShown: shownCount(".home-chrome-header"),
    footer: all(".home-chrome-footer").length,
    dock: all(".home-chrome-dock").length,
    skin: all('[data-skin="home"]').length,
    tabbar: all(".home-chrome-tabbar").length,
    tabbarShown: shownCount(".home-chrome-tabbar"),
    retired,
    livestream,
  };
}

function measureMember() {
  const yb = window.__yb;
  const header = document.querySelector(".home-chrome-header");
  if (!header) return { header: false };
  const purse = header.querySelector(".home-chrome-purse");
  const wallet = purse?.querySelector(".home-chrome-wallet") ?? null;
  const amount = wallet?.querySelector(".home-chrome-wallet-amount")?.textContent.trim() ?? null;
  const bell = header.querySelector(".home-chrome-bell");
  const count = bell?.querySelector(".home-chrome-bell-count") ?? null;
  return {
    header: true,
    purse: !!purse && yb.shown(purse),
    walletState: wallet ? wallet.getAttribute("data-state") ?? "live" : null,
    amount,
    bell: !!bell && yb.shown(bell),
    count: count ? count.textContent.trim() : null,
  };
}

function measureMotion() {
  const keyframes = new Set();
  const walk = (rules) => {
    for (const r of rules) {
      if (r.type === CSSRule.KEYFRAMES_RULE) keyframes.add(r.name);
      if (r.cssRules) walk(r.cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules);
    } catch {}
  }
  const of = (sel, subtree) => {
    const el = document.querySelector(`.home-chrome-header ${sel}`);
    if (!el) return null;
    return el.getAnimations({ subtree }).map((a) => ({ name: a.animationName ?? null, state: a.playState }));
  };
  return { bell: of(".home-chrome-bell", true), icon: of(".home-chrome-bell-icon", false), count: of(".home-chrome-bell-count", false), keyframes: [...keyframes] };
}

const MONEY = /^-?\d{1,3}(?:\.\d{3})*\s*₫$/u;

async function check({ browser, base, report, opts }) {
  const prefixes = [...retiredPrefixes()].flatMap(([n, ps]) => ps.map((p) => [n, p]));
  const routes = opts.routes;
  await eachContext(browser, base, report, { routes, viewports: BOTH, auths: AUTHS, id: "chrome" }, async (page, { route, vp, auth, ctx }) => {
    const m = await page.evaluate(measure, { prefixes, route });
    report.expect(`${ctx}:header`, "one home header, shown", m.header !== 1 || m.headerShown !== 1 ? [`${m.header} .home-chrome-header (${m.headerShown} shown)`] : []);
    report.expect(`${ctx}:footer`, "one home footer", m.footer !== 1 ? [`${m.footer} .home-chrome-footer`] : []);
    report.expect(`${ctx}:dock`, "one home dock", m.dock !== 1 ? [`${m.dock} .home-chrome-dock`] : []);
    report.expect(`${ctx}:skin`, 'one [data-skin="home"] wrapper', m.skin !== 1 ? [`${m.skin} wrappers`] : []);
    if (vp.width < 768) report.expect(`${ctx}:tabbar`, "the tab bar is shown at 375", m.tabbar !== 1 || m.tabbarShown !== 1 ? [`${m.tabbar} .home-chrome-tabbar (${m.tabbarShown} shown)`] : []);
    else report.expect(`${ctx}:tabbar`, "the tab bar is not rendered at 1440", m.tabbarShown ? [`${m.tabbarShown} .home-chrome-tabbar shown`] : []);
    report.expect(`${ctx}:retired`, `no node with a retired class prefix (${prefixes.map(([, p]) => p).join(", ")})`, m.retired);
    if (m.livestream) {
      const bad = m.livestream.items.filter((i) => !i.ok).map((i) => `${i.where} ${i.desc} href=${i.href}`);
      const where = new Set(m.livestream.items.map((i) => i.where));
      if (vp.width < 768 && !where.has("tab bar")) bad.push("no livestream item in the tab bar");
      if (!where.has("header nav")) bad.push("no livestream item in the header nav");
      if (!m.livestream.target) bad.push("no element with id livestream");
      report.expect(`${ctx}:livestream`, "the livestream items resolve to /#livestream, and #livestream exists", bad);
    }
    if (opts.member && auth === "member") {
      const w = await page.evaluate(measureMember);
      if (!w.header) {
        report.fail(`${ctx}:pill`, "a home header with the balance pill", "no .home-chrome-header");
        report.fail(`${ctx}:bell`, "a home header with the bell", "no .home-chrome-header");
      } else {
        report.expect(`${ctx}:pill`, "the balance pill shows a live amount", !w.purse ? ["no shown .home-chrome-purse"] : w.walletState !== "live" ? [`wallet state ${w.walletState}`] : !MONEY.test(w.amount ?? "") ? [`amount "${w.amount}"`] : []);
        report.expect(`${ctx}:bell`, "the bell shows its count", !w.bell ? ["no shown .home-chrome-bell"] : !/^\d+\+?$/.test(w.count ?? "") ? [`count "${w.count}"`] : []);
      }
    }
  });

  if (!opts.member) return;
  for (const [reduced, label] of [[true, "reduced"], [false, "motion"]]) {
    await eachContext(browser, base, report, { routes, viewports: BOTH, auths: ["member"], reducedMotion: reduced, id: `chrome:${label}` }, async (page, { ctx }) => {
      const m = await page.evaluate(measureMotion);
      if (reduced) {
        report.expect(`${ctx}:${label}:bell-still`, "no running animation in the bell under reduced motion", m.bell === null ? ["no .home-chrome-bell"] : m.bell.filter((a) => a.state === "running").map((a) => `${a.name} ${a.state}`));
        return;
      }
      const known = new Set(m.keyframes);
      for (const [part, list] of [["icon", m.icon], ["count", m.count]]) {
        report.expect(
          `${ctx}:${label}:bell-${part}`,
          `.home-chrome-bell-${part} animates, each animationName a @keyframes rule`,
          list === null ? [`no .home-chrome-bell-${part} (unread 0 or no bell)`] : list.length === 0 ? ["getAnimations() is empty"] : list.filter((a) => !a.name || !known.has(a.name)).map((a) => `animationName ${a.name} has no @keyframes rule`),
        );
      }
    });
  }
}

/* ---- self-test --------------------------------------------------------- */

const KEYFRAMES = "@keyframes bell-swing{0%{transform:rotate(0)}50%{transform:rotate(10deg)}100%{transform:rotate(0)}}@keyframes badge-pulse{0%{transform:scale(1)}50%{transform:scale(1.2)}100%{transform:scale(1)}}";
const CSS = `<style>${KEYFRAMES}
.home-chrome-tabbar{position:fixed;bottom:0;left:0;right:0;height:56px}
@media (min-width:768px){.home-chrome-tabbar{display:none}}
.home-chrome-bell-unread .home-chrome-bell-icon{display:inline-block;animation:BELL 9s infinite}
.home-chrome-bell-unread .home-chrome-bell-count{display:inline-block;animation:badge-pulse 9s infinite}
@media (prefers-reduced-motion: reduce){.home-chrome-bell-icon,.home-chrome-bell-count{animation:none!important}}</style>`;

const page = (o = {}) => (url) => {
  const p = url.pathname;
  const live = o.livestream ?? "/#livestream";
  const tabbar = o.noTabbar ? "" : `<nav class="home-chrome-tabbar" aria-label="Tab"><a href="/">Trang chủ</a><a href="${live}">Livestream</a><a href="/casino">Casino</a></nav>`;
  const wallet = o.walletLoading ? '<div class="home-chrome-wallet" data-state="loading"><span class="home-chrome-wallet-amount"></span></div>' : '<div class="home-chrome-wallet"><span class="home-chrome-wallet-amount">1.250.000 ₫</span></div>';
  const member = `<span data-auth-only="member" hidden><span class="home-chrome-purse">${wallet}<a href="/vi-tien">Nạp</a></span><a href="/tin-nhan" class="home-chrome-bell home-chrome-bell-unread"><span class="home-chrome-bell-icon">✉</span><span class="home-chrome-bell-count">3</span></a></span>`;
  const header = `<header class="home-chrome-header"><a href="/">Yaobet</a>${member}<nav class="home-chrome-nav" aria-label="Danh mục"><a href="${live}">Livestream</a><a href="/casino">Casino</a></nav></header>`;
  const skin = o.twoSkins ? '<div data-skin="home"></div>' : "";
  const body = `${FIXTURE_AUTH}<div data-skin="home" class="home-chrome">${o.noHeader ? "" : header}<main>${p === "/" && !o.noTarget ? '<section id="livestream">Trực tiếp</section>' : "<p>Trang</p>"}${o.extra ?? ""}</main><footer class="home-chrome-footer">Chân trang</footer><aside class="home-chrome-dock">Dock</aside>${tabbar}</div>${skin}`;
  return fixturePage(body, { head: (o.keyframe ? CSS.replace("BELL", o.keyframe) : CSS.replace("BELL", "bell-swing")) });
};

const routes = ["/", "/vip"];
await mainSite(
  "CHROME",
  check,
  [
    { label: "one home chrome on / and /vip passes, with --member", setup: served(page(), { routes, member: true }), expect: "pass" },
    { label: "a retired header node (shell-header-*) is caught", setup: served(page({ extra: '<div class="shell-header-tier1">cũ</div>' }), { routes }), expect: /\/vip:375:guest:retired .*Header: div\.shell-header-tier1/ },
    { label: "a retired tab bar node (shell-bottom-tab-bar) is caught", setup: served(page({ extra: '<nav class="shell-bottom-tab-bar">cũ</nav>' }), { routes }), expect: /:retired .*BottomTabBar/ },
    { label: "a route without the home header is caught", setup: served(page({ noHeader: true }), { routes: ["/vip"] }), expect: /\/vip:1440:member:header / },
    { label: "a second data-skin wrapper is caught", setup: served(page({ twoSkins: true }), { routes }), expect: /:skin .*2 wrappers/ },
    { label: "no tab bar at 375 is caught", setup: served(page({ noTabbar: true }), { routes }), expect: /\/vip:375:guest:tabbar .*shown at 375/ },
    { label: "a tab bar shown at 1440 is caught", setup: served((u) => page()(u).replace("@media (min-width:768px){.home-chrome-tabbar{display:none}}", ""), { routes }), expect: /:1440:guest:tabbar .*not rendered at 1440/ },
    { label: 'a livestream item with href "#" is caught on /', setup: served(page({ livestream: "#" }), { routes }), expect: /\/:375:guest:livestream .*href=#/ },
    { label: "a missing #livestream target is caught on /", setup: served(page({ noTarget: true }), { routes }), expect: /\/:1440:member:livestream .*no element with id livestream/ },
    { label: "a wallet still loading is caught as no live amount with --member", setup: served(page({ walletLoading: true }), { routes: ["/vip"], member: true }), expect: /\/vip:375:member:pill .*wallet state loading/ },
    { label: "a bell animation with no @keyframes rule is caught with --member", setup: served(page({ keyframe: "bell-gone" }), { routes: ["/vip"], member: true }), expect: /\/vip:1440:member:motion:bell-icon .*(getAnimations\(\) is empty|bell-gone has no @keyframes)/ },
    { label: "a DEV toggle that does not switch to guest is caught, not read as a guest", setup: served((u) => page()(u).replace('state = order[(order.indexOf(state) + 1) % order.length];', ""), { routes: ["/vip"] }), expect: /\/vip:375:guest:load .*DEV toggle reads Hội viên, expected Khách/ },
    { label: "a bell that still animates under reduced motion is caught", setup: served((u) => page()(u).replace("@media (prefers-reduced-motion: reduce){.home-chrome-bell-icon,.home-chrome-bell-count{animation:none!important}}", ""), { routes: ["/vip"], member: true }), expect: /\/vip:375:member:reduced:bell-still/ },
  ],
  { spec: { flags: ["--member"] }, prepare: (o) => ({ routes: resolveRoutes("CHROME", o.routes), member: !!o.member }) },
);

