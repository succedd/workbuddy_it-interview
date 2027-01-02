#!/usr/bin/env node
/**
 * Cloudflare Pages 反爬守卫（cloudflare/pages/_worker.js）回归测试
 * ---------------------------------------------------------------
 * 纯本地跑，不联网、不部署。把 _worker.js 当模块加载，喂进构造好的
 * 「请求 + Cloudflare 元数据」组合，断言放行 / 拒绝结果。
 *
 * 用法：node tools/pages-guard-test.mjs
 *
 * 为什么要有它：这层守卫的规则是「白名单 + 黑名单 + 来源 ASN 三方交叉」，
 * 很容易改一条正则就顺手把搜索引擎或人类访客误伤（历史上 Applebot-Extended
 * 就被 Applebot 的子串匹配误放行过）。发版前跑一遍，比手工 curl 靠谱。
 */

import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const WORKER = path.join(ROOT, "cloudflare", "pages", "_worker.js");

// 仓库根没有 package.json，.js 会被 Node 当 CommonJS；用 data URL 动态导入 ESM 源码
const src = fs.readFileSync(WORKER, "utf8");
const mod = await import(
  "data:text/javascript;base64," + Buffer.from(src, "utf8").toString("base64")
);
const worker = mod.default;

const ORIGIN = "https://itinterview.com.cn";

function makeRequest(p, opts = {}) {
  const h = new Map();
  if (opts.ua !== undefined) h.set("user-agent", opts.ua);
  for (const [k, v] of Object.entries(opts.headers || {})) {
    h.set(k.toLowerCase(), v);
  }
  return {
    method: opts.method || "GET",
    // opts.origin 用于端口闸门用例（要构造带端口的 URL，如 https://host:8443）
    url: (opts.origin || ORIGIN) + p,
    headers: { get: (k) => (h.has(String(k).toLowerCase()) ? h.get(String(k).toLowerCase()) : null) },
    cf: opts.cf
  };
}

const ASSET = "<html>ASSET-OK</html>";
const env = {
  ASSETS: {
    fetch: async () =>
      new Response(ASSET, {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" }
      })
  }
};

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const GOOGLE_CF = { asn: 15169, asOrganization: "Google LLC" };
const BAIDU_CF = { asn: 55967, asOrganization: "Beijing Baidu Netcom Science Technology Co., Ltd." };
const APPLE_CF = { asn: 714, asOrganization: "Apple Inc." };
const DO_CF = { asn: 14061, asOrganization: "DigitalOcean, LLC" };
const GOOGLEBOT_UA =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

// [名称, 请求参数, 期望 status, 期望响应体里包含的 reason（可选）]
const CASES = [
  // ---- 题库数据：UA 过滤 ----
  ["data · curl", { p: "/data/published.json", ua: "curl/8.4.0" }, 403, "bot-ua"],
  ["data · 空 UA", { p: "/data/published.json", ua: "" }, 403, "empty-ua"],
  ["data · python-requests", { p: "/data/published.json", ua: "python-requests/2.31.0" }, 403, "bot-ua"],
  ["data · Scrapy", { p: "/data/published.json", ua: "Scrapy/2.11 (+https://scrapy.org)" }, 403, "bot-ua"],
  ["data · GPTBot（AI 爬虫放行页面，但原始数据仍要浏览器信号）", { p: "/data/published.json", ua: "GPTBot/1.2" }, 403, "missing-browser-signal"],
  ["data · Wget", { p: "/data/published.json", ua: "Wget/1.21.4" }, 403, "bot-ua"],
  ["data · 无头 Chrome", { p: "/data/published.json", ua: "Mozilla/5.0 HeadlessChrome/152.0.0.0 Safari/537.36" }, 403, "bot-ua"],

  // ---- 题库数据：浏览器信号 ----
  ["data · 浏览器 UA 但无信号", { p: "/data/published.json", ua: CHROME }, 403, "missing-browser-signal"],
  ["data · 只有 cross-site", { p: "/data/published.json", ua: CHROME, headers: { "sec-fetch-site": "cross-site" } }, 403, "missing-browser-signal"],
  ["data · Sec-Fetch-Site: same-origin", { p: "/data/published.json", ua: CHROME, headers: { "sec-fetch-site": "same-origin" } }, 200],
  ["data · Sec-Fetch-Site: same-site", { p: "/data/published.json", ua: CHROME, headers: { "sec-fetch-site": "same-site" } }, 200],
  ["data · 同源 Referer", { p: "/data/published.json", ua: CHROME, headers: { referer: ORIGIN + "/" } }, 200],
  ["data · 异源 Referer", { p: "/data/published.json", ua: CHROME, headers: { referer: "https://evil.example/" } }, 403, "missing-browser-signal"],
  ["data · 伪造 Googlebot（真 ASN）也拿不到", { p: "/data/published.json", ua: GOOGLEBOT_UA, headers: { "sec-fetch-site": "same-origin" }, cf: GOOGLE_CF }, 403, "search-bot-on-data"],

  // ---- 分享页：人类访客 / 微信 / 搜索引擎 ----
  ["share · 普通浏览器", { p: "/q/1.html", ua: CHROME }, 200],
  ["share · 微信内嵌", { p: "/q/1.html", ua: "Mozilla/5.0 MicroMessenger/8.0.40" }, 200],
  ["share · facebookexternalhit（链接预览）", { p: "/q/1.html", ua: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)" }, 200],
  ["share · 真实 Googlebot", { p: "/q/1.html", ua: GOOGLEBOT_UA, cf: GOOGLE_CF }, 200],
  ["share · 真实 Baiduspider", { p: "/q/1.html", ua: "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)", cf: BAIDU_CF }, 200],
  ["share · 真实 Applebot", { p: "/q/1.html", ua: "Mozilla/5.0 (compatible; Applebot/0.1; +http://www.apple.com/go/applebot)", cf: APPLE_CF }, 200],
  ["share · 本地无 cf 数据时搜索 UA 放行", { p: "/q/1.html", ua: GOOGLEBOT_UA }, 200],

  // ---- 伪装搜索引擎：UA 对、来源网络不对 ----
  ["share · 伪造 Googlebot（VPS ASN）", { p: "/q/1.html", ua: GOOGLEBOT_UA, cf: DO_CF }, 403, "spoofed-search-bot-ua"],
  ["share · 伪造 Bingbot（VPS ASN）", { p: "/q/1.html", ua: "Mozilla/5.0 (compatible; bingbot/2.0)", cf: DO_CF }, 403, "spoofed-search-bot-ua"],

  // ---- AI 爬虫（2026-11-19 起放行公开页面） ----
  ["share · Applebot-Extended（含 Applebot 子串）", { p: "/q/1.html", ua: "Mozilla/5.0 AppleWebKit/605.1.15; compatible; Applebot-Extended/1.0", cf: APPLE_CF }, 200],
  ["share · Google-Extended", { p: "/q/1.html", ua: "Mozilla/5.0 (compatible; Google-Extended/1.0)", cf: GOOGLE_CF }, 200],
  ["share · Meta-ExternalAgent", { p: "/q/1.html", ua: "meta-externalagent/1.1", cf: { asn: 32934, asOrganization: "Meta Platforms, Inc." } }, 200],
  ["share · GPTBot", { p: "/q/1.html", ua: "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)" }, 200],
  ["share · ClaudeBot", { p: "/q/1.html", ua: "Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)" }, 200],

  // ---- 全站：脚本 / SEO 采集工具 ----
  ["root · Scrapy", { p: "/", ua: "Scrapy/2.11" }, 403, "bot-ua"],
  ["root · 空 UA", { p: "/", ua: "" }, 403, "empty-ua"],
  ["sitemap · AhrefsBot", { p: "/sitemap.xml", ua: "Mozilla/5.0 (compatible; AhrefsBot/7.0)" }, 403, "bot-ua"],
  ["sitemap · SemrushBot", { p: "/sitemap.xml", ua: "Mozilla/5.0 (compatible; SemrushBot/7~bl)" }, 403, "bot-ua"],
  ["root · 普通浏览器", { p: "/", ua: CHROME }, 200],
  ["robots · 普通浏览器", { p: "/robots.txt", ua: CHROME }, 200],
  ["sitemap · 真实 Googlebot", { p: "/sitemap.xml", ua: GOOGLEBOT_UA, cf: GOOGLE_CF }, 200],

  // ---- 仓库内部文件：永不出面 ----
  ["internal · tools/", { p: "/tools/build-pages.mjs", ua: CHROME }, 404],
  ["internal · 工具下级路径", { p: "/tools/json/source.js", ua: CHROME }, 404],
  ["internal · 未登记工具", { p: "/tools/unknown", ua: CHROME }, 404],
  ["internal · cloudflare/", { p: "/cloudflare/pages/_worker.js", ua: CHROME }, 404],
  ["internal · netlify/", { p: "/netlify/functions/proxy.js", ua: CHROME }, 404],
  ["internal · HANDOVER.md", { p: "/HANDOVER.md", ua: CHROME }, 404],
  ["internal · README.md", { p: "/README.md", ua: CHROME }, 404],
  ["internal · netlify.toml", { p: "/netlify.toml", ua: CHROME }, 404],
  ["internal · .git 探测", { p: "/.git/config", ua: CHROME }, 404],

  // ---- 端口闸门（第五道闸门，2026-09-24）：只放行 80 / 443 ----
  // Cloudflare 的备用 HTTPS 端口同样能把整站页面吐出来（实测 2053/2087/8443
  // 均 200 且内容与主域一致），等于多端口重复暴露 + 白送扫描器 200。
  ["port · 8443 备用 HTTPS 端口", { p: "/", ua: CHROME, origin: "https://itinterview.com.cn:8443", headers: { host: "itinterview.com.cn:8443" } }, 404, "nonstandard-port"],
  ["port · 2087 备用 HTTPS 端口", { p: "/", ua: CHROME, origin: "https://itinterview.com.cn:2087", headers: { host: "itinterview.com.cn:2087" } }, 404, "nonstandard-port"],
  ["port · 2053 备用 HTTPS 端口上的分享页", { p: "/q/1.html", ua: CHROME, origin: "https://itinterview.com.cn:2053", headers: { host: "itinterview.com.cn:2053" } }, 404, "nonstandard-port"],
  // 显式写默认端口不能误伤（部分客户端会发 Host: host:443 / :80）
  ["port · Host 显式 :443 应放行", { p: "/", ua: CHROME, origin: "https://itinterview.com.cn", headers: { host: "itinterview.com.cn:443" } }, 200],
  ["port · 无端口的裸 Host 应放行", { p: "/", ua: CHROME, origin: "https://itinterview.com.cn", headers: { host: "itinterview.com.cn" } }, 200],
  // :80 仍须走原有的 http → https 301，不能被端口闸门提前判 404
  ["port · http 显式 :80 仍 301 到 https", { p: "/", ua: CHROME, origin: "http://itinterview.com.cn", headers: { host: "itinterview.com.cn:80" } }, 301],
  // 本地 dev（wrangler pages dev 随机端口）必须豁免，否则本地开发全挂
  ["port · 本地 dev 任意端口豁免", { p: "/", ua: CHROME, origin: "http://localhost:8788", headers: { host: "localhost:8788" } }, 200]
];

let pass = 0;
const fails = [];

for (const [name, opts, wantStatus, wantReason] of CASES) {
  const res = await worker.fetch(makeRequest(opts.p, opts), env);
  const body = await res.text();
  // JSON 拒绝把 reason 写在 body 里；HTML 拒绝把 reason 写在 x-deny-reason 头里
  const denyHeader = res.headers.get("x-deny-reason") || "";
  let ok = res.status === wantStatus;
  let detail = "";
  if (ok && wantReason) {
    ok = body.includes(wantReason) || denyHeader.includes(wantReason);
    detail = ok ? "" : ` · 缺 reason「${wantReason}」（头：${denyHeader || "无"}）`;
  }
  if (ok) {
    pass += 1;
    console.log(`  ok   ${name}  → ${res.status}${wantReason ? " " + wantReason : ""}`);
  } else {
    fails.push(`${name}: 期望 ${wantStatus}${wantReason ? " + " + wantReason : ""}，实得 ${res.status} · ${body.slice(0, 120)}`);
    console.log(`  FAIL ${name}  → ${res.status}${detail} · ${body.slice(0, 80)}`);
  }
}

// 额外：放行的 /data 必须带 noindex 头
{
  const res = await worker.fetch(
    makeRequest("/data/published.json", { ua: CHROME, headers: { "sec-fetch-site": "same-origin" } }),
    env
  );
  const tag = res.headers.get("x-robots-tag") || "";
  if (tag.includes("noindex")) {
    pass += 1;
    console.log(`  ok   data · 放行响应带 x-robots-tag: ${tag}`);
  } else {
    fails.push("data 放行响应缺 x-robots-tag noindex，实得：" + JSON.stringify(tag));
    console.log("  FAIL data · 放行响应缺 x-robots-tag noindex");
  }
}

// 额外：传输层加固 —— 第四道闸门（2026-09-22）
{
  const res = await worker.fetch(makeRequest("/q/1.html", { ua: CHROME }), env);
  const hsts = res.headers.get("strict-transport-security") || "";
  const checks = [
    ["strict-transport-security", hsts.includes("max-age=15552000") && hsts.includes("includeSubDomains")],
    ["x-content-type-options", res.headers.get("x-content-type-options") === "nosniff"],
    ["content-security-policy", (res.headers.get("content-security-policy") || "").includes("frame-ancestors 'self'")],
    ["referrer-policy", (res.headers.get("referrer-policy") || "").length > 0]
  ];
  const bad = checks.filter(([, ok]) => !ok).map(([n]) => n);
  if (!bad.length) {
    pass += 1;
    console.log("  ok   安全头 · HSTS(180d,includeSubDomains) + nosniff + frame-ancestors + referrer-policy");
  } else {
    fails.push("安全响应头缺失：" + bad.join(", "));
    console.log("  FAIL 安全头 · 缺 " + bad.join(", "));
  }
}

// AI Worker only: WebAssembly compilation is scoped to explicitly listed worker resources.
{
  const paths=["/vendor/video-ai/vision-worker.js","/vendor/video-ai/tesseract/worker.min.js","/vendor/video-ai/tesseract/worker-local.min.js"];
  for(const p of paths){
    const res=await worker.fetch(makeRequest(p,{ua:CHROME}),env);
    const csp=res.headers.get("content-security-policy")||"";
    if(res.status===200&&csp.includes("'wasm-unsafe-eval'")&&csp.includes("connect-src 'self'")&&!csp.includes("https:")&&!csp.includes("'unsafe-eval'")){pass++;console.log("  ok   AI Worker · scoped WASM, same-origin only "+p);}
    else{fails.push("AI Worker CSP scope failed: "+p);console.log("  FAIL AI Worker CSP "+p);}
  }
  for(const p of ["/","/tools/video-ratio","/tools/html-runner","/vendor/mediabunny-1.66.8.js"]){
    const res=await worker.fetch(makeRequest(p,{ua:CHROME}),env);
    if(!(res.headers.get("content-security-policy")||"").includes("wasm-unsafe-eval")){pass++;console.log("  ok   普通页面/资源 CSP 不放宽 "+p);}
    else{fails.push("普通页面/资源 CSP 放宽 "+p);}
  }
}

// Recording permissions must be document-specific, not relaxed on the SPA.
{
 const recorderEnv={ASSETS:{fetch:async req=>new URL(req.url).pathname==="/screen-recorder"
   ?new Response('<meta name="iti-recorder-version" content="fixture">',{status:200,headers:{"content-type":"text/html; charset=utf-8"}})
   :new Response("not found",{status:404})}};
 for(const route of ["/tools/screen-recorder","/tools/screen-recorder/","/tools/screen-recorder?v=fixture"]){
   const res=await worker.fetch(makeRequest(route,{ua:CHROME}),recorderEnv),policy=res.headers.get("permissions-policy")||"",csp=res.headers.get("content-security-policy")||"";
   if(res.status===200&&policy.includes("display-capture=(self)")&&policy.includes("microphone=(self)")&&policy.includes("camera=()")&&
      csp.includes("connect-src 'none'")&&csp.includes("frame-ancestors 'none'")&&res.headers.get("x-frame-options")==="DENY"&&res.headers.get("cache-control")==="no-cache, no-transform"){
     pass++;console.log("  ok   录屏独立页面 · scoped capture permission "+route);
   }else{fails.push("录屏独立页面权限异常 "+route);}
 }
 for(const route of ["/","/tools","/tools/video-ratio","/tools/html-runner","/js/screen-recorder.js","/account","/tools/screen-recorder/not-real"]){
   const res=await worker.fetch(makeRequest(route,{ua:CHROME}),env);
   const policy=res.headers.get("permissions-policy")||"";
   if(policy.includes("display-capture=()")&&policy.includes("microphone=()")&&policy.includes("camera=()")){
     pass++;console.log("  ok   非录屏文档禁止捕获 "+route);
   }else{fails.push("捕获权限越界 "+route);}
 }
 const bot=await worker.fetch(makeRequest("/tools/screen-recorder",{ua:"curl/8.0"}),recorderEnv);
 if(bot.status===403&&(bot.headers.get("permissions-policy")||"").includes("display-capture=()")){
   pass++;console.log("  ok   录屏页保留反爬 / 错误页禁捕获");
 }else{fails.push("录屏页反爬回归");}
 const missing=await worker.fetch(makeRequest("/tools/screen-recorder/invalid",{ua:CHROME}),recorderEnv);
 if(missing.status===404){pass++;console.log("  ok   录屏未知子路径不开放");}else{fails.push("录屏未知子路径异常");}
}

// Model payload caching only: immutable versioned worker, longer ordinary HTTP caching for fixed OCR files.
{
 const checks=[
 ["/vendor/video-ai/tesseract/worker-local.min.js?v=ocr-data-1","public, max-age=31536000, immutable"],
 ["/vendor/video-ai/tesseract/core/tesseract-core-simd-lstm.wasm.js","public, max-age=604800"],
 ["/vendor/video-ai/tesseract/lang/chi_sim.traineddata.gz","public, max-age=604800"]
 ];
 for(const [p,want] of checks){const res=await worker.fetch(makeRequest(p,{ua:CHROME}),env);if(res.status===200&&res.headers.get("cache-control")===want){pass++;console.log("  ok   模型HTTP缓存 "+p);}else{fails.push("模型HTTP缓存不匹配 "+p);}}
}

// 额外：http 必须 301 到 https（pages.dev 备用域与将来新增的域靠这层兜底）
{
  const h = new Map([["user-agent", CHROME]]);
  const req = {
    url: "http://itinterview.com.cn/q/1.html",
    headers: { get: (k) => (h.has(String(k).toLowerCase()) ? h.get(String(k).toLowerCase()) : null) },
    cf: undefined
  };
  const res = await worker.fetch(req, env);
  const loc = res.headers.get("location") || "";
  if (res.status === 301 && loc.startsWith("https://")) {
    pass += 1;
    console.log(`  ok   http → 301 ${loc}`);
  } else {
    fails.push(`http 请求未 301 到 https：${res.status} ${loc}`);
    console.log(`  FAIL http → ${res.status} ${loc}`);
  }
}

// 额外：SPA 路由直开时，静态资源 404 要回退到首页壳
{
  const envSpa = {
    ASSETS: {
      fetch: async (req) => new URL(req.url).pathname === "/"
        ? new Response(ASSET, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } })
        : new Response("nf", { status: 404 })
    }
  };
  for (const [p, want] of [
    ["/interview", 200], ["/learn", 200], ["/learn/", 200], ["/learn/unknown", 404], ["/tools", 200], ["/tools/", 200], ["/tools/qingjian", 200], ["/tools/cleanaway", 200], ["/tools/cleanaway/", 200],
    ["/tools/software", 200], ["/tools/software/", 200], ["/tools/lenomusic", 200], ["/tools/lenomusic/", 200], ["/tools/lenomusic/other", 404],
    ["/tools/json", 200], ["/tools/base64", 200], ["/tools/url", 200], ["/tools/timestamp", 200], ["/tools/text", 200], ["/tools/html-runner", 200], ["/tools/html-runner/unknown", 404], ["/tools/video-ratio", 200], ["/tools/video-ratio/unknown", 404], ["/tools/prompt-generator", 200], ["/tools/prompt-generator/", 200], ["/tools/prompt-generator/unknown", 404],
    ["/tools/ai-selector", 200], ["/tools/ai-selector/", 200], ["/tools/ai-selector/unknown", 404],
    ["/feedback", 200], ["/random", 200], ["/practice", 200], ["/practice/interviews", 200], ["/no-such-page", 404]
  ]) {
    const res = await worker.fetch(makeRequest(p, { ua: CHROME }), envSpa);
    if (res.status === want) {
      pass += 1;
      console.log("  ok   SPA 回退 " + p + " → " + want);
    } else {
      fails.push("SPA 回退 " + p + " 期望 " + want + " 实际 " + res.status);
      console.log("  FAIL SPA 回退 " + p + " → " + res.status);
    }
  }
}

// 额外：ASSETS 返回 304（协商缓存命中）时不得抛错
{
  const env304 = { ASSETS: { fetch: async () => new Response(null, { status: 304 }) } };
  try {
    const res = await worker.fetch(makeRequest("/index.html", { ua: CHROME }), env304);
    if (res.status === 304) {
      pass += 1;
      console.log("  ok   304 协商缓存命中不抛错");
    } else {
      fails.push("304 用例状态异常：" + res.status);
      console.log("  FAIL 304 用例 → " + res.status);
    }
  } catch (e) {
    fails.push("304 响应抛错：" + e.message);
    console.log("  FAIL 304 抛错：" + e.message);
  }
}

// 模拟 KV 分页和跨天延迟删除，测试不连接线上统计。
{
  const savedNow = Date.now;
  let now = Date.parse("2026-12-19T15:59:59Z");
  Date.now = () => now;
  const writes = [], entries = new Map();
  let archive, failArchive = false;
  const ctx = { waitUntil: p => writes.push(p) };
  const regions = {
    ...env,
    REGION_STATS: {
      async get(key, type) {
        assert.equal(key, "site-region:rollup:v1");
        assert.equal(type, "json");
        return archive ? JSON.parse(archive) : null;
      },
      async put(key, value, options) {
        if (key === "site-region:rollup:v1") {
          assert.equal(options, undefined);
          if (failArchive) throw new Error("busy");
          archive = value;
        } else entries.set(key, { value, expiration: options.expiration });
      },
      async list({ prefix, cursor }) {
        const offset = Number(cursor || 0);
        const keys = [...entries.keys()].filter(k => k.startsWith(prefix));
        return { keys: keys.slice(offset, offset + 2).map(name => ({ name })),
          list_complete: offset + 2 >= keys.length, cursor: String(offset + 2) };
      }
    }
  };
  const nav = { ua: CHROME, headers: { "sec-fetch-dest": "document" },
    cf: { country: "CN", regionCode: "GD", city: "Guangzhou" } };
  const visit = (p, opts = {}) => worker.fetch(makeRequest(p, { ...nav, ...opts }), regions, ctx);
  const check = (label, actual, expected) => {
    assert.deepEqual(actual, expected, label);
    pass++;
    console.log("  ok   地区统计 · " + label);
  };
  try {
    await visit("/");
    await Promise.all(writes);
    check("第七天结束时统一过期", [...entries.values()][0].expiration, Date.parse("2026-12-25T16:00:00Z") / 1000);
    await visit("/admin/dashboard");
    await visit("/", { headers: { ...nav.headers, "sec-purpose": "prefetch" } });
    await visit("/", { ua: GOOGLEBOT_UA, cf: GOOGLE_CF });
    await visit("/assets/a.png", { headers: { "sec-fetch-dest": "image" } });
    await visit("/", { method: "HEAD" });
    await Promise.all(writes);
    check("跳过后台、预取、爬虫、资源和 HEAD", entries.size, 1);
    check("缓存不过北京时间零点", (await visit("/api/visit-regions")).headers.get("cache-control"), "public, max-age=1");
    // 模拟旧版留下的访问记录，尚无任何汇总。
    archive = undefined;
    now += 1000;
    await Promise.all([visit("/"), visit("/"), visit("/q/1", { cf: { country: "JP" } }), visit("/", { cf: {} })]);
    await Promise.all(writes);
    check("同时访问互不覆盖", entries.size, 5);
    check("键不包含城市或路径", [...entries.keys()].every(k => /^site-region:v1:\d+:(CN-GD|JP|XX):[a-f0-9-]+$/.test(k)), true);
    const response = await visit("/api/visit-regions");
    const today = { "CN-GD": 2, JP: 1, XX: 1 }, total = { "CN-GD": 3, JP: 1, XX: 1 };
    const since = "2026-12-19", summary = async () => (await visit("/api/visit-regions")).json();
    check("旧版记录、北京时间零点、分页、仅返回合计", await response.json(), {
      today, week: total, month: total, all: total, since, updatedAt: now
    });
    const dayMs = 86400000;
    now += 5 * 60000;
    const prev = archive;
    failArchive = true;
    check("归档失败仍能查看", (await summary()).all, total);
    check("归档失败保留上次结果", archive, prev);
    failArchive = false;
    await Promise.all([summary(), summary()]);
    check("并发归档不重复计次", (await summary()).all, total);
    check("归档仅含逐日合计与历史合计", JSON.parse(archive), {
      savedAt: now, days: { [Math.floor(now / dayMs)]: { "CN-GD": 1 }, [Math.floor(now / dayMs) + 1]: today }, prior: {}
    });
    now += 6 * dayMs;
    check("第 8 天不计入周，仍计入月和累计", await summary(), {
      today: {}, week: today, month: total, all: total, since, updatedAt: now
    });
    check("只读接口", (await visit("/api/visit-regions", { method: "POST" })).status, 405);
    check("读取不计次", entries.size, 5);
    entries.clear();
    now += 22 * dayMs;
    check("原始记录过期后近 30 天仍含首日", await summary(), {
      today: {}, week: {}, month: total, all: total, since, updatedAt: now
    });
    now += dayMs;
    await visit("/q/1", { cf: { country: "JP" } });
    await Promise.all(writes);
    check("仅访问分享页也能归档", JSON.parse(archive).prior, { "CN-GD": 1 });
    check("第 31 天的四个时段", await summary(), {
      today: { JP: 1 }, week: { JP: 1 }, month: { ...today, JP: 2 }, all: { ...total, JP: 2 }, since, updatedAt: now
    });
    now += 33 * dayMs;
    entries.clear();
    check("跨月重复读取不重算往期累计", await summary(), {
      today: {}, week: {}, month: {}, all: { ...total, JP: 2 }, since, updatedAt: now
    });
    check("不长期保留逐日明细", Object.keys(JSON.parse(archive).days).length <= 30, true);
    regions.REGION_STATS.list = async () => { throw new Error("unavailable"); };
    regions.REGION_STATS.put = regions.REGION_STATS.list;
    check("统计失败不伪造零访问", (await visit("/api/visit-regions")).status, 503);
    check("写入失败不影响首页", (await visit("/")).status, 200);
    await Promise.all(writes);
  } finally { Date.now = savedNow; }
}

console.log("");
console.log(`PAGES_GUARD_TEST: ${pass}/${pass + fails.length} 通过`);
if (fails.length) {
  console.log("失败明细：");
  for (const f of fails) console.log("  - " + f);
  process.exit(1);
}
console.log("PAGES_GUARD_OK");
