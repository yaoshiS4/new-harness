#!/usr/bin/env node
/* Text equality of `main` per route (GATES S28 b), guest and member, at 375.
 * The text is `main` `textContent` with whitespace collapsed, after removing
 * the chrome subtrees (home header, footer, dock, tab bar, app banner, skip
 * link and any node with a retired chrome class prefix), `[data-live]`,
 * `time`, DEV tooling and the `shot-masks.json` selectors at 6a10af8.
 *   --capture <file>  writes the texts of the routes;
 *   --compare <file>  compares the current texts with the file, route by route.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/text-eq.mjs --routes <csv|all> (--capture <file> | --compare <file>)
 *        node .unlazy/yaobet-site/checks/text-eq.mjs --self-test */

import path from "node:path";
import { chromium } from "playwright";
import { AUTHS, FIXTURE_AUTH, REF, Report, VIEWPORTS, eachContext, fixturePage, gitShow, mainSite, readJson, resolveRoutes, retiredPrefixes, served, tempDir, writeJson } from "./_lib/site.mjs";

const CHROME = [".home-chrome-header", ".home-chrome-footer", ".home-chrome-dock", ".home-chrome-tabbar", ".home-chrome-app-banner", ".home-chrome-skip"];

/* The removed selectors: chrome, live regions, times and the frozen masks. */
export function removedSelectors({ masks } = {}) {
  const list = masks ?? JSON.parse(gitShow(REF, ".unlazy/yaobet-rebuild/checks/shot-masks.json")).selectors;
  const retired = [...retiredPrefixes().values()].flat().flatMap((p) => [`[class^="${p}"]`, `[class*=" ${p}"]`]);
  return [...CHROME, ...retired, "[data-live]", "time", ...list];
}

function read(selectors) {
  const yb = window.__yb;
  const main = document.querySelector("main");
  if (!main) return null;
  const clone = main.cloneNode(true);
  /* DEV tooling is matched on the live tree, then removed from the clone by path */
  const dev = [...main.querySelectorAll("*")].filter((el) => yb.isDev(el) && !yb.isDev(el.parentElement));
  const pathOf = (el) => {
    const p = [];
    for (let a = el; a !== main; a = a.parentElement) p.unshift([...a.parentElement.children].indexOf(a));
    return p;
  };
  const devNodes = dev.map((el) => pathOf(el).reduce((n, i) => n.children[i], clone));
  for (const n of devNodes) n.remove();
  for (const sel of selectors) for (const n of clone.querySelectorAll(sel)) n.remove();
  return clone.textContent.replace(/\s+/g, " ").trim();
}

export async function dump(browser, base, report, { routes, selectors }) {
  const out = { kind: "text-eq", selectors, texts: {} };
  await eachContext(browser, base, report, { routes, viewports: [VIEWPORTS[375]], auths: AUTHS, id: "text-eq" }, async (page, { route, auth }) => {
    out.texts[`${route}:${auth}`] = await page.evaluate(read, selectors);
  });
  return out;
}

const where = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return `at ${i}: ${JSON.stringify(a.slice(Math.max(0, i - 30), i + 40))} -> ${JSON.stringify(b.slice(Math.max(0, i - 30), i + 40))}`;
};

async function check({ browser, base, report, opts }) {
  const selectors = opts.selectors ?? removedSelectors();
  if (opts.capture) {
    const d = await dump(browser, base, report, { routes: opts.routes, selectors });
    for (const [key, t] of Object.entries(d.texts)) report.expect(`${key}:read (${t?.length ?? 0} chars)`, "a main element with text", t ? [] : [t === null ? "no main" : "empty"]);
    writeJson(opts.capture, d);
    report.note(`wrote ${opts.capture} (${Object.keys(d.texts).length} route texts)`);
    return;
  }
  const ref = readJson(opts.compare);
  if (ref.kind !== "text-eq") throw new Error(`${opts.compare} is not a text-eq dump`);
  report.expect("text-eq:selectors", "the dump removed the same selectors", ref.selectors.join() === selectors.join() ? [] : ["selector lists differ"]);
  const got = await dump(browser, base, report, { routes: opts.routes, selectors });
  for (const route of opts.routes) {
    for (const auth of AUTHS) {
      const key = `${route}:${auth}`;
      if (!(key in ref.texts)) {
        report.fail(key, "the route is in the dump", "absent from the dump");
        continue;
      }
      const a = ref.texts[key];
      const b = got.texts[key];
      const missing = [a == null ? "no main text in the dump" : null, b === undefined ? "not read" : b === null ? "no main now" : null].filter(Boolean);
      report.expect(`${key}:text`, "main text equals the dump", missing.length ? missing : a === b ? [] : [where(a, b)]);
    }
  }
}

/* ---- self-test --------------------------------------------------------- */

const page = ({ body = "Ưu đãi tuần này", extra = "", main = true } = {}) => (url) =>
  !main ? fixturePage(`${FIXTURE_AUTH}<div data-skin="home"><p>Không có main</p></div>`) : fixturePage(
    `${FIXTURE_AUTH}<div data-skin="home"><header class="home-chrome-header">Đăng nhập</header><main><h1>${url.pathname}</h1><p>${body}</p>
      <p>Còn <span role="timer">${Date.now()}</span> giây, cập nhật <time>${new Date().toISOString()}</time></p>
      <p data-live>${Math.random()}</p><p data-auth-only="member" hidden>Số dư của bạn</p>${extra}</main><footer class="home-chrome-footer">Chân</footer></div>`,
  );

const pair = (a, b, routes) => async () => {
  let current = a;
  const t = tempDir();
  const file = path.join(t.dir, "text.json");
  const setup = await served((u) => current(u), { routes, compare: file })();
  const browser = await chromium.launch();
  try {
    writeJson(file, await dump(browser, setup.base, new Report("TEXT-EQ", { quiet: true }), { routes, selectors: removedSelectors() }));
  } finally {
    await browser.close();
  }
  current = b;
  return { ...setup, cleanup: async () => { await setup.cleanup(); t.cleanup(); } };
};

const routes = ["/", "/khuyen-mai"];
await mainSite(
  "TEXT-EQ",
  check,
  [
    { label: "two captures with changing timers, times and live nodes compare equal", setup: pair(page(), page(), routes), expect: "pass" },
    { label: "a changed sentence in main is caught", setup: pair(page(), page({ body: "Ưu đãi tháng này" }), routes), expect: /\/khuyen-mai:guest:text .*tuần.*tháng/ },
    { label: "an added retired-chrome node inside main is ignored, an added paragraph is caught", setup: pair(page(), page({ extra: '<div class="shell-header-tier1">Menu</div><p>Mới</p>' }), routes), expect: /\/:member:text .*Mới/ },
    { label: "an added retired-chrome node inside main alone passes", setup: pair(page(), page({ extra: '<div class="shell-header-tier1">Menu</div>' }), routes), expect: "pass" },
    { label: "a route with no main, in the dump and now, is caught", setup: pair(page({ main: false }), page({ main: false }), routes), expect: /\/khuyen-mai:guest:text .*no main text in the dump; no main now/ },
    { label: "a route with no main in the dump only is caught", setup: pair(page({ main: false }), page(), routes), expect: /\/:member:text .*no main text in the dump/ },
    { label: "a route missing from the dump is caught", setup: async () => { const s = await pair(page(), page(), ["/"])(); s.opts.routes = ["/", "/vip"]; return s; }, expect: /\/vip:guest .*absent from the dump/ },
  ],
  {
    spec: { values: ["--capture", "--compare"] },
    prepare: (o) => {
      if (!!o.capture === !!o.compare) {
        console.error("TEXT-EQ: give exactly one of --capture <file> or --compare <file>");
        process.exit(1);
      }
      return { routes: resolveRoutes("TEXT-EQ", o.routes), capture: o.capture, compare: o.compare };
    },
  },
);
