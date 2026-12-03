#!/usr/bin/env node
/* Gate H8: game-card captions, at each home width, logged in.
 *   - the title and the provider take one line each;
 *   - line-height and card height are equal across a row;
 *   - a caption holds exactly a title and a provider, plus the rank numeral on
 *     desktop Top 10 only (required from 1024, allowed at 768, never below).
 * Rows are the five game rows; a caption is the card's `.hp-card-caption`.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/captions.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/captions.mjs --self-test */

import { HOME_WIDTHS, fixtureAuthToggle, fixturePage, mainRendered, openHome } from "./_lib/core.mjs";

const ROWS = ["top10", "continue", "because", "new", "rtp"];
const CAPTION = ".hp-card-caption";

function measure({ keys, caption }) {
  const yb = window.__yb;
  return keys.map((key) => {
    const section = document.querySelector(`[data-section="${key}"]`);
    const cards = section ? [...section.querySelectorAll("[data-card]")].filter(yb.shown) : [];
    if (cards.length === 0) return { key, missing: section ? "[data-card]" : "section" };
    return {
      key,
      cards: cards.map((card) => {
        const cap = card.querySelector(caption);
        if (!cap) return { height: yb.px(card.getBoundingClientRect().height), items: null };
        /* text the caption shows: every shown element that renders text of its
         * own. Clipping is judged inside the card only, so a card scrolled out
         * of its row is still read. */
        const items = [...cap.querySelectorAll("*")]
          .filter((el) => yb.shown(el) && yb.ownTextRects(el, card.parentElement).length > 0)
          .map((el) => ({ text: el.textContent.trim().slice(0, 30), lines: yb.lineCount(el), lineHeight: getComputedStyle(el).lineHeight }));
        return { height: yb.px(card.getBoundingClientRect().height), items };
      }),
    };
  });
}

async function check({ browser, base, report }) {
  for (const vp of HOME_WIDTHS) {
    const { page, ctx } = await openHome(browser, base, vp, { auth: "in" });
    try {
      for (const row of await page.evaluate(measure, { keys: ROWS, caption: CAPTION })) {
        const id = `captions:${vp.name}:${row.key}`;
        if (row.missing) {
          report.fail(id, "a game row with cards", `${row.missing} not found`);
          continue;
        }
        const content = [];
        const lines = [];
        const titles = new Set();
        const providers = new Set();
        row.cards.forEach((card, i) => {
          const at = `card ${i + 1}`;
          if (!card.items) {
            content.push(`${at}: no ${CAPTION}`);
            return;
          }
          const numerals = card.items.filter((it) => /^\d{1,2}$/.test(it.text));
          const words = card.items.filter((it) => !/^\d{1,2}$/.test(it.text));
          const rankWanted = row.key === "top10" && vp.width >= 1024 ? [1] : row.key === "top10" && vp.width >= 768 ? [0, 1] : [0];
          if (words.length !== 2) content.push(`${at}: ${words.length} text items (${words.map((w) => JSON.stringify(w.text)).join(", ")})`);
          if (!rankWanted.includes(numerals.length)) content.push(`${at}: ${numerals.length} rank numerals`);
          for (const it of words) if (it.lines !== 1) lines.push(`${at}: ${JSON.stringify(it.text)} takes ${it.lines} lines`);
          if (words[0]) titles.add(words[0].lineHeight);
          if (words[1]) providers.add(words[1].lineHeight);
        });
        const heights = [...new Set(row.cards.map((c) => Math.round(c.height * 2) / 2))];
        const equal = [];
        if (titles.size > 1) equal.push(`title line-heights ${[...titles].join(" / ")}`);
        if (providers.size > 1) equal.push(`provider line-heights ${[...providers].join(" / ")}`);
        if (Math.max(...heights) - Math.min(...heights) > 0.5) equal.push(`card heights ${heights.join(" / ")}`);
        report.expect(`${id}:content`, row.key === "top10" ? "a title and a provider, plus the rank numeral on desktop only" : "exactly a title and a provider", content);
        report.expect(`${id}:one-line`, "title and provider on one line each", lines);
        report.expect(`${id}:equal`, "equal line-height and card height across the row", equal);
      }
    } finally {
      await ctx.close();
    }
  }
}

const fixture = ({ extra = "", wrap = false, tall = false, rankOnMobile = false, rankEverywhere = false } = {}) => () => {
  const card = (key, i) => `<div data-card class="card"${tall && i === 2 ? ' style="padding-bottom:9px"' : ""}><div style="height:60px"></div><div class="hp-card-caption">${key === "top10" || rankEverywhere ? `<span class="rank">${i + 1}</span>` : ""}<div><a href="#" class="title${wrap && i === 1 ? " wrap" : ""}">Tên trò chơi rất dài để kiểm tra một dòng</a><p class="provider">Nhà cung cấp</p>${i === 0 ? extra : ""}</div></div></div>`;
  const row = (key) => `<section data-section="${key}"><div data-rail style="display:flex;align-items:flex-start;gap:10px;overflow-x:auto">${[0, 1, 2, 3].map((i) => card(key, i)).join("")}</div></section>`;
  return fixturePage(`${fixtureAuthToggle()}${ROWS.map(row).join("")}`, {
    head: `<style>.card{flex:0 0 120px;min-width:0}.title,.provider{display:block;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:20px}.provider{line-height:16px}.title.wrap{white-space:normal}.rank{display:${rankOnMobile ? "inline" : "none"}}@media (min-width:768px){.rank{display:inline}}</style>`,
  });
};

await mainRendered("CAPTIONS", check, [
  { label: "two one-line items, numeral on desktop Top 10 only, equal rows pass", render: fixture(), expect: "pass" },
  { label: "a third caption line is caught", render: fixture({ extra: '<p class="provider">12 phút trước</p>' }), expect: /captions:1440:new:content .*3 text items/ },
  { label: "a title that wraps to two lines is caught", render: fixture({ wrap: true }), expect: /captions:375:rtp:one-line .*lines/ },
  { label: "a taller card in a row is caught", render: fixture({ tall: true }), expect: /captions:1280:continue:equal .*card heights/ },
  { label: "a rank numeral in a mobile Top 10 caption is caught", render: fixture({ rankOnMobile: true }), expect: /captions:390:top10:content .*1 rank numerals/ },
  { label: "a rank numeral outside Top 10 is caught", render: fixture({ rankEverywhere: true }), expect: /captions:1440:because:content .*1 rank numerals/ },
]);
