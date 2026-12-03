/* Shared helpers for the site checks.
 *
 * Contract of every check: `--self-test` (seeds violations, each must fail on
 * the assertion it seeds; prints `<NAME> SELF-TEST OK n/n`), `--base <url>`
 * defaulting to $BASE, `--routes <csv|all>` where `all` is ROUTES. One line
 * per assertion (`OK <id>` or `Fail: <where> | Expected: <A> | Got: <B>`),
 * a last line `<NAME> OK n/n` or `<NAME> FAILED k/n`, exit 0 only on a full
 * pass.
 *
 * The report, the page helpers and the self-test runner come from the home
 * checks, read-only. */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { PAGE_HELPERS, ROOT, Report, fixturePage, runSelfTest } from "../../../yaobet-home/checks/_lib/core.mjs";

export { PAGE_HELPERS, ROOT, Report, fixturePage };

/* The commit the re-skin starts from: token names, retired class prefixes and
 * the text masks are read from it. */
export const REF = "6a10af8";

export const VIEWPORTS = {
  375: { name: "375", width: 375, height: 812 },
  1440: { name: "1440", width: 1440, height: 900 },
};
export const BOTH = [VIEWPORTS[375], VIEWPORTS[1440]];
export const AUTHS = ["guest", "member"];
const AUTH_LABEL = { guest: "Khách", member: "Hội viên" };

/* Redirect URLs and dev routes are not part of ROUTES (GATES.md, line 3). */
export const REDIRECTS = ["/bao-mat", "/lich-su", "/hoan-tra", "/game-han-che"];

/* ROUTES: every URL of scripts/verify-routes.mjs except the redirects and /dev/**. */
export function allRoutes(root = ROOT) {
  const r = spawnSync(process.execPath, [path.join(root, "scripts/verify-routes.mjs"), "--list"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`verify-routes --list exited ${r.status}: ${(r.stderr || "").trim()}`);
  const urls = r.stdout.split("\n").map((s) => s.trim()).filter(Boolean);
  const missing = REDIRECTS.filter((u) => !urls.includes(u));
  if (missing.length) throw new Error(`verify-routes --list no longer lists the redirects ${missing.join(", ")}`);
  return urls.filter((u) => !REDIRECTS.includes(u) && !u.startsWith("/dev/") && u !== "/dev");
}

/* Waits for the dev server. The self-test serves static fixtures and shortens them. */
export const pace = { settle: 1200, step: 250, idle: "networkidle", busy: 8000, nav: 60000 };
const FAST = { settle: 60, step: 40, idle: "load", busy: 800, nav: 10000 };

function die(name, msg) {
  console.error(`${name}: ${msg}`);
  process.exit(1);
}

/* `spec` = { values: [flags taking a value], flags: [boolean flags] }. */
export function parseArgs(name, spec = {}, argv = process.argv.slice(2)) {
  const values = new Set(["--base", "--routes", ...(spec.values ?? [])]);
  const flags = new Set(["--self-test", ...(spec.flags ?? [])]);
  const o = { base: (process.env.BASE ?? "").replace(/\/+$/, "") };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (flags.has(a)) o[camel(a)] = true;
    else if (values.has(a)) {
      const v = argv[++i];
      if (v === undefined || v.startsWith("--")) die(name, `${a} needs a value`);
      o[camel(a)] = a === "--base" ? v.replace(/\/+$/, "") : v;
    } else die(name, `unknown argument ${a}`);
  }
  return o;
}
const camel = (flag) => flag.replace(/^--/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());

/* `--routes <csv|all>` against ROUTES; an unknown route is an error, never skipped. */
export function resolveRoutes(name, value, fallback = "all") {
  const known = allRoutes();
  const v = value ?? fallback;
  if (v === "all") return known;
  const list = v.split(",").map((s) => s.trim()).filter(Boolean);
  const unknown = list.filter((r) => !known.includes(r));
  if (!list.length) die(name, "--routes is empty");
  if (unknown.length) die(name, `not in ROUTES: ${unknown.join(", ")} (redirects and /dev/** are excluded)`);
  return list;
}

/* `/` carries the home dev switch `live=0`; other routes are loaded as they are. */
export const routeUrl = (route) => (route === "/" ? "/?live=0" : route);

/* The DEV auth toggle, driven as scripts/auth-flow.mjs and capture-shots.mjs drive it. */
async function setAuth(page, label) {
  await page.getByRole("button", { name: /chuyển trạng thái đăng nhập/ }).click();
  const cycle = page.locator('button[class*="cycle"]').first();
  const cur = cycle.locator('[class*="stateLabel"]');
  for (let i = 0; i < 4 && (await cur.innerText()).trim() !== label; i++) {
    await cycle.click();
    await page.waitForTimeout(pace.step);
  }
  const got = (await cur.innerText()).trim();
  await page.getByRole("group", { name: /Trạng thái đăng nhập/ }).getByRole("button", { name: "Đóng" }).click();
  await page.waitForTimeout(pace.step);
  if (got !== label) throw new Error(`DEV toggle reads ${got}, expected ${label}`);
}

/* Reads the DEV toggle label without changing it (only on `/`). */
async function readAuth(page) {
  await page.getByRole("button", { name: /chuyển trạng thái đăng nhập/ }).click();
  const got = (await page.locator('[class*="stateLabel"]').first().innerText()).trim();
  await page.getByRole("group", { name: /Trạng thái đăng nhập/ }).getByRole("button", { name: "Đóng" }).click();
  return got;
}

/* After a load or a client navigation: network idle, nothing busy, a short settle. */
async function settle(page) {
  await page.waitForLoadState(pace.idle, { timeout: pace.nav }).catch(() => {});
  await page
    .waitForFunction(() => !document.querySelector('main [aria-busy="true"], main [data-state="loading"]'), null, { timeout: pace.busy, polling: 100 })
    .catch(() => {});
  await page.waitForTimeout(pace.settle);
}

/* One browser context per viewport, auth state and motion preference. The
 * mock session lives in client memory and starts as a member
 * (src/app/providers.tsx), so for both states `/` is loaded once, the DEV
 * toggle is set to the state's label ("Khách" or "Hội viên") and each route is
 * reached with `window.next.router.push`, as scripts/capture-shots.mjs does.
 * `end()` goes back to `/` and returns the label the toggle shows, so a lost
 * session is seen. */
export async function openSession(browser, base, { vp, auth, reducedMotion = true, init = [] }) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    reducedMotion: reducedMotion ? "reduce" : "no-preference",
  });
  await ctx.addInitScript({ content: PAGE_HELPERS });
  for (const s of [].concat(init)) await ctx.addInitScript(typeof s === "string" ? { content: s } : s);
  ctx.setDefaultTimeout(Math.min(30000, pace.nav));
  const page = await ctx.newPage();
  let ready = false;
  const visit = async (route) => {
    const url = routeUrl(route);
    if (!ready) {
      await page.goto(`${base}/?live=0`, { waitUntil: pace.idle === "load" ? "load" : "networkidle", timeout: 120000 });
      await page.waitForTimeout(pace.settle);
      await setAuth(page, AUTH_LABEL[auth]);
      ready = true;
    }
    const target = new URL(url, base);
    await page.evaluate((u) => window.next.router.push(u), url);
    await page.waitForURL((u) => u.pathname === target.pathname, { timeout: pace.nav });
    await settle(page);
  };
  const end = async () => {
    let label = null;
    if (ready) {
      await page.evaluate(() => window.next.router.push("/?live=0"));
      await page.waitForURL((u) => u.pathname === "/", { timeout: pace.nav }).catch(() => {});
      await settle(page);
      label = await readAuth(page).catch((e) => `unreadable (${e.message.split("\n")[0]})`);
    }
    await ctx.close();
    return label;
  };
  return { page, ctx, visit, end };
}

/* Runs `fn(page, route)` on each route in one session per (viewport, auth),
 * and asserts at the end that a member session is still a member. */
export async function eachContext(browser, base, report, { routes, viewports = BOTH, auths = AUTHS, reducedMotion = true, init, id = "session" }, fn) {
  for (const vp of viewports) {
    for (const auth of auths) {
      const s = await openSession(browser, base, { vp, auth, reducedMotion, init });
      let label = null;
      try {
        for (const route of routes) {
          try {
            await s.visit(route);
          } catch (e) {
            report.fail(`${route}:${vp.name}:${auth}:load`, "the route loads", e.message.split("\n")[0]);
            continue;
          }
          await fn(s.page, { route, vp, auth, ctx: `${route}:${vp.name}:${auth}` });
        }
      } finally {
        label = await s.end();
      }
      report.expect(`${id}:${vp.name}:${auth}:held`, `the DEV toggle still reads ${AUTH_LABEL[auth]} after the routes`, label === AUTH_LABEL[auth] ? [] : [`reads ${label}`]);
    }
  }
}

const RETIRED = ["Header", "Footer", "BottomTabBar", "CategorySheet", "QuickActionRail", "RightRail", "NotificationBell"];
const STAYING = ["MemberMenu", "ShellChrome", "AppShell"];

/* `shell-<word>` class prefixes of the retired chrome components at REF, by
 * component, minus any prefix a component that stays also uses. */
export function retiredPrefixes(root = ROOT) {
  const two = (src) => new Set([...src.matchAll(/\bshell-([a-z0-9]+)(?:-[a-z0-9]+)*\b/g)].map((m) => `shell-${m[1]}`));
  const internal = spawnSync("git", ["ls-tree", "--name-only", `${REF}:src/components/layout/_internal`], { cwd: root, encoding: "utf8" });
  const stayingFiles = [...STAYING.map((n) => `src/components/layout/${n}.tsx`), ...(internal.status === 0 ? internal.stdout.split("\n").filter(Boolean).map((f) => `src/components/layout/_internal/${f}`) : [])];
  const staying = new Set();
  for (const f of stayingFiles) for (const p of two(gitShow(REF, f, root))) staying.add(p);
  const out = new Map();
  for (const n of RETIRED) {
    const own = [...two(gitShow(REF, `src/components/layout/${n}.tsx`, root))].filter((p) => !staying.has(p));
    if (!own.length) throw new Error(`no class prefix of its own found in ${n}.tsx at ${REF}`);
    out.set(n, own);
  }
  return out;
}

/* ---- fixtures for the self-tests ---------------------------------------- */

/* A DEV toggle with the app's roles, names and classes; like the app it starts
 * as a member. The state lives in sessionStorage, and `window.next.router.push` is a page load, so a member
 * session survives a navigation as it does in the app. `[data-auth-only]`
 * elements show for one state only. */
export const FIXTURE_AUTH = `<div id="dev-auth"></div><script>(() => {
  const L = { guest: "Khách", member: "Hội viên" };
  const order = ["guest", "member"];
  let state = sessionStorage.getItem("fx-auth") || "member", open = false;
  window.next = { router: { push: (u) => location.assign(u) } };
  const host = document.getElementById("dev-auth");
  const apply = () => {
    document.documentElement.dataset.auth = state;
    for (const el of document.querySelectorAll("[data-auth-only]")) el.hidden = el.dataset.authOnly !== state;
    host.innerHTML = open
      ? '<div role="group" aria-label="Trạng thái đăng nhập (dev)" style="position:fixed;left:0;top:0;z-index:2147483647"><button aria-label="Đóng" id="dev-close">x</button><button class="cycle" id="dev-cycle"><span class="stateLabel">' + L[state] + "</span></button></div>"
      : '<button id="dev-open" class="home-dev-auth-toggle-fab" aria-label="Mở bảng chuyển trạng thái đăng nhập (dev)" style="position:fixed;left:0;top:0;z-index:2147483647;min-width:44px;min-height:44px">DEV</button>';
    const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
    on("dev-open", () => { open = true; apply(); });
    on("dev-close", () => { open = false; apply(); });
    on("dev-cycle", () => { state = order[(order.indexOf(state) + 1) % order.length]; sessionStorage.setItem("fx-auth", state); apply(); });
  };
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", apply); else apply();
})();</script>`;

/* Serves `render(url) -> html | null` for every path on a free local port (null = 404). */
export async function serveRoutes(render) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    const html = url.pathname === "/favicon.ico" ? null : render(url);
    if (html == null) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(html);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }),
  };
}

/* A self-test case served by `render`, with check options. */
export const served = (render, opts = {}, more) => async () => {
  const srv = await serveRoutes(render);
  const extra = more ? await more(srv) : {};
  return { base: srv.base, opts: { ...opts, ...(extra.opts ?? {}) }, cleanup: async () => { await srv.close(); if (extra.cleanup) await extra.cleanup(); } };
};

export function tempDir() {
  const dir = mkdtempSync(path.join(tmpdir(), "yb-site-check-"));
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

/* ---- entry points -------------------------------------------------------- */

/* A rendered check: `check({ browser, base, report, opts, selfTest })`.
 * `prepare(o)` turns parsed arguments into `opts` (routes resolved there). */
export async function mainSite(name, check, cases, { spec = {}, prepare = (o) => o } = {}) {
  const o = parseArgs(name, spec);
  if (o.selfTest) {
    Object.assign(pace, FAST);
    const wrapped = (env) => check({ ...env, opts: env.opts ?? {} });
    process.exit(await runSelfTest(name, wrapped, cases, async () => ({ browser: await chromium.launch() })));
  }
  if (!o.base) die(name, "--base http://localhost:<port> is required (or BASE, under scripts/with-dev-server.mjs)");
  const opts = prepare(o);
  const browser = await chromium.launch();
  const report = new Report(name);
  let code;
  try {
    await check({ browser, base: o.base, report, opts, selfTest: false });
    code = report.finish();
  } catch (e) {
    report.fail("run", "the check runs to its end", e.message.split("\n")[0]);
    code = report.finish();
  } finally {
    await browser.close();
  }
  process.exit(code);
}

/* ---- file helpers -------------------------------------------------------- */

export function gitShow(rev, rel, root = ROOT) {
  const r = spawnSync("git", ["show", `${rev}:${rel}`], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`git show ${rev}:${rel} failed: ${(r.stderr || "").trim()}`);
  return r.stdout;
}

export function readJson(file) {
  if (!existsSync(file)) throw new Error(`${file} not found`);
  return JSON.parse(readFileSync(file, "utf8"));
}

export function writeJson(file, data) {
  writeFileSync(file, JSON.stringify(data));
}

/* The rows of a TOKEN-MAP table `| name | status | before | after | reason |`.
 * Returns { rows, bad, table } where bad lists table rows that are not well
 * formed and table says whether the header row was found. */
export function readTokenMap(file) {
  if (!existsSync(file)) return { absent: true, rows: [], bad: [], table: false };
  const rows = [];
  const bad = [];
  let table = false;
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (!/^\s*\|/.test(line)) return;
    const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim().replace(/^`|`$/g, ""));
    if (cells.every((c) => /^:?-+:?$/.test(c) || c === "")) return;
    if (/^name$/i.test(cells[0])) {
      if (cells.map((c) => c.toLowerCase()).join("|") === "name|status|before|after|reason") table = true;
      return;
    }
    if (!/^--[a-z0-9-]+$/i.test(cells[0]) || !/^(promoted|mapped|kept)$/.test(cells[1] ?? "")) {
      bad.push(`line ${i + 1}: ${line.trim().slice(0, 80)}`);
      return;
    }
    rows.push({ name: cells[0], status: cells[1], line: i + 1 });
  });
  return { absent: false, rows, bad, table };
}
