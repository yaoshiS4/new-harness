#!/usr/bin/env node
/* Gate H4 (reader rule): no file outside the three token files reads a `--hm-*`
 * custom property. The handoff primitives are declared in tokens.css, re-pointed
 * in themes.css and exposed to utilities in tw-theme.css; every other file reads
 * semantic or `--home-*` names.
 *
 * A read is `var(--hm-…)` in a stylesheet, or the name anywhere in a script
 * (a style object, `getPropertyValue`, a class string).
 *
 * Usage: node .unlazy/yaobet-home/checks/hm-readers.mjs [--self-test] */

import { existsSync } from "node:fs";
import path from "node:path";
import { mainStatic } from "./_lib/core.mjs";
import { grep, tempTree, walk } from "./_lib/static.mjs";

const TOKEN_FILES = ["src/styles/tokens.css", "src/styles/themes.css", "src/styles/tw-theme.css"];
const STYLE = /\.(css|scss)$/;
const SCRIPT = /\.(tsx?|jsx?|mjs|cjs|mdx)$/;
const READ_IN_STYLE = /var\(\s*--hm-[a-z0-9-]+/i;
const READ_IN_SCRIPT = /--hm-[a-z0-9-]+/i;
const DECLARED = /^\s*--hm-[a-z0-9-]+\s*:/i;

async function check({ root, report }) {
  const missing = TOKEN_FILES.filter((f) => !existsSync(path.join(root, f)));
  report.expect("hm-readers:token-files", `the three token files exist (${TOKEN_FILES.join(", ")})`, missing.map((f) => `${f} missing`));
  const declared = existsSync(path.join(root, TOKEN_FILES[0])) ? grep(root, TOKEN_FILES[0], DECLARED).length : 0;
  report.expect("hm-readers:declared", `${TOKEN_FILES[0]} declares --hm-* primitives`, declared > 0 ? [] : ["no --hm-* declaration found"]);

  const files = walk(root, "src").filter((f) => !TOKEN_FILES.includes(f.split(path.sep).join("/")) && (STYLE.test(f) || SCRIPT.test(f)));
  let hits = 0;
  for (const f of files) {
    for (const h of grep(root, f, STYLE.test(f) ? READ_IN_STYLE : READ_IN_SCRIPT)) {
      hits++;
      report.fail(`${h.file}:${h.line}`, "no --hm-* read outside the three token files", h.text);
    }
  }
  if (hits === 0) report.ok(`hm-readers:no-read (${files.length} files under src)`);
}

const TOKENS = ":root {\n  --hm-gold-500: #d4af37;\n  --home-amount: var(--hm-gold-500);\n}\n";
const tree = (extra) => () =>
  tempTree({
    "src/styles/tokens.css": TOKENS,
    "src/styles/themes.css": ":root:has([data-skin='home']) { --accent: var(--hm-gold-500); }\n",
    "src/styles/tw-theme.css": "@theme { --color-home-gold: var(--hm-gold-500); }\n",
    "src/styles/areas/home.css": "/* --hm-gold-500 is aliased as --home-amount */\n.hp-card { color: var(--home-amount); }\n",
    "src/components/home/Card.tsx": "export const Card = () => <div style={{ color: 'var(--home-amount)' }} />;\n",
    ...extra,
  });

await mainStatic("HM-READERS", check, [
  { label: "clean tree passes", setup: tree({}), expect: "pass" },
  { label: "stylesheet read is caught", setup: tree({ "src/styles/areas/home.css": ".hp-card {\n  color: var(--hm-gold-500);\n}\n" }), expect: /src\/styles\/areas\/home\.css:2 .*var\(--hm-gold-500\)/ },
  { label: "script read is caught", setup: tree({ "src/components/home/Card.tsx": "const c = getComputedStyle(el).getPropertyValue('--hm-gold-500');\n" }), expect: /src\/components\/home\/Card\.tsx:1 / },
  { label: "missing token file is caught", setup: () => tempTree({ "src/styles/tokens.css": TOKENS, "src/styles/themes.css": "" }), expect: /hm-readers:token-files/ },
]);
