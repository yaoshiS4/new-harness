#!/usr/bin/env node
/* Gate H33 (code part): no plan or audit tag in the home code. Runs the gate's
 * pattern over the paths the gate names: src/components/home, src/lib/home,
 * src/app/(home) and the three home stylesheets. The home page file is
 * src/app/page.tsx or src/app/(home)/page.tsx, whichever exists, and is
 * scanned in either place.
 *
 * Usage: node .unlazy/yaobet-home/checks/tags.mjs [--self-test] */

import { homePageFile, mainStatic } from "./_lib/core.mjs";
import { grep, tempTree, walk } from "./_lib/static.mjs";

const TAG = /PR-H|D-H[0-9]|QC-[0-9]|\bF[0-9]{2}\b|\bC[0-9]{1,2}\b:|ADR-|Wave [0-9]|W[0-9]b?\b/;

/* The paths of the H33 line in GATES.md, in its order. */
const DIRS = ["src/components/home", "src/lib/home", "src/app/(home)"];
const STYLESHEETS = ["src/styles/areas/home.css", "src/styles/areas/home-chrome.css", "src/styles/areas/home-panels.css"];

async function check({ root, report }) {
  const page = homePageFile(root);
  report.expect("tags:page-file", "src/app/page.tsx or src/app/(home)/page.tsx exists", page ? [] : ["neither exists"]);
  const sheets = STYLESHEETS.map((rel) => ({ rel, found: walk(root, rel) }));
  report.expect("tags:stylesheets", "the three home stylesheets exist", sheets.filter((s) => s.found.length === 0).map((s) => `${s.rel} missing`));
  const files = [...new Set([...DIRS.flatMap((rel) => walk(root, rel)), ...sheets.flatMap((s) => s.found), ...(page ? [page] : [])])];
  report.expect("tags:scope", "home files to scan", files.some((f) => f.startsWith("src/components/home/") || f.startsWith("src/lib/home/")) ? [] : ["no file under src/components/home or src/lib/home"]);
  let hits = 0;
  for (const f of files) {
    for (const h of grep(root, f, TAG)) {
      hits++;
      report.fail(`${h.file}:${h.line}`, "no plan or audit tag", h.text);
    }
  }
  if (hits === 0) report.ok(`tags:none (${files.length} files)`);
}

/* `extra` replaces or adds files; a `null` value leaves that file out. */
const present = (files) => Object.fromEntries(Object.entries(files).filter(([, content]) => content !== null));
const tree = (extra, page = "src/app/page.tsx") => () =>
  tempTree(present({
    [page]: "/* The home page. */\nexport default function Home() { return null; }\n",
    "src/components/home/Hero.tsx": "/* Slides wrap forward through a copy of the first slide. */\nexport const Hero = () => null;\n",
    "src/lib/home/badge.ts": "export const order = ['new', 'hot', 'jackpot'];\n",
    "src/styles/areas/home.css": "/* Section rhythm of the home page. */\n.hp-section { display: block; }\n",
    "src/styles/areas/home-chrome.css": ".home-chrome { display: block; }\n",
    "src/styles/areas/home-panels.css": ".hn-panel { display: block; }\n",
    ...extra,
  }));

await mainStatic("TAGS", check, [
  { label: "clean tree passes", setup: tree({}), expect: "pass" },
  { label: "clean tree with the page under (home) passes", setup: tree({}, "src/app/(home)/page.tsx"), expect: "pass" },
  { label: "ruling tag in a component is caught", setup: tree({ "src/components/home/Hero.tsx": "export const Hero = () => null;\n/* wraps by a clone (PR-H28) */\n" }), expect: /src\/components\/home\/Hero\.tsx:2 / },
  { label: "wave tag in the moved page file is caught", setup: tree({ "src/app/(home)/page.tsx": "// Wave 4 composition\nexport default function Home() { return null; }\n" }, "src/app/(home)/page.tsx"), expect: /src\/app\/\(home\)\/page\.tsx:1 / },
  { label: "finding tag in lib is caught", setup: tree({ "src/lib/home/badge.ts": "// fixes F19\nexport const order = [];\n" }), expect: /src\/lib\/home\/badge\.ts:1 / },
  { label: "ruling tag in the route's loading file is caught", setup: tree({ "src/app/(home)/loading.tsx": "/* skeleton heights (D-H3) */\nexport default function Loading() { return null; }\n" }, "src/app/(home)/page.tsx"), expect: /src\/app\/\(home\)\/loading\.tsx:1 / },
  { label: "ruling tag in a home stylesheet is caught", setup: tree({ "src/styles/areas/home-panels.css": ".hn-panel { display: block; }\n/* equal heights, PR-H12 */\n" }), expect: /src\/styles\/areas\/home-panels\.css:2 / },
  { label: "a missing home stylesheet is caught", setup: tree({ "src/styles/areas/home-chrome.css": null }), expect: /tags:stylesheets .*home-chrome\.css missing/ },
]);
