/* IT面试题库 Service Worker —— 离线可用（PWA）
 * 策略：
 *  - 同源静态资源（带版本号）：cache-first + 运行时补缓存
 *  - 导航请求（HTML）：network-first，离线时回退到缓存的 index.html（SPA 照常工作）
 *  - 跨域资源（jsdelivr CDN、百度统计、API worker）：不拦截，交由浏览器正常处理
 *  - echarts / xlsx 大库：缓存前校验 content-length，避免 SW 写入不完整响应后
 *    永远 cache-first 命中损坏脚本（用户表现为「全景图脚本加载失败：echarts」且 Ctrl+F5 无效）
 * 新版首页和关键资源全部就绪，才接管并清理旧缓存。
 */
const VERSION = "20261226c";
const STATIC_RELEASE = null;
const CONTENT_CACHE = "iti-content-v1";
const CACHE = "iti-pwa-v" + VERSION;
let recorderDocumentPending = null;
const SHELL_HASHES = {};
const HOME_TIMEOUT = 2500;
/* 大库完整性校验的「下限」字节数（2026-12-04 改）。
   ⚠️ 这里原本写的是「期望字节数」并做精确相等比较：
       "/vendor/xlsx.full.min.js": 881749
   但仓库与线上的实际文件是 **881727**（差 22 字节）。后果是死循环：
     · 命中缓存 → 长度不符 → 删缓存、回源重抓
     · 回源拿到 881727 → 仍不符 → `return net` **不写缓存**
   于是 xlsx 永远进不了缓存：Excel 导入/导出每次都要重下 881KB，离线永久不可用。
   echarts 的 1030855 恰好是对的，所以只有 xlsx 这一条中招，问题一直很隐蔽。

   改成「下限」语义（实际长度 ≥ 下限即视为完整）：
   截断/损坏的响应必然明显短于下限，而正常文件只要不小于它就放行。
   这样以后 vendor 文件被重新压缩、字节数小幅变化时，不会再整条失效。
   下限取实际值的 98%，留出一点余量。 */
const LARGE_ASSETS_MIN = {
  "/vendor/echarts.min.js": 1010238,   // 实际 1030855
  "/vendor/xlsx.full.min.js": 864093    // 实际 881727
};
function isScript(res) {
  return res && res.ok && /(?:javascript|ecmascript)/i.test(res.headers.get("content-type") || "");
}

const APP_SHELL = [
  "/", "/index.html",
  /* ⚠️ 2026-12-04 修：这里原本列着 7 个独立 CSS（variables / style / animations /
     responsive / loader / festival / home，合计约 148KB），但 index.html 早已改成
     只引用合并后的 /css/bundle.css —— 这 7 个文件页面一个都不再请求。
     后果：安装期白下 148KB 用不到的 CSS，而首屏真正需要的 bundle.css
     反而**不在预缓存清单里**（只能靠运行时 cache-first 兜底，离线首访可能缺样式）。
     现在只列实际引用的那一个。 */
  "/css/bundle.css?v=" + VERSION,
  "/data/tech-maps.json",
  /* 27 个源文件已合并为 4 个 bundle（tools/bundle-js.py 生成），
     预缓存清单同步换成这 4 个 —— 否则会去缓存一批 index.html 根本不再引用的文件，
     既浪费安装期带宽，又让离线清单名不副实。
     bundle-extra 虽然由加载器延迟加载，但也要缓存：离线时点进教程/指南同样要用。 */
  "/js/bundle/bundle-fast.js?v=" + VERSION,
  "/js/bundle/bundle-vendor.js?v=" + VERSION,
  "/js/bundle/bundle-core.js?v=" + VERSION,
  "/js/bundle/bundle-app.js?v=" + VERSION,
  "/js/bundle/bundle-extra.js?v=" + VERSION,
  /* vendor 的两个代码高亮主题 CSS 仍单独使用（不在 bundle 里） */
  "/vendor/github.min.css", "/vendor/github-dark.min.css",
  /* js/docs/*.js 与 docs-data.js 交给运行时缓存（见下方分支）：
     它们是按需加载的教程正文，合计约 547KB gzip，不进壳。
     js/docs-loader.js 已并入 bundle-app，此处无需单列。 */
  "/offline.html",
  /* data/seed.js 保留在预缓存清单里（2026-10-06 的取舍）：
     它已从 index.html 摘出、改成「走 seed 兜底时才动态加载」，所以**不在首屏关键路径上**；
     但 SW 安装发生在首屏渲染完之后，预缓存它不拖慢首屏。
     而如果这里也去掉，就会出现「联网访问过一次 → 之后离线打开 → 云端探测失败 →
     想走 seed 兜底却发现本地没这份文件」的死角，离线首访直接空库。
     两害相权，保留。 */
  "/data/seed.js?v=" + VERSION
];

function isHome(path) {
  return path === "/" || path === "/index.html";
}

async function validShell(path, res) {
  if (!res || res.status !== 200) return false;
  const type = res.headers.get("content-type") || "";
  if (isHome(path)) {
    if (!type.includes("text/html")) return false;
    const html = await res.clone().text();
    return html.includes('window.PAGE_VER = "' + VERSION + '"') && html.includes("</html>");
  }
  if (path.endsWith(".js") && !isScript(res)) return false;
  if (path.endsWith(".css") && !type.includes("text/css")) return false;
  if (!SHELL_HASHES[path]) return true;
  const digest = await crypto.subtle.digest("SHA-256", await res.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("") === SHELL_HASHES[path];
}

async function cacheShell(cache, key) {
  const path = key.split("?")[0];
  if (await validShell(path, await cache.match(key))) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(key, { cache: key.includes("?v=") ? "no-cache" : "reload", signal: ctrl.signal });
    if (!await validShell(path, res)) throw new Error(key);
    await cache.put(key, res);
  } finally { clearTimeout(timer); }
}

async function digestFor(b) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
}
async function verifiedAsset(res,h,p,e){
  if(!res?.ok)return false;
  const type=res.headers.get("content-type")||"";
  if(p.endsWith(".js")&&!/(javascript|ecmascript)/i.test(type)||p.endsWith(".css")&&!type.includes("text/css")||p.endsWith(".html")&&!type.includes("text/html")||p.endsWith(".json")&&!type.includes("json"))return false;
  const b=await res.clone().arrayBuffer();
  return (!e||e.bytes===b.byteLength)&&await digestFor(b)===h;
}
async function contentAsset(req,url){
  const h=url.searchParams.get("h"),p=url.pathname;
  if(!/^[a-f0-9]{64}$/.test(h||"")||url.searchParams.getAll("h").length!==1||
    !/^\/(?:js\/(?:bundle\/|docs\/)?[a-zA-Z0-9._-]+\.js|css\/[a-zA-Z0-9._-]+\.css|vendor\/[a-zA-Z0-9._-]+\.(?:js|css)|data\/(?:seed\.js|tech-maps\.json)|offline\.html)$/.test(p))return Response.error();
  const key=url.origin+p+"?h="+h,cache=await caches.open(CONTENT_CACHE);
  let hit=await cache.match(key)||await caches.match(key);
  if(!hit&&STATIC_RELEASE?.assets[p]?.sha256===h){
    for(const u of [p+"?v="+STATIC_RELEASE.previous,p]){let old=await caches.match(u);if(await verifiedAsset(old,h,p,STATIC_RELEASE.assets[p])){hit=old;break;}}
  }
  if(await verifiedAsset(hit,h,p)){await cache.put(key,hit.clone());return hit;}
  if(hit)await cache.delete(key);
  try{
    const net=await fetch(req,{cache:url.searchParams.has("r")?"reload":"default"});
    if(!await verifiedAsset(net,h,p))return new Response("asset integrity check failed",{status:502,headers:{"content-type":"text/plain"}});
    await cache.put(key,net.clone());return net;
  }catch(_){return Response.error();}
}
async function fillShell(){
 const cache=await caches.open(CACHE);
 if(STATIC_RELEASE){
  const root=await fetch("/",{cache:"no-store"});
  if(!await validShell("/",root))throw Error("release HTML not ready");
  if(!await verifiedAsset(root,STATIC_RELEASE.documents["/index.html"].sha256,"/index.html",STATIC_RELEASE.documents["/index.html"]))throw Error("release HTML hash mismatch");
  await cache.put("/",root.clone());await cache.put("/index.html",root.clone());
  const results=await Promise.allSettled(STATIC_RELEASE.essentials.map(async p=>{
    const u=new URL(p+"?h="+STATIC_RELEASE.assets[p].sha256,self.location.origin);
    const r=await contentAsset(new Request(u,{credentials:"same-origin"}),u);
    if(!r.ok)throw Error(p);
    if(p==="/offline.html")await cache.put(p,r.clone());
  }));
  if(results.some((r,i)=>r.status==="rejected"&&/^(?:\/js\/bundle\/|\/css\/bundle)/.test(STATIC_RELEASE.essentials[i])))throw Error("offline shell incomplete");
  return;
 }
 // Source-tree development fixture (formal build always injects STATIC_RELEASE).
 const results=await Promise.allSettled(APP_SHELL.map(key=>cacheShell(cache,key)));
 if(results.some((r,i)=>r.status==="rejected"&&/^(?:\/js\/bundle\/|\/css\/bundle)/.test(APP_SHELL[i])))throw Error("shell incomplete");
}
self.addEventListener("install", event => {
 event.waitUntil((async()=>{
  // A new worker is compatible with old, hash-addressed tabs. Do not download
  // an update behind the user's back; fresh PWA installs still prepare offline.
  if(!self.registration.active)await fillShell();
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 // Old release caches and content hashes stay intact, including active old tabs.
 event.waitUntil(self.clients.claim());
});
/* 调试入口：postMessage({type:"CLEAR_CACHE"}) 清空当前 SW 缓存（包含损坏响应） */
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    /* 页面点「有新版本，点击刷新」时请求立即接管 */
    self.skipWaiting();
    return;
  }
  if (event.data && event.data.type === "CLEAR_CACHE") {
    event.waitUntil((async () => {
      await caches.delete(CACHE);
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
      try { await self.registration.update(); } catch (_) {}
      if (event.source && event.source.postMessage) event.source.postMessage({ type: "CLEAR_CACHE_DONE" });
    })());
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // 跨域（CDN / 统计 / 帐号 API）不拦截
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/api/visit-regions" || url.pathname === "/release-manifest.json" || url.pathname === "/sw.js" || url.searchParams.has("iti_prepare")) return;
  if(url.searchParams.has("h")){event.respondWith(contentAsset(req,url));return;}
  // Update application explicitly requests a validated staged page. This is a
  // per-navigation handoff, never a broadcast reload or mixed-generation data.
  if(req.mode==="navigate"&&url.searchParams.has("iti_update")&&!/^\/tools\/screen-recorder\/?$/.test(url.pathname)){
   event.respondWith((async()=>{
    const v=url.searchParams.get("iti_update");
    if(/^\d{8}[a-z]$/.test(v||"")){
     const c=await caches.open("iti-staged-"+v),doc=await c.match("/index.html"),mr=await c.match("/release-manifest.json");
     try{const m=await mr?.json();if(m?.version===v&&await verifiedAsset(doc,m.documents["/index.html"].sha256,"/index.html",m.documents["/index.html"])&&(await doc.clone().text()).includes('window.PAGE_VER = "'+v+'"'))return doc;}catch(_){}
    }
    try{return await fetch(req,{cache:"reload"});}catch(_){return (await caches.match("/index.html"))||Response.error();}
   })());return;
  }
  // Large local AI models use ordinary HTTP caching; never pre-cache or retain in CacheStorage.
  if (url.pathname.startsWith("/vendor/video-ai/")) return;

  if (/^\/tools\/screen-recorder\/?$/.test(url.pathname) &&
      (req.mode === "navigate" || url.searchParams.has("v"))) {
    // New-version links must not be answered by an old worker's cache.
    if (url.searchParams.get("resetCache") === "1" ||
        (url.searchParams.has("v") && url.searchParams.get("v") !== VERSION)) return;
    const navigate=req.mode==="navigate";
    event.respondWith((async () => {
      const cache = await caches.open(CACHE).catch(() => null), key="/tools/screen-recorder";
      const valid = async res => !!res && res.ok &&
        (res.headers.get("content-type") || "").includes("text/html") &&
        (res.headers.get("permissions-policy") || "").includes("display-capture=(self)") &&
        (res.headers.get("permissions-policy") || "").includes("microphone=(self)") &&
        (res.headers.get("permissions-policy") || "").includes("camera=()") &&
        (res.headers.get("content-security-policy") || "").includes("connect-src 'none'") &&
        (await res.clone().text()).includes('<meta name="iti-recorder-version" content="' + VERSION + '">');
      const hit=cache&&await cache.match(key).catch(()=>null);
      const net=()=>{
        // Reuse a pending warm-page request if a click arrives before it finishes.
        if(!recorderDocumentPending){
          recorderDocumentPending=(async()=>{
            // Exact version may reuse the freshly warmed HTTP response even when
            // the SW only took control between prefetch and the actual click.
            const exact=url.search==="?v="+VERSION;
            const res=await fetch(req,{cache:exact?"default":"no-cache"});
            if(cache&&await valid(res))event.waitUntil(cache.put(key,res.clone()).catch(()=>{}));
            return res;
          })().finally(()=>{recorderDocumentPending=null;});
        }
        return recorderDocumentPending.then(res=>res.clone());
      };
      if(await valid(hit)){
        if(navigate)event.waitUntil(net().catch(()=>{}));
        return hit;
      }
      try{return await net();}
      catch(_){return navigate&&cache&&await cache.match("/offline.html")||Response.error();}
    })());
    return;
  }
  if (req.mode === "navigate") {
    if (url.searchParams.get("resetCache") === "1") return;
    const home = isHome(url.pathname);
    const current = caches.open(CACHE).catch(() => null);
    const offline = current.then(async cache => {
      if (!cache) return null;
      for (const key of ["/", "/index.html"]) {
        const hit = await cache.match(key);
        if (await validShell(key, hit)) return hit;
      }
      // A failed update must leave the last complete page usable offline.
      for(const name of (await caches.keys()).filter(k=>k.startsWith("iti-pwa-v")).sort().reverse()){
        const other=await caches.open(name),hit=await other.match("/index.html");
        if(hit?.ok&&(hit.headers.get("content-type")||"").includes("text/html")&&(await hit.clone().text()).includes("window.PAGE_VER"))return hit;
      }
      return null;
    }).catch(() => null);
    // 竞争的是完整 HTML（含响应体）。慢请求后台完成后，只能更新同版本首页。
    let write;
    const network = (async () => {
      const res = await fetch(req, { cache: "reload" });
      if (home && await validShell(url.pathname, res)) {
        const cache = await current;
        if (cache) {
          write = Promise.all(["/", "/index.html"].map(key => cache.put(key, res.clone()))).catch(() => {});
        }
      }
      return res;
    })().catch(() => null);
    event.waitUntil(network.then(() => write));
    event.respondWith((async () => {
      let timer;
      try {
        const slow = home && new Promise(resolve => {
          timer = setTimeout(() => resolve(offline), HOME_TIMEOUT);
        });
        const response = home ? await Promise.race([network, slow]) : await network;
        if (response && (!home || response.status < 500)) return response;
        const fallback = (await offline) || (await network);
        if (fallback) return fallback;
        const cache = await current;
        return (cache && await cache.match("/offline.html")) || Response.error();
      } finally { clearTimeout(timer); }
    })());
    return;
  }

  /* 远程 API 入口配置：必须 network-first。
     同源资源默认是 cache-first，若把 api-endpoints.json 缓存住，
     "改一份 JSON 就能全量切换后端入口" 的应急通道会失效。 */
  if (url.pathname.endsWith('/api-endpoints.json')) {
    event.respondWith((async () => {
      try { return await fetch(req, { cache: 'reload' }); }
      catch (_) { return (await caches.match(req)) || Response.error(); }
    })());
    return;
  }

  /* 题库数据文件：network-first（2026-10-06 改用「边缘友好」写法）。
   ⚠️ 这里曾长期写着 fetch(req, { cache: "reload" }) —— reload 会同时击穿
   **浏览器缓存与 Cloudflare 边缘缓存**，导致 /data/published.json 的
   cf-cache-status 恒为 DYNAMIC：每一个访客请求都真的回源计算，
   实测 TTFB 1.1～6 秒（国内还全部命中 LAX 洛杉矶机房），首屏极慢。

   改成"普通的no-cache 语义"后：
     · no-cache = 每次都校验（发版能生效），但**允许边缘用缓存响应**（校验走 304，不回源）；
     · 指纹没变 → 上层cloud.js 直接跳过全量下载，本来就不该发这个请求；
     · 指纹变了/缺失 → 发一次 no-cache 请求，边缘命中则 304、miss 才回源。
   配合 _worker.js 给 /data/*.json（不带 ?v= 的）下发的 s-maxage，热门访客几乎不再回源。 */
  const isDataJson = url.pathname === "/data/version.json" ||
    url.pathname === "/data/published.json" ||
    url.pathname === "/data/manifest.json" ||
    url.pathname.startsWith("/data/shards/");
  if (isDataJson) {
    event.respondWith((async () => {
      try {
        /* cache: "no-cache" 而非 "reload"：前者仍会走协商缓存（304），
           后者才是硬性绕过所有缓存、强制回源。 */
        const net = await fetch(req, { cache: "no-cache" });
        /* 离线兜底：缓存最近一份好数据。
           version.json 永不缓存 —— 它是「要不要重新下载」的判据，必须实时，
           一旦被缓存就会一直误判成「没更新」。
           published / manifest / shards 都缓存：离线时仍能看题库与答案。
           （2026-10-07 修正：原先只缓存 published.json，导致离线打开题目拿不到分片。） */
        if (net && net.ok && url.pathname !== "/data/version.json") {
          const cache = await caches.open(CACHE);
          cache.put(req, net.clone()).catch(() => {});
        }
        return net;
      } catch (_) {
        /* 离线：version.json 失败让上层走全量兜底；published.json 回退最近缓存 */
        return (await caches.match(req)) || Response.error();
      }
    })());
    return;
  }

  /* ⚠️ 这里原本还有一段「分片 cache-first」的分支，2026-10-07 删掉了：
     上面 isDataJson 的判定里已经包含 `/data/shards/`（走 network-first），
     所以那段代码永远执行不到 —— 是死代码。
     更要紧的是它的存在会误导人以为分片走的是 cache-first：
     分片 URL **不带版本号**，若真按 cache-first 走，题库更新后用户会一直拿到旧答案。
     现在分片统一由上面的 network-first 处理（内容始终新鲜），
     同时在那里做了离线缓存兜底。 */

  /* 文档方向数据（2026-10-06）：从 APP_SHELL 移到运行时缓存。
   这 7 个文件合计约 547KB gzip，占首屏总量一半以上，改由 js/docs-loader.js
   在空闲时预热 / 点进教程页时按需加载。走 cache-first：
   进过一次技术教程页后即长期缓存，离线照常可看。 */
  if (url.pathname === "/js/docs-data.js" || url.pathname.indexOf("/js/docs/") === 0) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const net = await fetch(req);
        if (net && net.ok) {
          const cache = await caches.open(CACHE);
          cache.put(req, net.clone()).catch(() => {});
        }
        return net;
      } catch (_) {
        return Response.error();
      }
    })());
    return;
  }

  // 重试与普通请求共享同版本缓存。失效的 HTML 响应不能当作脚本保存。
  if ((url.pathname.startsWith("/js/") || url.pathname.startsWith("/vendor/")) &&
      url.pathname.endsWith(".js") && !LARGE_ASSETS_MIN[url.pathname] &&
      url.searchParams.get("v") === VERSION) {
    event.respondWith((async () => {
      const key = url.origin + url.pathname + "?v=" + VERSION;
      const cache = await caches.open(CACHE).catch(() => null);
      const hit = cache && await cache.match(key).catch(() => null);
      if (isScript(hit) && !url.searchParams.has("r")) return hit;
      try {
        const res = await fetch(req);
        if (!isScript(res)) return isScript(hit) ? hit : res;
        if (cache) {
          const write = cache.put(key, res.clone()).catch(() => {});
          event.waitUntil(write);
        }
        return res;
      } catch (_) {
        return isScript(hit) ? hit : Response.error();
      }
    })());
    return;
  }

  // 同源静态资源：cache-first + 运行时补缓存
  event.respondWith((async () => {
    const cached = await caches.match(req);
    /* 大库损坏缓存自愈：缓存存在但明显被截断（短于下限），丢弃缓存回源重抓 */
    if (cached) {
      const minLen = LARGE_ASSETS_MIN[url.pathname];
      if (minLen && cached.headers) {
        const len = Number(cached.headers.get("content-length") || 0);
        if (len && len < minLen) {
          try { const cache = await caches.open(CACHE); await cache.delete(req); } catch (_) {}
        } else {
          return cached;
        }
      } else {
        return cached;
      }
    }
    try {
      const net = await fetch(req);
      if (net && net.ok) {
        /* 校验大库字节数：明显被截断（短于下限）的响应不写入缓存 */
        const minLen = LARGE_ASSETS_MIN[url.pathname];
        if (minLen) {
          const len = Number(net.headers.get("content-length") || 0);
          if (len && len < minLen) return net;
        }
        const cache = await caches.open(CACHE);
        cache.put(req, net.clone()).catch(() => {});
      }
      return net;
    } catch (_) {
      return cached || Response.error();
    }
  })());
});
