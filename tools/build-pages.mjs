#!/usr/bin/env node
import {assertPublicQuality,removeStalePublicCovers} from './public-quality-build-gate.mjs';
/**
 * 组装 Cloudflare Pages 的发布目录 dist/
 * ---------------------------------------------------------------
 * 为什么需要这个脚本：
 *   本仓库根目录同时住着「站点」和「开发流水线」两类东西 —— 前者要被发布
 *   （index.html / js / css / data / q / …），后者绝不能上网（tools/ 里有
 *   大量运维脚本、cloudflare/ 里有后端 Worker 与建表语句、还有 HANDOVER.md
 *   这种内部交接卡）。Cloudflare Pages 若直接用仓库根做输出目录，这些内部
 *   文件会一并被上传（虽然 _worker.js 的 INTERNAL_RE 会在运行时把它们 404
 *   掉，但那是「上传后再挡」，不如根本不传）。
 *
 *   所以改成「白名单拷贝」：只把站点必需的东西复制进 dist/，
 *   再把 cloudflare/pages/_worker.js 放到 dist 根（Pages 只认根目录的
 *   _worker.js 作为高级模式 Worker）。
 *
 * 用法：
 *   node tools/build-pages.mjs            # 生成 dist/
 *   node tools/build-pages.mjs --check    # 只校验源文件是否齐备，不写盘
 *
 * Cloudflare Pages 构建设置：
 *   构建命令   node tools/build-pages.mjs
 *   输出目录   dist
 */

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { emitRelease } from "./release-assets.mjs";
import {emitPublicRouteData} from "./gen-public-route-data.mjs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const DIST = path.join(ROOT, "dist");

// 站点必需：根目录散装文件
const ROOT_FILES = [
  "index.html",
  "screen-recorder.html",
  "manifest.json",
  "sw.js",
  "robots.txt",
  "sitemap.xml",
  /* AI 检索入口（2026-12-07，由 tools/gen-share-pages.js 生成，内容随题库自动更新）。 */
  "llms.txt",
  "api-endpoints.json",
  "release-info.json",
  "404.html",
  /* 离线兜底页（2026-12-04 补）。
     sw.js 的 APP_SHELL 一直列着 /offline.html，但这个文件从来没进过白名单 ——
     仓库里有、dist 里没有、线上 404。而 sw.js install 用的是 cache.addAll()，
     它是**原子**的：任何一项失败就整体 reject，外层 catch 还静默吞掉，
     于是「offline.html 一个文件 404」= 整个 App Shell 一条都没预缓存，
     PWA 离线首访直接空库。这类静默失败不报错，所以一直没被发现。
     加进白名单只是第一步，sw.js 那边也改成了逐项容错（见 sw.js）。 */
  "offline.html",
  /* 隐私政策 / 用户协议静态页（20261026b，由 tools/gen-legal-pages.js 生成）。
     不加进清单的话，--check 会过、但 dist/ 里没有这两页，线上 404。 */
  "privacy.html",
  "terms.html"
];

// 站点必需：整目录拷贝
const ROOT_DIRS = ["assets", "css", "data", "js", "q", "c", "p", "vendor"];
// The encrypted local backup belongs to repository storage, never the public
// Pages output. Exclude by path before copy (do not inspect its contents).
const PRIVATE_BUILD_PATHS = new Set(["data/local-backup.json"]);
const isPrivateBuildPath = rel => PRIVATE_BUILD_PATHS.has(rel.split(path.sep).join("/"));
// These three editable sources are included in the integrity-checked app bundle.
// Never duplicate them as independently loaded assets or enlarge first-document SHA metadata.
const BUNDLE_ONLY_SOURCES=new Set(["js/ai-revision-common.js","js/ai-revision-client.js","js/ai-revision-trust.js"]);
// Keep the editable sources in Git. The runtime requests only bundle.css for
// these styles. Verify their contents before dropping redundant manifest entries.
const bundledCSS=fs.readFileSync(path.join(ROOT,"css/bundle.css"),"utf8");
for(const [,name] of bundledCSS.matchAll(/^\/\* ===== ([a-z0-9-]+\.css) ===== \*\/$/gm)){
  const source="css/"+name;
  if(!bundledCSS.includes(fs.readFileSync(path.join(ROOT,source),"utf8").replace(/\r\n?/g,"\n").trimEnd()))fail("CSS bundle out of date: "+source);
  if(name!=="theme-menu.css")BUNDLE_ONLY_SOURCES.add(source); // recorder runtime also reads theme-menu.css
}
const excludePublicCopy=rel=>isPrivateBuildPath(rel)||BUNDLE_ONLY_SOURCES.has(rel.split(path.sep).join("/"));

// 高级模式 Worker：必须落在 dist 根（Pages 只认部署目录根的 _worker.js）
const WORKER_SRC = path.join(ROOT, "cloudflare", "pages", "_worker.js");
const WORKER_DEST = path.join(DIST, "_worker.js");

const CHECK_ONLY = process.argv.includes("--check");

function fail(msg) {
  console.error("[FAIL] " + msg);
  process.exit(1);
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function generateSharePages() {
  const data = path.join(ROOT, "data", "published.json");
  if (!fs.existsSync(data)) fail("缺少 data/published.json");
  const result = spawnSync(process.execPath, [path.join(HERE, "gen-share-pages.js"), data], {
    cwd: ROOT,
    stdio: "inherit"
  });
  if (result.error) fail("无法启动 gen-share-pages.js：" + result.error.message);
  if (result.status !== 0) fail("gen-share-pages.js 退出码：" + result.status);
}

/* 20261019：编辑端发布只推 published.json + version.json（一次 Contents API 只能写一个文件），
   manifest/shards 不会跟着走，线上会出现 version.json=9 而 manifest=8 的版本漂移。
   这里在每次构建时强制从 published.json 重新生成，保证 dist 里的三套数据始终同版本；
   本地/CI 都需要 python3（GitHub Actions ubuntu-latest 自带）。 */
function syncDataShards() {
  const py = process.platform === "win32" ? "python" : "python3";
  const result = spawnSync(py, [path.join(HERE, "split-published.py"), "--write"], {
    cwd: ROOT,
    stdio: "inherit"
  });
  if (result.error) fail("无法启动 split-published.py（需要 python3）：" + result.error.message);
  if (result.status !== 0) fail("split-published.py 退出码：" + result.status);
}

/* 20261020：数据健康检查 —— 发布前强制校验 published / version / manifest / shards
   四套指纹一致，且分片题数能拼回 published。任何一项不一致直接让部署失败，
   避免再次出现「version.json=9 而 manifest=8」的静默漂移。 */
function checkDataConsistency() {
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
  const pub = read("data/published.json");
  const ver = read("data/version.json");
  const man = read("data/manifest.json");
  const count = (pub.questions || []).length;
  const bad = [];
  if (ver.version !== pub.version) bad.push(`version.json.version=${ver.version} ≠ published.version=${pub.version}`);
  if (ver.publishedAt !== pub.publishedAt) bad.push(`version.json.publishedAt≠published.publishedAt`);
  if (ver.count !== count) bad.push(`version.json.count=${ver.count} ≠ 题数 ${count}`);
  if (man.version !== pub.version) bad.push(`manifest.version=${man.version} ≠ published.version=${pub.version}`);
  if (man.publishedAt !== pub.publishedAt) bad.push(`manifest.publishedAt≠published.publishedAt`);
  if ((man.questions || []).length !== count) bad.push(`manifest 题数 ${(man.questions || []).length} ≠ ${count}`);
  const shards = fs.readdirSync(path.join(ROOT, "data", "shards")).filter(n => /^s\d+\.json$/.test(n));
  let shardQ = 0;
  for (const f of shards) {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "shards", f), "utf8"));
    if (d.version !== pub.version) bad.push(`${f}.version=${d.version} ≠ ${pub.version}`);
    if (d.publishedAt !== pub.publishedAt) bad.push(`${f}.publishedAt≠published.publishedAt`);
    shardQ += (d.questions || []).length;
  }
  if (shardQ !== count) bad.push(`分片题数合计 ${shardQ} ≠ ${count}`);
  if (bad.length) fail("数据指纹不一致：\n  - " + bad.join("\n  - "));
  console.log("[OK] 数据指纹一致：version=" + pub.version + " / " + count + " 题 / manifest + " + shards.length + " 个分片");
}

/* 20261020：逐题分享封面必须齐全 —— q 页的 og:image 指向 assets/og/q/<id>.jpg，
   题库新增题后如果忘了重跑 tools/gen-og-images.py，线上分享卡片会 404。
   这里在构建时硬校验，缺一张就让部署失败（比线上才发现好）。

   ⚠️ 2026-12-07 改：原先「缺图时用 #1 封面占位 + 只告警」，实测这个善意兜底
   造成了更隐蔽的问题 —— 线上 168 道新题（id 2126–2293）的分享封面全是
   「Java 中 == 和 equals 的区别」那道题的图（og/q/2126.jpg 与 og/q/1.jpg 同 md5）。
   分享到微信/微博时卡片标题是甲题、配图是乙题，比 404 更难被发现，也更伤信任。
   与 manifest/shards/q 页/sitemap 不同（那四项由本脚本每次构建重新生成，
   天然不会漂移），**OG 封面是仓库里唯一不由构建产出的派生产物**。

   ⚠️ 2026-12-11 再改：硬失败守住了「不撒谎」，却**堵死了站点发布链路** ——
   js/cloud.js 的「发布题库」只推 published.json + version.json，浏览器跑不了
   Pillow、生成不了封面，于是编辑端一发新题，CI 就失败、整站停止更新，
   而且失败只体现在 GitHub Actions 里，页面上看不出任何异常。
   改成三段式：
     1) 先尝试本机自动补图（python tools/gen-og-images.py --missing）；
     2) 仍缺则**告警而非中止**，gen-share-pages 会把这些题的 og:image 退回
        站点通用封面 assets/og-cover.png —— 诚实、不阻塞上线；
     3) 绝不拿别的题的封面顶替（那才是真正要防的事）。
   想让 CI 自动补图，见 _probe/ci-cover-step.patch（需 GitHub Token 带 workflow 权限）。 */
function checkOgImages() {
  const pub = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "published.json"), "utf8"));
  const dir = path.join(ROOT, "assets", "og", "q");
  const missingNow = () => (pub.questions || []).filter(q => !fs.existsSync(path.join(dir, String(q.id) + ".jpg")));

  let missing = missingNow();
  if (missing.length) {
    /* 本机有 Pillow + 中文字体时直接补齐；CI 没有就静默跳过（不因缺依赖而失败） */
    for (const bin of ["python", "python3"]) {
      const r = spawnSync(bin, [path.join(HERE, "gen-og-images.py"), "--missing"], { stdio: "inherit" });
      if (r && r.status === 0) break;
    }
    missing = missingNow();
  }

  if (missing.length) {
    console.warn("[WARN] 缺少 " + missing.length + " 张题目分享封面（assets/og/q/<id>.jpg）。\n" +
      "  这些题的 og:image 会退回站点通用封面 assets/og-cover.png（不会用别的题的图冒充）。\n" +
      "  补齐：python tools/gen-og-images.py --missing   缺的题号示例：" +
      missing.slice(0, 10).map(q => q.id).join(", "));
    return;
  }
  console.log("[OK] 题目分享封面齐全：" + (pub.questions || []).length + " 张");
}

/* 20261020：清掉 q/c/p 里已经不在题库中的旧页（例如 q/1754~1774）。
   gen-share-pages 只覆盖有效题目，不会删旧文件；不清理会留下能打开、但 sitemap 不含的僵尸页。 */
function pruneStalePages() {
  const pub = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "published.json"), "utf8"));
  /* ⚠️ 2026-12-04 修：q/ 的「有效文件」必须把 removedQuestions 的跳转页也算进去。
     原本只认题库里的题号，于是 tools/merge-dup-questions.py --write-redirects
     生成的 42 个跳转页（q/4.html → q/929 …）会被这里当成僵尸页删掉 ——
     生成器跑完、下一次构建又清掉，跳转页因此从来没有真正上线过：
     42 个已删除题号的分享链接线上一直是裸 404（还带着指向真实题 404 的错误 canonical）。
     跳转页是「有意保留」的，不能按僵尸页清理。 */
  const qValid = new Set((pub.questions || []).map(x => String(x.id) + ".html"));
  const rm = pub.removedQuestions && typeof pub.removedQuestions === "object" ? pub.removedQuestions : {};
  for (const oldId of Object.keys(rm)) qValid.add(String(oldId) + ".html");
  const sets = [
    ["q", qValid],
    ["c", new Set((pub.categories || []).map(x => String(x.id) + ".html"))],
    ["p", new Set((pub.positions || []).map(x => String(x.id) + ".html"))],
  ];
  let removed = 0;
  for (const [dir, valid] of sets) {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) continue;
    for (const f of fs.readdirSync(full)) {
      if (!f.endsWith(".html")) continue;
      if (!valid.has(f)) { fs.unlinkSync(path.join(full, f)); removed += 1; }
    }
  }
  if (removed) console.log("[OK] 已清理 " + removed + " 个已不在题库中的旧静态页");
}

/* 写进 dist（不落仓库）：管理仪表盘读它展示「线上当前构建」的健康信息。 */
function writeBuildInfo() {
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
  const pub = read("data/published.json");
  const countHtml = (dir) => {
    const full = path.join(ROOT, dir);
    return fs.existsSync(full) ? fs.readdirSync(full).filter(n => n.endsWith(".html")).length : 0;
  };
  let sitemapEntries = 0;
  try { sitemapEntries = (fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").match(/<url>/g) || []).length; } catch (_) {}
  const info = {
    builtAt: new Date().toISOString(),
    version: pub.version,
    publishedAt: pub.publishedAt,
    count: (pub.questions || []).length,
    categories: (pub.categories || []).length,
    positions: (pub.positions || []).length,
    qPages: countHtml("q"),
    cPages: countHtml("c"),
    pPages: countHtml("p"),
    shards: fs.readdirSync(path.join(ROOT, "data", "shards")).filter(n => /^s\d+\.json$/.test(n)).length,
    sitemapEntries,
  };
  fs.mkdirSync(path.join(DIST, "data"), { recursive: true });
  fs.writeFileSync(path.join(DIST, "data", "build-info.json"), JSON.stringify(info, null, 2));
  console.log("[OK] build-info.json：version=" + info.version + " / q=" + info.qPages + " / sitemap=" + info.sitemapEntries);
}

function validateQuestionData() {
  const result = spawnSync(process.execPath, [path.join(HERE, "validate-question-data.mjs")], {
    cwd: ROOT,
    stdio: "inherit"
  });
  if (result.error) fail("无法启动 validate-question-data.mjs：" + result.error.message);
  if (result.status !== 0) fail("validate-question-data.mjs 退出码：" + result.status);
}

function walk(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) n += walk(p);
    else n += 1;
  }
  return n;
}

// ---------- 1) 校验 ----------
if (!fs.existsSync(WORKER_SRC)) fail("缺少 cloudflare/pages/_worker.js");
const missing = [];
for (const f of ROOT_FILES) {
  if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
}
for (const d of ROOT_DIRS) {
  if (!fs.existsSync(path.join(ROOT, d))) missing.push(d + "/");
}
if (missing.length) fail("缺少站点文件：" + missing.join(", "));

console.log("[OK] 源文件齐备（" + ROOT_FILES.length + " 个根文件 + " + ROOT_DIRS.length + " 个目录）");

if (CHECK_ONLY) {
  console.log("[OK] --check 模式，未写盘");
  process.exit(0);
}

// ---------- 2) 对齐数据分片 + 校验指纹 + 生成/清理分享页 ----------
assertPublicQuality(ROOT,{checkArtifacts:false});
syncDataShards();
assertPublicQuality(ROOT);
const aiPubKey=path.join(ROOT,"tools","ai-result-public-jwk.json");
if(!fs.existsSync(aiPubKey))fail("AI 正式验签公钥未由授权运营者安装；禁止发布未核验AI通道");
const aiReceipt=JSON.parse(fs.readFileSync(path.join(ROOT,"tools/public-quality-receipt.json"),"utf8"));
const aiRelease=JSON.parse(fs.readFileSync(path.join(ROOT,"release-info.json"),"utf8")).version;
const aiIndex=spawnSync(process.execPath,[path.join(HERE,"gen-ai-revision-index.cjs"),ROOT,ROOT,aiRelease,aiPubKey],{cwd:ROOT,stdio:"inherit"});
if(aiIndex.error||aiIndex.status!==0)fail("AI 正式题库版本索引生成失败");
// Anchor generation changes services.js; bundle after the final canonical data projection.
const qBundle=spawnSync(process.platform==="win32"?"python":"python3",[path.join(HERE,"bundle-js.py"),"--write"],{cwd:ROOT,stdio:"inherit"});
if(qBundle.error||qBundle.status!==0)fail("质量锚点与bundle同步失败");
checkDataConsistency();
removeStalePublicCovers(ROOT);
checkOgImages();
validateQuestionData();
generateSharePages();
pruneStalePages();

// ---------- 3) 清空并重建 dist ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// ---------- 4) 白名单拷贝 ----------
let files = 0;
for (const f of ROOT_FILES) {
  copyFile(path.join(ROOT, f), path.join(DIST, f));
  files += 1;
}
for (const d of ROOT_DIRS) {
  const src = path.join(ROOT, d);
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (excludePublicCopy(path.join(d,e.name))) continue;
    if (e.isFile()) {
      copyFile(path.join(src, e.name), path.join(DIST, d, e.name));
      files += 1;
    }
  }
  // q/ 下可能有子目录（正常情况下没有），兜底递归
  for (const sub of fs.readdirSync(src, { withFileTypes: true })) {
    if (excludePublicCopy(path.join(d,sub.name))) continue;
    if (sub.isDirectory()) {
      const subSrc = path.join(src, sub.name);
      const subDest = path.join(DIST, d, sub.name);
      fs.mkdirSync(subDest, { recursive: true });
      const cp = (from, to) => {
        for (const e of fs.readdirSync(from, { withFileTypes: true })) {
          const fp = path.join(from, e.name);
          const tp = path.join(to, e.name);
          if (excludePublicCopy(path.relative(ROOT,fp))) continue;
          if (e.isDirectory()) {
            fs.mkdirSync(tp, { recursive: true });
            cp(fp, tp);
          } else {
            fs.copyFileSync(fp, tp);
            files += 1;
          }
        }
      };
      cp(subSrc, subDest);
    }
  }
}

for(const rel of PRIVATE_BUILD_PATHS)if(fs.existsSync(path.join(DIST,rel)))fail("private backup path must never enter public output");
console.log("[OK] 私有备份路径未进入静态发布目录（仅检查路径）");
for(const f of BUNDLE_ONLY_SOURCES)if(!fs.existsSync(path.join(ROOT,f))||fs.existsSync(path.join(DIST,f)))fail("bundle-only AI source copy policy "+f);
console.log("[OK] verified bundle-only AI and CSS source files");

// Dedicated recorder boot: two small parallel assets, no global bundle or
// third-party dependency. Source modules remain editable; trim is loaded separately.
for (const [dest, inputs] of [
  ["js/recorder-runtime.js", ["js/theme.js","js/recorder-format.js","js/recorder-writer.js","js/recorder-region.js","js/screen-recorder.js"]],
  ["css/recorder-runtime.css", ["css/screen-recorder.css","css/recorder-tools.css","css/recorder-palettes.css","css/theme-menu.css"]]
]) {
  const separator = dest.endsWith(".js") ? "\n;\n" : "\n";
  const data=inputs.map(file=>fs.readFileSync(path.join(DIST,file),"utf8")).join(separator);
  fs.writeFileSync(path.join(DIST,dest),data);files+=1;
  console.log("[OK] recorder runtime "+dest+" "+Buffer.byteLength(data)+" B (not in homepage shell)");
}

// 部署环境按锁文件安装构建工具，依赖留在 tools/，不发布到站点。
const minifierDir = path.join(HERE, "minify");
if (!fs.existsSync(path.join(minifierDir, "node_modules", "terser", "package.json"))) {
  const install = spawnSync("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], {
    cwd: minifierDir, stdio: "inherit", shell: process.platform === "win32"
  });
  if (install.status !== 0) fail("无法安装脚本压缩工具，请在 tools/minify 运行 npm ci --ignore-scripts");
}
const { minifyBundles } = await import("./minify/bundles.mjs");
await minifyBundles(DIST);
if(fs.statSync(path.join(DIST,"js/bundle/bundle-core.js")).size>200*1024)fail("已校订题库core超过200KiB上线门槛");

// ---------- 5) 放置高级模式 Worker ----------
// Stamp the deployed Worker from the matching built document. Unknown / stale
// query parameters stay network-validated, and unversioned bookmarks stay fresh.
const recorderBuild=fs.readFileSync(path.join(DIST,"screen-recorder.html"),"utf8").match(/<meta name="iti-recorder-version" content="(\d{8}[a-z])">/);
const workerSource=fs.readFileSync(WORKER_SRC,"utf8");
if(!recorderBuild || !workerSource.includes('"__ITI_RECORDER_BUILD__"'))fail("缺少录屏页面版本，不能生成录屏缓存策略");
fs.writeFileSync(WORKER_DEST, workerSource.replace('"__ITI_RECORDER_BUILD__"',JSON.stringify(recorderBuild[1])));
files += 1;

// ---------- 6) 校验分片产物（2026-10-06性能优化） ----------
// data/manifest.json 与 data/shards/ 是分片加载的运行时依赖：
// 缺了不会崩（cloud.js 自动回退整包 published.json），但首屏优化直接失效。
// 所以这里显式提示，避免「以为上线了其实没生效」。
const manifestPath = path.join(DIST, "data", "manifest.json");
const shardDir = path.join(DIST, "data", "shards");
if (!fs.existsSync(manifestPath) || !fs.existsSync(shardDir)) {
  console.warn("[WARN] 分片产物缺失：data/manifest.json 或 data/shards/ 不在 dist/");
  console.warn("[WARN] 前端会自动回退整包 published.json（功能正常，但首屏慢）。");
  console.warn("[WARN] 修复：python tools/split-published.py --write");
} else {
  const shards = fs.readdirSync(shardDir).filter((n) => n.endsWith(".json"));
  const mSize = fs.statSync(manifestPath).size;
  console.log(
    "[OK] 分片产物就位：manifest.json " +
      (mSize / 1024).toFixed(0) +
      " KB + " +
      shards.length +
      " 个分片（首屏不再整包下载）"
  );
}

// ---------- 7) 自检：内部文件绝不能进 dist ----------
const FORBIDDEN = ["tools", "cloudflare", "netlify", "HANDOVER.md", "README.md", "netlify.toml", ".git"];
const leaked = FORBIDDEN.filter((n) => fs.existsSync(path.join(DIST, n)));
if (leaked.length) fail("dist/ 里出现内部文件：" + leaked.join(", "));

/* ---------- 8) 自检：sw.js 的 APP_SHELL 每一项都必须在 dist 里（2026-12-04 新增）----------
   为什么需要：offline.html 在仓库里存在、却因为漏进 ROOT_FILES 白名单而没进 dist，
   线上 404；而 sw.js 的 install 用 cache.addAll()（原子操作），一项 404 就让
   **整个 App Shell 一条都没预缓存**，且外层 catch 静默吞掉 —— 没有任何报错。
   这类「仓库有、dist 没有、线上 404、后果严重但完全静默」的漏配，
   靠人工 review 发现不了，必须在构建期硬校验。

   做法：把 sw.js 里 APP_SHELL 数组的字面量路径抽出来，逐个在 dist 里查。
   只校验以 "/" 开头且不是目录的条目；带 ?v= 的先剥掉查询串。
   注意 APP_SHELL 里列的是历史遗留的 7 个独立 CSS（实际页面只引用 bundle.css），
   那些文件在 dist 里同样存在（css/ 是整目录拷贝），所以不会误报。 */
(function checkAppShell() {
  let swText = "";
  try { swText = fs.readFileSync(path.join(DIST, "sw.js"), "utf8"); } catch (_) { return; }
  const m = swText.match(/const\s+APP_SHELL\s*=\s*\[([\s\S]*?)\];/);
  if (!m) { console.warn("[WARN] 未能从 sw.js 解析出 APP_SHELL，跳过预缓存清单校验"); return; }
  const entries = [];
  for (const raw of m[1].split(",")) {
    const s = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").trim();
    const lit = s.match(/^"([^"]+)"/);
    if (!lit) continue;
    const clean = lit[1].split("?")[0];
    if (clean === "/" || clean.endsWith("/")) continue;
    entries.push(clean);
  }
  const notInDist = entries.filter((p) => !fs.existsSync(path.join(DIST, p.replace(/^\//, ""))));
  if (notInDist.length) {
    fail(
      "sw.js 的 APP_SHELL 引用了 dist/ 里不存在的文件：" + notInDist.join(", ") +
      "\n  这些文件线上会 404，而 sw.js 的 cache.addAll() 是原子操作 ——" +
      "\n  一项失败就会导致整个 App Shell 全部不预缓存（PWA 离线失效）。" +
      "\n  修复：把文件加进本脚本的 ROOT_FILES / ROOT_DIRS 白名单。"
    );
  }
  // 按实际压缩后的发布文件生成指纹，升级时拒绝截断、混版或错误页响应。
  const hashes = {};
  for (const entry of entries.filter(p => p.startsWith("/js/bundle/") || p === "/css/bundle.css")) {
    hashes[entry] = createHash("sha256").update(fs.readFileSync(path.join(DIST, entry))).digest("hex");
  }
  const marker = "const SHELL_HASHES = {};";
  if (Object.keys(hashes).length !== 6 || !swText.includes(marker)) fail("离线关键资源指纹生成失败");
  fs.writeFileSync(path.join(DIST, "sw.js"), swText.replace(marker, "const SHELL_HASHES = " + JSON.stringify(hashes) + ";"));
  console.log("[OK] sw.js APP_SHELL 的 " + entries.length + " 个条目全部存在于 dist/");
})();

/* ---------- 9) 自检：manifest.json 引用的图标必须都在 dist 里（2026-12-06 新增）----------
   为什么需要：PWA 图标缺失是**浏览器静默拒绝**的 —— manifest 语法完全合法，
   但 Android Chrome 安装时会因「找不到 192/512 PNG」直接判定不合格，
   桌面端则表现为安装图标模糊或退回 favicon。没有任何报错提示。
   与第 8 步同属「仓库有、dist 没有、后果严重但完全静默」这一类漏配。

   做法：解析 manifest.json 的 icons[].src，跳过 data: URI（内联 SVG 无需文件），
   其余逐个在 dist 里查。同时校验 sizes 里声明的 PNG 尺寸与实际文件一致 ——
   尺寸对不上时 Chrome 同样会丢弃该图标。 */
(function checkManifestIcons() {
  const mf = path.join(DIST, "manifest.json");
  if (!fs.existsSync(mf)) { console.warn("[WARN] dist/ 无 manifest.json，跳过图标校验"); return; }
  let man;
  try { man = JSON.parse(fs.readFileSync(mf, "utf8")); } catch (e) {
    fail("manifest.json 不是合法 JSON：" + e.message);
  }
  const icons = Array.isArray(man.icons) ? man.icons : [];
  if (!icons.length) fail("manifest.json 的 icons 为空 —— PWA 无法安装（缺图标）。");

  const missing = [];
  const sizeMismatch = [];
  let checked = 0;
  for (const ic of icons) {
    const src = String(ic.src || "");
    if (!src || src.startsWith("data:")) continue;
    const rel = src.replace(/^\//, "").split("?")[0];
    const abs = path.join(DIST, rel);
    if (!fs.existsSync(abs)) { missing.push(src); continue; }
    checked++;
    // PNG 尺寸校验：读 IHDR 的宽高（第 16-24 字节）
    const declared = /^(\d+)x(\d+)$/.exec(String(ic.sizes || ""));
    if (declared && /\.png$/i.test(rel)) {
      try {
        const buf = fs.readFileSync(abs);
        const isPng = buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50;
        if (isPng) {
          const w = buf.readUInt32BE(16);
          const h = buf.readUInt32BE(20);
          if (w !== Number(declared[1]) || h !== Number(declared[2])) {
            sizeMismatch.push(`${src} 声明 ${ic.sizes} 实际 ${w}x${h}`);
          }
        }
      } catch (_) { /* 读不到就跳过，不阻断构建 */ }
    }
  }
  if (missing.length) {
    fail(
      "manifest.json 引用了 dist/ 里不存在的图标：" + missing.join(", ") +
      "\n  浏览器会静默判定 manifest 不合格，PWA 无法安装（无任何报错）。" +
      "\n  修复：确认文件已放进 assets/（assets 是整目录拷贝），或运行 python tools/gen-pwa-icons.py。"
    );
  }
  if (sizeMismatch.length) {
    fail(
      "manifest.json 声明的图标尺寸与实际文件不符：" + sizeMismatch.join("; ") +
      "\n  Chrome 会丢弃尺寸对不上的图标。"
    );
  }
  console.log("[OK] manifest.json 的 " + checked + " 个文件图标全部存在于 dist/ 且尺寸一致");
})();

emitPublicRouteData(ROOT,DIST);
writeBuildInfo();
const total = walk(DIST);
console.log("[OK] dist/ 已生成：" + total + " 个文件（拷贝计数 " + files + "）");
console.log("[OK] 内部目录未泄漏（tools/ cloudflare/ netlify/ HANDOVER.md README.md 均不在 dist）");
emitRelease(DIST, ROOT);
console.log("[OK] _worker.js 已就位于 dist 根（Pages 高级模式）");
