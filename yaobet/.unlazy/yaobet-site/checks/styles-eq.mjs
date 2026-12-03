#!/usr/bin/env node
/* Style equality of `/` (GATES S13), `live=0`, at 375 and 1440, guest and member.
 * Per context: the element count and, for every element keyed by its DOM path
 * (`tag:nth-child` from body), the computed `color`, `background-*`,
 * `border-*` (radius included), `padding-*`, `font-*`, `line-height`,
 * `letter-spacing` and `box-shadow`. Animations and transitions are cancelled
 * before reading, the pointer is parked at 1,1 and nothing has focus, so a
 * dump is the page at rest. DEV tooling is left out.
 *   --capture <file>  writes the dump; a failed capture writes no file (and
 *                     removes an older one at that path);
 *   --compare <file>  compares the current dump with the file, on every
 *                     context (a context absent from the file fails).
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/styles-eq.mjs (--capture <file> | --compare <file>)
 *        node .unlazy/yaobet-site/checks/styles-eq.mjs --self-test */

import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { AUTHS, BOTH, FIXTURE_AUTH, Report, eachContext, fixturePage, mainSite, readJson, served, tempDir, writeJson } from "./_lib/site.mjs";

const SIDES = ["top", "right", "bottom", "left"];
export const PROPS = [
  "color",
  "background-color", "background-image", "background-position", "background-size", "background-repeat", "background-clip", "background-origin", "background-attachment", "background-blend-mode",
  ...SIDES.flatMap((s) => [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`]),
  "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
  "border-image-source", "border-image-slice", "border-image-width", "border-image-outset", "border-image-repeat", "border-collapse", "border-spacing",
  ...SIDES.map((s) => `padding-${s}`),
  "font-family", "font-size", "font-weight", "font-style", "font-stretch", "font-variant-caps", "font-variant-ligatures", "font-variant-numeric", "font-variant-east-asian", "font-feature-settings", "font-variation-settings", "font-kerning", "font-optical-sizing", "font-size-adjust", "font-synthesis",
  "line-height", "letter-spacing", "box-shadow",
];

async function read(props) {
  const yb = window.__yb;
  for (const a of document.getAnimations()) {
    try {
      a.cancel();
    } catch {}
  }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const values = [];
  const index = new Map();
  const intern = (v) => {
    if (!index.has(v)) {
      index.set(v, values.length);
      values.push(v);
    }
    return index.get(v);
  };
  const els = {};
  const walk = (el, key) => {
    const cs = getComputedStyle(el);
    els[key] = props.map((p) => intern(cs.getPropertyValue(p)));
    let i = 0;
    for (const c of el.children) {
      i++;
      if (yb.isDev(c) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK|META)$/.test(c.tagName)) continue;
      walk(c, `${key}>${c.tagName.toLowerCase()}:${i}`);
    }
  };
  walk(document.body, "body");
  return { count: Object.keys(els).length, values, els };
}

export async function dump(browser, base, report) {
  const out = { kind: "styles-eq", route: "/", props: PROPS, contexts: {} };
  await eachContext(browser, base, report, { routes: ["/"], viewports: BOTH, auths: AUTHS, id: "styles-eq" }, async (page, { vp, auth }) => {
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.activeElement && document.activeElement !== document.body && document.activeElement.blur());
    out.contexts[`${vp.name}:${auth}`] = await page.evaluate(read, PROPS);
  });
  return out;
}

/* Every context a dump must hold. */
const CONTEXTS = BOTH.flatMap((vp) => AUTHS.map((auth) => `${vp.name}:${auth}`));

async function check({ browser, base, report, opts }) {
  if (opts.capture) {
    const before = report.nFail;
    const d = await dump(browser, base, report);
    for (const [key, c] of Object.entries(d.contexts)) report.expect(`/:${key}:read (${c.count} elements, ${c.values.length} distinct values)`, "a rendered page", c.count < 5 ? [`${c.count} elements`] : []);
    report.expect("styles-eq:contexts", "4 contexts dumped (375 and 1440, guest and member)", Object.keys(d.contexts).length === 4 ? [] : [`${Object.keys(d.contexts).length} contexts`]);
    if (report.nFail > before) {
      rmSync(opts.capture, { force: true });
      report.note(`capture failed: ${opts.capture} not written`);
      return;
    }
    writeJson(opts.capture, d);
    report.note(`wrote ${opts.capture}`);
    return;
  }
  const ref = readJson(opts.compare);
  if (ref.kind !== "styles-eq") throw new Error(`${opts.compare} is not a styles-eq dump`);
  report.expect("styles-eq:props", "the dump holds the same property list", ref.props.join() === PROPS.join() ? [] : [`dump has ${ref.props.length} properties`]);
  const got = await dump(browser, base, report);
  for (const key of CONTEXTS) {
    const a = ref.contexts?.[key];
    const b = got.contexts[key];
    if (!a || !a.els || typeof a.els !== "object" || !Array.isArray(a.values)) {
      report.fail(`/:${key}`, `the context is in ${opts.compare}`, a ? "no element styles" : "absent from the dump");
      continue;
    }
    if (!b) {
      report.fail(`/:${key}`, "the context was read", "missing");
      continue;
    }
    report.expect(`/:${key}:count`, `${a.count} elements`, a.count === b.count ? [] : [`${b.count} elements`]);
    const diffs = [];
    let changed = 0;
    for (const [k, va] of Object.entries(a.els)) {
      const vb = b.els[k];
      if (!vb) {
        changed++;
        if (diffs.length < 8) diffs.push(`${k} missing`);
        continue;
      }
      const props = ref.props.filter((_, i) => a.values[va[i]] !== b.values[vb[i]]);
      if (props.length) {
        changed++;
        if (diffs.length < 8) diffs.push(`${k} ${props.slice(0, 3).map((p) => `${p}: ${a.values[va[ref.props.indexOf(p)]]} -> ${b.values[vb[ref.props.indexOf(p)]]}`).join(", ")}`);
      }
    }
    for (const k of Object.keys(b.els)) if (!a.els[k]) {
      changed++;
      if (diffs.length < 8) diffs.push(`${k} added`);
    }
    report.expect(`/:${key}:styles (${a.count} elements)`, "every element's computed styles equal the dump", changed ? [`${changed} elements differ`, ...diffs] : []);
  }
}

/* ---- self-test --------------------------------------------------------- */

const page = ({ cardBg = "#202020", extra = "", radius = "12px", font = "16px" } = {}) => () =>
  fixturePage(`${FIXTURE_AUTH}<div data-skin="home"><header class="h">Yaobet</header><main><section class="card">Thẻ<button class="cta">Chơi</button></section>${extra}</main></div>`, {
    head: `<style>.card{background:${cardBg};border:1px solid #333;border-radius:${radius};padding:12px;font-size:${font}}.cta{transition:background 2s;animation:pulse 3s infinite}.cta:hover{background:#d4af37}@keyframes pulse{50%{box-shadow:0 0 8px #d4af37}}</style>`,
  });

const pair = (a, b, { edit } = {}) => async () => {
  let current = a;
  const t = tempDir();
  const file = path.join(t.dir, "styles.json");
  const setup = await served((u) => current(u), { compare: file })();
  const browser = await chromium.launch();
  try {
    const d = await dump(browser, setup.base, new Report("STYLES-EQ", { quiet: true }));
    if (edit) edit(d);
    writeJson(file, d);
  } finally {
    await browser.close();
  }
  current = b;
  return { ...setup, cleanup: async () => { await setup.cleanup(); t.cleanup(); } };
};

/* A capture into a temp file that already holds an older dump. */
const capture = (render) => async () => {
  const t = tempDir();
  const file = path.join(t.dir, "styles.json");
  writeFileSync(file, "{}");
  const setup = await served(render, { capture: file })();
  return { ...setup, cleanup: async () => { await setup.cleanup(); t.cleanup(); } };
};
const bare = () => fixturePage(`${FIXTURE_AUTH}<main>Trang</main>`);

await mainSite(
  "STYLES-EQ",
  check,
  [
    { label: "two captures of the same page compare equal (animation and hover at rest)", setup: pair(page(), page()), expect: "pass" },
    { label: "a changed background is caught", setup: pair(page(), page({ cardBg: "#2a1010" })), expect: /\/:375:guest:styles .*section:1 background-color: rgb\(32, 32, 32\) -> rgb\(42, 16, 16\)/ },
    { label: "a changed radius is caught", setup: pair(page(), page({ radius: "14px" })), expect: /\/:1440:member:styles .*border-top-left-radius: 12px -> 14px/ },
    { label: "a changed font size is caught", setup: pair(page(), page({ font: "15px" })), expect: /:styles .*font-size: 16px -> 15px/ },
    { label: "an added element is caught by the count", setup: pair(page(), page({ extra: "<p>mới</p>" })), expect: /\/:375:member:count .*elements/ },
    { label: "a dump with one context removed is caught", setup: pair(page(), page(), { edit: (d) => delete d.contexts["1440:guest"] }), expect: /\/:1440:guest \| .*absent from the dump/ },
    { label: "a dump with no context is caught", setup: pair(page(), page(), { edit: (d) => { d.contexts = {}; } }), expect: /\/:375:member \| .*absent from the dump/ },
    { label: "a failed capture (a page of under 5 elements) writes no file", setup: capture(bare), expect: /:read .*elements/, has: /capture failed: .* not written/ },
  ],
  {
    spec: { values: ["--capture", "--compare"] },
    prepare: (o) => {
      if (!!o.capture === !!o.compare) {
        console.error("STYLES-EQ: give exactly one of --capture <file> or --compare <file>");
        process.exit(1);
      }
      if (o.routes) console.error("STYLES-EQ: --routes is ignored; styles-eq reads / only");
      return { capture: o.capture, compare: o.compare };
    },
  },
);
