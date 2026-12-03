#!/usr/bin/env node
/* Gate H23 (page part): sections by session, at 1440 and 390.
 *   - logged out: "Chơi tiếp" and "Vì bạn hay chơi" are hidden, the genres
 *     section is shown, and the header shows "Đăng nhập" and "Đăng ký";
 *   - logged in: "Chơi tiếp" and "Vì bạn hay chơi" are shown, and the genres
 *     section is hidden (the handoff shows it to guests only).
 * The session is switched with the DEV toggle. The gate's other half,
 * `node scripts/auth-flow.mjs`, is its own command.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/auth-sections.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/auth-sections.mjs --self-test */

import { fixtureAuthToggle, fixturePage, mainRendered, openHome, widthsNamed } from "./_lib/core.mjs";

const MEMBER = ["continue", "because"];
const GUEST = ["genres"];

function measure(keys) {
  const yb = window.__yb;
  const header = document.querySelector("header");
  const control = (name) => !!header && [...header.querySelectorAll(yb.INTERACTIVE)].some((el) => yb.shown(el) && yb.name(el) === name);
  return {
    shown: Object.fromEntries(keys.map((k) => [k, [...document.querySelectorAll(`[data-section="${k}"]`)].some(yb.shown)])),
    login: control("Đăng nhập"),
    register: control("Đăng ký"),
  };
}

async function check({ browser, base, report }) {
  for (const vp of widthsNamed("1440", "390")) {
    for (const auth of ["out", "in"]) {
      const { page, ctx } = await openHome(browser, base, vp, { auth });
      try {
        const m = await page.evaluate(measure, [...MEMBER, ...GUEST]);
        const id = `auth-sections:${vp.name}:${auth}`;
        if (auth === "out") {
          for (const k of MEMBER) report.expect(`${id}:${k}`, "hidden when logged out", m.shown[k] ? ["shown"] : []);
          for (const k of GUEST) report.expect(`${id}:${k}`, "shown when logged out", m.shown[k] ? [] : ["not shown"]);
          report.expect(`${id}:header`, 'the header shows "Đăng nhập" and "Đăng ký"', [...(m.login ? [] : ['no "Đăng nhập" control']), ...(m.register ? [] : ['no "Đăng ký" control'])]);
        } else {
          for (const k of MEMBER) report.expect(`${id}:${k}`, "shown when logged in", m.shown[k] ? [] : ["not shown"]);
          for (const k of GUEST) report.expect(`${id}:${k}`, "hidden when logged in", m.shown[k] ? ["shown"] : []);
        }
      } finally {
        await ctx.close();
      }
    }
  }
}

const fixture = ({ continueFor = "in", genresFor = "out", guestHeader = '<button>Đăng nhập</button><button>Đăng ký</button>' } = {}) => () =>
  fixturePage(`${fixtureAuthToggle()}
    <header><a href="/">Yaobet</a><span data-auth-only="out">${guestHeader}</span><span data-auth-only="in"><button>Ví của bạn</button></span></header>
    <section data-section="top10">Top 10</section>
    <section data-section="continue"${continueFor ? ` data-auth-only="${continueFor}"` : ""}>Chơi tiếp</section>
    <section data-section="genres"${genresFor ? ` data-auth-only="${genresFor}"` : ""}>Khám phá theo thể loại</section>
    <section data-section="because" data-auth-only="in">Vì bạn hay chơi</section>`);

await mainRendered("AUTH-SECTIONS", check, [
  { label: "member rows for members, genres and the guest header for guests pass", render: fixture(), expect: "pass" },
  { label: '"Chơi tiếp" shown to a guest is caught', render: fixture({ continueFor: "" }), expect: /auth-sections:1440:out:continue .*shown/ },
  { label: "genres missing for a guest is caught", render: fixture({ genresFor: "in" }), expect: /auth-sections:390:out:genres / },
  { label: 'a guest header without "Đăng ký" is caught', render: fixture({ guestHeader: "<button>Đăng nhập</button>" }), expect: /auth-sections:1440:out:header .*Đăng ký/ },
  { label: "a member row hidden from a member is caught", render: fixture({ continueFor: "out" }), expect: /auth-sections:390:in:continue / },
  { label: "genres shown to a member is caught", render: fixture({ genresFor: "" }), expect: /auth-sections:1440:in:genres .*shown/ },
]);
