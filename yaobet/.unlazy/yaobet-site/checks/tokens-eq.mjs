#!/usr/bin/env node
/* Token equality (GATES S13; ADR-005 §4 P1.5 and the PM ruling on directive 2).
 * Dumps the computed value of every custom property declared in tokens.css,
 * themes.css and brands.css at 6a10af8 (names read with `git show`), on
 * `document.documentElement` and on the `[data-skin="home"]` wrapper, at 375
 * and 1440, guest and member, on one route (`--route`, default `/`).
 *   --capture <file>  writes the dump; passes when every context was read and
 *                     the wrapper exists. A failed capture writes no file (and
 *                     removes an older one at that path);
 *   --compare <file>  reads the current dump and compares it with the file,
 *                     on every context (a context absent from the file fails);
 *   --allow-from <TOKEN-MAP.md>  names in `mapped` rows may differ, on
 *                     `documentElement` only. On the wrapper every property
 *                     must equal the file. An absent map fails.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/tokens-eq.mjs (--capture <file> | --compare <file> [--allow-from <map>]) [--route <path>]
 *        node .unlazy/yaobet-site/checks/tokens-eq.mjs --self-test */

import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { AUTHS, BOTH, FIXTURE_AUTH, REF, Report, eachContext, fixturePage, gitShow, mainSite, readJson, readTokenMap, resolveRoutes, served, tempDir, writeJson } from "./_lib/site.mjs";

const TOKEN_FILES = ["src/styles/tokens.css", "src/styles/themes.css", "src/styles/brands.css"];

/* Custom property names declared in a stylesheet text (comments dropped). */
export function declaredNames(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...new Set([...text.matchAll(/(?:^|[;{\s])(--[a-zA-Z0-9_-]+)\s*:/g)].map((m) => m[1]))];
}

export function refNames() {
  return [...new Set(TOKEN_FILES.flatMap((f) => declaredNames(gitShow(REF, f))))].sort();
}

function read(names) {
  const val = (el) => {
    const cs = getComputedStyle(el);
    return Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()]));
  };
  const wrappers = document.querySelectorAll('[data-skin="home"]');
  return { root: val(document.documentElement), home: wrappers.length ? val(wrappers[0]) : null, homeCount: wrappers.length };
}

/* The dump of one route: { kind, ref, route, names, contexts: { "<vp>:<auth>": { root, home, homeCount } } }. */
export async function dump(browser, base, report, { route, names }) {
  const out = { kind: "tokens-eq", ref: REF, route, names, contexts: {} };
  await eachContext(browser, base, report, { routes: [route], viewports: BOTH, auths: AUTHS, id: "tokens-eq" }, async (page, { vp, auth }) => {
    out.contexts[`${vp.name}:${auth}`] = await page.evaluate(read, names);
  });
  return out;
}

/* Every context a dump must hold. */
const CONTEXTS = BOTH.flatMap((vp) => AUTHS.map((auth) => `${vp.name}:${auth}`));

const diff = (a, b, names, allow) => names.filter((n) => !allow.has(n) && (a?.[n] ?? null) !== (b?.[n] ?? null)).map((n) => `${n}: ${JSON.stringify(a?.[n] ?? null)} -> ${JSON.stringify(b?.[n] ?? null)}`);

async function check({ browser, base, report, opts }) {
  const names = opts.names ?? refNames();
  const route = opts.route ?? "/";
  if (!opts.capture && !opts.compare) throw new Error("one of --capture <file> or --compare <file> is required");
  if (opts.capture) {
    const before = report.nFail;
    const d = await dump(browser, base, report, { route, names });
    for (const [key, c] of Object.entries(d.contexts)) {
      const empty = names.filter((n) => c.root[n] === "").length;
      report.expect(`${route}:${key}:read (${names.length} names, ${empty} empty on documentElement)`, "custom properties read on documentElement", names.length === 0 || empty === names.length ? ["no value read"] : []);
      report.expect(`${route}:${key}:wrapper`, 'one [data-skin="home"] wrapper to read', c.homeCount === 1 ? [] : [`${c.homeCount} wrappers`]);
    }
    report.expect("tokens-eq:contexts", "4 contexts dumped (375 and 1440, guest and member)", Object.keys(d.contexts).length === 4 ? [] : [`${Object.keys(d.contexts).length} contexts`]);
    if (report.nFail > before) {
      rmSync(opts.capture, { force: true });
      report.note(`capture failed: ${opts.capture} not written`);
      return;
    }
    writeJson(opts.capture, d);
    report.note(`wrote ${opts.capture} (${route}, ${names.length} names)`);
    return;
  }
  const ref = readJson(opts.compare);
  if (ref.kind !== "tokens-eq") throw new Error(`${opts.compare} is not a tokens-eq dump`);
  let allow = new Set();
  if (opts.allowFrom) {
    const map = readTokenMap(opts.allowFrom);
    if (map.absent) report.fail("tokens-eq:allow-from", `${opts.allowFrom} exists`, "absent");
    else {
      report.expect("tokens-eq:allow-from", "every TOKEN-MAP table row is | name | promoted|mapped|kept | ... |", map.bad);
      allow = new Set(map.rows.filter((r) => r.status === "mapped").map((r) => r.name));
      report.note(`allow-from ${opts.allowFrom}: ${allow.size} mapped names may differ on documentElement`);
    }
  }
  report.expect("tokens-eq:names", `the dump holds the ${names.length} names declared at ${REF}`, ref.names.join() === names.join() ? [] : [`dump has ${ref.names.length} names`]);
  const got = await dump(browser, base, report, { route, names });
  for (const key of CONTEXTS) {
    const a = ref.contexts?.[key];
    const b = got.contexts[key];
    if (!a || typeof a.root !== "object" || a.root === null) {
      report.fail(`${route}:${key}`, `the context is in ${opts.compare}`, a ? "no documentElement values" : "absent from the dump");
      continue;
    }
    if (!b) {
      report.fail(`${route}:${key}`, "the context was read", "missing");
      continue;
    }
    report.expect(`${route}:${key}:documentElement vs ${ref.route}`, `every value equal${allow.size ? ` (${allow.size} mapped names exempt)` : ""}`, diff(a.root, b.root, names, allow));
    report.expect(
      `${route}:${key}:home vs ${ref.route}`,
      'every value on [data-skin="home"] equal (no exemption)',
      a.home === null || b.home === null ? [`wrapper ${a.home === null ? "absent in the dump" : ""}${b.home === null ? "absent now" : ""}`] : diff(a.home, b.home, names, new Set()),
    );
  }
}

/* ---- self-test --------------------------------------------------------- */

const NAMES = ["--a", "--b", "--c"];
const css = ({ rootC = "4px", homeC = "4px", rootA = "#111111", wrapper = true } = {}) => (url) =>
  url.pathname === "/vip" ? css({ rootA: "#5a1020", wrapper: false })(new URL("http://x/")) : fixturePage(`${FIXTURE_AUTH}${wrapper ? '<div data-skin="home"><main>Trang</main></div>' : "<main>Trang</main>"}`, {
    head: `<style>:root{--a:${rootA};--b:var(--a);--c:${rootC}} [data-skin="home"]{--b:#222222;--c:${homeC}}</style>`,
  });

/* Captures version A into a temp file, then serves version B for the compare. */
const pair = (a, b, { map, route = "/", edit } = {}) => async () => {
  let current = a;
  const t = tempDir();
  const file = path.join(t.dir, "tokens.json");
  const setup = await served((u) => current(u), { names: NAMES, route, compare: file })();
  const browser = await chromium.launch();
  try {
    const d = await dump(browser, setup.base, new Report("TOKENS-EQ", { quiet: true }), { route: "/", names: NAMES });
    if (edit) edit(d);
    writeJson(file, d);
  } finally {
    await browser.close();
  }
  current = b;
  if (map !== undefined) {
    const mf = path.join(t.dir, "TOKEN-MAP.md");
    if (map !== null) writeFileSync(mf, map);
    setup.opts.allowFrom = mf;
  }
  return { ...setup, cleanup: async () => { await setup.cleanup(); t.cleanup(); } };
};

/* A capture into a temp file that already holds an older dump. */
const capture = (render) => async () => {
  const t = tempDir();
  const file = path.join(t.dir, "tokens.json");
  writeFileSync(file, "{}");
  const setup = await served(render, { names: NAMES, route: "/", capture: file })();
  return { ...setup, cleanup: async () => { await setup.cleanup(); t.cleanup(); } };
};

const MAP_C = "| name | status | before | after | reason |\n|---|---|---|---|---|\n| --c | mapped | 4px | 6px | flat |\n";
await mainSite(
  "TOKENS-EQ",
  check,
  [
    { label: "two captures of the same page compare equal", setup: pair(css(), css()), expect: "pass" },
    { label: "a changed value on documentElement is caught", setup: pair(css(), css({ rootA: "#333333" })), expect: /\/:375:guest:documentElement .*--a: "#111111" -> "#333333"/ },
    { label: "another route with another palette and no wrapper, against the dump of /, is caught", setup: pair(css(), css(), { route: "/vip" }), expect: /\/vip:1440:guest:documentElement vs \/ .*--a: "#111111" -> "#5a1020"/ },
    { label: "a mapped name may differ on documentElement", setup: pair(css(), css({ rootC: "6px" }), { map: MAP_C }), expect: "pass" },
    { label: "a mapped name that differs on the home wrapper is caught (no exemption there)", setup: pair(css(), css({ rootC: "6px", homeC: "6px" }), { map: MAP_C }), expect: /\/:1440:member:home .*--c: "4px" -> "6px"/ },
    { label: "a changed home-scope value is caught", setup: pair(css(), css({ homeC: "9px" })), expect: /\/:375:member:home .*--c: "4px" -> "9px"/ },
    { label: "an absent --allow-from map is caught", setup: pair(css(), css(), { map: null }), expect: /tokens-eq:allow-from .*absent/ },
    { label: "a route without the wrapper is caught", setup: pair(css(), css({ wrapper: false })), expect: /:home .*absent now/ },
    { label: "a dump with one context removed is caught", setup: pair(css(), css(), { edit: (d) => delete d.contexts["1440:member"] }), expect: /\/:1440:member \| .*absent from the dump/ },
    { label: "a dump with no context is caught", setup: pair(css(), css(), { edit: (d) => { d.contexts = {}; } }), expect: /\/:375:guest \| .*absent from the dump/ },
    { label: "a failed capture (no wrapper) writes no file", setup: capture(css({ wrapper: false })), expect: /:wrapper .*0 wrappers/, has: /capture failed: .* not written/ },
  ],
  {
    spec: { values: ["--capture", "--compare", "--allow-from", "--route"] },
    prepare: (o) => {
      if (!!o.capture === !!o.compare) {
        console.error("TOKENS-EQ: give exactly one of --capture <file> or --compare <file>");
        process.exit(1);
      }
      if (o.routes) console.error("TOKENS-EQ: --routes is ignored; give one route with --route <path>");
      const [route] = resolveRoutes("TOKENS-EQ", o.route ?? "/");
      return { route, capture: o.capture, compare: o.compare, allowFrom: o.allowFrom };
    },
  },
);
