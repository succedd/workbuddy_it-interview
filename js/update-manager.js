/* Safe staged update. Auto-apply only on safe idle pages; never change account storage or hot-replace code. */
(function(){
"use strict";
if(window.ITIUpdate)return;
const current=window.ITI_RELEASE,version=window.PAGE_VER;
const cacheName="iti-content-v1",pendingKey="iti_update_pending_v1",laterKey="iti_update_later_v1";
const appliedCache="iti-applied-shell-v2",appliedKey="/__iti_applied_release_v2",holdKey="iti_applied_hold_v2",lowerKey="iti_server_older_v2",privacyFloor="20261226c";
const originalPush=history.pushState.bind(history),originalReplace=history.replaceState.bind(history);
const readyKey="iti_auto_ready_v2",leaseKey="iti_auto_prepare_lease_v2",autoApplyKey="iti_auto_apply_lease_v2";
const tabId=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const IDLE_PREPARE=8000,IDLE_APPLY=20000;
let target=null,busy=false,prepared=false,box=null,lastCheck=0,initOK=false,reg=null,checking=false,finishing=false,starting=false,holdVersion=null,settling=false,holdRouting=false,preparedNote="",ackTimer=0,ackAttempts=0,lastWorkerRefresh=0,autoTimer=0,activationTimer=0,lastInteraction=Date.now(),nextAuto=0,autoFailures=0,autoPreparing=false,autoPrepared=false,autoRevealed=false,autoAbort=null,lastProgress=null,serverOlder=false,reconciling=null,offlinePrimeTimer=0,offlinePrimeSent=false,controllerTimer=0,controllerBusy=false,controllerFailures=0,applying=false;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isVersion=v=>typeof v==="string"&&/^\d{8}[a-z]$/.test(v)&&v>=privacyFloor;
const assetPath=p=>/^\/(?:js\/(?:bundle\/|docs\/)?[a-zA-Z0-9._-]+\.js|css\/[a-zA-Z0-9._-]+\.css|vendor\/[a-zA-Z0-9._-]+\.(?:js|css)|data\/(?:seed\.js|tech-maps\.json)|offline\.html)$/.test(p);
const entry=e=>e&&/^[a-f0-9]{64}$/.test(e.sha256)&&Number.isSafeInteger(e.bytes)&&e.bytes>0&&e.bytes<16*1024*1024;
function valid(m){
 return m&&m.schema===1&&isVersion(m.version)&&typeof m.title==="string"&&m.title.length<=120&&Array.isArray(m.changes)&&m.changes.length<=10&&m.changes.every(x=>typeof x==="string"&&x.length<=250)&&
 m.assets&&typeof m.assets==="object"&&Object.keys(m.assets).length<=250&&Object.entries(m.assets).every(([p,e])=>assetPath(p)&&entry(e))&&Array.isArray(m.essentials)&&
 ["/css/bundle.css","/js/bundle/bundle-fast.js","/js/bundle/bundle-vendor.js","/js/bundle/bundle-core.js","/js/bundle/bundle-app.js","/js/bundle/bundle-extra.js"].every(p=>m.essentials.includes(p))&&m.essentials.every(p=>own(m.assets,p))&&entry(m.documents?.["/index.html"]);
}
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
const url=(p,e)=>p+"?h="+e.sha256;
function store(key,value){try{sessionStorage.setItem(key,JSON.stringify(value));return true;}catch(_){return false;}}
function read(key){try{return JSON.parse(sessionStorage.getItem(key));}catch(_){return null;}}
function notifyVisibility(){window.dispatchEvent(new Event("iti:update-visibility"));}
function hide(notify=true){box?.remove();box=null;if(notify)notifyVisibility();}
function el(tag,text,cls){let n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,click,cls){const b=el("button",text,cls);b.type="button";b.onclick=click;return b;}
function panel(title,m,message,actions,progress){
 hide(false);box=el("section",null,"iti-update-panel");box.id="iti-update-panel";box.setAttribute("aria-label","网站更新");box.setAttribute("role","status");box.setAttribute("aria-live","polite");
 let top=el("div",null,"iti-update-top");top.append(el("strong",title),el("span",m?.version||version,"iti-update-version"));box.append(top);
 if(m?.title){box.append(el("b",m.title,"iti-update-summary"));const ul=el("ul");m.changes.slice(0,3).forEach(x=>ul.append(el("li",x)));box.append(ul);}
 if(message)box.append(el("p",message,"iti-update-message"));
 if(m?.version===version&&current?.homeUpdates&&document.body.dataset.page!=="updates"){
   const link=el("a","查看全部更新","iti-update-log-link");link.href="/updates";box.append(link);
 }
 if(progress){const bar=el("progress");bar.max=progress.total;bar.value=progress.done;bar.setAttribute("aria-label","已校验更新文件");box.append(bar);}
 if(actions?.length){const row=el("div",null,"iti-update-actions");actions.forEach(([label,fn,primary])=>row.append(btn(label,fn,primary?"btn btn-primary":"btn")));box.append(row);}
 document.body.append(box);notifyVisibility();
}
function defer(){
 if(target)try{localStorage.setItem(laterKey,JSON.stringify({version:target.version,until:Date.now()+24*60*60*1000}));}catch(_){}
 clearTimeout(activationTimer);activationTimer=0;clearTimeout(controllerTimer);controllerTimer=0;
 hide();
}
function deferred(m){try{const v=JSON.parse(localStorage.getItem(laterKey));return v?.version===m.version&&v.until>Date.now();}catch(_){return false;}}
function guarded(){
 // Conservative route gate: these screens may contain work only in memory. Do not
 // treat a closed/idle-looking form as equivalent to an explicit saved result.
 // AI experiments hold unsaved inputs in memory; /ai intentionally remains guarded.
 const p=location.hash!=="#/"&&location.hash.startsWith("#/")?location.hash.slice(1).split("?")[0]:location.pathname.replace(/\/$/,"")||"/";
 if(!["/","/index.html","/learn","/interview","/tools","/docs","/updates","/about","/help","/terms","/privacy"].includes(p)&&!p.startsWith("/docs/"))return true;
 const query=location.hash!=="#/"&&location.hash.startsWith("#/")?location.hash.split("?").slice(1).join("?"):location.search;
 if(p==="/tools"&&new URLSearchParams(query).has("kit"))return true;
 if(p==="/learn"&&(query.includes("lab=")||query.includes("practice")||/section=(workshop|projects|sprint|report)\b/.test(query)))return true;
 if(["study","week-report"].some(s=>query.includes(s)))return true;
 if(document.querySelector('.modal:not([hidden]),#hr-grid,#vr-canvas,#mock-save-state,#doc-note[data-iti-dirty="1"],[contenteditable=true]:focus'))return true;
 if(window.ITIUpdateSyncBusy?.())return true;
 return false;
}
function shared(key){try{return JSON.parse(localStorage.getItem(key));}catch(_){return null;}}
function setShared(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true;}catch(_){return false;}}
function releaseLease(key){try{if(shared(key)?.owner===tabId)localStorage.removeItem(key);}catch(_){}}
function acquireLease(key,version,ttl){
 const old=shared(key);if(old&&old.version===version&&old.owner!==tabId&&old.until>Date.now())return false;
 return setShared(key,{version,owner:tabId,until:Date.now()+ttl})&&shared(key)?.owner===tabId;
}
function safeNetwork(){
 const c=navigator.connection;
 return navigator.onLine!==false&&!c?.saveData&&!/^(slow-2g|2g|3g)$/.test(c?.effectiveType||"")&&!(typeof c?.downlink==="number"&&c.downlink>0&&c.downlink<1);
}
function safeAutoRoute(){
 const p=location.hash!=="#/"&&location.hash.startsWith("#/")?location.hash.slice(1).split("?")[0]:location.pathname.replace(/\/$/,"")||"/";
 if(!["/","/index.html","/tools"].includes(p)||guarded()||document.hidden||!initOK)return false;
 if(document.activeElement?.matches("input,textarea,select,[contenteditable=true]"))return false;
 if([...document.querySelectorAll("#hub-search input, .hub-find input")].some(x=>x.value?.trim()))return false;
 const selected=document.querySelector(".hub-filters [aria-pressed=true]");if(selected&&selected.textContent.trim()!=="全部")return false;
 return document.body.dataset.itiInstallPending!=="true"&&!document.querySelector(".modal:not([hidden]),#theme-menu,#fast-bank-status:not([hidden])");
}
function automaticSafe(ms=0){return safeNetwork()&&safeAutoRoute()&&Date.now()-lastInteraction>=ms;}
async function readCommitted(){
 try{return await (await (await caches.open(appliedCache)).match(appliedKey))?.json()||null;}catch(_){return null;}
}
async function withCommitLock(work){return navigator.locks?.request?navigator.locks.request("iti-applied-release-v2",work):work();}
async function alreadyApplied(v){
 try{const m=await readCommitted();
  if(m?.version!==v||!entry(m.entry))return false;
  const doc=await (await caches.open("iti-pwa-v"+v)).match("/index.html");
  return !!await checked(doc,m.entry,"/index.html");
 }catch(_){return false;}
}
function scheduleAutomatic(delay=1200){
 if(autoTimer||nextAuto>Date.now()||!safeNetwork())return;
 autoTimer=setTimeout(()=>{
  autoTimer=0;const run=()=>check(false);
  if("requestIdleCallback" in window)requestIdleCallback(run,{timeout:3000});else run();
 },delay);
}
// Preparing the files does not mean that this tab has a controlling worker.
 // Recover from delayed/failed initial registration without repeated clicks or
 // force-reloading a live task. Registration itself is bounded and idle-only.
function scheduleController(delay=2000){
 if(controllerTimer||controllerBusy||navigator.serviceWorker?.controller||!prepared||!autoPrepared||!target||deferred(target)||!safeNetwork()||!safeAutoRoute()||applying)return;
 controllerTimer=setTimeout(async()=>{
  controllerTimer=0;
  if(!prepared||!autoPrepared||!target||deferred(target)||!safeNetwork()||!safeAutoRoute()||applying)return;
  if(navigator.serviceWorker?.controller){scheduleActivation();return;}
  controllerBusy=true;
  try{
   reg=await navigator.serviceWorker.getRegistration();
   if(!reg||(!reg.active&&!reg.installing&&!reg.waiting))reg=await navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"});
   else if(!reg.installing&&!reg.waiting)await reg.update();
  }catch(_){}
  finally{
   controllerBusy=false;
   if(navigator.serviceWorker?.controller){controllerFailures=0;scheduleActivation();}
   else if(++controllerFailures<=5)scheduleController(Math.min(60000,2000*Math.pow(2,controllerFailures)));
  }
 },delay);
}
function scheduleActivation(delay=1400){
 if(activationTimer||!prepared||!autoPrepared||!target||deferred(target)||!safeNetwork()||!safeAutoRoute()||applying||read(pendingKey))return;
 if(!navigator.serviceWorker?.controller){scheduleController();return;}
 activationTimer=setTimeout(async()=>{
  activationTimer=0;
  if(!prepared||!autoPrepared||!target||!safeNetwork()||!safeAutoRoute()||deferred(target)||applying||read(pendingKey))return;
  if(!navigator.serviceWorker?.controller){scheduleController();return;}
  if(!automaticSafe(IDLE_APPLY)){scheduleActivation(3500);return;}
  if(await alreadyApplied(target.version))return; // Never forcibly update another already-open old tab.
  if(!acquireLease(autoApplyKey,target.version,120000))return;
  if(!automaticSafe(IDLE_APPLY)){releaseLease(autoApplyKey);return;}
  await apply({automatic:true});
 },delay);
}
async function restorePrepared(m){
 const mark=shared(readyKey);
 if(mark?.version!==m.version)return false;
 try{
  const stage=await caches.open("iti-staged-"+m.version),doc=await stage.match("/index.html"),r=await stage.match("/release-manifest.json"),saved=await r?.json(),e=m.documents["/index.html"];
  if(saved?.version!==m.version||saved.documents?.["/index.html"]?.sha256!==e.sha256||!await checked(doc,e,"/index.html"))return false;
  const cache=await caches.open(cacheName);
  for(const p of m.essentials)if(!await checked(await cache.match(url(p,m.assets[p])),m.assets[p],p))return false;
  target=m;prepared=true;autoPrepared=true;preparedNote="已复用本机校验完成的更新资源。";
  return true;
 }catch(_){return false;}
}
async function backgroundPrepare(m){
 if(busy||deferred(m)||!automaticSafe(IDLE_PREPARE)||nextAuto>Date.now()||await alreadyApplied(m.version))return;
 if(await restorePrepared(m)){scheduleActivation();return;}
 const work=async()=>{
  if(!acquireLease(leaseKey,m.version,120000))return;
  try{
   if(await restorePrepared(m)){scheduleActivation();return;}
   target=m;await prepare({automatic:true});
  }finally{releaseLease(leaseKey);}
 };
 if(navigator.locks?.request)await navigator.locks.request("iti-auto-prepare-"+m.version,{ifAvailable:true},lock=>lock?work():undefined);
 else await work();
}
function offer(m,force=false){
 if(!force&&deferred(m))return;
 target=m;prepared=false;autoPrepared=false;clearTimeout(controllerTimer);controllerTimer=0;
 panel("发现新版本",m,"只准备需要的资源，不自动刷新或删除学习记录。",[["立即更新",prepare,true],["稍后",defer,false]]);
}
// A short interruption must not throw away a verified partial download.
async function retryRead(read,automatic){
 for(let attempt=0;;attempt++){
  try{return await read(attempt);}
  catch(error){
   if(attempt || navigator.onLine===false || error?.name==="AbortError" ||
      !(error instanceof TypeError || error?.retryable))throw error;
   await new Promise(resolve=>setTimeout(resolve,automatic?800:350));
   if(navigator.onLine===false || automatic&&autoPreparing&&!automaticSafe(0))throw error;
  }
 }
}
function transient(r){
 if([408,502,503,504,500].includes(r.status))throw Object.assign(Error("网络暂时不可用"),{retryable:true});
 return r;
}
// A user can request a status while a background manifest read is in flight.
let requested=false,checkingBox=null;
function checkingPanel(retry=false){
 panel("正在检查更新",null,retry?"网络较慢，正在重试。原页面仍可使用。":"正在核对发布版本，当前页面仍可使用。",[]);
 checkingBox=box;
}
async function manifest(force){
 return retryRead(async attempt=>{
  if(attempt&&requested)checkingPanel(true);
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),attempt?30000:12000);
  try{
   const res=transient(await fetch("/release-manifest.json",{cache:"no-store",credentials:"same-origin",signal:ctrl.signal,priority:force?"auto":"low"}));
   if(!res.ok)throw Error("发布信息不可用");
   return await res.json();
  }catch(err){if(ctrl.signal.aborted)throw Object.assign(Error("检查超时"),{retryable:true});throw err;}
  finally{clearTimeout(timer);}
 },!force);
}
async function check(force=false){
 if(force&&busy&&autoPreparing){
  autoRevealed=true;const p=lastProgress||{done:0,total:1,msg:"准备变动资源"};
  panel("正在准备更新",target,p.msg+" · 已校验 "+p.done+"/"+p.total+" 项",[],{done:p.done,total:Math.max(1,p.total)});return;
 }
 if(!current||busy)return;
 if(checking){
  if(force&&!requested){requested=true;checkingPanel();}
  return;
 }
 if(navigator.onLine===false){
  if(force)panel("暂时无法检查更新",null,"设备处于离线状态，联网后可继续。",[["重试",()=>check(true),true],["关闭",hide,false]]);
  return;
 }
 if(!force&&(!automaticSafe(IDLE_PREPARE)||box?.dataset.success==="true"||Date.now()<nextAuto||Date.now()-lastCheck<120000)){
  if(!force&&initOK&&safeNetwork()&&safeAutoRoute()&&Date.now()-lastInteraction<IDLE_PREPARE)scheduleAutomatic(IDLE_PREPARE);
  return;
 }
 checking=true;requested=force;lastCheck=Date.now();
 if(force)checkingPanel();
 try{
  const m=await manifest(force);if(!valid(m))throw Error("发布信息校验失败");
  // When the origin temporarily reports an older safe release, keep this
  // already confirmed tab on its current document until explicit rollback.
  if(m.version<version&&await alreadyApplied(version)){
   serverOlder=true;store(lowerKey,version);await protectOnControllerChange();
  }else if(m.version>=version&&serverOlder){
   serverOlder=false;try{sessionStorage.removeItem(lowerKey);}catch(_){}ackApplied();
  }
  force=requested;
  if(m.version!==version){
   if(prepared&&target?.version===m.version){
    if(force)panel("更新已校验，等待生效",m,preparedNote,[["应用更新",apply,true],["稍后",defer,false]]);
    if(!force)scheduleActivation();return;
   }
   if(force){
    if(await restorePrepared(m)){autoPrepared=false;panel("更新已校验，等待生效",m,preparedNote,[["应用更新",apply,true],["稍后",defer,false]]);}
    else offer(m,true);
   }else if(m.version>version&&!deferred(m)){
    await backgroundPrepare(m);
   }
  }else{
   const stable=await reconcileOpenedVersion(m);
   if(requested)panel("已是最新版本",m,"当前页面："+version+(stable===false?" · 新版离线保存尚待确认，联网后会继续处理。":""),[["关闭",hide,true]]);
  }
  if(!force&&prepared)scheduleActivation();
 }catch(_){
  if(requested)panel("暂时无法检查更新",null,"未能取得有效的发布信息。当前版本仍可使用，请稍后重试。",[["重试",()=>check(true),true],["关闭",hide,false]]);
  else nextAuto=Date.now()+60000;
 }finally{
  // A click during background cache inspection must not leave a stale spinner.
  const again=requested&&!force&&checkingBox&&box===checkingBox;
  checking=false;requested=false;checkingBox=null;
  if(again)check(true);
 }
}
async function checked(response,e,path){
 if(!response?.ok)return null;
 const type=response.headers.get("content-type")||"";
 if(path.endsWith(".js")&&!/(javascript|ecmascript)/i.test(type)||path.endsWith(".css")&&!type.includes("text/css")||path.endsWith(".html")&&!type.includes("text/html")||path.endsWith(".json")&&!type.includes("json"))return null;
 const b=await response.clone().arrayBuffer();
 return b.byteLength===e.bytes&&await sha(b)===e.sha256?response:null;
}
async function verifiedCarrierHTML(r,v,e,u){
 // Never trust a carrier with an unexpected origin, type, redirect, length or
 // digest. This is raw published bytes, not a DOM/HTML sanitizer.
 if(!isVersion(v)||!entry(e)||e.bytes>=2*1024*1024||!r||r.status!==200||r.redirected||
   r.url!==new URL(u,location.origin).href||!/^application\/octet-stream(?:\s*;|$)/i.test(r.headers.get("content-type")||""))return null;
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
  if(n!==bytes.byteLength||await sha(bytes)!==e.sha256||
    !new TextDecoder("utf-8",{fatal:true}).decode(bytes).includes('window.PAGE_VER = "'+v+'"'))return null;
  // Fresh response, decoded bytes, no carrier Content-Disposition, old
  // Content-Encoding/Length, cookies, redirects, or validators.
  return new Response(bytes,{status:200,headers});
 }catch(_){return null;}finally{try{reader.releaseLock();}catch(_){}}
}
async function network(path,e,documentPath=false,automatic=false,onRetry){
 return retryRead(async attempt=>{
 let timedOut=false;
 const ctrl=new AbortController();if(automatic)autoAbort=ctrl;
 // Large bundles and the final page can take more than 30 seconds on a slow link.
 // Keep a hard cap shorter than the 120s preparation lease, including retry.
 const large=documentPath||e.bytes>=256*1024;
 if(attempt)onRetry?.();
 const t=setTimeout(()=>{timedOut=true;ctrl.abort();},large?(attempt?70000:35000):(attempt?30000:18000));
 try{
   const options={cache:documentPath||attempt?"no-store":"default",credentials:"same-origin",signal:ctrl.signal,priority:automatic?"low":"auto"};
   let good=null;
   if(documentPath){
    const v=new URL(path,location.origin).searchParams.get("iti_prepare");
    if(!isVersion(v)||!entry(e)||e.bytes>=2*1024*1024)throw Error("更新文档参数不正确");
    const raw="/?iti_prepare="+encodeURIComponent(v)+"&iti_doc="+e.sha256+"&iti_format=bytes";
    const r=transient(await fetch(raw,{...options,redirect:"error"}));
    good=await verifiedCarrierHTML(r,v,e,raw);
    // A previously published server may not implement raw bytes yet.
    // The older exact HTML path remains strict; do not strip injected markup.
    if(!good&&r.status===404)good=await checked(await fetch(path,{...options,redirect:"error"}),e,"/index.html");
   }else good=await checked(transient(await fetch(path,options)),e,path.split("?")[0]);
   if(!good)throw Error("更新资源未通过完整性校验："+path.split("?")[0]);
   return good;
 }catch(err){
  if(timedOut)throw Object.assign(Error("资源下载超时"),{retryable:true});
  if(ctrl.signal.aborted)throw new DOMException("Paused","AbortError");
  throw err;
 }finally{clearTimeout(t);if(autoAbort===ctrl)autoAbort=null;}
 },automatic);
}
function shellPath(p){return /^\/(?:index\.html|interview|learn|ai|tools(?:\/(?:qingjian|cleanaway|software|lenomusic|json|base64|url|timestamp|text|html-runner|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?|updates|home|about|help|category(?:\/[^/]+)?|position(?:\/[^/]+)?|roadmap(?:\/[^/]+)?|questions|question(?:\/[^/]+)?|quiz|favorites|history|feedback|practice(?:\/interviews)?|review|random|mock|panorama|submit|me(?:\/submissions)?|account|admin(?:\/.*)?|docs(?:\/.*)?)?\/?$/.test(p);}
function holdURL(input){
 if(!holdVersion||input==null)return input;
 try{const u=new URL(input,location.href);
  if(u.origin!==location.origin||!shellPath(u.pathname)||u.searchParams.has("resetCache")||u.searchParams.has("iti_update"))return input;
  u.searchParams.set("iti_update",holdVersion);u.searchParams.set("iti_resume","1");
  return u.pathname+u.search+u.hash;
 }catch(_){return input;}
}
function installHoldRouting(){
 if(holdRouting)return;holdRouting=true;
 history.pushState=(state,title,url)=>originalPush(state,title,holdURL(url));
 history.replaceState=(state,title,url)=>originalReplace(state,title,holdURL(url));
 document.addEventListener("click",e=>{
  if(!holdVersion||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('a[href^="/"]');if(!a||a.target==="_blank"||a.hasAttribute("download")||window.App?.go)return;
  const href=a.getAttribute("href"),next=holdURL(href);
  if(next!==href){e.preventDefault();location.assign(next);}

 },true);
 window.addEventListener("popstate",()=>{if(holdVersion){const next=holdURL(location.href);if(next!==location.href)originalReplace(history.state,"",next);}});
}
function retainNavigation(v){
 holdVersion=v;store(holdKey,v);installHoldRouting();
 const u=new URL(location.href);u.searchParams.set("iti_update",v);u.searchParams.set("iti_resume","1");originalReplace(history.state,"",u.href);
}
async function refreshWorker(remoteVersion){
 if(!navigator.serviceWorker||navigator.onLine===false||Date.now()-lastWorkerRefresh<(holdVersion?2200:30000))return;
 lastWorkerRefresh=Date.now();
 try{
  // Do not explicitly install an older controller just because the server has
  // advertised a safe rollback. Rollback requires a separate user application.
  if(!remoteVersion){const r=await fetch("/release-manifest.json",{cache:"no-store",credentials:"same-origin",priority:"low"});if(!r.ok)return;remoteVersion=(await r.json()).version;}
  if(!isVersion(remoteVersion)||remoteVersion<version)return;
  if(!reg)reg=await navigator.serviceWorker.getRegistration();if(reg)await reg.update();
 }catch(_){}
}
async function protectOnControllerChange(){
 // Even after a successful ACK, the browser may autonomously replace the
 // controller (for example during an explicit server rollback). Re-establish
 // the already-confirmed tab's navigation protection without reloading it.
 if(!holdVersion&&await alreadyApplied(version)){
  try{
   const ac=await caches.open(appliedCache),m=await (await ac.match(appliedKey)).json();
   const c=await caches.open("iti-pwa-v"+version),doc=await c.match("/index.html");
   if(m.version!==version||!await checked(doc,m.entry,"/index.html"))return;
   const stage=await caches.open("iti-staged-"+version);
   const old=await stage.match("/release-manifest.json"),oldMeta=await old?.json().catch(()=>null);
   if(!oldMeta||oldMeta.version!==version||oldMeta.documents?.["/index.html"]?.sha256!==m.entry.sha256)
    await stage.put("/release-manifest.json",new Response(JSON.stringify({version,documents:{"/index.html":m.entry}}),{headers:{"content-type":"application/json"}}));
   await stage.put("/index.html",doc.clone());
   retainNavigation(version);
  }catch(_){}
 }
 ackAttempts=0;ackApplied();clearTimeout(ackTimer);ackTimer=setTimeout(ackApplied,650);
}
async function ackApplied(){
 if(!holdVersion||settling||!navigator.serviceWorker?.controller)return;
 settling=true;const v=holdVersion;
 try{
  const a=await new Promise(resolve=>{
   const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();resolve(null)},450);
   ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};
   try{navigator.serviceWorker.controller.postMessage({type:"ITI_APPLIED_PROTOCOL"},[ch.port2]);}catch(_){clearTimeout(timer);ch.port1.close();resolve(null);}
  });
  if(!serverOlder&&a?.protocol===2&&a.applied&&a.version===v&&holdVersion===v){
   holdVersion=null;clearTimeout(ackTimer);ackAttempts=0;try{sessionStorage.removeItem(holdKey);}catch(_){}
   const u=new URL(location.href);if(u.searchParams.get("iti_update")===v){u.searchParams.delete("iti_update");u.searchParams.delete("iti_resume");originalReplace(history.state,"",u.href);}
  }
 }finally{settling=false;if(holdVersion&&!serverOlder&&navigator.onLine!==false&&ackAttempts++<8){if(ackAttempts%3===1)refreshWorker();clearTimeout(ackTimer);ackTimer=setTimeout(ackApplied,1200);}}
}
async function commitApplied(v,{allowRollback=false}={}){
 const c=await caches.open("iti-staged-"+v),doc=await c.match("/index.html"),mr=await c.match("/release-manifest.json"),m=await mr?.json(),e=m?.documents?.["/index.html"];
 if(m?.version!==v||!entry(e)||!await checked(doc,e,"/index.html")||!(await doc.clone().text()).includes('window.PAGE_VER = "'+v+'"'))throw Error("applied document not verified");
 return withCommitLock(async()=>{
  const previous=await readCommitted();
  if(!allowRollback&&isVersion(previous?.version)&&previous.version>v)return false;
  const stable=await caches.open("iti-pwa-v"+v);
  await stable.put("/",doc.clone());await stable.put("/index.html",doc.clone());
  const a=await caches.open(appliedCache);
  await a.put(appliedKey,new Response(JSON.stringify({version:v,entry:e}),{headers:{"content-type":"application/json"}}));
  return true;
 });
}
function matchesOpenedRelease(m){
 // The inline boot manifest belongs to the already-rendered document. Do not
 // adopt a newly published (or temporarily older) server manifest under this page.
 return valid(m)&&m.version===version&&current?.version===version&&current.title===m.title&&
  JSON.stringify(current.changes)===JSON.stringify(m.changes)&&JSON.stringify(current.homeUpdates)===JSON.stringify(m.homeUpdates)&&
  JSON.stringify(current.essentials)===JSON.stringify(m.essentials)&&Object.keys(current.assets||{}).length===Object.keys(m.assets).length&&
  Object.entries(m.assets).every(([p,e])=>current.assets[p]?.sha256===e.sha256&&current.assets[p]?.bytes===e.bytes);
}
async function reconcileOpenedVersion(published=null){
 // Crucial recovery: browser hard refresh, an uncached direct URL or a newly
 // controlled page may actually open the latest release without a pending apply
 // token. A previous committed HTML must not mask this real newer page forever.
 // Never refresh the tab, change user data, adopt an unbooted candidate or roll back.
 if(!initOK||!current||busy||read(pendingKey)||!isVersion(version)||!("caches" in window)||!crypto?.subtle)return null;
 if(reconciling)return reconciling;
 reconciling=(async()=>{
  const previous=await readCommitted();
  if(!isVersion(previous?.version)||previous.version>version||previous.version===version&&await alreadyApplied(version))return null;
  const stage=await caches.open("iti-staged-"+version),stable=await caches.open("iti-pwa-v"+version);
  let m=published;
  if(!m){const r=await stage.match("/release-manifest.json");m=await r?.json().catch(()=>null);}
  if(!matchesOpenedRelease(m)){
   if(navigator.onLine===false)return false;
   const r=await fetch("/release-manifest.json",{cache:"no-store",credentials:"same-origin",priority:"low"});if(!r.ok)return false;m=await r.json();
  }
  if(!matchesOpenedRelease(m))return false;
  const e=m.documents["/index.html"];
  let doc=await checked(await stage.match("/index.html"),e,"/index.html")||await checked(await stable.match("/index.html"),e,"/index.html");
  if(!doc){if(navigator.onLine===false)return false;doc=await network("/?iti_prepare="+encodeURIComponent(version),e,true,true);}
  if(!(await doc.clone().text()).includes('window.PAGE_VER = "'+version+'"'))return false;
  const content=await caches.open(cacheName);
  const verifyResource=async p=>{
   const e=m.assets[p],u=url(p,e);let r=await checked(await content.match(u)||await caches.match(u),e,p);
   if(!r){if(navigator.onLine===false)throw Error("offline resource not cached");r=await network(u,e,false,true);}
   await content.put(u,r.clone());
  };
  // Secure the actual light shell before holding this tab at the newer document.
  // Remaining assets are verified before promoting the browser-wide pointer, so
  // existing offline functionality is not silently discarded by this repair.
  const front=m.essentials.filter(p=>p==="/js/boot-loader.js"||p==="/js/boot-tail.js"||p==="/css/bundle.css"||p==="/js/bundle/bundle-fast.js"||p==="/js/update-manager.js"||p==="/js/docs/lazy-home.js");
  for(const p of front)await verifyResource(p);
  await stage.put("/index.html",doc.clone());await stage.put("/release-manifest.json",new Response(JSON.stringify(m),{headers:{"content-type":"application/json"}}));
  retainNavigation(version);
  for(const p of m.essentials)if(!front.includes(p))await verifyResource(p);
  if(!await commitApplied(version))return null;
  ackApplied();
  // This is a cache repair of a document the user already opened, not an update
  // success event. The visible version remains exactly the running code/data.
  return true;
 })().catch(()=>false).finally(()=>{reconciling=null;});
 return reconciling;
}
async function prepare(options={}){
 const automatic=options?.automatic===true;
 if(busy||!target)return;
 if(automatic&&!automaticSafe(IDLE_PREPARE))return;
 if(!("caches" in window)||!crypto?.subtle||!navigator.serviceWorker){
   panel("当前浏览器不支持后台准备",target,"建议使用 Chrome / Edge。未执行更新，当前版本不受影响。",[["关闭",hide,true]]);return;
 }
 const m=target;busy=true;prepared=false;autoPrepared=false;autoPreparing=automatic;autoRevealed=false;
 let done=0,total=0,downloaded=0,reused=0;
 function progress(msg){lastProgress={msg,done,total};if(!automatic||autoRevealed)panel("正在准备更新",m,msg+" · 已校验 "+done+"/"+total+" 项",[],{done,total:Math.max(1,total)});}
 function pauseCheck(){if(automatic&&!automaticSafe(0))throw Error("background paused");if(automatic)setShared(leaseKey,{version:m.version,owner:tabId,until:Date.now()+120000});}
 try {
  if(!reg)try{reg=await navigator.serviceWorker.getRegistration()||await navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"});}catch(_){}
  const stable=await caches.open(cacheName);
  // Required boot assets + changed small tools + cached previously used large/tutorial assets.
  const paths=new Set(m.essentials);
  for(const [p,e] of Object.entries(m.assets)){
    const old=current.assets[p];
    if(old?.sha256===e.sha256)continue;
    const wasUsed=old&&(await caches.match(url(p,old)));
    if(wasUsed||(!p.startsWith("/js/docs/")&&!/^\/css\/ai-(?:center|lab)\.css$/.test(p)&&e.bytes<=160000))paths.add(p);
  }
  total=paths.size+1;progress("检查本机已有资源");
  // Keep background work serial and interruptible. Manual updates use three
  // workers at most. Drain active checks before allowing any new attempt.
  const queue=[...paths];let failed=null;
  async function consume(){
   while(queue.length&&!failed){
    try{
    const p=queue.shift();
    pauseCheck();const e=m.assets[p],u=url(p,e);
    const present=await stable.match(u);
    let cached=present||await caches.match(u);
    if(!cached&&current.assets[p]?.sha256===e.sha256)cached=await caches.match(p+"?v="+version)||await caches.match(p);
    cached=await checked(cached,e,p);
    if(!cached){cached=await network(u,e,false,automatic,()=>progress("网络较慢，正在重试下载"));downloaded+=e.bytes;}else reused++;
    if(cached!==present)await stable.put(u,cached.clone());
    done++;progress("复用 "+reused+" 项 · 已取得新资源 "+Math.ceil(downloaded/1024)+" KB（原始大小）");
    }catch(err){failed=err;}
   }
  }
  await Promise.all(Array.from({length:automatic||!safeNetwork()?1:3},consume));
  if(failed)throw failed;
  // Stage only after verifying the exact published HTML. Never alias an old document
  // to a new version. Keeping a staged shell separate preserves all prior versions.
  pauseCheck();progress("正在获取新版页面");const doc=await network("/?iti_prepare="+encodeURIComponent(m.version),m.documents["/index.html"],true,automatic,()=>progress("正在重试获取新版页面"));
  const text=await doc.clone().text();if(!text.includes('window.PAGE_VER = "'+m.version+'"'))throw Error("页面版本不一致");
  const stage=await caches.open("iti-staged-"+m.version);
  await stage.put("/index.html",doc.clone());
  await stage.put("/release-manifest.json",new Response(JSON.stringify(m),{headers:{"content-type":"application/json"}}));
  done++;prepared=true;busy=false;autoPrepared=automatic;autoFailures=0;nextAuto=0;setShared(readyKey,{version:m.version});
  preparedNote="新资源 "+Math.ceil(downloaded/1024)+" KB（原始大小），复用 "+reused+" 项。"+(guarded()?"当前任务未结束，请完成或保存后返回首页/工具目录再更新。":"现在可安全更新当前页面。");
  if(!automatic||autoRevealed)panel("更新已校验，等待生效",m,preparedNote,[["应用更新",apply,true],["稍后",defer,false]]);
  if(automatic)scheduleActivation();
 }catch(error){
  busy=false;prepared=false;
  const why=error?.name==="QuotaExceededError"?"浏览器可用空间不足。请释放一些设备空间后重试。":String(error?.message).includes("完整性")?"资源校验失败，重试时会重新核对发布版本。":"请检查网络后重试，已校验的资源可以复用。";
  if(!automatic||autoRevealed)panel("本次更新未完成",m,"原页面和学习记录保持不变。"+why,[["重试",()=>check(true),true],["稍后",defer,false]]);
  if(automatic){nextAuto=Date.now()+Math.min(15*60000,60000*Math.pow(2,autoFailures++));}
 }finally{autoPreparing=false;autoAbort=null;}
}
async function apply(options={}){
 const automatic=options?.automatic===true;
 if(!prepared||!target||applying||read(pendingKey))return;
 if(automatic&&(!automaticSafe(IDLE_APPLY)||deferred(target)||target.version<=version)){releaseLease(autoApplyKey);return;}

 if(guarded()){if(automatic){releaseLease(autoApplyKey);return;}panel("更新已准备，先完成当前任务",target,"为避免丢失正在录制、转换、编辑、作答或同步的内容，请完成或保存后回到首页/工具目录，再点应用。",[["应用更新",apply,true],["稍后",defer,false]]);return;}
 // Require a controlling worker to serve the verified staged document even if the
 // connection drops immediately after click. No speculative success.
 if(!navigator.serviceWorker?.controller){
  if(automatic){releaseLease(autoApplyKey);scheduleController();return;}
  if(target.version>version){
   // This explicit click resumes ordinary forward auto-update. A subsequent
   // "稍后" still cancels it, and a rollback remains explicit only.
   try{if(deferred(target))localStorage.removeItem(laterKey);}catch(_){}
   autoPrepared=true;controllerFailures=0;scheduleController();
   panel("更新已准备，离线组件正在连接",target,"当前页面继续可用。离线组件就绪后，首页或工具目录空闲时会自动应用，无需反复点击。",[["应用更新",apply,true],["稍后",defer,false]]);return;
  }
  panel("更新已准备，离线组件尚未就绪",target,"当前页面继续可用。回退需等待离线组件就绪，再手动确认。",[["应用更新",apply,true],["稍后",defer,false]]);return;
 }
 applying=true;clearTimeout(activationTimer);activationTimer=0;clearTimeout(controllerTimer);controllerTimer=0;
 const u=new URL(location.href);u.searchParams.set("iti_update",target.version);u.searchParams.delete("iti_resume");
 if(!store(pendingKey,{version:target.version,from:version,scroll:window.scrollY,automatic,manifest:{version:target.version,title:target.title,changes:target.changes}})){
   applying=false;releaseLease(autoApplyKey);panel("暂时无法安全切换",target,"浏览器存储不可用，已保留旧页面。",[["关闭",hide,true]]);return;
 }
 // The previous privacy-safe C page has no protocol-2 ready hook. The user's
 // explicit rollback must persist that exact shell even if C's old controller
 // still owns this tab. Do not do this on mere prepare.
 if(target.version===privacyFloor&&version>privacyFloor){
  try{await commitApplied(target.version,{allowRollback:true});serverOlder=false;holdVersion=null;try{sessionStorage.removeItem(lowerKey);sessionStorage.removeItem(holdKey);}catch(_){} }catch(_){
   try{sessionStorage.removeItem(pendingKey);}catch(_){}
   applying=false;releaseLease(autoApplyKey);panel("暂时无法安全切换",target,"尚未确认可回退的完整页面，当前版本保留。",[["重试",apply,true],["稍后",defer,false]]);return;
  }
 }
 try{location.assign(u.href);}catch(_){applying=false;releaseLease(autoApplyKey);try{sessionStorage.removeItem(pendingKey);}catch(_){}panel("暂时无法切换页面",target,"当前版本保留，可稍后重试。",[["应用更新",apply,true],["稍后",defer,false]]);}
}
async function finish(){
 if(!initOK||finishing)return;
 const pending=read(pendingKey);if(!pending)return;
 if(pending.version===version){
  finishing=true;
  try{
   // The new app has actually booted. Promote its exact staged HTML before
   // declaring success, including migration from a still-controlling old SW.
   if(!await commitApplied(version,{allowRollback:!pending.automatic&&isVersion(pending.from)&&pending.from>version}))throw Error("newer release already confirmed");
   retainNavigation(version);
   try{sessionStorage.removeItem(pendingKey);}catch(_){}
   requestAnimationFrame(()=>window.scrollTo(0,Number(pending.scroll)||0));
   if(pending.automatic){
    setShared(autoApplyKey,{version,owner:tabId,until:Date.now()+120000,completed:true});
    panel("更新成功",{version},"网站已自动更新，学习记录与个人设置已保留。",[["完成",hide,true]]);
    const successBox=box;setTimeout(()=>{if(box===successBox)hide();},8500);
   }else panel("更新成功",pending.manifest,"当前页面已实际启用 "+version+"，学习记录与个人设置已保留。",[["完成",hide,true]]);
   box.dataset.success="true";ackApplied();
  }catch(_){
   retainNavigation(version);
   panel("已打开新版，离线确认未完成",pending.manifest,"暂时无法保存新版离线页面。当前页面保留，先完成或保存任务后再重试确认。",[["重试确认",finish,true],["关闭",hide,false]]);box.dataset.success="true";
  }finally{finishing=false;}
 }else{
  try{sessionStorage.removeItem(pendingKey);}catch(_){}
  panel("尚未切换到新版本",pending.manifest,"当前仍是 "+version+"，未宣称更新成功。",[["检查并重试",()=>check(true),true],["关闭",hide,false]]);
 }
}
function mountVersion(){
 const footer=document.getElementById("footer");if(!footer||footer.querySelector("#iti-version-button"))return;
 const b=btn("当前版本 "+version+" · 检查更新",()=>check(true),"iti-version-control");b.id="iti-version-button";footer.append(b);
}
async function start(){
 mountVersion();
 serverOlder=read(lowerKey)===version;
 if(read(holdKey)===version&&isVersion(version)){retainNavigation(version);ackApplied();}
 if(!current||window.__itiVideoToolOnly||starting)return;
 starting=true;
 if("serviceWorker" in navigator){
  try{
   reg=await navigator.serviceWorker.getRegistration();
   const installed=reg?.active?.scriptURL||reg?.waiting?.scriptURL||reg?.installing?.scriptURL;
   const oldQuery=installed&&new URL(installed).pathname==="/sw.js"&&new URL(installed).search;
   // Once a real modern document is running, normalize the legacy script URL.
   // The same origin/scope is retained. Registration does not reload other tabs.
   if((!reg&&document.body.dataset.page!=="updates")||(oldQuery&&navigator.onLine!==false))
    reg=await navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"});
   if(holdVersion)refreshWorker();
   scheduleOfflinePrime();
  }catch(_){}
 }
 if(!read(pendingKey))scheduleAutomatic(IDLE_PREPARE);
}
function lightOfflineMode(){return window.__ITI_PUBLIC_LIGHT_SHELL__===true||window.__ITI_LIGHT_TOOL_SHELL__===true;}
function safeOfflinePrimeRoute(){return lightOfflineMode()?initOK&&!document.hidden&&!guarded()&&!document.activeElement?.matches("input,textarea,select,[contenteditable=true]"):safeAutoRoute();}
function scheduleOfflinePrime(){
 // Prefer actual navigation and visible work. On a first incognito visit, never
 // compete with the useful foreground UI by preloading an entire offline shell.
 if(offlinePrimeSent||offlinePrimeTimer||!initOK||!safeNetwork()||document.hidden||!navigator.serviceWorker?.controller)return;
 offlinePrimeTimer=setTimeout(()=>{
  offlinePrimeTimer=0;
  if(offlinePrimeSent||!safeNetwork()||document.hidden||!safeOfflinePrimeRoute())return;
  if(Date.now()-lastInteraction<20000){scheduleOfflinePrime();return;}
  try{
   const light=lightOfflineMode();
   // Public reading/tools shell stays lightweight after startup too. Pass only
   // the already-used public modules; the SW independently limits this list.
   const paths=light&&Array.isArray(window.__ITI_LIGHT_OFFLINE_PATHS__)?window.__ITI_LIGHT_OFFLINE_PATHS__.slice(0,12):[];
   navigator.serviceWorker.controller.postMessage({type:light?"ITI_PRIME_OFFLINE_LIGHT":"ITI_PRIME_OFFLINE",version,paths});offlinePrimeSent=true;
  }catch(_){}
 },25000);
}
function onReady(){initOK=true;mountVersion();const pending=read(pendingKey);if(pending)finish();else reconcileOpenedVersion();scheduleAutomatic(IDLE_PREPARE);scheduleOfflinePrime();}
window.ITIUpdate={check,guarded,holdURL,ready:onReady,prepare};
window.addEventListener("iti:app-ready",onReady);
window.addEventListener("iti:boot-loaded",start,{once:true});
window.addEventListener("load",()=>{if(document.readyState==="complete"&&window.__ITI_APP_NAV_READY__)start();},{once:true});
window.addEventListener("online",()=>{lastCheck=0;ackAttempts=0;controllerFailures=0;ackApplied();reconcileOpenedVersion();scheduleAutomatic(IDLE_PREPARE);scheduleActivation();scheduleOfflinePrime();if(holdVersion)refreshWorker();});
navigator.serviceWorker?.addEventListener("controllerchange",()=>{protectOnControllerChange();reconcileOpenedVersion();offlinePrimeSent=false;clearTimeout(controllerTimer);controllerTimer=0;controllerFailures=0;scheduleActivation();scheduleOfflinePrime();});
function activity(){lastInteraction=Date.now();if(!offlinePrimeSent)scheduleOfflinePrime();if(autoPreparing&&!automaticSafe(0))autoAbort?.abort();scheduleActivation(3500);}
for(const type of ["pointerdown","keydown","input","touchstart","scroll"])document.addEventListener(type,activity,{capture:true,passive:true});
function routeActivity(){if(autoPreparing&&!automaticSafe(0))autoAbort?.abort();if(safeAutoRoute()){reconcileOpenedVersion();scheduleAutomatic(IDLE_PREPARE);scheduleActivation(3500);}if(safeOfflinePrimeRoute())scheduleOfflinePrime();}
new MutationObserver(routeActivity).observe(document.body,{attributes:true,attributeFilter:["data-page"]});
// Releasing a protected field may make the same route eligible again.
document.addEventListener("focusout",()=>setTimeout(routeActivity,0));
document.addEventListener("visibilitychange",()=>{if(document.hidden)autoAbort?.abort();else{ackAttempts=0;ackApplied();routeActivity();if(holdVersion)refreshWorker();}});
// A BFCache restoration is not a new boot. Revalidate without reloading while
// work is active; safe idle pages retain the normal background update policy.
window.addEventListener("pageshow",e=>{if(e.persisted){applying=false;if(read(pendingKey))finish();lastCheck=0;ackAttempts=0;ackApplied();reconcileOpenedVersion();routeActivity();if(safeNetwork())refreshWorker();}});
navigator.connection?.addEventListener?.("change",()=>{if(!safeNetwork())autoAbort?.abort();else routeActivity();});
setInterval(()=>{scheduleAutomatic();scheduleActivation();scheduleOfflinePrime();},300000);
})();
