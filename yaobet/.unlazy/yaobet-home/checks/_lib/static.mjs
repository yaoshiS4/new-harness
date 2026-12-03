/* File helpers for the static checks. */

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

/* Every file under `rel` (a file or a directory) of `root`, as repo-relative paths. */
export function walk(root, rel) {
  const abs = path.join(root, rel);
  if (!existsSync(abs)) return [];
  if (statSync(abs).isFile()) return [rel];
  const out = [];
  for (const e of readdirSync(abs, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const r = path.join(rel, e.name);
    if (e.isDirectory()) out.push(...walk(root, r));
    else if (e.isFile()) out.push(r);
  }
  return out.sort();
}

/* Lines of `rel` matching `re`: [{ file, line, text }]. */
export function grep(root, rel, re) {
  const hits = [];
  const lines = readFileSync(path.join(root, rel), "utf8").split("\n");
  lines.forEach((text, i) => {
    if (re.test(text)) hits.push({ file: rel, line: i + 1, text: text.trim() });
  });
  return hits;
}

/* A throwaway tree in the OS temp dir: `files` = { "rel/path": "content" }. */
export function tempTree(files) {
  const root = mkdtempSync(path.join(tmpdir(), "yb-home-check-"));
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    writeFileSync(path.join(root, rel), content);
  }
  return { root, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}
