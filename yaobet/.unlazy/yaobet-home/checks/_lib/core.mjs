/* Shared helpers for the home checks.
 *
 * Contract of every check: one line per assertion (`OK <id>` or
 * `Fail: <where> | Expected: <A> | Got: <B>`), a last line `<NAME> OK n/n` or
 * `<NAME> FAILED k/n`, exit 0 or 1. `--self-test` runs the same check function
 * against inline fixtures served from a throwaway local server: the clean one
 * must pass and every seeded one must fail on the assertion it seeds. */

import { existsSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

/* The home widths of the gates. */
export const HOME_WIDTHS = [
  { name: "360", width: 360, height: 640 },
  { name: "375", width: 375, height: 812 },
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1440c", width: 1440, height: 900, density: "compact" },
  { name: "1920", width: 1920, height: 1080 },
];
export const widthsNamed = (...names) => HOME_WIDTHS.filter((w) => names.includes(w.name));

/* The home page file: either location, whichever exists. */
export function homePageFile(root = ROOT) {
  for (const rel of ["src/app/page.tsx", "src/app/(home)/page.tsx"]) if (existsSync(path.join(root, rel))) return rel;
  return null;
}

export class Report {
  constructor(name, { quiet = false } = {}) {
    this.name = name;
    this.quiet = quiet;
    this.lines = [];
    this.nOk = 0;
    this.nFail = 0;
    this.nSkip = 0;
  }
  /* A clause that the page gives no way to verify: named in the last line,
   * counted neither as passed nor as failed. */
  skip(id, why) {
    this.nSkip++;
    this.say(`Skip: ${id} | ${why}`);
  }
  say(line) {
    this.lines.push(line);
    if (!this.quiet) console.log(line);
  }
  ok(id) {
    this.nOk++;
    this.say(`OK ${id}`);
  }
  fail(where, expected, got) {
    this.nFail++;
    /* a long list is cut between items, never inside one */
    let text = String(got).replace(/\s+/g, " ");
    if (text.length > 600) {
      const cut = text.lastIndexOf("; ", 600);
      text = `${text.slice(0, cut > 0 ? cut : 600)}; …`;
    }
    this.say(`Fail: ${where} | Expected: ${expected} | Got: ${text}`);
  }
  /* A measurement that is reported but is not an assertion: never counted. */
  note(text) {
    this.say(`Note: ${String(text).replace(/\s+/g, " ").slice(0, 400)}`);
  }
  /* One assertion: `problems` is a list of strings (empty = pass). */
  expect(id, expected, problems) {
    const list = Array.isArray(problems) ? problems : problems ? [problems] : [];
    if (list.length === 0) this.ok(id);
    else this.fail(id, expected, `${list.length > 1 ? `${list.length} cases: ` : ""}${list.slice(0, 4).join("; ")}`);
  }
  finish() {
    const n = this.nOk + this.nFail;
    const unverified = this.nSkip ? `, ${this.nSkip} not verifiable` : "";
    if (this.nFail === 0 && this.nOk > 0) {
      this.say(`${this.name} OK ${this.nOk}/${n}${unverified}`);
      return 0;
    }
    this.say(`${this.name} FAILED ${this.nFail}/${n}${unverified}`);
    return 1;
  }
}

export function parseArgs(name, argv = process.argv.slice(2)) {
  const o = { selfTest: false, base: (process.env.BASE ?? "").replace(/\/+$/, "") };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-test") o.selfTest = true;
    else if (a === "--base") {
      const v = argv[++i];
      if (!v || v.startsWith("--")) die(name, "--base needs a value");
      o.base = v.replace(/\/+$/, "");
    } else die(name, `unknown argument ${a}`);
  }
  return o;
}

function die(name, msg) {
  console.error(`${name}: ${msg}`);
  process.exit(1);
}

/* `/` with the dev switches. `live` is 0 unless a gate asks for 1. */
export function homeUrl(base, { live = 0, density, force } = {}) {
  const q = new URLSearchParams({ live: String(live) });
  if (density) q.set("density", density);
  if (force) q.set("force", force);
  return `${base}/?${q}`;
}

export const AUTH_LABEL = { in: "Hội viên", out: "Khách" };

/* Waits are for the dev server: hydration, data and the toggle's re-render.
 * A self-test runs on static fixtures, so it shortens them; no check logic
 * depends on this. */
const pace = { settle: 800, step: 250, idle: "networkidle" };

/* The DEV toggle, driven as scripts/auth-flow.mjs drives it. */
export async function setAuth(page, label) {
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

/* Page-side helpers, installed as `window.__yb` before any page script runs. */
export const PAGE_HELPERS = `window.__yb = {
  INTERACTIVE: 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"]',
  /* dev tooling that is not part of the page under test */
  isDev: (el) => !!el.closest('[class*="home-dev-auth-toggle"], #dev-auth, nextjs-portal, next-route-announcer'),
  shown: (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    return el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : getComputedStyle(el).visibility !== "hidden";
  },
  desc: (el) => {
    if (!el || el.nodeType !== 1) return String(el);
    const sec = el.closest("[data-section]");
    const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\\s+/).slice(0, 2).join(".") : "";
    const txt = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 28);
    return (sec ? "[" + sec.getAttribute("data-section") + "] " : "") + el.tagName.toLowerCase() + cls + (txt ? ' "' + txt + '"' : "");
  },
  name: (el) => (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\\s+/g, " "),
  /* the box that the overflow-clipping ancestors of an element leave visible;
   * with a second element, only the ancestors inside it are looked at */
  clipBox: (el, within) => {
    const box = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
    for (let a = el; a && a !== document.documentElement && a !== within; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowX === "visible" && cs.overflowY === "visible" && cs.clip === "auto" && cs.clipPath === "none") continue;
      const r = a.getBoundingClientRect();
      const clipAll = cs.clip !== "auto" || cs.clipPath !== "none";
      if (cs.overflowX !== "visible" || clipAll) { box.left = Math.max(box.left, r.left); box.right = Math.min(box.right, r.right); }
      if (cs.overflowY !== "visible" || clipAll) { box.top = Math.max(box.top, r.top); box.bottom = Math.min(box.bottom, r.bottom); }
    }
    return box;
  },
  /* rects of the text an element renders itself (its own text nodes), as far
   * as its clipping ancestors show them; visually hidden text gives none */
  ownTextRects: (el, within) => {
    const out = [];
    let clip = null;
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
      clip = clip ?? window.__yb.clipBox(el, within);
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        const left = Math.max(r.left, clip.left), right = Math.min(r.right, clip.right), top = Math.max(r.top, clip.top), bottom = Math.min(r.bottom, clip.bottom);
        if (right - left > 1 && bottom - top > 1) out.push({ left, right, top, bottom, width: right - left, height: bottom - top });
      }
    }
    return out;
  },
  /* true when the element paints a surface of its own: a fill, an image or a border */
  painted: (el) => {
    const cs = getComputedStyle(el);
    const solid = (c) => !/^rgba?\\(.*,\\s*0\\)$|^transparent$/.test(c) && !/\\/\\s*0\\)$/.test(c);
    return cs.backgroundImage !== "none" || solid(cs.backgroundColor) || ["Top", "Right", "Bottom", "Left"].some((s) => parseFloat(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none" && solid(cs["border" + s + "Color"]));
  },
  /* number of lines the text inside an element takes */
  lineCount: (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = [];
    for (const r of range.getClientRects()) {
      if (r.width <= 0 || r.height <= 0) continue;
      if (!tops.some((t) => Math.abs(t - r.top) < r.height / 2)) tops.push(r.top);
    }
    return tops.length;
  },
  px: (v) => Math.round(v * 100) / 100,
};`;

/* Opens the home page at one width. Returns { page, ctx }; the caller closes ctx. */
export async function openHome(browser, base, vp, { live = 0, force, reducedMotion, auth, settle = pace.settle, density, init } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    reducedMotion: reducedMotion ? "reduce" : "no-preference",
  });
  await ctx.addInitScript({ content: PAGE_HELPERS });
  for (const script of init ? [].concat(init) : []) await ctx.addInitScript(script);
  const page = await ctx.newPage();
  await page.goto(homeUrl(base, { live, force, density: density ?? vp.density }), { waitUntil: pace.idle, timeout: 120000 });
  await page.waitForTimeout(settle);
  if (auth) await setAuth(page, AUTH_LABEL[auth]);
  return { page, ctx };
}

/* The DEV auth toggle for fixtures: same roles, names and classes as the app's. */
export function fixtureAuthToggle(initial = "in") {
  return `<div id="dev-auth"></div><script>(() => {
    const L = { in: "Hội viên", out: "Khách" };
    const order = ["out", "in"];
    let state = ${JSON.stringify(initial)}, open = false;
    const host = document.getElementById("dev-auth");
    const apply = () => {
      document.documentElement.dataset.auth = state;
      for (const el of document.querySelectorAll("[data-auth-only]")) el.hidden = el.dataset.authOnly !== state;
      host.innerHTML = open
        ? '<div role="group" aria-label="Trạng thái đăng nhập (dev)"><button aria-label="Đóng" id="dev-close">x</button><button class="cycle" id="dev-cycle"><span class="stateLabel">' + L[state] + "</span></button></div>"
        : '<button id="dev-open" aria-label="Mở bảng chuyển trạng thái đăng nhập (dev)" style="min-width:44px;min-height:44px">DEV</button>';
      const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
      on("dev-open", () => { open = true; apply(); });
      on("dev-close", () => { open = false; apply(); });
      on("dev-cycle", () => { state = order[(order.indexOf(state) + 1) % order.length]; apply(); });
    };
    window.addEventListener("DOMContentLoaded", apply);
  })();</script>`;
}

export const fixturePage = (body, { head = "" } = {}) =>
  `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>fixture</title><style>*{box-sizing:border-box}html,body{margin:0;background:#101010;color:#f5f5f5;font:16px/1.5 sans-serif}button,a{font:inherit;color:inherit}</style>${head}</head><body>${body}</body></html>`;

/* Serves `render(url) -> html` on a free local port. */
export async function serveFixture(render) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname !== "/") {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(render(url));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }),
  };
}

/* Self-test: `cases` = [{ label, render | setup, expect: "pass" | RegExp }].
 * A RegExp case passes only when the run fails AND a Fail line matches it. */
export async function runSelfTest(name, check, cases, makeEnv) {
  Object.assign(pace, { settle: 60, step: 40, idle: "load" });
  let ok = 0;
  const env = makeEnv ? await makeEnv() : {};
  try {
    for (const c of cases) {
      const report = new Report(name, { quiet: true });
      let extra = {};
      let srv = null;
      let thrown = null;
      try {
        if (c.render) {
          srv = await serveFixture(c.render);
          extra.base = srv.base;
        }
        if (c.setup) extra = { ...extra, ...(await c.setup()) };
        await check({ ...env, ...extra, report, selfTest: true });
      } catch (e) {
        thrown = e;
      } finally {
        if (srv) await srv.close();
        if (extra.cleanup) await extra.cleanup();
      }
      const code = thrown ? 2 : report.finish();
      const fails = report.lines.filter((l) => l.startsWith("Fail: "));
      /* `has`: a line of any kind that the run must also print, e.g. a Skip line */
      const said = !c.has || report.lines.some((l) => c.has.test(l));
      const pass = said && (c.expect === "pass" ? code === 0 : code === 1 && fails.some((l) => c.expect.test(l)));
      if (pass) ok++;
      const why = thrown ? `threw ${thrown.message}` : c.expect === "pass" ? fails[0] ?? report.lines.at(-1) : `no Fail line matching ${c.expect}; got ${fails[0] ?? report.lines.at(-1)}`;
      console.log(`  seed ${c.label}: ${pass ? "ok" : "UNEXPECTED " + why}`);
    }
  } finally {
    if (env.browser) await env.browser.close();
  }
  const hasClean = cases.some((c) => c.expect === "pass");
  const hasSeed = cases.some((c) => c.expect !== "pass");
  if (ok === cases.length && hasClean && hasSeed) {
    console.log(`${name} SELF-TEST OK ${ok}/${cases.length}`);
    return 0;
  }
  console.log(`${name} SELF-TEST FAILED ${ok}/${cases.length}`);
  return 1;
}

/* Entry point of a rendered check. */
export async function mainRendered(name, check, cases) {
  const o = parseArgs(name);
  if (o.selfTest) process.exit(await runSelfTest(name, check, cases, async () => ({ browser: await chromium.launch() })));
  if (!o.base) die(name, "--base http://localhost:<port> is required (or BASE, under scripts/with-dev-server.mjs)");
  const browser = await chromium.launch();
  const report = new Report(name);
  let code;
  try {
    await check({ browser, base: o.base, report, selfTest: false });
    code = report.finish();
  } catch (e) {
    report.fail("run", "the check runs to its end", e.message.split("\n")[0]);
    code = report.finish();
  } finally {
    await browser.close();
  }
  process.exit(code);
}

/* Entry point of a static check: `check({ root, report })`; self-test cases
 * give a `setup()` that returns `{ root, cleanup }` for a temp tree. */
export async function mainStatic(name, check, cases) {
  const o = parseArgs(name);
  if (o.selfTest) process.exit(await runSelfTest(name, check, cases));
  const report = new Report(name);
  await check({ root: ROOT, report, selfTest: false });
  process.exit(report.finish());
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Takes the pointer and the focus off the page content, so that neither a
 * hover nor a focus inside a region holds its motion. */
export async function standClear(page) {
  await page.mouse.move(1, 1);
  await page.evaluate(() => {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  });
}

/* Page-side readers shared by the motion checks. */
export const MOTION_HELPERS = `Object.assign(window.__yb, {
  heroIndex: () => [...document.querySelectorAll('[data-section="hero"] [role="tab"]')].findIndex((t) => t.getAttribute("aria-selected") === "true"),
  matchIndex: () => {
    const current = document.querySelector('[data-section="sports"] [aria-current="true"]');
    return current ? [...current.parentElement.children].indexOf(current) : -1;
  },
  animations: (root) => root.getAnimations({ subtree: true }).map((a) => (a.animationName || a.transitionProperty || "animation") + "/" + a.playState),
  pauseButton: (root) => [...root.querySelectorAll("button[aria-pressed]")].find((b) => /tạm dừng chuyển động/i.test(window.__yb.name(b))) ?? null,
});`;
