#!/usr/bin/env node
/* The transitive reader rule of ADR-005 §4 P1.5, static, no server. For every
 * `mapped` row of docs/sitewide-reskin/TOKEN-MAP.md (or `--map <file>`):
 *   - the closure of the name: the name, and every custom property declared in
 *     tokens.css, themes.css, brands.css or tw-theme.css whose value reads a
 *     name already in the closure (multi-line values included), to a fixed point;
 *   - no file under src/components/home/**, src/styles/areas/home*.css or
 *     src/ui/** reads a name of the closure (`--name` as a whole word: `var()`,
 *     a style object, a Tailwind arbitrary value), nor a Tailwind utility of a
 *     `--color-*` name of the closure (`bg-x`, `text-x`, `border-x`, ... for
 *     `--color-x`, with variants and `/alpha`).
 * One assertion per mapped row; a map with no mapped row passes with
 * `TOKEN-READERS OK 0/0`. An absent map, a map without the header row
 * `| name | status | before | after | reason |`, or a table row that is not
 * `| --name | promoted|mapped|kept | ... |`, fails.
 *
 * Usage: node .unlazy/yaobet-site/checks/token-readers.mjs [--map <TOKEN-MAP.md>] [--self-test] */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { tempTree, walk } from "../../yaobet-home/checks/_lib/static.mjs";
import { ROOT, Report, parseArgs, readTokenMap } from "./_lib/site.mjs";
import { runSelfTest } from "../../yaobet-home/checks/_lib/core.mjs";

const NAME = "TOKEN-READERS";
const MAP = "docs/sitewide-reskin/TOKEN-MAP.md";
const TOKEN_FILES = ["src/styles/tokens.css", "src/styles/themes.css", "src/styles/brands.css", "src/styles/tw-theme.css"];
const UTIL = "(?:bg|text|border(?:-[trblxyse])?|outline|ring(?:-offset)?|fill|stroke|from|via|to|shadow|inset-shadow|inset-ring|drop-shadow|accent|caret|decoration|divide|placeholder|scrollbar-thumb|scrollbar-track)";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* name -> value text, every declaration of the token files (comments dropped). */
function declarations(root) {
  const decl = [];
  for (const f of TOKEN_FILES) {
    const abs = path.join(root, f);
    if (!existsSync(abs)) continue;
    const text = readFileSync(abs, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
    for (const m of text.matchAll(/(?:^|[;{\s])(--[a-zA-Z0-9_-]+)\s*:([^;{}]*)/g)) decl.push({ file: f, name: m[1], value: m[2] });
  }
  return decl;
}

export function closure(name, decl) {
  const set = new Set([name]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const d of decl) {
      if (set.has(d.name)) continue;
      if ([...set].some((n) => new RegExp(`(?<![\\w-])${esc(n)}(?![\\w-])`).test(d.value))) {
        set.add(d.name);
        grew = true;
      }
    }
  }
  return set;
}

function readerFiles(root) {
  return [
    ...walk(root, "src/components/home"),
    ...walk(root, "src/styles/areas").filter((f) => /^home[^/]*\.css$/.test(path.basename(f))),
    ...walk(root, "src/ui"),
  ].filter((f) => /\.(css|scss|tsx?|jsx?|mjs|mdx)$/.test(f));
}

async function check({ root, report, opts }) {
  const mapFile = opts.map ?? MAP;
  const abs = path.isAbsolute(mapFile) ? mapFile : path.join(root, mapFile);
  const map = readTokenMap(abs);
  if (map.absent) {
    report.fail("token-readers:map", `${mapFile} exists (written by the palette shard)`, "absent");
    return;
  }
  if (!map.table) {
    report.fail("token-readers:map", `${mapFile} holds the TOKEN-MAP table (header row: name, status, before, after, reason)`, "no TOKEN-MAP table");
    return;
  }
  if (map.bad.length) report.expect("token-readers:map-rows", "every TOKEN-MAP table row is | --name | promoted|mapped|kept | ... |", map.bad);
  const mapped = map.rows.filter((r) => r.status === "mapped");
  const missing = TOKEN_FILES.filter((f) => !existsSync(path.join(root, f)));
  if (mapped.length && missing.length) report.fail("token-readers:token-files", "the four token files exist", missing.join(", "));
  const decl = declarations(root);
  const files = readerFiles(root).map((f) => ({ f, lines: readFileSync(path.join(root, f), "utf8").split("\n") }));
  for (const row of mapped) {
    const names = closure(row.name, decl);
    const res = [...names].map((n) => new RegExp(`(?<![\\w-])${esc(n)}(?![\\w-])`));
    for (const n of names) {
      const m = /^--color-(.+)$/.exec(n);
      if (m) res.push(new RegExp(`(?<![\\w-])${UTIL}-${esc(m[1])}(?:\\/[\\w.%-]+)?(?![\\w-])`));
    }
    const hits = [];
    for (const { f, lines } of files) lines.forEach((text, i) => { if (res.some((re) => re.test(text))) hits.push(`${f}:${i + 1} ${text.trim().slice(0, 80)}`); });
    report.expect(`token-readers:${row.name} (TOKEN-MAP line ${row.line}; closure ${[...names].join(" ")})`, "no reader in src/components/home/**, src/styles/areas/home*.css, src/ui/**", hits);
  }
  report.note(`${mapped.length} mapped rows of ${map.rows.length}; ${files.length} reader files`);
}

/* `TOKEN-READERS OK n/n`; with no mapped row (and nothing failed) `OK 0/0`. */
function finish(report) {
  if (report.nFail === 0 && report.nOk === 0) {
    report.say(`${NAME} OK 0/0`);
    return 0;
  }
  return report.finish();
}

/* ---- self-test --------------------------------------------------------- */

const ROW = (name, status = "mapped") => `| ${name} | ${status} | before | after | reason |\n`;
const HEAD = "| name | status | before | after | reason |\n|---|---|---|---|---|\n";
const tree = (o = {}) => () => {
  const files = {
    "src/styles/tokens.css": ":root {\n  --wine: #5a1020;\n  --page-bloom: radial-gradient(\n    var(--wine) 0%,\n    transparent 60%);\n  --ink: #fff;\n}\n",
    "src/styles/themes.css": "",
    "src/styles/brands.css": "",
    "src/styles/tw-theme.css": "@theme {\n  --color-bloom: var(--page-bloom);\n  --color-ink: var(--ink);\n}\n",
    "src/components/home/Card.tsx": "export const Card = () => <div className=\"text-ink bg-[var(--ink)]\" />;\n",
    "src/styles/areas/home-chrome.css": ".x { color: var(--ink); }\n",
    "src/ui/Button.tsx": "export const B = () => null;\n",
    "src/app/page.tsx": "export default () => <div style={{ background: 'var(--page-bloom)' }} />;\n",
    "docs/sitewide-reskin/TOKEN-MAP.md": o.map ?? `${HEAD}${ROW("--page-bloom")}${ROW("--ink", "kept")}`,
    ...(o.extra ?? {}),
  };
  for (const k of Object.keys(files)) if (files[k] === undefined) delete files[k];
  return tempTree(files);
};

const cases = [
  { label: "a mapped name read only outside the home and ui files passes", setup: tree(), expect: "pass" },
  { label: "an empty TOKEN-MAP passes with OK 0/0", setup: tree({ map: HEAD }), expect: "pass" },
  { label: "a direct read in src/ui is caught", setup: tree({ extra: { "src/ui/Button.tsx": "export const s = { background: 'var(--page-bloom)' };\n" } }), expect: /token-readers:--page-bloom .*src\/ui\/Button\.tsx:1/ },
  { label: "a read of a custom property derived from it (multi-line value) is caught", setup: tree({ map: `${HEAD}${ROW("--wine")}`, extra: { "src/styles/areas/home.css": ".hero { background: var(--page-bloom); }\n" } }), expect: /token-readers:--wine .*closure --wine --page-bloom.*home\.css:1/ },
  { label: "a Tailwind utility of a derived --color-* name is caught", setup: tree({ extra: { "src/components/home/Hero.tsx": "export const H = () => <div className=\"md:bg-bloom/80\" />;\n" } }), expect: /token-readers:--page-bloom .*Hero\.tsx:1/ },
  { label: "a malformed TOKEN-MAP row is caught", setup: tree({ map: `${HEAD}| --page-bloom | remapped | a | b | c |\n` }), expect: /token-readers:map-rows .*line 3/ },
  { label: "a TOKEN-MAP file with no table is caught", setup: tree({ map: "# TOKEN-MAP\n\nNo rows yet.\n" }), expect: /token-readers:map .*no TOKEN-MAP table/ },
  { label: "a TOKEN-MAP with rows but no header row is caught", setup: tree({ map: ROW("--page-bloom") }), expect: /token-readers:map .*no TOKEN-MAP table/ },
  { label: "an absent TOKEN-MAP is caught", setup: tree({ extra: { "docs/sitewide-reskin/TOKEN-MAP.md": undefined } }), expect: /token-readers:map .*absent/ },
];

const o = parseArgs(NAME, { values: ["--map"] });
if (o.selfTest) {
  /* the runner reads `finish()`, which needs one OK line: a run with no mapped
   * row and no failure gets one, as the `OK 0/0` of the real run */
  const wrapped = async (env) => {
    await check({ ...env, opts: {} });
    if (env.report.nOk === 0 && env.report.nFail === 0) env.report.ok("token-readers:no-mapped-row");
  };
  process.exit(await runSelfTest(NAME, wrapped, cases));
}
const report = new Report(NAME);
await check({ root: ROOT, report, opts: { map: o.map } });
process.exit(finish(report));
