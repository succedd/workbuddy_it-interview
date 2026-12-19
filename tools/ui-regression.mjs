#!/usr/bin/env node
/* Playwright regression for the main learner and navigation paths. */

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const PORT = 4173;
const BASE = `http://127.0.0.1:${PORT}`;

async function importPlaywright() {
  try {
    const require = createRequire(import.meta.url);
    return require("playwright-core");
  } catch (e) {
    if (process.env.UI_REGRESSION_REQUIRED === "1") throw e;
    console.log("[SKIP] playwright-core is unavailable; set NODE_PATH to run this regression");
    return null;
  }
}

function startServer() {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("[FAIL] dist/index.html is missing; run node tools/build-pages.mjs first");
    process.exit(1);
  }
  const child = spawn(process.env.PYTHON || "python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", DIST], {
    stdio: ["ignore", "pipe", "pipe"]
  });
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error("local HTTP server failed to start"));
    child.once("exit", fail);
    /* 20261101：Python 3.13 的 http.server 启动横幅不再打到 stderr，
       改为直接探活端口（最多 15s），避免横幅缺失导致过早返回。 */
    child.stderr.on("data", chunk => { if (process.env.UI_DEBUG) process.stdout.write("  [py-err] " + String(chunk).slice(0, 120) + "\n"); });
    /* 20261101：Python 3.13 的 http.server 启动横幅不再打到 stderr，
       改为直接探活端口（最多 30s），避免横幅缺失导致过早返回。 */
    const probe = async (left) => {
      if (left <= 0) { child.off("exit", fail); reject(new Error("local HTTP server did not become ready in 30s")); return; }
      try {
        const r = await fetch(BASE + "/index.html");
        if (r.ok) { child.off("exit", fail); resolve(child); return; }
      } catch (e) { if (process.env.UI_DEBUG) console.log("  [probe-err]", left, e.cause ? e.cause.code : e.message); /* not ready yet */ }
      setTimeout(() => probe(left - 1), 500);
    };
    probe(60);
  });
}

async function expectVisible(page, selector, label) {
  try {
    await page.waitForSelector(selector, { state: "visible", timeout: 30000 });
    console.log("  ok   " + label);
  } catch (e) {
    throw new Error(label + " failed: " + selector + " is not visible");
  }
}

async function expectNoHorizontalOverflow(page, label) {
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body ? document.body.scrollWidth : 0
  }));
  if (Math.max(widths.document, widths.body) > widths.viewport) {
    throw new Error(label + " has horizontal overflow: " + JSON.stringify(widths));
  }
  console.log("  ok   " + label + " no horizontal overflow");
}

async function expectDailyCard(page, label) {
  await expectVisible(page, ".today-set.card .daily-pref #stale-toggle", label + " review option");
  const issue = await page.locator(".today-set").evaluate(card => {
    const peer = card.nextElementSibling;
    const css = getComputedStyle(card);
    if (!peer?.matches(".card") || css.borderStyle !== "solid" || css.borderRadius === "0px") return "card frame";
    const other = getComputedStyle(peer);
    for (const key of ["backgroundColor", "borderRadius", "boxShadow", "padding"]) {
      if (css[key] !== other[key]) return key;
    }
    const header = card.querySelector(".wk-head");
    const rows = card.querySelectorAll(".daily-row");
    if (!rows.length || header?.querySelector(".tag")?.textContent !== `0/${rows.length}`) return "progress";
    const start = header.querySelector(".btn-primary.btn-sm");
    if (start?.href !== rows[0].href || header.offsetHeight > start.offsetHeight + 6) return "start button";
    const first = getComputedStyle(rows[0]);
    const title = getComputedStyle(rows[0].querySelector(".daily-title"));
    const heading = getComputedStyle(header.querySelector("h2"));
    if (parseFloat(heading.fontSize) <= parseFloat(title.fontSize) || +heading.fontWeight <= +title.fontWeight) return "heading hierarchy";
    if (first.color !== getComputedStyle(header.querySelector(".tag")).color) return "link color";
    if (rows.length > 1 && first.borderBottomStyle !== "dashed") return "row separator";
    if (title.whiteSpace !== "nowrap" || title.textOverflow !== "ellipsis") return "long title";
    if (card.scrollWidth > card.clientWidth) return "overflow";
  });
  if (issue) throw new Error(`${label} daily card: ${issue}`);
  console.log("  ok   " + label + " daily card");
}

const playwright = await importPlaywright();
if (!playwright) process.exit(0);
const server = await startServer();
let browser;
let passed = 0;

try {
  browser = await playwright.chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: "block" });
  let regionCalls = 0;
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === BASE && url.pathname === "/api/visit-regions") {
      if (++regionCalls === 1) return route.abort("failed");
      return route.fulfill({ json: {
        today: { "CN-GD": 2 }, week: { "CN-GD": 2, "CN-44": 1, "CN-SH": 1, HK: 1, "CN-81": 1, JP: 2 },
        month: { "CN-GD": 7, "CN-SH": 1, HK: 2, JP: 5 },
        all: { "CN-GD": 10, "CN-SH": 2, HK: 2, JP: 6 },
        since: "2026-12-19", updatedAt: Date.parse("2027-01-19T10:00:00+08:00")
      } });
    }
    if (url.origin === BASE) return route.continue();
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);

  await page.goto(BASE + "/");
  await expectVisible(page, "#hero-search", "home search");
  await expectNoHorizontalOverflow(page, "home");
  try {
    await page.waitForSelector(".modal-mask", { timeout: 3000 });
    await page.getByRole("button", { name: "暂不设置" }).click();
  } catch (e) {}
  await expectDailyCard(page, "mobile home");
  const regions = page.locator(".visit-regions");
  await expectVisible(page, "#region-list li", "regions after a network error");
  if (regionCalls !== 2 || await regions.locator("li").count() !== 3 ||
      !/广东\s*3 次/.test(await regions.locator("li").first().innerText()) ||
      !/中国香港\s*2 次/.test(await regions.innerText()) ||
      !/共 6 次访问/.test(await regions.innerText())) throw new Error("incorrect weekly regional counts");
  await regions.scrollIntoViewIfNeeded();
  const tile = regions.locator('.region-tile[data-place="GD"]');
  await tile.hover();
  if (await regions.locator(".region-tile").count() !== 34 ||
      !await regions.locator('.region-row.is-linked[data-place="GD"]').count() ||
      !/广东 · 3 次 · 50%/.test(await regions.locator(".region-tip").innerText())) throw new Error("map hover");
  await regions.locator('[data-scope="world"]').click();
  const places = await regions.locator(".region-tile").evaluateAll(nodes => nodes.map(n => n.dataset.place));
  if (new Set(places).size !== 247 || places.some(key => !/^[A-Z]{2}$/.test(key)) ||
      !/中国\s*6 次/.test(await regions.innerText()) || !/共 8 次访问/.test(await regions.innerText())) {
    throw new Error("incorrect global regional counts");
  }
  await regions.locator('.region-row[data-place="JP"]').focus();
  if (!await regions.locator('.region-tile.is-linked[data-place="JP"]').count()) throw new Error("map focus");
  await regions.locator('[data-scope="china"]').click();
  await regions.locator('[data-period="today"]').click();
  if (regionCalls !== 2 || await regions.locator("li").count() !== 1 ||
      !/共 2 次访问/.test(await regions.innerText())) throw new Error("incorrect daily regional counts");
  await regions.locator('[data-period="month"]').click();
  if (!/共 10 次访问/.test(await regions.innerText()) || await regions.locator(".region-since").isVisible() ||
      !/广东 · 7 次 · 70%/.test(await tile.getAttribute("aria-label"))) throw new Error("incorrect monthly counts");
  await regions.locator('[data-period="all"]').click();
  if (!/共 14 次访问/.test(await regions.innerText()) || !/自 2026-12-19 起统计/.test(await regions.innerText()))
    throw new Error("incorrect cumulative counts");
  await regions.locator('[data-scope="world"]').click();
  if (regionCalls !== 2 || !/共 20 次访问/.test(await regions.innerText()) ||
      !/中国\s*14 次/.test(await regions.innerText())) throw new Error("incorrect global cumulative counts");
  await regions.locator('[data-period="month"]').click();
  if (!/共 15 次访问/.test(await regions.innerText())) throw new Error("incorrect global monthly counts");
  await expectNoHorizontalOverflow(page, "four regional time periods");
  passed++;
  // 切换后整张题单会重绘，校验重绘后的控件。
  const oldToggle = await page.waitForSelector("#stale-toggle");
  await page.locator("#stale-toggle").click();
  await oldToggle.waitForElementState("hidden");
  await expectVisible(page, "#stale-toggle:checked", "review option after redraw");
  passed++;

  await page.setViewportSize({ width: 1440, height: 900 });
  await expectVisible(page, ".learn-nav", "learner navigation");
  if (await page.isVisible("#sidebar") || await page.isVisible("#week-report")) throw new Error("home contains sidebar or report");
  await page.click('.learn-nav [data-nav="study"]');
  await expectVisible(page, '.learn-nav a[href="/favorites"]', "learning menu");
  await page.keyboard.press("Escape");
  if (await page.isVisible('.learn-nav a[href="/favorites"]')) throw new Error("learning menu stayed open");
  await page.evaluate(() => App.go("/?to=week-report"));
  await expectVisible(page, "#week-report", "legacy weekly report link");
  if (new URL(page.url()).searchParams.get("view") !== "study") throw new Error("refresh would lose learning view");
  await expectDailyCard(page, "desktop study");
  if (await regions.count()) throw new Error("study page contains public visit counts");
  if (!await page.isChecked("#stale-toggle")) throw new Error("review option lost on navigation");
  await expectNoHorizontalOverflow(page, "study");
  await page.evaluate(() => App.go("/admin/dashboard"));
  await expectVisible(page, "#to-login", "management sign-in");
  if (await page.isVisible(".learn-nav")) throw new Error("management contains learner navigation");
  await page.click('#topbar a[href="/"]');
  await expectVisible(page, "#hero-search", "return from management");
  passed++;

  await page.evaluate(() => App.go("/practice/interviews"));
  await expectVisible(page, ".interview-group .interview-question", "interview questions");
  for (const width of [1440, 320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await expectNoHorizontalOverflow(page, `interviews ${width}`);
    const issue = await page.$$eval(".interview-group", groups => {
      for (const group of groups) {
        const heading = getComputedStyle(group.querySelector("h2"));
        for (const row of group.querySelectorAll(".resume-row")) {
          const link = row.querySelector(".interview-question");
          const title = getComputedStyle(link);
          if (parseFloat(heading.fontSize) < parseFloat(title.fontSize) + 3 ||
              +heading.fontWeight < 650 || +title.fontWeight > 500) return "heading hierarchy";
          const favorite = row.querySelector("[data-fav]");
          if (row.scrollWidth > row.clientWidth || link.getBoundingClientRect().right > favorite.getBoundingClientRect().left) return "overlapping row";
        }
      }
    });
    if (issue) throw new Error(`interviews ${width}: ${issue}`);
  }
  await page.locator(".interview-group .pf-card-head a").first().click();
  await expectVisible(page, "#practice-body", "interview group practice");
  const promptGap = await page.$eval("#practice-body", body =>
    parseFloat(getComputedStyle(body.previousElementSibling).fontSize) - parseFloat(getComputedStyle(body).fontSize));
  if (promptGap < 2) throw new Error("practice title too close to body size");
  passed++;

  await page.goto(BASE + "/#/questions");
  await expectVisible(page, "#filter-toggle", "question filter toggle");
  if (await page.isVisible("#f-type")) throw new Error("advanced filters should start collapsed");
  try {
    await page.click("#filter-toggle", { timeout: 5000 });
  } catch (e) {
    await page.keyboard.press("Escape");
    await page.click("#filter-toggle");
  }
  await expectVisible(page, "#f-type", "question filters");
  const cards = await page.locator("#q-grid.grid-cols-2 > .card.q-card").count();
  if (!cards) throw new Error("question list has no cards");
  console.log("  ok   question list (" + cards + " cards)");
  passed++;

  await page.goto(BASE + "/#/roadmap");
  await page.waitForSelector("#main h1, #main h2", { timeout: 30000 });
  console.log("  ok   deferred roadmap route");
  passed++;

  await page.goto(BASE + "/#/quiz");
  await expectVisible(page, "#quiz-pos", "quiz position config");
  await expectVisible(page, "#quiz-diff", "quiz difficulty config");
  await expectVisible(page, "#quiz-count", "quiz count config");
  await page.selectOption("#quiz-count", "10");
  await page.waitForFunction(() => document.querySelector("#quiz-count") && document.querySelector("#quiz-count").value === "10");
  await page.selectOption("#quiz-diff", "初级");
  await page.waitForFunction(() => document.querySelector("#quiz-diff") && document.querySelector("#quiz-diff").value === "初级");
  console.log("  ok   quiz position/difficulty/count controls");

  await page.goto(BASE + "/#/quiz?n=5");
  await expectVisible(page, "#quiz-start", "quiz start");
  await page.click("#quiz-start");
  for (let i = 0; i < 5; i++) {
    await expectVisible(page, "#qans-input", "quiz answer " + (i + 1));
    await page.fill("#qans-input", "回归测试回答");
    await page.click("#qa");
    await expectVisible(page, "#qmark", "quiz self grading " + (i + 1));
    await page.click('#qmark button[data-m="bad"]');
    if (i < 4) await page.waitForSelector("#qans-input", { timeout: 30000 });
  }
  await expectVisible(page, "h1", "quiz result");
  passed++;

  await page.goto(BASE + "/#/review");
  await page.waitForSelector(".rv-card, .empty", { timeout: 30000 });
  console.log("  ok   review bank");
  passed++;

  await page.goto(BASE + "/#/question/1");
  await expectVisible(page, "#show-answer", "question deep link");
  if (await page.isVisible("#report-btn")) throw new Error("secondary actions should start collapsed");
  await page.click("#q-more-btn");
  await expectVisible(page, "#report-btn", "secondary actions");
  await page.click("#q-more-btn");
  const canonical = await page.$eval('link[rel="canonical"]', el => el.href);
  if (canonical !== "https://itinterview.com.cn/q/1") throw new Error("question canonical mismatch: " + canonical);
  console.log("  ok   question canonical");

  /* 20261101b：答案质量维度面板（展开答案后应显示） */
  await page.click("#show-answer");
  await expectVisible(page, ".aq-panel", "answer quality panel");
  const scales = await page.$eval("#answer-box", box => {
    const content = box.querySelector("#detail-answer");
    const headings = content.querySelectorAll(".answer-title, .wk-sec > summary, h3, h4");
    box.style.setProperty("--qd-fs", "20px");
    const bodySize = parseFloat(getComputedStyle(content).fontSize);
    return headings.length && bodySize === 20 && [...headings].every(h => parseFloat(getComputedStyle(h).fontSize) > bodySize);
  });
  if (!scales) throw new Error("answer headings should scale with reading size");
  const aqText = await page.textContent(".aq-panel");
  if (!/答案篇幅约 [1-9]\d* 字符/.test(aqText) || !aqText.includes("来源：") || !aqText.includes("人工复核")) {
    throw new Error("answer quality panel missing dimensions: " + aqText);
  }
  console.log("  ok   answer quality dimensions");

  await page.goto(BASE + "/#/position/42");
  await expectVisible(page, ".skill-card", "position skill cards");
  await expectVisible(page, "#pos-chart canvas", "position difficulty chart");
  for (const width of [1440, 320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await page.waitForFunction(() => {
      const box = document.querySelector("#pos-chart");
      return box.querySelector("canvas")?.clientWidth === box.clientWidth;
    });
    await expectNoHorizontalOverflow(page, `position ${width}`);
  }
  const badDepthStars = await page.$$eval(".skill-card", cards => cards.filter(card => {
    const m = card.textContent.match(/掌握深度：(了解|熟悉|精通)/);
    if (!m) return false;
    const expectedOff = { "了解": 2, "熟悉": 1, "精通": 0 }[m[1]];
    return card.querySelectorAll(".stars .off").length !== expectedOff;
  }).length);
  if (badDepthStars) throw new Error("position depth stars mismatch: " + badDepthStars);
  console.log("  ok   position depth stars");
  passed++;

  await page.evaluate(() => {
    window.__testModal = U.modal({ title: "焦点回归", closable: true });
  });
  const focused = await page.evaluate(() => document.activeElement && document.activeElement.closest(".modal"));
  if (!focused) throw new Error("modal did not receive focus");
  await page.keyboard.press("Escape");
  const closed = await page.evaluate(() => !document.querySelector(".modal-mask"));
  if (!closed) throw new Error("modal Escape did not close");
  console.log("  ok   modal focus and Escape");
  passed++;

  console.log("UI_REGRESSION_OK: " + passed + "/10 passed");
} finally {
  if (browser) await browser.close().catch(() => {});
  server.kill("SIGTERM");
}
