#!/usr/bin/env node
/* Gate H20: mutation scope, `live=1`, at 1440.
 *
 * A section that is off screen stops by itself, so every shown
 * `[data-section]` is brought to the middle of the screen in turn and watched
 * there, with pointer and focus off the page content and nothing paused. The
 * hero is watched until its slide index advances and the sports section until
 * the match carousel advances; a section that holds one of the containers
 * below is watched until its feed has replaced something. The whole walk
 * lasts at least 10 clock ticks. One observer on `<body>` runs through it,
 * scrolls included.
 *
 * Every DOM mutation is inside a `[data-live]` node (its target, or the
 * parent of a text target, is such a node or sits in one), and at least one
 * such mutation occurs. The one exception: slide-state attribute mutations
 * inside the hero section and inside the match carousel (the
 * `[aria-roledescription="carousel"]` of the sports section), and only these
 * attributes: `inert`, `hidden`, `aria-hidden`, `data-active`,
 * `aria-selected`, `aria-current`, `data-running`, `tabindex` on a tab or a
 * button, and `style` on the track (the parent of the slides). Any other
 * attribute mutation, and every text or child-list mutation outside
 * `[data-live]`, fails everywhere, those two regions included.
 *
 * What a `[data-live]` node may be:
 *   - kind `number`, `countdown` or `relative`: text only. An element child,
 *     found in the DOM or appearing in a mutation, fails;
 *   - a container: only the kinds and sections of CONTAINERS, the three the
 *     gate names. Any other kind, or one of these kinds in another section,
 *     fails;
 *   - a container is the smallest node its feed replaces: the text and
 *     child-list mutations seen in it must reach the container itself. When
 *     they all sit in one node below it, the container is larger than what
 *     the feed replaces. A container with no such mutation in its watch is
 *     reported as not verifiable.
 *
 * Usage: node scripts/with-dev-server.mjs --port <p> -- node .unlazy/yaobet-home/checks/mutation-scope.mjs --base http://localhost:<p>
 *        node .unlazy/yaobet-home/checks/mutation-scope.mjs --self-test */

import { MOTION_HELPERS, fixturePage, mainRendered, openHome, standClear, widthsNamed } from "./_lib/core.mjs";

/* In clock ticks: `dwell` per section, `minTicks` for the walk, `advanceCap`
 * the longest wait for a carousel to advance, `quietCap` the wait for a
 * container's first mutation and `containerCap` the wait for its mutations to
 * reach the container. */
const TIMING = { tick: 1000, dwell: 2, minTicks: 10, advanceCap: 15, quietCap: 8, containerCap: 24 };

const SCOPE = {
  /* kinds that hold text only */
  leafKinds: ["number", "countdown", "relative"],
  /* the containers the gate names: the ticker feed, the leaderboard list and the livestream round block */
  containers: [
    { section: "ticker", kind: "feed" },
    { section: "leaderboard", kind: "feed" },
    { section: "livestream", kind: "round" },
  ],
  /* slide-state attributes; `tabindex` and `style` are judged by their target */
  slideState: ["inert", "hidden", "aria-hidden", "data-active", "aria-selected", "aria-current", "data-running"],
};

const install = ({ leafKinds, slideState }) => {
  const yb = window.__yb;
  const scope = (window.__scope = { inside: 0, hero: 0, match: 0, outside: new Map(), broken: new Map(), reach: new Map() });
  scope.name = (el) => `${el.tagName.toLowerCase()}${typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : ""}`;
  scope.sectionOf = (el) => el.closest("[data-section]")?.getAttribute("data-section") ?? "chrome";
  const common = (a, b) => {
    for (let n = a; n; n = n.parentElement) if (n.contains(b)) return n;
    return null;
  };
  const region = (el) => (el.closest('[data-section="hero"]') ? "hero" : el.closest('[data-section="sports"] [aria-roledescription="carousel"]') ? "match" : null);
  const slideAttribute = (el, attr) =>
    slideState.includes(attr) || (attr === "tabindex" && el.matches('[role="tab"], button')) || (attr === "style" && !!el.querySelector(':scope > [aria-roledescription="slide"]'));
  scope.observer = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (!el || !el.isConnected || yb.isDev(el)) continue;
      const live = el.closest("[data-live]");
      if (live) {
        scope.inside++;
        const kind = live.getAttribute("data-live");
        if (leafKinds.includes(kind)) {
          if (live.childElementCount > 0) scope.broken.set(`${scope.sectionOf(live)}: ${scope.name(live)} [data-live="${kind}"] holds ${live.childElementCount} element${live.childElementCount > 1 ? "s" : ""}`, 1);
        } else if (r.type !== "attributes") {
          /* how far up the container the replaced content reaches */
          scope.reach.set(live, scope.reach.has(live) ? common(scope.reach.get(live), el) : el);
        }
        continue;
      }
      if (r.type === "attributes") {
        const where = region(el);
        if (where && slideAttribute(el, r.attributeName)) {
          scope[where]++;
          continue;
        }
      }
      const what = r.type === "attributes" ? `attribute ${r.attributeName}` : r.type === "characterData" ? "text" : "child list";
      const key = `${scope.sectionOf(el)}: ${what} on ${scope.name(el)}`;
      scope.outside.set(key, (scope.outside.get(key) ?? 0) + 1);
    }
  });
  scope.observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
};

/* The `[data-live]` nodes as they stand: kinds, leaves and containers. */
const inventory = ({ leafKinds, containers }) => {
  const yb = window.__yb;
  const scope = window.__scope;
  const out = { leaves: 0, containers: 0, unknown: [], broken: [], unlisted: [] };
  for (const el of document.querySelectorAll("[data-live]")) {
    if (yb.isDev(el)) continue;
    const kind = el.getAttribute("data-live");
    const section = scope.sectionOf(el);
    const where = `${section}: ${scope.name(el)} [data-live="${kind}"]`;
    if (leafKinds.includes(kind)) {
      out.leaves++;
      if (el.childElementCount > 0) out.broken.push(`${where} holds ${el.childElementCount} element${el.childElementCount > 1 ? "s" : ""}`);
    } else if (containers.some((c) => c.kind === kind && c.section === section)) out.containers++;
    else if (containers.some((c) => c.kind === kind)) out.unlisted.push(where);
    else out.unknown.push(where);
  }
  return out;
};

const sections = () => [...document.querySelectorAll("[data-section]")].filter((s) => window.__yb.shown(s)).map((s) => s.getAttribute("data-section"));
const bring = (key) => document.querySelector(`[data-section="${key}"]`)?.scrollIntoView({ block: "center", behavior: "instant" });

/* The containers of the table that stand in a section, with what their feed has reached. */
const listed = ({ containers, key }) => {
  const scope = window.__scope;
  return containers
    .filter((c) => key === null || c.section === key)
    .flatMap((c) => [...document.querySelectorAll(`[data-section="${c.section}"] [data-live="${c.kind}"]`)].map((el) => ({ el, c })))
    .map(({ el, c }) => ({ section: c.section, kind: c.kind, node: scope.name(el), seen: scope.reach.has(el), whole: scope.reach.get(el) === el, reached: scope.reach.has(el) ? scope.name(scope.reach.get(el)) : null }));
};
const progress = ({ containers, key }) => {
  const yb = window.__yb;
  const scope = window.__scope;
  const own = containers
    .filter((c) => c.section === key)
    .flatMap((c) => [...document.querySelectorAll(`[data-section="${c.section}"] [data-live="${c.kind}"]`)])
    .map((el) => ({ seen: scope.reach.has(el), whole: scope.reach.get(el) === el }));
  return { hero: yb.heroIndex(), match: yb.matchIndex(), containers: own };
};

const finish = () => {
  const scope = window.__scope;
  scope.observer.disconnect();
  const outside = [...scope.outside].sort((a, b) => b[1] - a[1]);
  return { inside: scope.inside, hero: scope.hero, match: scope.match, broken: [...scope.broken.keys()], outside: outside.map(([k, n]) => `${n}× ${k}`), total: outside.reduce((s, [, n]) => s + n, 0) };
};

/* "3× a" for a list with repeats, in first-seen order. */
const tally = (list) => {
  const m = new Map();
  for (const item of list) m.set(item, (m.get(item) ?? 0) + 1);
  return [...m].map(([k, n]) => (n > 1 ? `${n}× ${k}` : k));
};

async function check({ browser, base, report, timing = TIMING }) {
  const [vp] = widthsNamed("1440");
  const { page, ctx } = await openHome(browser, base, vp, { live: 1, init: { content: MOTION_HELPERS } });
  try {
    await standClear(page);
    await page.waitForTimeout(timing.tick / 2);
    const keys = await page.evaluate(sections);
    await page.evaluate(install, SCOPE);
    const before = await page.evaluate(inventory, SCOPE);

    const advanced = { hero: false, sports: false };
    let ticks = 0;
    for (const key of keys) {
      await page.evaluate(bring, key);
      await standClear(page);
      const first = await page.evaluate(progress, { containers: SCOPE.containers, key });
      for (let n = 1; ; n++) {
        await page.waitForTimeout(timing.tick);
        ticks++;
        const now = await page.evaluate(progress, { containers: SCOPE.containers, key });
        if (key === "hero" && first.hero >= 0 && now.hero !== first.hero) advanced.hero = true;
        if (key === "sports" && first.match >= 0 && now.match !== first.match) advanced.sports = true;
        const awaitsAdvance = key in advanced && !advanced[key] && n < timing.advanceCap;
        const awaitsFeed = now.containers.some((c) => !c.whole && n < (c.seen ? timing.containerCap : timing.quietCap));
        if (n >= timing.dwell && !awaitsAdvance && !awaitsFeed) break;
      }
    }
    for (; ticks < timing.minTicks; ticks++) await page.waitForTimeout(timing.tick);

    const after = await page.evaluate(inventory, SCOPE);
    const feeds = await page.evaluate(listed, { containers: SCOPE.containers, key: null });
    const m = await page.evaluate(finish);

    report.expect(`mutation-scope:sections (${keys.length} in view in turn, ${ticks} ticks)`, `every shown [data-section] brought into view, over at least ${timing.minTicks} ticks`, keys.length > 0 ? [] : ["no [data-section] on the page"]);
    report.expect("mutation-scope:hero-advance", "at least one advance of the hero observed while it is in view", advanced.hero ? [] : [keys.includes("hero") ? `no advance in ${timing.advanceCap} ticks` : "no hero section in view"]);
    report.expect(`mutation-scope:match-advance (${m.match} slide-state attributes)`, "at least one advance of the match carousel observed while it is in view", advanced.sports ? [] : [keys.includes("sports") ? `no advance in ${timing.advanceCap} ticks` : "no sports section in view"]);
    report.expect("mutation-scope:occurs", `at least one mutation inside a [data-live] node over ${ticks} ticks`, m.inside > 0 ? [] : ["none"]);
    report.expect("mutation-scope:kinds", `every [data-live] kind is ${SCOPE.leafKinds.join(", ")} or a container kind (${[...new Set(SCOPE.containers.map((c) => c.kind))].join(", ")})`, tally([...new Set([...before.unknown, ...after.unknown])]));
    report.expect(`mutation-scope:leaves (${after.leaves} of kind ${SCOPE.leafKinds.join(", ")})`, "a leaf holds text only, no element child", tally([...before.broken, ...after.broken.filter((b) => !before.broken.includes(b)), ...m.broken.filter((b) => !before.broken.includes(b) && !after.broken.includes(b))]));
    report.expect(`mutation-scope:containers (${after.containers})`, `containers only where the gate names them: ${SCOPE.containers.map((c) => `${c.kind} in ${c.section}`).join(", ")}`, tally([...new Set([...before.unlisted, ...after.unlisted])]));
    for (const f of feeds) {
      const id = `mutation-scope:smallest:${f.section}`;
      if (!f.seen) report.skip(id, `no text or child-list mutation seen inside ${f.node} [data-live="${f.kind}"] while it was in view`);
      else report.expect(id, `the mutations of the feed reach the container ${f.node} [data-live="${f.kind}"] itself`, f.whole ? [] : [`they all sit in ${f.reached}, a node inside it`]);
    }
    report.expect(`mutation-scope:inside (${m.inside} inside, ${m.hero} hero attributes)`, "every other DOM mutation inside a [data-live] node", m.total === 0 ? [] : [`${m.total} outside: ${m.outside.join("; ")}`]);
  } finally {
    await ctx.close();
  }
}

/* Fixture: five tall sections; a ticking leaf, a hero and a match carousel
 * whose autoplay changes attributes only, and a ticker feed that replaces its
 * rows. Each switch seeds one violation. */
const FAST = { tick: 120, dwell: 2, minTicks: 10, advanceCap: 15, quietCap: 6, containerCap: 12 };
const fixture = (o = {}) => () => {
  const { leaf = true, rerender = false, heroText = false, heroChild = false, sportsAttr = false, tabindex = true } = o;
  const { listSwap = false, heroLabel = false, slideStyle = false, leafChild = false, lowRerender = false, heroStill = false, matchStill = false, feedInPromos = false, unknownKind = false, wideFeed = false } = o;
  const feed = wideFeed ? '<div data-live="feed" class="wide"><h3>Vừa thắng</h3><ul id="fl"><li>thắng 1</li><li>thắng 2</li></ul></div>' : '<ul data-live="feed" id="fl"><li>thắng 1</li><li>thắng 2</li></ul>';
  return fixturePage(
    `<section data-section="hero"><div aria-roledescription="carousel"><div class="track" id="tr"><div class="slide" id="a" aria-roledescription="slide" data-active="true">Trang 1</div><div class="slide" id="b" aria-roledescription="slide" data-active="false" inert>Trang 2</div></div><button role="tab" id="t" aria-selected="true"><span id="f" data-running="true"></span>Trang 1</button><button role="tab" id="t2" aria-selected="false">Trang 2</button></div><p id="hp">Khuyến mãi</p></section>
    <section data-section="promos" id="s"><h2>Giải đấu</h2><p>Còn <span data-live="countdown" id="c">100</span> · <span data-live="number" id="num">1.000</span>${unknownKind ? '<span data-live="odds">1,90</span>' : ""}</p>${feedInPromos ? '<div data-live="feed" class="offers">ưu đãi</div>' : ""}</section>
    <section data-section="ticker">${feed}</section>
    <section data-section="sports"><div aria-roledescription="carousel"><ul id="ml"><li>Trận 1</li><li>Trận 2</li></ul><div class="slot" id="m" data-active="true">Trận</div><div id="dots"><button aria-current="true" aria-label="Trận 1 / 3"></button><button aria-label="Trận 2 / 3"></button><button aria-label="Trận 3 / 3"></button></div></div></section>
    <section data-section="rtp" id="low"><h2>RTP cao nhất</h2><p>trò chơi</p></section>
    <script>(() => {
      let n = 100, d = 0, lowOn = false;
      const $ = (id) => document.getElementById(id);
      new IntersectionObserver(([entry]) => { lowOn = entry.isIntersecting; }).observe($("low"));
      setInterval(() => {
        n--;
        const on = n % 2 === 0;
        if (${leaf}) $("c").textContent = String(n);
        /* the hero's autoplay: attributes only */
        if (${tabindex}) $("t").setAttribute("tabindex", on ? "0" : "-1");
        $("tr").style.setProperty("--pos", String(n % 5));
        $("a").setAttribute("data-active", String(on)); $("b").setAttribute("data-active", String(!on));
        $("a").toggleAttribute("inert", !on); $("b").toggleAttribute("inert", on);
        if (!${heroStill}) { $("t").setAttribute("aria-selected", String(on)); $("t2").setAttribute("aria-selected", String(!on)); }
        $("f").setAttribute("data-running", String(on));
        /* the match carousel: the current dot moves on */
        if (!${matchStill}) { const dots = $("dots").children; dots[d].removeAttribute("aria-current"); d = (d + 1) % dots.length; dots[d].setAttribute("aria-current", "true"); }
        /* the ticker feed: the oldest row leaves, a new one joins */
        if (${leaf} && n % 2 === 0) { const li = document.createElement("li"); li.textContent = "thắng " + n; $("fl").firstElementChild.remove(); $("fl").appendChild(li); }
        if (${rerender}) $("s").innerHTML = '<h2>Giải đấu</h2><p>Còn <span data-live="countdown" id="c">' + n + "</span></p>";
        if (${heroText}) $("hp").firstChild.nodeValue = "Khuyến mãi " + n;
        if (${heroChild}) $("a").appendChild(document.createElement("i"));
        if (${sportsAttr}) $("m").setAttribute("data-enter", String(on));
        if (${listSwap}) { const li = document.createElement("li"); li.textContent = "Trận " + n; $("ml").firstElementChild.remove(); $("ml").appendChild(li); }
        if (${heroLabel}) $("a").setAttribute("aria-label", "Trang " + n);
        if (${slideStyle}) $("a").style.setProperty("--x", String(n));
        if (${leafChild} && n === 97) $("num").appendChild(document.createElement("b"));
        if (${lowRerender} && lowOn) $("low").innerHTML = "<h2>RTP cao nhất</h2><p>trò chơi " + n + "</p>";
      }, 120);
    })();</script>`,
    { head: "<style>section{min-height:560px}</style>" },
  );
};
const fast = () => ({ timing: FAST });

await mainRendered("MUTATION-SCOPE", check, [
  { label: "a ticking leaf and hero attributes, tabindex and style included, pass", render: fixture(), setup: fast, expect: "pass", has: /^OK mutation-scope:inside \(\d+ inside, [1-9]\d* hero attributes\)$/ },
  { label: "the same page without the tabindex mutation also passes", render: fixture({ tabindex: false }), setup: fast, expect: "pass" },
  { label: "a section re-rendered on every tick is caught", render: fixture({ rerender: true }), setup: fast, expect: /mutation-scope:inside .*promos: child list on section/ },
  { label: "a text mutation in the hero is caught", render: fixture({ heroText: true }), setup: fast, expect: /mutation-scope:inside .*hero: text on p/ },
  { label: "a child-list mutation in the hero is caught", render: fixture({ heroChild: true }), setup: fast, expect: /mutation-scope:inside .*hero: child list on div\.slide/ },
  { label: "an attribute mutation outside the hero is caught", render: fixture({ sportsAttr: true }), setup: fast, expect: /mutation-scope:inside .*sports: attribute data-enter on div\.slot/ },
  { label: "a page with no live mutation is caught", render: fixture({ leaf: false }), setup: fast, expect: /mutation-scope:occurs / },
  { label: "a match-carousel list that swaps a row per advance is caught", render: fixture({ listSwap: true }), setup: fast, expect: /mutation-scope:inside .*sports: child list on ul/ },
  { label: "an aria-label change on a hero slide is caught", render: fixture({ heroLabel: true }), setup: fast, expect: /mutation-scope:inside .*hero: attribute aria-label on div\.slide/ },
  { label: "a style change on a hero slide, not the track, is caught", render: fixture({ slideStyle: true }), setup: fast, expect: /mutation-scope:inside .*hero: attribute style on div\.slide/ },
  { label: "an element child appearing inside a number leaf is caught", render: fixture({ leafChild: true }), setup: fast, expect: /mutation-scope:leaves .*promos: span \[data-live="number"\] holds 1 element/ },
  { label: "a section below the fold that re-renders once in view is caught", render: fixture({ lowRerender: true }), setup: fast, expect: /mutation-scope:inside .*rtp: child list on section/ },
  { label: "a hero that never advances is caught", render: fixture({ heroStill: true }), setup: fast, expect: /mutation-scope:hero-advance .*no advance/ },
  { label: "a match carousel that never advances is caught", render: fixture({ matchStill: true }), setup: fast, expect: /mutation-scope:match-advance .*no advance/ },
  { label: "a feed container outside the three named places is caught", render: fixture({ feedInPromos: true }), setup: fast, expect: /mutation-scope:containers .*promos: div\.offers \[data-live="feed"\]/ },
  { label: "a [data-live] kind the gate does not name is caught", render: fixture({ unknownKind: true }), setup: fast, expect: /mutation-scope:kinds .*promos: span \[data-live="odds"\]/ },
  { label: "a container wider than what its feed replaces is caught", render: fixture({ wideFeed: true }), setup: fast, expect: /mutation-scope:smallest:ticker .*sit in ul/ },
]);
