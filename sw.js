/* IT面试题库 Service Worker —— 离线可用（PWA）
 * 策略：
 *  - 同源静态资源（带版本号）：cache-first + 运行时补缓存
 *  - 导航请求（HTML）：network-first，离线时回退到缓存的 index.html（SPA 照常工作）
 *  - 跨域资源（jsdelivr CDN、百度统计、API worker）：不拦截，交由浏览器正常处理
 *  - echarts / xlsx 大库：缓存前校验 content-length，避免 SW 写入不完整响应后
 *    永远 cache-first 命中损坏脚本（用户表现为「全景图脚本加载失败：echarts」且 Ctrl+F5 无效）
 * 新版显式应用后提升已验首页；旧缓存保留，活动页面不自动刷新。
 */
const VERSION = "20270102f";
const STATIC_RELEASE = null;
const CONTENT_CACHE = "iti-content-v1";
const CACHE = "iti-pwa-v" + VERSION;
const APPLIED_CACHE = "iti-applied-shell-v2";
const APPLIED_KEY = "/__iti_applied_release_v2";
const PRIVACY_FLOOR = "20261226c";
const safeRelease = v => typeof v==="string"&&/^\d{8}[a-z]$/.test(v)&&v>=PRIVACY_FLOOR;
let recorderDocumentPending = null, offlinePrimePending = null, lightPrimePending = null;
const hashInflight = new Map();
const OFFLINE_READY_KEY = "/__iti_offline_ready_v1";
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
function isAppPath(p){
 return /^\/(?:index\.html|interview|learn|ai|tools(?:\/(?:qingjian|cleanaway|software|lenomusic|json|base64|url|timestamp|text|html-runner|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?|updates|home|about|help|category(?:\/[^/]+)?|position(?:\/[^/]+)?|roadmap(?:\/[^/]+)?|questions|question(?:\/[^/]+)?|quiz|favorites|history|feedback|practice(?:\/interviews)?|review|random|mock|panorama|submit|me(?:\/submissions)?|account|admin(?:\/.*)?|docs(?:\/.*)?)?\/?$/.test(p);
}
const validDocumentEntry=e=>e&&/^[a-f0-9]{64}$/.test(e.sha256||"")&&Number.isSafeInteger(e.bytes)&&e.bytes>0&&e.bytes<2*1024*1024;
async function verifiedDocument(doc,v,e){
 return safeRelease(v)&&validDocumentEntry(e)&&await verifiedAsset(doc,e.sha256,"/index.html",e)&&
   (await doc.clone().text()).includes('window.PAGE_VER = "'+v+'"');
}
// Bounded fetch including body integrity verification. A stalled response body
// cannot leave an emergency navigation or alternate source pending indefinitely.
async function checkedFetch(input,options,check,ms=12000){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
 try{const r=await fetch(input,{...options,signal:c.signal});return await check(r);}
 catch(_){return null;}finally{clearTimeout(t);}
}
async function networkManifest(){
 return checkedFetch("/release-manifest.json",{cache:"no-store",credentials:"same-origin",priority:"low"},async r=>{
  if(!r.ok)return null;const m=await r.json();
  return m?.schema===1&&safeRelease(m.version)&&validDocumentEntry(m.documents?.["/index.html"])?m:null;
 },5000);
}
async function verifiedCarrierHTML(r,v,e,u){
 // Never trust a carrier with an unexpected origin, type, redirect, length or
 // digest. This is raw published bytes, not a DOM/HTML sanitizer.
 if(!safeRelease(v)||!validDocumentEntry(e)||e.bytes>=2*1024*1024||!r||r.status!==200||r.redirected||
   r.url!==new URL(u,self.location.origin).href||!/^application\/octet-stream(?:\s*;|$)/i.test(r.headers.get("content-type")||""))return null;
 const headers=new Headers({"content-type":"text/html; charset=utf-8","cache-control":"no-store, no-transform"});
 for(const k of ["content-security-policy","permissions-policy","x-content-type-options","x-frame-options","referrer-policy","strict-transport-security"]){
  const value=r.headers.get(k);if(!value)return null;headers.set(k,value);
 }
 const rules=headers.get("content-security-policy").split(";").map(s=>s.trim().split(/\s+/)).filter(a=>a[0]).map(([k,...v])=>[k.toLowerCase(),v]);
 const d=new Map(rules);
 if(d.size!==rules.length)return null;
 const only=(k,...allowed)=>d.get(k)?.length===1&&allowed.includes(d.get(k)[0]);
 const script=d.get("script-src")||[],allowed=["'self'","'unsafe-inline'","https://challenges.cloudflare.com","https://cdn.jsdelivr.net"];
 const permissions=headers.get("permissions-policy");
 if(headers.get("x-content-type-options").toLowerCase()!=="nosniff"||
   !/^(?:SAMEORIGIN|DENY)$/i.test(headers.get("x-frame-options"))||
   !only("default-src","'self'","'none'")||!only("object-src","'none'")||!only("base-uri","'self'","'none'")||
   !only("form-action","'self'","'none'")||!only("frame-ancestors","'self'","'none'")||!script.includes("'self'")||script.some(x=>!allowed.includes(x))||
   ["script-src-elem","script-src-attr"].some(k=>d.has(k)&&d.get(k).some(x=>!allowed.includes(x)&&x!=="'none'"))||
   !["strict-origin-when-cross-origin","strict-origin","same-origin","no-referrer"].includes(headers.get("referrer-policy"))||
   !["camera","microphone","display-capture"].every(k=>new RegExp("(?:^|,\\s*)"+k+"=\\(\\)").test(permissions)))return null;
 const baseline="default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://loremflickr.com; font-src 'self' data:; media-src 'self' blob:; connect-src 'self' https:; frame-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
 if(headers.get("content-security-policy")!==baseline)headers.append("content-security-policy",baseline);
 const reader=r.body?.getReader();if(!reader)return null;
 try{
  const bytes=new Uint8Array(e.bytes);let n=0;
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if(!value||n+value.byteLength>bytes.byteLength){reader.cancel().catch(()=>{});return null;}
   bytes.set(value,n);n+=value.byteLength;
  }
  if(n!==bytes.byteLength||await digestFor(bytes)!==e.sha256||
    !new TextDecoder("utf-8",{fatal:true}).decode(bytes).includes('window.PAGE_VER = "'+v+'"'))return null;
  // Fresh response, decoded bytes, no carrier Content-Disposition, old
  // Content-Encoding/Length, cookies, redirects, or validators.
  return new Response(bytes,{status:200,headers});
 }catch(_){return null;}finally{try{reader.releaseLock();}catch(_){}}
}
async function exactOriginDocument(v,e){
 if(!safeRelease(v)||!validDocumentEntry(e))return null;
 const base="/?iti_prepare="+encodeURIComponent(v)+"&iti_doc="+e.sha256;
 const u=base+"&iti_format=bytes";
 let unsupported=false;
 const restored=await checkedFetch(u,{cache:"no-store",credentials:"same-origin",redirect:"error"},async r=>{
  // Only an old server without the new route may use the previous exact
  // HTML representation. It still has to pass the full formal digest.
  if(r.status===404){unsupported=true;return null;}return verifiedCarrierHTML(r,v,e,u);
 },6500);
 if(restored||!unsupported)return restored;
 return checkedFetch(base,{cache:"no-store",credentials:"same-origin",redirect:"error"},async r=>await verifiedDocument(r,v,e)?r:null,4500);
}
async function verifiedNetworkApp(doc){
 // A successful HTTP status is not proof of which release an edge/cache sent.
 // Prefer the exact installed formal document. A newer origin release is accepted
 // only against its network-only manifest; never recreate a pre-floor legacy shell.
 if(!STATIC_RELEASE)return doc?.ok?{version:VERSION,entry:null}:null;
 if(!doc?.ok||!/^text\/html\b/i.test(doc.headers.get("content-type")||""))return null;
 const html=await doc.clone().text();
 const v=html.match(/window\.PAGE_VER\s*=\s*"(\d{8}[a-z])"/)?.[1];
 if(!safeRelease(v)||v<VERSION)return null;
 if(v===VERSION){const e=STATIC_RELEASE.documents["/index.html"];return await verifiedDocument(doc,v,e)?{version:v,entry:e}:null;}
 const m=await networkManifest(),e=m?.documents?.["/index.html"];
 return m?.version===v&&await verifiedDocument(doc,v,e)?{version:v,entry:e}:null;
}
// A failed navigation is isolated from application code. Only this short, nonced
// reconnect controller may run. No user or release data is interpolated into it.
function safeUnavailable(path="/"){
 let route="/";try{if(isAppPath(path)){const u=new URL(path,self.location.origin);if(u.origin===self.location.origin)route=u.pathname;}}catch(_){}
 const href=(route+"?iti_recover=1").replace(/[&"<>]/g,c=>({"&":"&amp;",'"':"&quot;","<":"&lt;",">":"&gt;"})[c]);
 const nonce=crypto.randomUUID().replaceAll("-","");
 const body=`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>重新连接 · IT智汇</title><style nonce="${nonce}">
 *{box-sizing:border-box}body{background:#f4f7fb;color:#152e4c;margin:0;padding:20px;min-height:100vh;min-height:100svh;display:grid;place-items:center;font:16px/1.65 system-ui,sans-serif}
 main{width:min(100%,440px);padding:clamp(22px,6vw,36px);border:1px solid #dce4f1;border-radius:20px;background:white;box-shadow:0 16px 50px #1731540d}
 b,a{color:#1553bf}h1{font-size:23px;margin:16px 0 6px}p{margin:0 0 14px}small{display:block;color:#536580}
 a{display:inline-block;padding:8px 0;text-underline-offset:4px}.primary{background:#185bd5;color:#fff;font-weight:600;text-align:center;padding:12px 16px;border-radius:10px;text-decoration:none;width:100%;margin:22px 0 8px}
 nav{display:flex;gap:6px 16px;flex-wrap:wrap;font-size:14px}a:focus-visible{outline:3px solid #d88700;outline-offset:3px}
 @media(prefers-color-scheme:dark){body{background:#0c1422;color:#edf4ff}main{background:#17253a;border-color:#324964}small{color:#bacce2}b,a{color:#93c4ff}}
 </style></head><body>
 <main><b>IT智汇</b><h1>暂时无法打开页面</h1>
 <p id="note" role="status">页面未能通过加载检查，请重新连接。</p>
 <small>学习记录、草稿和本机设置都已保留，无需清空浏览器数据。</small>
 <a class="primary" id="retry" href="${href}">重新连接当前页面（保留资料）</a>
 <nav><a href="/?iti_recover=1">重新连接首页</a><a href="/learn?iti_recover=1">IT 学习</a><a href="/interview?iti_recover=1">IT 面试</a><a href="/tools?iti_recover=1">IT 工具</a></nav></main>
 <script nonce="${nonce}">
 (function(){
  const note=document.getElementById("note"),retry=document.getElementById("retry");
  const url=new URL(location.href);
  if((url.search||url.hash)&&!url.searchParams.has("iti_update")&&!url.searchParams.has("iti_resume")){
   url.searchParams.set("iti_recover","1");retry.href=url.href;
  }
  let timer,leaving=false;
  function stop(){clearTimeout(timer);leaving=true;}
  function show(){
   clearTimeout(timer);
   if(leaving)return;
   if(!navigator.onLine){note.textContent="网络连接已中断。网络恢复后将自动重试。";return;}
   note.textContent="暂时无法取得完整页面。可稍后重试，或从下方入口继续。";
   if(history.state?.itiReconnectOnce)return;
   note.textContent="连接暂时不稳定，几秒后将自动重试。";
   timer=setTimeout(()=>{
    if(leaving||!navigator.onLine)return;
    try{history.replaceState({...history.state,itiReconnectOnce:true},"");}catch(_){note.textContent="请点击下方按钮重新连接。";return;}
    stop();location.reload();
   },4000);
  }
  document.addEventListener("click",e=>{if(e.target.closest("a")&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)stop();});
  addEventListener("pagehide",stop);
  addEventListener("offline",show);
  addEventListener("online",()=>{if(!leaving){try{history.replaceState({...history.state,itiReconnectOnce:false},"");}catch(_){}show();}});
  show();
 })();
 </script></body></html>`;
 return new Response(body,{status:503,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store, no-transform","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'" }});
}

// The installed worker already knows the exact hash for its own release.
// A failure fetching the live manifest shouldn't make those bytes unreachable.
// Never use an older network version than the applied release, never activate a stage.
async function recoveryDocument(active){
 const m=await networkManifest();
 const floor=active?.meta.version>VERSION?active.meta.version:VERSION;
 const v=m&&m.version>=floor?m.version:floor;
 const e=v===VERSION?STATIC_RELEASE.documents["/index.html"]:v===active?.meta.version?active.meta.entry:m?.documents?.["/index.html"];
 if(!validDocumentEntry(e))return null;
 const doc=await exactOriginDocument(v,e);
 if(!doc)return null;
 if(v===VERSION||v===active?.meta.version)try{await putApplicationDocument(v,doc,e);}catch(_){}
 return doc;
}
async function checkedOfflinePage(cache){
 const r=cache&&await cache.match("/offline.html").catch(()=>null),e=STATIC_RELEASE?.assets?.["/offline.html"];
 if(!STATIC_RELEASE)return r||null;
 return e&&await verifiedAsset(r,e.sha256,"/offline.html",e)?r:null;
}
function retiredRequest(url){
 const p=url.pathname,h=url.searchParams.get("h"),v=url.searchParams.get("v");
 if(Object.entries(STATIC_RELEASE?.retired||{}).some(([rv,files])=>files[p]&&((h&&files[p].sha256===h)||(!h&&v===rv))))return true;
 // Older pre-hash startup scripts can resurrect the withdrawn layout/contact
 // from CacheStorage after a new controller takes over. Do not serve those old
 // entrypoints again; leave active document memory and recorder resources alone.
 return /^\d{8}[a-z]$/.test(v||"")&&v<PRIVACY_FLOOR&&
  ["/js/app.js","/js/hub.js","/js/learn-hub.js","/js/fast-hub.js","/js/bundle/bundle-fast.js","/js/bundle/bundle-app.js"].includes(p);
}
async function stageDocument(v){
 if(!safeRelease(v))return null;
 try{
  const c=await caches.open("iti-staged-"+v),doc=await c.match("/index.html"),mr=await c.match("/release-manifest.json"),m=await mr?.json();
  const e=m?.documents?.["/index.html"];
  return m?.version===v&&await verifiedDocument(doc,v,e)?{doc,entry:e,version:v,protocol:m.activationProtocol||0}:null;
 }catch(_){return null;}
}
async function cachedFormalDocument(v,e,{includeConfirmedStage=false,repair=false}={}){
 if(!safeRelease(v)||!validDocumentEntry(e))return null;
 try{
  const c=await caches.open("iti-pwa-v"+v);
  for(const key of ["/index.html","/"]){
   const doc=await c.match(key).catch(()=>null);
   if(await verifiedDocument(doc,v,e).catch(()=>false)){
    if(repair&&key!=="/index.html")try{await putApplicationDocument(v,doc,e);}catch(_){}
    return doc;
   }
  }
  // Staged bytes are eligible only for this already-confirmed pointer's EXACT
  // version/digest. Do not read stage metadata as authority or promote any
  // unrelated staged release, even when its own manifest says it is valid.
  if(includeConfirmedStage){
   const doc=await (await caches.open("iti-staged-"+v)).match("/index.html");
   if(await verifiedDocument(doc,v,e)){
    if(repair)try{await putApplicationDocument(v,doc,e);}catch(_){}
    return doc;
   }
  }
 }catch(_){}
 return null;
}
async function readApplied(){
 try{
  const a=await caches.open(APPLIED_CACHE);
  for(let attempt=0;attempt<2;attempt++){
   const meta=await (await a.match(APPLIED_KEY))?.json();
   if(!meta||!safeRelease(meta.version)||!validDocumentEntry(meta.entry))return null;
   let doc=await cachedFormalDocument(meta.version,meta.entry,{includeConfirmedStage:true,repair:true});
   // The origin retains only the current and immediate predecessor assets.
   // A still older applied HTML is useful only while its exact critical light
   // resources survive locally; otherwise it would strand users on retired
   // hash URLs. Re-enter recovery without changing the confirmed pointer.
   if(doc&&STATIC_RELEASE?.previous&&meta.version<STATIC_RELEASE.previous&&!await readyRecoveryShell(doc,meta.version))doc=null;
   const after=await (await a.match(APPLIED_KEY))?.json();
   if(after?.version===meta.version&&after?.entry?.sha256===meta.entry.sha256&&after?.entry?.bytes===meta.entry.bytes)return {meta,doc};
  }
 }catch(_){}
 return null;
}
async function putApplicationDocument(v,doc,e){
 if(!await verifiedDocument(doc,v,e))throw Error("applied document integrity");
 const c=await caches.open("iti-pwa-v"+v);
 await c.put("/",doc.clone());await c.put("/index.html",doc.clone());
}
async function promoteApplied(v,doc,e,{allowRollback=false}={}){
 // Serialize pointer writes with app-ready promotion across tabs. A slow network
 // recovery for a formerly active release cannot overwrite a newer confirmed page.
 const commit=async()=>{
  const a=await caches.open(APPLIED_CACHE),old=await (await a.match(APPLIED_KEY))?.json().catch(()=>null);
  if(!allowRollback&&safeRelease(old?.version)&&old.version>v)return false;
  await putApplicationDocument(v,doc,e);
  await a.put(APPLIED_KEY,new Response(JSON.stringify({version:v,entry:e}),{headers:{"content-type":"application/json"}}));
  return true;
 };
 return self.navigator.locks?.request?self.navigator.locks.request("iti-applied-release-v2",commit):commit();
}
const RECOVERY_LIGHT=["/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/update-manager.js"];
async function readyRecoveryShell(doc,v){
 // Parse only the inline manifest of a DOCUMENT ALREADY SHA-VERIFIED above,
 // never parse arbitrary network/cached script text or trust a staged manifest.
 try{
  const html=await doc.clone().text(),line=html.match(/window\.ITI_RELEASE=(\{[^\r\n]+\});(?:\r?\n|<\/script>)/)?.[1];
  const m=JSON.parse(line);
  if(m?.schema!==1||m.version!==v)return false;
  const cache=await caches.open(CONTENT_CACHE);
  for(const p of RECOVERY_LIGHT){
   const e=m.assets?.[p];if(!validDocumentEntry(e))return false;
   const key=self.location.origin+p+"?h="+e.sha256;
   const doc=await cache.match(key)||await caches.match(key);
   if(!await verifiedAsset(doc,e.sha256,p,e))return false;
  }
  return true;
 }catch(_){return false;}
}
async function knownOffline({requireReady=false}={}){
 // Only formally installed current/immediately previous; never staged.
 // Emergency fallback from missing applied bytes additionally requires all
 // critical light-shell resources, and never changes the applied pointer.
 for(const [v,e] of [[VERSION,STATIC_RELEASE?.documents?.["/index.html"]],[STATIC_RELEASE?.previous,STATIC_RELEASE?.previousDocuments?.["/index.html"]]]){
  if(!safeRelease(v))continue;
  if(e){
   const doc=await cachedFormalDocument(v,e,{repair:true});
   if(doc&&(!requireReady||await readyRecoveryShell(doc,v)))return doc;
  }else if(!STATIC_RELEASE&&v===VERSION){
   const c=await caches.open("iti-pwa-v"+v);
   for(const k of ["/index.html","/"]){const doc=await c.match(k);if(await validShell("/",doc))return doc;}
  }
 }
 return null;
}
async function contentAsset(req,url,lowPriority=false){
  const h=url.searchParams.get("h"),p=url.pathname;
  if(!/^[a-f0-9]{64}$/.test(h||"")||url.searchParams.getAll("h").length!==1||
    !/^\/(?:js\/(?:bundle\/|docs\/)?[a-zA-Z0-9._-]+\.js|css\/[a-zA-Z0-9._-]+\.css|vendor\/[a-zA-Z0-9._-]+\.(?:js|css)|data\/(?:seed\.js|tech-maps\.json)|offline\.html)$/.test(p))return Response.error();
  const key=url.origin+p+"?h="+h;
  // The idle offline primer and a foreground navigation may request an asset at
  // the same time. Share one verified response rather than downloading twice.
  if(hashInflight.has(key))return (await hashInflight.get(key)).clone();
  const work=(async()=>{
   // Storage denial or a failed quota write must not discard verified network bytes.
   const cache=await caches.open(CONTENT_CACHE).catch(()=>null);
   let hit=await cache?.match(key).catch(()=>null)||await caches.match(key).catch(()=>null);
   if(!hit&&STATIC_RELEASE?.assets[p]?.sha256===h){
    for(const u of [p+"?v="+STATIC_RELEASE.previous,p]){let old=await caches.match(u).catch(()=>null);if(await verifiedAsset(old,h,p,STATIC_RELEASE.assets[p]).catch(()=>false)){hit=old;break;}}
   }
   if(await verifiedAsset(hit,h,p).catch(()=>false)){
    try{if(cache&&!await cache.match(key))await cache.put(key,hit.clone());}catch(_){}
    return hit;
   }
   if(hit&&cache)await cache.delete(key).catch(()=>{});
   try{
    const net=await fetch(req,{cache:url.searchParams.has("r")?"reload":"default",priority:lowPriority?"low":"auto"});
    if(!await verifiedAsset(net,h,p))return new Response("asset integrity check failed",{status:502,headers:{"content-type":"text/plain"}});
    if(cache)try{await cache.put(key,net.clone());}catch(_){}return net;
   }catch(_){return Response.error();}
  })();
  hashInflight.set(key,work);
  try{return (await work).clone();}finally{if(hashInflight.get(key)===work)hashInflight.delete(key);}
}
async function fillShell(full=true){
 const cache=await caches.open(CACHE);
 if(STATIC_RELEASE){
  const entry=STATIC_RELEASE.documents["/index.html"];
  let root=await cache.match("/index.html");
  if(!await verifiedDocument(root,VERSION,entry))root=await checkedFetch("/",{cache:"no-store",priority:"low"},async r=>await verifiedDocument(r,VERSION,entry)?r:null,15000);
  if(!root)root=await exactOriginDocument(VERSION,entry);
  if(!await verifiedDocument(root,VERSION,entry))throw Error("release HTML not ready or hash mismatch");
  await cache.put("/",root.clone());await cache.put("/index.html",root.clone());
  if(!full)return;
  if(await cache.match(OFFLINE_READY_KEY))return;
  // Only a real, idle, visible page asks to fill the rest. Keep the foreground
  // request queue available; no Promise.all burst of app/seed/vendor downloads.
  for(const p of STATIC_RELEASE.essentials){
   const u=new URL(p+"?h="+STATIC_RELEASE.assets[p].sha256,self.location.origin);
   const r=await contentAsset(new Request(u,{credentials:"same-origin"}),u,true);
   if(!r.ok)throw Error("offline resource not ready: "+p);
   if(p==="/offline.html")await cache.put(p,r.clone());
  }
  await cache.put(OFFLINE_READY_KEY,new Response(VERSION));
  return;
 }
 // Source-tree development fixture (formal build always injects STATIC_RELEASE).
 const results=await Promise.allSettled(APP_SHELL.map(key=>cacheShell(cache,key)));
 if(results.some((r,i)=>r.status==="rejected"&&/^(?:\/js\/bundle\/|\/css\/bundle)/.test(APP_SHELL[i])))throw Error("shell incomplete");
}
async function fillLightShell(extra){
 if(!STATIC_RELEASE)return;
 await fillShell(false);
 const cache=await caches.open(CACHE);
 // Exactly the public shell (not core/app/vendor/seed/question data or AI). A
 // lightweight page may also tell us which small local public modules it used.
 // This is a fixed path and size allowlist, never a general cache request API.
 const paths=new Set(["/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/update-manager.js","/vendor/github.min.css","/vendor/github-dark.min.css","/offline.html"]);
 let added=0;
 for(const p of Array.isArray(extra)?extra.slice(0,12):[]){
  const e=STATIC_RELEASE.assets[p];
  if(!["/js/docs/lazy-home.js","/js/docs/lazy-catalog.js","/js/docs-loader.js","/js/docs.js"].includes(p)||!e||e.bytes>512*1024||added+e.bytes>1024*1024)continue;
  added+=e.bytes;paths.add(p);
 }
 for(const p of paths){
  const e=STATIC_RELEASE.assets[p];if(!e)continue;
  const u=new URL(p+"?h="+e.sha256,self.location.origin),r=await contentAsset(new Request(u,{credentials:"same-origin"}),u,true);
  if(!r.ok)throw Error("light offline resource not ready: "+p);
  if(p==="/offline.html")await cache.put(p,r.clone());
 }
}
self.addEventListener("install", event => {
 event.waitUntil((async()=>{
  // A new worker is compatible with old, hash-addressed tabs. Do not download
  // an update behind the user's back; fresh PWA installs still prepare offline.
  if(!self.registration.active)await fillShell(!STATIC_RELEASE);
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 // Old release caches and content hashes stay intact, including active old tabs.
 event.waitUntil(self.clients.claim());
});
/* 调试入口：postMessage({type:"CLEAR_CACHE"}) 清空当前 SW 缓存（包含损坏响应） */
self.addEventListener("message", (event) => {
  if(event.data?.type==="ITI_PRIME_OFFLINE_LIGHT"){
    if(event.data.version===VERSION&&STATIC_RELEASE){
      if(!lightPrimePending)lightPrimePending=fillLightShell(event.data.paths).catch(()=>{}).finally(()=>{lightPrimePending=null;});
      event.waitUntil(lightPrimePending);
    }
    return;
  }
  if(event.data?.type==="ITI_PRIME_OFFLINE"){
    if(event.data.version===VERSION&&STATIC_RELEASE){
      if(!offlinePrimePending)offlinePrimePending=fillShell(true).catch(()=>{}).finally(()=>{offlinePrimePending=null;});
      event.waitUntil(offlinePrimePending);
    }
    return;
  }
  if(event.data?.type==="ITI_APPLIED_PROTOCOL"){
    event.waitUntil((async()=>{const a=await readApplied();event.ports?.[0]?.postMessage({protocol:2,version:a?.meta?.version||null,applied:!!a?.doc});})());
    return;
  }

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
  if (url.pathname === "/api/ai-market" || url.pathname === "/api/visit-regions" || url.pathname === "/release-manifest.json" || url.pathname === "/sw.js") return;
  // Old update-manager tabs request HTML with only iti_prepare. An installed
  // H+ worker can supply exact reconstructed bytes to that READ-only fetch,
  // without activation, cache deletion or routing a user's direct navigation
  // through a nonstandard representation. Raw carrier requests pass through.
  if(url.searchParams.has("iti_prepare")){
   const v=url.searchParams.get("iti_prepare");
   if(STATIC_RELEASE&&req.mode!=="navigate"&&isHome(url.pathname)&&safeRelease(v)&&[...url.searchParams.keys()].length===1&&url.searchParams.getAll("iti_prepare").length===1){
    event.respondWith((async()=>{
     let e=v===VERSION?STATIC_RELEASE.documents["/index.html"]:v===STATIC_RELEASE.previous?STATIC_RELEASE.previousDocuments?.["/index.html"]:null;
     if(!e){const m=await networkManifest();if(m?.version===v)e=m.documents?.["/index.html"];}
     const doc=e&&await exactOriginDocument(v,e);
     return doc||new Response("Verified release temporarily unavailable",{status:503,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store, no-transform"}});
    })());return;
   }return;
  }
  if(STATIC_RELEASE&&retiredRequest(url)){event.respondWith(new Response("Legacy entry retired. Reopen the site when it is safe.",{status:410,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}}));return;}
  if(url.searchParams.has("h")){event.respondWith(contentAsset(req,url));return;}
  // Update application explicitly requests a validated staged page. This is a
  // per-navigation handoff, never a broadcast reload or mixed-generation data.
  if(req.mode==="navigate"&&url.searchParams.has("iti_update")&&isAppPath(url.pathname)&&!/^\/tools\/screen-recorder\/?$/.test(url.pathname)){
   event.respondWith((async()=>{
    const v=url.searchParams.get("iti_update"),staged=await stageDocument(v);
    if(staged){
      // The user's explicit apply URL, not the existence of a stage, authorizes
      // promotion. A retained old-controller resume never overrides another
      // already applied version in a newer tab.
      if(url.searchParams.get("iti_resume")!=="1")try{
        if(staged.protocol>=2)await putApplicationDocument(v,staged.doc,staged.entry);
        else await promoteApplied(v,staged.doc,staged.entry,{allowRollback:true}); // Explicit rollback to the prior safe C shell.
      }catch(_){}
      return staged.doc;
    }
    const a=await readApplied();
    if(a?.doc&&a.meta.version===v)return a.doc;
    // Invalid/inaccessible requested candidates do not become active or
    // accidentally alias a different version's cached document.
    const local=a?.doc||await knownOffline({requireReady:!!a});
    if(local)return local;
    // A retained resume URL may outlive its stage after cache eviction.
    // Recover an already-confirmed exact document or current formal origin,
    // never infer activation merely from this obsolete URL.
    if(STATIC_RELEASE){
     if(a){
      const doc=await exactOriginDocument(a.meta.version,a.meta.entry);
      if(doc){try{await putApplicationDocument(a.meta.version,doc,a.meta.entry);}catch(_){}return doc;}
     }
     const doc=await recoveryDocument(a);
     if(doc)return doc;
    }
    return STATIC_RELEASE?safeUnavailable(url.pathname):Response.error();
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
    event.respondWith((async()=>{
      const app=isAppPath(url.pathname),active=app?await readApplied():null;
      // A confirmed explicit application is the browser's stable shell.
      // A slow/offline reload must not change generation, nor silently apply a
      // newer stage. Static share pages and the isolated recorder are excluded.
      if(active?.doc)return active.doc;
      const home=isHome(url.pathname),current=await caches.open(CACHE).catch(()=>null);
      // Coming back from the isolated recorder must not wait for a second
      // full copy of the SPA HTML. Only use the exact installed release;
      // previous/staged documents and unrelated/forced navigations are not eligible.
      let fromRecorder=false;
      try{const ref=new URL(req.referrer);fromRecorder=ref.origin===url.origin&&/^\/tools\/screen-recorder\/?$/.test(ref.pathname);}catch(_){}
      const shellExit=app&&!active&&STATIC_RELEASE&&(fromRecorder||req.isHistoryNavigation===true)
        &&!url.searchParams.has("v")&&!url.searchParams.has("iti_resume")&&!url.searchParams.has("iti_update");
      if(shellExit&&current){
        const hit=await current.match("/index.html")||await current.match("/");
        if(await verifiedDocument(hit,VERSION,STATIC_RELEASE.documents["/index.html"]))return hit;
      }
      const offline=(app?knownOffline({requireReady:!!active}):knownOffline()).catch(()=>null);
      let timer,write;
      const network=(async()=>{
        if(app&&STATIC_RELEASE){
          // If an applied document was evicted, recover its exact official
          // bytes from the fixed hash archive before considering current HTML.
          // Neither cache repair nor fallback to an older formal shell changes
          // the confirmed browser-wide pointer.
          const restore=async res=>{
           if(active&&await verifiedDocument(res,active.meta.version,active.meta.entry)){
            try{await putApplicationDocument(active.meta.version,res,active.meta.entry);}catch(_){}
            return res;
           }return null;
          };
          if(active){
           const restored=await exactOriginDocument(active.meta.version,active.meta.entry);
           if(restored)return await restore(restored);
          }
          let retryable=true;
          const certify=async res=>{
           retryable=[408,500,502,503,504].includes(res.status)&&!res.headers.has("retry-after");
           const exact=await restore(res);if(exact)return exact;
           // An explicit recovery link can display the formally published
           // predecessor from the exact archive. It is not an application
           // commit and cannot replace the current/confirmed pointer.
           if(url.searchParams.get("iti_recover")==="1"&&
             await verifiedDocument(res,STATIC_RELEASE.previous,STATIC_RELEASE.previousDocuments?.["/index.html"]))return res;
           const formal=await verifiedNetworkApp(res);
           if(!formal||active&&formal.version<active.meta.version)return null;
           if(formal.version===VERSION&&current)write=Promise.all(["/","/index.html"].map(key=>current.put(key,res.clone()))).catch(()=>{});
           return res;
          };
          const ordinary=await checkedFetch(req,{cache:"reload"},certify,8000);
          if(ordinary)return ordinary;
          // Already verified local fallback wins over another round trip.
          // Do not change the browser-wide applied pointer during recovery.
          const local=await offline;
          if(local)return local;
          const exact=await recoveryDocument(active);
          if(exact)return exact;
          // One bounded replay for a transient transport error, never for
          // invalid HTML, a denial, or a published Retry-After response.
          if(!retryable||self.navigator.onLine===false)return null;
          await new Promise(resolve=>setTimeout(resolve,350));
          return checkedFetch(req,{cache:"no-store"},certify,4500);
        }
        const res=await fetch(req,{cache:"reload"});
        if(home&&await validShell(url.pathname,res)&&current)write=Promise.all(["/","/index.html"].map(key=>current.put(key,res.clone()))).catch(()=>{});
        return res;
      })().catch(()=>null);
      event.waitUntil(network.then(()=>write));
      try{
        // A complete, verified cached app shell may be usable on ANY app
        // deep link after the short time budget, not just the homepage.
        // With no trustworthy cached bytes still give network a bounded chance.
        const race=home||app&&!!active;
        const slow=race&&new Promise(resolve=>{timer=setTimeout(()=>resolve(offline),HOME_TIMEOUT);});
        const response=race?await Promise.race([network,slow]):await network;
        if(response&&(!home||response.status<500))return response;
        const fallback=(await offline)||(await network);
        if(fallback)return fallback;
        if(app&&STATIC_RELEASE)return safeUnavailable(url.pathname);
        return (await checkedOfflinePage(current))||Response.error();
      }finally{clearTimeout(timer);}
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
