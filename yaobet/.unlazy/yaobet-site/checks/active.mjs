#!/usr/bin/env node
/* Active state (GATES S8), at 375 and 1440, guest and member:
 *   - at 375, the tab bar tab with `aria-current` is the one `activeTab()`
 *     names for the route (ADR-005 §3 table, held here as the oracle); none
 *     is current where it gives null;
 *   - the header nav items that are current are exactly those whose href is
 *     the current section (`isActiveHref`, ADR-005 §3);
 *   - at most one `aria-current` per nav landmark;
 *   - a unit run of `src/components/home/chrome/active.ts` (or `--active-ts
 *     <file>`): its `activeTab` and `isActiveHref` against the ADR table. The
 *     file is compiled with the repo's TypeScript; an absent file fails.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/active.mjs --routes <csv|all> [--active-ts <file>]
 *        node .unlazy/yaobet-site/checks/active.mjs --self-test */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { AUTHS, BOTH, FIXTURE_AUTH, ROOT, eachContext, fixturePage, mainSite, resolveRoutes, served, tempDir } from "./_lib/site.mjs";

const ACTIVE_TS = "src/components/home/chrome/active.ts";

/* The ADR-005 §3 contract, as the oracle. */
const MEMBER = ["/tai-khoan", "/vi-tien", "/tin-nhan", "/gioi-thieu", "/dai-ly"];
const under = (p, base) => p === base || p.startsWith(base + "/");
export function specActiveTab(p) {
  if (p === "/") return "home";
  if (under(p, "/casino")) return "casino";
  if (under(p, "/sports")) return "sports";
  if (MEMBER.some((m) => under(p, m))) return "account";
  return null;
}
export function specIsActiveHref(p, href) {
  if (href === "#" || href.startsWith("/#") || href.startsWith("#")) return false;
  if (href === "/") return p === "/";
  return p === href || p.startsWith(href + "/");
}
const TAB_HREF = { home: "/", livestream: "/#livestream", casino: "/casino", sports: "/sports", account: "/tai-khoan" };

const UNIT_TABS = [
  ["/", "home"], ["/casino", "casino"], ["/casino/live", "casino"], ["/sports", "sports"], ["/sports/bong-da", "sports"],
  ["/tai-khoan", "account"], ["/vi-tien", "account"], ["/vi-tien/nap", "account"], ["/tin-nhan", "account"], ["/gioi-thieu", "account"], ["/dai-ly", "account"],
  ["/slots", null], ["/vip", null], ["/tier", null], ["/khuyen-mai", null], ["/khuyen-mai/pr1", null], ["/cua-hang", null], ["/ve-so", null], ["/foo", null], ["/lottery", null],
];
const UNIT_HREFS = [
  ["/", "#", false], ["/", "/#livestream", false], ["/", "/", true], ["/casino", "/", false], ["/casino", "/casino", true],
  ["/casino/live", "/casino", true], ["/casinos", "/casino", false], ["/vi-tien", "/vip", false], ["/vip", "/vip", true], ["/khuyen-mai/pr1", "/khuyen-mai", true],
];

/* Compiles a TypeScript module to a temp .mjs and imports it. */
async function loadTs(file) {
  const require = createRequire(path.join(ROOT, "package.json"));
  const ts = require("typescript");
  const out = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const t = tempDir();
  const mjs = path.join(t.dir, "active.mjs");
  writeFileSync(mjs, out);
  try {
    return await import(pathToFileURL(mjs).href);
  } finally {
    t.cleanup();
  }
}

async function unit(report, file) {
  const abs = path.isAbsolute(file) ? file : path.join(ROOT, file);
  if (!existsSync(abs)) {
    report.fail("active:unit", `${file} exists and exports activeTab and isActiveHref`, "absent");
    return;
  }
  let mod;
  try {
    mod = await loadTs(abs);
  } catch (e) {
    report.fail("active:unit", `${file} compiles and loads`, e.message.split("\n")[0]);
    return;
  }
  for (const fn of ["activeTab", "isActiveHref"]) if (typeof mod[fn] !== "function") report.fail(`active:unit:${fn}`, `${file} exports ${fn}()`, typeof mod[fn]);
  if (typeof mod.activeTab === "function") {
    const bad = UNIT_TABS.filter(([p, want]) => mod.activeTab(p) !== want).map(([p, want]) => `activeTab("${p}") = ${JSON.stringify(mod.activeTab(p))}, want ${JSON.stringify(want)}`);
    report.expect(`active:unit:activeTab (${UNIT_TABS.length} cases)`, "activeTab() follows the ADR-005 §3 table", bad);
  }
  if (typeof mod.isActiveHref === "function") {
    const bad = UNIT_HREFS.filter(([p, h, want]) => mod.isActiveHref(p, h) !== want).map(([p, h, want]) => `isActiveHref("${p}", "${h}") = ${mod.isActiveHref(p, h)}, want ${want}`);
    report.expect(`active:unit:isActiveHref (${UNIT_HREFS.length} cases)`, "isActiveHref() follows the ADR-005 §3 rule", bad);
  }
}

function measure() {
  const yb = window.__yb;
  const isCurrent = (el) => el.hasAttribute("aria-current") && el.getAttribute("aria-current") !== "false";
  const path = (a) => {
    const raw = a.getAttribute("href");
    if (raw == null) return null;
    const u = new URL(raw, location.href);
    return { raw, path: u.origin === location.origin ? u.pathname + u.hash : u.href };
  };
  const tabbar = document.querySelector(".home-chrome-tabbar");
  const tabs = tabbar ? [...tabbar.querySelectorAll("a, button")].map((el) => ({ desc: yb.desc(el), href: path(el)?.path ?? null, current: isCurrent(el) })) : null;
  const nav = document.querySelector(".home-chrome-header .home-chrome-nav");
  const items = nav ? [...nav.querySelectorAll("a")].map((el) => ({ desc: yb.desc(el), href: path(el)?.raw ?? null, current: isCurrent(el) })) : null;
  const landmarks = [...document.querySelectorAll('nav, [role="navigation"]')]
    .filter((n) => !yb.isDev(n))
    .map((n) => ({ desc: `${n.tagName.toLowerCase()}[aria-label="${n.getAttribute("aria-label") ?? ""}"]`, current: [...n.querySelectorAll("[aria-current]")].filter(isCurrent).length }));
  return { pathname: location.pathname, tabs, items, landmarks };
}

async function check({ browser, base, report, opts }) {
  await unit(report, opts.activeTs ?? ACTIVE_TS);
  await eachContext(browser, base, report, { routes: opts.routes, viewports: BOTH, auths: AUTHS, id: "active" }, async (page, { route, vp, ctx }) => {
    const m = await page.evaluate(measure);
    const want = specActiveTab(route);
    if (vp.width < 768) {
      if (!m.tabs) report.fail(`${ctx}:tab`, `the tab bar with ${want ? `"${want}"` : "no tab"} current`, "no .home-chrome-tabbar");
      else {
        const cur = m.tabs.filter((t) => t.current);
        const problems = [];
        if (want === null && cur.length) problems.push(`activeTab is null, yet current: ${cur.map((t) => t.desc).join(", ")}`);
        if (want !== null && (cur.length !== 1 || cur[0].href !== TAB_HREF[want])) problems.push(cur.length ? `current: ${cur.map((t) => `${t.desc} (${t.href})`).join(", ")}` : `no tab is current, want ${TAB_HREF[want]}`);
        report.expect(`${ctx}:tab`, want ? `the ${want} tab (${TAB_HREF[want]}) is the one current tab` : "no tab is current", problems);
      }
    }
    if (!m.items) report.fail(`${ctx}:nav`, "the header nav marks the current section", "no .home-chrome-header .home-chrome-nav");
    else {
      const bad = m.items.filter((i) => i.current !== (i.href != null && specIsActiveHref(route, i.href))).map((i) => `${i.desc} (${i.href}) ${i.current ? "is current" : "is not current"}`);
      report.expect(`${ctx}:nav`, "header nav items are current exactly where isActiveHref() holds", bad);
    }
    report.expect(`${ctx}:landmarks (${m.landmarks.length} nav)`, "at most one aria-current per nav landmark", m.landmarks.filter((l) => l.current > 1).map((l) => `${l.desc} has ${l.current}`));
  });
}

/* ---- self-test --------------------------------------------------------- */

const GOOD_TS = `export type TabId = "home" | "livestream" | "casino" | "sports" | "account";
const MEMBER = ["/tai-khoan", "/vi-tien", "/tin-nhan", "/gioi-thieu", "/dai-ly"];
const under = (p: string, b: string): boolean => p === b || p.startsWith(b + "/");
export function isActiveHref(pathname: string, href: string): boolean {
  if (href === "#" || href.startsWith("/#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}
export function activeTab(pathname: string): TabId | null {
  if (pathname === "/") return "home";
  if (under(pathname, "/casino")) return "casino";
  if (under(pathname, "/sports")) return "sports";
  if (MEMBER.some((m) => under(pathname, m))) return "account";
  return null;
}
`;

/* Fixture chrome: the tab bar and the header nav mark the current route as the app should. */
const page = (o = {}) => (url) => {
  const p = url.pathname;
  const tab = "tab" in o ? o.tab : specActiveTab(p);
  const cur = (on) => (on ? ' aria-current="page"' : "");
  const tabs = Object.entries(TAB_HREF).map(([id, h]) => `<a href="${h}"${cur(id === tab)}>${id}</a>`).join("");
  const navHrefs = ["/#livestream", "/casino", "/sports", "/slots", "/khuyen-mai", "/vip", "/cua-hang"];
  const nav = navHrefs.map((h) => `<a href="${h}"${cur(o.navAll ? true : specIsActiveHref(p, h))}>${h}</a>`).join("");
  const footer = `<nav aria-label="Chân trang"><a href="/ho-tro"${cur(o.twoInFooter)}>Hỗ trợ</a><a href="/tro-giup"${cur(o.twoInFooter)}>Trợ giúp</a></nav>`;
  return fixturePage(`${FIXTURE_AUTH}<div data-skin="home"><header class="home-chrome-header"><nav class="home-chrome-nav" aria-label="Danh mục">${nav}</nav></header><main><p>${p}</p></main>${footer}<nav class="home-chrome-tabbar" aria-label="Tab">${tabs}</nav></div>`);
};

const withTs = (src) => async () => {
  const t = tempDir();
  const file = path.join(t.dir, "active.ts");
  if (src !== null) writeFileSync(file, src);
  return { opts: { activeTs: file }, cleanup: t.cleanup };
};

const routes = ["/", "/casino", "/vi-tien", "/vip"];
await mainSite(
  "ACTIVE",
  check,
  [
    { label: "tabs and nav current as the table says, with a correct active.ts, pass", setup: served(page(), { routes }, withTs(GOOD_TS)), expect: "pass" },
    { label: "no current tab on /casino is caught", setup: served(page({ tab: null }), { routes: ["/casino"] }, withTs(GOOD_TS)), expect: /\/casino:375:guest:tab .*no tab is current, want \/casino/ },
    { label: "a tab current where activeTab is null (/vip) is caught", setup: served(page({ tab: "home" }), { routes: ["/vip"] }, withTs(GOOD_TS)), expect: /\/vip:375:member:tab .*activeTab is null/ },
    { label: "the wrong tab current on /vi-tien is caught", setup: served(page({ tab: "home" }), { routes: ["/vi-tien"] }, withTs(GOOD_TS)), expect: /\/vi-tien:375:guest:tab .*current: .*\(\/\)/ },
    { label: "header nav items all current are caught", setup: served(page({ navAll: true }), { routes: ["/casino"] }, withTs(GOOD_TS)), expect: /\/casino:1440:guest:nav .*\/sports\) is current/ },
    { label: "two aria-current in one nav landmark are caught", setup: served(page({ twoInFooter: true }), { routes: ["/vip"] }, withTs(GOOD_TS)), expect: /\/vip:1440:member:landmarks .*Chân trang.* has 2/ },
    { label: "an absent active.ts is caught", setup: served(page(), { routes: ["/"] }, withTs(null)), expect: /active:unit .*absent/ },
    { label: "an active.ts that maps /vip to account is caught", setup: served(page(), { routes: ["/"] }, withTs(GOOD_TS.replace('return null;\n}', 'return pathname === "/vip" ? "account" : null;\n}'))), expect: /active:unit:activeTab .*activeTab\("\/vip"\) = "account"/ },
    { label: "an isActiveHref that treats /casinos as /casino is caught", setup: served(page(), { routes: ["/"] }, withTs(GOOD_TS.replace('pathname.startsWith(href + "/")', "pathname.startsWith(href)"))), expect: /active:unit:isActiveHref .*\/casinos/ },
  ],
  { spec: { values: ["--active-ts"] }, prepare: (o) => ({ routes: resolveRoutes("ACTIVE", o.routes), activeTs: o.activeTs }) },
);
