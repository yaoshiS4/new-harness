#!/usr/bin/env node
/* Contrast on every route (GATES S18), at 375 and 1440, guest and member.
 * Every text node outside `inert` content is at least 4.5:1 against what is
 * behind it, 3:1 at 24 px and up. The measure is the one of the home gate H27
 * (.unlazy/yaobet-home/checks/contrast.mjs), copied: colour from the computed
 * `color` with its alpha and the ancestors' opacity; background from the
 * ancestors' fills up to the first opaque one, every gradient stop a possible
 * background, the lowest ratio judged. Text over a picture (or with a colour
 * the styles do not give) is not judged: one `Skip:` line per context and
 * reason, counted as "not verifiable" in the last line.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-site/checks/contrast-routes.mjs --routes <csv|all>
 *        node .unlazy/yaobet-site/checks/contrast-routes.mjs --self-test */

import { AUTHS, BOTH, FIXTURE_AUTH, eachContext, fixturePage, mainSite, resolveRoutes, served } from "./_lib/site.mjs";

function measure() {
  const yb = window.__yb;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  /* any CSS colour to [r, g, b, a]; null when the browser cannot paint it */
  const colour = (css) => {
    if (cache.has(css)) return cache.get(css);
    let out = null;
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(css);
    if (m) out = [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : Number(m[4])];
    else {
      g.clearRect(0, 0, 1, 1);
      g.fillStyle = "#010203";
      g.fillStyle = css;
      if (g.fillStyle !== "#010203") {
        g.fillRect(0, 0, 1, 1);
        const d = g.getImageData(0, 0, 1, 1).data;
        out = d[3] === 0 ? [0, 0, 0, 0] : [d[0], d[1], d[2], d[3] / 255];
      }
    }
    cache.set(css, out);
    return out;
  };
  const over = (top, under) => [0, 1, 2].map((k) => top[k] * top[3] + under[k] * (1 - top[3])).concat(1);
  const lin = (x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4);
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const hex = (c) => "#" + c.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
  /* the colours a gradient value paints: every colour token at any depth 0 of its arguments */
  const stops = (image) => {
    const found = [];
    const re = /(color-mix|rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|#[0-9a-f]{3,8}\b|\btransparent\b/gi;
    let m;
    while ((m = re.exec(image))) {
      if (!m[1]) {
        found.push(m[0]);
        continue;
      }
      let depth = 1;
      let i = re.lastIndex;
      while (i < image.length && depth > 0) {
        if (image[i] === "(") depth++;
        else if (image[i] === ")") depth--;
        i++;
      }
      found.push(image.slice(m.index, i));
      re.lastIndex = i;
    }
    return found;
  };

  /* pictures of a container, for "is this text on a picture" */
  const pictures = new WeakMap();
  const picturesOf = (box) => {
    if (!pictures.has(box)) {
      const list = [];
      for (const el of box.querySelectorAll("*")) {
        if (/^(IMG|VIDEO|CANVAS|IMAGE)$/i.test(el.tagName) || /url\(/.test(getComputedStyle(el).backgroundImage)) {
          const r = el.getBoundingClientRect();
          if (r.width > 1 && r.height > 1 && yb.shown(el)) list.push(r);
        }
      }
      pictures.set(box, list);
    }
    return pictures.get(box);
  };

  const fails = new Map();
  const unresolved = new Map();
  let judged = 0;
  const skip = (why) => unresolved.set(why, (unresolved.get(why) ?? 0) + 1);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const done = new Set();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || done.has(el) || !node.nodeValue.trim()) continue;
    done.add(el);
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(el.tagName) || yb.isDev(el) || el.closest("[inert]")) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const rects = yb.ownTextRects(el);
    if (rects.length === 0) continue;

    const cs = getComputedStyle(el);
    const fill = cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color;
    let fg = colour(fill);
    if (!fg) {
      skip(`colour ${fill} not readable`);
      continue;
    }
    if (/text/.test(cs.backgroundClip) && fg[3] < 1) {
      skip("text filled by a clipped background");
      continue;
    }

    /* layers from the text up to the first opaque fill */
    const layers = [];
    let opacity = 1;
    let base = null;
    let box = document.body;
    let picture = false;
    for (let a = el; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      opacity *= parseFloat(s.opacity);
      if (/url\(/.test(s.backgroundImage)) {
        picture = true;
        break;
      }
      const bg = colour(s.backgroundColor) ?? [0, 0, 0, 0];
      const grads = s.backgroundImage !== "none" ? stops(s.backgroundImage).map(colour).filter(Boolean) : [];
      layers.push({ bg, grads });
      if (bg[3] >= 0.999) {
        base = bg;
        box = a;
        break;
      }
    }
    const r0 = rects[0];
    const cx = (r0.left + r0.right) / 2;
    const cy = (r0.top + r0.bottom) / 2;
    if (picture || picturesOf(box).some((r) => cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom)) {
      skip("text over a picture");
      continue;
    }
    if (fg[3] * opacity <= 0.01) continue;

    let candidates = [base ?? [255, 255, 255, 1]];
    const from = base ? layers.length - 2 : layers.length - 1;
    for (let i = from; i >= 0; i--) {
      const { bg, grads } = layers[i];
      if (bg[3] > 0) candidates = candidates.map((c) => over(bg, c));
      if (grads.length) {
        const next = new Map(candidates.map((c) => [hex(c), c]));
        for (const c of candidates) for (const s of grads) if (s[3] > 0) next.set(hex(over(s, c)), over(s, c));
        candidates = [...next.values()].slice(0, 96);
      }
    }
    const size = parseFloat(cs.fontSize);
    const need = size >= 24 ? 3 : 4.5;
    let worst = Infinity;
    let worstBg = candidates[0];
    for (const c of candidates) {
      const shown = over([fg[0], fg[1], fg[2], Math.min(1, fg[3] * opacity)], c);
      const k = ratio(shown, c);
      if (k < worst) {
        worst = k;
        worstBg = c;
      }
    }
    judged++;
    if (worst + 1e-6 < need) {
      const shown = over([fg[0], fg[1], fg[2], Math.min(1, fg[3] * opacity)], worstBg);
      const key = `${hex(shown)} on ${hex(worstBg)} at ${Math.round(size)} px`;
      const entry = fails.get(key) ?? { n: 0, ratio: worst, need, sample: yb.desc(el) };
      entry.n++;
      fails.set(key, entry);
    }
  }
  return {
    judged,
    fails: [...fails].sort((a, b) => a[1].ratio - b[1].ratio).map(([k, v]) => `${v.ratio.toFixed(2)}:1 (needs ${v.need}) ${k}, ${v.n}×, e.g. ${v.sample}`),
    failing: [...fails.values()].reduce((s, v) => s + v.n, 0),
    unresolved: [...unresolved].map(([k, n]) => `${n} ${k}`),
  };
}

async function check({ browser, base, report, opts }) {
  await eachContext(browser, base, report, { routes: opts.routes, viewports: BOTH, auths: AUTHS, id: "contrast" }, async (page, { ctx }) => {
    const m = await page.evaluate(measure);
    report.expect(`${ctx} (${m.judged} text nodes judged)`, "4.5:1, or 3:1 at 24 px and up", m.judged === 0 ? ["no text node judged"] : m.fails.length ? [`${m.failing} nodes below, ${m.fails.length} colour pairs`, ...m.fails] : []);
    for (const u of m.unresolved) report.skip(`${ctx}:not-judged`, `${u}; not judged from styles`);
  });
}

const page = (extra = {}) => (url) =>
  fixturePage(
    `${FIXTURE_AUTH}<main class="page"><h1 class="big">Hũ vàng ${url.pathname}</h1><p>Văn bản thường</p><p class="muted">Văn bản phụ</p>
      <div inert><p class="faint">Không hoạt động</p></div>
      ${extra[url.pathname] ?? ""}</main>`,
    { head: "<style>.page{background:#141210;color:#f4efe6;padding:16px}.big{font-size:24px;color:#7a7163}.muted{color:#a89f8f}.faint{color:#3a3530}</style>" },
  );

const GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const routes = ["/", "/vip"];
await mainSite(
  "CONTRAST-ROUTES",
  check,
  [
    { label: "readable text, 24 px text at 3.9:1 and inert text pass", setup: served(page(), { routes }), expect: "pass" },
    { label: "small text at 2.2:1 on /vip is caught", setup: served(page({ "/vip": '<p style="color:#5e574d">Quá mờ</p>' }), { routes }), expect: /\/vip:375:guest .*needs 4\.5.*Quá mờ/ },
    { label: "16 px text at 3.9:1 is caught where the same colour passes at 24 px", setup: served(page({ "/": '<p style="color:#7a7163">Gần đủ</p>' }), { routes }), expect: /\/:1440:member .*needs 4\.5.*#7a7163/ },
    { label: "24 px text below 3:1 is caught", setup: served(page({ "/vip": '<h2 style="font-size:24px;color:#5e574d">Tiêu đề mờ</h2>' }), { routes }), expect: /\/vip:1440:guest .*needs 3\b/ },
    { label: "text over a picture is not judged and is counted as not verifiable", setup: served(page({ "/vip": `<div style="background:url(${GIF}) center/cover"><p style="color:#5e574d">Trên ảnh</p></div>` }), { routes }), expect: "pass", has: /^CONTRAST-ROUTES OK \d+\/\d+, 4 not verifiable$/ },
  ],
  { prepare: (o) => ({ routes: resolveRoutes("CONTRAST-ROUTES", o.routes) }) },
);
