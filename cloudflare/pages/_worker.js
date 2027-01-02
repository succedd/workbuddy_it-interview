// Cloudflare Pages 高级模式 Worker（_worker.js）—— 反爬守卫 v2
// ---------------------------------------------------------------
// 为什么需要它：本站原先在 GitHub Pages 上是纯静态托管，没有任何边缘计算能力，
// 于是 data/published.json（整库题目+答案，约 2MB）只要一条 curl 就能整包拿走；
// q/*.html 又是 1228 个把「完整答案」写进 ld+json 的分享页，沿公开的 sitemap
// 走一遍同样等于整库下载。迁移到 Cloudflare Pages 后，终于有一层可编程边缘，
// 于是把「数据 / 分享页」两条出口收在这里。
//
// 技术约束：wrangler pages deploy 不支持 functions/ 目录（那是 Dashboard
// 直传才有的能力），只认高级模式 _worker.js，故本文件即全部守卫逻辑；
// 非受保护路径一律原样透传给静态资源（env.ASSETS）。
//
// 三道闸门：
//   ① 仓库内部文件（tools/ cloudflare/ netlify/ HANDOVER.md …）→ 404，不出面
//   ② /data/*  → 必须先过 UA 过滤，再要求「浏览器信号」
//                （Sec-Fetch-Site: same-origin/same-site 或同源 Referer）
//   ③ /q/*    → 放行搜索引擎（保 SEO），拦批量采集工具与脚本（AI 爬虫 2026-11-19 起放行）
//
// ⚠️ 诚实边界（别高估这层防护）：
//   这是「应用层」防护，能挡掉 99% 的随意采集（curl 一把梭、现成爬虫框架、
//   现成 SEO 采集工具），但挡不住「自己会改请求头、还肯花钱租代理池」的定向攻击——
//   伪造 UA + 手工补 Sec-Fetch-Site 仍可拿到 data/published.json。
//   ✅ 2026-09-21 起域名换为自购的 itinterview.com.cn，zone 就在本账号下
//   （id 48961f3585fdc652af950bd2163c0382），**因此现在可以叠加 Zone 级防护**：
//   Security Level / Bot Fight Mode / WAF 自定义规则（免费版 5 条）/ Rate Limiting /
//   HSTS。这些在旧的 is-a.dev 时代做不到（当时 DNS 归属 is-a.dev 项目、不在本账号）。
//   建议：Cloudflare 后台开 Bot Fight Mode + Security Level=High，
//   把这里从「应用层」升级为「网络层」防护。
//   要再进一步只能改产品形态：把答案从分享页/静态 JSON 里挪到需要登录的接口。
//
// 第四道闸门（2026-09-22 加）：传输层与响应头加固
//   · http → https 301（兜底）
//   · HSTS：max-age=15552000(180d) + includeSubDomains，刻意不开 preload
//   · nosniff / frame-ancestors 'self' / Referrer-Policy
//   为什么放这里而不是全靠 zone 面板：
//     本机 wrangler OAuth 只有 zone:read；仓库 Secret 那个 CLOUDFLARE_API_TOKEN
//     在 CI 里实测也缺 Zone Settings 权限（报 9109）——两条通道都改不了 zone 设置。
//     所以凡「能靠响应头等效实现」的一律在应用层落地，不依赖任何面板操作；
//     浏览器视角这些头与面板开关的产物完全一样。
//     还没做、也做不了的两件（须 zone 权限，脚本已备在 tools/ci/zone-security.py）：
//     最低 TLS 版本、关闭「随机加密」(opportunistic_encryption，它会让百度爬虫抓取失败)。
//   刻意不开的两项：Security Level=High（误伤走代理的国内访客）、
//     Bot Fight Mode（实测挡 Baiduspider，本站百度流量是主力）。理由同见该脚本。
//
// 第五道闸门（2026-09-24 加）：端口闸门
//   只放行 80 / 443。Cloudflare 除 443 外还支持 2053 / 2087 / 2096 / 8443
//   等备用 HTTPS 端口，实测这几个端口能取到与本域**完全一致**的完整页面
//   （HTTP 200 + 同一份 index.html）⇒ 同一份内容在多个端口重复对外暴露，
//   端口扫描器每一发都拿到 200，且每发都真实消耗一次 Pages 静态请求 +
//   本 Worker 调用（用量巡检 tools/cf-quota-check.py 的告警即由此而来）。
//   等价的一条 Zone 级 WAF 自定义规则可挡在 Worker 之前（见 README），
//   但令牌无 Zone WAF 权限，故在应用层等效落地。

const BOT_RE = new RegExp(
  [
    // SEO / 批量采集工具
    "MJ12bot",
    "AhrefsBot",
    "SemrushBot",
    "DotBot",
    "DataForSeoBot",
    "Barkrowler",
    "serpstatbot",
    "MegaIndex",
    "ZoominfoBot",
    "Screaming Frog",
    // 通用脚本 / 无头客户端
    "Scrapy",
    "python-requests",
    "python-urllib",
    "aiohttp",
    "httpx",
    "Go-http-client",
    "okhttp",
    "libwww-perl",
    "curl/",
    "Wget/",
    "httpclient",
    "node-fetch",
    "undici",
    "HeadlessChrome",
    "PhantomJS",
    "Selenium",
    "Playwright",
    "Puppeteer"
  ].join("|"),
  "i"
);

// 搜索引擎白名单：命中即放行，保证 SEO 不受伤
const SEARCH_BOTS = new RegExp(
  [
    "Googlebot",
    "Google-InspectionTool",
    "Storebot-Google",
    "AdsBot-Google",
    "Mediapartners-Google",
    "Bingbot",
    "msnbot",
    "BingPreview",
    "Baiduspider",
    "YisouSpider",
    "Sogou web spider",
    "Sogou inst spider",
    "Sogou News Spider",
    "360Spider",
    "HaosouSpider",
    "YandexBot",
    "YandexImages",
    "DuckDuckBot",
    "Applebot",
    "Slurp",
    "Naver",
    "PetalBot",
    "Bravebot",
    "Qwantify",
    "SeznamBot",
    "ShenmaBot",
    "ToutiaoSpider"
  ].join("|"),
  "i"
);

// 搜索引擎自有 ASN 的组织名特征（用于识破「UA 自称 Googlebot、IP 却在某云主机」）。
// 取的是「包含即匹配」的粗粒度词，宁可放宽也不能误伤真实收录。
const SEARCH_ORG_RE = new RegExp(
  [
    "google",
    "microsoft",
    "bing",
    "baidu",
    "yandex",
    "duckduckgo",
    "amazon",
    "apple",
    "yahoo",
    "oath",
    "verizon",
    "naver",
    "huawei",
    "brave",
    "seznam",
    "qwant",
    "sogou",
    "tencent",
    "qihoo",
    "bytedance",
    "toutiao",
    "alibaba",
    "chinamobile",
    "unicom",
    "telecom"
  ].join("|"),
  "i"
);

// 仓库内部文件：本来就不该出现在发布目录，命中即 404（防目录探测拿源码/流水线）
const INTERNAL_RE =
  /^\/(tools|cloudflare|netlify|functions|\.git|\.github)(\/|$)|^\/(HANDOVER\.md|README\.md|netlify\.toml|package\.json|package-lock\.json|wrangler\.(toml|jsonc|json))$|^\/\./i;

// 只把确切的公开页面映射到首页壳，绝不按 /tools 下的文件路径读取资源。
// Replaced by the Pages build from the recorder HTML meta; unbuilt source is conservative.
const RECORDER_BUILD_VERSION = "__ITI_RECORDER_BUILD__";
const RELEASE_ASSETS = null;
const RECORDER_RE = /^\/tools\/screen-recorder\/?$/;
const HUB_RE = /^\/(?:interview|learn|ai|updates|tools(?:\/(?:qingjian|cleanaway|software|lenomusic|json|base64|url|timestamp|text|html-runner|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?)\/?$/;

// SPA history 路由：这些路径没有对应静态文件，资源 404 时回退到首页壳。
const SPA_ROUTE_RE =
  /^\/(home|category|position|roadmap|docs|questions|question|quiz|favorites|history|help|feedback|about|practice|review|random|mock|panorama|submit|me|account)(\/|$)/i;

function isCrawlerBlocked(ua) {
  if (!ua) return "empty-ua";
  if (BOT_RE.test(ua)) return "bot-ua";
  return null;
}

/**
 * 统一判定一个 UA 的身份，返回三类结果：
 *   search  : 确认为搜索引擎（白名单 UA + 来源 ASN 对得上）
 *   spoof   : UA 自称搜索引擎，但来源网络完全不是 —— 典型的采集者伪装
 *   reason  : 非空表示「按普通爬虫规则应当拦截」的原因
 * 拿不到 request.cf 时（本地 wrangler pages dev）对搜索引擎**放行**，
 * 避免把「环境缺数据」误判成「伪造」而伤到真实收录。
 */
function classifyUa(ua, cf) {
  const claimsSearch = SEARCH_BOTS.test(ua);
  const reason = isCrawlerBlocked(ua);

  if (!claimsSearch) return { search: false, spoof: false, reason: reason };

  const org = cf && cf.asOrganization ? String(cf.asOrganization) : "";
  const asn = cf ? cf.asn : undefined;
  if (!org && (asn === undefined || asn === null)) {
    return { search: true, spoof: false, reason: null };
  }
  if (SEARCH_ORG_RE.test(org)) return { search: true, spoof: false, reason: null };
  return { search: false, spoof: true, reason: "spoofed-search-bot-ua" };
}

function jsonDeny(reason, path) {
  return new Response(
    JSON.stringify({ error: "forbidden", reason: reason, path: path }),
    {
      status: 403,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow"
      }
    }
  );
}

const HTML_DENY =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">' +
  '<meta name="robots" content="noindex, nofollow"><title>403 · 禁止采集</title></head>' +
  '<body style="font-family:-apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#334155;' +
  'text-align:center;padding:72px 20px;line-height:1.8">' +
  '<div style="font-size:15px;letter-spacing:.08em;color:#94a3b8">403</div>' +
  '<h1 style="font-size:19px;font-weight:500;margin:14px 0 10px">本站不向自动化采集开放</h1>' +
  '<p style="color:#64748b;margin:0">题库内容仅供个人学习使用，禁止批量抓取与再分发。<br>' +
  '如果你是人类访客，请使用浏览器正常访问。</p></body></html>';

const HTML_404 =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">' +
  '<meta name="robots" content="noindex"><title>404 · 页面不存在</title></head>' +
  '<body style="font-family:-apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#334155;' +
  'text-align:center;padding:72px 20px;line-height:1.8">' +
  '<div style="font-size:15px;letter-spacing:.08em;color:#94a3b8">404</div>' +
  '<h1 style="font-size:19px;font-weight:500;margin:14px 0 10px">页面不存在</h1>' +
  '<p style="margin:0"><a href="/" style="color:#2563EB;text-decoration:none">返回题库首页</a></p>' +
  '</body></html>';

function denyHtml(reason) {
  return new Response(HTML_DENY, {
    status: 403,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
      "x-deny-reason": reason
    }
  });
}

function notFound() {
  return new Response(HTML_404, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex"
    }
  });
}

// ── 第四道闸门：安全响应头 ──────────────────────────────────────────
// zone 面板只给了 HSTS 一个开关，其余几个头根本没有入口，只能在应用层补。
// 全部「只加不改」：已存在的同名头一律不动，避免覆盖 Pages / CF 自己的取值。
//
// ⚠️ 2026-12-06 CSP 加固说明（先读这段，改 CSP 前务必核对下面这份清单）
// 原先只有 `frame-ancestors 'self'` —— 这**不是** CSP，只管「谁能 iframe 我」，
// 对脚本/样式/图片/网络请求**没有任何约束**，等于形同虚设。
// 现补齐为完整策略，但**刻意保留 'unsafe-inline'**，原因如下（都是实测盘点结果）：
//
//   ① script-src 必须带 'unsafe-inline'：站点有 5 处内联 onclick ——
//      index.html 的 skip-link（1 处）+ js/app.js 用 innerHTML 注入的 4 处
//      （题库卡片 / 技能卡 / 岗位标签的点击跳转，全部依赖 onclick="App.go(...)"）。
//      去掉 'unsafe-inline' 这些点击会**全部失效**，且是静默失效（不报错、只是点了没反应）。
//      要根治需先把这 5 处改成 addEventListener 事件委托，本次不做。
//   ② style-src 必须带 'unsafe-inline'：js/app.js 里有 413 处内联 style 属性
//      （卡片布局、进度条宽度等动态样式），去掉会导致大面积样式丢失。
//   ③ 无 eval / new Function，故不需要 'unsafe-eval'。
//
// 真正被这条 CSP 挡住的攻击面（这才是本次加固的收益）：
//   · 注入的**外部**脚本（default-src 'self' 兜底，script-src 白名单）
//   · 注入的 iframe（frame-src 只放行 Turnstile 必需的 challenges.cloudflare.com）
//   · <object>/<embed> 插件（object-src 'none'）
//   · <base> 劫持（base-uri 'self'，防「相对路径被改指向攻击者域名」）
//   · 表单外发（form-action 'self'）
//   · 任意域的图片/字体/连接（img-src / font-src / connect-src 全部白名单）
//
// 外部域白名单依据（均为代码里实测存在的加载行为，非凭猜测）：
//   · challenges.cloudflare.com —— js/turnstile.js 动态插入人机验证 api.js（script + iframe）
//   · cdn.jsdelivr.net          —— js/utils.js 的 xlsx/echarts CDN 兜底（script）
//   · it-interview-stats.iti-interview.workers.dev / iti-api.netlify.app
//                               —— 云端同步 / 统计 API（connect-src，见 js/cloud.js）
//   · api.github.com / api.qrserver.com / api.deepseek.com
//                               —— 发布端与工具类请求（connect-src）
//   · v1.hitokoto.cn            —— 每日一句（connect-src）
//   · loremflickr.com           —— 兜底占位图（img-src）
//   · data: / blob:             —— 本地生成的二维码、Excel 导出、Canvas 分享卡
//
// ── 为什么 connect-src 要分两套（2026-12-07 决策，重要）──────────────────
// 盘点发现 4 个「用户可自定义」的网络目标，全部**浏览器直连、无服务端代理**：
//   ① 统计/账号 API —— localStorage.stats_api 手填 + api-endpoints.json 远程可覆盖
//   ② AI 端点       —— localStorage.it_hub_ai_base（默认 api.deepseek.com）
//   ③ GitHub 发布   —— 仓库名可改，但域名固定 api.github.com（安全）
//   ④ 每日一句/二维码/占位图 —— 硬编码域名（安全）
// ①② 是真问题：管理员在设置里填自建 Worker / 自定义模型服务后，严格白名单会让
// 云同步、登录、AI 出题改卷**静默失效**（控制台只报 CSP 错误，功能看起来像坏了）。
// 更棘手的是 ① 的 api-endpoints.json 注释明确写了「改这里即可全量切换后端地址，
// 无需重新发版」—— 白名单会在**不改任何代码**的情况下过期失效。
//
// 三种解法里选了「分页面类型差异化」，理由：
//   · /q/* /c/* /p/* 这 2272+ 个分享页是**纯静态 SEO 页**，不含任何业务 JS，
//     不发任何 API 请求，也拿不到用户 localStorage —— 它们**完全不需要**宽松
//     connect-src。而它们恰好占 sitemap 全部条目，是搜索引擎与社交分享抓取的主体。
//     给它们严格策略 = 零功能风险地拿到完整保护。
//   · 只有 SPA 壳（/）需要自定义 API 能力，且它是「用户自己填地址」的场景，
//     攻击面本就受限于用户自身输入。
//   · 相比「整体放宽到 https:」，这套方案把 2272 个页面的外发通道彻底关死；
//     相比「同源代理」，它不需要新增 SSRF 风险面，也不用动现有 Netlify 桥。
//
// ⚠️ 后续若要把 SPA 壳也收紧，正确做法是「同源代理 + 严格 connect-src」，
//   不要直接加白名单 —— 每加一个域名就是一处会过期的隐式依赖。
const CSP_STATIC = [
  "default-src 'self'",
  // 保留 'unsafe-inline'：5 处内联 onclick + 413 处内联 style，见上方说明
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://loremflickr.com",
  "font-src 'self' data:",
  // Local file preview / export only; no external media origin allowed.
  "media-src 'self' blob:",
  // 静态页不需要任何外发 API：只留同源 + 统计/账号官方入口（分享页的浏览量上报）
  "connect-src 'self' https://it-interview-stats.iti-interview.workers.dev https://iti-api.netlify.app",
  "frame-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join("; ");

// SPA 壳（/ 与 SPA 路由）专用：connect-src 放宽到 https:，
// 让管理员自建的统计 Worker / 自定义 AI 端点 / 远程配置新增的入口都能用。
// 其余指令（script-src / frame-src / object-src / base-uri / form-action）保持严格。
const CSP_APP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://loremflickr.com",
  "font-src 'self' data:",
  // Local file preview / export only; no external media origin allowed.
  "media-src 'self' blob:",
  // ⚠️ 放宽原因见上方「为什么 connect-src 要分两套」—— 自定义 API 地址必须能连
  "connect-src 'self' https:",
  "frame-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join("; ");

/**
 * 按页面类型选 CSP。
 * SPA 壳及其哈希路由（/#/question/1 等在服务端表现为 /）用宽松版；
 * 其余（/q/* /c/* /p/* 分享页、/privacy、/terms、/offline、404 等）用严格版。
 */
// Only the explicitly scoped local AI worker entrypoints need WebAssembly compilation.
const CSP_VIDEO_AI_WORKER = [
  "default-src 'none'", "script-src 'self' 'wasm-unsafe-eval'",
  "connect-src 'self'", "worker-src 'self'", "img-src 'self' data: blob:",
  "object-src 'none'", "base-uri 'none'"
].join("; ");
// The isolated recording document has no API, third-party script, iframe or network
// connection. Only that page needs the browser's display/microphone permissions.
const CSP_RECORDER = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src blob: 'self'; connect-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
function cspFor(path) {
  if (RECORDER_RE.test(path)) return CSP_RECORDER;
  // Vision worker decompresses only verified binary Wasm into its own local Blob URL. No blob scripts or external connections.
  if (path === "/vendor/video-ai/vision-worker.js") return CSP_VIDEO_AI_WORKER.replace("connect-src 'self'", "connect-src 'self' blob:");
  if (path === "/vendor/video-ai/tesseract/worker.min.js" || path === "/vendor/video-ai/tesseract/worker-local.min.js") return CSP_VIDEO_AI_WORKER;
  return path === "/" || path === "/index.html" ? CSP_APP : CSP_STATIC;
}

// Permissions-Policy：显式关掉本站完全不用的浏览器能力。
// 这些 API 一旦被注入的脚本或第三方内容调用，可用于指纹识别、定位追踪或静默录音。
// 用 `=()`（空列表）表示「对所有来源禁用」，比省略更明确 —— 省略时浏览器用默认值，
// 而多数能力的默认值是允许的。
const PERMISSIONS_POLICY = [
  "accelerometer=()",
  "autoplay=()",
  "browsing-topics=()",
  "camera=()",
  "display-capture=()",
  "encrypted-media=()",
  "fullscreen=(self)",
  "geolocation=()",
  "gyroscope=()",
  "hid=()",
  "idle-detection=()",
  "local-fonts=()",
  "magnetometer=()",
  "microphone=()",
  "midi=()",
  "payment=()",
  "picture-in-picture=()",
  "publickey-credentials-get=()",
  "screen-wake-lock=()",
  "serial=()",
  "usb=()",
  "web-share=(self)",
  "xr-spatial-tracking=()"
].join(", ");

// 固定值的安全头（与页面类型无关）。
// CSP 不放这里 —— 它要按路径二选一，见 cspFor()。
const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=15552000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "SAMEORIGIN",
  "permissions-policy": PERMISSIONS_POLICY
};

// 这些状态码按规范不能带 body；构造新 Response 时若传了 body 会抛 TypeError
const NULL_BODY_STATUS = new Set([101, 204, 205, 304]);

/**
 * 复制一份响应并补齐安全头。
 * 必须「新建 Response」而不能直接改原响应：env.ASSETS.fetch() 与
 * Response.redirect() 返回对象的 headers guard 是 immutable，直接 set 会失败。
 * 顺带修掉一个既有隐患：304 命中协商缓存时 ASSETS 的 body 为 null，
 * 原先 `new Response(res.body, res)` 会抛 TypeError。
 *
 * @param {Response} res
 * @param {string} [path] 请求路径，用于选 CSP（缺省按严格版，静态页语义）。
 *   ⚠️ 缺省给严格版是有意的：万一某个调用点忘了传 path，宁可保守也不要
 *   把宽松策略漏给不该有的页面。所有真实调用点都在有 path 的作用域内。
 */
// Old clients have short fixed timeouts. Only compress the two public,
// immutable-in-content update payloads, after all existing checks. The browser
// decodes the representation before the existing length and SHA checks.
async function updateResponse(request,res){
  const accepted=request.cf?.clientAcceptEncoding ?? request.headers.get("accept-encoding") ?? "";
  res.headers.append("Vary","Accept-Encoding");
  if(request.method!=="GET"||!res.body||res.headers.has("content-encoding")||
     typeof CompressionStream!=="function"||!accepted.split(",").some(x=>/^\s*gzip\s*(?:;\s*q\s*=\s*1(?:\.0{0,3})?)?\s*$/i.test(x)))return res;
  // Both payloads are small and contain public release data only.
  const raw=await res.arrayBuffer();
  try{
    const zipped=await new Response(new Response(raw).body.pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    if(zipped.byteLength<raw.byteLength){
      const headers=new Headers(res.headers);
      for(const name of ["content-length","etag","content-md5","accept-ranges"])headers.delete(name);
      headers.set("content-encoding","gzip");
      return new Response(zipped,{headers,encodeBody:"manual"});
    }
  }catch(_){/* If this runtime cannot encode gzip, serve the verified original. */}
  return new Response(raw,{headers:res.headers});
}

function harden(res, path) {
  const out = new Response(NULL_BODY_STATUS.has(res.status) ? null : res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
  for (const name in SECURITY_HEADERS) {
    if (!out.headers.has(name)) out.headers.set(name, SECURITY_HEADERS[name]);
  }
  // CSP 单独处理：按路径二选一（静态页严格 / SPA 壳宽松），见 cspFor() 与上方决策说明。
  // 同样「只加不改」—— 若上游已带 CSP 则不覆盖。
  if (!out.headers.has("content-security-policy")) {
    out.headers.set("content-security-policy", cspFor(path));
  }
  if (RECORDER_RE.test(path) && (res.status === 304 || (res.status === 200 &&
      /^text\/html\b/i.test(out.headers.get("content-type") || "")))) {
    out.headers.set("permissions-policy", PERMISSIONS_POLICY
      .replace("display-capture=()", "display-capture=(self)").replace("microphone=()", "microphone=(self)"));
    out.headers.set("content-security-policy", CSP_RECORDER);
    out.headers.set("x-frame-options", "DENY");
  }
  return out;
}

// ⓪.8 数据文件缓存策略（2026-10-06，三轮实测迭代）
//   ⚠️ 先读这段，能省下重复试错——**这个方向最终没走通，别再在这里耗时间**。
//
//   背景：/data/published.json 的 cf-cache-status 恒为 DYNAMIC。
//   第 1 版 `public, max-age=300, s-maxage=3600` → 仍 DYNAMIC（Pages 不认 s-maxage）
//   第 2 版 `public, max-age=3600, must-revalidate` → 头正确但仍 DYNAMIC ×5
//   第 3 版（当前）去掉 must-revalidate 只留 max-age=3600 → 仍 DYNAMIC ×6
//   三版的响应头都正确下发到线上了，cf-cache-status 却始终没变。
//
//   对照组给出的真原因：
//     · css/style.css（**未经本Worker 改写**）→ MISS → REVALIDATED，**能进边缘**
//     · /data/*.json（**经本 Worker 处理**）→ 恒 DYNAMIC
//   即：**Cloudflare Pages「高级模式」下，Worker 处理过的响应不落 Cloudflare 边缘缓存。**
//   这是产品层面的行为，不是 Cache-Control 写法问题。
//
//   那为什么还留着这段？因为 `sw.js` 那半边是真修复（见下），且这段让缓存意图显式化，
//   将来若把数据请求改走 Cloudflare Worker，这里就能直接生效。
//
//   ✅ 真正有效的修复在 sw.js：`cache: "reload"` → `cache: "no-cache"`。
//      reload = 绕过一切缓存、一定回源（连Cloudflare 边缘缓存一起击穿）；
//      no-cache = 必须校验但允许用缓存响应（走 304 快返），发版仍立刻生效。
//
//   语义（与 sw.js 的 network-first、cloud.js 的 version.json 指纹配套）：
//   · 带 ?v= 的资源→ no-cache。版本号变了就是新文件，旧 URL 不该被缓存，这是发版生效的前提。
//   · 不带 ?v= 的 /data/*.json → max-age=3600。若将来边缘缓存能生效，
//     内容变更频率是「一天几次」，1 小时 TTL 的陈旧代价可接受。
//   · 不设 stale-while-revalidate：避免「刚发版的老访客拿到旧题库」这种比慢更糟的体验。
//
//   ⚠️ 真正让首屏变快的是分片（首屏 780KB → 123KB br，-84%），
//      不是这个缓存头。见 docs/性能诊断-20261006.md。
function applyDataCache(res, path, url) {
  const hasVersion = url.searchParams.has("v");
  const versioned = hasVersion || path === "/data/seed.js";
  if (versioned) {
    res.headers.set("cache-control", "no-cache");
    return res;
  }
  // 不带 ?v= 的 /data/*.json（含 data/shards/*.json）→
//   对齐 Pages 自己的 max-age 写法，让它真正进边缘缓存
  res.headers.set("cache-control", "public, max-age=3600");
  return res;
}

function applyStaticCache(res, path, url) {
  if (res.status !== 200) return res;
  // ASSETS 返回的 headers guard 是 immutable，必须复制后再改。
  const out = new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: new Headers(res.headers)
  });
  if (path === "/release-manifest.json") { out.headers.set("cache-control","no-store, no-transform"); return out; }
  if (path === "/sw.js") {
    out.headers.set("cache-control","no-store, no-cache, must-revalidate, no-transform");
    out.headers.set("cdn-cache-control","no-store");
    out.headers.set("service-worker-allowed","/");
    return out;
  }
  if ((path === "/" || path === "/index.html" || HUB_RE.test(path) || SPA_ROUTE_RE.test(path)) && /^text\/html\b/i.test(out.headers.get("content-type")||"")) {
    // Public document addresses intentionally remain stable; never cache a stale
    // index/SPA shell as if it were an immutable versioned script.
    out.headers.set("cache-control","no-store, no-cache, must-revalidate, no-transform");
    out.headers.set("cdn-cache-control","no-store");
    return out;
  }
  if (RECORDER_RE.test(path)) {
    // Without an installed SW the intent fetch and navigation still share the
    // browser HTTP cache. Never give arbitrary or old version keys freshness.
    const exact = /^\d{8}[a-z]$/.test(RECORDER_BUILD_VERSION) &&
      url.search === "?v=" + RECORDER_BUILD_VERSION &&
      /^text\/html\b/i.test(out.headers.get("content-type") || "");
    out.headers.set("cache-control", exact ? "private, max-age=300, must-revalidate, no-transform" : "no-cache, no-transform");
    return out;
  }
  if (url.searchParams.has("v") && path.startsWith("/vendor/video-ai/")) {
    out.headers.set("cache-control", "public, max-age=31536000, immutable");
    return out;
  }
  if (path.startsWith("/vendor/video-ai/tesseract/core/") || path.startsWith("/vendor/video-ai/tesseract/lang/") || path === "/vendor/video-ai/tesseract/worker.min.js" || path === "/vendor/video-ai/tesseract/worker-local.min.js") {
    out.headers.set("cache-control", "public, max-age=604800");
  }
  if (/^\/(q|c|p)\//.test(path)) {
    out.headers.set("cache-control", "public, max-age=3600");
  }
  return out;
}

// 在站点入口取地区，避免统计 API 的中转机房被计作访客所在地。
const REGION_PREFIX = "site-region:v1:";
const REGION_ROLLUP = "site-region:rollup:v1";
const REGION_SINCE = "2026-12-19";
const DAY = 86400000;
const UTC8 = 8 * 3600000;
const visitDay = now => Math.floor((now + UTC8) / DAY);
const firstVisitDay = visitDay(Date.parse(REGION_SINCE + "T00:00:00+08:00"));

function visitRegion(cf) {
  const country = String(cf?.country || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) return "XX";
  if (country !== "CN") return country;
  const code = String(cf.regionCode || "").toUpperCase().replace(/^CN-/, "");
  return /^[A-Z0-9]{2}$/.test(code) ? "CN-" + code : "CN";
}

async function countRegion(kv, cf) {
  const now = Date.now(), day = visitDay(now);
  // 独立的计数单位避免并发读改写丢失访问。随机后缀不复用，同一天统一过期。
  const key = `${REGION_PREFIX}${day}:${visitRegion(cf)}:${crypto.randomUUID()}`;
  await kv.put(key, "1", { expiration: ((day + 7) * DAY - UTC8) / 1000 });
  // 即使访客只看分享页，也触发归档，不依赖首页地图是否打开。
  await regionRollup(kv, now, false);
}

function addRegions(target, counts) {
  for (const [region, n] of Object.entries(counts)) {
    target[region] = (target[region] || 0) + n;
  }
}

async function readVisitDay(kv, day) {
  const prefix = `${REGION_PREFIX}${day}:`, counts = {};
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor });
    for (const { name } of page.keys) {
      const region = name.slice(prefix.length).split(":")[0];
      if (/^[A-Z]{2}(-[A-Z0-9]{2})?$/.test(region)) counts[region] = (counts[region] || 0) + 1;
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return counts;
}

// 只持久化 30 个自然日的地区合计和更早的累计值。整日重算而非累加增量，
// 避免多个边缘节点并发归档时重复计数；零点后留出 5 分钟等迟到的写入。
async function regionRollup(kv, now, live) {
  const snapshot = await kv.get(REGION_ROLLUP, "json") || { savedAt: 0, days: {}, prior: {} };
  const day = visitDay(now), openDay = t => visitDay(t - 5 * 60000);
  const firstOpen = openDay(snapshot.savedAt);
  const due = firstOpen < openDay(now) || now - snapshot.savedAt >= 3600000;
  if (!live && !due) return;

  const { days, prior } = snapshot;
  for (const stamp of Object.keys(days)) {
    if (Number(stamp) <= day - 30) {
      addRegions(prior, days[stamp]);
      delete days[stamp];
    }
  }
  for (let stamp = Math.max(firstOpen, firstVisitDay, day - 6); stamp <= day; stamp++) {
    const counts = await readVisitDay(kv, stamp);
    // 同一日的原始计数只增不减，跨节点读到旧副本时保留已确认的较大值。
    for (const [region, n] of Object.entries(days[stamp] || {})) {
      counts[region] = Math.max(n, counts[region] || 0);
    }
    days[stamp] = counts;
  }
  if (due) {
    // 归档失败仍可返回本次读取结果；下次页面访问或统计查询会重试。
    await kv.put(REGION_ROLLUP, JSON.stringify({ savedAt: now, days, prior })).catch(() => {});
  }
  return { days, prior };
}

async function regionSummary(request, kv, ctx) {
  const unavailable = () => Response.json({ error: "unavailable" }, {
    status: 503, headers: { "Cache-Control": "no-store" }
  });
  if (!kv) return unavailable();
  const now = Date.now(), day = visitDay(now);
  const cache = globalThis.caches?.default;
  const key = new URL("/api/visit-regions?v=2&day=" + day, request.url).href;
  try {
    const hit = await cache?.match(key);
    if (hit) return hit;
  } catch (_) {}
  const week = {}, month = {}, all = {};
  let today;
  try {
    const { days, prior } = await regionRollup(kv, now, true);
    today = days[day] || {};
    addRegions(all, prior);
    for (const [stamp, counts] of Object.entries(days)) {
      const age = day - Number(stamp);
      if (age < 0) continue;
      if (age < 7) addRegions(week, counts);
      if (age < 30) addRegions(month, counts);
      addRegions(all, counts);
    }
  } catch (_) { return unavailable(); }
  const ttl = Math.min(120, Math.floor(((day + 1) * DAY - UTC8 - now) / 1000));
  const response = Response.json({ today, week, month, all, since: REGION_SINCE, updatedAt: now }, {
    headers: { "Cache-Control": "public, max-age=" + ttl, "X-Robots-Tag": "noindex" }
  });
  if (cache && ttl && Object.keys(week).length) ctx.waitUntil(cache.put(key, response.clone()).catch(() => {}));
  return response;
}

// Serve only prevalidated numeric counts. No browser headers, cookies or query are forwarded.
const MARKET_SEED = {"asOf":1798516261,"cities":[4217,2777,1423,366,1361,292,225,215,147,182,120,316,109,84,61,51,34,28,17,11,48,21,25,60,10,8,4,8,7,3,43,1,0,7,3,8,6,37,4],"count":9126,"day":20816,"roles":[409,1263,659,239,13,49,331,250,780,53,323,52,2266,705],"schema":1,"series":[50,30,3,83,35,0,0,36,36,35,25,53,1,2],"tags":[1966,1263,537,112,80,66,171,36,77,133,7,275],"types":[3485,2969,2672]};
function validatedMarket(data) {
    const raw=JSON.stringify(data);
    if(raw.length>8192)throw Error('length');
    const {schema,asOf,day,count,roles,cities,tags,series,types}=JSON.parse(raw);
    const valid=(a,n,max=count)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=max);
    if(schema!==1||!Number.isSafeInteger(asOf)||asOf<1700000000||asOf>4102444800||
      !Number.isSafeInteger(day)||!Number.isSafeInteger(count)||count<1||count>2000000||
      !valid(roles,14)||!valid(cities,39)||!valid(tags,12)||!valid(series,14,2000000)||
      !valid(types,3)||types.reduce((a,b)=>a+b,0)!==count)throw Error('schema');

    return {schema,asOf,day,count,roles,cities,tags,series,types};
}
async function readMarket(url,api){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),3000);
  try{
    const r=await fetch(url,{signal:controller.signal,headers:{
       Accept:api?'application/vnd.github.raw+json':'*/*','User-Agent':'ITI-Public-Market/1.0'
    }});
    if(!r.ok||Number(r.headers.get('content-length'))>20000)throw Error('HTTP '+r.status);
    const body=await r.text();
    if(body.length>20000)throw Error('length');
    const data=JSON.parse(body);
    const result=validatedMarket(api&&data.encoding==='base64'?JSON.parse(atob(data.content)):data);
    if(result.asOf<MARKET_SEED.asOf||Math.abs(Math.floor((result.asOf+28800)/86400)-result.day)>8)throw Error('bad timestamp');
    return result;
  }finally{clearTimeout(timer);}
}
async function marketSummary(request,ctx){
  const cache=globalThis.caches?.default;
  const key=new URL('/api/ai-market?v=2',request.url).href;
  const last=key+'&last=1';
  try{const hit=await cache?.match(key);if(hit)return hit;}catch(_){}
  const urls=['https://raw.githubusercontent.com/succedd/workbuddy_it-interview/refs/heads/ai-market-data/market.json',
    'https://api.github.com/repos/succedd/workbuddy_it-interview/contents/market.json?ref=ai-market-data'];
  let fresh,prior;
  try{const prev=await cache?.match(last);if(prev)prior=validatedMarket(await prev.json());}catch(_){}
  for(let i=0;i<urls.length;i++){
    try{
      const d=await readMarket(urls[i],i===1);
      if(prior&&d.asOf<prior.asOf)continue;
      fresh=d;break;
    }catch(_){}
  }
  const data=fresh||prior||MARKET_SEED;
  const response=Response.json({...data,snapshot:!fresh},{headers:{
    'Cache-Control':fresh?'public, max-age=180, s-maxage=600':'public, max-age=30, s-maxage=60',
    'X-Robots-Tag':'noindex'
  }});
  if(cache&&ctx){
    ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
    if(fresh)ctx.waitUntil(cache.put(last,Response.json(fresh,{headers:{'Cache-Control':'public, max-age=604800'}})).catch(()=>{}));
  }
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const ua = request.headers.get("user-agent") || "";

    // ⓪ 协议兜底：主域已由 zone 的 Always Use HTTPS 覆盖，这一层照顾
    //    pages.dev 备用域与将来新增的域。本地 dev 必须排除，否则重定向死循环。
    const host = url.hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";

    // ⓪.5 端口闸门（第五道闸门）：只放行 80 / 443。
    //    端口以 Host 头为准（客户端实际发来的），url.port 作兜底 —— URL 规范会把
    //    443/80 这类默认端口规范化掉（https 下 url.port === ""），只看后者会漏判。
    //    返回 404 而非 403：沿用 ①「仓库内部文件不出面」的思路，对扫描器表现为
    //    「这个端口上没有网站」，不确认服务存在，比 403 少招致后续探测。
    const hostHeader = request.headers.get("host") || "";
    const hostPort = (hostHeader.match(/:(\d+)$/) || [])[1] || "";
    const port = hostPort || url.port || (url.protocol === "https:" ? "443" : "80");
    if (!isLocal && port !== "443" && port !== "80") {
      const resPort = harden(notFound(), path);
      resPort.headers.set("x-deny-reason", "nonstandard-port");
      return resPort;
    }

    if (url.protocol === "http:" && !isLocal) {
      url.protocol = "https:";
      return harden(
        new Response(null, { status: 301, headers: { location: url.toString() } }),
        path
      );
    }

    // ① 仓库内部文件一律不出面
    const hub = HUB_RE.test(path), recorder = RECORDER_RE.test(path);
    if (path.startsWith("/__iti_release/") || (!hub && !recorder && INTERNAL_RE.test(path))) return harden(notFound(), path);

    // Exact public AI verification metadata only. This is an intentional
    // server-to-server public digest endpoint, not a bypass of the /data gate.
    // No authored question/answer, private records, secret, or caller URL is accepted.
    let aiMeta=null;
    if(path==="/ai-revision/publication")aiMeta="/data/ai-revision-publication.json";
    else if(path==="/ai-revision/version")aiMeta="/data/version.json";
    else {
      const m=/^\/ai-revision\/index\/([1-9][0-9]{2,8})-([1-9][0-9]{12})\/([0-8])$/.exec(path);
      if(m)aiMeta="/data/ai-revision-index/"+m[1]+"-"+m[2]+"/"+m[3]+".json";
    }
    if(aiMeta||path==="/release-info.json"||path==="/release-manifest.json"){
      if(url.search||!["GET","HEAD"].includes(request.method))return harden(notFound(),path);
      const target=new URL(aiMeta||path,url.origin);
      const r=await env.ASSETS.fetch(new Request(target,{method:request.method,headers:{"accept":"application/json"}}));
      if(r.status!==200||!/^application\/json\b/i.test(r.headers.get("content-type")||""))return harden(notFound(),path);
      const h=new Headers(r.headers);
      h.set("cache-control","no-store, no-transform");h.set("cdn-cache-control","no-store");
      h.set("x-robots-tag","noindex, nofollow");h.set("x-content-type-options","nosniff");
      const response=harden(new Response(r.body,{status:200,headers:h}),path);
      return path==="/release-manifest.json"?updateResponse(request,response):response;
    }

    const isData = path === "/data" || path.indexOf("/data/") === 0;
    /* 静态图片（含逐题 OG 封面）不参与 UA 过滤：微信/QQ 的图片抓取代理
       有时不带 UA 或带自定义 UA，此前会被 "empty-ua" 403 掉，表现为
       "链接有标题但分享卡片没有预览图"。图片本身就是公开资源，允许直取。 */
    const isAsset = path.indexOf("/assets/") === 0;

    // ② 先认人：脚本 / 爬虫 / 无头浏览器、SEO 采集工具，以及
    //    「UA 自称搜索引擎但来源网络完全对不上」的伪装者 —— 全站一律拒绝。
    //    这里放行的是：真实搜索引擎（白名单 UA + 来源 ASN 对得上）与普通浏览器。
    //    注意微信 / 微博 / QQ 的链接预览抓取器都不在 BOT_RE 里，所以分享卡片不受影响。
    const cls = classifyUa(ua, request.cf);
    if (cls.reason && !isAsset) {
      return harden(isData ? jsonDeny(cls.reason, path) : denyHtml(cls.reason), path);
    }
    if (path === "/api/ai-market") {
      if (request.method !== "GET") return harden(new Response(null, { status:405, headers:{Allow:"GET"} }),path);
      return harden(await marketSummary(request,ctx),path);
    }
    if (path === "/api/visit-regions") {
      if (request.method !== "GET") return harden(new Response(null, { status: 405, headers: { Allow: "GET" } }), path);
      return harden(await regionSummary(request, env.REGION_STATS, ctx), path);
    }

    // ③ 题库数据：UA 过关还不算完，必须再带「浏览器信号」
    //    （App 自身的 fetch 会带 Sec-Fetch-Site: same-origin；老浏览器退化为同源 Referer）
    if (isData) {
      // 搜索引擎白名单在这里**不生效**：这份 JSON 只有本站 App 自己会取，
      // 搜索引擎没有任何理由读原始数据集（robots.txt 同样写着 Disallow: /data/）。
      // 不加这一条，「伪造/借用搜索引擎 UA」就等于绕过了整层 UA 过滤。
      if (cls.search) return harden(jsonDeny("search-bot-on-data", path), path);

      const secFetchSite = request.headers.get("sec-fetch-site") || "";
      const referer = request.headers.get("referer") || "";
      const sameOriginReferer =
        referer === url.origin || referer.indexOf(url.origin + "/") === 0;
      const browserSignal =
        secFetchSite === "same-origin" ||
        secFetchSite === "same-site" ||
        sameOriginReferer;

      if (!browserSignal) return harden(jsonDeny("missing-browser-signal", path), path);
    }

    // ④ /q/* 分享页不需要单独判断：搜索引擎已在 ② 放行（SEO 不受影响），
    //    其余爬虫已在 ② 拦掉，人类访客用的普通浏览器 UA 本来就不在 BOT_RE 里。
    // Exact canonical route only; no path concatenation or wildcard access to /tools/.
    if (path === "/screen-recorder.html" || path === "/screen-recorder") {
      return harden(new Response(null, {status: 308, headers: {Location: new URL("/tools/screen-recorder", url).toString()}}), path);
    }
    // A fixed, public recovery document endpoint. Never accept a caller's
    // arbitrary archive path or raw hash without the current/previous manifest.
    async function exactDocument(candidate,entry,version){
      try{
        if(!entry||candidate.status!==200||!/^text\/html\b/i.test(candidate.headers.get("content-type")||""))return false;
        const bytes=await candidate.clone().arrayBuffer();
        if(bytes.byteLength!==entry.bytes)return false;
        const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
        return h===entry.sha256&&(!version||new TextDecoder().decode(bytes).includes('window.PAGE_VER = "'+version+'"'));
      }catch(_){return false;}
    }
    async function archivedDocument(version,entry){
      if(!entry||!/^\d{8}[a-z]$/.test(version)||version<"20261226c"||!/^[a-f0-9]{64}$/.test(entry.sha256))return null;
      const headers=new Headers(request.headers);headers.delete("if-none-match");headers.delete("if-modified-since");
      try{
        const target=new URL("/__iti_release/"+entry.sha256+"/",url);
        const candidate=await env.ASSETS.fetch(new Request(new Request(target,request),{headers}));
        return await exactDocument(candidate,entry,version)?candidate:null;
      }catch(_){return null;}
    }
    if(url.searchParams.has("iti_doc")||url.searchParams.has("iti_format")){
      const v=url.searchParams.get("iti_prepare"),h=url.searchParams.get("iti_doc"),format=url.searchParams.get("iti_format"),binary=format==="bytes";
      if(!RELEASE_ASSETS||request.method!=="GET"||!["/","/index.html"].includes(path)||
        (format!==null&&!binary)||[...url.searchParams.keys()].length!==(binary?3:2)||url.searchParams.getAll("iti_doc").length!==1||
        url.searchParams.getAll("iti_prepare").length!==1||binary&&url.searchParams.getAll("iti_format").length!==1||
        !/^\d{8}[a-z]$/.test(v||"")||v<"20261226c"||!/^([a-f0-9]{64})$/.test(h||""))return harden(notFound(),path);
      const release=[RELEASE_ASSETS.current,RELEASE_ASSETS.previous].filter(Boolean).find(x=>x.version===v&&x.documents?.["/index.html"]?.sha256===h);
      if(!release)return harden(notFound(),path);
      const doc=await archivedDocument(v,release.documents["/index.html"]);
      if(!doc)return harden(new Response("Verified release temporarily unavailable",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store, no-transform"}}),path);
      const out=harden(doc,path);
      out.headers.set("cache-control","no-store, no-transform");
      if(!binary)return out;
      // The edge injects its analytics SCRIPT into text/html AFTER our source
      // document digest check. A non-executable raw representation keeps
      // transport bytes exact even if some edge ignores HTML no-transform.
      // Construct a new body and permit ONLY meaningful security headers; no
      // original Content-Encoding/Length, ETag, redirects, cookies or framing.
      const raw=await out.arrayBuffer(),headers=new Headers({
        "content-type":"application/octet-stream","cache-control":"no-store, no-transform",
        "content-disposition":'attachment; filename="iti-release-'+v+'.bin"',
        "x-robots-tag":"noindex, nofollow"
      });
      for(const key of ["content-security-policy","permissions-policy","x-content-type-options","x-frame-options","referrer-policy","strict-transport-security"]){
        const value=out.headers.get(key);if(value)headers.set(key,value);
      }
      return updateResponse(request,new Response(raw,{status:200,headers}));
    }
    let selected = null;
    if (RELEASE_ASSETS && (url.searchParams.has("h") || url.searchParams.has("v"))) {
      const h=url.searchParams.get("h"),v=url.searchParams.get("v");
      // A withdrawn legacy contact resource must never be delivered or aliased
      // to newer bytes. Existing in-memory/cached tabs are not forcibly reloaded.
      const retired=RELEASE_ASSETS.retired||{};
      const withdrawn=Object.entries(retired).some(([rv,files])=>files[path]&&
        ((h&&h===files[path].sha256)||(!h&&v===rv)));
      if(withdrawn)return harden(new Response("Legacy public resource retired. Update when safe.",{
        status:410,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}
      }),path);

      const sets=[RELEASE_ASSETS.current,RELEASE_ASSETS.previous].filter(Boolean);
      if(url.searchParams.has("h")){
        if(!/^[a-f0-9]{64}$/.test(h||"") || url.searchParams.getAll("h").length!==1)return harden(notFound(),path);
        const found=sets.find(x=>x.assets[path]?.sha256===h);
        if(!found)return harden(notFound(),path);
        selected={path,sha:h};
      } else if(recorder && sets.find(x=>x.version===v)){
        const x=sets.find(x=>x.version===v);selected={path:"/screen-recorder.html",sha:x.documents["/screen-recorder.html"].sha256};
      } else if(sets.some(x=>x.assets[path]) && sets.find(x=>x.version===v)){
        const x=sets.find(x=>x.version===v);
        if(x.assets[path])selected={path,sha:x.assets[path].sha256};
        else return harden(notFound(),path);
      } else if(sets.some(x=>x.assets[path]) && /^\d{8}[a-z]$/.test(v||"")){
        return harden(notFound(),path); // Never cache new bytes under a retired release URL.
      }
    }
    const physical=selected?new URL("/__iti_release/"+selected.sha+selected.path.replace(/\.html$/,""),url):null;
    const documentEntry=RELEASE_ASSETS?.current?.documents?.["/index.html"];
    const ordinaryMethod=request.method==="GET"||request.method==="HEAD";
    // For current HTML and worker code, strip legacy conditional headers. The
    // browser's registered /sw.js?v=20261225j receives today's actual worker;
    // old SHA-addressed immutable executable resources are not rewritten.
    function currentEntry(target){
      const headers=new Headers(request.headers);headers.delete("if-none-match");headers.delete("if-modified-since");
      return new Request(new Request(target,request),{headers});
    }
    // Pages canonicalizes index.html to its containing directory (and some
    // deployments rewrite /index differently). The ASSETS binding's standard
    // root is the normal deployed index. Accept it only by the formal digest;
    // if it is unavailable/stale, try the explicit hash directory exactly once.
    function currentIndex(){return currentEntry(new URL("/",url));}
    function alternateIndex(){return currentEntry(new URL("/__iti_release/"+documentEntry.sha256+"/",url));}
    const usesCurrentIndex=ordinaryMethod&&documentEntry&&!physical&&!recorder&&
      (hub||path==="/"||path==="/index.html"||SPA_ROUTE_RE.test(path));
    // Exact public whitelist+hash, no arbitrary internal path retrieval.
    let res = await env.ASSETS.fetch(physical ? new Request(physical,request) :
      path==="/sw.js"&&ordinaryMethod ? currentEntry(new URL("/sw.js",url)) :
      recorder ? new Request(new URL("/screen-recorder",url),request) :
      usesCurrentIndex ? currentIndex() :
      hub ? new Request(new URL("/", url), request) : request);
    if(usesCurrentIndex&&request.method==="GET"){
      let valid=await exactDocument(res,documentEntry,RELEASE_ASSETS.current.version);
      if(!valid)try{res=await env.ASSETS.fetch(alternateIndex());valid=await exactDocument(res,documentEntry,RELEASE_ASSETS.current.version);}catch(_){}
      // Only a deliberate recovery link may show a formally archived
      // predecessor after both current sources failed integrity validation.
      // It is never cached as today's response or advertised as an update.
      if(!valid&&url.searchParams.get("iti_recover")==="1"&&url.searchParams.getAll("iti_recover").length===1){
        const previous=RELEASE_ASSETS.previous;
        const safe=previous&&await archivedDocument(previous.version,previous.documents?.["/index.html"]);
        if(safe){const out=harden(safe,path);out.headers.set("cache-control","no-store, no-transform");out.headers.set("x-iti-recovery","previous");return out;}
      }
      if(!valid)return harden(new Response('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>IT智汇 · 暂时无法加载</title><h1>暂时无法加载安全版本</h1><p>请恢复网络后重试，学习记录与本机设置未被清除。</p><p><a href="/?iti_recover=1">重新连接首页（保留资料）</a></p><nav><a href="/learn?iti_recover=1">IT 学习</a> · <a href="/interview?iti_recover=1">IT 面试</a> · <a href="/tools?iti_recover=1">IT 工具</a></nav><p>联网后可重新连接上述入口，本页不清除数据。</p></html>',{status:503,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store, no-transform"}}),path);
    }
    if(selected && (res.status!==200 && res.status!==304 || (res.status===200 && /\.js$/.test(selected.path) && !/(?:javascript|ecmascript)/i.test(res.headers.get("content-type")||""))))return harden(notFound(),path);
    if(selected && !recorder){
      const out=harden(res,path);out.headers.set("cache-control","public, max-age=31536000, immutable, no-transform");if(isData)out.headers.set("x-robots-tag","noindex, nofollow");return out;
    }

    /* ⚠️ 2026-12-04 修：/q/* 下不存在的题号会被 Pages 用「目录级 404.html」兜底，
       而 q/404.html 恰好是一道**真实题目**的分享页（题号 404 = 观察者模式）。
       于是任何不存在的题号（/q/4、/q/11、/q/999999，含 42 个已删除题号）都会返回：
         · HTTP 404（状态码是对的）
         · 但 body 是「观察者模式」那题的完整内容
         · 且 canonical / og:url 全部指向 https://itinterview.com.cn/q/404
       后果：① 告诉搜索引擎「这些 404 页的规范版本是观察者模式」；
             ② 把真实题 404 的收录信号污染掉（大量 404 页反向指向它）。
       根因是 Pages 的目录级 404 兜底行为，静态文件层面无法规避（不能删 q/404.html，
       它是有效题目），所以在 Worker 里显式接管：/q/ 下 404 一律走 notFound()
       （自带 noindex、无 canonical、指向首页）。 */
    if (res.status === 404 && /^\/q\//.test(path)) {
      return harden(notFound(), path);
    }

    if (res.status === 404 && SPA_ROUTE_RE.test(path)) {
      res = await env.ASSETS.fetch(ordinaryMethod&&documentEntry?currentIndex():new Request(new URL("/", url), request));
    }
    // 只计正常页面导航；不计资源、预取、搜索引擎、管理页或 SPA 内部切换。
    if (env.REGION_STATS && ctx && !cls.search && request.method === "GET" &&
        request.headers.get("sec-fetch-dest") === "document" &&
        !/prefetch|prerender/i.test(request.headers.get("sec-purpose") || request.headers.get("purpose") || "") &&
        !/^\/admin(\/|$)/.test(path) && res.status === 200 &&
        /^text\/html\b/i.test(res.headers.get("content-type") || "")) {
      ctx.waitUntil(countRegion(env.REGION_STATS, request.cf).catch(() => {}));
    }
    res = applyStaticCache(res, path, url);

    if (isData) {
      const out = harden(res, path);
      out.headers.set("x-robots-tag", "noindex, nofollow");
      return applyDataCache(out, path, url);
    }
    return harden(res, path);
  }
};
