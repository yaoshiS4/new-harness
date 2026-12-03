#!/usr/bin/env node
/* Gate H21: forced states. With `?force=` set to loading, error, stale and
 * empty in turn, every `[data-section]` the state matrix lists for that state
 * exposes the matching `[data-state]` node; a section marked "Not applicable"
 * stays in its normal state; an optional section may leave the DOM on empty.
 * A section the matrix describes in parts for a state (the two promo cards,
 * the two halves of the sports zone) exposes the node in every part: the
 * check counts the `[data-state]` nodes of that state that do not sit inside
 * one another, and needs one per part.
 * Measured at 1440, logged in and logged out.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/states.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/states.mjs --self-test */

import { fixtureAuthToggle, fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

const STATES = ["loading", "error", "stale", "empty"];

/* Copied from REF-STATES §2, one row per `data-section`. Per state:
 *   show      the section exposes [data-state="<state>"]
 *   normal    "Not applicable": the section is there, with no state node
 *   optional  the section may leave the DOM; if it stays it exposes the node
 *   gone      the section is not rendered
 * `auth` is the session a section belongs to; unset means both. Header wallet,
 * footer and dock rows of the matrix are chrome, not `[data-section]` nodes.
 * `parts` is the number of parts the matrix lists for a state when it lists
 * more than one: "two stacked blocks" and "per card" for the promo cards,
 * the match blocks beside the provider grid and "each half on its own" for
 * sports. Where the matrix puts the state in one place only (the paused note
 * beside the sports title, the empty line in the carousel box) it is 1. */
const MATRIX = {
  hero: { loading: "show", error: "show", stale: "normal", empty: "optional" },
  promos: { loading: "show", error: "show", stale: "show", empty: "optional", parts: { loading: 2, error: 2 } },
  ticker: { loading: "show", error: "show", stale: "show", empty: "show" },
  top10: { loading: "show", error: "show", stale: "show", empty: "optional" },
  continue: { loading: "show", error: "show", stale: "normal", empty: "optional", auth: "in" },
  because: { loading: "show", error: "show", stale: "normal", empty: "optional", auth: "in" },
  new: { loading: "show", error: "show", stale: "normal", empty: "optional" },
  rtp: { loading: "show", error: "show", stale: "normal", empty: "optional" },
  "mini-games": { loading: "show", error: "show", stale: "show", empty: "optional" },
  livestream: { loading: "show", error: "show", stale: "show", empty: "optional" },
  jackpot: { loading: "show", error: "show", stale: "show", empty: "show" },
  leaderboard: { loading: "show", error: "show", stale: "show", empty: "show" },
  sports: { loading: "show", error: "show", stale: "show", empty: "show", parts: { loading: 2, error: 2 } },
  genres: { loading: "show", error: "show", stale: "normal", empty: "optional", auth: "out" },
  partners: { loading: "show", error: "gone", stale: "normal", empty: "optional" },
};

function measure(keys) {
  return Object.fromEntries(
    keys.map((key) => {
      const el = document.querySelector(`[data-section="${key}"]`);
      if (!el) return [key, null];
      const nodes = [...(el.matches("[data-state]") ? [el] : []), ...el.querySelectorAll("[data-state]")];
      /* per state, the nodes that do not sit inside another node of that state */
      const parts = {};
      for (const n of nodes) {
        const state = n.getAttribute("data-state");
        if (nodes.some((o) => o !== n && o.getAttribute("data-state") === state && o.contains(n))) continue;
        parts[state] = (parts[state] ?? 0) + 1;
      }
      return [key, { states: [...new Set(nodes.map((n) => n.getAttribute("data-state")))], parts }];
    }),
  );
}

async function check({ browser, base, report }) {
  const [vp] = widthsNamed("1440");
  for (const state of STATES) {
    for (const auth of ["in", "out"]) {
      const { page, ctx } = await openHome(browser, base, vp, { force: state, auth });
      try {
        const seen = await page.evaluate(measure, Object.keys(MATRIX));
        for (const [key, row] of Object.entries(MATRIX)) {
          if (row.auth && row.auth !== auth) continue;
          const id = `states:${state}:${auth}:${key}`;
          const got = seen[key] === null ? null : seen[key].states;
          const rule = row[state];
          const has = got !== null && got.includes(state);
          const shownAs = got === null ? "section not in the DOM" : got.length ? `[data-state] ${got.join(", ")}` : "no [data-state] node";
          const need = row.parts?.[state] ?? 1;
          const carried = has ? seen[key].parts[state] : 0;
          if (rule === "show" && need > 1) report.expect(id, `[data-state="${state}"] in each of the ${need} parts of the section`, carried >= need ? [] : [has ? `in ${carried} of ${need} parts` : shownAs]);
          else if (rule === "show") report.expect(id, `[data-state="${state}"] in the section`, has ? [] : [shownAs]);
          else if (rule === "normal") report.expect(id, "the section in its normal state (not applicable)", got !== null && got.length === 0 ? [] : [shownAs]);
          else if (rule === "optional") report.expect(id, `the section gone, or [data-state="${state}"] in it`, got === null || has ? [] : [shownAs]);
          else report.expect(id, "the section not rendered", got === null ? [] : [shownAs]);
        }
      } finally {
        await ctx.close();
      }
    }
  }
}

/* Fixture: the server reads ?force and renders each section by the matrix;
 * `bug(key, state)` returns markup that replaces the correct one. */
const fixture = (bug = () => undefined) => (url) => {
  const state = url.searchParams.get("force");
  const section = (key, row) => {
    const seeded = bug(key, state);
    if (seeded !== undefined) return seeded;
    const auth = row.auth ? ` data-auth-only="${row.auth}"` : "";
    const rule = state ? row[state] : "normal";
    if (rule === "gone" || (rule === "optional" && key !== "promos")) return "";
    const block = `<div data-state="${state}">${state}</div>`;
    const inner = rule === "normal" ? "<p>nội dung</p>" : Array.from({ length: row.parts?.[state] ?? 1 }, () => `<div class="part">${block}</div>`).join("");
    return `<section data-section="${key}"${auth}><h2>${key}</h2>${inner}</section>`;
  };
  return fixturePage(`${fixtureAuthToggle()}<main data-density="default">${Object.entries(MATRIX).map(([k, row]) => section(k, row)).join("")}</main>`);
};
const plain = (key) => `<section data-section="${key}"><h2>${key}</h2><p>nội dung</p></section>`;
/* a two-part section: the first part in the state, the second as given */
const halves = (key, state, second) => `<section data-section="${key}"><h2>${key}</h2><div class="part"><div data-state="${state}">${state}</div></div><div class="part">${second}</div></section>`;

await mainRendered("STATES", check, [
  { label: "a page that follows the matrix passes", render: fixture(), expect: "pass" },
  { label: "a section with no error block is caught", render: fixture((k, s) => (k === "ticker" && s === "error" ? plain(k) : undefined)), expect: /states:error:in:ticker .*no \[data-state\] node/ },
  { label: "a paused note on a section with no live value is caught", render: fixture((k, s) => (k === "hero" && s === "stale" ? `<section data-section="hero"><span data-state="stale">Tạm dừng</span></section>` : undefined)), expect: /states:stale:out:hero .*normal state/ },
  { label: "an always-on section that leaves the DOM on empty is caught", render: fixture((k, s) => (k === "jackpot" && s === "empty" ? "" : undefined)), expect: /states:empty:in:jackpot .*not in the DOM/ },
  { label: "an optional section left on screen with no empty block is caught", render: fixture((k, s) => (k === "new" && s === "empty" ? plain(k) : undefined)), expect: /states:empty:out:new / },
  { label: "partners rendered on error is caught", render: fixture((k, s) => (k === "partners" && s === "error" ? plain(k) : undefined)), expect: /states:error:in:partners .*not rendered/ },
  { label: "a sports half left normal while the other fails is caught", render: fixture((k, s) => (k === "sports" && s === "error" ? halves(k, s, "<p>nội dung</p>") : undefined)), expect: /states:error:in:sports .*in 1 of 2 parts/ },
  { label: "a promo card left normal while the other loads is caught", render: fixture((k, s) => (k === "promos" && s === "loading" ? halves(k, s, '<a href="#">thẻ</a>') : undefined)), expect: /states:loading:out:promos .*in 1 of 2 parts/ },
  { label: "two state nodes inside one another do not count as two parts", render: fixture((k, s) => (k === "sports" && s === "loading" ? halves(k, s, "<p>nội dung</p>").replace(">loading</div>", '><div data-state="loading">loading</div></div>') : undefined)), expect: /states:loading:in:sports .*in 1 of 2 parts/ },
]);
