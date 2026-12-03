#!/usr/bin/env node
/* Gate H24: header rules, at 1440 and 390, logged in and logged out.
 *   - the header shows no withdraw button;
 *   - the header nav has no "Trang chủ" item;
 *   - every nav icon is `aria-hidden` and sits beside a text label.
 * The header is measured at rest, with its popovers closed.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/header.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/header.mjs --self-test */

import { fixtureAuthToggle, fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

function measure() {
  const yb = window.__yb;
  const header = document.querySelector("header");
  if (!header) return { header: false };
  const controls = [...header.querySelectorAll(yb.INTERACTIVE)].filter((el) => !yb.isDev(el));
  const items = [...header.querySelectorAll("nav a, nav button")];
  const icons = [];
  const bare = [];
  const exposed = [];
  for (const item of items) {
    const marks = [...item.querySelectorAll("svg, img, [data-icon]")];
    icons.push(...marks);
    for (const mark of marks) if (!mark.closest('[aria-hidden="true"]')) exposed.push(yb.desc(item));
    /* the label: text of the item that is not inside an icon */
    const clone = item.cloneNode(true);
    for (const mark of clone.querySelectorAll("svg, img, [data-icon]")) mark.remove();
    if (marks.length && !clone.textContent.trim()) bare.push(yb.desc(item));
  }
  return {
    header: true,
    withdraw: controls.filter((el) => /rút tiền/i.test(yb.name(el))).map(yb.desc),
    home: items.filter((el) => /^trang chủ$/i.test(yb.name(el))).map(yb.desc),
    items: items.length,
    icons: icons.length,
    exposed,
    bare,
  };
}

async function check({ browser, base, report }) {
  for (const vp of widthsNamed("1440", "390")) {
    for (const auth of ["in", "out"]) {
      const id = `header:${vp.name}:${auth}`;
      const { page, ctx } = await openHome(browser, base, vp, { auth });
      try {
        const m = await page.evaluate(measure);
        if (!m.header || m.items === 0) {
          report.fail(id, "a header with a nav", m.header ? "no nav item" : "no header");
          continue;
        }
        report.expect(`${id}:no-withdraw`, "no withdraw button in the header", m.withdraw);
        report.expect(`${id}:no-home-item`, 'no "Trang chủ" nav item', m.home);
        report.expect(`${id}:icons-hidden`, "every nav icon aria-hidden", m.icons === 0 ? ["no nav icon found"] : m.exposed);
        report.expect(`${id}:icons-labelled`, "a text label beside every nav icon", m.bare);
      } finally {
        await ctx.close();
      }
    }
  }
}

const ICON = '<svg aria-hidden="true" width="18" height="18"><circle cx="9" cy="9" r="6"/></svg>';
const fixture = ({ extraControl = "", extraItem = "", icon = ICON, label = "Thể thao" } = {}) => () =>
  fixturePage(`${fixtureAuthToggle()}<header><a href="/">Yaobet</a><button>Ví của bạn</button>${extraControl}
    <nav aria-label="Danh mục trò chơi"><ul>${extraItem}<li><a href="/livestream">${ICON}Livestream</a></li><li><a href="/sports">${icon}${label}</a></li><li><a href="/khuyen-mai">Khuyến mãi</a></li></ul></nav></header>`);

await mainRendered("HEADER", check, [
  { label: "a header with hidden, labelled nav icons passes", render: fixture(), expect: "pass" },
  { label: "a withdraw button is caught", render: fixture({ extraControl: "<button>Rút tiền</button>" }), expect: /header:1440:in:no-withdraw / },
  { label: 'a "Trang chủ" nav item is caught', render: fixture({ extraItem: `<li><a href="/">${ICON}Trang chủ</a></li>` }), expect: /header:390:out:no-home-item / },
  { label: "a nav icon exposed to assistive technology is caught", render: fixture({ icon: '<svg width="18" height="18"><circle cx="9" cy="9" r="6"/></svg>' }), expect: /header:1440:out:icons-hidden / },
  { label: "an icon-only nav item is caught", render: fixture({ label: "" }), expect: /header:390:in:icons-labelled / },
]);
