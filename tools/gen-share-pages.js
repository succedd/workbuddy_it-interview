/* =========================================================================
 *  tools/gen-share-pages.js  —  为每道题生成静态分享/SEO 落地页 /q/<id>.html
 *  用法：node tools/gen-share-pages.js [published.json 路径或 URL]
 *  默认：优先读取 ./data/published.json，若不含 questions 则从线上拉取
 *  输出：q/<id>.html（og 标签 + 题目正文/答案全文 + QAPage JSON-LD + 自动跳回 SPA）
 *
 *  2026-08-29 重构：由「OG 卡片 + 立即跳转」的壳页升级为可被搜索引擎收录的
 *  内容页——正文/答案在 HTML 源码里真实可抓（百度不执行 JS），同时保留
 *  微信分享卡片所需的 og 标签。
 *  2026-08-30 体验修正：取消 2.5s 自动跳转——扫码/点卡用户先完整读到题目与答案，
 *  想刷题/收藏时再点 CTA 手动进入 SPA；消除「看题目→动效/重载→又看一遍题目」的
 *  绕圈体验（反馈来源：手机扫码首访）。
 * ========================================================================= */
const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const { questionRedirects, redirectPage } = require("./question-redirects");

const OUT_DIR = path.join(__dirname, "..", "q");
const SITE = "https://itinterview.com.cn";
const OG_IMAGE = `${SITE}/assets/og-cover.png`;

/* 逐题封面缺失时退回站点通用封面（2026-12-11）。
   为什么需要：站点端「发布题库」只推 published.json，浏览器生成不了 JPEG 封面；
   若封面缺失就让部署失败，编辑端一发新题整站就停止更新（12-07 踩过）。
   但**绝不能拿别的题的封面顶替** —— 那会让分享卡片标题是甲题、配图是乙题，
   比 404 更伤信任（404 至少会被平台显示成默认卡片、一眼可见）。
   所以退回站点自己的通用封面：诚实、不阻塞上线。补图后重跑本脚本即可恢复专属封面。 */
const OG_DIR = path.join(__dirname, "..", "assets", "og", "q");
function ogImageOf(q) {
  const id = q && q.id;
  if (id && fs.existsSync(path.join(OG_DIR, String(id) + ".jpg"))) return `${SITE}/assets/og/q/${id}.jpg`;
  return OG_IMAGE;
}
const DEFAULT_DESC = "IT 面试题库 · 按岗位/年限/难度刷题 · 答案解析 · 收藏与错题重练";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripMd(s) {
  return String(s || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .replace(/\*([^*]*)\*/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function excerpt(q) {
  let txt = stripMd(q.answer || q.body || "");
  if (!txt) return DEFAULT_DESC;
  txt = txt.replace(/\s+/g, " ");
  if (txt.length > 160) txt = txt.slice(0, 157) + "…";
  return txt;
}

/* ---- 极简安全 Markdown → HTML：先整体转义，再基于已转义文本加标签，
        因此题目内容里即使混入 <script>/onerror 也只会原样显示，不会执行 ---- */
function mdToHtml(src) {
  const text = esc(String(src || "").replace(/\r\n/g, "\n"));
  const blocks = [];
  /* 先摘出围栏代码块，避免其中内容被后续规则改写 */
  const withPlaceholders = text.replace(/```([a-zA-Z0-9+#-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    blocks.push(`<pre><code${lang ? ` class="language-${lang.toLowerCase()}"` : ""}>${code.replace(/\n$/, "")}</code></pre>`);
    return `\u0000BLOCK${blocks.length - 1}\u0000`;
  });

  const inline = (s) => {
    const literals = [];
    return s.replace(/`([^`\n]+)`/g, (_, code) => `\u0000CODE${literals.push(code) - 1}\u0000`)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, (m, alt, src) => `<img src="${/^(https?:|data:|\/)/i.test(src) ? src : "/" + src}" alt="${alt}" loading="lazy">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>')
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/\u0000CODE(\d+)\u0000/g, (_, index) => `<code>${literals[index]}</code>`);
  };

  const lines = withPlaceholders.split("\n");
  const out = [];
  let list = null; /* "ul" | "ol" | null */
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  /* GFM 表格：连续以 | 开头的行收集起来，第二行分隔线跳过 */
  let table = [];
  const cells = (row) => row.replace(/^\|/, "").replace(/\|\s*$/, "").replace(/\\\|/g, "&#124;").split("|").map((c) => inline(c.trim()));
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter((r) => !/^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-*:?\s*\|?$/.test(r));
    const [head, ...body] = rows;
    out.push(`<div class="tw"><table><thead><tr>${cells(head).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    table = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^\|/.test(line.trim())) { closeList(); table.push(line.trim()); continue; }
    flushTable();
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    const ul = /^[-*+]\s+(.*)$/.exec(line);
    const ol = /^\d+[.、)]\s+(.*)$/.exec(line);
    const quote = /^&gt;\s?(.*)$/.exec(line);
    if (/^\u0000BLOCK\d+\u0000$/.test(line.trim())) { closeList(); out.push(line.trim()); continue; }
    if (h) { closeList(); out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`); continue; }
    if (ul) { if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; } out.push(`<li>${inline(ul[1])}</li>`); continue; }
    if (ol) { if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(ol[1])}</li>`); continue; }
    if (quote) { closeList(); out.push(`<blockquote>${inline(quote[1])}</blockquote>`); continue; }
    if (!line.trim()) { closeList(); continue; }
    closeList();
    out.push(`<p>${inline(line)}</p>`);
  }
  flushTable();
  closeList();
  return out.join("\n").replace(/\u0000BLOCK(\d+)\u0000/g, (_, i) => blocks[+i] || "");
}

function metaChips(q) {
  const chips = [];
  if (q.difficulty) chips.push(`<span class="chip diff">${esc(q.difficulty)}</span>`);
  if (q.type) chips.push(`<span class="chip">${esc(q.type)}</span>`);
  (q.positionNames || []).slice(0, 4).forEach(p => chips.push(`<span class="chip">${esc(p)}</span>`));
  (q.tags || []).slice(0, 6).forEach(t => chips.push(`<span class="chip tag">${esc(t)}</span>`));
  return chips.join("");
}

function jsonLd(q) {
  const data = {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: String(q.title || ""),
      text: stripMd(q.body || q.title || ""),
      answerCount: q.answer ? 1 : 0,
      datePublished: q.createdAt ? new Date(q.createdAt).toISOString() : undefined,
      /* dateModified（2026-12-07）：2251 题全部有 updatedAt，但此前结构化数据里没写，
         搜索引擎无从判断「这题最近改过答案」—— 答案修订是本站的主要更新动作，值得显式声明。 */
      dateModified: q.updatedAt ? new Date(q.updatedAt).toISOString() : undefined,
      author: { "@type": "Organization", name: "IT面试题库" },
      acceptedAnswer: q.answer ? {
        "@type": "Answer",
        text: stripMd(q.answer),
        url: `${SITE}/question/${q.id}`,
      } : undefined,
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* 面包屑结构化数据（20261005a）：首页 → 父分类链 → 本题，SEO 站点结构信号 */
function breadcrumbLd(q, ctx) {
  const trail = [{ name: "首页", url: `${SITE}/` }];
  (ctx.catPathOf(q.categoryId) || []).forEach(c => {
    trail.push({ name: c.name, url: `${SITE}/category?cat=${c.id}` });
  });
  trail.push({ name: String(q.title || ""), url: `${SITE}/q/${q.id}` });
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.slice(0, 6).map((t, i) => ({
      "@type": "ListItem", position: i + 1, name: t.name, item: t.url,
    })),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* 答案质量维度提示（20261101）：生成纯文本元信息，与 SPA 详情页维度一致 */
function answerQualityMeta(q) {
  const ans = String(q.answer || "").trim();
  const len = ans.length;
  const hasCode = ans.indexOf("```") >= 0 || /\n\s{4}\S/.test(ans);
  const days = q.updatedAt ? Math.max(0, Math.round((Date.now() - q.updatedAt) / 86400000)) : null;
  const src = String(q.source || "").trim();

  const depth = len >= 800 ? "详细" : len >= 300 ? "适中" : len >= 150 ? "基础" : "简略";
  const srcLabel = /^https?:\/\//i.test(src) ? "外部链接" : src === "ai" ? "AI 生成" : src === "manual" ? "官方整理" : src === "web" ? "网络整理" : src === "seed" ? "种子题库" : "其他来源";
  const review = q.reviewedAt ? "已复核" : "未复核";
  const fresh = days !== null ? (days <= 7 ? "近 7 天更新" : days + " 天前更新") : "";

  const parts = [`内容深度：${depth}`, hasCode ? "含示例/代码" : "无代码示例", `来源：${srcLabel}`, review];
  if (fresh) parts.push(fresh);
  if (days !== null && days > 30 && !q.reviewedAt) parts.push("技术内容可能随版本变化，建议结合官方文档理解");
  return parts.join(" · ");
}

function withdrawnPage(id, replacement) {
  const title="题目 #"+id+" 已下线";
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · IT面试题库</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="${SITE}/q/${id}"><meta name="description" content="该题已下线，原题号及历史学习记录保留。"><meta property="og:title" content="${esc(title)}"><meta property="og:image" content="${SITE}/assets/og-cover.png"><style>body{max-width:48rem;margin:auto;padding:2rem;font:1rem/1.8 system-ui;color:#17212b;background:#f8fafc}a{color:#1558a0}nav a{margin-right:1rem}.card{border:1px solid #cbd5e1;background:white;border-radius:12px;padding:1.5rem}</style></head><body><main class="card"><h1>${esc(title)}</h1><p>本题已下线，不再提供原题内容或参考答案。原题号和已有收藏及学习记录保留。</p><nav>${replacement?`<a href="${SITE}/q/${replacement}">查看替代题 →</a>`:""}<a href="${SITE}/questions">浏览当前题库</a><a href="${SITE}/question/${id}">查看历史题目状态</a></nav></main></body></html>`;
}
function page(q, ctx) {
  const title = esc(`${q.title} · IT面试题库`);
  const desc = esc(excerpt(q));
  const qUrl = `${SITE}/q/${q.id}`;
  const appUrl = `${SITE}/question/${q.id}`;
  /* 逐题分享封面（20261020）：1200x630 排版后压成 1000x525 JPEG，
     由 tools/gen-og-images.py 生成；爬虫不执行页面 Canvas，必须有静态图。 */
  const ogImage = ogImageOf(q);
  const bodyHtml = q.body ? mdToHtml(q.body) : "";
  let answerHtml = q.answer ? mdToHtml(q.answer) : "";
  if (q.id === 2125) {
    for (const [heading, anchor] of [["处置时间线", "timeline"], ["现场截图", "screenshots"], ["面试追问", "questions"]]) {
      answerHtml = answerHtml.replace(`<h4>${heading}</h4>`, `<h4 id="${anchor}">${heading}</h4>`);
      answerHtml = answerHtml.replace(`href="/q/2125#${anchor}" target="_blank" rel="noopener nofollow"`, `href="#${anchor}"`);
    }
  }
  /* 答案质量维度提示（20261101）：与 SPA 详情页一致，但纯文本无 JS */
  const aq = answerQualityMeta(q);
  /* 同分类高频题内链（20261005a）：按浏览量取同分类其它 4 题，站内互链强化 SEO 抓取，
     也给读完本题的用户「接着看什么」的路径 */
  const related = ((ctx && ctx.relatedOf) ? ctx.relatedOf(q) : []);
  const relatedHtml = related.length ? `<div class="card"><h2>同分类 · 高频题</h2><ul class="rel">${
    related.map(x => `<li><a href="${SITE}/q/${x.id}">${esc(x.title)}</a><span class="rel-n">${(x.views || 0) ? `${x.views} 次浏览` : "新题"}</span></li>`).join("")
  }</ul></div>` : "";
  /* 读完引导条：有分类的题连刷同类（含子分类），无分类的退回题目页 */
  const catId = parseInt(q.categoryId, 10);
  const guideUrl = catId ? `${SITE}/practice?scope=cat&cat=${catId}&mode=random` : appUrl;
  const guideText = catId
    ? "这道题看完了？<b>连刷同类题</b>，趁热打铁效果最好"
    : "这道题看完了？<b>去刷题模式</b>练起来，趁热打铁效果最好";
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="900">
  <meta property="og:image:height" content="472">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:alt" content="${title}">
  <link rel="image_src" href="${ogImage}">
  <meta property="og:url" content="${qUrl}">
  <meta property="og:site_name" content="IT面试题库">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="twitter:image:alt" content="${title}">
  <link rel="canonical" href="${qUrl}">
  <script type="application/ld+json">${jsonLd(q)}</script>
  <script type="application/ld+json">${breadcrumbLd(q, ctx)}</script>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#334155;margin:0;background:#f8fafc;line-height:1.75; }
    .wrap { max-width:760px;margin:0 auto;padding:20px 16px calc(120px + env(safe-area-inset-bottom)); }
    .brand { display:inline-flex;align-items:center;gap:8px;margin:18px 0 10px;color:#2563EB;font-weight:700;text-decoration:none;font-size:15px; }
    .brand .logo { display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:7px;background:linear-gradient(135deg,#2563EB,#38bdf8);color:#fff;font-family:monospace;font-weight:800; }
    h1 { font-size:22px;line-height:1.45;color:#0f172a;margin:6px 0 10px; }
    .chips { margin:0 0 16px; }
    .chip { display:inline-block;background:#e2e8f0;color:#475569;border-radius:999px;padding:2px 10px;font-size:12px;margin:0 6px 6px 0; }
    .chip.diff { background:#dbeafe;color:#1d4ed8; }
    .chip.tag { background:#ecfdf5;color:#047857; }
    .card { background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:18px 20px;margin:14px 0; }
    .card h2 { font-size:13px;letter-spacing:2px;color:#94a3b8;margin:0 0 10px;font-weight:600; }
    .card img { max-width:100%;height:auto; }
    .card h3,.card h4 { font-size:16px;font-weight:700;color:#0f172a;margin:22px 0 8px;letter-spacing:0; }
    .card h5 { font-size:14.5px;font-weight:700;color:#1e293b;margin:16px 0 6px; }
    .tw { overflow-x:auto;margin:10px 0; }
    table { border-collapse:collapse;width:100%;font-size:13.5px; }
    th,td { border:1px solid #e2e8f0;padding:6px 10px;text-align:left;vertical-align:top; }
    th { background:#f1f5f9; }
    pre { background:#0f172a;color:#e2e8f0;border-radius:8px;padding:14px;overflow:auto;font-size:13px;line-height:1.6; }
    code { font-family:ui-monospace,Consolas,"JetBrains Mono",monospace; }
    p code, li code { background:#eef2f7;border-radius:4px;padding:1px 5px;font-size:.92em; }
    blockquote { margin:8px 0;padding:6px 12px;border-left:3px solid #93c5fd;background:#eff6ff;border-radius:0 8px 8px 0;color:#475569; }
    .rel { list-style:none;margin:0;padding:0; }
    .rel li { display:flex;align-items:baseline;gap:8px;padding:6px 0;border-bottom:1px dashed #e2e8f0; }
    .rel li:last-child { border-bottom:none; }
    .rel a { color:#2563EB;text-decoration:none;font-size:14px;flex:1;min-width:0; }
    .rel a:active { color:#1d4ed8; }
    .rel-n { flex-shrink:0;font-size:11px;color:#94a3b8;white-space:nowrap; }
    .rel { list-style:none;margin:0;padding:0; }
    .rel li { display:flex;align-items:baseline;gap:8px;padding:6px 0;border-bottom:1px dashed #e2e8f0; }
    .rel li:last-child { border-bottom:none; }
    .rel a { color:#2563EB;text-decoration:none;font-size:14px;flex:1;min-width:0; }
    .rel a:active { color:#1d4ed8; }
    .rel-n { flex-shrink:0;font-size:11px;color:#94a3b8;white-space:nowrap; }
    .cta-row { display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:10px;margin:22px 0 10px; }
    .cta { display:inline-flex;align-items:center;justify-content:center;background:#2563EB;color:#fff;text-decoration:none;font-weight:600;border-radius:10px;padding:13px 16px;font-size:15px;border:none;cursor:pointer;font-family:inherit; }
    .cta:active { background:#1d4ed8; }
    .cta.alt { background:#fff;color:#2563EB;border:1px solid #bfdbfe; }
    .cta.alt:active { background:#eff6ff; }
    @media (max-width:420px){ .cta-row { grid-template-columns:1fr; } }
    .jumpnote { text-align:center;color:#94a3b8;font-size:12px;margin-top:8px; }
    /* 底部读完引导条：默认藏在屏幕外，滚动接近文末时滑入（可关闭） */
    .guide { position:fixed;left:0;right:0;bottom:0;z-index:9;transform:translateY(110%);transition:transform .35s ease;background:#fff;border-top:1px solid #e2e8f0;box-shadow:0 -6px 24px rgba(15,23,42,.12);padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px; }
    .guide.show { transform:translateY(0); }
    .guide .g-text { flex:1;font-size:13px;color:#475569;line-height:1.5;min-width:0; }
    .guide .g-text b { color:#0f172a; }
    .guide .g-btn { flex-shrink:0;background:#2563EB;color:#fff;text-decoration:none;font-weight:600;font-size:13px;border-radius:999px;padding:9px 14px;white-space:nowrap; }
    .guide .g-btn:active { background:#1d4ed8; }
    .guide .g-x { flex-shrink:0;border:none;background:none;color:#94a3b8;font-size:18px;line-height:1;padding:6px 4px;cursor:pointer;font-family:inherit; }
    .guide .g-x:active { color:#475569; }
    @media (prefers-reduced-motion: reduce) { .guide { transition:none; } }
    @media (prefers-color-scheme: dark) {
      :root { color-scheme: dark; }
      body { background:#0b1220;color:#cbd5e1; }
      h1 { color:#f1f5f9; }
      .card { background:#111a2c;border-color:#1e293b; }
      .card h2 { color:#64748b; }
      .card h3,.card h4,.card h5 { color:#f1f5f9; }
      th,td { border-color:#1e293b; }
      th { background:#0f1a2e; }
      .chip { background:#1e293b;color:#94a3b8; }
      .chip.diff { background:#1e3a8a;color:#bfdbfe; }
      .chip.tag { background:#064e3b;color:#a7f3d0; }
      p code, li code { background:#1e293b; }
      blockquote { background:#0f1a2e;border-left-color:#1d4ed8; }
      .guide { background:#111a2c;border-top-color:#1e293b;box-shadow:0 -6px 24px rgba(0,0,0,.45); }
      .guide .g-text { color:#94a3b8; }
      .guide .g-text b { color:#f1f5f9; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <a class="brand" href="${SITE}/"><span class="logo">I</span> IT 面试题库</a>
    <h1>${esc(q.title)}</h1>
    <div class="chips">${metaChips(q)}</div>
    ${bodyHtml ? `<div class="card"><h2>题目</h2>${bodyHtml}</div>` : ""}
    ${answerHtml ? `<div class="card"><h2>参考答案</h2><div style="font-size:12px;color:#64748b;margin-bottom:10px">${esc(aq)}</div>${answerHtml}</div>` : ""}
    <div class="cta-row">
      <a class="cta" href="${appUrl}">练这道题</a>
      <button class="cta alt" id="copy-link" type="button">复制链接</button>
    </div>
    ${relatedHtml}
    <p class="jumpnote">题目与答案就在本页；收藏、批注和错题重练在应用内</p>
  </div>
  <div class="guide" id="guide">
    <span class="g-text">${guideText}</span>
    <a class="g-btn" href="${guideUrl}">进入刷题</a>
    <button class="g-x" id="guide-x" type="button" aria-label="关闭引导">✕</button>
  </div>
  <script>(function(){try{var b=document.getElementById("copy-link");if(b)b.addEventListener("click",function(){var t=b.textContent;navigator.clipboard.writeText(location.href).then(function(){b.textContent="已复制";setTimeout(function(){b.textContent=t;},1500);},function(){b.textContent="复制失败";setTimeout(function(){b.textContent=t;},1500);});});}catch(e){}try{if(sessionStorage.getItem("iti_share_guide_done")==="1")return;var bar=document.getElementById("guide");if(!bar)return;var off=function(){try{sessionStorage.setItem("iti_share_guide_done","1");}catch(e){}bar.classList.remove("show");document.body.classList.remove("guide-on");};var x=document.getElementById("guide-x");if(x)x.addEventListener("click",off);var check=function(){var d=document.documentElement;var bottom=(d.scrollHeight||document.body.scrollHeight)-(window.innerHeight+(window.scrollY||d.scrollTop||0));if(bottom<=window.innerHeight*0.8){bar.classList.add("show");document.body.classList.add("guide-on");window.removeEventListener("scroll",check);}};window.addEventListener("scroll",check,{passive:true});}catch(e){}})();</script>
</body>
</html>
`;
}

/* 高频考点标签（2026-12-07）：聚合页的 meta description 与正文都用它，
   让 282 个分类页不再共用同一句模板化描述（此前 189 页 description 不足 40 字）。 */
function topTagsOf(questions, n) {
  const tagCount = {};
  for (const q of questions) for (const t of (q.tags || [])) tagCount[t] = (tagCount[t] || 0) + 1;
  return Object.keys(tagCount)
    .sort((a, b) => tagCount[b] - tagCount[a] || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, n || 12);
}

/* 聚合页答案摘要（2026-12-07）。
   为什么要加：c 页此前只有题目标题列表，c/10.html 的可见文本仅 219 字；
   245 个叶子分类里 201 个（82%）只有 1-9 题 —— 典型 thin content，
   Google 对「只有标题列表、无实质内容」的聚合页基本不给排名。
   补上每题答案开头一段后，页面文本量能到 1000+ 字，且每页内容天然不重复。 */
function answerExcerpt(q, n) {
  const t = stripMd(q.answer || q.body || "");
  if (!t) return "";
  const limit = n || 130;
  if (t.length <= limit) return t;
  /* 在标点处收尾，避免截在词中间留半个句子 */
  const cut = t.slice(0, limit);
  const lastStop = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("；"), cut.lastIndexOf("，"));
  return (lastStop > limit * 0.6 ? cut.slice(0, lastStop) : cut) + "…";
}

function collectionPage(kind, id, name, intro, questions, canonical, appUrl, noindex) {
  /* 难度分布 + 高频考点：同样是给聚合页补可抓取的实质内容 */
  const diffCount = {};
  for (const q of questions) {
    const d = String(q.difficulty || "未标注");
    diffCount[d] = (diffCount[d] || 0) + 1;
  }
  const diffOrder = ["初级", "中级", "高级", "专家"];
  const diffText = diffOrder.filter(d => diffCount[d]).map(d => `${d} ${diffCount[d]} 题`).join(" · ");
  const topTags = topTagsOf(questions, 12);
  const metaHtml = (diffText || topTags.length)
    ? `<div class="meta">${diffText ? `<p><b>难度分布：</b>${esc(diffText)}</p>` : ""}${
        topTags.length ? `<p><b>高频考点：</b>${esc(topTags.join("、"))}</p>` : ""}</div>`
    : "";

  const items = questions.slice(0, 60).map(q => {
    const ex = answerExcerpt(q);
    return `
    <li><a href="${SITE}/q/${q.id}">${esc(q.title)}</a><span>${esc(q.difficulty || "")} · ${(q.views || 0) ? `${q.views} 次浏览` : "新题"}</span>${
      ex ? `<p class="ex">${esc(ex)}</p>` : ""}</li>`;
  }).join("");
  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${name}面试题`,
    description: stripMd(intro).slice(0, 180),
    url: canonical,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: questions.length,
      itemListElement: questions.slice(0, 20).map((q, i) => {
        const item = { "@type": "ListItem", position: i + 1, url: `${SITE}/q/${q.id}`, name: String(q.title || "") };
        const ex = answerExcerpt(q);
        if (ex) item.description = ex;
        return item;
      })
    }
  };
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(name)}面试题 · IT面试题库</title>
  <meta name="description" content="${esc(stripMd(intro).slice(0, 155))}">
${noindex ? '<meta name="robots" content="noindex,follow">' : ""}
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(name)}面试题 · IT面试题库">
  <meta property="og:description" content="${esc(stripMd(intro).slice(0, 155))}">
  <meta property="og:image:alt" content="${esc(name)}面试题 · IT面试题库">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="IT面试题库">
  <script type="application/ld+json">${JSON.stringify(jsonLdData).replace(/</g, "\\u003c")}</script>
  <style>body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;margin:0;background:#f8fafc;color:#334155;line-height:1.7}.wrap{max-width:760px;margin:0 auto;padding:20px 16px 50px}.brand{color:#2563eb;font-weight:700;text-decoration:none}h1{font-size:24px;color:#0f172a}ul{list-style:none;padding:0}li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:9px 0;border-bottom:1px dashed #e2e8f0}li a{color:#2563eb;text-decoration:none}li span{color:#94a3b8;font-size:12px;flex:none}.ex{flex-basis:100%;margin:2px 0 0;color:#64748b;font-size:13px;line-height:1.6}.meta{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px 14px;margin:14px 0;font-size:13px;color:#475569}.meta p{margin:4px 0}.meta b{color:#0f172a}.cta{display:block;text-align:center;background:#2563eb;color:#fff;text-decoration:none;border-radius:10px;padding:13px;margin-top:24px;font-weight:600}</style>
</head>
<body><div class="wrap"><a class="brand" href="${SITE}/">IT面试题库</a><h1>${esc(name)}面试题</h1><p>${esc(stripMd(intro).slice(0, 240))}</p>${metaHtml}<h2>高频题目</h2><ul>${items}</ul><a class="cta" href="${appUrl}">在线刷${esc(name)}题 →</a></div></body>
</html>`;
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https:") ? https : http;
    lib.get(url, res => {
      if (res.statusCode >= 300 && res.headers.location) return fetchJson(res.headers.location).then(resolve, reject);
      let data = "";
      res.on("data", c => data += c);
      res.on("end", () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(new Error(`JSON parse error: ${e.message}`)); }
      });
    }).on("error", reject);
  });
}

async function main() {
  const arg = process.argv[2];
  let data;
  if (arg) {
    if (/^https?:\/\//.test(arg)) data = await fetchJson(arg);
    else data = JSON.parse(fs.readFileSync(arg, "utf8"));
  } else {
    const localPath = path.join(__dirname, "..", "data", "published.json");
    if (fs.existsSync(localPath)) data = JSON.parse(fs.readFileSync(localPath, "utf8"));
    else data = await fetchJson(`${SITE}/data/published.json`);
  }
  const allQuestions = Array.isArray(data.questions) ? data.questions : [];
  const withdrawn=data.withdrawnQuestions||{};
  const questions=allQuestions.filter(q=>!Object.hasOwn(withdrawn,String(q.id)));
  const activeIds=new Set(questions.filter(q=>q.status==="published").map(q=>q.id));
  if (!allQuestions.length) throw new Error("published.json 中没有 questions 字段或为空");
  const redirects = questionRedirects(data);

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  /* 内链上下文（20261005a）：分类路径链 + 每分类按浏览量排序的题目表 */
  const catById = new Map((data.categories || []).map(c => [parseInt(c.id, 10), c]));
  const catPathOf = (id) => {
    const chain = [];
    let cur = catById.get(parseInt(id, 10));
    while (cur) { chain.unshift(cur); cur = catById.get(parseInt(cur.parentId, 10)) || null; }
    return chain;
  };
  const byCat = new Map();
  for (const q of questions) {
    if (!q.categoryId) continue;
    const k = parseInt(q.categoryId, 10);
    if (!byCat.has(k)) byCat.set(k, []);
    byCat.get(k).push(q);
  }
  for (const list of byCat.values()) list.sort((a, b) => (b.views || 0) - (a.views || 0));
  const ctx = {
    catPathOf,
    relatedOf: (q) => (byCat.get(parseInt(q.categoryId, 10)) || []).filter(x => x.id !== q.id).slice(0, 4),
  };
  let written = 0;
  for (const q of questions) {
    if (!q.id || !q.title) continue;
    fs.writeFileSync(path.join(OUT_DIR, `${q.id}.html`), page(q, ctx), "utf8");
    written++;
  }
  for(const q of allQuestions){
    if(!Object.hasOwn(withdrawn,String(q.id)))continue;
    const r=withdrawn[q.id]?.replacementId;
    fs.writeFileSync(path.join(OUT_DIR,`${q.id}.html`),withdrawnPage(q.id,activeIds.has(r)?r:null),"utf8");written++;
  }
  for (const [from, to] of redirects) {
    fs.writeFileSync(path.join(OUT_DIR, `${from}.html`), redirectPage(to), "utf8");
  }
  console.log(`已生成 ${written} 个分享页和 ${redirects.length} 个合并题跳转页：${path.relative(process.cwd(), OUT_DIR)}/<id>.html`);

  const cOut = path.join(__dirname, "..", "c");
  const pOut = path.join(__dirname, "..", "p");
  if (!fs.existsSync(cOut)) fs.mkdirSync(cOut, { recursive: true });
  if (!fs.existsSync(pOut)) fs.mkdirSync(pOut, { recursive: true });
  const descendantIds = (id) => {
    const out = [];
    const stack = [parseInt(id, 10)];
    while (stack.length) {
      const cur = stack.pop();
      (data.categories || []).forEach(c => {
        if (parseInt(c.parentId, 10) === cur) { out.push(c.id); stack.push(c.id); }
      });
    }
    return out;
  };
  let cWritten = 0;
  const categoriesWithPages = new Set();
  const keepCatPages = new Set();
  /* 先算每个分类含子分类的题量：>=3 页可索引；2 题也生成落地页，但 noindex,follow 并 canonical 到父分类/SPA，避免 thin content 进索引。 */
  const catQs = new Map();
  for (const c of data.categories || []) {
    const ids = new Set([c.id, ...descendantIds(c.id)]);
    catQs.set(c.id, questions.filter(q => ids.has(parseInt(q.categoryId, 10))).sort((a, b) => (b.views || 0) - (a.views || 0)));
  }
  const indexableCats = new Set((data.categories || []).filter(c => (catQs.get(c.id) || []).length >= 3).map(c => c.id));
  for (const c of data.categories || []) {
    const qs = catQs.get(c.id) || [];
    if (qs.length < 2) continue;   // 1 题及以下由父分类聚合
    keepCatPages.add(`${c.id}.html`);
    const indexable = qs.length >= 3;
    if (indexable) categoriesWithPages.add(c.id);
    const parentId = parseInt(c.parentId, 10);
    const canonical = indexable
      ? `${SITE}/c/${c.id}`
      : (parentId && indexableCats.has(parentId) ? `${SITE}/c/${parentId}` : `${SITE}/category?cat=${c.id}`);
    const tags = topTagsOf(qs, 8);
    const intro = `${c.name}面试题共 ${qs.length} 道` +
      (tags.length ? `，重点考察${tags.join("、")}` : "") +
      "，每题附完整参考答案、难度标注与错题复习。";
    fs.writeFileSync(path.join(cOut, `${c.id}.html`), collectionPage("category", c.id, c.name, intro, qs, canonical, `${SITE}/category?cat=${c.id}`, !indexable), "utf8");
    cWritten++;
  }
  let pWritten = 0;
  const positionsWithQuestions = new Set();
  const keepPosPages = new Set();
  for (const p of data.positions || []) {
    const pos = p;
    const fullName = pos.direction ? `${pos.name}·${pos.direction}` : pos.name;
    const qs = questions.filter(q => q.status === "published" && (q.positionIds?.length
      ? q.positionIds.includes(pos.id) : q.positionNames?.includes(fullName)))
      .sort((a, b) => (b.views || 0) - (a.views || 0));
    if (!qs.length) continue;
    positionsWithQuestions.add(p.id);
    keepPosPages.add(`${p.id}.html`);
    const tags = topTagsOf(qs, 8);
    const intro = `${fullName}岗位面试题共 ${qs.length} 道` +
      (tags.length ? `，重点考察${tags.join("、")}` : "") +
      "，按岗位技术栈组织，支持限时小测与错题复习。";
    fs.writeFileSync(path.join(pOut, `${p.id}.html`), collectionPage("position", p.id, fullName, intro, qs, `${SITE}/p/${p.id}`, `${SITE}/position/${p.id}`), "utf8");
    pWritten++;
  }
  console.log(`已生成 ${cWritten} 个分类 SEO 页 / ${pWritten} 个岗位 SEO 页`);
  // 清理题库变化后遗留的旧集合页，避免 sitemap 外出现 thin content 死页。
  const cleanDir = (dir, keep) => {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      if (name.endsWith(".html") && !keep.has(name)) fs.rmSync(path.join(dir, name), { force: true });
    }
  };
  cleanDir(cOut, keepCatPages);
  cleanDir(pOut, keepPosPages);
  const startDir = path.join(__dirname, "..", "assets", "start");
  fs.mkdirSync(startDir, { recursive: true });
  const routes = [
    ["零基础入门", [47, 529]], ["后端开发", [137, 175]], ["测试开发", [573, 1754]],
    ["云计算与运维", [2075, 2076]], ["AI 应用开发", [622, 623]],
    ["大模型生产实践", [187, 623]], ["GPU / MLOps 实战", [2081, 2078, 2125]]
  ];
  const routesHtml = routes.map(([name, ids]) => `<h3>${name}</h3><ol>${ids.map(id => {
    const question = questions.find(q => q.id === id);
    return question ? `<li><a href="/q/${id}">${esc(question.title)}</a></li>` : "";
  }).join("")}</ol>`).join("");
  const rolesHtml = data.positions.filter(p => positionsWithQuestions.has(p.id))
    .map(p => `<li><a href="/p/${p.id}">${esc(p.name)}</a></li>`).join("");
  fs.writeFileSync(path.join(startDir, "catalog.html"), `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>学习路线与岗位题单 · IT面试题库</title><style>body{max-width:54rem;margin:auto;padding:1.5rem;font:1rem/1.8 system-ui;color:#17212b}a{color:#1558a0}nav a{margin-right:1em}ul{columns:12rem}li{break-inside:avoid}</style><nav><a href="/">首页</a><a href="#roles">按岗位刷题</a><a href="#paths">学习路线</a></nav><main><h1>学习路线与岗位题单</h1><h2 id="paths">学习路线</h2><a href="/docs/paths">进入完整互动教程</a>${routesHtml}<h2 id="roles">按岗位刷题</h2><ul>${rolesHtml}</ul></main></html>`);
  /* 同步重生成 sitemap.xml：首页 + 主要路由 + 全部分享页，SEO 不再漏新页 */
  const today = new Date().toISOString().slice(0, 10);
  const vm=require("node:vm"),docCtx=vm.createContext({});
  docCtx.window=docCtx;
  for(const name of ['java','network','dba','frontend','security','devops','ai','python','golang','bigdata','algo','sysdesign','aicoding','testing','career','docs-data']){
    const file=path.join(__dirname,'..','js',name==='docs-data'?'':'docs',name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),docCtx,{filename:file});
  }
  const topics=["/ai","/tools","/interview","/docs","/updates","/mock","/tools/network-toolbox","/tools/prompt-generator","/tools/ai-selector","/tools/html-runner","/tools/screen-recorder","/tools/video-ratio","/tools/qingjian","/tools/cleanaway","/tools/software","/tools/lenomusic","/tools/json","/tools/timestamp","/tools/base64","/tools/url","/tools/text","/tools/config-diff","/tools/timeline","/tools/log-redact","/tools/capacity","/tools/cron","/tools/vram"];
  for(const d of docCtx.DOCS.dirs)for(const l of d.levels)for(const c of l.chapters){
    if(c.body&&[d.id,l.id,c.id].every(x=>/^[a-z0-9-]+$/.test(x)))topics.push('/docs/'+d.id+'/'+l.id+'/'+c.id);
  }
  const sitemapUrls = [
    ...Array.from(new Set(topics),route=>({loc:SITE+route,priority:"0.7",freq:"weekly"})),
    { loc: `${SITE}/`, priority: "1.0", freq: "daily" },
    { loc: `${SITE}/learn`, priority: "0.8", freq: "weekly" },
    { loc: `${SITE}/category`, priority: "0.8", freq: "weekly" },
    { loc: `${SITE}/position`, priority: "0.8", freq: "weekly" },
    { loc: `${SITE}/questions`, priority: "0.8", freq: "daily" },
    { loc: `${SITE}/quiz`, priority: "0.7", freq: "weekly" },
    { loc: `${SITE}/help`, priority: "0.6", freq: "weekly" },
    /* 隐私政策 / 用户协议（20261101b）：由 tools/gen-legal-pages.js 生成静态页，
       信任类页面必须可被直接抓取，这里同步进 sitemap。
       ⚠️ 2026-12-07 修：原先写的是 `/privacy.html` / `/terms.html`，但 Cloudflare Pages
       的 clean URL 规范化会把它们 **308 永久重定向**到 `/privacy` / `/terms`。
       sitemap 里放 308 源 URL 是 SEO 反模式：搜索引擎要额外花一次重定向才能拿到
       真实页面，权重传递有损耗，且 Google Search Console 会报「重定向错误」。
       改成最终 URL。 */
    { loc: `${SITE}/privacy`, priority: "0.4", freq: "monthly" },
    { loc: `${SITE}/terms`, priority: "0.4", freq: "monthly" },
    ...questions.filter(q => q.id && q.title).map(q => ({ loc: `${SITE}/q/${q.id}`, priority: "0.7", freq: "weekly", lastmod: q.updatedAt, image: ogImageOf(q), imageTitle: q.title }))
    ,...(data.categories || []).filter(c => categoriesWithPages.has(c.id)).map(c => ({ loc: `${SITE}/c/${c.id}`, priority: "0.6", freq: "weekly" }))
    ,...(data.positions || []).filter(p => p.id && positionsWithQuestions.has(p.id)).map(p => ({ loc: `${SITE}/p/${p.id}`, priority: "0.6", freq: "weekly" }))
  ];
  const NL = "\n";
  const xml = `<?xml version="1.0" encoding="UTF-8"?>${NL}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${NL}` +
    sitemapUrls.map(u => `  <url>${NL}    <loc>${u.loc}</loc>${NL}    <lastmod>${u.lastmod ? new Date(u.lastmod).toISOString().slice(0, 10) : today}</lastmod>${NL}    <changefreq>${u.freq}</changefreq>${NL}    <priority>${u.priority}</priority>${u.image ? `${NL}    <image:image>${NL}      <image:loc>${u.image}</image:loc>${NL}      <image:title>${esc(u.imageTitle || "")}</image:title>${NL}    </image:image>` : ""}${NL}  </url>`).join(NL) +
    `${NL}</urlset>${NL}`;
  fs.writeFileSync(path.join(__dirname, "..", "sitemap.xml"), xml, "utf8");
  console.log(`sitemap.xml 已更新（${sitemapUrls.length} 条）`);

  /* llms.txt（2026-12-07）：给 AI 检索/问答引擎的站点说明。
     robots.txt 早已放行 GPTBot / ClaudeBot 等（只挡批量采集工具），但站内没有
     任何「这站是什么、怎么引用」的入口文件。内容随题库自动生成，题数不会写死过期。 */
  const topCats = (data.categories || [])
    .filter(c => categoriesWithPages.has(c.id))
    .map(c => ({ name: c.name, n: (catQs.get(c.id) || []).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 20);
  const llms = [
    "# IT 面试题库",
    "",
    `> 中文 IT 技术面试题库，收录 ${questions.length} 道面试题，每题含完整参考答案、难度标注与岗位归属；` +
      `覆盖 ${categoriesWithPages.size} 个技术分类、${positionsWithQuestions.size} 个岗位方向。`,
    "",
    "## 页面结构",
    "",
    `- 题目页 \`${SITE}/q/<题号>\`：单题，含题干、完整答案、难度、标签，带 QAPage 结构化数据`,
    `- 分类页 \`${SITE}/c/<分类号>\`：按技术方向聚合，含每题答案摘要与高频考点`,
    `- 岗位页 \`${SITE}/p/<岗位号>\`：按岗位技术栈聚合`,
    `- 完整索引 \`${SITE}/sitemap.xml\``,
    "",
    "## 主要技术分类",
    "",
    ...topCats.map(c => `- ${c.name}（${c.n} 题）：${SITE}/c/${(data.categories || []).find(x => x.name === c.name).id}`),
    "",
    "## 引用建议",
    "",
    "- 答案内容为站点原创整理，引用时请保留题目出处链接（`/q/<题号>`）。",
    "- 题目标注了「未复核」的答案可能随技术版本变化，引用前建议核对官方文档。",
    "- 站内题库每日扩充，题数与分类以 sitemap.xml 为准。",
    "",
    "## 不开放",
    "",
    "- `/data/` 下的原始数据集（与 robots.txt 的 Disallow 一致），请抓取 HTML 页面。",
    ""
  ].join("\n");
  fs.writeFileSync(path.join(__dirname, "..", "llms.txt"), llms, "utf8");
  console.log("llms.txt 已更新");
}

main().catch(e => { console.error(e); process.exit(1); });
