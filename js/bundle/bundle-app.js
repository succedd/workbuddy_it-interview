/* =========================================================================
 *  js/bundle/bundle-app.js  —— **自动生成，请勿直接编辑**
 * =========================================================================
 *  由 tools/bundle-js.py 按依赖顺序拼接以下 18 个文件（应用主体：路由 / 首屏页面）：
 *    · js/theme.js
 *    · js/update-manager.js
 *    · js/daily-quote.js
 *    · js/docs-loader.js
 *    · js/sharecard.js
 *    · js/learning-data.js
 *    · js/cleanaway.js
 *    · js/qingjian.js
 *    · js/html-runner.js
 *    · js/video-ratio.js
 *    · js/learn-hub.js
 *    · js/hub.js
 *    · js/mock-rubrics.js
 *    · js/mock-depth.js
 *    · js/ai-revision-common.js
 *    · js/ai-revision-trust.js
 *    · js/ai-revision-client.js
 *    · js/app.js

 *
 *  为什么合并：实测 Cloudflare 到中国大陆链路约一半请求会卡死，请求数直接决定
 *  首屏能否加载成功（27 个文件全成功概率约 2.7%，4 个约 88%，详见脚本注释）。
 *
 *  ⚠️ 修改上述任一源文件后，必须重跑：python tools/bundle-js.py --write
 * ========================================================================= */

;/* ===== >> js/theme.js ===== */
/* Shared, local-only appearance preferences. No dependency, network or account writes. */
(function(){
"use strict";
if(window.ITITheme)return;
const key="it_hub_theme",root=document.documentElement;
const options=[
 ["light","经典浅色","清爽科技蓝"],
 ["dark","夜间深色","沉静藏蓝"],
 ["paper","纸感阅读","暖米色长文阅读"],
 ["aurora","极光紫","轻盈雾紫"],
 ["contrast","高对比石墨","清晰黑白与琥珀"],
 ["system","跟随系统","自动切换浅色 / 深色"]
];
const valid=v=>options.some(o=>o[0]===v)?v:"light";
let mode="light";
try{mode=valid(localStorage.getItem(key));}catch(_){}
const media=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
const effective=()=>mode==="system"?(media?.matches?"dark":"light"):mode;
const title=()=>options.find(o=>o[0]===mode)[1];
function apply(){
 const p=effective(),dark=p==="dark"||p==="contrast";
 root.dataset.palette=p;
 // Preserve the existing semantic dark/light hooks for diagrams, code highlighting and captcha.
 root.dataset.theme=dark?"dark":"light";
 const l=document.getElementById("hljs-light"),d=document.getElementById("hljs-dark");
 if(l)l.disabled=dark;if(d)d.disabled=!dark;
 const button=document.getElementById("theme-btn");
 if(button){
  button.dataset.choice=mode;
  button.setAttribute("aria-label","外观主题（当前"+title()+"）");
  button.title="外观主题："+title();
 }
 const settings=document.getElementById("theme-seg");
 settings?.querySelectorAll("button[data-t]").forEach(b=>{
  const selected=b.dataset.t===mode;
  b.classList.toggle("active",selected);b.setAttribute("aria-pressed",String(selected));
 });
 panel?.querySelectorAll("[role=menuitemradio]").forEach(b=>b.setAttribute("aria-checked",String(b.dataset.choice===mode)));
}
function set(value){
 mode=valid(value);try{localStorage.setItem(key,mode);}catch(_){}
 apply();
}
let panel=null,trigger=null;
function close(restore=false){
 if(!panel)return;
 panel.remove();panel=null;
 if(trigger?.isConnected){trigger.setAttribute("aria-expanded","false");if(restore)trigger.focus();}
 trigger=null;
}
function open(button){
 if(panel&&trigger===button){close();return;}
 close();trigger=button;
 panel=document.createElement("div");panel.id="theme-menu";panel.className="iti-theme-menu";panel.setAttribute("role","menu");panel.setAttribute("aria-label","选择外观主题");
 panel.innerHTML='<div class="iti-theme-heading" aria-hidden="true">外观主题 <small>仅保存在此浏览器</small></div><div class="iti-theme-build" aria-hidden="true">当前版本 '+(window.PAGE_VER||document.querySelector('meta[name="iti-recorder-version"]')?.content||'')+'</div>'+options.map(([id,label,desc])=>'<button type="button" role="menuitemradio" aria-checked="'+String(id===mode)+'" data-choice="'+id+'"><span class="iti-theme-swatch" aria-hidden="true"><i></i><i></i><i></i></span><span class="iti-theme-copy"><b>'+label+'</b><small>'+desc+'</small></span><span class="iti-theme-tick" aria-hidden="true">✓</span></button>').join("");
 document.body.append(panel);
 button.setAttribute("aria-expanded","true");
 panel.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{set(b.dataset.choice);close(true);}));
 panel.querySelector('[aria-checked="true"]')?.focus();
}
function bind(button=document.getElementById("theme-btn")){
 if(!button)return;
 if(panel&&trigger!==button)close();
 button.classList.add("iti-theme-trigger");
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.3 1.3 0 0 1 .9-2.2H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><path d="M7.5 10h.01M10 6.8h.01M14.6 7h.01M17 10h.01" stroke-width="3"/></svg>';
 button.setAttribute("type","button");button.setAttribute("aria-haspopup","menu");button.setAttribute("aria-controls","theme-menu");button.setAttribute("aria-expanded",String(panel&&trigger===button?true:false));
 button.onclick=()=>open(button);
 button.onkeydown=e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!panel)open(button);if(e.key==="ArrowUp")panel?.querySelector("button:last-child")?.focus();}};
 apply();
}
document.addEventListener("pointerdown",e=>{if(panel&&!panel.contains(e.target)&&!trigger?.contains(e.target))close();});
document.addEventListener("focusin",e=>{if(panel&&!panel.contains(e.target)&&e.target!==trigger)close();});
document.addEventListener("keydown",e=>{
 if(!panel)return;
 if(e.key==="Escape"){e.preventDefault();close(true);return;}
 const buttons=[...panel.querySelectorAll("button")],i=buttons.indexOf(document.activeElement);
 if(i<0)return;
 let n;
 if(e.key==="ArrowDown")n=(i+1)%buttons.length;
 else if(e.key==="ArrowUp")n=(i+buttons.length-1)%buttons.length;
 else if(e.key==="Home")n=0;else if(e.key==="End")n=buttons.length-1;else return;
 e.preventDefault();buttons[n].focus();
});
window.addEventListener("storage",e=>{if(e.key===key||e.key===null){mode=valid(e.key===key?e.newValue:null);apply();}});
const mediaChanged=()=>{if(mode==="system")apply();};
if(media?.addEventListener)media.addEventListener("change",mediaChanged);else media?.addListener?.(mediaChanged);
window.addEventListener("pageshow",()=>{try{mode=valid(localStorage.getItem(key));}catch(_){}apply();close();});
window.ITITheme={get:()=>mode,set,apply,bind,options,close};
apply();
})();

;/* ===== << js/theme.js ===== */

;/* ===== >> js/update-manager.js ===== */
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

;/* ===== << js/update-manager.js ===== */

;/* ===== >> js/daily-quote.js ===== */
/* ============================================================
 * 每日一句 · 实时在线模块（无本地内置数据）
 *  - 名言：Hitokoto (https://v1.hitokoto.cn)  CORS:*
 *  - 配图：LoremFlickr (https://loremflickr.com) 按名言类型关键词实时取图，CORS:* 可 canvas 合成
 *  - 每天不同：按「年内第几天」做 lock 保证当天稳定；按日期 localStorage 缓存保证当天不跳动
 *  - 节日联动（v20261001e）：当天有节日且用户未关闭节日背景时，横幅换节日专属
 *    深色配色 + 节日文案胶囊，分享卡同步；无节日/已关闭则保持每日轮换配色
 * ============================================================ */
(function () {
  "use strict";

  var CACHE_KEY = "dq_cache_v2";
  // Hitokoto 类型 -> 配图关键词（中文意境匹配）
  var KW = {
    i: "chinese,ink",        // 诗词
    k: "mountain,abstract",  // 哲学
    d: "library,books",      // 文学
    a: "anime,sky",          // 动画
    b: "comic,color",        // 漫画
    c: "game,neon",          // 游戏
    f: "code,screen",        // 网络
    g: "nature,cloud",       // 其他
    h: "film,cinema",        // 影视
    j: "music,night",        // 网易云
    l: "light,fun"           // 抖机灵
  };
  // 兜底名言（接口全挂时仍可展示，不含任何本地图）
  var FALLBACK = [
    { text: "我们所爱之物，昭示着我们究竟是谁。", author: "托马斯·阿奎纳" },
    { text: "知者不惑，仁者不忧，勇者不惧。", author: "《论语》" },
    { text: "技术应当服务于人，而非相反。", author: "佚名" }
  ];

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function dayOfYear() {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }
  // 每日配色：按「年内第几天」轮换横幅底色与点缀色（当天稳定，隔天自动换新；全部为深色系保证白字可读）
  var PALETTES = [
    { name: "靛蓝",   c1: "#1e3a8a", c2: "#3730a3", accent: "rgba(129,140,248,.22)" },
    { name: "松石绿", c1: "#064e3b", c2: "#047857", accent: "rgba(52,211,153,.20)" },
    { name: "紫罗兰", c1: "#4c1d95", c2: "#6d28d9", accent: "rgba(196,181,253,.22)" },
    { name: "玫瑰红", c1: "#831843", c2: "#9f1239", accent: "rgba(251,113,133,.20)" },
    { name: "青碧",   c1: "#134e4a", c2: "#0f766e", accent: "rgba(45,212,191,.20)" },
    { name: "暖橙",   c1: "#7c2d12", c2: "#9a3412", accent: "rgba(251,146,60,.20)" },
    { name: "深海蓝", c1: "#0c4a6e", c2: "#0369a1", accent: "rgba(56,189,248,.22)" },
    { name: "石墨灰", c1: "#1e293b", c2: "#334155", accent: "rgba(148,163,184,.20)" }
  ];
  function dayPalette() { return PALETTES[dayOfYear() % PALETTES.length]; }

  /* ---- 节日联动（v20261001e）----
   * 当天有节日且用户未关闭节日背景时，横幅改用节日专属深色配色与文案；
   * 无节日/已关闭则走上面的每日轮换配色。键与 js/festival.js 的 key 一一对应。 */
  var FEST_PAL = {
    newyear:     { c1: "#1e3a8a", c2: "#1d4ed8", accent: "rgba(147,197,253,.25)", wish: "新年快乐 · 万事顺遂" },
    spring:      { c1: "#7f1d1d", c2: "#b91c1c", accent: "rgba(252,165,165,.25)", wish: "新春快乐 · 万事如意" },
    lantern:     { c1: "#831843", c2: "#be123c", accent: "rgba(253,164,175,.25)", wish: "元宵快乐 · 团团圆圆" },
    qingming:    { c1: "#14532d", c2: "#15803d", accent: "rgba(134,239,172,.22)", wish: "清明 · 慎终追远" },
    labor:       { c1: "#7c2d12", c2: "#c2410c", accent: "rgba(253,186,116,.25)", wish: "劳动节快乐 · 致敬奋斗者" },
    children:    { c1: "#9d174d", c2: "#db2777", accent: "rgba(249,168,212,.25)", wish: "儿童节快乐 · 保持好奇" },
    dragonboat:  { c1: "#14532d", c2: "#047857", accent: "rgba(110,231,183,.22)", wish: "端午安康" },
    qixi:        { c1: "#831843", c2: "#a21caf", accent: "rgba(240,171,252,.25)", wish: "七夕快乐" },
    midautumn:   { c1: "#1e3a8a", c2: "#b45309", accent: "rgba(252,211,77,.25)", wish: "中秋快乐 · 人月两团圆" },
    double9:     { c1: "#713f12", c2: "#a16207", accent: "rgba(253,224,71,.22)", wish: "重阳 · 登高望远" },
    national:    { c1: "#7f1d1d", c2: "#b91c1c", accent: "rgba(252,165,165,.25)", wish: "国庆节快乐" },
    programmers: { c1: "#14532d", c2: "#16a34a", accent: "rgba(134,239,172,.22)", wish: "1024 · 节日快乐" },
    teachers:    { c1: "#713f12", c2: "#b45309", accent: "rgba(252,211,77,.25)", wish: "教师节快乐 · 感恩师长" },
    christmas:   { c1: "#166534", c2: "#15803d", accent: "rgba(252,165,165,.30)", wish: "圣诞快乐 · 平安喜乐" }
  };
  /* 当前生效的配色与节日（composeShare 合成分享卡时读取，与横幅保持一致） */
  var CUR = { pal: null, festName: "", wish: "" };

  /* ---- 节日主题文案池（v20261001f）：有节日时名言直接换成节日文案，按天稳定取一条、
   * 「换一条」在池内随机换；无节日仍走 Hitokoto。键与 js/festival.js 的 key 一一对应。 ---- */
  var FEST_QUOTES = {
    newyear: [
      { text: "新岁序开，同赴山海。愿你眼里有光，心中有梦，脚下有路。", author: "元旦寄语" },
      { text: "新年快乐！愿所有的好运，都在新的一年里如约而至。", author: "元旦寄语" },
      { text: "一元复始，万象更新；愿新年代码无 bug，来年更胜今年。", author: "元旦寄语" }
    ],
    spring: [
      { text: "爆竹声中一岁除，春风送暖入屠苏。新春快乐，阖家幸福！", author: "春节寄语" },
      { text: "愿新的一年：所求皆如愿，所行化坦途，多喜乐，长安宁。", author: "春节寄语" },
      { text: "辞旧迎新，山河锦绣；愿君岁岁平安，年年有为。", author: "春节寄语" }
    ],
    lantern: [
      { text: "火树银花合，星桥铁锁开。元宵快乐，团团圆圆！", author: "元宵寄语" },
      { text: "一碗汤圆，盛满团圆；愿你所念之人，皆在身边。", author: "元宵寄语" }
    ],
    qingming: [
      { text: "清明时节雨纷纷，路上行人欲断魂。慎终追远，珍惜眼前人。", author: "清明寄语" },
      { text: "气清景明，万物生长。愿你不负春光，砥砺前行。", author: "清明寄语" }
    ],
    labor: [
      { text: "人世间的一切幸福，都需要靠辛勤的劳动来创造。劳动节快乐！", author: "劳动节寄语" },
      { text: "致敬每一双创造美好的手——劳动最光荣！", author: "劳动节寄语" }
    ],
    children: [
      { text: "愿你出走半生，归来仍是少年。儿童节快乐！", author: "儿童节寄语" },
      { text: "永远保持好奇，永远热泪盈眶——这是最好的童年礼物。", author: "儿童节寄语" }
    ],
    dragonboat: [
      { text: "粽叶飘香，龙舟竞渡。端午安康，诸事顺遂！", author: "端午寄语" },
      { text: "路漫漫其修远兮，吾将上下而求索。端午安康！", author: "端午寄语" }
    ],
    qixi: [
      { text: "两情若是久长时，又岂在朝朝暮暮。七夕快乐！", author: "七夕寄语" },
      { text: "愿有岁月可回首，且以深情共白头。七夕快乐！", author: "七夕寄语" }
    ],
    midautumn: [
      { text: "但愿人长久，千里共婵娟。中秋快乐，阖家团圆！", author: "中秋寄语" },
      { text: "海上生明月，天涯共此时。愿人月两团圆。", author: "中秋寄语" }
    ],
    double9: [
      { text: "岁岁重阳，今又重阳。愿长辈福寿安康，笑口常开。", author: "重阳寄语" },
      { text: "登高望远，秋光正好。重阳安康！", author: "重阳寄语" }
    ],
    national: [
      { text: "山河远阔，国泰民安；愿以寸心寄华夏，且将岁月赠山河。", author: "国庆献礼" },
      { text: "家有山河锦绣，国有岁月芳华。祝祖国生日快乐，愿你假期愉快！", author: "国庆献礼" },
      { text: "以青春之名，书写清澈挚爱；以心中红星，献礼盛世中华。", author: "国庆献礼" },
      { text: "你所站立的地方，正是你的中国；你怎么样，中国便怎么样。", author: "国庆献礼" }
    ],
    programmers: [
      { text: "代码改变世界，而你正在其中。1024 程序员节快乐！", author: "1024 寄语" },
      { text: "愿你的生活如代码般简洁，如算法般高效。1024 节日快乐！", author: "1024 寄语" },
      { text: "愿你 commit 全绿，永无 996。程序员节快乐！", author: "1024 寄语" }
    ],
    teachers: [
      { text: "师者，所以传道受业解惑也。教师节快乐，感恩每一位引路人！", author: "教师节寄语" },
      { text: "三尺讲台系国运，一支粉笔写春秋。老师，您辛苦了！", author: "教师节寄语" }
    ],
    christmas: [
      { text: "铃儿响叮当，愿望挂枝头。圣诞快乐，愿你所盼皆成真。", author: "圣诞寄语" },
      { text: "愿你的代码 merry，屏幕 bright。圣诞快乐，平安喜乐！", author: "圣诞寄语" }
    ]
  };
  function kwFor(t) { return KW[t] || "nature,sky"; }
  function imgUrl(kw, lock) { return "https://loremflickr.com/1600/900/" + kw + "?lock=" + lock; }

  function fetchQuote() {
    var url = "https://v1.hitokoto.cn/?encode=json&c=i&c=k&c=d&c=a&c=b&c=c&c=f&c=g&c=h&c=j&c=l";
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("hitokoto " + r.status);
      return r.json();
    }).then(function (j) {
      return {
        text: j.hitokoto || "",
        author: j.from_who || j.from || "佚名",
        type: j.type || "g",
        id: j.id || ""
      };
    });
  }

  function getCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) { return null; }
  }
  function setCache(o) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(o)); } catch (e) {}
  }

  function mount(el) {
    if (!el) return;
    el.innerHTML =
      '<div class="daily-quote">' +
        '<img class="daily-quote__bg" alt="">' +
        '<div class="daily-quote__overlay"></div>' +
        '<div class="daily-quote__inner">' +
          '<span class="daily-quote__label">💡 每日一句 · <span id="dq-date"></span></span>' +
          '<div class="daily-quote__text" id="dq-text"><span class="daily-quote__spinner"></span> 正在为你准备今天的灵感…</div>' +
          '<div class="daily-quote__author" id="dq-author"></div>' +
          '<div class="daily-quote__actions">' +
            '<span class="dq-btn" id="dq-shuffle">🎲 换一条</span>' +
            '<span class="dq-btn" id="dq-share">🖼️ 分享图片</span>' +
          '</div>' +
        '</div>' +
      '</div>';

    var d = new Date();
    var dateLabel = (d.getMonth() + 1) + "月" + d.getDate() + "日";
    document.getElementById("dq-date").textContent = dateLabel;

    // 节日联动：data-festival 属性在（=用户未关闭节日背景且今天有节日）时换装，否则走每日轮换配色
    var fest = null;
    try {
      if (window.FestivalBG && document.documentElement.hasAttribute("data-festival")) fest = FestivalBG.today();
    } catch (e) {}
    var fpal = fest && FEST_PAL[fest.key] ? FEST_PAL[fest.key] : null;
    var festPool = fest && FEST_QUOTES[fest.key] ? FEST_QUOTES[fest.key] : [];
    var pal = fpal || dayPalette();
    CUR.pal = pal;
    CUR.festName = fpal ? fest.name : "";
    CUR.wish = fpal ? fpal.wish : "";

    // 每日配色：横幅底色渐变 + 点缀色（覆盖 CSS 默认深色，隔天自动换；节日当天用节日配色）
    var box = el.querySelector(".daily-quote");
    if (box) {
      box.style.background = "linear-gradient(135deg, " + pal.c1 + ", " + pal.c2 + ")";
      box.style.setProperty("--dq-accent", pal.accent);
    }

    // 节日文案：标签换 🎉 并追加节日胶囊（无节日不动，保持原样）
    var labelPill = el.querySelector(".daily-quote__label");
    if (fpal && labelPill) {
      labelPill.innerHTML = "🎉 每日一句 · <span id=\"dq-date\"></span>";
      document.getElementById("dq-date").textContent = dateLabel;
      var festPill = document.createElement("span");
      festPill.className = "daily-quote__label daily-quote__fest";
      festPill.textContent = fpal.wish;
      labelPill.parentNode.insertBefore(festPill, labelPill.nextSibling);
    }

    // 节日风背景：整幅横幅改为节日风格（金色星点 + 节日色光晕，不加载随机图），见 css .daily-quote.is-fest
    if (fpal && box) {
      box.classList.add("is-fest");
      var STAR_POS = [[6,18],[14,72],[24,35],[38,80],[52,15],[66,68],[78,28],[88,75],[94,20],[46,55]];
      var stars = document.createElement("div");
      stars.className = "daily-quote__stars";
      var html = "";
      for (var si = 0; si < STAR_POS.length; si++) {
        html += '<span style="left:' + STAR_POS[si][0] + '%;top:' + STAR_POS[si][1] + '%;animation-delay:' + (si * 0.37).toFixed(2) + 's">' + (si % 3 === 0 ? "★" : "✦") + "</span>";
      }
      stars.innerHTML = html;
      box.insertBefore(stars, box.querySelector(".daily-quote__inner"));
    }

    var bg = el.querySelector(".daily-quote__bg");
    var textEl = document.getElementById("dq-text");
    var authorEl = document.getElementById("dq-author");

    function paint(q, opts) {
      opts = opts || {};
      textEl.classList.remove("loading");
      textEl.textContent = "“" + q.text + "”";
      authorEl.innerHTML = "—— <b>" + (q.author || "佚名") + "</b>";
      if (CUR.festName) { bg.classList.remove("show"); return; } // 节日模式：不加载随机图，保持节日风格底
      var lock = opts.fresh ? Math.floor(Math.random() * 100000) : dayOfYear();
      var url = imgUrl(kwFor(q.type), lock);
      bg.classList.remove("show");
      bg.crossOrigin = "anonymous";
      bg.onload = function () { bg.classList.add("show"); };
      bg.onerror = function () { bg.classList.remove("show"); }; // 图挂了就保留渐变底
      bg.src = url;
    }

    function load(useCache) {
      // 节日模式：直接上节日文案池（按年内天取一条，当天稳定），不走 Hitokoto 与缓存
      if (festPool.length) {
        paint(festPool[dayOfYear() % festPool.length]);
        return;
      }
      if (useCache) {
        var c = getCache();
        if (c && c.date === todayStr() && c.text) {
          paint(c);
          return;
        }
      }
      fetchQuote().then(function (q) {
        q.date = todayStr();
        setCache(q);
        paint(q);
      }).catch(function () {
        var f = FALLBACK[dayOfYear() % FALLBACK.length];
        textEl.classList.remove("loading");
        textEl.textContent = "“" + f.text + "”";
        authorEl.innerHTML = "—— <b>" + f.author + "</b> <span style='opacity:.6;font-size:12px'>(离线兜底)</span>";
      });
    }

    document.getElementById("dq-shuffle").addEventListener("click", function () {
      textEl.classList.add("loading");
      textEl.innerHTML = '<span class="daily-quote__spinner"></span> 换一条中…';
      authorEl.textContent = "";
      // 节日模式：在节日文案池内随机换
      if (festPool.length) {
        paint(festPool[Math.floor(Math.random() * festPool.length)]);
        return;
      }
      fetchQuote().then(function (q) {
        paint(q, { fresh: true });
      }).catch(function () {
        textEl.classList.remove("loading");
        textEl.textContent = "😅 暂时没取到，换个网络再试？";
      });
    });

    document.getElementById("dq-share").addEventListener("click", function () {
      composeShare(bg, textEl.textContent, authorEl.textContent);
    });

    // —— 鼠标放到名言上 → 背景图缓缓放大、提亮；移开恢复 ——
    var inner = el.querySelector(".daily-quote__inner");
    if (box && inner) {
      inner.addEventListener("mouseenter", function () { box.classList.add("is-hover"); });
      inner.addEventListener("mouseleave", function () { box.classList.remove("is-hover"); });
      // 触屏设备：点击切换（touchstart 后立即生效，click 时移除）
      inner.addEventListener("touchstart", function () { box.classList.add("is-hover"); }, { passive: true });
      inner.addEventListener("touchend", function () {
        setTimeout(function () { box.classList.remove("is-hover"); }, 1200);
      }, { passive: true });
    }

    load(true);
  }

  /* —— 分享：背景图 + 名言合成 1200x630 社交卡，下载 + 尝试复制 —— */
  function composeShare(bgImg, text, author) {
    text = (text || "").replace(/^[“"「]|[”"」]$/g, "");
    author = (author || "").replace(/^——\s*/, "");
    var W = 1200, H = 630;
    var pal = CUR.pal || dayPalette(); // 分享卡底色跟随横幅当前配色（节日当天同节日色）
    var festName = CUR.festName;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d");

    var FONT_QUOTE = "600 54px 'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Source Han Sans SC',serif";
    var FONT_AUTHOR = "italic 300 32px 'PingFang SC','Microsoft YaHei',serif";
    var FONT_META = "500 22px 'PingFang SC','Microsoft YaHei',sans-serif";
    var FONT_BADGE = "600 18px 'PingFang SC','Microsoft YaHei',sans-serif";
    var FONT_FOOTER = "500 22px 'PingFang SC','Microsoft YaHei',sans-serif";

    var draw = function () {
      // 1) 底色（图片缺失/跨域污染时兜底）
      var gradBG = ctx.createLinearGradient(0, 0, W, H);
      gradBG.addColorStop(0, pal.c1);
      gradBG.addColorStop(1, pal.c2);
      ctx.fillStyle = gradBG; ctx.fillRect(0, 0, W, H);

      // 2) 背景图（已 crossOrigin，未污染即可绘制）
      try {
        if (bgImg && bgImg.complete && bgImg.naturalWidth) {
          var r = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight);
          var dw = bgImg.naturalWidth * r, dh = bgImg.naturalHeight * r;
          ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        }
      } catch (e) { /* tainted: 忽略，用底色 */ }

      // 3) 多层暗色叠层（增加深度与文字可读性）
      var baseOv = ctx.createLinearGradient(0, 0, 0, H);
      baseOv.addColorStop(0, "rgba(8,12,20,.30)");
      baseOv.addColorStop(0.55, "rgba(8,12,20,.55)");
      baseOv.addColorStop(1, "rgba(8,12,20,.85)");
      ctx.fillStyle = baseOv; ctx.fillRect(0, 0, W, H);

      // 4) 顶部柔和光晕（跟随当日点缀色，提升层次感）
      var glow = ctx.createRadialGradient(180, 0, 0, 180, 0, 720);
      glow.addColorStop(0, pal.accent);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

      // 4.5) 节日模式：金色星点点缀，与横幅节日风背景呼应
      if (festName) {
        ctx.save();
        ctx.font = "300 34px 'PingFang SC','Georgia',serif";
        ctx.fillStyle = "rgba(253,230,138,.95)";
        var starPos = [[180, 140], [1050, 110], [980, 500], [240, 500], [620, 92], [1120, 300], [92, 300]];
        for (var i = 0; i < starPos.length; i++) {
          ctx.globalAlpha = 0.45 + 0.45 * Math.abs(Math.sin(i * 1.7));
          ctx.fillText(i % 3 === 0 ? "★" : "✦", starPos[i][0], starPos[i][1]);
        }
        ctx.restore();
      }

      // 5) 大号装饰性引号（右上角半透明 ❝）
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,.10)";
      ctx.font = "300 320px 'PingFang SC','Georgia','Times New Roman',serif";
      ctx.textBaseline = "alphabetic";
      ctx.fillText("❝", W - 230, 290);
      ctx.restore();

      // 6) 顶部品牌徽章（圆角胶囊 + 细边框；节日当天带节日名）
      drawBadge(ctx, 60, 56, (festName ? "🎉 " + festName + " · " : "💡  ") + "IT 面试题库 · 每日一句", {
        fill: "rgba(255,255,255,.10)",
        stroke: "rgba(255,255,255,.28)",
        text: "rgba(255,255,255,.95)",
        font: FONT_BADGE
      });

      // 7) 名言正文（智能换行，垂直居中偏上）
      var maxLines = 4;
      var lineHeight = 78;
      var paddingX = 100;
      var maxW = W - paddingX * 2;
      var fullText = "「" + text + "」";
      ctx.font = FONT_QUOTE;
      var lines = smartWrap(ctx, fullText, maxW, maxLines);

      var quoteBlockH = lines.length * lineHeight;
      var quoteStartY = (H - quoteBlockH) / 2 + 10; // 略偏上，让作者与底部留白更平衡

      // 名言投影增强可读性
      ctx.shadowColor = "rgba(0,0,0,.55)";
      ctx.shadowBlur = 24; ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      lines.forEach(function (ln, i) {
        ctx.fillText(ln, paddingX, quoteStartY + i * lineHeight);
      });
      ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

      // 8) 作者分隔线 + 作者名
      var authorY = quoteStartY + quoteBlockH + 28;
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.fillRect(paddingX, authorY, 60, 3);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.font = FONT_AUTHOR;
      ctx.fillText("—— " + author, paddingX, authorY + 42);

      // 9) 底部分隔线
      var footY = H - 56;
      ctx.fillStyle = "rgba(255,255,255,.12)";
      ctx.fillRect(60, footY - 28, W - 120, 1);

      // 10) 页脚：左品牌名 / 右日期 + 域名
      ctx.fillStyle = "rgba(255,255,255,.70)";
      ctx.font = FONT_FOOTER;
      ctx.textAlign = "left";
      ctx.fillText(festName ? "每日一句 · " + festName : "每日一句", 60, footY);

      var d = new Date();
      var dateStr = (d.getMonth() + 1) + "月" + d.getDate() + "日 · " + d.getFullYear();
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.font = "500 20px 'PingFang SC','Microsoft YaHei',sans-serif";
      ctx.fillText(dateStr + "   ·   " + location.host, W - 60, footY);
      ctx.textAlign = "left";

      // 11) 导出 PNG + 下载 + 尝试复制
      cv.toBlob(function (blob) {
        if (!blob) { alert("当前图片跨域，无法合成，可长按横幅截图分享"); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = "daily-quote-" + d.getFullYear() + (d.getMonth()+1 < 10 ? "0"+(d.getMonth()+1) : (d.getMonth()+1)) + (d.getDate() < 10 ? "0"+d.getDate() : d.getDate()) + ".png";
        document.body.appendChild(a); a.click(); a.remove();
        try {
          if (navigator.clipboard && window.ClipboardItem) {
            navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
              .then(function () { if (window.U && U.toast) U.toast("已复制到剪贴板并下载", "success"); })
              .catch(function () {});
          }
        } catch (e) {}
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }, "image/png");
    };

    if (bgImg && !bgImg.complete) { bgImg.onload = draw; bgImg.onerror = draw; }
    else draw();
  }

  function drawBadge(ctx, x, y, text, st) {
    ctx.save();
    ctx.font = st.font;
    var tw = ctx.measureText(text).width;
    var padX = 22, padY = 12;
    var fs = parseInt((st.font.match(/(\d+)px/) || ["0", "18"])[1], 10) || 18;
    var w = tw + padX * 2, h = fs + padY * 2 - 6;
    var r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();
    ctx.fillStyle = st.text;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + padX, y + h / 2 + 1);
    ctx.restore();
  }

  /* 智能换行：优先在中文标点处断行，控制在 maxLines 行内 */
  function smartWrap(ctx, text, maxW, maxLines) {
    var chars = text.split("");
    var lines = [], cur = "";
    var PUNCT = /[，。！？；：、,!?;:.\s]/;
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur) {
        // 在当前行最近 8 个字符内找最佳断点（标点优先）
        var bestIdx = -1;
        var from = Math.max(0, cur.length - 8);
        for (var j = cur.length - 1; j >= from; j--) {
          if (PUNCT.test(cur[j])) { bestIdx = j; break; }
        }
        if (bestIdx >= from) {
          lines.push(cur.substring(0, bestIdx + 1));
          cur = cur.substring(bestIdx + 1) + ch;
        } else {
          lines.push(cur); cur = ch;
        }
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    // 限制最大行数；超长截断加省略号
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (last.length && ctx.measureText(last + "…").width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + "…";
    }
    return lines;
  }

  window.DailyQuote = { mount: mount };
})();

;/* ===== << js/daily-quote.js ===== */

;/* ===== >> js/docs-loader.js ===== */
/* Public tutorial catalogue and direction bodies. No question DB or eager full-text load. */
(function () {
  "use strict";
  if(window.DocsLoader?.loadDirection)return;
  const catalogPath="/js/docs/lazy-catalog.js", requests=new Map();
  function script(path, ready){
    if(ready())return Promise.resolve(true);
    if(window.itiPublicDocScript)return window.itiPublicDocScript(path,ready);
    if(requests.has(path))return requests.get(path);
    const job=new Promise(resolve=>{
      const tag=document.createElement("script");let done=false;
      const finish=ok=>{if(done)return;done=true;clearTimeout(timer);tag.remove();resolve(ok&&ready());};
      const timer=setTimeout(()=>finish(false),35000);
      tag.src=window.itiAsset?window.itiAsset(path):path;tag.async=true;const h=window.ITI_RELEASE?.assets[path]?.sha256;if(h){tag.integrity="sha256-"+btoa(String.fromCharCode(...h.match(/../g).map(x=>parseInt(x,16))));tag.crossOrigin="anonymous";}
      tag.onload=()=>finish(true);tag.onerror=()=>finish(false);document.head.appendChild(tag);
    }).finally(()=>requests.delete(path));
    requests.set(path,job);return job;
  }
  const ready=()=>!!window.ITIDocsCatalog?.dirs?.length;
  async function load(){
    if(!await script(catalogPath,ready))return false;
    window.DOCS=window.ITIDocsCatalog;
    const paths=window.__ITI_LIGHT_OFFLINE_PATHS__;
    if(Array.isArray(paths)&&!paths.includes(catalogPath))paths.push(catalogPath);
    return true;
  }
  async function loadDirection(id){
    if(!await load())return false;
    const dir=window.DOCS.dirs.find(d=>d.id===id);
    if(!dir)return false;
    if(dir.levels.every(l=>l.chapters.every(c=>!c.hasBody||typeof c.body==="string")))return true;
    if(!/^[a-z0-9-]+$/.test(id))return false;
    if(!await script("/js/docs/lazy-body-"+id+".js",()=>!!window.ITIDocBodies?.[id]))return false;
    const map=window.ITIDocBodies[id];
    for(const lv of dir.levels)for(const ch of lv.chapters){
      const row=map[lv.id+"/"+ch.id];
      if(!row||typeof row.body!=="string"||typeof ch.hasBody!=="boolean"||!!row.body!==ch.hasBody||!Array.isArray(row.practice))return false;
    }
    for(const lv of dir.levels)for(const ch of lv.chapters){const row=map[lv.id+"/"+ch.id];ch.body=row.body;ch.practice=row.practice;if(row.guide&&typeof row.guide==="object")ch.guide=row.guide;}
    return true;
  }
  window.DocsLoader={load,loadDirection,isReady:ready,warmup:()=>Promise.resolve(false)};
})();

;/* ===== << js/docs-loader.js ===== */

;/* ===== >> js/sharecard.js ===== */
/* 题目分享卡片：用 canvas 渲染一张精美的题目卡片 PNG
 * - 移动端优先走 navigator.share({files}) 直接分享到微信，桌面降级为下载
 * - 二维码走外部服务，加载失败（或画布被跨域污染）时自动降级为纯文字网址
 */
(function () {
  const W = 800, H = 1120;          // 逻辑尺寸（导出时按 2 倍像素，保证清晰）
  const SCALE = 2;
  const PAD = 40;                   // 卡片外边距
  const CARD_W = W - PAD * 2;       // 720
  const CARD_H = H - PAD * 2;       // 1040
  const HEAD_H = 420;               // 顶部渐变区高度
  const X0 = PAD, Y0 = PAD;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* 去掉 Markdown 标记，取纯文本摘要 */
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

  /* 结构化答案摘要：保留「编号 / 要点 / 分段」的层次。
     旧版把答案整体 stripMd 成一段再硬折 7 行，编号和段落全糊在一起，观感很差。
     这里按空行和行首编号/项目符号切块，每块独立折行绘制，块间留缝。 */
  function answerBlocks(src, maxBlocks) {
    const text = String(src || "").replace(/```[\s\S]*?```/g, " ").replace(/\r\n/g, "\n");
    const blocks = [];
    let cur = "";
    const flush = () => {
      const s = stripMd(cur).trim();
      if (s) blocks.push(s);
      cur = "";
    };
    for (const raw of text.split("\n")) {
      const line = raw.trim();
      if (!line) { flush(); continue; }
      if (/^([0-9]{1,2}[.、)]|[①②③④⑤⑥⑦⑧⑨⑩]|[-*+]\s|#{1,6}\s)/.test(line)) {
        flush();
        cur = line;
      } else {
        cur = cur ? cur + " " + line : line;
      }
    }
    flush();
    return blocks.slice(0, maxBlocks);
  }

  /* 逐字符折行（中文无空格，不能按词折行） */
  function wrap(ctx, text, maxW, maxLines) {
    const lines = [];
    let cur = "";
    for (const ch of String(text || "")) {
      if (ch === "\n") { lines.push(cur); cur = ""; if (lines.length >= maxLines) break; continue; }
      const t = cur + ch;
      if (ctx.measureText(t).width > maxW && cur) {
        lines.push(cur);
        if (lines.length >= maxLines) { cur = ""; break; }
        cur = ch;
      } else cur = t;
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines) {
      // 末行放不下时补省略号
      let last = lines[maxLines - 1];
      while (last && ctx.measureText(last + "…").width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + "…";
    }
    return lines;
  }

  function drawPill(ctx, x, y, text, opt) {
    opt = opt || {};
    ctx.font = (opt.font || "500 21px") + ' -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    const tw = ctx.measureText(text).width;
    const h = 42, padX = 16;
    const w = tw + padX * 2;
    ctx.fillStyle = opt.bg || "#EFF6FF";
    rr(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = opt.fg || "#1D4ED8";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + padX, y + h / 2 + 1);
    return w;
  }

  /* 画卡片主体（二维码随后叠加） */
  function drawCard(ctx, q, meta) {
    ctx.clearRect(0, 0, W, H);
    // 外层底色
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(0, 0, W, H);

    // 卡片裁剪区
    ctx.save();
    rr(ctx, X0, Y0, CARD_W, CARD_H, 36);
    ctx.clip();

    // 顶部渐变
    const g = ctx.createLinearGradient(X0, Y0, X0 + CARD_W, Y0 + HEAD_H);
    g.addColorStop(0, "#1E40AF");
    g.addColorStop(0.55, "#2563EB");
    g.addColorStop(1, "#6D28D9");
    ctx.fillStyle = g;
    ctx.fillRect(X0, Y0, CARD_W, HEAD_H);
    // 渐变区装饰圆
    ctx.fillStyle = "rgba(255,255,255,.07)";
    ctx.beginPath(); ctx.arc(X0 + CARD_W - 60, Y0 + 40, 130, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(X0 + 40, Y0 + HEAD_H - 30, 90, 0, Math.PI * 2); ctx.fill();

    // 品牌
    const bx = X0 + 40, by = Y0 + 44;
    ctx.fillStyle = "rgba(255,255,255,.20)";
    rr(ctx, bx, by, 44, 44, 12); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = '700 20px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textBaseline = "middle";
    ctx.fillText("IT", bx + 10, by + 23);
    ctx.font = '700 25px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText("IT 面试题库", bx + 58, by + 17);
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = '15px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(location.host, bx + 58, by + 38);

    // 题目标题
    ctx.fillStyle = "#fff";
    ctx.font = '700 38px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    const titleLines = wrap(ctx, q.title, CARD_W - 80, 4);
    let ty = Y0 + 150;
    for (const ln of titleLines) { ctx.fillText(ln, X0 + 40, ty); ty += 54; }

    // 下半部白底
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(X0, Y0 + HEAD_H, CARD_W, CARD_H - HEAD_H);

    // 标签
    let px = X0 + 40;
    const py = Y0 + HEAD_H + 40;
    const tags = meta.tags.slice(0, 3);
    for (const t of tags) {
      const w = drawPill(ctx, px, py, t);
      px += w + 12;
      if (px > X0 + CARD_W - 120) break;
    }

    // 参考答案摘要（按编号/要点分块绘制，块间留缝，不再整段糊在一起）
    ctx.fillStyle = "#94A3B8";
    ctx.font = '500 19px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText("参考答案", X0 + 40, Y0 + HEAD_H + 128);
    ctx.fillStyle = "#334155";
    ctx.font = '25px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    let ay = Y0 + HEAD_H + 162;
    let budget = meta.answerLines || 7;
    for (let bi = 0; bi < meta.answerBlocks.length && budget > 0; bi++) {
      const isLastBlock = bi === meta.answerBlocks.length - 1;
      const lines = wrap(ctx, meta.answerBlocks[bi], CARD_W - 80, budget);
      budget -= lines.length;
      if (budget <= 0 && !isLastBlock && !/…$/.test(lines[lines.length - 1])) {
        let last = lines[lines.length - 1];
        while (last && ctx.measureText(last + "…").width > CARD_W - 80) last = last.slice(0, -1);
        lines[lines.length - 1] = last + "…";
      }
      for (const ln of lines) { ctx.fillText(ln, X0 + 40, ay); ay += 42; }
      if (budget > 0) ay += 10;   // 块间距
    }

    // 底部分隔线
    const fy = Y0 + CARD_H - 130;
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X0 + 40, fy); ctx.lineTo(X0 + CARD_W - 40, fy); ctx.stroke();

    // 左下文案 + 网址
    ctx.fillStyle = "#64748B";
    ctx.font = '18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(meta.hasQr ? "微信扫码查看完整答案与解析" : "复制链接到浏览器查看完整答案", X0 + 40, fy + 38);
    ctx.fillStyle = "#2563EB";
    ctx.font = '700 21px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    const urlTxt = meta.url.replace(/^https?:\/\//, "");
    ctx.fillText(urlTxt.length > 34 ? urlTxt.slice(0, 34) + "…" : urlTxt, X0 + 40, fy + 74);

    ctx.restore();
  }

  /* 二维码：失败或跨域污染时返回 null，卡片降级为纯文字 */
  function loadQr(url) {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      const done = v => resolve(v);
      const t = setTimeout(() => done(null), 6000);
      img.onload = () => { clearTimeout(t); done(img); };
      img.onerror = () => { clearTimeout(t); done(null); };
      img.src = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=" + encodeURIComponent(url);
    });
  }

  function drawQr(ctx, img) {
    const size = 104;
    const x = X0 + CARD_W - 40 - size;
    const y = Y0 + CARD_H - 122;
    ctx.save();
    rr(ctx, x - 6, y - 6, size + 12, size + 12, 12);
    ctx.fillStyle = "#fff"; ctx.fill();
    ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    try { ctx.drawImage(img, x, y, size, size); } catch (e) {}
  }

  const ShareCard = {
    /* 题目对象 → meta */
    meta(q, url) {
      const tags = [];
      if (q.catName) tags.push(q.catName);
      if (q.difficulty) tags.push(q.difficulty);
      if (q.years) tags.push(q.years);
      if (q.type && tags.length < 3) tags.push(q.type);
      return {
        url,
        tags: tags.length ? tags : ["面试题"],
        answerBlocks: answerBlocks(q.answer || q.body || "", 8),
        answerLines: 7
      };
    },

    /* 渲染卡片，返回 {canvas, meta}（二维码可用时已叠加） */
    async render(q, url) {
      const meta = ShareCard.meta(q, url);
      const cv = document.createElement("canvas");
      cv.width = W * SCALE; cv.height = H * SCALE;
      const ctx = cv.getContext("2d");
      ctx.scale(SCALE, SCALE);
      ctx.textBaseline = "alphabetic";

      // 先按无二维码排版（底部文案不同），拿到二维码后重绘并叠加
      meta.hasQr = false;
      drawCard(ctx, q, meta);
      const qr = await loadQr(url);
      if (qr) {
        // 校验是否污染画布：污染则 toDataURL 抛错，此时放弃二维码
        try { cv.toDataURL("image/png"); meta.hasQr = true; } catch (e) { meta.hasQr = false; }
      }
      if (meta.hasQr) {
        drawCard(ctx, q, meta); drawQr(ctx, qr);
        // 二次校验：二维码服务未正确返回 CORS 时画布会被污染，toDataURL 抛 SecurityError；此时降级为无二维码卡片
        try { cv.toDataURL("image/png"); }
        catch (e) { meta.hasQr = false; drawCard(ctx, q, meta); }
      }
      return { canvas: cv, meta };
    },

    /* canvas → PNG 文件 */
    toFile(canvas, filename) {
      return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
          if (!blob) { reject(new Error("toBlob failed")); return; }
          resolve(new File([blob], filename, { type: "image/png" }));
        }, "image/png");
      });
    }
  };

  /* ============================ 学习周报分享卡 ============================ */
  function weekCardRender(st) {
    st = st || {};
    return new Promise((resolve, reject) => {
      const W = 800, H = 1120, S = 2, PAD = 40;
      const cv = document.createElement("canvas");
      cv.width = W * S; cv.height = H * S;
      const ctx = cv.getContext("2d");
      ctx.scale(S, S); ctx.textBaseline = "alphabetic";
      const F = (w, px) => w + " " + px + "px -apple-system, \"PingFang SC\", \"Microsoft YaHei\", sans-serif";
      const CX = PAD, CY = PAD, CW = W - PAD * 2, CH = H - PAD * 2;
      try {
        ctx.fillStyle = "#F1F5F9"; ctx.fillRect(0, 0, W, H);
        ctx.save();
        rr(ctx, CX, CY, CW, CH, 36); ctx.clip();
        const g = ctx.createLinearGradient(CX, CY, CX + CW, CY + 320);
        g.addColorStop(0, "#1E40AF"); g.addColorStop(0.55, "#2563EB"); g.addColorStop(1, "#6D28D9");
        ctx.fillStyle = g; ctx.fillRect(CX, CY, CW, 320);
        ctx.fillStyle = "rgba(255,255,255,.07)";
        ctx.beginPath(); ctx.arc(CX + CW - 50, CY + 30, 120, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = F("700", 24);
        ctx.fillText("IT 面试题库 · 学习周报", CX + 40, CY + 66);
        ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = F("500", 17);
        ctx.fillText(String(st.range || ""), CX + 40, CY + 98);
        ctx.font = F("700", 40);
        ctx.fillText(String(st.slogan || "坚持就是胜利").slice(0, 15), CX + 40, CY + 210);
        ctx.fillStyle = "#FFFFFF"; ctx.fillRect(CX, CY + 320, CW, CH - 320);
        const stats = [["本周刷题", st.total || 0, "#2563EB"], ["打卡天数", st.days || 0, "#D97706"], ["新增薄弱", st.weakNew || 0, "#DC2626"]];
        stats.forEach((it, i) => {
          const cx = CX + 40 + (i + 0.5) * (CW - 80) / 3;
          ctx.textAlign = "center";
          ctx.fillStyle = it[2]; ctx.font = F("800", 54);
          ctx.fillText(String(it[1]), cx, CY + 432);
          ctx.fillStyle = "#94A3B8"; ctx.font = F("500", 18);
          ctx.fillText(it[0], cx, CY + 464);
          ctx.textAlign = "left";
        });
        ctx.fillStyle = "#94A3B8"; ctx.font = F("500", 17);
        ctx.fillText("每日刷题分布", CX + 40, CY + 545);
        const bBase = CY + 705, bMax = 125;
        const maxN = Math.max(1, ...(st.daily || []).map(d => d.n || 0));
        (st.daily || []).forEach((d, i) => {
          const cx = CX + 40 + (i + 0.5) * (CW - 80) / 7;
          const h = d.n ? Math.max(8, Math.round(d.n / maxN * bMax)) : 4;
          ctx.fillStyle = d.label === "今" ? "#1D4ED8" : "#93C5FD";
          rr(ctx, cx - 22, bBase - h, 44, h, 5); ctx.fill();
          ctx.textAlign = "center";
          if (d.n) { ctx.fillStyle = "#475569"; ctx.font = F("600", 16); ctx.fillText(String(d.n), cx, bBase - h - 8); }
          ctx.fillStyle = "#94A3B8"; ctx.font = F("500", 16);
          ctx.fillText(d.label, cx, bBase + 24);
          ctx.textAlign = "left";
        });
        ctx.fillStyle = "#94A3B8"; ctx.font = F("500", 17);
        ctx.fillText(st.weakIsWeek ? "本周新增薄弱 Top" : "累计薄弱 Top", CX + 40, CY + 795);
        let px = CX + 40, py = CY + 838;
        (st.weakTop || []).slice(0, 3).forEach(w => {
          const txt = String(w.name || "").slice(0, 12) + " " + (w.n || 0);
          const pw = drawPill(ctx, px, py - 21, txt, { bg: "#FEF3C7", fg: "#B45309", font: "600 18" });
          px += pw + 12;
          if (px > CX + CW - 140) { px = CX + 40; py += 46; }
        });
        const fy = CY + CH - 128;
        ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(CX + 40, fy); ctx.lineTo(CX + CW - 40, fy); ctx.stroke();
        ctx.fillStyle = "#64748B"; ctx.font = F("500", 18);
        ctx.fillText("坚持学习的人，运气都不会太差", CX + 40, fy + 36);
        ctx.fillStyle = "#2563EB"; ctx.font = F("700", 21);
        ctx.fillText(location.host, CX + 40, fy + 72);
        ctx.restore();
      } catch (e) { reject(e); return; }
      loadQr(location.origin + "/").then(img => {
        if (img) {
          const size = 104, x = CX + CW - 40 - size, y = CY + CH - 122;
          ctx.save();
          rr(ctx, x - 6, y - 6, size + 12, size + 12, 12); ctx.fillStyle = "#fff"; ctx.fill();
          ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
          try { ctx.drawImage(img, x, y, size, size); } catch (e) {}
        }
        resolve({ canvas: cv });
      });
    });
  }
  window.WeekCard = { render: weekCardRender, toFile: ShareCard.toFile };
  window.ShareCard = ShareCard;
})();

;/* ===== << js/sharecard.js ===== */

;/* ===== >> js/learning-data.js ===== */
/* 个人学习数据。文件里的字段只能映射到下列学习记录，不接受任意设置键。 */
(function () {
  "use strict";
  const format = "itinterview-learning";
  const db = DB.db;
  const tables = ["favorites", "histories", "weakBank", "dailyDone", "notes"];
  const labels = {
    profile: "备考目标", plan: "每日题单", routes: "岗位计划", mastered: "掌握标记",
    favorites: "收藏", histories: "浏览历史", weakBank: "错题排期", dailyDone: "每日完成",
    notes: "批注", reviews: "复习打卡", practices: "练习和 JD 题单", mocks: "模拟面试",
    quizzes: "未交卷小测", reports: "小测复盘", summaries: "小测统计", interviews: "面试成绩"
  };
  const localKeys = {
    profile: "iti_profile", plan: "iti_daily_plan", practices: "iti_practice_v1",
    mocks: "iti_mock_v1", quizzes: "iti_quiz_state"
  };
  const settings = { mastered: "roadmapMastered", routes: "roadmapRoutes", reports: "quizResults", interviews: "mockResults" };
  const array = value => value == null ? [] : Array.isArray(value) ? value : [value];
  const parse = key => JSON.parse(localStorage.getItem(key) || "null");
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const natural = n => Number.isSafeInteger(n) && n >= 0;
  const date = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    new Date(v).toISOString().slice(0, 10) === v;
  const session = v => typeof v === "string" && /^[a-z0-9]+-[a-z0-9]+$/.test(v);
  const attempt = v => session(v) || positive(v);
  const ids = (a, max = 50000) => Array.isArray(a) && a.length && a.length <= max &&
    a.every(positive) && new Set(a).size === a.length;
  const check = condition => { if (!condition) throw new Error("记录格式不正确"); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const pick = (r, keys) => Object.fromEntries(keys.split(" ").filter(k => r[k] != null).map(k => [k, r[k]]));
  const byDate = (a,b) => b.at - a.at;
  const object = v => v && typeof v === "object" && !Array.isArray(v);

  function practiceUrl(value) {
    check(typeof value === "string" && value.startsWith("/practice?"));
    const url = new URL(value, location.origin);
    const p = url.searchParams;
    check(!url.hash && ["all","pos","cat","weak","hist","featured","roadmap","jd","mock","quiz","interview"].includes(p.get("scope")));
    if (p.get("scope") === "interview") {
      check([...p].length === 2 && p.has("ids") && ids(p.get("ids").split(",").map(Number), 50));
    }
    for (const [key, v] of p) {
      check(p.getAll(key).length === 1);
      if (["pos", "cat", "week"].includes(key)) check(/^\d+$/.test(v));
      else if (key === "sheet") check(session(v));
      else if (key === "ids") check(/^\d+(,\d+){0,49}$/.test(v));
      else if (key === "mode") check(["seq", "random"].includes(v));
      else if (key === "diff") check(["初级","中级","高级","专家"].includes(v));
      else if (key === "all" || key === "run") check(v === "1");
      else check(key === "scope");
    }
    return "/practice?" + p.toString();
  }
  function exercise(kind, r) {
    const quiz = kind === "quizzes" || kind === "reports";
    check(ids(r.ids, quiz ? 50 : kind === "mocks" ? 20 : 50000));
    const row = { ids: r.ids, marks: {}, at: r.at ?? 0 };
    check(natural(row.at));
    if (kind !== "reports") {
      check(natural(r.i) && r.i < r.ids.length);
      row.i = r.i;
    }
    for (const id of r.ids) {
      const mark = r.marks?.[id];
      if (mark == null) continue;
      check(["master","unknown"].includes(mark) || (!quiz && mark === "familiar"));
      row.marks[id] = mark;
    }
    if (quiz) {
      row.attempt = r.attempt || r.at || 1;
      check(attempt(row.attempt));
      row.answers = {};
      for (const id of r.ids) if (r.answers?.[id] != null) {
        check(typeof r.answers[id] === "string");
        row.answers[id] = r.answers[id];
      }
      if (kind === "reports") {
        check(positive(r.duration) && typeof r.scope === "string");
        return { ...row, duration: r.duration, scope: r.scope };
      }
      check(typeof r.key === "string" && /^quiz\|\d*\|\d*\|(初级|中级|高级|专家)?\|\d+$/.test(r.key) &&
        Number(r.key.split("|")[4]) === r.ids.length && natural(r.left) && r.left <= 4500);
      return { ...row, key: r.key, left: r.left };
    }
    if (kind === "mocks") {
      check(session(r.id) && positive(r.posId) && natural(r.elapsed) &&
        ["校招/实习","0-1年","1-3年","3-5年","5年以上"].includes(r.years));
      return { ...row, ...pick(r, "id posId years elapsed") };
    }
    row.url = practiceUrl(r.url);
    const params = new URL(row.url, location.origin).searchParams;
    if (params.get("scope") === "interview") check(params.get("ids") === row.ids.join(",") && !r.sheet);
    if (r.sheet) {
      const s = r.sheet;
      check(session(s.id) && ids(s.all) && natural(s.offset) && s.offset < s.all.length &&
        params.get("sheet") === s.id);
      row.sheet = { id: s.id, all: s.all, offset: s.offset, keep: !!s.keep };
      row.complete = !!r.complete;
    }
    return row;
  }
  function clean(kind, r) {
    check(object(r));
    switch (kind) {
      case "profile":
        check(positive(r.posid) && ["0-1年","1-3年","3-5年","5年以上"].includes(r.years) &&
          positive(r.daily) && r.daily <= 20 && (!r.start || date(r.start)) && (!r.interview || date(r.interview)) &&
          (!r.savedAt || positive(r.savedAt)));
        return pick(r, "posid years daily start interview savedAt");
      case "plan":
        check(ids(r.ids, 20) && date(r.day) && typeof r.key === "string" && /^[\d|年以上-]+$/.test(r.key));
        return pick(r, "day key ids");
      case "mastered":
        check(positive(r.questionId) && (positive(r.at) || r.at === true));
        return pick(r, "questionId at");
      case "routes":
        check(positive(r.posId) && Array.isArray(r.pending) && r.pending.every(positive));
        return { posId: r.posId, started: !!r.started, pending: r.pending };
      case "dailyDone":
        check(date(r.day) && (ids(r.ids) || (Array.isArray(r.ids) && !r.ids.length)) && natural(r.updatedAt || 0));
        return pick(r, "day ids updatedAt");
      case "interviews":
        check(session(r.id) && positive(r.at) && [r.position,r.years,r.coverage].every(s => typeof s === "string") &&
          [r.total,r.master,r.familiar,r.unknown,r.duration].every(natural));
        return pick(r, "id at position years total master familiar unknown duration coverage");
      case "reviews":
        check(date(r.day) && natural(r.done));
        return pick(r, "day done");
      case "notes":
        check(positive(r.questionId) && typeof r.text === "string" && positive(r.updatedAt));
        return pick(r, "questionId text updatedAt");
      case "favorites":
      case "histories":
      case "weakBank": {
        check(positive(r.questionId) && positive(r.createdAt));
        if (kind === "favorites") return pick(r, "questionId createdAt");
        if (kind === "histories") {
          check(natural(r.views ?? 0) && natural(r.viewedAt ?? 0));
          return pick(r, "questionId createdAt views viewedAt");
        }
        check((r.marked == null || (typeof r.marked === "string" && r.marked.length <= 32)) && natural(r.box ?? 0) && !(r.box >= (window.Services?.EBBS?.length ?? 8)) &&
          [r.dueAt, r.updatedAt, r.lastOkAt].every(t => t == null || natural(t)) && typeof (r.title ?? "") === "string");
        return pick(r, "questionId createdAt updatedAt marked title box dueAt lastOkAt");
      }
      case "summaries":
        check(typeof r.scope === "string" && positive(r.at) && positive(r.total) && (!r.attempt || attempt(r.attempt)) &&
          [r.ok, r.bad, r.skipped ?? 0, r.unrated ?? 0, r.score, r.duration].every(natural));
        return pick(r, "scope total ok bad skipped unrated score duration at attempt");
      default: return exercise(kind, r);
    }
  }
  async function snapshot(read = key => localStorage.getItem(key)) {
    await Roadmap.flush();
    const data = {};
    const load = key => JSON.parse(read(key) || "null");
    for (const name of tables) data[name] = await db[name].toArray();
    for (const [name, key] of Object.entries(localKeys)) data[name] = array(load(key));
    data.mastered = Object.entries(await DB.getSetting(settings.mastered) || {}).map(([id, at]) => ({ questionId: Number(id), at }));
    data.routes = Object.entries(await DB.getSetting(settings.routes) || {}).map(([id, value]) => ({
      posId: Number(id), started: !!value.started, pending: Object.keys(value.pending || {}).map(Number)
    }));
    data.reports = await DB.getSetting(settings.reports) || [];
    data.interviews = await DB.getSetting(settings.interviews) || [];
    data.summaries = load("local_stats")?.quizzes || [];
    data.reviews = (load("review_days") || []).map(day => ({ day, done: Number(read("review_done_" + day)) || 0 }));
    return data;
  }
  function identity(kind, r) {
    if (kind === "plan" || kind === "profile") return kind;
    if (kind === "summaries") return r.attempt || r.at;
    if (kind === "quizzes" || kind === "reports") return r.attempt || r.at || 1;
    return r.questionId ?? r.day ?? r.sheet?.id ?? r.url ?? r.attempt ?? r.id ?? r.posId ?? kind;
  }
  function merge(local, incoming, preferFile) {
    const valid = new Set(Services.published().map(q => q.id));
    const result = {}, counts = { added: 0, conflicts: 0, merged: 0, skipped: 0 };
    for (const kind of Object.keys(labels)) {
      const rows = new Map(local[kind].map(r => [identity(kind, r), r]));
      for (const raw of incoming[kind]) {
        let row;
        try {
          row = clean(kind, raw);
          if (row.questionId) check(valid.has(row.questionId));
          if (kind === "profile" || kind === "routes" || kind === "mocks") check(Services.getPosition(row.posId || row.posid));
          if (kind === "plan") check(row.ids.every(id => valid.has(id)));
          if (kind === "quizzes") check(Services.resumeQuiz(row, valid));
          if (kind === "practices" || kind === "mocks") check(row.ids.some(id => valid.has(id)));
        } catch (_) { counts.skipped++; continue; }
        const key = identity(kind, row);
        const old = rows.get(key);
        if (!old) counts.added++;
        else if (kind === "dailyDone" || kind === "reviews") {
          if (kind === "reviews") row.done = Math.max(row.done, old.done);
          else {
            row.ids = [...new Set([...old.ids, ...row.ids])];
            row.updatedAt = Math.max(row.updatedAt || 0, old.updatedAt || 0);
          }
          if (kind === "reviews" ? row.done === old.done : row.ids.length === old.ids.length) continue;
          counts.merged++;
        } else {
          if (same(clean(kind, old), row)) continue;
          counts.conflicts++;
          if (!preferFile) continue;
        }
        if (tables.includes(kind) && old) row.id = old.id;
        rows.set(key, row);
      }
      result[kind] = Array.from(rows.values());
    }
    order(result);
    return { result, counts };
  }
  function order(result) {
    const submitted = new Set(result.reports.map(r => r.attempt));
    result.quizzes = result.quizzes.filter(r => !submitted.has(r.attempt));
    const completed = new Set(result.interviews.map(r => r.id));
    result.mocks = result.mocks.filter(r => !completed.has(r.id));
    for (const kind of ["quizzes","practices","mocks","reports","summaries","interviews"]) result[kind].sort(byDate);
  }
  async function apply(local, incoming, preferFile) {
    const { result } = merge(local, incoming, preferFile);
    await replace(local, result);
  }
  async function replace(local, result, extra) {
    const before = new Map();
    function store(key, next) {
      const previous = localStorage.getItem(key);
      if (previous === next) return;
      if (!before.has(key)) before.set(key, previous);
      if (next == null) localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    }
    const write = (key, value) => store(key, JSON.stringify(value));
    try {
      await Roadmap.flush();
      await db.transaction("rw", [...tables.map(name => db[name]), db.settings, db.learningSync], async () => {
        // 确认期间另一标签页可能已经修改记录，拒绝用旧预览直接覆盖。
        if (!same(local, await snapshot())) throw new Error("changed");
        for (const kind of tables) {
          if (same(result[kind], local[kind])) continue;
          const old = new Map(local[kind].map(row => [row.id, row]));
          const writes = result[kind].filter(row => {
            const previous = old.get(row.id);
            old.delete(row.id);
            return !same(previous, row);
          });
          if (old.size) await db[kind].bulkDelete([...old.keys()]);
          if (writes.length) await db[kind].bulkPut(writes);
        }
        if (!same(result.mastered, local.mastered)) await DB.setSetting(settings.mastered, Object.fromEntries(result.mastered.map(r => [r.questionId, r.at])));
        if (!same(result.routes, local.routes)) await DB.setSetting(settings.routes, Object.fromEntries(result.routes.map(r => [r.posId, {
          started: r.started, pending: Object.fromEntries(r.pending.map(id => [id, true]))
        }])));
        for (const k of ["reports","interviews"]) if (!same(result[k], local[k])) await DB.setSetting(settings[k], result[k]);
        for (const [name, key] of Object.entries(localKeys)) {
          const rows = result[name];
          if (same(rows, local[name])) continue;
          if (!same(array(parse(key)), local[name])) throw new Error("changed");
          if (!rows.length) store(key, null);
          else write(key, ["profile","plan"].includes(name) || (name === "quizzes" && rows.length === 1) ? rows[0] : rows);
        }
        if (!same(result.summaries, local.summaries)) {
          const stats = parse("local_stats") || { total: 0, daily: {}, views: {} };
          write("local_stats", { ...stats, quizzes: result.summaries });
        }
        if (!same(result.reviews, local.reviews)) {
          write("review_days", result.reviews.map(r => r.day).sort());
          const days = new Set(result.reviews.map(r => r.day));
          for (const r of local.reviews) if (!days.has(r.day)) store("review_done_" + r.day, null);
          for (const r of result.reviews) write("review_done_" + r.day, r.done);
        }
        if (extra) await extra(store);
      });
    } catch (error) {
      // localStorage 不参与 IndexedDB 事务，写入失败时按相反顺序恢复。
      for (const [key, old] of [...before].reverse()) {
        if (old == null) localStorage.removeItem(key);
        else localStorage.setItem(key, old);
      }
      throw error;
    }
  }

  async function preview(file, afterRestore) {
    const parsed = JSON.parse(await file.text());
    check(parsed?.format === format && parsed.version === 1 && positive(parsed.at) && object(parsed.data));
    const incoming = parsed.data;
    if (!Object.hasOwn(incoming, "interviews")) incoming.interviews = [];
    check(Object.keys(labels).every(name => Array.isArray(incoming[name])));
    check(incoming.plan.length <= 1 && incoming.profile.length <= 1);
    const local = await snapshot();
    const { counts } = merge(local, incoming, false);
    const dialog = U.modal({ title: "导入学习数据" });
    dialog.body.innerHTML = `<p>备份时间 ${U.fmtDate(parsed.at)}</p>
      <div class="pill-row">${Object.entries(labels).filter(([k]) => incoming[k].length)
        .map(([k, label]) => `<span class="tag">${label} ${incoming[k].length}</span>`).join("")}</div>
      <p id="restore-counts">新增 ${counts.added} · 合并 ${counts.merged} · 冲突 ${counts.conflicts} · 跳过 ${counts.skipped}</p>
      ${counts.conflicts ? `<label class="field"><span>遇到同一条记录的不同版本</span>
        <select id="restore-choice" class="full"><option value="local">保留本机记录</option><option value="file">采用备份记录</option></select></label>` : ""}
      <p class="muted">每日完成题目取并集，复习次数取较大值。无效记录会跳过。</p>
      <div role="alert" id="restore-error"></div>`;
    dialog.foot.innerHTML = `<button class="btn" id="restore-cancel">取消</button>
      <button class="btn btn-primary" id="restore-confirm">合并恢复</button>`;
    const cancel = dialog.foot.querySelector("#restore-cancel");
    const confirm = dialog.foot.querySelector("#restore-confirm");
    cancel.onclick = dialog.close;
    confirm.onclick = async () => {
      confirm.disabled = cancel.disabled = true;
      try {
        await apply(local, incoming, dialog.body.querySelector("select")?.value === "file");
      } catch (e) {
        dialog.body.querySelector("#restore-error").textContent = e.message === "changed" ?
          "本机记录已变更，请重新选择文件预览。" : "恢复失败，请检查可用存储空间后重试。";
        confirm.disabled = cancel.disabled = false;
        return;
      }
      dialog.close();
      await afterRestore();
      U.toast("学习数据已合并恢复", "success");
    };
  }
  window.LearningData = {
    snapshot, replace, identity, clean, tables, settings, order, merge,
    empty: () => Object.fromEntries(Object.keys(labels).map(k => [k, []])),
    async download(read) {
      const data = await snapshot(read);
      let skipped = 0;
      for (const name of Object.keys(labels)) data[name] = data[name].flatMap(row => {
        try { return [clean(name, row)]; }
        catch (_) { skipped++; return []; }
      });
      const at = Date.now();
      U.download("IT面试学习记录-" + U.fmtDate(at).slice(0, 10) + ".json",
        JSON.stringify({ format, version: 1, at, data }), "application/json");
      if (skipped) U.toast(`备份已导出，有 ${skipped} 条格式异常的记录未导出`, "warn", 0);
    },
    preview
  };
})();

;/* ===== << js/learning-data.js ===== */

;/* ===== >> js/cleanaway.js ===== */
/* Net-free Windows utility. Download files only after an explicit user click. */
window.CleanAwayGuide = function CleanAwayGuide(work) {
  const base = "/assets/hub/cleanaway-0.5.0";
  const files = [
    ["便携版 ZIP","CleanAway-0.5.0-Portable-x64.zip","64345E0444336C09F64A3E9C55728928DB6A888C6C9775174A09ABE3EF8B7017"],
    ["安装版 MSI","CleanAway-0.5.0-Setup-x64.msi","3DC0C1ADB060A03B9B954CBAE228DE984FBAAF7DDC41E6F71CEB442C4273FDA3"],
    ["主程序 EXE","CleanAway.exe","0121D1EA88EF93746C246ECED451D1D605CFCE61CD9D2F0CB0E010B6F1F66DC9"]
  ];
  const screens = [
    ["apps","软件卸载","选中软件后，可先预查相关文件，再决定是否启动原厂卸载程序。"],
    ["review","残留确认","逐项核对拟清理的内容。灰色项目仅供查看，应用数据需要单独勾选。"],
    ["scan","手动复查","用完整软件名再查一次。如果有同名备份，可直接进入恢复区。"]
  ];
  work.innerHTML = `<article class="ca-page">
    <div class="ca-intro">
      <div class="ca-lead">
        <strong>CleanAway　/　Windows 10、11 64 位</strong>
        <h2>卸载软件后，<br>看看还留下了什么</h2>
        <p>净卸调用软件自带的卸载程序，再检查相关目录、快捷方式和注册表记录。你可以逐项核对，决定哪些保留、哪些清理。</p>
        <div class="ca-files">
          <a id="ca-portable" href="${base}/${files[0][1]}" download="${files[0][1]}">${U.icon("download")}下载便携版 <small>ZIP · 128 KB</small></a>
          <a id="ca-setup" href="${base}/${files[1][1]}" download="${files[1][1]}">下载安装版 <small>MSI · 644 KB</small></a>
        </div>
        <p class="ca-environment">二选一即可。便携版解压后运行 CleanAway.exe，需要 .NET Framework 4.8 或更新版本。</p>
        <button id="ca-share" type="button">复制下载页链接</button><span id="ca-state" role="status"></span>
      </div>
      <figure>
        <a id="ca-image" href="${base}/apps.png" target="_blank" rel="noopener" aria-label="在新标签页查看示例原图"><img width="1100" height="720" src="${base}/apps.png" alt="净卸软件卸载界面示例"></a>
        <div class="ca-tabs" role="group" aria-label="查看界面示例">${screens.map(([,label],i)=>`<button type="button" aria-pressed="${!i}">${label}</button>`).join("")}</div>
        <figcaption aria-live="polite">${screens[0][2]}</figcaption>
      </figure>
    </div>
    <aside id="ca-safety"><b>下载前请留意</b>　0.5.0 是未签名的预览版，Windows 可能提示发布者未知。请核对文件校验值，保留系统安全防护，使用普通用户权限运行。</aside>
    <details id="ca-verify"><summary>核对下载文件的 SHA-256</summary>
      <p>在文件所在目录打开 PowerShell，输入 Get-FileHash 和文件名，将输出与对应的值逐字比较。如有不同，请勿运行。校验值只能核对文件是否一致，不能证明发布者身份。</p>
      ${files.map(([label,name,hash])=>`<div class="ca-hash"><b>${label}</b> · ${name}<code>${hash}</code></div>`).join("")}
    </details>
    <section class="ca-steps"><h2>第一次使用</h2><ol>
      <li><b>先保存工作，备份重要资料</b>在「软件卸载」确认软件名、发布者和版本。点击「一键卸载」后有 4 秒可取消，部分软件还需在原厂窗口确认。</li>
      <li><b>对照路径，按需清理</b>双击候选项查看位置，建议保留默认备份。若仍发现程序文件，净卸会暂停后续卸载，锁定这款软件的清理选项。</li>
      <li><b>复查并保留恢复机会</b>同一次运行中可用「清理残留」重查原路径。恢复区只还原净卸备份的内容，无法撤销原厂卸载器的操作。</li>
    </ol></section>
    <details><summary>没有找到残留，就表示卸干净了吗？</summary><p>没有匹配只说明已检查的位置未发现相关项。自定义路径、部分商店应用和系统组件可能未覆盖。净卸不会停用或删除服务、计划任务和驱动。不要仅凭文件夹同名就删除个人资料。</p></details>
    <details><summary>软件清单和备份存在哪里？</summary><p>净卸在电脑本地处理，不向网站上传软件清单。卸载前的路径线索仅保留到退出。备份在 %LOCALAPPDATA%\\CleanAway\\Vault，仍会占用磁盘空间，卸载净卸后也会保留。选择永久删除则无法还原。</p></details>
  </article>`;
  const image = work.querySelector("#ca-image");
  const tabs = [...work.querySelectorAll(".ca-tabs button")];
  tabs.forEach((button,i)=>button.onclick=()=>{
    const [filename,label,note]=screens[i];
    tabs.forEach((tab,j)=>tab.setAttribute("aria-pressed",String(i===j)));
    image.href=base+"/"+filename+".png";
    image.firstElementChild.src=image.href;
    image.firstElementChild.alt="净卸"+label+"界面示例";
    work.querySelector("figcaption").textContent=note;
  });
  work.querySelector("#ca-share").onclick=async()=>{
    const message=work.querySelector("#ca-state"),link=location.origin+"/tools/cleanaway";
    try{await navigator.clipboard.writeText(link);message.textContent="已复制";}
    catch{message.textContent=link;}
  };
};

;/* ===== << js/cleanaway.js ===== */

;/* ===== >> js/qingjian.js ===== */
/* 网页与印刷手册共用同一份操作说明。编号与桌面端侧栏、演示图一致。 */
window.QingJianGuide = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon } = U;
  const modules = [
    {
      name: "电脑体检", title: "先看电脑为什么慢",
      steps: [
        ["建立基准", "打开后先「快速查看」容量和内存，或直接选一个问题。需要完整检查时点「完整只读体检」，不自动删文件。"],
        ["分清瓶颈", "卡顿时点「持续观察资源」，采样约 6 次，查看整机 CPU、内存、磁盘传输和可见进程；空间紧张则查看空间占用。"],
        ["先排安全风险", "查看防护状态、活动威胁和最近扫描时间。有活动告警先去「病毒查杀」，暂缓删除临时文件、日志和可疑样本。"],
        ["决定是否深查", "标准体检检查常见位置。占用来源还不清楚时再做「全盘深查」，等待完成；点「停止」后只能把已有结果当作部分线索。"]
      ],
      caution: "机器型号和电池数据取决于厂商是否提供。拔电就关机、鼓包或异常发热时，停止使用并送检，别反复拔电测试。"
    },
    {
      name: "空间清理", title: "只删除核对过的缓存",
      steps: [
        ["设置保留范围", "如有需要，先点「管理目录」添加要保留的目录，保存后重新体检。查看分类、路径和大小；应用运行中时先保存工作，自行退出再复查。"],
        ["缩小范围", "点「明细」，用「筛选路径」定位文件。「勾选筛选结果」和「取消筛选内勾选」只影响当前结果。清空筛选，再核对其余勾选。"],
        ["核准清单", "「应用选择」只是保存勾选。回到主界面再核对分类复选框、总数和预计大小。较高风险项目仅专业模式可见，临时文件可能含未恢复的工作，不确定就取消勾选。"],
        ["执行并复查", "点「预览并选择清理方式」。敏感类别先确认。选择备份后清理时，先校验副本再处理原文件；选择不备份须再次确认永久删除。完成后到「维护报告」核对结果。"]
      ],
      caution: "不备份的永久删除无法撤销。备份会占用磁盘空间，仅恢复主内容；选择其他磁盘才能释放源盘净空间。「停止」阻止后续操作，筛选不会自动取消隐藏行的勾选。"
    },
    {
      name: "磁盘分析", title: "找出 C 盘空间去了哪里",
      steps: [
        ["先找系统盘", "Windows 不一定装在 C 盘。找到标有「系统盘」的分区，先看目录占用，再看大文件。小文件数量多时，目录比单个文件更有用。"],
        ["查小文件", "启动「全盘深查」，完成后看「小文件排行」，分别按数量和大小核对目录。深查只读可访问的本地固定盘文件元数据，不读文件内容、不解压。"],
        ["辨认大文件", "每盘最多列出 40 个至少 500 MiB 的文件。桌面、下载中的旧安装包也可能是离线备份。先查来源与用途，虚拟磁盘和数据库文件不要直接删。"],
        ["核对回收站", "「核对回收站」打开系统界面。先还原认得的重要文档；遇到陌生程序不要运行或恢复。隐藏索引可能造成数量差异，不要强删系统目录。"]
      ],
      caution: "深查是空间分析，不是病毒扫描。网络盘、普通移动盘、其他账户及无权访问的位置可能未覆盖。未列出不等于不存在。"
    },
    {
      name: "病毒查杀", title: "确认威胁，也确认扫描是否结束",
      steps: [
        ["检查防护", "查看实时保护、病毒库时间、活动威胁及可见排除项。先在 Windows 安全中心更新病毒库。遇到企业策略或第三方防护接管，向管理员核实。"],
        ["选择扫描", "日常检查用「快速扫描」；已知目标用「更多扫描选项」里的「扫文件」或「扫目录」。怀疑反复感染时，接通电源、留足时间，选「完全扫描」并确认。"],
        ["核对完成状态", "点「刷新记录」读取进度，不会再启动扫描。按同一扫描 ID 核对开始和结束，定向扫描还要核对路径。关闭清鉴仅结束监测，不能据此判断扫描停止。"],
        ["核实处置", "到「保护历史记录」查看威胁、对象、时间及处置结果。仍有活动威胁时按安全中心建议处理，再扫描并复查可疑启动来源。持续告警时寻求专业帮助。"]
      ],
      caution: "清鉴调用 Microsoft Defender，不是独立杀毒引擎。确认扫描后，Defender 可能按策略自动隔离或删除，不会逐个弹出清鉴的删除确认。"
    },
    {
      name: "启动与应用", title: "软件不用了，哪些东西还在运行？",
      steps: [
        ["逐个搜索", "切换专业模式并完成体检后，按品牌、英文名或进程名分别搜索，如「小米」「Xiaomi」「MiPhone」。查看已登记应用、登录启动项、可见服务、计划任务和驱动。"],
        ["核对身份", "点「启动关联」，按完整路径比对启动来源和 Defender 历史检出。结合发布者与进程判断，同名或历史命中都不能证明当前有感染。"],
        ["按目标处理", "只想加快开机，用「启动设置」管理非必要自启。确定不用，备份后从「已安装应用」正规卸载。不要仅凭名字禁用驱动、服务或系统任务。"],
        ["卸载后复查", "重新体检，打开「软件残留专项」。有符合规则的缓存时，点「仅复核此项缓存」逐项检查。无法确认归属时保留，切勿直接删除整个目录。"]
      ],
      caution: "清鉴提供线索和系统入口，不自动卸载、强行结束进程、停服务、删驱动或清注册表。未登记应用、非标准路径等可能遗漏。"
    },
    {
      name: "维护报告", title: "核对真正删了什么",
      steps: [
        ["找到本次记录", "点「刷新」，按时间和任务类型找到本次报告，点「打开」。列表最多显示最近 60 个文件；「打开报告目录」可查看本机保留的历史文件。"],
        ["看结果而非估算", "HTML 用于浏览摘要，清理另有 TXT 逐文件明细。区分已成功、因占用或变化而跳过、尚未执行。中断后没有结束行，不能认定任务完成。"],
        ["用数字对账", "示例：选中 100 个，成功 86 个、跳过 10 个、未执行 4 个，只能说删了 86 个。不要把候选总量、外部卸载或 Defender 处置计入清鉴清理量。"],
        ["重新体检", "用相同模式和权限再次体检，点「空间变化与复查」→「选择两次体检」选择前后记录，核对同一分区。后台下载、系统写入和缓存重建都会改变空间净增量。"]
      ],
      caution: "原报告可能含机器名、路径和安全记录。求助时点「导出脱敏报告」，选择记录，核对预览后另存统计摘要。只分享必要的 TXT 摘要，不发原件。"
    }
  ];
  const cases = [
    {
      title: "小米投屏不用了，为什么还占着 5.47 GB？", module: 4,
      clue: "一次手工排查发现，小米投屏的 AppIcon 目录约有 144 万个小图标，合计约 5.47 GB，相关服务仍在运行。只按单个文件大小排序，很容易错过这种占用。",
      action: "机主确认不再使用投屏后，人工处理相关服务、驱动和缓存，再检查进程、服务和计划任务。这里的容量是当时目录的文件合计，不是清鉴自动释放的空间。",
      path: "在「磁盘分析」全盘深查后看「小文件排行」，再到「启动与应用」查看「软件残留专项」。AppIcon 只统计，不批量删除。正常软件残留不代表中毒。"
    },
    {
      title: "进程结束又出现，CPU 占用一度约 45%", module: 3,
      clue: "同一台电脑另有一个反复出现的高占用进程。Microsoft Defender 检出挖矿木马 CoinMiner。判断依据是检测记录，不是 CPU 百分比；没有证据把它和小米投屏关联起来。",
      action: "当时由 Defender 隔离威胁，管理员复核防护排除项，备份并移除两条相关计划任务。后来有一次完全扫描因关机中断，不能据此宣称已经彻底清除。",
      path: "先看「病毒查杀」的活动威胁与保护记录，再到「启动与应用」对照任务路径。对反复告警的电脑，应核实处置并完成复扫。清鉴不会代你删任务或改排除项。"
    },
    {
      title: "MySQL 服务已移除，程序目录还在，能全删吗？", module: 2,
      clue: "当时服务已不再运行，但程序文件仍占约 546 MB，数据库和配置也还在。服务消失只能说明这一项发生了变化，不能说明其余文件都是垃圾。",
      action: "此次排查先保留数据和配置，把可重装的程序与不可替代的业务数据分开。类似地，卸载 VMware 并不等于授权删除虚拟机里的资料。",
      path: "先查看应用登记和目录大小。让机主确认用途，完成数据库导出或虚拟机备份并验证可恢复，再通过正式卸载程序处理。清鉴不把数据库和虚拟机当缓存批删。"
    }
  ];

  const comparison = [
    ["日常腾空间", "Windows 存储感知能定期清临时文件；微软电脑管家提供深度清理和大文件管理。", "想自己把关时，可按路径核对、排除文件。清鉴只清符合规则的缓存等文件，临时文件和日志还要单独确认。"],
    ["C 盘反复变满", "WizTree 的树状图能直观展示大文件和成批小文件占了多少空间。", "找到大目录后，还想知道相关软件是否留有启动项？在同一次体检里查应用登记、可见服务和任务，再决定是否卸载。"],
    ["卸载后有残留", "360 清理加速提供软件卸载、残留清理和启动项管理。", "清鉴列出相关线索，只有指定软件的部分旧渲染缓存可单独复核，不按软件名整目录删除，也不自动卸载。"],
    ["反复出现告警", "Windows 安全中心可发起 Defender 扫描、查看威胁和保护历史。", "需要核实复扫是否中断时，清鉴按扫描编号配对事件，还能对照启动来源。查杀仍由 Defender 执行。"]
  ];
  const advantages = [
    ["shield", "刚勾选的文件变了，先跳过", "扫描后又打开了软件？删除前会再核对文件路径、大小、时间和占用状态。文件已变化或正在使用时跳过，事后能查明细。选择备份后清理可校验并恢复主文件内容。"],
    ["database", "清开发缓存，保留工作环境", "VS Code 只清部分渲染缓存，保留项目、扩展和设置。npm、pip 的下载缓存默认不选，离线开发时可以留着，不必重新下载依赖。"],
    ["search", "回收站的数量对不上，也有线索", "全盘深查会对照系统显示的项目数和含隐藏索引的文件数，单独提示发现的程序或脚本。数量不同不代表中毒，也不用强删隐藏文件。"],
    ["monitor", "拔电就关机，先排查供电", "设备支持时，体检会列出电池设计容量、满充容量和供电状态，方便送修时说明情况。拔电即关机应停止使用并送检，清缓存解决不了供电故障。"]
  ];
  const features = [
    ["快速查看", "电脑体检 → 快速查看", "只读取系统盘容量和内存，不扫描文件；按具体问题启动只读体检。"],
    ["持续资源观察", "电脑体检 → 电脑运行卡顿", "持续采样约6次，查看整机 CPU、内存、实际磁盘传输与可见进程。短时读数不代表长期故障。"],
    ["异常排查", "电脑体检 → 蓝屏、死机或突然关机", "核对指定 Windows 异常事件，提示备份与维修；不以事件直接判断根因。"],
    ["软件占用估算", "空间占用 → 软件占用估算", "按安装程序登记大小排行，未知项不按零计算，不自动卸载。"],
    ["维护周期提醒", "维护报告 → 体检周期提醒", "默认关闭；7天/30天可选，仅打开清鉴时提醒，无后台服务。"],
    ["智能诊断", "电脑体检 → 体检结论与建议", "按已读取的活动威胁、空间、内存、短时 CPU 等规则分级提示。数据缺失不等于安全，不触发自动操作。"],
    ["恢复中心", "维护报告 → 恢复中心", "选择批次或目录，分页勾选，重新校验副本并恢复到新建目录。不覆盖已有文件、不删除备份。"],
    ["空间历史趋势", "维护报告 → 空间变化与复查", "最近最多 10 次同分区、容量、模式与权限的可比记录，变化不直接归因于清理。"],
    ["一键升级", "维护报告 → 检查更新", "使用系统现代 TLS；官方网站短暂不可用时尝试固定 GitHub 官方发布仓库备用 HTTPS 路线。严格核验签名与文件，确认后下载，不绕过系统安全提示。旧版 TLS 失败时请先手动下载此修复版。"],
    ["小文件排行", "磁盘分析 → 全盘深查 → 小文件排行", "目录直接包含至少 1,000 个不超过 64 KiB 的文件才入榜。每盘按数量和总大小各取前 40，只统计不删除。"],
    ["对比两次体检", "维护报告 → 空间变化与复查 → 选择两次体检", "两次模式和权限须相同，只比较卷标识和容量一致的分区。每盘记录前 2,000 个目录分组，缺失项不按零计算。"],
    ["软件残留专项", "启动与应用 → 软件残留专项", "小米、ToDesk、AnyTXT 的部分旧缓存可单独复核。MySQL、VMware 等只列线索，不删除数据库或虚拟机。"],
    ["启动关联", "启动与应用 → 启动关联", "按完整路径比对自启、服务、驱动、任务和可见的 Defender 历史检出。间接启动可能遗漏，匹配并不等于中毒。"],
    ["长期保留清单", "空间清理 → 管理目录", "最多添加 256 个本地普通目录，保存后重新体检。保留目录及其子目录只约束清鉴的文件删除，不影响 Defender 或系统工具。"],
    ["脱敏分享", "维护报告 → 脱敏分享", "核对预览后另存只含统计信息的 TXT。原始报告仍在本机，不会被替换或自动上传。"]
  ];
  const scope = [
    ["可重建缓存", "至少 3 天", "Chrome、Edge、Firefox、Brave、Vivaldi 默认位置的部分网络和渲染缓存。应用仍运行时先跳过。"],
    ["开发与图形缓存", "至少 7 天", "VS Code、DirectX、NVIDIA、AMD 的部分缓存。前两类可预选，仍须最终确认；重建期间首次打开可能较慢。"],
    ["开发包缓存", "至少 7 天", "npm、pip 默认位置的部分下载缓存。需主动勾选，离线开发、网络受限或需要旧依赖时保留。"],
    ["临时文件", "用户 14 天 / 系统 30 天", "仅针对相应 Temp 目录中的 .tmp 和 .temp 文件。需主动勾选；有未保存文档、安装或恢复任务时先保留。"],
    ["日志与故障记录", "至少 30 天", "部分安装日志、工具日志、崩溃转储和 Windows 错误存档。需主动勾选，正在排障或调查安全事件时保留。"],
    ["软件专项缓存", "至少 30 天", "仅当前账户下小米、ToDesk、AnyTXT 指定渲染缓存目录第一层的特定文件名。默认不选，单独复核。"]
  ];
  const faq = [
    ["怎么确认这一次病毒扫描结束了？", "在「病毒查杀」点「刷新记录」。需要进一步核对时，打开事件查看器，依次进入「应用程序和服务日志」→ Microsoft → Windows → Windows Defender → Operational。找同一扫描 ID：1000 是开始，1001 是完成，1002 是中断。只有开始记录或无法匹配时，状态待核实，不能用另一次扫描的结束时间代替。"],
    ["出现过木马记录，说明还在感染吗？", "事件 1116 表示检测到威胁，1117 记录采取的操作。核对对象、时间、操作结果与当前活动威胁。历史记录不等于仍在感染；一次未检出也不能保证没有风险。请勿运行可疑样本、关闭防护或自行恢复隔离文件。"],
    ["查杀后反复告警怎么办？", "先保护重要账户，怀疑凭据泄露时断开网络，用可信设备更改密码并检查登录记录。联系管理员复核任务和防护策略。「扫描选项与脱机扫描」只打开系统入口；真正启动脱机扫描会重启，先保存工作并准备磁盘恢复密钥。"],
    ["为什么清完没有多出预计的空间？", "候选大小不是承诺。部分文件可能跳过，浏览器会重建缓存，Windows 也可能同时写入。先对照成功项，再比较同一系统盘的可用空间；不要为了追一个数值反复删除。"],
    ["以后还要卸载旧版吗？", "无需卸载。若旧版检查更新出现 SSL/TLS 错误，先从官网手动解压1.6.1；以后在维护报告中主动检查更新。新版自动尝试官方 HTTPS 与固定备用线路，签名、校验通过且用户确认后才升级，旧版和报告保留。不要关闭安全防护。"],
    ["报告在哪里？能把整个目录发给别人吗？", "在文件资源管理器地址栏输入 %LOCALAPPDATA%\\QingJian\\Reports。HTML 可离线打开。即使删除便携程序，历史报告仍需另行管理。不要打包发送个人报告；Defender 云保护和样本提交遵从这台电脑自己的策略。"]
  ];
  const sources = [
    ["微软电脑管家", "https://pcmanager.microsoft.com/zh-cn?channel=500000"],
    ["Windows 存储感知", "https://support.microsoft.com/zh-cn/windows/experience/storage-filemanagement/manage-drive-space-with-storage-sense"],
    ["WizTree", "https://diskanalyzer.com/about"],
    ["360 清理加速", "https://weishi.360.cn/clear/"],
    ["病毒和威胁防护", "https://support.microsoft.com/zh-cn/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app"],
    ["Defender 事件编号", "https://learn.microsoft.com/zh-cn/defender-endpoint/troubleshoot-microsoft-defender-antivirus"]
  ];

  function table(head, rows) {
    return `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map((text, i) => `<td data-label="${head[i + 1]}">${text}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function moduleText(m, i) {
    return `<h3><span>0${i + 1} / 06</span>${m.title}</h3>
      <ol>${m.steps.map(([title, detail]) => `<li><b>${title}。</b>${detail}</li>`).join("")}</ol>
      <p class="qj-warn">${icon("alert")}<span>${m.caution}</span></p>`;
  }
  const base = "/assets/hub/qingjian-1.6.1";
  const image = i => `${base}/demo${i}.png`;
  const alt = i => `清鉴 · ${modules[i].name}演示界面`;
  const sections = [
    ["why", "选择清鉴", "shield"], ["compare", "工具对比", "layers"], ["benefits", "更多优势", "shield"], ["roadmap", "新版功能", "map"],
    ["cases", "真实案例", "history"], ["start", "运行准备", "monitor"], ["guide", "操作手册", "bookOpen"],
    ["scope", "清理范围", "database"], ["faq", "常见问题", "info"], ["sources", "官方资料", "fileText"]
  ];
  return function render(work) {
    document.title = "清鉴 1.6.1 Windows 便携版下载与图文操作手册 · IT智汇";
    $(".hub-head", work.parentElement).insertAdjacentHTML("beforeend",
      `<a class="btn qj-download qj-web" href="${base}/manual.pdf" download="清鉴-1.6.1-图文操作手册.pdf" target="_blank" rel="noopener">${icon("download")}下载手册 PDF</a>`);
    work.innerHTML = `<div class="qj">
      <div class="qj-intro">
        <h2 class="qj-print">Windows 电脑体检与维护 · 图文操作手册</h2>
        <p class="qj-lead">清鉴｜看清问题，安心维护。</p>
        <p class="qj-summary">电脑慢、C 盘满、开机慢、不知道电脑是否安全？<b>只需选一个问题，清鉴先帮你找原因、告诉你下一步怎么做。</b> 快速查看、真实资源观察、安全处理、效果复查，不需要懂技术。</p>
        <div class="qj-web">
          <ul class="qj-trust">
            ${["测试版免费下载，解压即用", "不安装常驻服务", "清鉴不上传维护报告"].map(t => `<li>${icon("check")}${t}</li>`).join("")}
          </ul>
          <div class="qj-invite">
            <a class="btn qj-package" href="${base}/QingJian-1.6.1-Windows.zip" download="QingJian-1.6.1-Windows.zip">${icon("download")}免费下载清鉴 1.6.1 便携版</a>
            <span>ZIP · 1.10 MiB · Windows 10 / 11 · .NET Framework 4.8</span>
            <a class="qj-link" href="${base}/guide.html" target="_blank" rel="noopener">${icon("bookOpen")}新版图文指南</a>
            <button type="button" id="qj-copy-link" class="qj-link">复制下载页链接</button>
            <a class="qj-link" href="/about?to=contact">反馈问题${icon("chevronRight")}</a>
          </div>
          <p class="qj-notice"><b>公开测试版，程序未进行 Windows 商业代码签名。</b>请先校验文件，勿关闭安全防护。首次使用建议只读体检。清理可先核验备份副本，再删除原文件；不备份的删除无法撤销。仅主文件内容可恢复，同盘备份不释放净空间。</p>
          <details class="qj-hashes">
            <summary>查看 SHA-256 校验值和核对方法</summary>
            <p>在文件所在文件夹打开 PowerShell，分别核对下载包和解压后的程序。校验值不符、来源不明或出现安全告警时，请勿运行。校验值不能代替数字签名。</p>
            <code>Get-FileHash .\\QingJian-1.6.1-Windows.zip -Algorithm SHA256</code>
            <samp>D6B5DDE7BFEC8F07338CCE55D5C50B7A47267ABFAC8B2235C15B18ED6781D883</samp>
            <code>Get-FileHash .\\QingJian.exe -Algorithm SHA256</code>
            <samp>3F464D0272D6CD896A4BDFA5E0F07160A5626E5336A120EA7FCC76AC04D6ECBC</samp>
          </details>
          <section class="qj-first-screen"><h2>不用懂电脑，从问题开始</h2><img src="${base}/initial.png" width="1090" height="720" alt="新版普通用户首页四个问题入口（模拟数据）" loading="lazy"><p>新版普通模式 · 模拟数据。整张卡片可点击，主操作清晰，专业工具按需展开。</p></section><section class="qj-why" id="qj-why" tabindex="-1" aria-labelledby="qj-why-title">
            <div class="qj-why-head">
              <div>
                <span class="qj-why-kicker"><i></i> WHY QINGJIAN · 专业维护理念</span>
                <h2 id="qj-why-title">为什么选择清鉴？</h2>
                <p>不以删除量衡量效果。让每一次体检、清理和复查，都有依据。</p>
              </div>
              <span class="qj-why-pill">只读检查 → 核对 → 清理 → 复查</span>
            </div>
            <div class="qj-why-grid">
              ${[
                ["database","01 · 空间追踪","发现 C 盘反复变满的原因","不只找大文件，还能定位小文件密集目录，对比两次体检，追踪空间增长来源。"],
                ["layers","02 · 软件归因","卸了软件，残留从哪来？","结合安装登记、厂商目录、服务和计划任务，找出关联线索，不凭同名目录删除。"],
                ["shield","03 · 安全关联","看懂查杀与启动记录","按完整路径关联 Defender 历史告警与启动来源，核对扫描是否结束。查杀仍由 Defender 执行。"],
                ["fileText","04 · 透明清理","每次清理都有据可查","先看体检结论、按优先级处理，再逐项核对清理。执行前复验，变化或占用中的文件跳过，结果写进报告。"],
                ["history","05 · 保留与恢复","重要文件，先留住","长期保留目录；备份后清理，恢复中心按批次选文件、重新校验并还原到独立目录。不备份的删除不可撤销。"],
                ["monitor","06 · 轻量本地","不打扰，也不上传报告","约 1.10 MiB 便携包，无需安装、不常驻、不主动上传维护报告；普通和专业两种模式。"]
              ].map(([glyph,label,title,detail]) => `<article><div class="qj-why-meta"><span class="qj-why-icon">${icon(glyph)}</span><small>${label}</small></div><h3>${title}</h3><p>${detail}</p></article>`).join("")}
            </div>
            <div class="qj-why-foot"><span>清鉴从日常运维的实际问题出发：查清原因，再决定是否处理。不代替专业杀毒软件，也不承诺固定清理量。</span><button class="qj-link" data-jump="cases">查看真实排查案例${icon("chevronRight")}</button></div>
          </section>
          <div class="qj-release-note">
            <strong>1.6.1 更新连接修复 · 2026-12-24</strong>
            <p>修复旧程序缺少现代 TLS 目标框架声明导致的检查更新失败；使用 Windows 系统现代 TLS 与固定官方 GitHub HTTPS 备用线路，不修改系统代理或证书。102 项程序自检通过，实机验证官网、备用版本和真实签名包。1.6 的普通用户改版功能保留。若旧版检查更新失败，请手动下载修复版。Windows 10及其他机型尚未验证，程序未获商业代码签名。</p>
            <details><summary>历史版本与校验值</summary>
            <a class="qj-link" href="/assets/hub/qingjian-1.6/QingJian-1.6-Windows.zip" download="QingJian-1.6-Windows.zip">下载上一公开版本 1.6</a><details class="qj-hashes"><summary>1.6 ZIP SHA-256</summary><samp>068D0409B2A7FCA6211217F205327564C5D23F66311F6DEEC52662A890031FFD</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.4/QingJian-1.4-Windows.zip" download="QingJian-1.4-Windows.zip">下载历史版本 1.4</a><details class="qj-hashes"><summary>1.4 ZIP SHA-256</summary><samp>DBCFE7C04BF44393415A4F6F3CBE6ABED9343736AC822ED6CB45875446678C9E</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.3/QingJian-1.3-Windows.zip" download="QingJian-1.3-Windows.zip">下载历史版本 1.3</a><details class="qj-hashes"><summary>1.3 ZIP SHA-256</summary><samp>4D9BE0040A1902E8D870A54E674CD5C3C4E037E043CF80BE19794B2A9049C70E</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.2/QingJian-1.2-Windows.zip" download="QingJian-1.2-Windows.zip">下载历史版本 1.2</a><details class="qj-hashes"><summary>1.2 ZIP SHA-256</summary><samp>9920D7C6E269EE81C058A1C12159A277CDA73AC45DD9035BDF2BB19816FB50BC</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.1/QingJian-1.1-Windows.zip" download="QingJian-1.1-Windows.zip">下载历史版本 1.1</a><details class="qj-hashes"><summary>1.1 ZIP SHA-256</summary><samp>A3C172AEF626F7847E7C086C8259C6BF537E325B2B5540A8D4D2D430EDA0707E</samp></details>
            </details>
          </div>
          <div class="qj-examples">
            <article>
              <div>${icon("database")}人工排查实例 · 小米投屏</div>
              <h3>没找到大文件，哪来的 5.47 GB？</h3>
              <p>约 144 万个小图标攒出了这个大小，投屏服务还在运行。用清鉴可以看目录总量，再按“小米”查相关服务和任务，判断是否还需要这款软件。</p>
              <button class="qj-link" data-jump="case-0">看当时如何处理${icon("chevronRight")}</button>
            </article>
            <article>
              <div>${icon("shield")}人工排查实例 · 挖矿木马</div>
              <h3>木马已隔离，复扫也完成了吗？</h3>
              <p>这台电脑后来的一次完全扫描因关机中断。清鉴按扫描编号核对开始和结束记录，让你分清“处理过威胁”和“这次扫完了”。</p>
              <button class="qj-link" data-jump="case-1">看为什么还要查启动项${icon("chevronRight")}</button>
            </article>
            <article>
              <div>${icon("fileText")}维护报告 · 模拟数据</div>
              <h3>选了 100 个文件，只删了 86 个？</h3>
              <p>Edge 仍在运行，10 个文件被跳过；任务停止，4 个还没处理。帮家人或同事清电脑时，打开报告就能解释差在哪里。</p>
              <a class="qj-link qj-sample" href="/assets/hub/qingjian-sample.html" target="_blank" rel="noopener">${icon("eye")}在线查看报告样本</a>
            </article>
          </div>
        </div>
        <nav class="qj-jump qj-web" aria-label="手册目录">${sections.map(([id, title, glyph]) => `<button data-jump="${id}">${icon(glyph)}${title}</button>`).join("")}</nav>
      </div>
      <section id="qj-compare" tabindex="-1">
        <h2>已经有电脑管家，还需要清鉴吗？</h2>
        <p><b>只想定期清临时文件，用 Windows 自带工具就够了。</b>如果清完问题又出现，清鉴能把目录占用、软件启动来源和 Defender 扫描记录放进同一份本地体检报告，方便一起核对。</p>
        ${table(["你的需求", "现有工具擅长什么", "什么时候值得用清鉴"], comparison)}
        <p class="qj-attribution qj-web">对比依据为各产品公开功能说明和清鉴 1.6.1 的现有功能，未做清理量或查杀率排名。<button class="qj-link" data-jump="sources">查看官方资料${icon("chevronRight")}</button></p>
        <h3 id="qj-start" tabindex="-1">首次运行前</h3>
        <ol>
          <li><b>确认环境。</b>面向装有 .NET Framework 4.8 和桌面组件的 Windows 10 / 11。已在 Windows 11 中文 64 位环境测试，其他机型和企业策略需单独验证。</li>
          <li><b>确认授权。</b>代人维护先征得机主同意，保存工作、备份重要资料、接通电源。内测包尚未商业签名，从可信渠道取得并独立核对 SHA-256。来源不明或校验不符时不要运行，也不要关闭安全保护。</li>
          <li><b>解压启动。</b>将可信便携包解压到本机非共享目录，普通权限运行 QingJian.exe。程序不安装常驻服务、不随登录启动。「管理员模式」会经 UAC 重新启动清鉴，使用其他账户时检查目录也会切换，请重新核对选择。</li>
        </ol>
        <p class="qj-route">推荐顺序：选择问题 → 只读检查 → 按建议处理 → 复查效果。普通模式隐藏较高风险项目，专业工具按需展开。</p>
        <button class="qj-link qj-web" data-jump="guide">查看六个模块的操作步骤${icon("chevronRight")}</button>
      </section>
      <section id="qj-benefits" class="qj-sheet" tabindex="-1">
        <h2>清鉴 1.6.1 还能帮你做哪些判断？</h2>
        <dl class="qj-benefits">${advantages.map(([glyph, title, text]) => `<div>
          <dt>${icon(glyph)}${title}</dt><dd>${text}</dd>
        </div>`).join("")}</dl>
        <h2 id="qj-roadmap" tabindex="-1">1.6 系列新增功能<span>公开测试版</span></h2>
        <p><b>1.6.1：</b>系统现代 TLS、官方备用线路及可取消检查。保持证书、发布签名和哈希校验，不强制升级。若旧版报 TLS 错误，请手动下载修复版。</p><p><b>1.6：</b>问题式首页与品牌升级，快速查看、连续资源采样、异常事件和软件占用、普通模式推荐清理及统一维护历史。<b>1.5（已合并进 1.6）：</b>针对性排查及真实清理效果、同模式复查。</p><p><b>1.4：</b>老用户首次从 1.3 手动解压 1.4，之后可使用一键升级。用户主动检查更新，核验签名与文件，确认后才下载；旧版和报告保留，新版启动失败时可继续旧版，不会强制升级。</p><p><b>1.3：</b>按优先程度展示体检结论、可解释的依据及处理建议；恢复中心可分批选择副本；系统盘趋势仅显示可比历史；主动检查更新不会自动安装。</p><p><b>1.2：</b>普通/专业模式、一次点击只读体检、清理风险分级、清理预览与授权、备份核验、恢复时不覆盖已有文件，以及官网版本、教程和反馈入口。</p><p>想知道清完之后哪里又在增长？在清理前后各完成一次全盘深查，再对比记录。对比和脱敏需要 1.1 生成的 .qjr 文件，旧版 HTML 仍可阅读。</p>
        ${table(["新增功能", "从哪里打开", "使用范围与限制"], features)}
        <button class="qj-link qj-web" data-jump="cases">看这些需求来自哪些真实案例${icon("chevronRight")}</button>
      </section>
      <section id="qj-cases" class="qj-sheet" tabindex="-1">
        <h2>真实案例：同一台电脑，三种不同的问题</h2>
        <p>以下是一次 Windows 电脑维护的匿名记录。数据来自当时的人工排查，不是清鉴的自动清理成绩，也不反映这台电脑今天的状态。</p>
        ${cases.map((c, i) => `<article id="qj-case-${i}" tabindex="-1" class="qj-case">
          <h3><span>案例 0${i + 1}</span>${c.title}</h3>
          <p><b>发现</b>${c.clue}</p><p><b>当时处理</b>${c.action}</p><p><b>用清鉴复查</b>${c.path}</p>
          <button class="qj-link qj-web" data-module="${c.module}">查看「${modules[c.module].name}」操作${icon("chevronRight")}</button>
        </article>`).join("")}
        <p class="qj-print qj-route">手册索引：${modules.map((m, i) => `第 ${i + 4} 页 ${m.name}`).join(" · ")} · 第 10 页 C 盘清理范围 · 第 11 页 常见问题</p>
      </section>
      <details id="qj-guide" class="qj-web" tabindex="-1"><summary>展开图文操作手册</summary>
        <div class="qj-heading"><h2>按功能查看</h2><button class="qj-link" data-jump="start">首次运行前${icon("chevronRight")}</button></div>
        <div class="hub-filters" role="group" aria-label="清鉴功能模块">${modules.map((m, i) => `<button data-index="${i}" aria-controls="qj-instructions">${m.name}</button>`).join("")}</div>
        <div class="qj-demo">
          <figure><button type="button" class="hub-screen" title="放大演示界面"><img width="1090" height="720" alt=""></button>
            <figcaption></figcaption></figure>
          <div id="qj-instructions" aria-live="polite"></div>
        </div>
      </details>
      ${modules.map((m, i) => `<section class="qj-sheet qj-print">
        <h2>${m.name}</h2><img src="${image(i)}" alt="${alt(i)}">
        <small>清鉴 1.6.1 公开测试版 · 界面为演示数据</small>${moduleText(m, i)}
      </section>`).join("")}
      <section id="qj-scope" class="qj-sheet" tabindex="-1">
        <h2>C 盘清理范围与确认规则</h2>
        <p>只处理符合规则的单个文件。下表是最低保留时间，创建时间和最后修改时间必须同时满足。目录、文件属性和应用状态也会影响结果，不能仅凭文件够旧就删除。</p>
        ${table(["清理类别", "最低时间条件", "处理前要确认什么"], scope)}
        <h3>实操：只清 Edge 缓存，保留登录和下载资料</h3>
        <p>保存网页中的工作，退出 Edge 并重新体检。在「空间清理」取消其他分类，只保留 Edge 缓存。打开「明细」核对路径，再应用选择。若仍提示运行中就先跳过；最终确认清单后，优先选择备份后清理，或明确选择不可撤销的永久删除。</p>
        <h3>哪些不会一键删除？</h3>
        <p>聊天记录、下载文件、桌面资料、浏览历史、Cookie、密码、数据库、虚拟机和安全隔离区不作为批量清理目标。清鉴不会强制清空回收站，也不会为了腾空间自动修改休眠设置。</p>
        <h3>系统占用过大怎么办？</h3>
        <ol>
          <li><b>旧系统与更新。</b>通过「磁盘清理」或「临时文件」进入 Windows 自己的界面，重新检查下载、回收站、更新和缩略图等选项。删除 Windows.old 可能失去系统回退能力。</li>
          <li><b>系统组件。</b>管理员先用「分析组件存储」查看 DISM 结果。确有需要才选「清理旧组件」，移除被取代的组件后无法撤销。不要手工删除 WinSxS。</li>
          <li><b>系统文件。</b>「校验系统文件」只运行 SFC 校验，不自动修复。组件维护与校验期间保持供电，等待系统工具返回。</li>
        </ol>
        <p class="qj-route">清单最多收录 15 万个候选。删除前再次核对路径、属性、时间、大小、链接和占用状态。文件变化、占用或权限不足时可能跳过，不要强行解锁。</p>
      </section>
      <section id="qj-faq" class="qj-sheet" tabindex="-1">
        <h2>常见问题与复查方法</h2>
        ${faq.map(([title, text]) => `<h3>${title}</h3><p>${text}</p>`).join("")}
        <h3 id="qj-sources" tabindex="-1">产品官方资料</h3>
        <div class="qj-sources">${sources.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join("")}</div>
        <button class="qj-link qj-web" data-jump="guide">返回操作手册${icon("chevronRight")}</button>
      </section>
    </div>`;
    $("#qj-copy-link",work).onclick=async()=>{
      const url=location.origin+"/tools/qingjian";
      if(await U.copyText(url))U.toast("已复制下载页链接，可在 Windows 电脑上打开","success");
      else window.prompt("请复制下载页链接",url);
    };
    const img = $(".hub-screen img", work), tabs = $$(".hub-filters button", work);
    function select(i) {
      tabs.forEach((tab, index) => tab.setAttribute("aria-pressed", String(i === index)));
      img.src = image(i);
      img.alt = alt(i);
      $("figcaption", work).textContent = `${modules[i].name} · 演示数据`;
      $("#qj-instructions", work).innerHTML = moduleText(modules[i], i);
    }
    function jump(id) {
      const section = $("#qj-" + id, work);
      if(section.tagName==="DETAILS")section.open=true;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    }
    tabs.forEach((b, i) => b.onclick = () => select(i));
    $$("[data-jump]", work).forEach(b => b.onclick = () => jump(b.dataset.jump));
    $$("[data-module]", work).forEach(b => b.onclick = () => {
      select(Number(b.dataset.module));
      jump("guide");
    });
    $(".hub-screen", work).onclick = () => U.openLightbox(img.src, img.alt);
    select(0);
  };
})();

;/* ===== << js/qingjian.js ===== */

;/* ===== >> js/html-runner.js ===== */
/* IT智汇 HTML 在线运行器。用户源码只在浏览器中处理；不在父页面执行。 */
window.HtmlRunner = (() => {
  "use strict";
  const DRAFT = "iti_html_runner_draft_v1";
  const MAX = 1000000;
  const EMPTY = {html:"",css:"",js:""};
  const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'; manifest-src 'none'";
  const keys = ["html","css","js"];
  const examples = {
    hello: {html:'<main class="card">\n  <h1>你好，IT智汇！</h1>\n  <p>编辑左侧代码，看看页面会怎样变化。</p>\n  <button id="click">点我一下</button>\n  <p id="count">已点击 0 次</p>\n</main>',
      css:'body { font-family: system-ui, sans-serif; background: #eef3ff; padding: 32px; color: #14264a; }\n.card { max-width: 460px; margin: auto; padding: 28px; border-radius: 18px; background: white; box-shadow: 0 12px 36px #15387518; }\nbutton { background: #2162e5; color: white; border: 0; border-radius: 8px; padding: 12px 20px; cursor: pointer; }\nh1 { font-size: 24px; }',
      js:'let count = 0;\ndocument.querySelector("#click").addEventListener("click", () => {\n  document.querySelector("#count").textContent = "已点击 " + (++count) + " 次";\n  console.log("点击次数", count);\n});'},
    responsive:{html:'<h1>响应式布局</h1>\n<section class="grid">\n  <article>HTML</article><article>CSS</article><article>JavaScript</article>\n</section>\n<p>切换手机、平板、桌面尺寸观察变化。</p>',css:'body { margin: 24px; font-family: system-ui; color: #153159; }\n.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }\narticle { padding: 24px 14px; background: #e4eeff; border-radius: 10px; text-align: center; }\n@media (max-width: 540px) { .grid { grid-template-columns: 1fr; } }',js:'console.info("当前预览宽度:", innerWidth);'},
    full:{html:'<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>完整 HTML 文档</title>\n  <style>body { font-family: system-ui; margin: 32px; color: #14264a; }</style>\n</head>\n<body>\n  <h1>完整 HTML 可以直接粘贴运行</h1>\n  <button onclick="document.querySelector(\'h1\').textContent=\'运行成功！\'">运行测试</button>\n</body>\n</html>',css:"",js:""}
  };
  // Never parse user markup in the parent page. The fixed CSP comes before executable content.
  const safeJSON = v => JSON.stringify(v).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
  // Linear scan: large HTML comments cannot cause regex backtracking.
  function firstMarkup(value) {
    let i=value.charCodeAt(0)===0xfeff?1:0;
    while(i<value.length){
      while(i<value.length&&/\s/.test(value[i]))i++;
      if(value.startsWith("<!--",i)){const end=value.indexOf("-->",i+4);if(end<0)return "";i=end+3;}
      else break;
    }
    return value.slice(i);
  }
  const isFullDocument = value => /^(?:<!doctype\s+html\b|<(?:html|head|body)(?=[\s>]))/i.test(firstMarkup(value));
  // The restrictive CSP must precede ALL user markup, including root attributes,
  // comments and external resources. Never move untrusted bytes ahead of it.
  function sourceParts(html) {
    const match=html.match(/^\uFEFF?\s*<!doctype\s+html\s*>/i);
    const originalPrefix=match?match[0]:"";
    return {prefix:"<!doctype html>",originalPrefix,suffix:html.slice(originalPrefix.length)};
  }
  const lineCount = s=>1+(s.match(/\n/g)||[]).length;
  function bootstrap(values, token, map) {
    const config=safeJSON({css:values.css,token,map,jsName:"iti-runner-js-"+token+".js"});
    return "(function(config){'use strict';"
      +"const send=(level,args,location)=>{try{const out=args.map(x=>{try{if(typeof x==='string')return x;const j=JSON.stringify(x);return j===undefined?String(x):j;}catch(e){return String(x);}}).join(' ').slice(0,1600);parent.postMessage({kind:'iti-html-preview',token:config.token,level,text:out,location},'*');}catch(e){}};"
      +"function locate(file,line,column){if(!Number.isInteger(line)||line<1)return null;column=Number.isInteger(column)&&column>0?column:1;if(typeof file==='string'&&file.endsWith(config.jsName))return {source:'js',line,column};if((file==='about:srcdoc'||(file||'').endsWith('/tools/html-runner'))&&line>=config.map.start&&line<=config.map.end)return {source:'html',line:line-config.map.start+config.map.original,column:line===config.map.start?column+config.map.column:column};return null;}"
      +"['log','info','warn','error','debug'].forEach(level=>{const fn=console[level];console[level]=function(...args){send(level,args,null);if(fn)fn.apply(console,args);};});"
      +"addEventListener('error',e=>send('error',[e.message||'资源加载失败'],locate(e.filename,e.lineno,e.colno)));"
      +"addEventListener('unhandledrejection',e=>{const stack=e.reason&&e.reason.stack;const m=typeof stack==='string'&&stack.match(/(about:srcdoc|iti-runner-js-[a-f0-9-]+\\.js):(\\d+):(\\d+)/);send('error',['Promise 错误:',String(e.reason)],m?locate(m[1],+m[2],+m[3]):null);});"
      +"addEventListener('securitypolicyviolation',e=>send('blocked',['安全预览已阻止外部资源:',e.violatedDirective||'资源'],null));"
      +"if(config.css){const s=document.createElement('style');s.textContent=config.css;document.head.append(s);}"
      +"addEventListener('DOMContentLoaded',()=>send('ready',['预览已就绪'],null));"
      + "})("+config+");";
  }
  function previewDocument(values,token) {
    const parts=sourceParts(values.html);
    const map={start:lineCount(parts.prefix)+2,original:lineCount(parts.originalPrefix),column:parts.originalPrefix.split("\n").pop().length};
    map.end=map.start+lineCount(parts.suffix)-1;
    const injection='<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'">'
      +'<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1">'
      +'<script>'+bootstrap(values,token,map)+'</script>';
    // The single-line prelude makes inline HTML error mapping deterministic.
    const extra=values.js?'<script>(function(code){const s=document.createElement("script");s.textContent=code;document.body.append(s);})('+safeJSON(values.js+'\n//# sourceURL=iti-runner-js-'+token+'.js')+');</script>':"";
    return parts.prefix+"\n"+injection+"\n"+parts.suffix+"\n"+extra;
  }
  function downloadDocument(values) {
    let page=/^<!doctype\s+html\b/i.test(firstMarkup(values.html))?values.html:'<!doctype html>\n'+values.html;
    if (!values.css && !values.js) return page;
    const c=safeJSON({css:values.css,js:values.js});
    const extra='<script>(function(c){if(c.css){const s=document.createElement("style");s.textContent=c.css;document.head.append(s);}if(c.js){const s=document.createElement("script");s.textContent=c.js;document.body.append(s);}})('+c+');</script>';
    if (/<\/body\s*>\s*(?:<\/html\s*>\s*)?$/i.test(page)) return page.replace(/<\/body\s*>\s*(?:<\/html\s*>\s*)?$/i,tail=>extra+'\n'+tail);
    if (/<\/html\s*>\s*$/i.test(page)) return page.replace(/<\/html\s*>\s*$/i,tail=>extra+'\n'+tail);
    return page+'\n'+extra;
  }
  const validSplit=d=>d&&keys.every(k=>typeof d[k]==="string"&&d[k].length<=MAX);
  function restoreDraft(raw) {
    const fallback={mode:"full",full:"",split:{...EMPTY}};
    if(!raw)return fallback;
    try {
      const d=JSON.parse(raw);
      if(d.version===2 && (d.mode==="full"||d.mode==="split") && typeof d.full==="string"&&d.full.length<=MAX&&validSplit(d.split)){
        return {mode:d.mode,full:d.full,split:{html:d.split.html,css:d.split.css,js:d.split.js}};
      }
      if(validSplit(d)){
        const staleExample=d.css===examples.hello.css&&d.js===examples.hello.js&&d.html!==examples.hello.html&&!/id\s*=\s*["']?click\b/.test(d.html);
        if(isFullDocument(d.html)||staleExample)return {mode:"full",full:d.html,split:{html:d.css===examples.hello.css&&d.js===examples.hello.js?examples.hello.html:"",css:d.css,js:d.js}};
        return {mode:"split",full:"",split:{html:d.html,css:d.css,js:d.js}};
      }
    } catch(_){}
    return fallback;
  }
  let editorLoad;
  function loadEditor() {
    if (window.ITIHtmlCodeEditor) return Promise.resolve(true);
    if (!editorLoad) editorLoad = new Promise(resolve => {
      const s=document.createElement("script");
      s.src=window.itiAsset?window.itiAsset("/vendor/html-runner-editor.js"):"/vendor/html-runner-editor.js?v="+encodeURIComponent(window.PAGE_VER||"1");
      s.onload=()=>resolve(typeof window.ITIHtmlCodeEditor==="function");
      s.onerror=()=>{editorLoad=null;resolve(false);};
      document.head.append(s);
    });
    return editorLoad;
  }
  function mount(work) {
    const $=s=>work.querySelector(s), $$=s=>[...work.querySelectorAll(s)];
    let active="html",frame=null,token="",timer=null,removed=false,changing=false,count=0,dirty=false;
    let errors=0,blocked=0,ready=false,manualConsole=false,remembered=false;
    let draft=restoreDraft(null);
    try{const raw=localStorage.getItem(DRAFT);if(raw){draft=restoreDraft(raw);remembered=true;}}catch(_){}
    let mode=draft.mode;
    let values=mode==="full"?{...EMPTY,html:draft.full}:{...draft.split};
    const capture=()=>{if(mode==="full")draft.full=values.html;else draft.split={...values};draft.mode=mode;return {version:2,mode:draft.mode,full:draft.full,split:{...draft.split}};};
    // A migrated or manually crafted split draft containing an entire document must
    // still execute only its HTML; explicit split mode is for code fragments.
    const effective=()=>mode==="full"||isFullDocument(values.html)?{...EMPTY,html:values.html}:{...values};
    const editor={};
    work.innerHTML = [
      '<section class="hr-about"><div><b>粘贴即运行 · Web 前端工作台</b><p>整页 HTML 与分栏代码独立保存和运行，均在本地安全沙箱中处理。</p></div><span class="hr-safe">本地沙箱 · 无需账号</span></section>',
      '<div class="hr-toolbar">',
      '<button type="button" class="btn btn-primary" id="hr-run">▶ 运行 <kbd>Ctrl/⌘ + Enter</kbd></button>',
      '<button type="button" class="btn" id="hr-stop" disabled>■ 停止</button>',
      '<label class="hr-toggle"><input type="checkbox" id="hr-auto"> 实时运行</label>',
      '<div class="hr-examples"><select id="hr-example-select" aria-label="示例类型"><option value="hello">基础交互</option><option value="responsive">响应式布局</option><option value="full">完整 HTML</option></select><button type="button" class="btn" id="hr-example">载入示例</button></div>',
      '<details class="hr-files"><summary>文件</summary><div><button type="button" class="btn" id="hr-import">导入 HTML</button><input id="hr-file" type="file" accept=".html,.htm,text/html" hidden>',
      '<button type="button" class="btn" id="hr-copy">复制 HTML</button><button type="button" class="btn" id="hr-download">下载 HTML</button></div></details>',
      '<button type="button" class="btn hr-clear" id="hr-clear">清空</button>',
      '</div><div class="hr-options"><div class="hr-modes" role="group" aria-label="编辑模式"><button type="button" data-mode="full" aria-pressed="true">完整 HTML</button><button type="button" data-mode="split" aria-pressed="false">HTML / CSS / JS 分栏</button></div><label class="hr-toggle"><input type="checkbox" id="hr-remember"> 记住本机草稿</label>',
      '<button type="button" class="btn btn-sm" id="hr-layout" aria-pressed="false">三栏同屏</button>',
      '<button type="button" class="btn btn-sm" id="hr-expand" aria-pressed="false">放大预览</button><button type="button" class="btn btn-sm hr-mobile-result" id="hr-result">查看结果 ↓</button>',
      '<span id="hr-status" role="status" aria-live="polite">准备就绪</span></div>',
      '<p class="hr-modehint" id="hr-modehint"></p>',
      '<div class="hr-grid" id="hr-grid"><section class="hr-edit" aria-label="代码编辑器">',
      '<div class="hr-panelhead"><div class="hr-tabs" role="tablist" aria-label="代码语言">',
      '<button type="button" role="tab" data-lang="html" id="hr-tab-html" aria-selected="true" aria-controls="hr-panel-html">HTML</button>',
      '<button type="button" role="tab" data-lang="css" id="hr-tab-css" aria-selected="false" aria-controls="hr-panel-css" tabindex="-1">CSS</button>',
      '<button type="button" role="tab" data-lang="js" id="hr-tab-js" aria-selected="false" aria-controls="hr-panel-js" tabindex="-1">JavaScript</button></div><span id="hr-length">0 字符</span></div>',
      '<div class="hr-panels">',
      ...keys.map(k=>'<section class="hr-lang" id="hr-panel-'+k+'" role="tabpanel" aria-labelledby="hr-tab-'+k+'"'+(k==="html"?"":" hidden")+'><div class="hr-pane-label">'+(k==="js"?"JavaScript":k.toUpperCase())+'</div><textarea class="hr-source" id="hr-'+k+'" aria-label="'+k.toUpperCase()+' 源码" autocomplete="off" spellcheck="false" maxlength="'+MAX+'"'+(k==="html"?' placeholder="粘贴完整 HTML 代码，点击运行"':"")+'></textarea><div class="hr-cm" id="hr-cm-'+k+'" hidden></div></section>'),
      '</div><div class="hr-editorfoot">左侧代码可独立滚动 · Ctrl/⌘ + Enter 运行</div></section>',
      '<div id="hr-splitter" class="hr-splitter" role="separator" aria-label="调整编辑与预览宽度" aria-orientation="vertical" aria-valuemin="25" aria-valuemax="75" aria-valuenow="50" tabindex="0" title="拖动调整两栏宽度；也可使用方向键"></div>',
      '<section class="hr-preview" aria-label="运行预览"><div class="hr-panelhead"><b>运行结果<small class="hr-limit">预览不加载外部资源</small></b><div class="hr-devices" role="group" aria-label="预览设备">',
      '<button type="button" data-width="full" aria-pressed="true">自适应</button><button type="button" data-width="768" aria-pressed="false">平板</button><button type="button" data-width="375" aria-pressed="false">手机</button><button type="button" id="hr-fullscreen" aria-label="全屏预览">全屏</button></div></div>',
      '<div class="hr-viewport" id="hr-viewport"><div class="hr-placeholder">粘贴 HTML 后，点击「运行」查看效果</div></div>',
      '<div class="hr-consolehead"><button type="button" id="hr-console-toggle" class="btn btn-sm" aria-expanded="false" aria-controls="hr-console">控制台 <span id="hr-console-count">0</span> <span id="hr-console-indicator">▸</span></button><button type="button" class="btn btn-sm" id="hr-console-clear">清空日志</button></div><div id="hr-console" class="hr-console" role="log" aria-label="控制台输出" aria-live="polite" hidden></div></section></div>',
      '<aside class="hr-help"><h2>如何使用</h2><p>完整模式：直接粘贴整页 HTML，内置 CSS / JS 一起运行。分栏模式：分别编写 HTML 片段、CSS、JavaScript。两套草稿互不混入。拖动中间分隔线调整宽度；使用手机/平板按钮查看实际视口。</p>',
      '<p><b>安全预览说明：</b>本工具禁止预览访问外部网络资源、接口、表单提交、弹窗和本站账户数据。含外部 CDN 的代码可能与独立网页不同。只运行可信代码；无限循环可能使浏览器标签页卡住。下载的 HTML 是普通网页文件，打开前仍请检查代码。</p></aside>'
    ].join("");
    const input=Object.fromEntries(keys.map(k=>[k,$("#hr-"+k)]));
    const grid=$("#hr-grid"),status=(text,error=false)=>{
      const s=$("#hr-status");if(!s)return;s.textContent=text;s.classList.toggle("hub-error",error);
    };
    const auto=$("#hr-auto"), rememberedBox=$("#hr-remember");
    rememberedBox.checked=remembered;
    let saveTimer=null;
    const persist=()=>{
      clearTimeout(saveTimer);
      if(!rememberedBox.checked)return;
      saveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT,JSON.stringify(capture()));}catch(_){status("本机草稿保存失败",true);}},300);
    };
    const lengths=()=>{$("#hr-length").textContent=keys.reduce((s,k)=>s+values[k].length,0).toLocaleString()+" 字符";};
    function showTab(k) {
      if(mode==="full")k="html";
      active=k;
      $$(".hr-tabs button").forEach(b=>{const on=b.dataset.lang===k;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;b.hidden=mode==="full"&&b.dataset.lang!=="html";});
      keys.forEach(x=>{$("#hr-panel-"+x).hidden=mode==="full"?x!=="html":!grid.classList.contains("hr-three")&&x!==k;});
      editor[k]?.measure();
    }
    function syncEditors(){
      changing=true;
      try{for(const k of keys){input[k].value=values[k];if(editor[k]&&editor[k].get()!==values[k])editor[k].set(values[k]);}}
      finally{changing=false;}
      lengths();showTab(active);
    }
    function syncMode(){
      grid.classList.toggle("hr-full-mode",mode==="full");
      if(mode==="full"){grid.classList.remove("hr-three");$("#hr-layout").setAttribute("aria-pressed","false");$("#hr-layout").textContent="三栏同屏";}
      $("#hr-layout").hidden=mode==="full";
      $$(".hr-modes button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
      $("#hr-modehint").textContent=mode==="full"?"完整 HTML 模式：内置 CSS / JavaScript 一起运行，不会混入分栏草稿。":"分栏模式：完整 HTML 草稿仍保留在另一页签。粘贴完整文档会自动切换，保留分栏草稿。";
      active="html";syncEditors();
    }
    function changed(message="代码已更改，点击运行"){
      dirty=true;status(message);persist();clearTimeout(timer);
      if(auto.checked)timer=setTimeout(run,600);
    }
    function switchMode(next){
      if(next===mode)return;
      capture();stop();clearLogs();setConsole(false);mode=next;values=mode==="full"?{...EMPTY,html:draft.full}:{...draft.split};syncMode();changed("已切换编辑模式，点击运行");
    }
    function edit(k,value) {
      if(changing)return;
      if(mode==="full"&&k!=="html")return;
      if(mode==="split"&&k==="html"&&isFullDocument(value)){
        // CodeMirror update listeners cannot dispatch to themselves synchronously.
        // Keep the previous split state and switch on the following microtask.
        queueMicrotask(()=>{
          if(removed||mode!=="split")return;
          if(draft.full.trim()&&draft.full!==value&&!confirm("检测到完整 HTML。切换后将替换已有完整 HTML 草稿，当前分栏草稿仍保留。继续？")){
            syncEditors();status("已取消切换，分栏草稿未修改");return;
          }
          capture();stop();clearLogs();setConsole(false);draft.full=value;mode="full";values={...EMPTY,html:value};syncMode();changed("已识别完整 HTML · 分栏 CSS / JS 已隔离");
        });return;
      }
      values[k]=value;input[k].value=value;lengths();changed();
    }
    for(const k of keys){
      input[k].value=values[k];
      input[k].addEventListener("input",()=>edit(k,input[k].value));
      input[k].addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();input[k].setRangeText("  ",input[k].selectionStart,input[k].selectionEnd,"end");edit(k,input[k].value);}});
    }
    $$(".hr-tabs button").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.lang)));
    $(".hr-tabs").addEventListener("keydown",e=>{
      if(mode==="full"||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();let i=keys.indexOf(active);i=e.key==="Home"?0:e.key==="End"?2:(i+(e.key==="ArrowLeft"?2:1))%3;
      showTab(keys[i]);$("#hr-tab-"+keys[i]).focus();
    });
    $$(".hr-modes button").forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
    const logs=$("#hr-console");
    function setConsole(on){logs.hidden=!on;$("#hr-console-toggle").setAttribute("aria-expanded",String(on));$("#hr-console-indicator").textContent=on?"▾":"▸";}
    function clearLogs(){logs.replaceChildren();count=0;$("#hr-console-count").textContent="0";}
    function jump(location){
      if(grid.classList.contains("hr-expanded"))$("#hr-expand").click();
      if(document.fullscreenElement===$(".hr-preview"))document.exitFullscreen?.().catch(()=>{});
      showTab(location.source);
      if(editor[location.source]?.jump){editor[location.source].jump(location.line,location.column);return;}
      const el=input[location.source];if(el.hidden)return;
      const rows=el.value.split("\n");if(location.line>rows.length)return;
      const pos=rows.slice(0,location.line-1).reduce((sum,line)=>sum+line.length+1,0)+Math.min(rows[location.line-1].length,location.column-1);
      el.focus();el.setSelectionRange(pos,pos);el.scrollTop=Math.max(0,(location.line-3)*parseFloat(getComputedStyle(el).lineHeight));
    }
    function safeLocation(location){
      if(!location||!["html","js"].includes(location.source)||!Number.isInteger(location.line)||location.line<1||!Number.isInteger(location.column)||location.column<1)return null;
      if(location.source==="js"&&mode!=="split")return null;
      if(location.line>lineCount(values[location.source]))return null;
      return location;
    }
    function appendLog(level,text,location){
      const div=document.createElement("div");div.className="hr-log hr-log-"+level;
      const b=document.createElement("span");b.textContent=level==="blocked"?"拦截":level.toUpperCase();const s=document.createElement("span");s.textContent=text;
      div.append(b,s);
      const target=safeLocation(location);
      if(target){
        const btn=document.createElement("button");btn.type="button";btn.className="hr-log-location";
        btn.textContent=(target.source==="html"?"HTML":"JavaScript")+" 第 "+target.line+" 行，第 "+target.column+" 列 ↗";
        btn.onclick=()=>{if(!dirty)jump(target);else status("代码已修改，请重新运行后定位错误",true);};s.append(document.createElement("br"),btn);
      }else if(level==="error"){
        const small=document.createElement("small");small.className="hr-log-detail";small.textContent="脚本日志 / 未能确定源码位置";s.append(document.createElement("br"),small);
      }
      logs.append(div);if(logs.childElementCount>100)logs.firstElementChild.remove();
      count++;$("#hr-console-count").textContent=String(count);logs.scrollTop=logs.scrollHeight;
    }
    function renderRunStatus(){
      if(dirty)return;
      const extra=(errors?" · "+errors+" 个脚本错误":"")+(blocked?" · "+blocked+" 项外部资源被阻止":"");
      status((ready?"运行完成": "正在运行…")+extra,errors>0);
    }
    const handle=e=>{
      const m=e.data;
      if(!frame||e.source!==frame.contentWindow||e.origin!=="null"||!m||typeof m!=="object"||m.kind!=="iti-html-preview"||m.token!==token)return;
      if(m.level==="ready"){ready=true;renderRunStatus();return;}
      if(!["log","info","warn","error","debug","blocked"].includes(m.level)||typeof m.text!=="string")return;
      if(m.level==="error"){errors++;setConsole(true);}else if(m.level==="blocked"){blocked++;setConsole(true);}
      appendLog(m.level,m.text.slice(0,1600),m.location);renderRunStatus();
    };
    window.addEventListener("message",handle);
    function stop(){
      clearTimeout(timer);token="";frame?.remove();frame=null;ready=false;dirty=false;
      const placeholder=document.createElement("div");placeholder.className="hr-placeholder";placeholder.textContent="预览已停止，点击「运行」重新开始";
      $("#hr-viewport").replaceChildren(placeholder);$("#hr-stop").disabled=true;status("已停止");
    }
    function sizeFrame(){
      if(frame){const b=work.querySelector(".hr-devices [data-width][aria-pressed=true]"),w=b?.dataset.width||"full";frame.style.width=w==="full"?"100%":w+"px";}
    }
    function run(){
      if(removed)return;clearTimeout(timer);
      const code=effective();
      if(keys.some(k=>code[k].length>MAX)){status("单个编辑栏最多 100 万字符",true);return;}
      if(!keys.some(k=>code[k].trim())){status("请先输入代码",true);return;}
      clearLogs();setConsole(manualConsole);token=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join("-");
      errors=blocked=0;ready=false;dirty=false;
      const next=document.createElement("iframe");next.title="HTML 沙箱运行预览";
      next.setAttribute("sandbox","allow-scripts");next.setAttribute("referrerpolicy","no-referrer");
      next.setAttribute("allow","camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'");
      next.className="hr-frame";frame=next;sizeFrame();next.srcdoc=previewDocument(code,token);
      $("#hr-viewport").replaceChildren(next);$("#hr-stop").disabled=false;renderRunStatus();
      setTimeout(()=>{if(frame===next&&!ready&&!dirty){status("预览已载入；如脚本未完成，请停止或修改代码"+(errors?" · "+errors+" 个脚本错误":""),errors>0);}},1600);
    }
    function updateAll(next,targetMode=mode){
      capture();stop();clearLogs();setConsole(false);mode=targetMode;values=mode==="full"?{...EMPTY,html:next.html}:{...next};syncMode();capture();changed("代码已更新，点击运行");
    }
    function hasTarget(target){capture();return target==="full"?!!draft.full.trim():keys.some(k=>!!draft.split[k].trim());}
    $("#hr-run").onclick=run;$("#hr-stop").onclick=stop;
    $("#hr-result").onclick=()=>$(".hr-preview").scrollIntoView({behavior:"smooth",block:"start"});
    $("#hr-console-toggle").onclick=()=>{manualConsole=logs.hidden;setConsole(manualConsole);};
    $("#hr-console-clear").onclick=clearLogs;
    auto.onchange=()=>{status(auto.checked?"已启用实时运行；编辑将自动执行":"实时运行已关闭");if(auto.checked)run();else clearTimeout(timer);};
    $("#hr-example").onclick=()=>{
      const key=$("#hr-example-select").value,target=key==="full"?"full":"split";
      if(hasTarget(target)&&!confirm("载入示例会替换对应模式草稿，另一模式草稿保持不变，继续？"))return;
      updateAll(examples[key],target);run();
    };
    $("#hr-clear").onclick=()=>{if(keys.some(k=>values[k])&&!confirm("确定清空当前模式代码？另一模式草稿仍保留。"))return;updateAll({...EMPTY});stop();clearLogs();setConsole(false);showTab("html");if(editor.html)editor.html.focus();else input.html.focus();};
    $("#hr-import").onclick=()=>$("#hr-file").click();
    $("#hr-file").onchange=async e=>{
      const f=e.target.files?.[0];e.target.value="";
      if(!f)return;if(!/\.(html?|HTML?)$/i.test(f.name)||f.size>MAX*4){status("请选择不超过4MB的 .html 或 .htm 文件",true);return;}
      if(hasTarget("full")&&!confirm("导入将替换完整 HTML 草稿，分栏草稿仍保留。继续？"))return;
      try{const h=await f.text();if(removed)return;if(h.length>MAX){status("HTML 内容超过100万字符",true);return;}updateAll({...EMPTY,html:h},"full");status("已导入完整 HTML，点击运行预览");}catch(_){status("读取文件失败",true);}
    };
    $("#hr-copy").onclick=async()=>{const code=effective();if(!keys.some(k=>code[k].trim()))return status("请先输入代码",true);const ok=await U.copyText(downloadDocument(code));status(ok?"完整 HTML 已复制":"复制失败，请手动选择内容",!ok);};
    $("#hr-download").onclick=()=>{
      const code=effective();if(!keys.some(k=>code[k].trim()))return status("请先输入代码",true);
      const blob=new Blob([downloadDocument(code)],{type:"text/html;charset=utf-8"});
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="itinterview-preview.html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status("已下载完整 HTML");
    };
    rememberedBox.onchange=()=>{
      if(rememberedBox.checked){persist();status("已启用本机草稿（不上传）");}
      else{clearTimeout(saveTimer);try{localStorage.removeItem(DRAFT);}catch(_){}status("已关闭并删除本机草稿");}
    };
    $$(".hr-devices button[data-width]").forEach(b=>b.onclick=()=>{$$(".hr-devices button[data-width]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));sizeFrame();});
    $("#hr-layout").onclick=()=>{
      if(mode!=="split")return;const on=grid.classList.toggle("hr-three");$("#hr-layout").setAttribute("aria-pressed",String(on));
      $("#hr-layout").textContent=on?"恢复左右布局":"三栏同屏";showTab(active);keys.forEach(k=>editor[k]?.measure());
    };
    $("#hr-expand").onclick=()=>{
      const on=grid.classList.toggle("hr-expanded");$("#hr-expand").setAttribute("aria-pressed",String(on));$("#hr-expand").textContent=on?"恢复编辑":"放大预览";
      if(!on)keys.forEach(k=>editor[k]?.measure());
    };
    const fullButton=$("#hr-fullscreen"),preview=$(".hr-preview");
    if(!preview.requestFullscreen)fullButton.hidden=true;
    fullButton.onclick=async()=>{try{if(document.fullscreenElement===preview)await document.exitFullscreen();else await preview.requestFullscreen();}catch(_){status("浏览器不支持全屏，请使用放大预览",true);}};
    const fullChange=()=>{fullButton.textContent=document.fullscreenElement===preview?"退出全屏":"全屏";};
    document.addEventListener("fullscreenchange",fullChange);
    const splitter=$("#hr-splitter");
    let share=50;
    function resizeSplit(n){share=Math.max(25,Math.min(75,n));grid.style.setProperty("--hr-split",share+"%");splitter.setAttribute("aria-valuenow",String(Math.round(share)));Object.values(editor).forEach(ed=>ed.measure());}
    splitter.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();splitter.setPointerCapture(e.pointerId);grid.classList.add("hr-dragging");});
    splitter.addEventListener("pointermove",e=>{if(!splitter.hasPointerCapture(e.pointerId))return;const r=grid.getBoundingClientRect();resizeSplit((e.clientX-r.left)/r.width*100);});
    for(const type of ["pointerup","pointercancel","lostpointercapture"])splitter.addEventListener(type,()=>grid.classList.remove("hr-dragging"));
    splitter.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();resizeSplit(e.key==="Home"?25:e.key==="End"?75:share+(e.key==="ArrowRight"?5:-5));});
    splitter.addEventListener("dblclick",()=>resizeSplit(50));
    work.addEventListener("keydown",e=>{if(!e.defaultPrevented&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run();}});
    const cleanup=new MutationObserver(()=>{
      if(work.isConnected)return;
      // Persist the most recent opted-in data even when route navigation precedes debounce.
      if(rememberedBox.checked)try{localStorage.setItem(DRAFT,JSON.stringify(capture()));}catch(_){}
      removed=true;clearTimeout(timer);clearTimeout(saveTimer);token="";frame?.remove();window.removeEventListener("message",handle);document.removeEventListener("fullscreenchange",fullChange);
      Object.values(editor).forEach(ed=>ed.destroy());cleanup.disconnect();themeObserver.disconnect();
    });
    cleanup.observe(document.body,{childList:true,subtree:true});
    const themeObserver=new MutationObserver(()=>Object.values(editor).forEach(ed=>ed.dark(document.documentElement.dataset.theme==="dark")));
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    syncMode();setConsole(false);
    if(remembered)status("已恢复本机草稿，确认代码后点击运行");else status("准备就绪 · 粘贴完整 HTML 即可运行");
    loadEditor().then(ok=>{
      if(removed||!work.isConnected||!ok)return;
      for(const k of keys){
        const host=$("#hr-cm-"+k);host.hidden=false;
        try{editor[k]=window.ITIHtmlCodeEditor({element:host,value:values[k],mode:k,onChange:v=>edit(k,v),onRun:run,dark:document.documentElement.dataset.theme==="dark"});input[k].hidden=true;}
        catch(_){host.hidden=true;input[k].hidden=false;}
      }
      editor[active]?.measure();
    });
  }
  return {mount,previewDocument,downloadDocument,isFullDocument,restoreDraft};
})();

;/* ===== << js/html-runner.js ===== */

;/* ===== >> js/video-ratio.js ===== */
/* IT智汇 · 视频比例工作台：输入文件仅通过本地 Blob URL 读取。 */
window.VideoRatio = (() => {
"use strict";
const PRESETS=[
 ["9:16","竖屏短视频","抖音 · 快手 · 视频号 · 小红书 · TikTok · Reels · Shorts","适合手机全屏信息流。平台界面会遮挡部分边缘。"],
 ["16:9","横屏长视频","B站 · YouTube · 西瓜视频 · 知乎 · 公众号","适合课程、屏幕录制、横屏播放器。"],
 ["16:10","宽屏录制","桌面演示 · 课程录屏","1080 档输出 1728 × 1080，请按投稿要求选择。"],
 ["3:4","竖版内容","小红书 · 视频号（非全屏排版）","适合竖版内容展示；不是平台唯一比例。"],
 ["4:5","竖版信息流","Instagram 信息流 · 通用信息流","适合信息流中较高的画面。"],
 ["1:1","方形","小红书 · 微信 · Instagram 信息流","适合方形展示和跨平台复用。"],
 ["6:7","近方形竖版","视频号部分展示场景（非视频强制比例）","可用于需要近方形构图的场景，发布时仍须检查预览。"],
 ["4:3","传统横屏","演示文稿 · 老视频 · 教程","适合原始素材为传统横屏的内容。"],
 ["21:9","超宽横屏","影视片段 · 超宽屏","保留宽幅构图；手机观看面积较小。"]
];
const platforms=[
 ["视频号","9:16","竖屏短视频","3:4 / 16:9 可按内容选择；发布前核对实际裁切","https://channels.weixin.qq.com/"],
 ["抖音","9:16","竖屏短视频","横屏内容可选 16:9；开放平台上传文档另有接口限制","https://creator.douyin.com/"],
 ["快手","9:16","竖屏短视频","横屏内容按发布端预览","https://cp.kuaishou.com/"],
 ["小红书","3:4","信息流竖版","全屏短视频也可选 9:16；方形 1:1 可用于方形内容","https://creator.xiaohongshu.com/"],
 ["B站","16:9","常规横屏教程","竖屏短视频选 9:16，避免硬裁教程","https://member.bilibili.com/"],
 ["YouTube","16:9","常规视频 · 官方默认","官方说明播放器支持其他比例","https://support.google.com/youtube/answer/6375112?hl=zh-Hans"],
 ["YouTube Shorts","9:16","手机全屏 · 官方支持","官方 Shorts 支持方形或竖屏；时长规则另行核对","https://support.google.com/youtube/answer/15424877?hl=zh-Hans"],
 ["西瓜视频","16:9","横屏中视频","中视频计划明确面向横屏创作","https://creator.douyin.com/ixigua/mvp"],
 ["知乎 / 公众号","16:9","横屏讲解","按正文嵌入或发布端预览选择，不是强制比例","https://www.zhihu.com/creator"],
 ["Instagram Reels / TikTok","9:16","全屏竖版","信息流可另选 4:5 或 1:1（具体入口不同）","https://www.tiktok.com/creator-center"]
];
function dimensions(ratio,short){
 let [a,b]=ratio.split(":").map(Number);
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<1||a>100||b>100||a/b<.25||a/b>4)throw Error("请输入 1:4 到 4:1 范围内的有效整数比例");
 const gcd=(x,y)=>y?gcd(y,x%y):x;const g=gcd(a,b);a=a/g*2;b=b/g*2;
 const k=Math.max(1,Math.min(Math.round(short/Math.min(a,b)),Math.floor(2160/Math.max(a,b))));
 return [a*k,b*k];
}
function rect(sw,sh,dw,dh,cover,x=.5,y=.5,margins=[0,0,0,0]){
 const [l,t,r,b]=margins; const W=dw*(1-l-r),H=dh*(1-t-b);
 const f=(cover?Math.max:Math.min)(W/sw,H/sh);
 const w=sw*f,h=sh*f;
 return {x:dw*l+(W-w)*x,y:dh*t+(H-h)*y,w,h};
}
// Pinned, self-hosted MPL-2.0 media engine; see vendor license and source link.
let engine;
function loadEngine(){
 // The site allows only same-origin worker scripts. Keep the companion version
 // pinned to the bundled engine, including for WebM recordings with alpha data.
 window[Symbol.for("mediabunny:workerUrl")]="/vendor/mediabunny-worker-1.66.8.js";
 return engine||(engine=import("/vendor/mediabunny-1.66.8.js").catch(e=>{engine=null;throw e;}));}
let smartLoader=null;
function loadSmart(){
 if(window.VideoSmart)return Promise.resolve(window.VideoSmart);
 if(!smartLoader)smartLoader=new Promise((ok,no)=>{const script=document.createElement("script");script.src=window.itiAsset?window.itiAsset("/js/video-smart.js"):"/js/video-smart.js?v="+encodeURIComponent(window.PAGE_VER||"1");const timer=setTimeout(()=>{script.remove();smartLoader=null;no(Error("AI辅助代码下载超时，请重试"));},120000);script.onload=()=>{clearTimeout(timer);window.VideoSmart?ok(window.VideoSmart):(smartLoader=null,no(Error("AI模块未加载")));};script.onerror=()=>{clearTimeout(timer);script.remove();smartLoader=null;no(Error("AI模块加载失败，请检查网络后重试"));};document.head.append(script);});
 return smartLoader;
}
const codecs=()=>window.VideoEncoder&&window.VideoDecoder?[
 {ext:"mp4",label:"MP4 · H.264 + AAC（推荐）",type:"video/mp4",codec:"avc",audio:"aac"},
 {ext:"webm",label:"WebM · VP8 + Opus（备用）",type:"video/webm",codec:"vp8",audio:"opus"}
]:[];
function mount(root){
 const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
 let mediaDuration=0,file=null,srcUrl=null,resultUrl=null,ratio="9:16",active=null,disposed=false,raf=0,loadId=0,analysis=null,scanResult=null,smartPlan=null,smartMessage="选好视频后，点击分析。";
 const formats=codecs();
 const favoriteKey="iti_video_default_ratio_v1";
 let pinned="";
 try{const id=localStorage.getItem(favoriteKey);if(PRESETS.some(p=>p[0]===id))pinned=ratio=id;}catch{}
 root.innerHTML='<div class="vr-intro"><div><span class="vr-eyebrow">创作者工具 · 本地处理</span><h2>一条视频，适配不同平台</h2><p>选平台、看构图、再导出。补边保留完整画面，裁切可能截掉字幕。导出会重新编码，建议保留原片。</p></div><span class="vr-privacy">🔒 不上传 · 无水印</span></div>'
 +'<div class="vr-workspace"><section class="vr-card vr-config"><h3>① 选择视频</h3><label class="vr-drop" id="vr-drop" tabindex="0"><input id="vr-file" type="file" accept="video/*,.mp4,.mov,.webm,.m4v" hidden><strong>＋ 点击或拖入视频文件</strong><small>MP4 / WebM / MOV（取决于浏览器解码能力）</small></label><p class="vr-fileinfo" id="vr-fileinfo">还没有选择视频</p><h3>② 选择平台 / 比例</h3><label class="vr-field">快速选择发布平台<select id="vr-platform"><option value="">按比例自选</option>'+platforms.map((p,i)=>'<option value="'+i+'">'+p[0]+' · '+p[1]+'（'+p[2]+'）</option>').join("")+'</select></label><p id="vr-platform-note" class="vr-note">点击下方比例，或选择具体发布场景。</p><div class="vr-presets" role="group" aria-label="输出比例">'+PRESETS.map(p=>'<button class="vr-preset" type="button" data-ratio="'+p[0]+'" aria-pressed="'+(p[0]===ratio)+'"><span class="vr-shape" style="aspect-ratio:'+p[0].replace(":","/")+'"></span><b>'+p[0]+'</b><small>'+p[1]+'</small></button>').join("")+'<button type="button" class="vr-preset" data-ratio="custom" aria-pressed="false"><b>自定义</b><small>宽 : 高</small></button></div><div id="vr-custom" class="vr-custom" hidden><label>宽 <input id="vr-rw" type="number" min="1" max="100" value="6"></label><label>高 <input id="vr-rh" type="number" min="1" max="100" value="7"></label></div><p id="vr-ratio-note" class="vr-note"></p><button id="vr-pin" type="button" class="btn btn-sm" aria-pressed="false">设为常用比例</button><small class="vr-note" id="vr-pin-note" role="status"></small>'
 +'<h3>③ 画面如何适配</h3><div class="vr-modes" role="group" aria-label="画面适配方式"><label><input name="vr-mode" type="radio" value="blur" checked><span><b>模糊背景补齐</b><small>推荐 · 不裁掉原画面</small></span></label><label><input name="vr-mode" type="radio" value="solid"><span><b>纯色补边</b><small>适合字幕及课件</small></span></label><label><input name="vr-mode" type="radio" value="crop"><span><b>铺满裁切</b><small>可调整取景，会裁掉边缘</small></span></label><label class="vr-ai-choice"><input name="vr-mode" type="radio" value="smart"><span><b>AI 智能适配 <em>测试</em></b><small>本地识别人物、主体、文字 · 安全回退</small></span></label></div><div id="vr-ai-panel" class="vr-ai-panel" hidden><div class="vr-ai-top"><b>AI构图助手</b><span>本地免费</span></div><p class="vr-note">同一比例不下载模型。快速判断先查人物和主体（约6.2 MiB）；若已确定应保留全画面，就不下载文字模型。需要裁切时才检查字幕。也可直接完整识别（约14 MiB）。所有分析仅在本机进行。AI是关键帧抽样，不保证每帧准确；不能重排已合成字幕。</p><button type="button" class="btn btn-primary" id="vr-ai-analyze" disabled>快速判断能否裁切</button><button type="button" class="btn" id="vr-ai-full" disabled>完整识别（含字幕）</button><button type="button" class="btn" id="vr-ai-stop" hidden>取消分析</button><button type="button" class="btn" id="vr-ai-safe" disabled>立即安全补边（无需AI）</button><progress id="vr-ai-progress" max="100" value="0" hidden></progress><p id="vr-ai-status" class="vr-note" role="status" aria-live="polite">选好视频后，点击分析。</p><div id="vr-ai-info" hidden><div class="vr-ai-stats"><span id="vr-ai-face"></span><span id="vr-ai-object"></span><span id="vr-ai-text"></span></div><p id="vr-ai-recommend" class="vr-ai-recommend"></p><label class="vr-check"><input type="checkbox" id="vr-ai-allow">允许AI跟随裁切（仍可能遗漏未检测内容）</label><label class="vr-check"><input type="checkbox" id="vr-ai-boxes" checked>显示最近抽样识别框（不写入成片）</label></div></div><label id="vr-bg-field" class="vr-inline" hidden>补边颜色 <input type="color" id="vr-bg" value="#101827"></label><div id="vr-position" hidden><label class="vr-field">水平取景位置 <input type="range" id="vr-x" min="0" max="100" value="50"></label><label class="vr-field">垂直取景位置 <input type="range" id="vr-y" min="0" max="100" value="50"></label><button class="btn btn-sm" id="vr-center" type="button">恢复居中</button></div><label class="vr-check"><input type="checkbox" id="vr-safe" checked>显示安全区域参考线（不写入成片）</label><label class="vr-check"><input type="checkbox" id="vr-protect" checked>将完整画面缩进安全区域（可避免边缘字幕受遮挡）</label><p class="vr-note">安全区域是保守参考，不是各平台精确 UI。实际遮挡随设备、评论、标题长度及版本而变化。</p></section>'
 +'<section class="vr-card vr-preview"><div class="vr-preview-head"><h3>实时预览</h3><span id="vr-size">1080 × 1920</span></div><div class="vr-stage"><div id="vr-frame" class="vr-frame"><canvas id="vr-canvas" width="1080" height="1920" aria-label="输出画面预览"></canvas><canvas id="vr-ai-overlay" aria-hidden="true" hidden></canvas><div id="vr-guide" class="vr-guide"><span>建议内容安全区</span></div><div id="vr-placeholder" class="vr-placeholder"><b>选择视频后预览</b><small>预览比例与导出一致</small></div></div></div><video id="vr-source" preload="auto" playsinline aria-hidden="true" tabindex="-1"></video><div class="vr-playbar"><button class="btn" id="vr-play" type="button" disabled>▶ 播放</button><input id="vr-seek" type="range" min="0" max="1" step=".01" value="0" aria-label="视频进度" disabled><span id="vr-time">00:00 / 00:00</span></div><div id="vr-impact" class="vr-impact">原视频信息将显示在这里。</div><div class="vr-export"><h3>④ 导出视频</h3><div class="vr-options"><label class="vr-field">清晰度<select id="vr-quality"><option value="1080">高清 1080 档（推荐）</option><option value="720">标准 720 档</option><option value="480">轻量 480 档</option></select></label><label class="vr-field">帧率<select id="vr-fps"><option value="30">30 帧/秒</option><option value="24">24 帧/秒</option><option value="25">25 帧/秒</option></select></label><label class="vr-field">格式<select id="vr-format">'+formats.map(f=>'<option value="'+f.ext+'">'+f.label+'</option>').join("")+'</select></label></div><p class="vr-note" id="vr-format-note"></p><button id="vr-short" type="button" class="btn" disabled>试转前 5 秒</button> <button id="vr-export" class="btn btn-primary" type="button" disabled>开始转换</button><button id="vr-cancel" class="btn" type="button" hidden>取消转换</button><progress id="vr-progress" max="100" value="0" hidden></progress><p id="vr-status" role="status" aria-live="polite">等待选择视频。</p><details class="vr-multi"><summary>多比例导出 · 同时预览构图</summary><p class="vr-note">勾选 2 至 3 种比例后依次转换。批量使用安全区补边，保留原画面，单个结果可单独下载。请给设备预留内存。</p><div class="vr-targets"></div><button type="button" id="vr-many" class="btn" disabled>开始批量转换</button><div id="vr-saves"></div></details><div id="vr-result" hidden><video id="vr-output" controls playsinline preload="metadata"></video><a id="vr-download" class="btn btn-primary" download>下载成片</a><p id="vr-result-info"></p></div><p class="vr-note">转换采用浏览器本地逐帧编码，耗时取决于视频时长、尺寸和设备性能，无需播放录屏。输出会重新编码，画质、帧率与原片可能不同。建议电脑端新版 Chrome / Edge；若 MP4 编码不受支持，可尝试 WebM，但需核对平台格式要求。</p></div></section></div>'
 +'<section class="vr-card vr-platforms"><h3>各平台比例参考 · 2026-12-24</h3><p class="vr-note">以下是视频画面比例与发布场景建议，并非封面尺寸。仅 YouTube 和西瓜横屏注明已核实的官方场景；其余为构图建议，非强制上传标准。实际规格以投稿端提示为准。</p><div class="vr-table-wrap"><table><thead><tr><th>平台</th><th>推荐比例</th><th>适合场景与注意事项</th><th>选择</th></tr></thead><tbody>'+platforms.map((p,i)=>'<tr><td><a href="'+p[4]+'" target="_blank" rel="noopener noreferrer">'+p[0]+'</a></td><td><b>'+p[1]+'</b><small>'+dimensions(p[1],1080).join(" × ")+'</small></td><td><b>'+p[2]+'</b><small>'+p[3]+'</small></td><td><button class="btn btn-sm" data-platform="'+i+'" type="button">使用</button></td></tr>').join("")+'</tbody></table></div><p class="vr-note">视频号 6:7 等可能是封面或特定展示裁切，不将其误写成视频强制规格。需要任意比例时可自定义；AI测试模式可以检测人脸、常见主体和文字位置，但不会自动重排原视频中的文字。</p><p class="vr-note">媒体引擎：<a href="https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz" target="_blank" rel="noopener noreferrer">Mediabunny 1.66.8（对应源代码）</a> · <a href="/vendor/mediabunny-LICENSE.txt" target="_blank" rel="noopener">MPL-2.0 许可</a>。本地AI模型及许可：<a href="/vendor/video-ai/licenses/NOTICE.txt" target="_blank" rel="noopener">开源组件与模型说明</a>。</p></section>';
 const video=$("#vr-source");video.style.cssText="position:absolute;width:1px;height:1px;clip-path:inset(100%);pointer-events:none;opacity:0";const canvas=$("#vr-canvas"),ctx=canvas.getContext("2d",{alpha:false});
 const status=$("#vr-status"), fileInput=$("#vr-file"), seek=$("#vr-seek"), result=$("#vr-result"), guide=$("#vr-guide");
 const time=v=>Math.floor(v/60).toString().padStart(2,"0")+":"+Math.floor(v%60).toString().padStart(2,"0");
 const mode=()=>root.querySelector('[name=vr-mode]:checked').value;
 const short=()=>Number($("#vr-quality").value);
 const safeMargins=()=>canvas.height>canvas.width?[.08,.12,.18,.22]:[.06,.10,.10,.15];
 const message=(m,bad=false)=>{status.textContent=m;status.classList.toggle("vr-error",bad);};
 function getRatio(){return ratio==="custom"?$("#vr-rw").value+":"+$("#vr-rh").value:ratio;}
 const batchUrls=[],multi=$(".vr-multi"),targets=$(".vr-targets"),links=$("#vr-saves");
 for(const r of ["9:16","16:9","16:10","1:1","3:4"]){
  const label=document.createElement("label");
  label.innerHTML='<canvas width="144" height="90"></canvas><span><input type="checkbox" value="'+r+'"> '+r+'</span>';
  targets.append(label);
 }
 function resetBatch(){while(batchUrls.length)URL.revokeObjectURL(batchUrls.pop());links.replaceChildren()}
 function thumbs(){
   if(!multi.open||!file||video.readyState<2)return;
   for(const c of $$("label canvas").filter(c=>targets.contains(c))){
     const [w,h]=dimensions(c.parentNode.querySelector("input").value,96);
     c.width=w;c.height=h;
     paint(c.getContext("2d"),video.videoWidth,video.videoHeight,{...options(w,h),m:"blur",protect:true},r=>c.getContext("2d").drawImage(video,r.x,r.y,r.w,r.h));
   }
 }
 multi.ontoggle=thumbs;video.addEventListener("seeked",thumbs);
 function clearResult(){result.hidden=true;$("#vr-output").pause();$("#vr-output").removeAttribute("src");$("#vr-output").load();if(resultUrl)URL.revokeObjectURL(resultUrl);resultUrl=null;$("#vr-download").removeAttribute("href");}
 function sameAspect(){return !!(file&&video.videoWidth&&video.videoHeight&&video.videoWidth*canvas.height===video.videoHeight*canvas.width);}
 function options(w,h){return {m:mode(),bg:$("#vr-bg").value,protect:$("#vr-protect").checked&&mode()!=="crop",x:Number($("#vr-x").value)/100,y:Number($("#vr-y").value)/100,margins:safeMargins(),w,h,smartPlan,allowSmart:$("#vr-ai-allow").checked};}
 function paint(context,sw,sh,o,blit,t=0){
  const {w,h,bg,margins}=o;let {m,protect,x,y}=o;
  if(m==="smart"){
   if(o.allowSmart&&o.smartPlan?.kind==="crop"){m="crop";protect=false;const p=VideoSmart.position(o.smartPlan,t);x=p.x;y=p.y;}
   else {m="blur";protect=true;x=y=.5;}
  }
  context.fillStyle=bg;context.fillRect(0,0,w,h);
  if(m==="blur"){
   const r=rect(sw,sh,w,h,true);
   context.save();context.filter="blur("+Math.max(12,Math.round(Math.min(w,h)*.025))+"px)";blit(r);context.restore();
   context.fillStyle="rgba(8,15,28,.24)";context.fillRect(0,0,w,h);
  }
  const r=rect(sw,sh,w,h,m==="crop",x,y,protect?margins:[0,0,0,0]);blit(r);return r;
 }
 function draw(){
  const o=options(canvas.width,canvas.height);
  ctx.fillStyle=o.bg;ctx.fillRect(0,0,o.w,o.h);
  if(!file||video.readyState<2||!video.videoWidth){$("#vr-ai-overlay").hidden=true;return;}
  const r=paint(ctx,video.videoWidth,video.videoHeight,o,r=>ctx.drawImage(video,r.x,r.y,r.w,r.h),video.currentTime);
  const overlay=$("#vr-ai-overlay"),frame=scanResult&&window.VideoSmart?VideoSmart.nearest(scanResult,video.currentTime):null;
  overlay.hidden=!(mode()==="smart"&&$("#vr-ai-boxes").checked&&frame&&(!scanResult.shortCircuit||Math.abs(frame.t-video.currentTime)<.24));
  if(!overlay.hidden){if(overlay.width!==canvas.width||overlay.height!==canvas.height){overlay.width=canvas.width;overlay.height=canvas.height;}
   const oc=overlay.getContext("2d");oc.clearRect(0,0,overlay.width,overlay.height);oc.lineWidth=Math.max(2,Math.min(o.w,o.h)/240);
   for(const b of frame.boxes){oc.strokeStyle=b.kind==="text"?"#ffd36b":b.kind==="face"?"#75eabf":"#50bfff";oc.strokeRect(r.x+b.x*r.w,r.y+b.y*r.h,(b.r-b.x)*r.w,(b.b-b.y)*r.h);}
  }
 }
 function updateTime(){seek.value=video.currentTime||0;$("#vr-time").textContent=time(video.currentTime||0)+" / "+time(Number.isFinite(mediaDuration)?mediaDuration:0);}
 function tick(){if(disposed)return;draw();updateTime();if(!video.paused&&!video.ended)raf=requestAnimationFrame(tick);}
 function refresh(){
  let valid=true;try{let [w,h]=dimensions(getRatio(),short());canvas.width=w;canvas.height=h;$("#vr-frame").style.aspectRatio=w+"/"+h;$("#vr-frame").style.setProperty("--vr-aspect",w/h);$("#vr-size").textContent=w+" × "+h+" px";}catch(e){valid=false;$("#vr-size").textContent="无效比例";message(e.message,true);}
  const pin=$("#vr-pin");
  pin.hidden=ratio==="custom";
  pin.setAttribute("aria-pressed",String(pinned===ratio));
  pin.textContent=ratio===pinned?"取消常用比例 "+ratio:"将 "+ratio+" 设为常用比例";
  $("#vr-pin-note").textContent=pinned?" 下次在本机默认使用 "+pinned:"";
  const p=PRESETS.find(p=>p[0]===ratio);$("#vr-ratio-note").textContent=p?p[2]+"。"+p[3]:"自定义视频画面比例；请核对发布平台要求。";
  const m=mode();$("#vr-bg-field").hidden=m!=="solid";$("#vr-position").hidden=m!=="crop";$("#vr-protect").disabled=!!active||m==="crop"||m==="smart";
  guide.hidden=!$("#vr-safe").checked;
  $("#vr-ai-panel").hidden=m!=="smart";
  $("#vr-ai-analyze").disabled=!file||!!analysis||!!active||!formats.length;$("#vr-ai-safe").disabled=!file||!!active||!formats.length;$("#vr-ai-full").disabled=$("#vr-ai-analyze").disabled;
  $("#vr-ai-stop").hidden=!analysis;$("#vr-ai-progress").hidden=!analysis;
  fileInput.disabled=!!analysis||!!active;
  $("#vr-ai-status").textContent=!analysis&&!scanResult&&sameAspect()?"原视频与目标比例一致，不需要裁切；不用下载模型，可直接开始转换。":smartMessage;
  $("#vr-ai-info").hidden=!scanResult;
  smartPlan=scanResult&&file&&valid?VideoSmart.plan(scanResult,video.videoWidth,video.videoHeight,canvas.width,canvas.height,safeMargins()):null;
  if(scanResult){
   $("#vr-ai-face").textContent="人脸框 "+scanResult.counts.face;
   $("#vr-ai-object").textContent="主体框 "+scanResult.counts.object;
   $("#vr-ai-text").textContent=scanResult.shortCircuit?"文字：未检查":"文字框 "+scanResult.counts.text;
   $("#vr-ai-recommend").textContent=smartPlan?.reason||"调整比例后查看建议";
   $("#vr-ai-recommend").classList.toggle("safe",smartPlan?.kind==="crop");
  }
  $("#vr-ai-allow").disabled=!!active||!!analysis||smartPlan?.kind!=="crop";
  if(smartPlan?.kind!=="crop")$("#vr-ai-allow").checked=false;
  $("#vr-ai-boxes").disabled=!!active;
  const [l,t,r,b]=safeMargins();Object.assign(guide.style,{left:l*100+"%",top:t*100+"%",right:r*100+"%",bottom:b*100+"%"});
  if(file&&video.videoWidth&&valid){
   const a=video.videoWidth/video.videoHeight, d=canvas.width/canvas.height, keep=Math.min(a/d,d/a);
   $("#vr-impact").textContent=m==="crop"?(keep<.999?"⚠ 裁切将舍弃约 "+Math.round((1-keep)*100)+"% 原始画面面积，请检查人物与字幕。":"原始与目标比例一致，无需裁切。"):"✓ 完整保留原始画面"+($("#vr-protect").checked?"，缩进建议安全区。":"，空白区域使用背景填充。");
   if(m==="smart"){
    $("#vr-impact").textContent=smartPlan?.kind==="crop"&&$("#vr-ai-allow").checked?"⚠ AI关键帧跟随裁切已启用；检查全片，未识别内容仍可能裁掉。":smartPlan?"✓ AI智能适配：完整画面 + 安全区补边":sameAspect()?"✓ 比例一致，无需AI裁切，可直接转换。":"AI模式待分析，先预览完整画面。";
   }
   $("#vr-impact").classList.toggle("warning",(m==="crop"&&keep<.999)||(m==="smart"&&!!$("#vr-ai-allow").checked));
  }
  $("#vr-export").disabled=!valid||!file||video.readyState<2||!!active||!!analysis||!formats.length||(m==="smart"&&!scanResult&&!sameAspect());
  $("#vr-short").disabled=$("#vr-export").disabled;
  $("#vr-many").disabled=!file||video.readyState<2||!!active||!!analysis||!formats.length;
  thumbs();
  const f=formats.find(x=>x.ext===$("#vr-format").value);
  $("#vr-format-note").textContent=f?(f.ext==="mp4"?"MP4（H.264/AAC），常见平台兼容性更好；实际编码能力由设备决定。":"当前选择 WebM；部分国内平台可能不支持，请先确认。"):"当前浏览器不支持本工具需要的编码格式。请使用新版 Chrome 或 Edge。";
  draw();
 }
 function chooseRatio(r){ratio=r;$$(".vr-preset").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ratio===r)));$("#vr-custom").hidden=r!=="custom";refresh();}
 function selectPlatform(i){if(active)return;$("#vr-platform").value=String(i);if(i===""){ $("#vr-platform-note").textContent="点击下方比例，或选择具体发布场景。";return;}const p=platforms[Number(i)];if(!p)return;chooseRatio(p[1]);$("#vr-platform-note").textContent=p[0]+" · "+p[2]+"。"+p[3];}
 async function setFile(f){
  if(active||analysis||!f)return;
  if(!/\.(mp4|mov|m4v|webm|mkv)$/i.test(f.name)){message("请选择 MP4、MOV、M4V、WebM 或 MKV 视频文件。",true);return;}
  const header=new Uint8Array(await f.slice(0,16).arrayBuffer());const mp4=String.fromCharCode(...header.slice(4,8));if(!["ftyp","moov","mdat","wide","free"].includes(mp4)&&!(header[0]===0x1a&&header[1]===0x45&&header[2]===0xdf&&header[3]===0xa3)){message("文件不是支持的视频容器。",true);return;}
  if(active||analysis||disposed)return;
  if(f.size>500*1024*1024){message("请选小于 500 MB 的视频，避免浏览器内存不足。",true);return;}
  resetBatch();scanResult=null;smartPlan=null;smartMessage="选好视频后，点击分析。";$("#vr-ai-allow").checked=false;clearResult();video.pause();cancelAnimationFrame(raf);file=null;mediaDuration=0;video.removeAttribute("src");video.load();if(srcUrl)URL.revokeObjectURL(srcUrl);srcUrl=URL.createObjectURL(f);const id=++loadId;
  $("#vr-fileinfo").textContent=f.name+" · "+(f.size/1048576).toFixed(1)+" MB · 读取中";$("#vr-placeholder").hidden=false;$("#vr-play").disabled=seek.disabled=true;refresh();message("读取本地视频中…");
  video.src=srcUrl;video.load();
  try{await new Promise((ok,no)=>{if(video.readyState>=2){ok();return;}const timer=setTimeout(()=>done(Error("读取超时")),15000);function done(e){clearTimeout(timer);video.removeEventListener("loadeddata",loaded);video.removeEventListener("error",failed);e?no(e):ok();}const loaded=()=>done(),failed=()=>done(Error("浏览器无法解码该视频"));video.addEventListener("loadeddata",loaded);video.addEventListener("error",failed);});
   if(id!==loadId||disposed)return;
   // MediaRecorder WebM may omit the duration header. Use the existing local demuxer
   // only for those files. Keep the 10-minute limit and the final duration check.
   let seconds=video.duration;
   if(!(Number.isFinite(seconds)&&seconds>0)&&video.videoWidth){
    message("正在从本地录制数据读取时长…");
    const M=await loadEngine();if(id!==loadId||disposed)return;
    const probe=new M.Input({source:new M.BlobSource(f),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
    try{seconds=await probe.computeDuration();}finally{probe.dispose();}
    if(id!==loadId||disposed)return;
   }
   if(!Number.isFinite(seconds)||seconds<=0||!video.videoWidth)throw Error("无法读取视频时长或尺寸");
   mediaDuration=seconds;
   if(mediaDuration>600)throw Error("此网页版本支持 10 分钟以内视频");
   file=f;$("#vr-placeholder").hidden=true;$("#vr-fileinfo").textContent=f.name+" · "+video.videoWidth+" × "+video.videoHeight+" · "+time(mediaDuration)+" · "+(f.size/1048576).toFixed(1)+" MB";seek.max=mediaDuration;seek.disabled=$("#vr-play").disabled=false;updateTime();message("视频已就绪，选择比例并预览。");refresh();
  }catch(e){if(id!==loadId||disposed)return;file=null;$("#vr-fileinfo").textContent=f.name+" · 无法读取";message(e.message+"。建议使用 MP4（H.264/AAC）。",true);refresh();}
 }
 async function preview(){if(!file||active||analysis)return;try{if(!video.paused){video.pause();return;}if(video.ended)video.currentTime=0;await video.play();}catch(e){message("无法播放："+e.message,true);}}
 function cancelAnalysis(reason="AI分析已取消，普通转换不受影响。"){
  const j=analysis;if(!j)return;analysis=null;j.cancelled=true;j.cancel?.();smartMessage=reason;
  if(!disposed)refresh();
 }
 async function beginAnalysis(full=false){
  if(!file||active||analysis)return;
  if(!full&&sameAspect()){scanResult=null;smartPlan=null;$("#vr-ai-allow").checked=false;refresh();return;}
  const composition=full?null:{sw:video.videoWidth,sh:video.videoHeight,w:canvas.width,h:canvas.height,margins:safeMargins().slice()};
  const j={cancelled:false};analysis=j;clearResult();scanResult=null;smartPlan=null;$("#vr-ai-allow").checked=false;video.pause();
  smartMessage="加载本地解码组件和AI代码…";$("#vr-ai-progress").removeAttribute("value");refresh();
  try{
   const [M,Smart]=await Promise.all([loadEngine(),loadSmart()]);if(analysis!==j)return;
   const scan=await Smart.scan(file,M,{duration:mediaDuration,job:j,composition,progress:p=>{
    if(analysis!==j)return;smartMessage=p.text;$("#vr-ai-status").textContent=smartMessage;
    if(p.total)$("#vr-ai-progress").value=Math.round(p.done/p.total*100);else $("#vr-ai-progress").removeAttribute("value");
   }});
   if(analysis!==j)return;scanResult=scan;smartMessage=scan.shortCircuit?("快速判断完成：已检查 "+scan.frames.length+" 处关键帧，无需等待文字模型。可直接完整补边转换，或选“完整识别”查看文字框。"):"完成：抽样 "+scan.frames.length+" 帧（"+scan.decoded+" 帧解码成功）。识别框是抽样参考，不是逐帧准确结果。"+(scan.errors.length?" 部分模型未成功初始化，已自动保守回退。可重试AI分析。":"");
  }catch(e){if(analysis===j){smartMessage="AI分析未完成："+e.message+"。请切换普通补边，或重新尝试。";}}
  finally{if(analysis===j){analysis=null;refresh();}}
 }
 function lock(on){
  $$("input,select,.vr-preset,[data-platform],#vr-pin,#vr-center,#vr-play").forEach(e=>e.disabled=on||(!file&&(e===seek||e.id==="vr-play")));
  $("#vr-short").disabled=on;$("#vr-many").disabled=on;$("#vr-ai-analyze").disabled=on;$("#vr-ai-full").disabled=on;$("#vr-export").disabled=on;$("#vr-cancel").hidden=!on;$("#vr-progress").hidden=!on;$("#vr-drop").classList.toggle("disabled",on);
  if(!on)refresh();
 }
 function stop(reason){
  const job=active;if(!job)return;
  active=null;job.cancelled=true;if(job.conversion)job.conversion.cancel().catch(()=>{});
  if(job.input)job.input.dispose();
  if(!disposed){lock(false);message(reason||"已取消，未生成文件。",false);}
 }
 async function start(trial=false,batch=""){
  if(active||analysis||!file||(!batch&&mode()==="smart"&&!scanResult&&!sameAspect()))return;
  const f=formats.find(x=>x.ext===$("#vr-format").value);if(!f)return;
  clearResult();video.pause();
  const [w,h]=batch?dimensions(batch,short()):[canvas.width,canvas.height];
  const job={f,w,h,cancelled:false};
  const length=trial?Math.min(5,mediaDuration):mediaDuration,began=performance.now();
  const opt=options(job.w,job.h),fps=Number($("#vr-fps").value);active=job;lock(true);$("#vr-progress").value=0;message("加载本地编码引擎…");
  if(batch){opt.m="blur";opt.protect=true}
  try{
   const M=await loadEngine();if(active!==job)return;
   const input=job.input=new M.Input({source:new M.BlobSource(file),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
   const sourceVideo=await input.getVideoTracks(),sourceAudio=await input.getAudioTracks();
   if(active!==job)return;
   if(sourceVideo.length!==1)throw Error("暂不支持多个视频轨的文件，请先导出为单视频轨");
   const out=new M.Output({format:f.ext==="mp4"?new M.Mp4OutputFormat({fastStart:"in-memory"}):new M.WebMOutputFormat(),target:new M.BufferTarget()});
   const frameCanvas=document.createElement("canvas");frameCanvas.width=job.w;frameCanvas.height=job.h;const frameCtx=frameCanvas.getContext("2d",{alpha:false});
   message("分析原视频和音轨…");
   const conversion=job.conversion=await M.Conversion.init({input,output:out,...(trial&&mediaDuration>5?{trim:{start:0,end:5}}:{}),
    video:{codec:f.codec,forceTranscode:true,frameRate:fps,quality:short()===1080?M.QUALITY_HIGH:M.QUALITY_MEDIUM,
     processedWidth:job.w,processedHeight:job.h,
     process:sample=>{paint(frameCtx,sample.displayWidth,sample.displayHeight,opt,r=>sample.draw(frameCtx,r.x,r.y,r.w,r.h),sample.timestamp);return frameCanvas;}},
    audio:{codec:f.audio},showWarnings:false});
   if(active!==job){await conversion.cancel().catch(()=>{});return;}
   if(!conversion.isValid||conversion.discardedTracks.some(x=>sourceVideo.includes(x.track)||sourceAudio.includes(x.track)))throw Error("当前浏览器无法对视频或原音轨进行完整编码；请尝试其他格式或新版 Chrome / Edge");
   conversion.onProgress=(p,t)=>{if(active!==job)return;const pct=Math.max(0,Math.min(99,Math.floor(100*p)));$("#vr-progress").value=pct;const eta=(performance.now()-began)/1000*(1-p)/p;message((batch?batch+" · ":"")+"转换中 "+pct+"%"+(p>.05&&p<1?" · 约剩 "+Math.ceil(eta)+" 秒":""));};
   await conversion.execute();if(active!==job)return;
   const buffer=out.target.buffer;if(!buffer||buffer.byteLength<1000)throw Error("编码结果为空");
   const blob=new Blob([buffer],{type:f.type});
   // Check the actual container, dimensions, duration and audio track before showing the download.
   const check=new M.Input({source:new M.BlobSource(blob),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
   try{
    const [v,a,d]=await Promise.all([check.getPrimaryVideoTrack(),check.getAudioTracks(),check.computeDuration()]);
    if(!v||await v.getDisplayWidth()!==job.w||await v.getDisplayHeight()!==job.h)throw Error("输出视频尺寸不正确");
    if(a.length!==sourceAudio.length)throw Error("输出音轨数与原视频不一致");
    if(!Number.isFinite(d)||Math.abs(d-length)>Math.max(.4,length*.015))throw Error("输出时长与原视频不匹配");
   }finally{check.dispose();}
   if(active!==job)return;
   if(batch){
     const a=document.createElement("a");a.href=URL.createObjectURL(blob);batchUrls.push(a.href);
     a.download=file.name.replace(/\.[^.]+$/,"")+"_"+w+"x"+h+"."+f.ext;
     a.textContent="下载 "+batch+" · "+w+" × "+h+" · "+(blob.size/1048576).toFixed(1)+" MiB";
     links.append(a);message("已完成 "+batch+"，请下载检查。");return true;
   }
   clearResult();resultUrl=URL.createObjectURL(blob);const player=$("#vr-output");player.src=resultUrl;const save=$("#vr-download");save.href=resultUrl;save.download=file.name.replace(/\.[^.]+$/,"")+(trial?"_preview_":"_")+job.w+"x"+job.h+"."+f.ext;result.hidden=false;
   $("#vr-result-info").textContent=job.w+" × "+job.h+" · "+f.ext.toUpperCase()+" · "+(blob.size/1048576).toFixed(2)+" MB · "+(sourceAudio.length?"原音轨已保留（"+sourceAudio.length+" 条）":"原片无音轨");
   message(trial?"试转完成，请回放核对声音、构图和字幕。":"转换完成！已校验实际尺寸、时长及音轨。请试听和检查人物字幕，再下载。");
   player.onerror=()=>{clearResult();message("输出无法播放，请换用其他编码格式或降低清晰度。",true);};
  }catch(e){if(active===job)message("转换失败："+e.message,true);}
  finally{if(job.input)job.input.dispose();if(active===job){active=null;lock(false);$("#vr-progress").value=100;}}
 }
 $("#vr-pin").onclick=()=>{
  if(!PRESETS.some(p=>p[0]===ratio))return;
  try{
   if(pinned===ratio){localStorage.setItem(favoriteKey,"");pinned="";}
   else{localStorage.setItem(favoriteKey,ratio);pinned=ratio;}
   window.Account?.learningChanged();refresh();
  }catch{$("#vr-pin-note").textContent="本机未允许保存偏好。";}
 };
 $("#vr-platform").onchange=e=>selectPlatform(e.target.value);$$("[data-platform]").forEach(b=>b.onclick=()=>{selectPlatform(b.dataset.platform);root.querySelector(".vr-workspace").scrollIntoView({behavior:"smooth",block:"start"});});
 $$(".vr-preset").forEach(b=>b.onclick=()=>{selectPlatform("");chooseRatio(b.dataset.ratio);});
 ["vr-rw","vr-rh","vr-quality","vr-format","vr-safe","vr-protect","vr-bg","vr-x","vr-y","vr-ai-allow","vr-ai-boxes"].forEach(id=>$("#"+id).oninput=refresh);
 $$("[name=vr-mode]").forEach(b=>b.onchange=()=>{if(analysis&&mode()!=="smart")cancelAnalysis("已停止AI下载/分析，普通转换可继续。");else refresh();});
 $("#vr-center").onclick=()=>{$("#vr-x").value=$("#vr-y").value=50;refresh();};
 fileInput.onchange=()=>{setFile(fileInput.files[0]);fileInput.value="";};
 const drop=$("#vr-drop");drop.onkeydown=e=>{if(!active&&(e.key==="Enter"||e.key===" ")){e.preventDefault();fileInput.click();}};
 drop.ondragover=e=>{e.preventDefault();if(!active)drop.classList.add("drag");};drop.ondragleave=()=>drop.classList.remove("drag");drop.ondrop=e=>{e.preventDefault();drop.classList.remove("drag");setFile(e.dataTransfer.files[0]);};
 $("#vr-play").onclick=preview;seek.oninput=()=>{if(file&&!active)video.currentTime=Number(seek.value);};video.onseeked=()=>{draw();updateTime();if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(()=>{if(!disposed&&!active)draw();});};
 video.onplay=()=>{$("#vr-play").textContent="Ⅱ 暂停";cancelAnimationFrame(raf);tick();};
 video.onpause=()=>{$("#vr-play").textContent="▶ 播放";cancelAnimationFrame(raf);if(!video.ended)draw();};
 video.onended=()=>{draw();updateTime();};
 
 $("#vr-export").onclick=()=>start();
 $("#vr-short").onclick=()=>start(true);
 $("#vr-many").onclick=async()=>{
   const rs=$$(".vr-targets input:checked").map(e=>e.value);
   if(rs.length<2||rs.length>3){message("请选择 2 或 3 种比例。",true);return}
   if(batchUrls.length&&!confirm("重新批量转换将清除上一次的下载链接，继续吗？"))return;
   resetBatch();
   for(const r of rs)if(disposed||!await start(false,r))return;
   message("批量转换完成，尺寸、时长与音轨已核对。请分别下载。");
 };
 $("#vr-cancel").onclick=()=>stop("已取消，未生成文件。");$("#vr-ai-analyze").onclick=()=>beginAnalysis(false);$("#vr-ai-full").onclick=()=>beginAnalysis(true);$("#vr-ai-stop").onclick=()=>cancelAnalysis();$("#vr-ai-safe").onclick=()=>{if(active||!file)return;$('[name=vr-mode][value=solid]').checked=true;$("#vr-protect").checked=true;if(analysis)cancelAnalysis("已停止AI下载/分析，完整画面可直接转换。");else refresh();message("已选择安全补边，保留完整人物、字幕和原音轨；可开始转换。 ");};
 
 const beforeUnload=e=>{if(active||analysis){e.preventDefault();e.returnValue="";}};window.addEventListener("beforeunload",beforeUnload);
 const ob=new MutationObserver(()=>{if(root.isConnected)return;disposed=true;resetBatch();window.removeEventListener("iti:practice-merged",syncPin);if(analysis)cancelAnalysis("已离开工具");if(active)stop("已离开工具");video.pause();cancelAnimationFrame(raf);clearResult();if(srcUrl)URL.revokeObjectURL(srcUrl);window.removeEventListener("beforeunload",beforeUnload);ob.disconnect();});ob.observe(document.body,{childList:true,subtree:true});
 const requested=new URLSearchParams(location.search).get("open");
 function syncPin(){try{
   const r=localStorage.getItem(favoriteKey);pinned=PRESETS.some(p=>p[0]===r)?r:"";
   if(!file&&!requested&&!touched)chooseRatio(pinned||"9:16");
   else if(!active&&!analysis)refresh();
 }catch{}}
 let touched=false;
 root.addEventListener("click",()=>{touched=true},{once:true});
 window.addEventListener("iti:practice-merged",syncPin);
 if(requested==="bili")selectPlatform(platforms.findIndex(p=>p[0]==="B站"));
 else if(PRESETS.some(p=>p[0]===requested))chooseRatio(requested);
 else chooseRatio(ratio);
}
return {mount,dimensions,rect};
})();
;/* ===== << js/video-ratio.js ===== */

;/* ===== >> js/learn-hub.js ===== */
/* IT智汇学习中心：公开招聘样本归纳、教程深链、模拟情景与本机进度。 */
window.LearningHub = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon, esc } = U;
  const KEY = "iti_learn_hub_v1";
  const date = "2026-12-24";
  // 招聘样本来自公开搜索索引；不抓取登录后资料、不保留招聘者信息、不宣称实时在招。
  const paths = [
    { id:"devops", name:"运维 / DevOps 工程师", pos:86, ic:"layers", color:"teal", desc:"部署服务、监控告警、故障排查与自动化交付",
      skills:["Linux","Shell / Python","Docker","Kubernetes","CI/CD","监控与排障"],
      sources:[["高级运维开发工程师招聘样本","https://m.zhipin.com/zhaopin/bf0aface0dfa680d0nB53d-8Fg~~/"],["运维开发与容器平台岗位样本","https://m.zhipin.com/zhaopin/e43c8b9bc08432411Hd50965FA~~/"]],
      stages:[
        ["基础 · 系统与网络","理解 Linux、进程权限、网络、Git，用 Shell 完成巡检。",[["Linux 文件与目录","ops/basic/fs-basics"],["进程资源","ops/basic/process-basics"],["Linux 与网络排障","devops/basic/devops-basic-4"],["Git 协作","devops/basic/devops-basic-2"]],"交付一份服务巡检记录，解释 CPU、内存、磁盘及端口状态。"],
        ["实战 · 容器与交付","把服务装进容器，搭建 CI/CD，学会 K8s 发布和回滚。",[["Docker 基础","devops/basic/devops-basic-1"],["镜像制作","devops/mid/devops-mid-1"],["CI/CD","devops/mid/devops-mid-2"],["K8s 生产实战","devops/mid/devops-mid-6"]],"部署一个测试应用，配置健康检查，演示一次可验证的回滚。"],
        ["进阶 · 稳定性与面试","学习可观测性、日志、容量、应急与复盘，按证据解释故障。",[["日志排障","ops/mid/log-system"],["SRE 与可观测性","devops/adv/devops-adv-4"],["发布策略","devops/adv/devops-adv-3"],["复盘与变更","ops/adv/incident-review"]],"复盘一个模拟 502 事件，提交时间线、定位证据和恢复验证。"]
      ]},
    { id:"java", name:"Java 后端开发工程师", pos:42, ic:"database", color:"blue", desc:"业务接口、数据库、中间件与服务稳定性",
      skills:["Java","Spring Boot","MySQL","Redis","消息队列","性能与并发"],
      sources:[["Java 后端开发招聘样本","https://www.zhipin.com/zhaopin/2fbd05cf715be1d51H17290~/"],["Java 开发工程师招聘样本","https://m.zhipin.com/zhaopin/84bfbd65404448b80nx40965/"]],
      stages:[
        ["基础 · 编程与接口","Java、集合、异常、SQL、Git 与 Spring Boot。",[["Java 与集合","java/basic/syntax-collection"],["SQL","java/basic/mysql-basic"],["Spring Boot","java/basic/springboot-first"],["Git","java/basic/git-flow"]],"开发带参数校验、分页和异常处理的订单查询接口。"],
        ["实战 · 业务服务","事务、索引、Redis、消息队列、幂等。",[["Spring 事务","java/mid/spring-principle"],["索引","java/mid/mysql-index"],["Redis","java/mid/redis-cache"],["幂等","java/mid/distributed-lock-idempotent"]],"实现订单创建与重复请求防护，写出数据库索引验证和测试用例。"],
        ["进阶 · 高并发与稳定性","线程池、JVM、微服务治理与性能优化。",[["并发","java/mid/concurrency"],["JVM 排障","java/adv/jvm-troubleshoot"],["高并发设计","java/adv/high-concurrency"],["微服务治理","java/adv/microservice-governance"]],"用压测数据分析瓶颈，说明限流、回滚与监控方案。"]
      ]},
    { id:"frontend", name:"Web 前端开发工程师", pos:37, ic:"monitor", color:"purple", desc:"交互界面、组件化、接口联调与多端适配",
      skills:["HTML / CSS","JavaScript","Vue / React","TypeScript","Git / 构建","性能"],
      sources:[["前端研发工程师岗位样本","https://www.zhipin.com/zhaopin/5139c710b4894e510nR_3Ny-EQ~~/"],["前端开发工程师岗位样本","https://m.zhipin.com/zhaopin/1a6188fd9a3e20c203Ry2N2_FA~~/"]],
      stages:[
        ["基础 · 网页与交互","HTML、CSS、JavaScript、DOM、HTTP 和响应式。",[["HTML 与布局","frontend/basic/html-css-layout"],["JS 核心","frontend/basic/js-core"],["DOM 事件","frontend/basic/dom-event"],["移动端适配","frontend/basic/responsive"]],"使用 HTML 运行器制作适配手机的表单页面。"],
        ["实战 · 组件与工程化","选 Vue 或 React 深入学习，配合 TypeScript 和构建工具。",[["框架原理","frontend/mid/framework-principle"],["组件与状态","frontend/mid/component-state"],["TypeScript","frontend/mid/typescript"],["工程化","frontend/mid/build-tooling"]],"制作带加载、空态和错误态的后台数据列表，完成接口联调。"],
        ["进阶 · 体验与稳定性","性能、异常监控、安全、可维护性。",[["渲染性能","frontend/adv/render-perf"],["前端监控","frontend/adv/fe-monitor"],["安全","frontend/adv/fe-security"]],"检查移动端布局与性能，提交优化前后的证据。"]
      ]},
    { id:"ai", name:"AI 大模型应用开发工程师", pos:108, ic:"sparkles", color:"blue", desc:"大模型 API、知识库、Agent 与评测上线",
      skills:["Python","LLM API","Prompt","RAG","Agent","评测与部署"],
      sources:[["AI 应用研发工程师招聘样本","https://www.zhipin.com/zhaopin/412851ba074609580nBy29m1Fg~~/"],["企业知识库研发岗位样本","https://m.zhipin.com/zhaopin/807b5bd2cf2ee72b1HV53Ni-/"],["RAG / Agent 招聘样本","https://www.zhipin.com/gongsi/job/31902674e23d967a1HN_2Ni_GVM~.html"]],
      stages:[
        ["基础 · 编程与模型调用","掌握 Python 基础、Token、Prompt、API 与 JSON。",[["Python 教程","python"],["大模型原理","ai/basic/ai-llm-basics"],["提示词工程","ai/basic/ai-prompt"],["模型 API","ai/basic/ai-api"]],"编写一个结构化输出助手，处理超时、失败和输入边界。"],
        ["实战 · RAG 与 Agent","Embedding、切块、检索、引用、工具调用和工作流。",[["向量检索","ai/mid/ai-embedding"],["RAG","ai/mid/ai-rag"],["Agent","ai/mid/ai-agent"],["MCP 与框架","ai/mid/ai-mcp"]],"建立小型知识库，能给出引用；无证据时拒答，验证工具授权。"],
        ["进阶 · 评估与部署","设计回归样本，测延迟与成本，理解推理部署和安全。",[["评测与安全","ai/adv/ai-eval-safety"],["推理部署","ai/adv/ai-serving"],["发布实战","ai/adv/ai-release-lab"],["进阶面试","ai/adv/ai-interview-advanced"]],"维护一套可复现的评测集和发布门槛，说明失败样本改进过程。"]
      ]},
    { id:"dba", name:"数据库工程师 / DBA", pos:24, ic:"database", color:"amber", desc:"数据库管理、备份恢复、性能调优与高可用",
      skills:["SQL","MySQL / PostgreSQL","备份恢复","索引与锁","复制","高可用"],
      sources:[["数据库运维岗位样本","https://www.zhipin.com/zhaopin/a0745ed5c2e1f7931nV-09q0Eg~~/"],["数据库工程师招聘样本","https://m.zhipin.com/zhaopin/6b104c3a10097bba1HB929W1Eg~~/"]],
      stages:[
        ["基础 · 数据管理","SQL、库表设计、权限、备份与恢复。",[["SQL","dba/basic/sql-basics"],["库表设计","dba/basic/schema-normalization"],["权限","dba/basic/user-privilege"],["备份恢复","dba/basic/backup-restore"]],"在测试库完成备份和恢复并验证行数及样本数据。"],
        ["实战 · 性能与复制","执行计划、慢 SQL、锁、连接和主从复制。",[["执行计划","dba/mid/index-execplan"],["锁与隔离","dba/mid/tx-isolation-lock"],["慢查询","dba/mid/slow-query"],["复制","dba/mid/replication"]],"对慢查询完成定位、改进和前后对比，不直接操作生产库。"],
        ["进阶 · 容灾与变更","高可用、容量规划、迁移和一致性校验。",[["高可用容灾","dba/adv/ha-dr"],["容量压测","dba/adv/capacity-bench"],["迁移","dba/adv/migration-doublewrite"],["一致性","dba/adv/consistency-check"]],"设计演练方案，明确 RPO/RTO、回滚条件与数据校验。"]
      ]},
    { id:"testing", name:"软件测试 / 测试开发工程师", pos:27, ic:"check", color:"teal", desc:"需求评审、用例、接口与自动化质量保障",
      skills:["测试设计","HTTP / SQL","Python / Java","接口测试","自动化","CI/CD"],
      sources:[["接口自动化测试招聘样本","https://m.zhipin.com/zhaopin/d8456c289929678403J43966FQ~~/"],["自动化测试岗位样本","https://m.zhipin.com/zhaopin/8969ddecf24787180nR83Nm4Ew~~/"],["软件测试开发样本","https://m.zhipin.com/zhaopin/f86eed69cc7ebeae0nB509m4Fg~~/"]],
      stages:[
        ["基础 · 测试思维","需求、测试用例、边界值、缺陷管理、HTTP 与 SQL。",[["测试基础","testing/basic/ts-basics"],["用例设计","testing/basic/ts-case-design"],["缺陷管理","testing/basic/ts-defect"],["接口测试","testing/basic/ts-api"]],"为登录或订单功能设计正常、异常、边界用例，写一份缺陷报告。"],
        ["实战 · 自动化","选择 Python 或 Java，编写接口和 UI 自动化，接入 CI。",[["Python 教程","python"],["单元测试","testing/mid/ts-unit"],["UI 自动化","testing/mid/ts-ui-auto"],["持续集成","testing/mid/ts-pyramid-ci"]],"在模拟项目中实现接口及浏览器回归，提交报告和失败截图。"],
        ["进阶 · 质量与性能","性能、契约测试、风险策略、质量指标。",[["性能测试","testing/mid/ts-perf"],["订单验收实战","testing/mid/ts-orders-lab"],["质量策略","testing/adv/ts-strategy"],["契约测试","testing/adv/ts-contract"]],"从业务风险选取自动化覆盖对象，演示一次版本验收与发布判断。"]
      ]}
,
    { id:"llm-support", name:"大模型技术支持工程师", pos:117, related:true, lab:"llm-support", ic:"sparkles", color:"teal", desc:"客户答疑、模型平台交付、API / GPU 故障排查与闭环",
      skills:["大模型 API","Linux / Python","GPU / 显存","vLLM / RAG","监控 / 日志","工单与验收"],
      sources:[["北京大模型技术支持招聘样本","https://www.zhipin.com/zhaopin/8203979283858eec1X183t69GA~~/"],["腾讯云训推平台技术支持招聘样本","https://www.zhipin.com/zhaopin/fd2b0ecd658e65411nVz3Nq5Eg~~/"],["企业 AI 应用交付与售后岗位样本","https://m.zhipin.com/zhaopin/f1ca9d9000142e321H1z39-8EA~~/"]],
      stages:[
        ["入门 · 大模型与客户问题","理解 Token、上下文、API 鉴权、HTTP 状态码、Linux 日志。学习工单五要素：影响范围、时间、环境、复现步骤与脱敏证据。区分 401、429、5xx，避免客户上传密钥。",[["专项 API 工单","ai-support/basic/api-ticket"],["大模型基础","ai/basic/ai-llm-basics"],["API 调用与重试","ai/basic/ai-api"],["Linux 网络排障","devops/basic/devops-basic-4"],["日志排障","ops/mid/log-system"]],"制作一份包含 401、429、超时和 5xx 的模拟工单；逐一列出定位证据、止损、客户回复和升级边界。"],
        ["实战 · 私有模型交付","理解 GPU 显存、推理吞吐、容器、模型文件、服务健康检查、RAG 检索与引用。先在测试机复现，再对照版本、资源、配置与请求日志。",[["推理排障实验","ai-support/mid/inference-diagnosis"],["GPU 与推理术语","ai/adv/ai-infra-terms"],["推理服务部署","ai/adv/ai-serving"],["RAG 知识库","ai/mid/ai-rag"],["Docker 基础","devops/basic/devops-basic-1"]],"设计小型模型服务验收：记录模型版本、API 成功请求、失败请求、延迟、资源情况和回滚步骤，使用脱敏示例。"],
        ["进阶 · 平台稳定性与二线支持","掌握 GPU / K8s 资源调度、首字延迟、并发容量、模型回归评测、定级升级及客户复盘。出具可追溯的故障记录与改进建议。",[["知识库交付与验收","ai-support/adv/rag-customer-acceptance"],["GPU 平台故障实战","ai/adv/ai-gpu-lab"],["稳定性指标","ops/adv/slo-sli"],["大模型发布验收","ai/adv/ai-release-lab"],["事故复盘","ops/adv/incident-review"]],"用模拟工单分析推理延迟上升，区分配额限制、GPU 资源、服务排队和应用侧故障；提交恢复验证与后续预防方案。"]
      ]},
    { id:"bigdata-support", name:"大数据技术支持工程师", pos:72, related:true, lab:"bigdata-support", ic:"layers", color:"purple", desc:"数据平台交付、离线与实时链路、集群稳定性和客户排障",
      skills:["Linux / SQL","HDFS / YARN","Hive","Kafka / Spark","Flink","监控 / 工单"],
      sources:[["大数据项目交付与技术支持招聘样本","https://www.zhipin.com/zhaopin/b8fc3357efd186321nZ80tu0/"],["大数据平台部署运维招聘样本","https://www.zhipin.com/zhaopin/992ad636ff7153cb1HN_3Ni8GQ~~/"],["大数据平台集群技术支持招聘样本","https://www.zhipin.com/zhaopin/d07402e7f8145a491nx60tq5Fw~~/"]],
      stages:[
        ["入门 · 数据平台基础","掌握 Linux、SQL、权限、日志、分布式存储与计算。分清 HDFS 保存文件、YARN 分配计算资源、Hive 提供 SQL 查询；理解离线与实时处理。",[["HDFS / YARN 巡检实验","bigdata-support/basic/hdfs-yarn-inspection"],["Linux 文件","ops/basic/fs-basics"],["SQL 查询","dba/basic/sql-basics"],["Hadoop / HDFS / YARN","bigdata/basic/bd-overview"],["Hive SQL","bigdata/basic/bd-hive"]],"用测试数据说明从原始文件写入到查询的流程，记录文件权限、分区与结果行数。"],
        ["实战 · 作业和实时链路","掌握 Spark、Kafka、Flink 作业的关键指标，识别数据倾斜、消费积压、检查点失败；区分平台、应用与上游数据问题。",[["实时积压排障实验","bigdata-support/mid/stream-lag"],["Spark 作业","bigdata/mid/bd-spark"],["Kafka 可靠性","bigdata/mid/bd-kafka"],["Flink 状态与窗口","bigdata/mid/bd-flink"],["性能分析","ops/mid/perf-four"]],"建立一个小规模日志分析或模拟数据流，按输入、处理、输出记录数量和延时；构造一次消费积压，先定位后验证恢复。"],
        ["进阶 · 企业平台交付","理解 OLAP 与湖仓、容量、权限、备份恢复、告警和变更；编制巡检、升级、验收、回滚与工单升级文档。",[["数据平台交付验收","bigdata-support/adv/data-delivery"],["OLAP 与 Doris / ClickHouse","bigdata/adv/bd-olap"],["湖仓架构","bigdata/adv/bd-lakehouse"],["数据迁移与校验","dba/adv/consistency-check"],["事故复盘","ops/adv/incident-review"]],"以日报延迟为故障场景完成时间线、各阶段作业证据、资源判断及数据完整性验证，提交客户可理解的复盘报告。"]
      ]},
    { id:"ai-annotation", name:"AI 数据标注 / 模型评测", lab:"ai-annotation", ic:"check", color:"amber", desc:"从规则学习到文本图像标注、回答评测、质量抽检与交付",
      skills:["标注规则","文本 / 图像","模型评测","错误归因","质检 / 一致性","数据安全"],
      sources:[["文本大模型数据标注与评估招聘样本","https://www.zhipin.com/zhaopin/5ece9bfa9bc4f044031_2N64/"],["多模态标注与质检招聘样本","https://m.zhipin.com/zhaopin/9d9f6b889b14b2bc1HZ929-4Fg~~/"],["数据标注与质量审核招聘样本","https://www.zhipin.com/zhaopin/8d238bed7cf59b650nV739y_Fw~~/"]],
      stages:[
        ["入门 · 规则与样本","基础岗位通常重视阅读、细心和规范意识；部分方向要求专业知识或学历，不把零基础等同于保证录用。理解分类、实体标注、图像框选、音视频描述、标签边界、未知/无法判断；使用虚构样本，保护个人信息。",[["标注规则与样本实战","annotation/basic/annotation-guidelines"],["AI 概念入门","ai/basic/ai-concepts-map"],["大模型基础","ai/basic/ai-llm-basics"],["Prompt 与要求","ai/basic/ai-prompt"],["边界值与测试设计","testing/basic/ts-case-design"]],"制定 3 类文本意图（咨询、故障、投诉）加“不确定”规则，标注 20 条自拟样本，为歧义样本保留理由；按规则复核，不凭感觉打标。"],
        ["实战 · 模型回答评测","按指令遵循、事实正确性、证据充分性、可读性和安全性拆分评分；对 A/B 回答盲评，记录理由、错误类别、严重程度，无法核实单独标记。多模态关注可见内容而非推测。",[["模型问答盲评实践","annotation/mid/rubric-review"],["评测与安全","ai/adv/ai-eval-safety"],["大模型测试方法","testing/adv/ts-llm"],["检索引用与事实","ai/mid/ai-rag"],["缺陷记录","testing/basic/ts-defect"]],"对 10 组虚构问答逐项打分、记录证据和错误标签，复核评分分歧。不要把通顺当作正确，不把含个人信息的样本上传外部工具。"],
        ["进阶 · 质检、规则迭代与交付","学习试标、金标、分层抽检、双人一致性、返工管理、争议仲裁及规则版本。基础标注无强制编程，自动化方向可选 Python 与 JSON。",[["质检抽样与交付","annotation/adv/qa-sampling"],["质量策略与指标","testing/adv/ts-strategy"],["模型发布回归样本","ai/adv/ai-release-lab"],["数据结构（选学）","python/basic/py-datastruct"],["测试数据与契约","testing/adv/ts-contract"]],"模拟批次验收：从 100 条虚构样本抽检 20 条，区分严重、一般、可接受问题；报告样本数、错误数、准确率口径、分歧处理与返工方案，不把抽检结果等同全量质量。"]
      ]}
  ];
  const labs = [
    { id:"linux", tag:"Linux / 运维", name:"磁盘满但文件删不掉空间", prompt:"模拟环境中根目录使用率 99%，删除应用日志后使用率仍未下降。以下是只读检查结果。", evidence:"df -h /  →  99%\nlsof +L1  →  java  PID 3124  /var/log/app.log (deleted)  SIZE 9.4G", options:["继续随意删除其他目录","确认进程仍占用已删除文件，评估服务影响并按变更流程释放文件描述符","直接重启整台生产服务器"], answer:1, explain:"删除目录项不代表释放被打开文件的磁盘块。先确认服务和文件描述符，采用经批准的日志重开或受控重启，再用 df/lsof 验证。", href:"/docs/ops/mid/log-system"},
    { id:"sql", tag:"SQL / DBA", name:"订单查询突然变慢", prompt:"模拟订单表有 200 万行，查询指定 user_id，执行计划出现以下信息。", evidence:"SELECT * FROM orders WHERE user_id = 42;\nEXPLAIN: type = ALL, key = NULL, rows ≈ 2000000", options:["按已知查询模式评估 user_id 索引，在测试库验证执行计划与写入代价","直接删除历史订单","无条件增加数据库连接数"], answer:0, explain:"证据指向全表扫描，索引是待验证方案；应比较选择性、现有索引、执行计划和性能，写入也有成本。", href:"/docs/dba/mid/index-execplan"},
    { id:"docker", tag:"Docker / 发布", name:"新容器启动后无法访问应用", prompt:"模拟服务日志显示应用已监听容器 8080，宿主机访问 localhost:8080 失败。", evidence:"docker ps  →  PORTS: 8080/tcp\n容器内 curl 127.0.0.1:8080  →  200 OK\n宿主机 curl 127.0.0.1:8080  →  Connection refused", options:["给应用增加 CPU","检查容器端口映射和目标访问方式，再按部署方案在测试环境验证","先禁用所有防火墙"], answer:1, explain:"容器内可访问、宿主机不可访问，且 PORTS 只有 8080/tcp，首先核对宿主端口发布和绑定方式；不应直接关闭防火墙。", href:"/docs/devops/basic/devops-basic-1"},
    { id:"k8s", tag:"Kubernetes", name:"Pod 一直处于 Pending", prompt:"模拟集群事件如下。这时应优先核对什么？", evidence:"kubectl get pods  →  api-7b8  Pending\nEvents: FailedScheduling\n0/3 nodes are available: 3 Insufficient cpu", options:["增加副本数","删除命名空间","核对 Pod CPU requests、节点可分配 CPU 和已申请资源，再评估容量或申请量"], answer:2, explain:"调度根据请求量与节点可分配资源判断，而不是仅看实时 CPU 使用率；先用描述与资源数据验证，再经过审批调整。", href:"/docs/devops/mid/devops-mid-6"}
,
    { id:"llm-support", tag:"大模型技术支持", name:"客户 API 突然频繁 429", prompt:"模拟模型平台客户反馈失败率突然上升；以下响应和监控来自测试环境。", evidence:"HTTP 429 Too Many Requests\nRetry-After: 20\n请求量: 120/min（账户配额 60/min）\nGPU 与服务健康: 正常", options:["判断模型损坏并重装","核对账户速率配额与请求日志，按 Retry-After 退避限速，验证成功率；必要时提交配额需求","要求客户直接发真实 API 密钥"], answer:1, explain:"429 和配额证据指向限流。按文档退避、限速、确认影响范围与复测，勿索要明文密钥或擅自扩容。", href:"/docs/ai/basic/ai-api"},
    { id:"bigdata-support", tag:"大数据技术支持", name:"Kafka 积压导致报表延迟", prompt:"模拟实时链路延迟，客户报表更新变慢。", evidence:"生产速率: 1000 msg/s\n消费速率: 350 msg/s\nConsumer lag: 持续增长\nBroker 磁盘: 35%\n消费者日志: 下游写入超时", options:["删除主题并重建","先检查消费端及下游写入超时、积压增长率与分区负载，评估经批准的缓解措施，再验证数据完整性","只增加 Broker 磁盘"], answer:1, explain:"消费慢于生产且下游写入超时，应沿链路核对瓶颈。删除主题会造成数据损失；扩磁盘也不解决当前证据指向的问题。", href:"/docs/bigdata/mid/bd-kafka"},
    { id:"ai-annotation", tag:"AI 数据标注", name:"模型回答流畅但事实有误", prompt:"假设标注任务要求回答仅依据提供的资料，不能推断资料以外的信息。", evidence:"给定资料：系统维护窗口为周六 02:00 至 03:00。\n问题：维护几点结束？\n模型回答：周六凌晨 4 点结束，期间不会影响任何业务。", options:["语言流畅，给满分","事实错误（结束时间错误）且无证据承诺（无影响）；按规范扣分并记录原文依据","回答风格友好所以忽略事实"], answer:1, explain:"结束时间应为 03:00；资料没有说业务不受影响。评分以规则和证据为准，分开记录事实错误与无依据断言。", href:"/docs/testing/adv/ts-llm"}
  ];
  function read() {
    try { const d=JSON.parse(localStorage.getItem(KEY)||"{}"); return { done:Array.isArray(d?.done)?d.done.filter(x=>paths.some(p=>[0,1,2].some(i=>x===p.id+":"+i))):[], labs:Array.isArray(d?.labs)?d.labs.filter(x=>labs.some(l=>l.id===x)):[] }; }
    catch (_) { return {done:[],labs:[]}; }
  }
  function save(d) {
    try { localStorage.setItem(KEY,JSON.stringify(d)); window.Account?.learningChanged(); return true; }
    catch (_) { return false; }
  }
  const link=(href,text,cls="")=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+href+'">'+text+'</a>';
  const section=(title,more,href)=>'<div class="hub-heading"><h2>'+title+'</h2>'+link(href,more+icon("chevronRight"))+'</div>';
  const listLinks=()=>'<div class="learn-quick">'+[["/roadmap","map","岗位刷题计划","按周掌握岗位题目"],["/docs","bookOpen","技术教程","系统阅读与动手项目"],["/practice","refresh","题库练习","自由选题、错题复习"],["/mock","play","模拟面试","练习回答与追问"]].map(([href,ic,title,sub])=>link(href,icon(ic)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+icon("chevronRight"),"learn-quick-link")).join("")+'</div>';
  function dailyHtml(staticMode=false) {
    const role=!staticMode&&focusRole();if(role)return daily(role);
    // Build-time fallback stays deterministic and labels its publication day; actual visitor day is resolved only in browser.
    const day = staticMode?new Date(window.ITI_RELEASE.date+"T12:00:00Z"):new Date();
    const month=String(day.getMonth()+1).padStart(2,"0"), dayNum=String(day.getDate()).padStart(2,"0");
    const pool = window.Services?.fuse && window.MockDepth ? Services.published().filter(q=>MockDepth.rubric(q)).sort((a,b)=>a.id-b.id):(window.ITIHomeData?.curated||[]);
    const n=Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000);
    const q=pool.length?pool[n%pool.length]:null;
    return '<div class="learn-card-top"><span class="learn-chip">'+icon("sparkles")+' 每日精选</span><small>'+month+' 月 '+dayNum+' 日 · '+(staticMode?'发布精选':'每日轮换')+'</small></div>'+
      (q?'<h3>'+esc(q.title)+'</h3><p>'+esc(q.difficulty||"实战")+' · '+esc(q.type||"面试题")+' · 独立思考后查看解析与专用追问</p>'+link('/question/'+Number(q.id),'开始今日一题 '+icon("chevronRight"),"learn-action"): '<h3>今天，积累一个实战知识点</h3><p>精选实战题随每日公开题单加载后显示，含专用追问。</p>'+link("/questions?quality=curated","查看精选实战题 "+icon("chevronRight"),"learn-action"));
  }
  const focusKey="iti_focus_v1";
  const areas={ai:"developer","llm-support":"support","ai-annotation":"annotation"};
  const scene={devops:"/learn?lab=docker",frontend:"/tools/html-runner",dba:"/learn?lab=sql",testing:"/question/573",java:"/question/1",ai:"/ai?view=lab&experiment=local-rag"};
  function focusRole(){
    const choice=docLocal(focusKey,null),profile=docLocal("iti_profile",{});
    if(choice&&Number(choice.at)>=Number(profile?.savedAt||0))return paths.find(p=>p.id===choice.id);
    return paths.find(p=>!p.related&&p.pos&&p.pos===Number(profile?.posid));
  }
  function startAt(p){
    const done=read().done;
    return p.stages.findIndex((_,i)=>!done.includes(p.id+":"+i));
  }
  function trial(p){
    return p.related||!p.pos?"/learn?role="+p.id+"&section=audition":"/mock?pos="+p.pos;
  }
  function daily(p){
    const i=startAt(p),stage=p.stages[i<0?2:i],slot=Math.floor((Date.now()+28800000)/86400000)%stage[2].length;
    const [name,slug]=stage[2][slot];
    const items=[
      ["/docs/"+slug,(i<0?"温习":"学")+" · "+name,"10 分钟"],
      [p.lab?"/learn?lab="+p.lab:scene[p.id],"练 · "+(p.lab?labs.find(l=>l.id===p.lab).name:{java:"比较对象引用",frontend:"练习页面布局",devops:"排查容器访问",testing:"对比黑盒与白盒测试",dba:"定位慢查询",ai:"验证知识库引用"}[p.id]),"10 分钟"],
      [trial(p),"答 · 岗位面试","10 分钟"],
      ["/review","复盘 · 错题重练","5 分钟"]
    ];
    return '<div class="learn-card-top"><span class="learn-chip">今日任务 · 约 35 分钟</span>'+link('/learn','换目标')+'</div><h3>'+esc(p.name)+'</h3><div class="it-tasks">'+items.map(([href,title,time])=>link(href,'<span>'+esc(title)+'</span><small>'+time+'</small>')).join('')+'</div>';
  }
  function resumePath(last) {
    const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
    const args=new URLSearchParams();
    if(last.daily===today)args.set("daily",today);
    else if(Number.isSafeInteger(last.roadmap)&&last.roadmap>0)args.set("roadmap",last.roadmap);
    if(last.interview===true&&!args.size)args.set("interview","1");
    if(["1","case","code"].includes(last.lab))args.set("lab",last.lab);
    return "/question/"+Number(last.id)+(args.toString()?"?"+args:"");
  }
  // Read only progress markers. No course catalog or classroom request on startup.
  function aiCourse(){
    let a,session=false,readable=true;
    try{
      session=sessionStorage.getItem("iti-ai-session-mode")==="1";
      const raw=(session?sessionStorage:localStorage).getItem("iti-ai-study-v1");
      if(raw && raw.length>8192)throw Error("invalid course record");
      a=JSON.parse(raw||"null");
    }catch(_){readable=false;}
    const valid=n=>Number.isInteger(n)&&n>0&&n<=8;
    const ids=xs=>Array.isArray(xs)?[...new Set(xs.filter(valid))]:[];
    const started=valid(a?.at)&&[1,2,3].includes(a?.step), done=started?ids(a.done):[];
    const href=done.length===8?"/ai?view=project":started?"/ai?lesson="+a.at+"&step="+a.step:"/ai";
    return {started,done,href,session,readable,review:started?ids(a.review):[],at:a?.at,step:a?.step,visited:a?.visited};
  }
  function nextStudy(scope="all"){
    const p=focusRole(),seen=docLocal("iti_doc_last_v1",null),last=docLocal("last_question",null);
    const options=[],add=(at,title,href,action)=>options.push({at:Number(at)||0,title,href,action});
    if(p){
      const i=startAt(p);
      add(docLocal(focusKey,{})?.at,i<0?p.name:p.stages[i][0],i<0?trial(p):"/learn?role="+p.id+"&stage="+i,i<0?"进入岗位面试":"继续岗位路线");
    }
    if(docPath(seen?.href)&&typeof seen.title==="string")add(seen.at,seen.title,seen.href,"继续阅读");
    if(scope!=="it"){
      const a=aiCourse();
      if(a.started)add(a.visited,a.done.length===8?"AI 入门已完成":"AI 入门 · 第 "+a.at+" 课",a.href,a.done.length===8?"开始项目实战":"继续短课");
    }
    if(Number.isSafeInteger(last?.id)&&typeof last.title==="string"&&(window.Services?.fuse?Services.published().some(q=>q.id===last.id):window.ITIHomeData?.publishedIds?.includes(last.id)))
      add(last.at,last.title,resumePath(last),"继续上次练习");
    const recent=docLocal("iti_drills_last_v1",null);
    if(["workshop","projects","sprint"].includes(recent?.section)&&/^[a-z-]{1,24}$/.test(recent.item)&&typeof recent.title==="string")
      add(recent.at,recent.title,"/learn?section="+recent.section+"&item="+recent.item,"继续实战与冲刺");
    return options.sort((a,b)=>b.at-a.at)[0];
  }
  function progressHtml(staticMode=false,it=false){
    const next=!staticMode&&nextStudy(it?"it":"all"),p=!staticMode&&focusRole();
    const count=p?p.stages.filter((x,i)=>read().done.includes(p.id+":"+i)).length:0;
    const note=p?p.name+" · "+count+" / 3 阶段":next?"继续学习，或选择新岗位。":"从感兴趣的岗位开始。";
    return '<div class="learn-card-top"><span class="learn-chip learn-green">'+icon("history")+(it?" IT 学习进度":" 最近学习")+'</span><small>路线进度仅存本机</small></div><h3 id="learn-recent-title">'+esc(next?.title||"选择岗位路线")+'</h3><p id="learn-recent-caption">'+esc(note)+'</p><div class="learn-actions"><a class="learn-action" id="learn-resume" href="'+esc(next?.href||"/learn")+'">'+esc(next?(it?"继续上次学习":next.action):"选择学习目标")+'</a>'+link(it?"/?view=study&amp;tab=it":"/?view=study","查看学习记录")+link("/favorites","收藏")+link("/review","错题")+'</div>';
  }
  function docLocal(key, fallback) {
    try { const v=JSON.parse(localStorage.getItem(key)||"null"); return v ?? fallback; } catch (_) { return fallback; }
  }
  const docPath = x => typeof x==="string" && /^\/docs\/[a-z0-9-]+\/(basic|mid|adv)\/[a-z0-9-]+$/.test(x);
  function studyPanel() {
    const last=docLocal("iti_doc_last_v1",null);
    const saved=docLocal("iti_doc_saved_v1",{});
    const progress=docLocal("docs_progress",{}), notes=docLocal("iti_doc_notes_v1",{});
    const rows=Object.entries(saved && typeof saved==="object" ? saved : {}).filter(([href,title])=>docPath(href)&&typeof title==="string").slice(-12).reverse();
    const noteRows=Object.entries(notes && typeof notes==="object" ? notes : {}).filter(([href,value])=>docPath(href)&&typeof value==="string"&&value.trim()).slice(-12).reverse();
    const total=Object.keys(progress && typeof progress==="object" ? progress : {}).filter(k=>docPath("/docs/"+k)&&progress[k]).length;
    const p=focusRole();
    return (p?'<section class="learn-card">'+daily(p)+'</section>':'')+'<section class="learn-card study-desk"><h2>技术学习档案</h2><div class="wj-short"><a href="/learn?section=report">实战练习报告</a><a href="/learn?section=sprint">面试冲刺</a></div><p>已标记学完 '+total+' 章 · 教程阅读、收藏和笔记保存在本浏览器，登录后实战进度自动同步。</p><div class="learn-actions">'+(last&&docPath(last.href)&&typeof last.title==="string"?link(last.href,"继续阅读："+esc(last.title),"learn-action"):link("/docs","开始阅读教程","learn-action"))+link("/learn","岗位路线")+link("/docs","全部教程")+'</div><h3>收藏的教程</h3>'+(rows.length?'<div class="learn-quick">'+rows.map(([href,title])=>link(href,icon("bookOpen")+esc(title),"learn-quick-link")).join("")+'</div>':'<p>阅读页点击「收藏教程」后会出现在这里。</p>')+'<h3>我的笔记</h3>'+(noteRows.length?'<div class="learn-quick">'+noteRows.map(([href,value])=>link(href,'<span><b>'+esc(saved?.[href]||(last?.href===href?last.title:href.split("/").pop()))+'</b><small>'+esc(value.slice(0,90))+'</small></span>',"learn-quick-link")).join("")+'</div>':'<p>教程中记录的笔记会在这里显示。</p>')+'</section>';
  }
  function homePanels(staticMode=false) {
    const flag=staticMode?' data-iti-start="1"':'';
    return '<section class="learn-home-panel"><div class="learn-card" id="learn-daily"'+flag+'>'+dailyHtml(staticMode)+'</div><div class="learn-card" id="learn-progress"'+flag+'>'+progressHtml(staticMode)+'</div></section>';
  }
  async function refresh() {
    const daily=$("#learn-daily"), progress=$("#learn-progress");
    if(daily&&(!daily.dataset.itiStart||window.ITIHomeData||window.Services?.fuse)){const html=dailyHtml();if(daily.innerHTML!==html)daily.innerHTML=html;delete daily.dataset.itiStart;}
    if(!progress)return;
    const html=progressHtml(false,!!progress.closest(".learn-center"));
    if(!progress.contains(document.activeElement)&&progress.innerHTML!==html)progress.innerHTML=html;
    delete progress.dataset.itiStart;
  }
  const updateTypes={feature:"新功能",improve:"体验优化",fix:"问题修复"};
  const updateCategories={all:"全部",learn:"学习",interview:"面试",tools:"工具",site:"全站"};
  const updateDate=r=>r.date.slice(5).replace("-", ".");
  function updateBadge(r){return '<span class="update-badge update-'+esc(r.type)+'">'+esc(updateTypes[r.type]||"更新")+'</span>';}
  function updateAction(r,home){
    if(r.action==="theme")return '<button type="button" class="update-action" data-update-theme>立即体验 '+icon("chevronRight")+'</button>';
    if(!r.href)return home?'<a class="update-action update-detail" href="/updates#'+esc(r.id)+'">详情 '+icon("chevronRight")+'</a>':"";
    const label=r.href==="/updates"?"查看日志":"立即体验";
    if(!home&&r.href==="/updates")return "";
    return '<a class="update-action" href="'+esc(r.href)+'">'+label+' '+icon("chevronRight")+'</a>';
  }
  function bindUpdateTheme(root=document){
    root.querySelectorAll("[data-update-theme]").forEach(btn=>btn.onclick=()=>{
      const theme=document.querySelector("#theme-btn");
      if(theme){if(theme.getAttribute("aria-expanded")!=="true")theme.click();}
    });
  }
  function updates(beforeFooter = "") {
    const records=window.ITI_RELEASE?.homeUpdates||[];
    return '<section class="learn-updates">'+section("最近更新","查看全部更新","/updates")+
      '<div class="learn-updates-list">'+records.map((r,i)=>'<article class="update-row"><time datetime="'+esc(r.date)+'">'+updateDate(r)+'</time><div class="update-row-main"><div class="update-title"><b>'+esc(r.title)+'</b>'+updateBadge(r)+(i===0?'<span class="update-new">NEW</span>':"")+'</div></div>'+updateAction(r,true)+'</article>').join("")+'</div>'+beforeFooter+'<div class="learn-footer"><span>IT智汇 · 让学习、面试与实践连接起来</span>'+link("/about","联系与建议")+link("/feedback","我的题目反馈")+link("/privacy","隐私政策")+'</div></section>';
  }
  async function mountUpdates(query={}){
    document.title="更新日志 · IT智汇";
    setMain('<div id="hub-content" class="updates-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>'+icon("chevronRight")+'<span>更新日志</span></nav><header class="updates-hero"><div><h1>更新日志</h1><p>每次改进，都让学习、面试和工具更顺手。</p></div><div class="updates-version">当前版本 <b>'+esc(window.PAGE_VER||"")+'</b></div></header><div class="update-filters" aria-label="按栏目筛选" role="group">'+Object.entries(updateCategories).map(([id,label])=>'<button type="button" data-update-category="'+id+'" aria-pressed="false">'+label+'</button>').join("")+'</div><p class="updates-status" id="updates-status" role="status">正在读取更新记录…</p><div id="updates-results"></div></div>');
    const target=document.querySelector("#updates-results"),status=document.querySelector("#updates-status");
    const active=()=>target.isConnected;
    let selected=Object.prototype.hasOwnProperty.call(updateCategories,query.category)?query.category:"all";
    try{
      const data=window.ITIUpdateHistory||await U.loadScript("ITIUpdateHistory",window.itiAsset("/js/docs/update-history-data.js"));
      if(!active())return false;
      if(data.version!==window.PAGE_VER||!Array.isArray(data.records))throw Error("更新记录版本不一致");
      function render(){
        const items=data.records.filter(r=>selected==="all"||r.category===selected);
        target.innerHTML="";
        status.textContent="共 "+items.length+" 条更新";
        document.querySelectorAll("[data-update-category]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.updateCategory===selected)));
        const groups=new Map();
        for(const r of items){const key=r.date+"|"+(r.version||"");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
        target.innerHTML=[...groups.values()].map(rows=>{
          const r=rows[0],current=r.version===data.version;
          return '<section class="updates-group"><h2><time datetime="'+esc(r.date)+'">'+esc(r.date)+'</time><span>'+esc(r.version||"历史记录")+'</span>'+(current?'<span class="update-new">NEW</span>':"")+'</h2><div class="updates-group-list">'+rows.map(x=>'<article class="updates-entry" id="'+esc(x.id)+'"><div class="update-title"><h3>'+esc(x.title)+'</h3>'+updateBadge(x)+'<span class="update-category">'+esc(updateCategories[x.category])+'</span></div><p>'+esc(x.summary)+'</p><ul>'+x.changes.map(c=>'<li>'+esc(c)+'</li>').join("")+'</ul>'+updateAction(x,false)+'</article>').join("")+'</div></section>';
        }).join("")||'<p class="updates-empty">这个栏目暂时没有更新记录。</p>';
        bindUpdateTheme(target);
      }
      document.querySelectorAll("[data-update-category]").forEach(b=>b.onclick=()=>{
        selected=b.dataset.updateCategory;const u=new URL(location.href);if(selected==="all")u.searchParams.delete("category");else u.searchParams.set("category",selected);u.hash="";history.replaceState(history.state,"",u.href);render();
      });
      render();
      const id=location.hash.slice(1);if(/^[a-z0-9-]+$/.test(id))requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"}));
      window.ITIUpdate?.ready();return true;
    }catch(_){
      if(active()){status.textContent="更新记录暂时未加载，请检查网络后重试。";const button=document.createElement("button");button.className="btn";button.type="button";button.textContent="重试";button.onclick=()=>mountUpdates(query);target.append(button);}
      return false;
    }
  }
  function routeCards() {
    return '<div class="learn-path-grid">'+paths.map(p=>'<a class="learn-path" href="/learn?role='+p.id+'"><span class="learn-path-icon learn-'+p.color+'">'+icon(p.ic)+'</span><h3>'+p.name+'</h3><p>'+p.desc+'</p><div class="learn-skills">'+p.skills.slice(0,4).map(s=>'<span>'+s+'</span>').join("")+'</div><div class="learn-path-foot"><span>'+new Set(read().done.filter(x=>x.startsWith(p.id+":"))).size+' / 3 阶段完成</span><b>查看路线 '+icon("chevronRight")+'</b></div></a>').join("")+'</div>';
  }
  function audition(p,query){
    const cases={
      devops:["发布后部分请求返回 502","健康检查通过还会在哪一层失败","只有一个可用区异常，怎么验证","按区域比较上游超时、版本和流量，先隔离异常副本，再核对错误率与延迟。"],
      java:["用户双击支付后收到两次扣款通知","订单号怎样约束并发写入","回调先于接口返回怎么办","区分通知重复和实际扣款，核对流水，使用唯一业务键和条件状态变更，异常进入对账。"],
      frontend:["切换筛选条件后列表偶尔退回旧结果","异步请求如何影响渲染顺序","取消请求后旧回调仍执行怎么办","记录请求序号和筛选快照，用最新序号约束状态写入，模拟逆序返回并检查加载状态。"],
      ai:["客服助手引用过期政策","如何区分召回错误和生成错误","新旧两版都召回时怎么办","检查生效日期、文档版本和引用段落，在检索前筛选有效版本，冲突时暂停作答并回归测试。"],
      dba:["大客户查历史订单耗时翻倍","索引顺序如何影响范围查询","小客户查询反而更快，说明什么","对比相同参数下的执行计划、扫描行数和数据分布，灰度验证读延迟与写入开销。"],
      testing:["优惠叠加后退款少了一分钱","哪个环节需要约定舍入精度","拆成两次退款怎么测","明确分摊和尾差规则，覆盖多次部分退款、重复请求与边界值，核对累计退款和原始实付。"],
      "llm-support":["客户批量调用模型时出现 429","如何区分请求数限制和 Token 限制","请求数减半后仍报错怎么办","按时间窗口核对响应提示、配额和实际用量，控制并发与重试上限，向客户反馈成功率和下一次更新时间。"],
      "bigdata-support":["报表延迟但上游仍在写入","分区积压与端到端延迟有什么区别","只有单个分区积压，扩容有用吗","比较分区流量、消费速度和下游写入耗时，验证热点键，恢复后检查数据完整性。"],
      "ai-annotation":["两位标注员对同一答案判断相反","如何区分证据不足与事实矛盾","一半答案有依据怎么办","按原子事实对齐证据，区分未提及和明确冲突，记录仲裁样例，用独立样本复检一致性。"]
    };
    const [scene,tech,follow,guide]=cases[p.id];
    const modes=[["技术面",tech+"？","请举一个能推翻你判断的例子。"],["项目面","如何设计一个项目来减少这类问题？","你负责哪一步，用什么指标验收？"],["场景面","你先确认什么，如何降低影响？","怎样确认问题已经恢复？"],["综合面",tech+"？请再说明应对方案。","如何向非技术同事解释影响和后续计划？"]];
    $(".learn-role-head").insertAdjacentHTML("afterend",'<details class="learn-card" id="try-role" '+(query.section==="audition"?"open":"")+'><summary>岗位面试练习 · '+scene+'</summary><label>练习类型 <select id="try-type">'+modes.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join("")+'</select></label><p id="try-ask"></p><label>先用自己的话回答，草稿仅在当前页面保留<textarea rows="4" maxlength="3000" id="try-draft"></textarea></label><button class="learn-action" id="try-next" type="button">查看追问</button><div id="try-result" aria-live="polite"></div></details>');
    const mode=$("#try-type"),out=$("#try-result"),draft=$("#try-draft"),answers=[];
    let i=0;
    mode.onchange=()=>{
      answers[i]=draft.value;i=Number(mode.value);draft.value=answers[i]||"";
      $("#try-ask").textContent=scene+"。"+modes[i][1];out.innerHTML="";
    };
    $("#try-next").onclick=()=>{out.innerHTML="<p>追问一 · "+follow+"？</p><p>追问二 · "+modes[i][2]+"</p><details><summary>对照回答要点</summary><p>"+guide+"</p><p>自查有没有说清判断依据、处理顺序和验证方法。练习经历请注明模拟。</p></details>";};
    mode.onchange();
  }
  function roleView(p) {
    const d=read();
    const active=focusRole()?.id===p.id;
    const action='<button type="button" id="set-focus" class="learn-action" aria-pressed="'+active+'">'+(active?'取消学习目标':'设为学习目标')+'</button><span role="status" id="focus-msg">'+(active?'已设为本机目标':'在本机生成今日任务')+'</span>';
    return '<div class="learn-role-head"><a href="/learn">‹ 全部岗位路线</a><h2>'+p.name+'</h2><p>'+p.desc+'</p><div class="learn-skills">'+p.skills.map(s=>'<span>'+s+'</span>').join("")+'</div><div class="learn-actions">'+action+link(trial(p),p.related||!p.pos?'岗位情景面试':'模拟面试')+(areas[p.id]?link('/ai?view=career&role='+areas[p.id],'能力自测'):'')+(p.pos?link('/position/'+p.pos,p.related?(p.id==='llm-support'?'拓展题 · 模型部署':'拓展题 · 大数据工程师'):'岗位题单')+link('/roadmap/'+p.pos,p.related?'拓展刷题计划':'岗位刷题计划'):'')+(p.lab?link("/learn?lab="+p.lab,"岗位专属模拟练习","learn-action"):'')+'</div>'+(p.related?'<p class="learn-intro">现有题库关联相近技术方向，尚非独立岗位题库。</p>':!p.pos?'<p class="learn-intro">该岗位专用题库待建设，先通过岗位模拟练习和关联教程掌握方法。</p>':'')+'</div>'+
      '<div class="learn-sources"><b>招聘样本依据</b><p>检索日期：'+date+'。根据 BOSS 直聘公开索引的岗位描述归纳技能，不是实时招聘列表或全市场统计；学习顺序及项目为本站原创建议。职业要求因公司与资历而异。</p><div>'+p.sources.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>').join("")+'</div></div>'+
      '<div class="learn-stages">'+p.stages.map(([name,desc,lessons,task],i)=>'<article class="learn-stage"><div class="learn-stage-number">0'+(i+1)+'</div><div class="learn-stage-main"><h3>'+name+'</h3><p>'+desc+'</p><div class="learn-lesson-links">'+lessons.map(([label,slug])=>link("/docs/"+slug,label+" "+icon("chevronRight"))).join("")+'</div><div class="learn-outcome"><b>验收项目</b><p>'+task+'</p><label><input type="checkbox" data-learn-stage="'+p.id+':'+i+'" '+(d.done.includes(p.id+":"+i)?"checked":"")+'/> 我已完成本阶段（自我记录）</label></div></div></article>').join("")+'</div><p class="learn-status" role="status" id="learn-stage-status"></p>';
  }
  function labCards() {
    const done=read().labs;
    return '<div class="learn-lab-grid">'+labs.map(l=>'<a class="learn-lab-link" href="/learn?lab='+l.id+'"><span class="learn-chip">'+l.tag+'</span><b>'+l.name+'</b><small>'+ (done.includes(l.id)?"已完成 · 可重练":"模拟情景 · 证据判断")+'</small>'+icon("chevronRight")+'</a>').join("")+'</div>';
  }
  function labView(l) {
    return '<article class="learn-lab"><div class="learn-card-top"><span class="learn-chip">'+l.tag+' · 模拟</span><a href="/learn?section=practice">全部情景</a></div><h3>'+l.name+'</h3><p>'+l.prompt+'</p><pre>'+esc(l.evidence)+'</pre><fieldset><legend>你会怎样处理？</legend>'+l.options.map((opt,i)=>'<button class="learn-choice" type="button" data-answer="'+i+'">'+(i+1)+'. '+opt+'</button>').join("")+'</fieldset><p class="learn-lab-result" id="learn-lab-result" role="status">请选择一个判断。此练习仅使用模拟数据，不执行任何命令。</p><div class="learn-actions">'+link(l.href,"阅读关联教程")+link("/questions?quality=curated","更多实战题")+'</div></article>';
  }
  // The public learning shell stays light for guests. Signed-in visits load
  // the existing authenticated sync stack after render, without seeding the bank.
  let loading,again;
  function signed(){
    try{return !!(localStorage.getItem("acc_token")&&JSON.parse(localStorage.getItem("acc_user"))?.id)}
    catch(_){return false}
  }
  function syncHint(){
    if(!signed())return '<a href="/account">登录后自动同步</a>';
    const msg=window.Account?.learningStatus()||(navigator.onLine?"准备同步…":"离线，联网后自动同步");
    return '<a href="/account">账号同步</a> · <span data-learning-status role="status">'+esc(msg)+'</span>';
  }
  async function startSync(){
    if(!signed()||!window.__ITI_PUBLIC_LIGHT_SHELL__||window.App||loading)return;
    if(window.Account){Account.autoSyncIfDue();return}
    clearTimeout(again);
    const load=(n,p)=>U.loadScript(n,p);
    loading=true;
    try{
      await Promise.all([
        load("Dexie","/vendor/dexie.min.js").then(()=>load("DB","/js/db.js")).then(()=>load("LearningData","/js/learning-data.js")),
        load("Roadmap","/js/roadmap.js"),load("createLearningSync","/js/learning-sync.js")
      ]);
      if(!signed()||window.App)return;
      const account=await load("Account","/js/account.js");
      await account.autoSyncIfDue();
    }catch(_){
      for(const n of document.querySelectorAll("[data-learning-status]"))
        n.textContent=navigator.onLine?"暂未同步，稍后自动重试":"离线，联网后自动同步";
      again=setTimeout(startSync,15000);
    }finally{loading=false}
  }
  if(typeof window.addEventListener==="function"){
    window.addEventListener("online",()=>{if(!window.Account&&document.querySelector("#journey,#learn-routes,#learn-daily,#hub-work,#tool-shelf"))startSync()});
    window.addEventListener("storage",e=>{
      if(!window.Account&&(e.key==="acc_token"||e.key===null)&&document.querySelector("#journey,#learn-routes,#learn-daily,#hub-work,#tool-shelf"))location.reload();
    });
    // A returning learner may only visit the homepage. Fetch after the first
    // paint so pending offline edits are also delivered on that visit.
    if(window.__itiFastHubRoute?.page==="portal"&&signed()){
      const resume=()=>{if(document.getElementById("learn-daily")&&!window.Account)startSync()};
      if(window.requestIdleCallback)window.requestIdleCallback(resume,{timeout:2500});
      else setTimeout(resume,1200);
    }
    window.addEventListener("iti:practice-merged",()=>{
      refresh();
      const d=read(),goal=focusRole();
      for(const box of $$("[data-learn-stage]"))box.checked=d.done.includes(box.dataset.learnStage);
      const btn=$("#set-focus"),role=btn?.dataset.focus;
      if(btn&&role){
        const on=goal?.id===role;
        btn.setAttribute("aria-pressed",String(on));
        btn.textContent=on?"取消学习目标":"设为学习目标";
      }
      const root=$("#journey");
      if(root?.isConnected&&root.cloudRefresh)root.cloudRefresh();
    });
  }

  function mount(query={}) {
    if(signed())setTimeout(startSync,0);
    if(["workshop","projects","sprint","report"].includes(query.section)){
      document.title="实战与冲刺 · IT智汇";
      setMain('<div id="hub-content" class="learn-center"><div id="journey" aria-live="polite">正在载入练习…</div></div>');
      const node=$("#journey");
      async function start(){
        try{
          const api=await U.loadScript("ITIDrills","/js/drills.js");
          if(node.isConnected)api.mount(node,query);
        }catch(_){
          if(node.isConnected){node.innerHTML='<p>暂时打不开练习，请检查网络。</p><button class="btn">重新加载</button> <a href="/learn">回到岗位路线</a>';node.querySelector("button").onclick=start}
        }
      }
      start();return;
    }
    const p=paths.find(x=>x.id===query.role), l=labs.find(x=>x.id===query.lab);
    document.title=(p?p.name+" · 学习路线":l?l.name+" · 模拟练习":"IT学习 · 岗位成长路线")+" · IT智汇";
    setMain('<div id="hub-content" class="learn-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>'+icon("chevronRight")+'<a href="/learn">IT 学习</a></nav><header class="learn-hero"><span class="learn-chip">岗位能力路线 · 从学到会</span><h1>从真实岗位要求出发，学会实际工作</h1><p>'+syncHint()+'</p><p>选择目标岗位，循序渐进学习知识、完成项目、练习面试。</p><div class="learn-actions">'+link("/learn","选择岗位","learn-action")+link("/docs/it-foundation","零基础入门")+link("/docs","全部技术教程")+'</div><div class="wj-short"><a href="/learn?section=workshop">故障演练</a><a href="/learn?section=projects">AI 项目实操</a><a href="/learn?section=sprint">面试冲刺</a><a href="/learn?section=report">练习报告</a></div></header>'+
      '<div class="learn-card learn-compact" id="learn-progress">'+progressHtml(false,true)+'</div><section id="learn-routes">'+section("岗位学习路线","岗位题库","/position")+(p?roleView(p):'<p class="learn-intro">九大岗位方向。技能来自招聘样本，路线和验收任务由本站整理；不是对学历或录用结果的承诺。</p>'+routeCards())+'</section>'+
      '<section id="learn-practice">'+section("实战情景练习","精选实战题","/questions?quality=curated")+'<p class="learn-intro">根据模拟现场证据选择合理操作，得到解释与关联教程。真实系统实践须在自己的测试环境进行。</p>'+(l?labView(l):labCards())+'</section>'+
      '<section>'+section("更多学习资源","全部技术教程","/docs")+listLinks()+'</section></div>');
    if(p){
      const btn=$("#set-focus");btn.dataset.focus=p.id;
      btn.onclick=()=>{
        const on=btn.getAttribute("aria-pressed")==="true";
        try{
          localStorage.setItem(focusKey,JSON.stringify({id:on?"":p.id,at:Date.now()}));window.Account?.learningChanged();
          btn.textContent=on?"设为学习目标":"取消学习目标";btn.setAttribute("aria-pressed",String(!on));
          $("#focus-msg").textContent=on?"已取消学习目标":"首页任务和今日题单已按岗位调整，原计划保留";
          refresh();
        }catch(_){$("#focus-msg").textContent="本机无法保存，仍可继续学习。";}
      };
      audition(p,query);
    }
    $$("[data-learn-stage]").forEach(box=>box.onchange=()=>{
      const d=read(), key=box.dataset.learnStage;
      d.done=d.done.filter(x=>x!==key); if(box.checked)d.done.push(key);
      const ok=save(d); if(!ok)box.checked=!box.checked;
      if(ok&&focusRole()?.id===p.id)try{localStorage.setItem(focusKey,JSON.stringify({id:p.id,at:Date.now()}));}catch(_){}
      $("#learn-stage-status").textContent=ok?"进度已保存":"本机存储不可用，进度未保存。";
      $("#learn-progress").innerHTML=progressHtml(false,true); refresh();
    });
    $$("[data-answer]").forEach(btn=>btn.onclick=()=>{
      const correct=Number(btn.dataset.answer)===l.answer;
      $$("[data-answer]").forEach(b=>b.classList.remove("learn-wrong","learn-right"));
      btn.classList.add(correct?"learn-right":"learn-wrong");
      const out=$("#learn-lab-result"); out.className="learn-lab-result "+(correct?"learn-right":"learn-wrong");
      if(correct) {const d=read(); if(!d.labs.includes(l.id))d.labs.push(l.id); const ok=save(d); out.textContent="判断合理。"+l.explain+(ok?" 已记录本机完成进度。":" 本机记录保存失败。"); $("#learn-progress").innerHTML=progressHtml(false,true);refresh();}
      else {out.textContent="这个操作缺少证据或可能带来风险。再看一下模拟检查结果，重新判断。";}
    });
    refresh();
    if(l || query.section==="practice") requestAnimationFrame(()=>$("#learn-practice")?.scrollIntoView({block:"start"}));
    else if(p) requestAnimationFrame(()=>{
      const target=query.section==="audition"?$("#try-role"):/^[012]$/.test(query.stage)?document.querySelectorAll(".learn-stage")[Number(query.stage)]:null;
      (target||$("#learn-routes"))?.scrollIntoView({block:"start"});
    });
  }
  return { aiCourse, nextStudy, startSync, syncHint, routes:paths, labIds:labs.map(l=>l.id), focusRole, resumePath, daily, homePanels, updates, mountUpdates, bindUpdateTheme, refresh, mount, studyPanel };
})();

;/* ===== << js/learn-hub.js ===== */

;/* ===== >> js/hub.js ===== */
/* IT智汇：总入口和本地工具。只读已发布的面试数据，不保存工具输入。 */
window.Hub = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon, esc } = U;
  const extraTools=["log-redact","timeline","vram","capacity","cron"];
  const catalog = [
    {id:"log-redact",title:"日志脱敏",description:"遮盖账号、地址、令牌和自定义内容",group:"文本处理",icon:"shield",keys:"日志脱敏 隐私 打码 掩码 打星 敏感信息 数据脱敏 密码隐藏 过滤密钥"},
    {id:"timeline",title:"多日志时间线",description:"合并多份日志，按时间查异常、写复盘",group:"日志分析",icon:"clock",keys:"故障复盘 工单 事故报告 日志合并 日志分析 排查日志 Linux 日志时间线"},
    {id:"vram",title:"大模型显存估算",description:"估算模型权重、KV 缓存与推理余量",group:"AI",icon:"layers",keys:"推理 部署模型 量化 GPU 显存计算 显存估算 显存不足 显存占用 参数量 大模型部署 显存需求"},
    {id:"capacity",title:"容量与带宽规划",description:"算磁盘还能用多久，估算备份带宽",group:"运维",icon:"layers",keys:"容量规划 磁盘空间 服务器容量 日志增长 备份多久 带宽计算 硬盘"},
    {id:"cron",title:"Cron 表达式",description:"解释五段式定时任务，预览执行时间",group:"开发",icon:"clock",keys:"定时任务 计划任务 cron表达式 crontab 调度"},
    { id: "ai-selector", title: "AI 工具选型助手", description: "按任务、费用和隐私筛选 AI 工具", group: "AI 工具", icon: "filter", keys: "AI选型 AI工具推荐 选AI 大模型对比 写代码 PPT 视频生成 本地部署 知识库 Copilot Qoder Kimi ChatGPT 即梦 Ollama Dify" },
    {id:"software",title:"软件收藏",description:"按用途浏览软件，查看版本和下载来源",group:"软件分类",icon:"bookmark",keys:"软件库",collection:"按用途浏览"},
    {id:"lenomusic",title:"LenoMusic",description:"导入歌单、查看歌词，整理音乐库",group:"音乐与音频",icon:"play",keys:"听歌 歌曲 音乐播放器 音乐下载 歌词 音频 cheng8214",collection:"音乐与音频 · 第三方"},
    {id:"cleanaway",win:"0.5.0 预览",title:"净卸",description:"卸载 Windows 软件，核对并清理残留",group:"电脑维护",icon:"download",keys:"jingxie"},
    { id: "qingjian", win:"1.6.1 公测", title: "清鉴", description: "Windows 便携版 · 查占用、卡顿与启动项", group: "电脑维护", icon: "shield", keys: "Windows 磁盘 C盘 木马 病毒 安全 空间清理 电脑清理 电脑体检 清理优化 小米 挖矿 Defender 启动项 维护报告 图文手册" },
    { id: "html-runner", title: "HTML 在线运行", description: "HTML / CSS / JS 编辑与安全预览，支持控制台与导出", group: "开发工具", icon: "&lt;/&gt;", keys: "HTML 在线运行 HTML在线运行 HTML编辑器 网页在线运行 编辑器 代码预览 网页前端 CSS JavaScript CodePen JSFiddle playground" },
    { id: "screen-recorder", title: "在线录屏", description: "电脑录屏、试录声音、裁剪片段", group: "创作者工具", icon: "monitor", keys: "录屏 在线录屏 屏幕录制 录制电脑 录屏软件 录像 屏幕 窗口 标签页 系统声音 麦克风 教程 WebM MP4 screen recorder" },
    { id: "video-ratio", title: "视频比例转换", description: "横屏改竖屏，预览补边和字幕位置", group: "创作者工具", icon: "monitor", keys: "视频比例转换 视频尺寸 横屏 竖屏 9:16 16:9 抖音 视频号 快手 小红书 B站 YouTube 裁切 补边 安全区域" },
    { id: "prompt-generator", title: "AI 提示词生成器", description: "选择模板，填写资料，复制到常用 AI", group: "AI 工具", icon: "sparkles", keys: "AI Prompt 提示词 提示语 生成器 模板 角色 大模型 prompt generator 企业级 RAG" },
    { id: "config-diff", title: "配置文件对比", description: "对照变更、检查风险、导出差异", group: "开发工具", icon: "layers", keys: "配置比较 文本对比 代码差异 文件 diff 比较 YAML nginx conf JSON INI patch" },
    { id: "network-toolbox", title: "网络工具箱", description: "定位网络异常、解析 HAR、出诊断报告", group: "网络运维", icon: "link", keys: "IP IPv4 IPv6 CIDR 子网划分 规划 掩码 广播 范围 地址转换 进制 TCP UDP 常用端口 网络单位 Mbps MiB/s 网速 运维 带宽 打不开 网络慢 加载耗时 故障 日志 命令 Ping nslookup DNS ipconfig HTTP TLS VLSM MTR MTU MSS BDP curl 证书 路由 工作台" },
    { id: "json", title: "JSON 格式化", description: "格式化、压缩与语法校验", group: "开发工具", icon: "{}", keys: "校验 美化" },
    { id: "timestamp", title: "时间戳转换", description: "Unix 时间戳与日期互转", group: "开发工具", icon: "clock", keys: "timestamp 时间 秒 毫秒" },
    { id: "base64", title: "Base64 编解码", description: "UTF-8 文本与 Base64 互转", group: "开发工具", icon: "layers", keys: "编码 解码" },
    { id: "url", title: "URL 编解码", description: "网址参数编码与解码", group: "开发工具", icon: "link", keys: "链接 百分号" },
    { id: "text", title: "字数统计", description: "字符、汉字、行数与字节数", group: "文本处理", icon: "fileText", keys: "文本 长度 统计" }
  ];

  const groups=[
    ["网络与诊断","network-toolbox"],
    ["AI 与办公","prompt-generator","ai-selector","vram","text"],
    ["录屏与视频","screen-recorder","video-ratio"],
    ["开发与数据","html-runner","json","timestamp","base64","url"],
    ["运维与日志","config-diff","timeline","log-redact","capacity","cron"],
    ["电脑与系统","qingjian","cleanaway"],
    ["软件收藏","software","lenomusic"]
  ];
  for(const item of catalog){
    item.keys+=" "+item.group;
    item.group=groups.find(([, ...ids])=>ids.includes(item.id))[0];
  }
  const featured = [
    ["prompt-generator","AI 提示词生成器","写作、办公、面试与排障"],
    ["network-toolbox","网络工具箱","排查故障、算网段、查端口"],
    ["config-diff","配置文件对比","定位两份配置的差异"],
    ["html-runner","HTML 在线运行","粘贴代码，预览网页"]
  ].map(([id,title,description])=>({...catalog.find(t=>t.id===id),title,description}));
  function updateFeaturedBadges() {
    const nodes=document.querySelectorAll(".featured-tools [data-tool-debut]");
    clearTimeout(updateFeaturedBadges.timer);
    if(!nodes.length)return;
    let next=Infinity;
    const now=Date.now(), day=86400000;
    for(const el of nodes){
      const first=Date.parse(el.dataset.toolDebut+"T00:00:00+08:00"),end=first+7*day;
      el.hidden=!(now>=first && now<end);
      if(now<first)next=Math.min(next,first);else if(now<end)next=Math.min(next,end);
    }
    if(next<Infinity)updateFeaturedBadges.timer=setTimeout(updateFeaturedBadges,Math.min(next-now+50,2147483647));
  }
  // Dedicated capture never runs in the hub. Warm at most three small public
  // resources without evaluating them. Only the tools directory may warm on
  // card visibility, never the homepage / learning / interview or a hidden tab.
  if (!window.__itiRecorderIntentBound) {
    window.__itiRecorderIntentBound = true;
    let warmedVersion = "", observer, idleTimer;
    const recorderLink = e => {
      const a=e.target.closest?.('a[href^="/tools/screen-recorder"]');
      return a && /^\/tools\/screen-recorder\/?(?:[?#]|$)/.test(a.getAttribute("href")) ? a : null;
    };
    function warmRecorder(automatic) {
      const conn=navigator.connection;
      if (!navigator.onLine || conn?.saveData || document.hidden ||
        (automatic && /^(slow-2g|2g)$/.test(conn?.effectiveType||""))) return;
      const v=String(window.PAGE_VER||"");
      if (!/^\d{8}[a-z]$/.test(v)||warmedVersion===v) return;
      warmedVersion=v;const query="?v="+encodeURIComponent(v);
      Promise.allSettled(["/tools/screen-recorder","/css/recorder-runtime.css","/js/recorder-runtime.js"].map(async p=>{
        const result=await fetch(p==="/tools/screen-recorder"?p+query:(window.itiAsset?window.itiAsset(p):p+query),{credentials:"same-origin", cache:"default", priority:automatic?"low":"auto"});
        if(!result.ok)throw Error("unavailable");
        await result.arrayBuffer();
      })).then(results=>{if(results.some(r=>r.status==="rejected") && warmedVersion===v)warmedVersion="";});
    }
    const isInDirectory=a=>a?.isConnected && location.pathname.replace(/\/$/,"")==="/tools" &&
      a.closest("#hub-content")?.querySelector(".hub-find") && !document.hidden;
    window.__itiObserveRecorderCard = function(a) {
      observer?.disconnect();clearTimeout(idleTimer);
      if (!isInDirectory(a)||!window.IntersectionObserver||navigator.connection?.saveData) return;
      observer=new IntersectionObserver(entries=>{
        const visible=entries.some(item=>item.target===a&&item.isIntersecting);
        clearTimeout(idleTimer);
        if(visible)idleTimer=setTimeout(()=>{
          const run=()=>{
            const box=a.getBoundingClientRect();
            if(isInDirectory(a) && box.height>0 && box.bottom>0 && box.top<innerHeight)warmRecorder(true);
          };
          if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1100});else run();
        },350);
      });
      observer.observe(a);
    };
    for (const name of ["pointerover","focusin","touchstart"]) document.addEventListener(name,e=>{
      if(e.isTrusted && recorderLink(e))warmRecorder(false);
    },{passive:true});
    document.addEventListener("click", e=>{
      const a=recorderLink(e);
      if (!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download"))return;
      const v=String(window.PAGE_VER||"");
      if (!/^\d{8}[a-z]$/.test(v))return;
      e.preventDefault();
      const url="/tools/screen-recorder?v="+encodeURIComponent(v);
      if(window.App?.go)window.App.go(url);else location.assign(url);
    });
  }

  function nav() {
    return `<nav class="hub-nav" aria-label="主导航">
      <a href="/" data-nav="portal">首页</a>
      <a href="/learn" data-nav="learn">IT 学习</a>
      <a href="/ai" data-nav="ai">AI 学习</a>
      <a href="/interview" data-nav="interview">IT 面试</a>
      <a href="/tools" data-nav="tools">IT 工具</a>
      <a href="/?view=study" data-nav="study">我的学习</a>
    </nav>`;
  }

  const badge = (t,staticMode=false) => `<span aria-hidden="true" class="hub-icon hub-${t.id}">${t.id === "qingjian" && !staticMode ? '<img class="qj-brand" src="/assets/hub/qingjian-1.6.1/brand.png" width="44" height="44" alt="">' : (icon(t.icon) || t.icon)}</span>`;
  const isLocalDetail = id => extraTools.includes(id)||["config-diff","network-toolbox","prompt-generator","ai-selector"].includes(id);
  const ownLabel = t => isLocalDetail(t.id) ? '<small class="iti-origin-self"><i aria-hidden="true">‹/›</i>自研</small>' : "";
  const newLabel = t => {
    const d=window.ITI_RELEASE?.homeToolDebuts?.[t.id];
    return /^\d{4}-\d{2}-\d{2}$/.test(d||"") ? `<small class="tool-new" data-tool-debut="${d}" aria-label="最近七天新增" hidden>NEW</small>` : "";
  };
  const toolLinks = (tools,staticMode=false,isFeatured=false) => tools.map(t =>
    `<a class="hub-tool" href="/tools/${t.id}">${badge(t,staticMode)}
      <span><b>${t.title}${isFeatured ? newLabel(t) : ""}${ownLabel(t)}${t.collection ? `<small>${t.collection}</small>` : ""}${t.win ? `<small>${t.win}下载</small>` : ""}</b>
      <span>${t.description}</span></span>${icon("chevronRight")}</a>`).join("");
  const heading = (title, more, path) => `<div class="hub-heading"><h2>${title}</h2>
    <a href="${path}">${more}${icon("chevronRight")}</a></div>`;
  // Names and task synonyms are small, public metadata. No tool module or bank is loaded here.
  const synonyms={
    "network-toolbox":"网站打不开 网页打不开 网站打开慢 上不了网 断网 连不上 网络卡顿 网络不通 网页很慢 访问慢 子网掩码 网段计算 IP地址 子网规划 端口查询 查端口 端口连通性 443 日志解读 丢包 HAR 网络诊断 三网测速",
    "prompt-generator":"面试 模拟面试 面试练习 技术面试 学习计划 故障分析 排障提示词 写提示词",
    "screen-recorder":"区域录制 屏幕录像 录制视频 录制屏幕 电脑录屏 录声音",
    "video-ratio":"改成竖屏 横屏转竖屏 横转竖 视频裁剪 视频改比例 16:10",
    "text":"文字 字数 统计字数 多少字 计算字数 字节数",
    "timestamp":"时间转换 时间戳转日期 日期转时间戳", "json":"json格式化 json校验 json压缩",
    "config-diff":"配置对比 对比文件 对比文本 比较文件 差异对比", "qingjian":"电脑慢 清理C盘 C盘满 清理磁盘"
  };
  const norm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
  const netIssue=q=>/^(网站|网页|页面|站点|网址|网络|服务).*(进不去|访问不了|无法访问|不能访问|打不开|连不上|不通|很慢|太慢|加载慢|超时|一直转圈)$|^(?:tcp)?(?:端口)?\d{0,5}(?:端口)?(?:不通|没通|连不上|无法连接|连接失败|连接超时)$|^(?:dns|域名)(?:解析)?(?:异常|失败|不通|超时|错误|不了)$|^(?:nginx)?(?:502|504)(?:错误)?$/.test(q);
  // Only allow fixed routes. Never pass user text, hosts or pasted logs into a URL.
  // Index public titles only. Keep the template bodies out of the startup bundles.
  const promptTitles=new Map(([["服务器性能故障分析","linux-performance"],["应用日志故障定位","log-diagnosis"],["上线前检查与回滚预案","release-check"],["代码审查与改进","code-review"],["功能拆解与实现方案","feature-plan"],["API 接口设计","api-design"],["功能测试用例设计","test-cases"],["API 测试与边界","api-test"],["版本回归验收","regression"],["网络连通性分层分析","network-check"],["HTTPS 证书与配置核查","tls-check"],["安全告警初步研判","security-triage"],["慢 SQL 分析","slow-query"],["备份恢复演练方案","backup-restore"],["数据库变更风险评审","schema-change"],["零基础技术学习计划","beginner-roadmap"],["结构化模拟面试","mock-interview"],["技术概念通俗讲解","explain-topic"],["RAG 证据式问答","rag-grounded"],["结构化 JSON 提取","json-output"],["Agent 工具权限与方案评审","agent-boundary"],["事件复盘与技术报告","incident-report"],["项目实施计划","project-plan"],["技术文档与操作手册","technical-doc"],["通用问答","general"],["方案比较","compare"],["通俗讲解","plain"],["改写与润色","rewrite"],["摘要与行动清单","summary"],["翻译与校对","translate"],["客户回复","reply"],["工单整理与交接","ticket"],["故障复盘","postmortem"],["两难选择","decision"],["商品对比","shopping"],["短途行程","travel"],["一周安排","week"],["搬家清单","move"],["活动策划","event"],["会议纪要","minutes"],["写邮件","email"],["工作周报","weekly"],["工作月报","monthly"],["通知公告","notice"],["PPT 大纲","slides"],["简历优化","resume"],["岗位匹配分析","fit"],["面试自我介绍","introduce"],["项目经历梳理","star"],["薪资沟通","salary"],["面试复盘","review"],["短视频脚本","short"],["公众号文章","wechat"],["小红书笔记","xiaohongshu"],["标题与封面文案","headline"],["系列选题规划","series"],["口播稿改写","voice"],["活动海报","poster"],["商品展示图","product"],["视频封面","cover"],["环境场景设计","scene"],["原创角色设定","character"],["知识配图","illustration"],["分镜表","shots"],["运镜设计","camera"],["图片转视频","imagevideo"],["微短剧情节","drama"],["字幕断句","subtitle"],["剪辑方案","editplan"],["Excel 公式","excel"],["数据清洗","clean"],["趋势分析","trend"],["报表设计","dashboard"],["数据透视表","pivot"],["反馈归类","feedback"],["零基础第一课","lesson"],["模拟考试","quiz"],["错题分析","mistakes"],["记忆卡片","flashcard"],["阅读笔记","reading"],["动手实操","practice"]]).map(([title,id])=>[norm(title),[null,"prompt-generator",id,title]]));
  const tasks=[
    [/卸载|卸不干净|卸不掉|软件残留|残留清理|清理残留/,"cleanaway","","净卸 · 软件卸载与残留检查"],
    [/^(写|改|修改|个人|求职)?简历(怎么写|诊断|检查)?$/,"prompt-generator","resume","简历优化"],
    [/^(岗位匹配|jd|招聘要求|职位匹配|人岗匹配)$/,"prompt-generator","fit","岗位匹配分析"],
    [/^(项目经历|项目复盘|项目经验|项目介绍|根据简历提问)$/,"prompt-generator","star","项目经历梳理"],
    [/^(薪资|谈薪|谈工资|薪酬|薪资谈判)$/,"prompt-generator","salary","薪资沟通"],
    [/^excel$/,"prompt-generator","excel","Excel 公式"],
    [/^(磁盘满了?|磁盘空间满了?|磁盘100%|磁盘空间100%|磁盘空间不足|diskfull)$/,"capacity","","估算磁盘剩余时间"],
    [/^(网关超时|网关错误|gatewaytimeout)$/,"network-toolbox","proDiag&kind=http","HTTP 网关故障分析"],
    [/慢sql|sql.*慢|慢查询/,"prompt-generator","slow-query","慢 SQL 分析"],
    [/服务器.*磁盘.*满|磁盘.*快满|日志.*存几天|磁盘告警|磁盘已满/,"capacity","","估算磁盘剩余时间"],
    [/合并.*日志|日志.*排序|按时间.*日志/,"timeline","","合并日志并按时间排序"],
    [/隐藏.*手机|手机.*打码/,"log-redact","","日志脱敏"],
    [/对比.*文件|比较.*文件/,"config-diff","","对比文本文件"],
    [/显卡.*模型|显存.*模型/,"vram","","大模型显存估算"],
    [/每天凌晨|每天早上|定时执行/,"cron","","Cron 表达式"],
    [/工单整理|整理工单|工单交接|交接工单|工单交班/,"prompt-generator","ticket","工单整理与交接"],
    [/客户回复|回复客户/,"prompt-generator","reply","客户回复"],
    [/故障复盘|事故复盘/,"prompt-generator","postmortem","故障复盘","/tools/timeline","合并多份日志"],
    [/周报/,"prompt-generator","weekly","写周报"],
    [/月报/,"prompt-generator","monthly","写月报"],
    [/会议纪要|会议记录|会议总结|huiyijiyao/,"prompt-generator","minutes","会议纪要"],
    [/邮件|写信/,"prompt-generator","email","撰写邮件"],
    [/学习计划|学习安排/,"prompt-generator","beginner-roadmap","制定学习计划"],
    [/简历.*(优化|修改)|优化简历/,"prompt-generator","resume","简历优化"],
    [/自我介绍/,"prompt-generator","introduce","面试自我介绍"],
    [/短视频脚本|视频号脚本/,"prompt-generator","short","短视频脚本"],
    [/比较方案|对比方案|方案对比/,"prompt-generator","compare","方案比较"],
    [/写.*总结|生成.*总结|总结.*故障/,"prompt-generator","summary","摘要与行动清单"],
    [/网页.*打不开|网站.*打不开|上不了网|无法上网|wangzhandabukai/,"network-toolbox","guide","网站打不开"],
    [/^(视频转竖屏|竖屏视频|视频改竖屏|转竖屏|横屏转竖屏|横转竖)$/,"video-ratio","9:16","转为 9:16 竖屏"],
    [/^(视频转横屏|转横屏|竖屏转横屏|竖转横)$/,"video-ratio","16:9","转为 16:9 横屏"],
    [/电脑空间不够|磁盘空间不足|空间不够|系统盘满/,"qingjian","","清鉴 · Windows 维护"],
    [/^录屏$|录(制)?(电脑)?屏幕(视频)?$/,"screen-recorder","","在线录屏"],
    [/三网|多地测速|全国拨测|itdog/,"network-toolbox","carrier","全国三网拨测 · 第三方 ITDOG"],
    [/证书|ssl|tls/,"network-toolbox","proDiag&kind=tls","TLS 证书排查"],
    [/mtr|路由追踪|tracert|traceroute/,"network-toolbox","proDiag&kind=route","路由与 MTR 分析"],
    [/(?:端口|tcp|:\d{1,5}|^(?!50[24])\d{2,5}).*(不通|没通|失败|拒绝|连不上|超时|无法连接|连通性)/,"network-toolbox","proDiag&kind=port","端口连通性排查"],
    [/502|504|网关错误/,"network-toolbox","proDiag&kind=http","HTTP 网关故障分析","/learn?section=workshop&item=nginx","进入 Nginx 502 故障演练"],
    [/^har$|har分析|慢请求|请求瀑布/,"network-toolbox","proHar","HAR 慢请求分析"],
    [/dns解析失败|域名解析失败/,"network-toolbox","logs","DNS 日志解读"],
    [/网页慢|网站慢|网页很慢|访问慢/,"network-toolbox","guide","网页访问慢"],
    [/脱敏|隐藏密钥|去除敏感/,"log-redact","","日志脱敏"],
    [/配置.*(对比|比较|变更|差异|检查)|(对比|比较|检查).*配置|yaml检查/,"config-diff","","配置文件对比"],
    [/时间戳|北京时间|时区转换|unix时间/,"timestamp","","时间戳与北京时间"],
    [/^(?:b站|哔哩哔哩|bilibili)$/,"video-ratio","bili","B站横屏 · 16:9"],
    [/16:10|9:16|16:9|3:4|1:1/,"video-ratio","ratio","视频比例转换"],
    [/录.*(声音|音频|系统声|屏幕)|录屏.*(声|音|麦克风)|试录/,"screen-recorder","","在线录屏 · 录制声音"],
    [/c盘.*(红|满|清理|不足)|电脑.*卡|开机.*慢/,"qingjian","","清鉴 · Windows 维护"],
    [/模拟面试|^面试$|^面试模拟$/,"prompt-generator","mock-interview","模拟面试提示词","/mock","开始模拟面试"],
    [/通用|润色|改写|总结|翻译|方案比较|写作|客户回复|工单整理/,"prompt-generator","general","通用与工作提示词"]
  ];
  const alias={luping:"录屏",pingmuluzhi:"录屏",tishici:"提示词",aitishici:"提示词",rizhituomin:"日志脱敏",shijianchuo:"时间戳",shipinbili:"视频比例",shipinzhuanshuping:"视频转竖屏",peizhiduibi:"配置对比",wangluo:"网络",dingshirenwu:"定时任务",duankou:"端口",jianli:"简历优化",gongdan:"工单整理",wangluogongju:"网络工具",zishu:"字数",rizhi:"日志",tuomin:"脱敏",wangye:"网页",shipin:"视频",zhoubao:"周报",xieyoujian:"写邮件"};
  // Both search boxes use the same fixed destinations. Keep server storage
  // distinct from Windows cleanup, and preserve exact prompt titles.
  const phrases=[
    [/^(写|改|修改|优化)(一下|下)?(我的|个人)?简历$|^简历(要|应该)?(怎么|如何)(写|改|优化)$/,"简历"],
    [/^(岗位|职位|招聘)(要求|描述)(怎么|如何)?(对照|匹配|分析)$|^(对照|匹配)(岗位|职位|招聘)要求$/,"岗位匹配"],
    [/^(项目经验|项目经历)(怎么|如何)(写|说|讲|介绍|整理)$|^(写|整理|梳理)(项目经历|项目经验)$/,"项目经历"],
    [/^面试(后|没过|失败|结束后)?(怎么|如何)?复盘$|^复盘(一下)?面试$/,"面试复盘"],
    [/^面试(官)?(会|可能)?(怎么|如何)?追问(项目|简历)?$|^(项目|简历)(会)?(怎么|如何)被追问$/,"项目追问"],
    [/^(服务器|主机|linux)(的)?(磁盘|硬盘|存储)?(空间|容量)?(不够用?|不足|快满|满|已满)了?(怎么办)?$/,"服务器磁盘满"],
    [/^日志(中|里)?(含有?|有|出现|包含|带有?)?(手机(号|号码)?|电话号码|邮箱|个人信息|敏感信息)(怎么办|怎么处理)?$/,"日志脱敏"],
    [/^((美化|排版|格式化)(一下)?sql|sql(语句)?(美化|排版|格式化))$/,"sql格式化"],
    [/^(测试|验证)?(正则(表达式)?|regex)(匹配|测试|调试|验证)?$/,"正则"],
    [/^(yml|yaml)(转(换成|成|为)?json)?$/,"yaml转json"],
    [/^json转(换成|成|为)?ya?ml$/,"json转yaml"],
    [/^录(制)?(一?个|一?段)?(操作|演示|教学|教程|屏幕)视频$/,"录屏"],
    [/^(项目|产品|操作)?演示(视频)?(提纲|大纲|计划|步骤|脚本)$/,"录制演示"]
  ];
  const lookup=term=>{
    const q=norm(term);
    if(Object.hasOwn(alias,q))return alias[q];
    if(promptTitles.has(q))return q;
    const short=q.replace(/^(请问|请帮我|帮我|我想|我要|如何|怎么)/,"").replace(/[?。!]+$/,"");
    return phrases.find(([re])=>re.test(short))?.[1]||q;
  };
  const intent=term=>{
    const q=lookup(term);
    if(!q)return;
    const title=promptTitles.get(q);
    if(title)return title[2]==="postmortem"?[...title,"/tools/timeline","合并多份日志"]:title;
    return tasks.find(r=>r[0].test(q));
  };
  function portOf(raw){
    const q=String(raw).normalize("NFKC").toLowerCase();
    const stripped=q.replace(/\[[\da-f:.]+\]/g," ").replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g," ").replace(/\bipv[46]\b/g," ");
    if(/::|(?:[\da-f]+:){2}/.test(stripped))return 0;
    const hits=[...stripped.matchAll(/(?:^|[^\d.])(\d+)(?![\d.])/g)].map(m=>Number(m[1]));
    return hits.length===1&&hits[0]>0&&hits[0]<65536?hits[0]:0;
  }
  // Shared, public destinations only. Never append tool input to a link.
  const kits=[
    ["career","求职准备","简历、项目与面试追问","fileText"],
    ["incident","排查故障","分析、演练与复盘","link"],
    ["dev","开发测试","SQL、正则与数据转换","layers"],
    ["media","录制演示","试录、剪辑与发布","monitor"]
  ];
  function routes(term){
    const q=lookup(term),hit=intent(q),result=[];
    if(!q)return result;
    const add=(path,label)=>result.push([path,label]);
    const kit=i=>add("/tools?kit="+kits[i][0],kits[i][1]);
    const lab=(id,label)=>add("/learn?section=workshop&item="+id,label);
    if(/^(模拟面试|面试模拟|面试|mock)$/.test(q))add("/mock","开始模拟面试");
    else if(/^(面试题|题库|刷题)$/.test(q))add("/questions","浏览面试题库");
    else if(/^(jd|招聘要求)$/.test(q))add("/ai?view=career&tool=jd","分析 AI 岗位招聘要求");
    else if(/^(redis|redis超时|redis慢)$/.test(q))lab("redis","缓存延迟演练");
    else if(q==="mysql")lab("sql","慢 SQL 演练");
    else if(/^cpu.*(高|满|100%|飙升)/.test(q))lab("cpu","CPU 使用率突增演练");
    else if(/^(求职准备|简历诊断|根据简历提问|项目追问|求职|项目复盘)$/.test(q))kit(0);
    else if(/^(排查故障|排障|故障报告|故障复盘报告)$/.test(q))kit(1);
    else if(/^(sql格式化|格式化sql|sql|正则表达式|正则|regex|yaml|yaml转json|json转yaml|开发测试)$/.test(q)){
      const mode=/正则|regex/.test(q)?"regex":q==="json转yaml"?"json":q.includes("yaml")?"yaml":"sql";
      add("/tools?kit=dev&mode="+mode,({regex:"正则测试",yaml:"YAML 转 JSON",json:"JSON 转 YAML",sql:"SQL 格式化"})[mode]);
    }
    else if(/^(录制演示|项目演示)$/.test(q))kit(3);
    else if(/^视频压缩$/.test(q))add("/tools/video-ratio","仅支持调整比例，暂不支持指定压缩大小");
    else if(["resume","star","fit","review","introduce","salary"].includes(hit?.[2]))kit(0);
    const related=[
      [/502|504|网关错误|网关超时/,"nginx",763,"网关故障"],
      [/磁盘.*(满|100%|不足|告警)|diskfull/,"disk",375,"磁盘空间"],
      [/慢sql|sql.*慢|慢查询/,"sql",35,"慢 SQL"]
    ].find(([re])=>re.test(q));
    if(related&&["network-toolbox","capacity","qingjian","prompt-generator"].includes(hit?.[1])){
      const [,id,n,label]=related;
      lab(id,label+"演练");
      add("/tools?kit=incident&case="+id,"写故障复盘");
      add("/question/"+n,"练一道面试题");
      if(id==="disk"&&!/服务器|日志/.test(q))add("/tools/qingjian","Windows 电脑清理");
    }else if(!result.length&&hit?.[4])add(hit[4],hit[5]);
    return result;
  }
  const taskName=(t,q)=>intent(q)?.[1]===t.id?intent(q)[3]:t.title;
  const matches=(t,term)=>{
    const q=lookup(term),hit=intent(q);
    if(hit)return hit[1]===t.id;
    const parts=[t.id,t.title,t.description,t.keys,t.group,synonyms[t.id]].map(norm);
    return (t.id==="network-toolbox"&&netIssue(q))||parts.some(v=>v.includes(q))||
      (/\s/.test(term.trim())&&term.trim().split(/\s+/).every(k=>parts.some(v=>v.includes(norm(k)))));
  };
  const toolURL=(t,q)=>{
    const term=lookup(q),hit=intent(q);
    let pane=hit?.[1]===t.id?hit[2]:"";
    if(pane==="ratio")pane=term.match(/16:10|9:16|16:9|3:4|1:1/)[0];
    if(pane==="general"&&!promptTitles.has(term))pane=/客户|工单/.test(term)?"reply":/翻译/.test(term)?"translate":/润色|改写/.test(term)?"rewrite":/总结/.test(term)?"summary":/比较/.test(term)?"compare":"general";
    if(pane.endsWith("kind=port")){
      const n=portOf(q);if(n>0&&n<65536)pane+="&port="+n;
    }
    if(t.id==="network-toolbox"&&!pane){
      if(/掩码|网段计算|^cidr$/.test(term))pane="addr";
      else if(netIssue(term)||/打不开|上不了网|断网|网站打开慢|不通|连不上/.test(term))pane="guide";
      else if(/端口|^443$/.test(term))pane="ports";
      else if(term==="vlsm")pane="proPlan";
    }
    if(!pane&&t.id==="prompt-generator"&&term.includes("面试"))pane="mock-interview";
    return "/tools/"+t.id+(pane?"?open="+pane:"");
  };

  function chromeMarkup(){return '<button class="icon-btn menu-toggle" id="menu-toggle" aria-label="打开菜单" aria-controls="sidebar" hidden></button><a class="brand" href="/" aria-label="IT智汇首页"><span class="logo" aria-hidden="true">IT</span> IT智汇</a>'+nav()+'<div class="topbar-actions"><button class="icon-btn" id="theme-btn" type="button" aria-label="外观主题"></button></div>';}
  function rolesMarkup(roles){return roles.map(({label,pos,count,icon:ic})=>`<a href="/position/${pos.id}">${icon(ic)}<b>${esc(label)}</b><span>${count} 题</span></a>`).join("");}
  function homeMarkup(roles=[],staticMode=false) {
    return `<div id="hub-content"${staticMode?' data-iti-first="1"':''}>
      <header class="hub-home-title"><h1>学会一项技术，胜任一个岗位</h1><p>选岗位，跟着路线练实战，再用模拟面试检验所学。</p></header>
      <form id="hub-search" role="search" action="/questions">
        ${icon("search")}
        <input type="search" name="q" aria-label="搜岗位、教程、实验、面试题或工具" placeholder="搜岗位、教程、实验、面试题或工具" autocomplete="off" maxlength="100" required>
        <button type="submit">搜索</button>
        <div id="hub-results" hidden></div>
      </form>
      <div class="hub-entries hub-three">
        <a class="hub-entry hub-learn" href="/learn"><h2>IT 学习</h2>
          <p>招聘导向的岗位路线与实战练习</p><span>按岗位学习${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-aistudy" data-ai-home-entry href="/ai"><h2>AI 学习</h2>
          <p>入门短课、互动实验与实战</p><span>从零学 AI${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-interview" href="/interview"><h2>IT 面试</h2>
          <p>岗位题单、刷题练习与模拟面试</p><span>准备面试${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-tools-entry" href="/tools"><h2>IT 工具</h2>
          <p>网络排查、代码预览与录屏</p><span>打开工具箱${icon("chevronRight")}</span></a>
      </div>
      ${staticMode?'<!-- ITI_STATIC_REST_STYLE -->':''}${LearningHub.homePanels(staticMode)}
      <section>${heading("岗位学习路线", "全部学习路线", "/learn")}
        <div class="learn-home-paths">${[
          ["devops","layers","运维 / DevOps"],["java","database","Java 后端"],["frontend","monitor","Web 前端"],
          ["ai","sparkles","AI 大模型应用"],["dba","database","数据库 / DBA"],["testing","check","测试开发"],
          ["llm-support","sparkles","大模型技术支持"],["bigdata-support","layers","大数据技术支持"],["ai-annotation","check","AI 数据标注"]
        ].map(([id,ic,label])=>'<a href="/learn?role='+id+'">'+icon(ic)+label+icon("chevronRight")+'</a>').join("")}</div>
      </section>
      <details id="hub-positions"${roles.length?"":" hidden"}><summary>按岗位直接练题</summary><a href="/position">全部岗位题单 →</a>
        <div class="hub-roles">${rolesMarkup(roles)}</div>
      </details>
      <section>${heading("特色工具", "全部工具", "/tools")}
        <div class="hub-tools featured-tools">${toolLinks(featured,staticMode,true)}</div>
      </section>
      ${LearningHub.updates()}
    </div>`;
  }
  function home(getRoles) {
    const first=$("#hub-content[data-iti-first]");
    if(first&&document.documentElement.classList.contains("iti-shell-home")){first.removeAttribute("data-iti-first");for(const node of first.querySelectorAll("[data-iti-icon]")){const mark=icon(node.dataset.itiIcon);if(mark)node.outerHTML=mark;}const image=$(".hub-qingjian",first);if(image)image.innerHTML='<img class="qj-brand" src="/assets/hub/qingjian-1.6.1/brand.png" width="44" height="44" loading="lazy" alt="">';}
    else setMain(homeMarkup((window.Services?.fuse||window.ITIHomeData)?getRoles():[]));
    updateFeaturedBadges();
    LearningHub.bindUpdateTheme();
    bindSearch();
    const lead=$("#hub-content .hub-home-title p");
    if(lead)lead.innerHTML='<span class="wj-short"><a href="/learn">选岗位</a><a href="/learn?section=sprint">面试冲刺</a><a href="/ai">从零学 AI</a><a href="/learn?section=workshop">排查故障</a></span>';

    refresh(getRoles);
  }

  // Only a user's explicit expansion may load the optional region module and its API.
  function visitEntry() {
    return `<details id="site-visits" class="card" style="margin-top:16px;padding:12px 16px;scroll-margin-top:calc(var(--topbar-h) + 12px)">
      <summary style="cursor:pointer;padding-block:8px;color:var(--text);line-height:1.6">
        <b>全站访问分布</b> <span data-map-action style="color:var(--sub)">· 查看地图</span>
      </summary>
      <div data-visit-body><p role="status" style="color:var(--sub)">地图仅在展开时加载。</p></div>
    </details>`;
  }

  function visitModule() {
    if (window.VisitRegions) return Promise.resolve(window.VisitRegions);
    if (!window.__itiVisitRegionRequest) {
      window.__itiVisitRegionRequest = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = window.itiAsset?window.itiAsset("/js/visit-regions.js"):"/js/visit-regions.js?v=" + encodeURIComponent(window.PAGE_VER || "1");
        script.async = true;
        const finish = err => {
          clearTimeout(timer);
          script.remove();
          if (!err && window.VisitRegions) resolve(window.VisitRegions);
          else reject(err || new Error("地图模块未就绪"));
        };
        const timer = setTimeout(() => finish(new Error("地图模块加载超时")), 15000);
        script.onload = () => finish();
        script.onerror = () => finish(new Error("地图模块加载失败"));
        document.head.append(script);
      }).finally(() => { window.__itiVisitRegionRequest = null; });
    }
    return window.__itiVisitRegionRequest;
  }

  function bindVisitEntry() {
    const details = $("#site-visits");
    if (!details) return;
    const summary = $("summary", details), body = $("[data-visit-body]", details);
    const action = $("[data-map-action]", details);
    let loading = false;
    async function openMap() {
      if (!details.open || body.querySelector(".visit-regions") || loading) return;
      loading = true;
      body.innerHTML = '<p role="status" style="color:var(--sub)">正在加载全站访问地图…</p>';
      try {
        const module = await visitModule();
        if (details.isConnected && details.open) module.mount(body);
      } catch (_) {
        if (!details.isConnected) return;
        body.innerHTML = '<p role="status" style="color:var(--sub)">地图暂时无法加载。<button type="button" class="btn btn-sm" data-visit-retry>重试</button></p>';
        $("[data-visit-retry]", body).onclick = openMap;
      } finally { loading = false; }
    }
    details.addEventListener("toggle", () => {
      action.textContent = details.open ? "· 收起地图" : "· 查看地图";
      if (details.open) openMap();
    });
    // A click in recent updates explicitly requests the same map, without route reload or hash changes.
    $('a[href="#site-visits"]')?.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      details.open = true;
      summary.focus({ preventScroll: true });
      details.scrollIntoView({ block: "start" });
      openMap();
    });
  }

  function refresh(getRoles) {
    LearningHub.refresh();
    const section = $("#hub-positions");
    if (!section || (!window.Services?.fuse&&!window.ITIHomeData)) return;
    const roles = getRoles();
    section.hidden = !roles.length;
    const grid=$(".hub-roles",section),markup=rolesMarkup(roles);if(grid.innerHTML!==markup)grid.innerHTML=markup;
    const input = $("#hub-search input");
    if (input === document.activeElement) input.oninput();
  }

  function bindSearch() {
    const form = $("#hub-search"), input = $("input", form), box = $("#hub-results");
    let timer;
    const close = () => { clearTimeout(timer); box.hidden = true; };
    const row = (kind, href, label) => `<a href="${href}"><small>${kind}</small><span>${esc(label)}</span></a>`;
    let suggestionIndex=null,suggestionRequest=null;
    const actions=[
      ['动手实验 实验题 实操题','动手实验','/questions?lab=1'],
      ['片段还原 代码填空','片段还原','/questions?lab=code'],
      ['案例辨析 案例对比','案例辨析','/questions?lab=case'],
      ['面试实录 云运维面试实录 运维实录','云运维面试实录','/practice/interviews'],
      ['故障演练 企业故障 排查故障','故障演练','/learn?section=workshop'],
      ['冲刺 面试冲刺 明天面试 临时抱佛脚','面试冲刺','/learn?section=sprint'],
      ['项目实操 AI项目实战','AI 项目实操','/learn?section=projects'],
      ['能力报告 练习报告','练习报告','/learn?section=report'],
      ['AI选型 AI工具选型 AI工具推荐 选AI 大模型对比','AI 工具选型助手','/tools/ai-selector'],
      ['模拟面试 面试模拟 mock','模拟面试','/mock'],['刷题计划 备考计划','岗位刷题计划','/roadmap'],
      ['错题 复习','错题重练','/review'],['面试题库 题库','面试题库','/questions'],
      ['我的学习 进度','我的学习','/?view=study'],['学习 学习路线 岗位路线 IT学习','岗位学习路线','/learn'],
      ['教程 技术教程','技术教程','/docs'],['实战练习','实战练习','/learn?section=practice'],
      ['AI学习 AI入门 零基础AI','AI 入门','/ai'],['AI面试','AI 面试','/ai?view=interview'],
      ['AI就业指南 就业指南 职业发展 转行 转型','AI 就业指南','/ai?view=career'],
      ['招聘趋势 招聘数据','国内 AI 招聘趋势','/ai?view=career&tool=market'],
      ['JD 求职助手','分析招聘要求','/ai?view=career&tool=jd'],['AI实战','AI 项目实战','/ai?view=project'],
      ['实验室 AI实验室','AI 实验室','/ai?view=labs'],['工具 IT工具 工具箱','全部工具','/tools']
    ];
    const labs=[
      ['RAG 知识库 检索 文档问答','知识库检索与拒答','local-rag'],
      ['Agent 智能体 MCP 工具调用','智能体与工具调用','agent-mcp'],
      ['GPU 模型部署 显存 KV缓存','显存与缓存估算','llm-kv'],
      ['工单 大模型技术支持 API 429 排障','接口故障排查','support-diagnosis'],
      ['模型评测 准确率 召回率','评测指标','eval-metrics'],
      ['Docker 容器','新容器启动后无法访问应用','/learn?lab=docker'],
      ['Linux 磁盘','删除文件后磁盘仍满','/learn?lab=linux'],
      ['Kubernetes K8s Pod','Pod 一直等待','/learn?lab=k8s'],['SQL MySQL','订单查询突然变慢','/learn?lab=sql']
    ];
    const quick=[['rag','ai/mid/ai-rag','RAG 知识库问答'],['docker','devops/basic/devops-basic-1','容器与 Docker 基础'],['大模型技术支持','ai-support/basic/api-ticket','大模型 API 支持']];
    const exactAction=q=>actions.find(([aliases])=>aliases.split(' ').some(x=>norm(x)===norm(q)));
    let reading;
    const incidents=[
      [/nginx.*(502|报错)|^502$|网关错误/,'nginx','网关返回 502'],
      [/pod.*(pending|等待|调度失败)|k8s调度/,'pod','Pod 一直 Pending'],
      [/磁盘.*(满|空间不足)|磁盘告警|diskfull/,'disk','磁盘空间耗尽'],
      [/显存.*(不足|满|溢出)|gpuoom|cudaoutofmemory/,'gpu','显存不足'],
      [/cpu.*(高|满|飙升)/,'cpu','CPU 使用率突增'],
      [/内存.*(高|不足|泄漏|满)/,'memory','服务内存持续增长'],
      [/慢sql|sql.*慢|慢查询/,'sql','慢查询'],
      [/redis.*(慢|超时)/,'redis','缓存延迟'],
      [/接口.*限流|(?:api)?429/,'limit','API 限流'],
      [/rag.*(幻觉|答错|引用)/,'rag','知识库引用错误']
    ];
    const recentKey="iti_chosen_topics_v1";
    const topics=new Map([...actions.map(([,t,p])=>[p,t]),...incidents.map(([,id,t])=>["/learn?section=workshop&item="+id,t]),...LearningHub.routes.map(p=>["/learn?role="+p.id,p.name]),...catalog.map(t=>["/tools/"+t.id,t.title])]);
    function recent(){try{return JSON.parse(localStorage.getItem(recentKey)||"[]").filter(k=>topics.has(k)).slice(0,4)}catch(_){return []}}
    box.addEventListener("click",e=>{
      if(e.target.closest("[data-forget]")){try{localStorage.removeItem(recentKey)}catch(_){}close();input.focus();return}
      const url=e.target.closest("a")?.getAttribute("href");
      if(!url)return;
      const key=topics.has(url)?url:url.split("?")[0];
      if(topics.has(key))try{localStorage.setItem(recentKey,JSON.stringify([key,...recent().filter(x=>x!==key)].slice(0,4)))}catch(_){}
    });
    const directUtility=hit=>hit&&["capacity","log-redact","screen-recorder"].includes(hit[1]);
    function discovery(value){
      const q=norm(value),results=[],seen=new Set();
      function add(type,path,label){
        if(!seen.has(path)){results.push(row(type,path,label));seen.add(path);}
      }
      const direct=exactAction(value);
      const hit=intent(q),related=routes(value);
      if(directUtility(hit))add("工具",toolURL({id:hit[1]},value),hit[3]);
      const lead=hit?.[1]==="prompt-generator"&&hit[2]&&!/^(模拟面试|面试|面试模拟|jd|招聘要求|简历诊断|项目复盘|根据简历提问)$/.test(q);
      const template=()=>add("提示词",toolURL({id:"prompt-generator"},value),hit[3]);
      if(lead)template();
      for(const [path,label] of related)add("相关",path,label);
      if(!lead&&hit?.[1]==="prompt-generator"&&hit[2])template();
      for(const [pattern,id,label] of incidents)if(pattern.test(q))add("演练","/learn?section=workshop&item="+id,label);
      if(netIssue(q)){
        const logs=/dns|域名/.test(q);
        add("工具",toolURL({id:"network-toolbox"},value),logs?"解读域名解析结果":intent(q)?.[3]||"按现象排查网络故障");
      }
      if(direct)add('功能',direct[2],direct[1]);
      for(const p of LearningHub.routes.filter(p=>norm(p.name).includes(q)||norm(p.id)===q||p.skills.some(x=>norm(x)===q)).slice(0,2))
        add('路线','/learn?role='+p.id,p.name);
      const docs=window.ITIDocsCatalog?.dirs||window.DOCS?.dirs;
      for(const [tag,slug,title] of quick)if(tag===q)add('教程','/docs/'+slug,title);
      if(docs){
        const hits=[];
        for(const d of docs)for(const l of d.levels)for(const c of l.chapters){
          const title=norm(c.title);
          const score=title===q?4:title.startsWith(q)?3:title.includes(q)?2:c.terms?.some(x=>norm(x)===q)?1:0;
          if(score&&(c.hasBody||c.body))hits.push({score,path:'/docs/'+d.id+'/'+l.id+'/'+c.id,title:c.title});
        }
        for(const c of hits.sort((a,b)=>b.score-a.score).slice(0,3))add('教程',c.path,c.title);
      }
      for(const [keys,title,id] of labs.filter(([s])=>norm(s).includes(q)).slice(0,2))
        add('实战',id.startsWith('/')?id:'/ai?view=lab&experiment='+id,title);
      for(const [keys,title,url] of actions.filter(([s])=>norm(s).includes(q)).slice(0,2))add('功能',url,title);
      return results;
    }
    function suggestionsData(){
      if(suggestionIndex)return Promise.resolve(suggestionIndex);
      if(!suggestionRequest)suggestionRequest=Promise.all([U.loadScript("Fuse","/vendor/fuse.min.js"),U.loadScript("Search","/js/search.js"),U.loadScript("ITISuggestData","/js/docs/lazy-suggest.js")]).then(()=>{
        const data=window.ITISuggestData;suggestionIndex={positions:data.positions,questions:new Map(data.questions.map(q=>[q.id,q])),fuse:Search.lazy?Search.lazy(data.questions):Search.build(data.questions)};return suggestionIndex;
      }).finally(()=>{suggestionRequest=null;});
      return suggestionRequest;
    }
    function suggest(allowLoad=true) {
      const value = input.value.trim(), term = value.toLowerCase();
      if (!term) return close();
      const hit=intent(term);
      const list = discovery(value).concat(catalog.filter(t=>matches(t,term)&&!directUtility(hit)&&!(t.id==="prompt-generator"&&hit?.[2])&&!(t.id==="network-toolbox"&&netIssue(norm(term)))).sort((a,b)=>Number(b.id===term)-Number(a.id===term)).slice(0, 5)
        .map(t => row("工具", toolURL(t,term), taskName(t,term))));
      if(allowLoad&&!window.ITIDocsCatalog&&!window.DOCS?.dirs&&!reading){
        reading=U.loadScript("ITIDocsCatalog","/js/docs/lazy-catalog.js").then(()=>{
          if(input.isConnected&&input.value.trim()&&document.activeElement===input)suggest(false);
        }).catch(()=>{reading=null;});
      }
      if (window.Services?.fuse) {
        const positions = Services.positions.filter(p => !Services.isHiddenPosition(p) &&
          Services.posFullName(p).toLowerCase().includes(term)).slice(0, 2);
        for (const p of positions) list.push(row("岗位", "/position/" + p.id, Services.posFullName(p)));
        const published = new Map(Services.published().map(q => [q.id, q]));
        let count = 0;
        for (const [id] of Search.run(Services.fuse, value)) {
          const q = published.get(id);
          if (!q) continue;
          list.push(row("面试题", "/question/" + q.id, q.title));
          if (++count === 4) break;
        }
      }
      else if(suggestionIndex){
        for(const p of suggestionIndex.positions.filter(p=>p.name.toLowerCase().includes(term)).slice(0,2))list.push(row("岗位","/position/"+p.id,p.name));
        let count=0;for(const [id] of Search.run(suggestionIndex.fuse,value)){const q=suggestionIndex.questions.get(id);if(q)list.push(row("面试题","/question/"+q.id,q.title));if(q&&++count===4)break;}
      }else if(allowLoad&&window.__ITI_PUBLIC_LIGHT_SHELL__){
        list.push('<div role="status" class="muted" style="font-size:12px;padding:8px">正在准备公开题目与岗位建议；可直接进入完整搜索。</div>');
        suggestionsData().then(()=>{if(input.isConnected&&input.value.trim()===value&&document.activeElement===input)suggest(false);}).catch(()=>{if(input.isConnected&&input.value.trim()===value)suggest(false);});
      }
      list.push(row("题库", "/questions?q=" + encodeURIComponent(value), `搜索“${value}”的全部面试题`));
      box.innerHTML = list.join("");
      box.hidden = false;
    }
    input.oninput = input.onfocus = () => {
      close();
      if (input.value.trim()) timer = setTimeout(suggest, 150);
      else if(recent().length){
        box.innerHTML=recent().map(k=>row("最近",k,topics.get(k))).join("")+'<button type="button" class="btn btn-sm" data-forget>清除本机最近选择</button>';
        box.hidden=false;
      }
    };
    form.onfocusout = e => { if (!form.contains(e.relatedTarget)) close(); };
    form.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === "Escape") { input.focus(); close(); e.preventDefault(); }
      if (box.hidden || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const items = [input, ...$$("a,button", box)];
      items[(items.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      suggest(true);
      const results = $$("a", box);
      clearTimeout(timer);
      const value=input.value.trim(),q=norm(value);
      const direct=exactAction(value),tool=catalog.find(t=>norm(t.title)===q||t.id===q);
      const first=routes(q)[0];
      const hit=intent(q);
      if(directUtility(hit)&&results[0]?.getAttribute("href")===toolURL({id:hit[1]},value)){results[0].click();return;}
      if(first&&!promptTitles.has(q)&&!tool&&(!intent(q)?.[2]||/^(根据简历提问|简历诊断|项目复盘)$/.test(q))&&!direct&&results[0]?.getAttribute("href")===first[0]){results[0].click();return;}
      if(promptTitles.has(q)||intent(q)?.[1]==="prompt-generator"&&!direct&&results[0]?.getAttribute("href")===toolURL({id:"prompt-generator"},value)){
        const next=toolURL({id:"prompt-generator"},value);
        if(window.App?.go)App.go(next);else location.assign(next);
        return;
      }
      if(direct||tool){
        const next=direct?direct[2]:toolURL(tool,value);
        if(window.App?.go)App.go(next);else location.assign(next);
        return;
      }
      if(results.length>1){box.hidden=false;box.scrollTop=0;return;}
      if(!window.ITIDocsCatalog&&!window.DOCS?.dirs||(!window.Services?.fuse&&!suggestionIndex)){suggest();return;}
      results[0]?.click();
    };
  }

  let lastDirectory=null;
    const pinKey="iti_tool_pins_v1",recentKey="iti_tools_recent_v1";
  const validIds=(items)=>Array.isArray(items)?[...new Set(items.filter(id=>catalog.some(t=>t.id===id)))]:[];
  function readIds(k){try{return validIds(JSON.parse(localStorage.getItem(k)))}catch{return []}}
  function saveIds(k,a){try{localStorage.setItem(k,JSON.stringify(validIds(a)));if(k===pinKey)window.Account?.learningChanged();return true}catch{return false}}
  function bindPin(id,work){
    const b=document.createElement("button");b.className="tool-pin";b.type="button";work.previousElementSibling.append(b);
    function paint(){const yes=readIds(pinKey).includes(id);b.setAttribute("aria-pressed",String(yes));b.textContent=yes?"★ 已收藏":"☆ 收藏工具"}
    b.onclick=()=>{const ids=readIds(pinKey);if(saveIds(pinKey,ids.includes(id)?ids.filter(i=>i!==id):[id,...ids]))paint();else b.textContent="未能保存收藏"};
    paint();b.redraw=paint;
    try{if(localStorage.getItem("iti_tools_history_off")!=="1")saveIds(recentKey,validIds([id,...readIds(recentKey)]).slice(0,4))}catch{}
  }
  function bindShelf(){
    const shelf=$("#tool-shelf");
    const row=(title,ids)=>ids.length?'<div><b>'+title+'</b>'+ids.map(i=>'<a href="/tools/'+i+'">'+catalog.find(t=>t.id===i).title+'</a>').join("")+'</div>':"";
    function paint(){
      let off=false;try{off=localStorage.getItem("iti_tools_history_off")==="1"}catch{}
      const recent=readIds(recentKey),pins=readIds(pinKey);
      shelf.innerHTML=row("我的收藏",pins)+(!off?row("最近打开",recent):"")+
         '<details class="ts-hint"><summary>管理使用记录</summary>收藏登录后同步。最近打开仅在本机记录工具名。<button type="button">'+(off?"开启记录":"清除并关闭最近记录")+'</button></details>';
      $("button",shelf).onclick=()=>{try{localStorage.removeItem(recentKey);localStorage.setItem("iti_tools_history_off",off?"0":"1");paint()}catch{$("button",shelf).textContent="本机不允许保存"}};
    }
    shelf.redraw=paint;paint();
  }
  if(window.addEventListener)for(const ev of ["iti:practice-merged","storage","pageshow"])window.addEventListener(ev,()=>{
    $("#tool-shelf")?.redraw?.();$(".tool-pin")?.redraw?.();
  });

  function directory() {
    const kit=kits.find(k=>k[0]===new URLSearchParams(location.search).get("kit"));
    if(kit){
      document.title=kit[1]+" · IT工具 · IT智汇";
      setMain(`<div id="hub-content"><nav class="hub-crumb"><a href="/tools">全部工具</a> / ${kit[1]}</nav><div id="kit-box" role="region" aria-label="${kit[1]}">正在打开…</div></div>`);
      const box=$("#kit-box");
      async function open(){
        try{await Promise.all([toolStyle("/css/tool-kits.css"),U.loadScript("ITKits","/js/tool-kits.js")]);
          if(box.isConnected)window.ITKits.mount(box,kit[0]);
        }catch{box.innerHTML='<button class="btn" type="button">未能打开，重新加载</button>';box.firstChild.onclick=open}
      }
      open();return;
    }
    setMain(`<div id="hub-content">
      <div class="hub-head"><h1>IT 工具</h1>
        <label class="hub-find">${icon("search")}<input type="search" placeholder="搜工具或问题，如简历、磁盘满、JSON" maxlength="100" aria-label="搜索工具"></label>
      </div>
      <nav class="tool-start" aria-label="按任务进入">${kits.map(([key,name,sub,ic])=>`<a href="/tools?kit=${key}">${icon(ic)}<span><b>${name}</b><small>${sub}</small></span></a>`).join("")}</nav>
      <div class="hub-filters" role="group" aria-label="工具分类">
        ${["全部", ...groups.map(t=>t[0])].map(name =>
          `<button type="button" aria-pressed="${name === "全部"}">${name}</button>`).join("")}
      </div>
      <div class="ti-quick" aria-label="常用搜索"></div><div id="tool-shelf"></div><p class="tool-feedback" role="status" hidden></p><div class="tools-by-task" aria-live="polite"></div>
    </div>`);
    const input = $(".hub-find input"), list = $(".tools-by-task"), filters = $$(".hub-filters button");
    const status=$(".tool-feedback");
    bindShelf();
    const quick=$(".ti-quick");
    function hints(term,found){
      quick.replaceChildren();
      const list=term&&found?[]:term?["日志脱敏","视频转竖屏","网站打不开","通用提示词"]:["简历","模拟面试","端口不通","日志脱敏"];
      quick.hidden=!list.length||(!term&&filters[0].getAttribute("aria-pressed")!=="true");
      if(quick.hidden)return;
      quick.append(term?"试试":"常用");
      for(const q of list){
        const b=document.createElement("button");b.type="button";b.textContent=q;
        b.onclick=()=>{input.value=q;choose(filters[0]);input.focus()};quick.append(b);
      }
    }
    function draw() {
      const active=filters.find(b=>b.getAttribute("aria-pressed")==="true"), term=input.value.trim();
      const found=catalog.filter(t=>matches(t,term)).sort((a,b)=>Number(b.id===norm(term))-Number(a.id===norm(term)));
      const related=routes(term);
      $(".tool-start").hidden=!!term||active!==filters[0];
      hints(term,found.length+related.length);
      const subset=found.filter(t=>active===filters[0]||t.group===active.textContent);
      const visible=subset.length?subset:found;
      status.textContent=term&&found.length&&!subset.length?"本分类没有匹配，已显示其他分类的结果。":"";
      status.hidden=!status.textContent;
      const renderLink=t=>toolLinks([{...t,title:t.id==="software"?"全部分类":taskName(t,term),description:t.id==="prompt-generator"&&intent(term)?"填写资料，复制提示词到常用 AI":t.description}]).replace('href="/tools/'+t.id+'"','href="'+toolURL(t,term)+'"');
      const available=new Map(visible.map(t=>[t.id,t]));
      list.innerHTML=groups.map(([name,...ids])=>{
        const rows=ids.filter(id=>available.has(id));
        if(!rows.length)return "";
        const items=rows.map(id=>{
          if(available.has("url")&&available.has("base64")){
            if(id==="url")return "";
            if(id==="base64")return '<div class="tool-codecs"><b>文本与网址编解码</b><div><a href="/tools/base64">Base64 编解码</a><a href="/tools/url">URL 编解码</a></div></div>';
          }
          return renderLink(available.get(id));
        });
        return '<section class="tool-group"><h2>'+name+'</h2><div class="hub-tools">'+items.join("")+'</div></section>';
      }).join("")||'<p>没有匹配的工具。换个关键词，或<button type="button" class="btn btn-sm">重置筛选</button></p>';
      if(!visible.length){
        if(related.length)list.replaceChildren();
        else $("button",list).onclick=()=>{input.value="";filters[0].click();input.focus();};
      }
      if(related.length){
        const primary=related[0][0].startsWith("/tools?kit=dev")||/^(模拟面试|面试|面试模拟|jd|招聘要求|根据简历提问|简历诊断|项目复盘)$/.test(norm(term));
        list.insertAdjacentHTML(primary?"afterbegin":"beforeend",'<div class="tool-other">'+related.map(([url,label])=>'<a href="'+esc(url)+'">'+esc(label)+' →</a>').join("")+'</div>');
      }
      $("#tool-shelf").hidden=!!term||active!==filters[0];
      window.__itiObserveRecorderCard?.(list.querySelector('a[href="/tools/screen-recorder"]'));
    }
    function choose(b){filters.forEach(item=>item.setAttribute("aria-pressed",String(item===b)));draw();}
    input.oninput=draw;
    input.onkeydown=e=>{
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==="Escape"){input.value="";choose(filters[0]);return}
      if(e.key==="Enter"&&input.value.trim()){
        const first=$("a",list);
        if(first){e.preventDefault();first.click()}
      }
    };
    filters.forEach(b=>b.onclick=()=>choose(b));
    // Use only this tab's history entry for a search, never log data or tool content.
    list.addEventListener("click",e=>{
      const link=e.target.closest('a[href]');if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      lastDirectory={group:filters.findIndex(b=>b.getAttribute("aria-pressed")==="true"),term:input.value,top:scrollY,path:link.pathname+link.search};
      try{history.replaceState({...history.state,itiToolList:lastDirectory},"");}catch{}
    },true);
    const saved=history.state?.itiToolList||lastDirectory;
    lastDirectory=null;
    if(saved&&typeof saved.term==="string"&&filters[saved.group]){
      input.value=saved.term.slice(0,100);choose(filters[saved.group]);
      // Restore keyboard focus now. A delayed focus can steal the first
      // keystroke from someone already editing the restored search field.
      const previousLink=$$("a",list).find(a=>a.pathname+a.search===saved.path);
      previousLink?.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(list.isConnected&&document.activeElement===previousLink)
          window.scrollTo(0,Math.max(0,Number(saved.top)||0));
      });
    }else draw();
  }

  // Only the selected tool requests its own first-party resources. Never prefetch
  // configuration text, subnet inputs or the tool itself in the directory.
  const detailStyles=new Map();
  function toolStyle(path) {
    const url=window.itiAsset ? window.itiAsset(path) : path;
    if(!detailStyles.has(url)){
      detailStyles.set(url,new Promise((resolve,reject)=>{
        const link=document.createElement("link");link.rel="stylesheet";link.href=url;
        const sha=window.ITI_RELEASE?.assets?.[path]?.sha256;
        if(sha){link.integrity="sha256-"+btoa(String.fromCharCode(...sha.match(/../g).map(x=>parseInt(x,16))));link.crossOrigin="anonymous";}
        const finish=ok=>{clearTimeout(timer);link.onload=link.onerror=null;if(ok){resolve();return;}link.remove();detailStyles.delete(url);reject(Error("工具样式未就绪"));};
        const timer=setTimeout(()=>finish(false),15000);link.onload=()=>finish(true);link.onerror=()=>finish(false);document.head.append(link);
      }));
    }
    return detailStyles.get(url);
  }
  function promptDialog(work,summary){
    if(typeof summary!=="string"||!summary||work.querySelector("dialog[open]"))return;
    const box=document.createElement("dialog"),body=document.createElement("div");
    box.className="tool-prompt-dialog";
    box.setAttribute("aria-label","编辑排障提示词");
    box.innerHTML='<header><strong>编辑排障提示词</strong><button type="button" class="btn">关闭</button></header>';
    box.querySelector("button").onclick=()=>box.close();
    box.addEventListener("close",()=>box.remove(),{once:true});
    box.append(body);work.append(box);box.showModal();
    localDetail(body,"prompt-generator",summary);
  }
  async function localDetail(work,id,summary) {
    const [file,globalName]=(id==="software"||id==="lenomusic")?["software","ITSoftware"]:extraTools.includes(id)?["local-workbench","ITWorkBench"]:{
      "ai-selector":["local-selector","ITLocalSelector"],
      "prompt-generator":["local-prompt","ITLocalPrompt"],
      "config-diff":["local-diff","ITLocalDiff"],
      "network-toolbox":["local-net","ITLocalNet"]
    }[id];
    const status=document.createElement("p");status.setAttribute("role","status");status.textContent="正在打开本地工具…";work.replaceChildren(status);
    try{
      const uri="/js/"+file+".js";
      const load=(id==="prompt-generator"||id==="ai-selector")&&window.itiPublicDocScript?window.itiPublicDocScript(uri,()=>!!window[globalName]).then(ok=>{if(!ok)throw Error("工具脚本未就绪");}):U.loadScript(globalName,uri);
      const lib=id==="prompt-generator"?U.loadScript("ITPromptLibrary","/js/prompt-library.js"):null;
      await Promise.all([toolStyle("/css/"+file+".css"),load,lib]);
      if(!work.isConnected)return false;
      const cleanup=window[globalName].mount(work,extraTools.includes(id)?id:summary);
      if(id==="network-toolbox")work.addEventListener("iti:network-prompt",e=>promptDialog(work,e.detail));
      if(typeof cleanup==="function"){
        const observer=new MutationObserver(()=>{if(!work.isConnected){observer.disconnect();cleanup();}});
        observer.observe(document.getElementById("main"),{childList:true,subtree:true});
      }
      return true;
    }catch(e){
      if(!work.isConnected)return false;
      status.textContent="本地工具暂时没能打开。请检查网络后重试。";
      const retry=document.createElement("button");retry.type="button";retry.className="btn";retry.textContent="重新打开";
      retry.onclick=()=>localDetail(work,id,summary);work.replaceChildren(status,retry);return true;
    }
  }

  // Keep separate drafts only during a direct switch between the two codec tabs.
  let codecDraft=Object.create(null);
  function tools(id) {
    if(!["base64","url"].includes(id)||!document.querySelector(".codec-switch"))codecDraft=Object.create(null);
    else{
      const prev=document.querySelector(".codec-switch [aria-current]");
      if(prev)codecDraft[prev.pathname.split("/").pop()]=document.querySelector("#tool-input")?.value||"";
    }
    setTimeout(()=>window.LearningHub?.startSync?.(),0);
    if (!id) {
      document.title = "IT工具 · IT智汇";
      directory();
      return true;
    }
    const tool = catalog.find(t => t.id === id);
    if (!tool) return false;
    document.title = tool.title + " · IT工具 · IT智汇";
    setMain(`<div id="hub-content" class="hub-detail">
      <nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>${icon("chevronRight")}
        <a href="/tools">IT 工具</a>${icon("chevronRight")}${tool.title}</nav>
      <div class="hub-head">${badge(tool)}<h1>${tool.title}</h1>${ownLabel(tool)}
        <span>${tool.collection || (tool.win ? "Windows · "+tool.win+"版" : id==="ai-selector" ? "筛选在本机完成" : "浏览器本地处理")}</span>
      </div>
      <div id="hub-work"></div>
    </div>`);
    const work = $("#hub-work");
    bindPin(id,work);
    const next={"network-toolbox":1,timeline:1,"log-redact":1,capacity:1,"config-diff":1,json:2,base64:2,url:2,"html-runner":2,"video-ratio":3}[id];
    if(next!=null)work.insertAdjacentHTML("afterend",'<nav class="tool-other kit-next"><a href="/tools?kit='+kits[next][0]+'">'+kits[next][1]+' · '+kits[next][2]+' →</a></nav>');
    if(id==="url"||id==="base64"){
      const mode=document.createElement("nav");mode.className="codec-switch";mode.setAttribute("aria-label","编解码方式");
      mode.innerHTML=["base64","url"].map(key=>'<a '+(key===id?'aria-current="page" ':'')+'href="/tools/'+key+'">'+(key==="url"?"URL 参数":"Base64 文本")+'</a>').join("");
      work.before(mode);
    }
    if(tool.collection)return localDetail(work,id,tool);
    if (isLocalDetail(id)) return localDetail(work,id);
    if(id==="cleanaway") window.CleanAwayGuide(work);
    else if (id === "qingjian") window.QingJianGuide(work);
    else if (id === "html-runner") window.HtmlRunner.mount(work);
    else if (id === "video-ratio") window.VideoRatio.mount(work);
    else if (id === "timestamp") timestamp(work);
    else editor(work, id);
    return true;
  }

  function duplicateField(text) {
    // Already validated JSON. Match names within the same object, including escaped keys.
    const stack=[];
    for(const m of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)){
      const piece=m[0];
      if(piece==="{")stack.push(new Set());
      else if(piece==="}")stack.pop();
      else if(piece.endsWith(":")){
        const key=JSON.parse(piece.slice(0,-1)),keys=stack.at(-1);
        if(keys.has(key))return true;
        keys.add(key);
      }
    }
    return false;
  }
  function jsonError(text,e){
    if(e.message.includes("嵌套超过"))return e.message;
    const match=/position (\d+)/.exec(e.message),end=/end of JSON/i.test(e.message);
    const pos=match?Number(match[1]):end?text.length:-1;
    if(pos<0)return "JSON 格式错误，请检查双引号、逗号和括号。";
    const before=text.slice(0,pos),rows=before.split("\n");
    const tip=/,\s*$/.test(before)&&/[}\]]/.test(text[pos]||"")?"删除结束括号前多余的逗号。":end?"内容不完整，请检查引号和右括号。":"请检查附近的双引号、逗号和括号。";
    return "JSON 格式错误，第 "+rows.length+" 行第 "+(rows.at(-1).length+1)+" 列。"+tip;
  }
  function formatJson(text, compact) {
    // 用原生解析器校验，仅调整字符串外的空白，避免损失长整型 ID、精度和重复键。
    JSON.parse(text);
    let depth = 0, previous = "";
    const line = () => compact ? "" : "\n" + "  ".repeat(depth);
    return text.replace(/"(?:\\.|[^"\\])*"|\s+|[{}[\],:]|[^"{}\s[\],:]+/g, token => {
      if (!token.trim()) return "";
      const open = previous === "{" || previous === "[";
      const closing = token === "}" || token === "]";
      if (closing) depth--;
      let prefix = "";
      if ((closing && !open) || (!closing && open) || previous === ",") prefix = line();
      else if (previous === ":" && !compact) prefix = " ";
      if (token === "{" || token === "[") depth++;
      if (depth > 128) throw new Error("JSON 嵌套超过 128 层。");
      previous = token;
      return prefix + token;
    });
  }

  function convert(id, value, reverse) {
    if (id === "json") return formatJson(value, reverse);
    if (id === "url") return reverse ? decodeURIComponent(value) : encodeURIComponent(value);
    if (reverse) {
      const bytes = Uint8Array.from(atob(value), ch => ch.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    }
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }

  function copyButton(button, read) {
    button.onclick = async () => {
      const ok = await U.copyText(read());
      U.toast(ok ? "已复制" : "复制失败，请手动选择内容", ok ? "success" : "warn");
    };
  }

  function editor(work, id) {
    const count = id === "text", json = id === "json";
    const actions = json ? ["格式化", "压缩"] : ["编码", "解码"];
    const sample = { json: '{"name":"IT智汇","topics":["开发","面试"],"id":1234567890123456789}',
      base64: "IT智汇", url: "Java & Python / 面试题", text: "IT智汇\n面试与工具" }[id];
    work.innerHTML = `<div class="hub-controls">
      ${count ? "" : `<button class="btn btn-primary" id="convert">${actions[0]}</button>
        <button class="btn" id="reverse">${actions[1]}</button>`}
      <button class="btn" id="example">填入示例</button>
      <button class="icon-btn" title="清空内容" aria-label="清空内容" id="clear-text">${icon("trash")}</button>
      <span role="status" id="tool-status"></span>
    </div>
    <div class="hub-editor">
      <label><b>输入</b><textarea id="tool-input" autocomplete="off" spellcheck="false"
        placeholder="${json ? "粘贴 JSON" : "输入或粘贴文本"}" maxlength="1000000"></textarea></label>
      ${count ? `<dl class="hub-counts"></dl>` : `<div>
        <div class="hub-output"><label for="tool-output">结果</label>
          <button class="icon-btn" id="use-result" title="将结果移到输入区" aria-label="将结果移到输入区" disabled>${icon("refresh")}</button>
          <button class="icon-btn" id="copy-result" title="复制结果" aria-label="复制结果" disabled>${icon("copy")}</button>
        </div><textarea id="tool-output" readonly spellcheck="false"></textarea>
      </div>`}
    </div>`;
    const input = $("#tool-input"), output = $("#tool-output"), status = $("#tool-status");
    if(id==="url"||id==="base64"){
      input.value=codecDraft[id]||"";
      const draftObserver=new MutationObserver(()=>{
        if(work.isConnected)return;
        draftObserver.disconnect();
        if(!document.querySelector(".codec-switch"))codecDraft=Object.create(null);
      });
      draftObserver.observe(document.getElementById("main"),{childList:true,subtree:true});
      const help=document.createElement("p"); help.className="tool-tip";
      help.textContent=id==="url"?"按单个参数值编码。例如 q=成都 旅游，只粘贴「成都 旅游」。整条网址的冒号和斜杠也会被编码。":"按 UTF-8 文本进行 Base64 编解码。请勿输入密码或密钥。";
      work.prepend(help);
    }
    if(count){const help=document.createElement("p");help.className="tool-tip";help.textContent="字符按 Unicode 码点统计，含换行和空格。组合表情可能计作多个字符。";work.prepend(help);}
    function result(value) {
      output.value = value;
      $("#copy-result").disabled = $("#use-result").disabled = !value;
    }
    function update() { const hits=$(".hub-lookup pre",work);if(hits)hits.textContent="";
      status.textContent = "";
      status.className = "";
      if (!count) return result("");
      const text = input.value;
      let chars = 0, han = 0, solid = 0;
      for (const ch of text) {
        chars++;
        if (/\p{Script=Han}/u.test(ch)) han++;
        if (/\S/u.test(ch)) solid++;
      }
      const counts = [["汉字", han], ["非空白字符", solid], ["字符（含空白）", chars],
        ["行数", text ? text.split("\n").length : 0], ["UTF-8 字节", new TextEncoder().encode(text).length]];
      $(".hub-counts").innerHTML = counts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.toLocaleString()}</dd></div>`).join("");
    }
    function run(reverse) {
      update();
      if (!input.value) { input.focus(); status.textContent = "请输入内容"; return; }
      try {
        result(convert(id, input.value, reverse));
        status.textContent = json ? (duplicateField(input.value)?"语法正确，发现同一对象内有重复字段。已原样保留，请检查。":"JSON 语法正确") :
          id==="url"&&!reverse&&/^https?:\/\//i.test(input.value)?"已按参数值编码整条网址，请核对范围。":actions[+reverse] + "完成";
      } catch (e) {
        status.className = "hub-error";
        status.textContent = json ? jsonError(input.value,e) :
          id === "url" ? "URL 百分号编码无效" : "无效的 Base64 编码或非 UTF-8 文本";
      }
    }
    if(json){
      work.insertAdjacentHTML("beforeend",'<details class="hub-lookup"><summary>查找字段 · 显示 JSON 路径</summary><input placeholder="输入字段名，如 id" maxlength="90" aria-label="字段名"><button type="button" class="btn">查找路径</button><pre></pre></details>');
      const box=$(".hub-lookup",work),out=$("pre",box);
      $("button",box).onclick=()=>{
        const key=$("input",box).value.trim();
        if(!key){out.textContent="请填写字段名。";return}
        try{
          if(input.value.length>500000){out.textContent="请将查找范围缩小到 50 万字符。";return}
          const obj=JSON.parse(input.value),queue=[[obj,"$"]],hits=[];
          if(duplicateField(input.value)){out.textContent="存在重复字段，请先确认后再查找路径。";return}
          while(queue.length&&hits.length<50){
            const [v,p]=queue.pop();
            if(p.length>1500)throw Error();
            if(v&&typeof v==="object")for(const k of Object.keys(v)){
              const path=p+"["+(Array.isArray(v)?k:JSON.stringify(k))+"]";
              if(k===key)hits.push(path);
              if(v[k]&&typeof v[k]==="object")queue.push([v[k],path]);
            }
          }
          out.textContent=hits.length?hits.slice(0,50).join("\n")+(hits.length>=50?"\n最多显示 50 条":""):"未找到该字段。";
        }catch{out.textContent="请检查 JSON 格式和嵌套深度。"}
      };
      box.oninput=()=>out.textContent="";
    }
    input.oninput = update;
    $("#clear-text").onclick = () => { input.value = ""; update(); input.focus(); };
    $("#example").onclick = () => { input.value = sample; count ? update() : run(false); };
    if (count) return update();
    $("#convert").onclick = () => run(false);
    $("#reverse").onclick = () => run(true);
    $("#use-result").onclick = () => { input.value = output.value; update(); input.focus(); };
    copyButton($("#copy-result"), () => output.value);
  }

  function timestamp(work) {
    work.innerHTML = `<div class="hub-time">
      <div><label for="epoch">Unix 时间戳</label>
        <div class="hub-controls"><input id="epoch" inputmode="numeric" autocomplete="off" maxlength="18">
          <select id="epoch-unit" aria-label="时间戳单位"><option value="auto">自动识别</option><option value="1000">秒</option><option value="1">毫秒</option></select>
          <button class="btn" id="time-now">当前时间</button>
          <button class="icon-btn" id="copy-epoch" title="复制时间戳" aria-label="复制时间戳">${icon("copy")}</button></div>
      </div>
      <div><label for="local-date">本地日期与时间 · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</label>
        <div class="hub-controls"><input type="datetime-local" id="local-date" step="0.001"><button class="icon-btn" id="copy-local" aria-label="复制本地时间" title="复制本地时间">${icon("copy")}</button></div>
      </div>
      <div><b>UTC</b><div class="hub-controls"><output id="utc-date"></output>
        <button class="icon-btn" id="copy-utc" title="复制 UTC 时间" aria-label="复制 UTC 时间">${icon("copy")}</button></div></div>
      <span role="status" id="unit-note"></span><span role="status" class="hub-error"></span>
    </div>`;
    const autoScale=v=>/^-?\d{11,15}$/.test(v)?1:1000;
    const fmt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
    const bj=d=>fmt.format(d)+"."+String(d.getUTCMilliseconds()).padStart(3,"0");
    $(".hub-time",work).insertAdjacentHTML("beforeend",'<div><b>北京时间 · Asia/Shanghai</b><div class="hub-controls"><output id="bj-time"></output><button class="btn" id="copy-bj">复制北京时间</button></div></div><small id="time-alt"></small><details><summary>批量换算 · 每行一个时间戳</summary><textarea aria-label="批量时间戳" rows="5" maxlength="30000"></textarea><button type="button" class="btn" id="times-run">按所选单位转换</button><textarea readonly aria-label="批量北京时间" rows="6" hidden></textarea></details>');
    copyButton($("#copy-bj"),()=>$("#bj-time").textContent);
    $("#times-run").onclick=()=>{
      const [src,dst]=$$(".hub-time textarea",work);dst.hidden=false;
      dst.value=src.value.trim().split(/\r?\n/).map(s=>{
        const t=s.trim(),k=unit.value==="auto"?autoScale(t):Number(unit.value),d=new Date(Math.round(Number(t)*k));
        return t+"  "+((k===1?/^-?\d+$/:/^-?\d+(\.\d{1,3})?$/).test(t)&&d.getUTCFullYear()>0&&d.getUTCFullYear()<10000?(k===1?"毫秒":"秒")+"  "+bj(d):"请检查时间戳");
      }).join("\n");
    };

    const epoch = $("#epoch"), unit = $("#epoch-unit"), local = $("#local-date"), utc = $("#utc-date");
    let instant,automatic=1000;
    const scale=()=>unit.value==="auto"?automatic:Number(unit.value);
    function display(ms, source) {
      const date = new Date(ms);
      const valid = Number.isFinite(date.getTime()) && date.getFullYear() > 0 && date.getFullYear() < 10000;
      instant = valid ? ms : NaN;
      $(".hub-error", work).textContent = valid ? "" : "时间无效，请检查输入和单位。";
      $("#copy-local").disabled = $("#copy-epoch").disabled = $("#copy-utc").disabled = !valid;
      $("#unit-note").textContent=unit.value==="auto"&&valid?"已按"+(automatic===1?"毫秒":"秒")+"换算，可手动选择单位。":"";
      if (source !== epoch) epoch.value = valid ? String(ms / scale()) : "";
      if (source !== local) local.value = valid ? new Date(ms - date.getTimezoneOffset() * 60000).toISOString().slice(0, -1) : "";
      utc.textContent = valid ? date.toISOString() : "";
      $("#bj-time").textContent=valid?bj(date):"";
      $("#time-alt").textContent="";
      if(valid&&unit.value==="auto"&&source===epoch&&/^-?\d{9,13}$/.test(epoch.value.trim())){
        const d=new Date(Number(epoch.value)*(automatic===1?1000:1));
        if(d.getUTCFullYear()>0&&d.getUTCFullYear()<10000)$("#time-alt").textContent="若按"+(automatic===1?"秒":"毫秒")+"理解，北京时间为 "+bj(d)+"。可切换单位。";
      }
    }
    epoch.oninput = () => {
      const value = epoch.value.trim();
      if(unit.value==="auto")automatic=autoScale(value);
      const valid = scale() === 1000 ? /^-?\d+(\.\d{1,3})?$/.test(value) : /^-?\d+$/.test(value);
      display(valid ? Math.round(Number(value) * scale()) : NaN, epoch);
    };
    local.oninput = () => display(Date.parse(local.value), local);
    unit.onchange = () => epoch.oninput();
    copyButton($("#copy-local"),()=>local.value.replace("T"," "));
    $("#time-now").onclick = () => {automatic=1000;display(Date.now());};
    copyButton($("#copy-epoch"), () => epoch.value);
    copyButton($("#copy-utc"), () => utc.textContent);
    display(Math.floor(Date.now() / 1000) * 1000);
  }

  // The AI centre is not a home/learning/interview dependency. Load only its
  // two verified release resources when the user opens /ai; modules and any
  // heavier experiments are delegated to AICenter after it mounts.
  const aiJS="/js/docs/ai-center.js",aiCSS="/css/ai-center.css";
  let aiRequest=null;
  function aiScript(){
    if(window.AICenter?.mount)return Promise.resolve(window.AICenter);
    if(aiRequest)return aiRequest;
    const sha=window.ITI_RELEASE?.assets?.[aiJS]?.sha256;
    if(!/^[a-f0-9]{64}$/.test(sha||"")||!window.itiAsset)return Promise.reject(Error("AI 学习发布资源未登记"));
    aiRequest=new Promise((resolve,reject)=>{
      const script=document.createElement("script");let done=false;
      const finish=ok=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(ok&&window.AICenter?.mount){resolve(window.AICenter);return;}script.remove();reject(Error("AI 学习脚本未就绪"));};
      const timer=setTimeout(()=>finish(false),12000);
      script.src=window.itiAsset(aiJS);script.integrity="sha256-"+btoa(String.fromCharCode(...sha.match(/../g).map(h=>parseInt(h,16))));
      script.crossOrigin="anonymous";script.async=true;script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.append(script);
    });
    aiRequest.catch(()=>{aiRequest=null;});
    return aiRequest;
  }
  async function ai(query={}){
    document.title="AI 学习 · IT智汇";
    setMain('<div id="hub-content"><div id="ai-center-root" aria-busy="true"><div class="hub-head"><h1>AI 学习</h1></div><p role="status">正在打开课程与实验…</p><a href="/">返回首页</a> · <a href="/learn">IT 学习</a></div></div>');
    const work=document.getElementById("ai-center-root");let attempt=0;
    if(!work)return false;
    const open=async()=>{
      if(!work.isConnected)return false;
      const g=++attempt,active=()=>work.isConnected&&g===attempt;
      work.setAttribute("aria-busy","true");
      const h=document.createElement("h1");h.textContent="AI 学习";
      const status=document.createElement("p");status.setAttribute("role","status");status.textContent="正在打开课程与实验…";
      const home=document.createElement("a");home.href="/";home.textContent="返回首页";
      work.replaceChildren(h,status,home);
      try{
        if(!/^[a-f0-9]{64}$/.test(window.ITI_RELEASE?.assets?.[aiCSS]?.sha256||""))throw Error("AI 学习样式未登记");
        const [module]=await Promise.all([aiScript(),toolStyle(aiCSS)]);
        if(!active())return false;
        work.replaceChildren();const cleanup=await module.mount(work,{...query});
        if(!active()){if(typeof cleanup==="function")cleanup();return false;}
        if(typeof cleanup==="function"){
          const observer=new MutationObserver(()=>{if(!work.isConnected){observer.disconnect();cleanup();}});
          observer.observe(document.getElementById("main"),{childList:true,subtree:true});
        }
        work.dataset.aiReady="1";work.removeAttribute("aria-busy");return true;
      }catch(_){
        if(!active())return false;
        work.removeAttribute("aria-busy");status.setAttribute("role","alert");status.dataset.aiLoadError="1";status.textContent="AI 学习暂时未能打开，请检查网络后重试。";
        const retry=document.createElement("button");retry.type="button";retry.className="btn btn-primary";retry.dataset.aiRetry="1";retry.textContent="重试打开";
        retry.onclick=()=>{open().then(ok=>{if(ok&&work.dataset.aiReady)window.dispatchEvent(new Event("iti:app-ready"));});};
        work.replaceChildren(h,status,retry,home);
        // A visible bounded failure is a usable shell, not a trigger for the
        // heavyweight interview app or a permanent loading spinner.
        return true;
      }
    };
    return open();
  }

  return { visitEntry, bindVisitEntry, nav, chromeMarkup, homeMarkup, home, refresh, tools, ai };
})();

;/* ===== << js/hub.js ===== */

;/* ===== >> js/mock-rubrics.js ===== */
/* 原创专属考点；规则关键词只是复盘提示。 */
window.InterviewRubrics = {
  "1": {
    "criteria": [
      {
        "label": "基本类型值比较与转换",
        "any": [
          "数值提升",
          "基本类型",
          "拆箱"
        ]
      },
      {
        "label": "引用比较对象身份而不是内容",
        "any": [
          "同一个对象",
          "同一对象",
          "对象身份",
          "引用相等"
        ]
      },
      {
        "label": "equals 默认与重写",
        "any": [
          "逻辑相等",
          "Object",
          "重写"
        ]
      },
      {
        "label": "处理 null",
        "any": [
          "Objects.equals",
          "null",
          "空指针"
        ]
      },
      {
        "label": "hashCode 合同",
        "any": [
          "hashCode",
          "哈希"
        ]
      }
    ],
    "followup": {
      "prompt": "两个业务 ID 相同但不同对象进入 HashSet，为什么可能出现重复？",
      "reference": "若只重写 equals 没有重写 hashCode，对象可能被分配到不同哈希桶；集合不保证对所有桶逐个比较。让 equals 与 hashCode 基于相同的稳定业务键并测试一致性。",
      "criteria": [
        {
          "label": "hashCode 与 equals 一致",
          "any": [
            "hashCode",
            "哈希桶"
          ]
        },
        {
          "label": "稳定业务键/单元测试",
          "any": [
            "稳定",
            "业务键",
            "单测"
          ]
        }
      ]
    }
  },
  "5": {
    "criteria": [
      {
        "label": "JMM可见性与hb",
        "any": [
          "happens-before",
          "可见",
          "同一字段"
        ]
      },
      {
        "label": "复合操作非原子",
        "any": [
          "i++",
          "丢更新",
          "组合"
        ]
      },
      {
        "label": "适用与不变量",
        "any": [
          "AtomicInteger",
          "同步",
          "发布"
        ]
      }
    ],
    "followup": {
      "prompt": "volatile List&lt;String&gt; list 中的元素并发增删会自动线程安全吗？",
      "reference": "不会。volatile 保证引用本身的同步可见性，不为 List 的复合修改提供互斥；需选择线程安全集合或同步策略。",
      "criteria": [
        {
          "label": "引用与对象差别",
          "any": [
            "引用",
            "复合修改"
          ]
        },
        {
          "label": "并发机制",
          "any": [
            "互斥",
            "线程安全集合",
            "同步"
          ]
        }
      ]
    }
  },
  "12": {
    "criteria": [
      {
        "label": "传统CPython限制",
        "any": [
          "CPython",
          "解释器锁",
          "GIL"
        ]
      },
      {
        "label": "I/O与CPU区别",
        "any": [
          "CPU",
          "I/O"
        ]
      },
      {
        "label": "free-threaded构建",
        "any": [
          "free-threaded",
          "3.13"
        ]
      },
      {
        "label": "并发仍需保护",
        "any": [
          "线程安全",
          "业务复合操作",
          "协调"
        ]
      }
    ],
    "followup": {
      "prompt": "启用了 free-threaded CPython 后，多线程修改共享字典的“检查再写入”一定原子吗？",
      "reference": "不一定。移除GIL不代表业务复合操作原子，需采用锁、队列或明确定义的并发策略；检查扩展兼容及运行配置。",
      "criteria": [
        {
          "label": "复合操作非原子",
          "any": [
            "复合",
            "不一定",
            "非原子"
          ]
        },
        {
          "label": "同步策略",
          "any": [
            "队列",
            "并发策略",
            "同步策略"
          ]
        }
      ]
    }
  },
  "34": {
    "criteria": [
      {
        "label": "联合索引顺序",
        "any": [
          "最左",
          "前缀",
          "键顺序"
        ]
      },
      {
        "label": "缺中间列的范围",
        "any": [
          "缺失",
          "a对应范围"
        ]
      },
      {
        "label": "后续列仍可能过滤",
        "any": [
          "下推",
          "过滤",
          "覆盖"
        ]
      },
      {
        "label": "实测计划",
        "any": [
          "EXPLAIN",
          "读量"
        ]
      }
    ],
    "followup": {
      "prompt": "索引(a,b,c)，WHERE a=? AND c=?，为什么有时计划仍显示Using index condition？",
      "reference": "a可用来定位索引扫描范围，中间b缺失；c可能用于索引条件下推，在索引层过滤而减少回表，并非完全失效。",
      "criteria": [
        {
          "label": "前缀范围定位",
          "any": [
            "范围",
            "定位"
          ]
        },
        {
          "label": "ICP非完全失效",
          "any": [
            "下推",
            "索引层",
            "回表"
          ]
        }
      ]
    }
  },
  "36": {
    "criteria": [
      {
        "label": "循环锁等待",
        "any": [
          "循环等待",
          "锁链",
          "死锁"
        ]
      },
      {
        "label": "死锁现场与错误码",
        "any": [
          "SHOW ENGINE INNODB STATUS",
          "1213",
          "data_lock_waits"
        ]
      },
      {
        "label": "一致加锁及短事务",
        "any": [
          "加锁顺序",
          "更新顺序",
          "短事务"
        ]
      },
      {
        "label": "完整事务回滚和重试",
        "any": [
          "整个事务",
          "完整事务",
          "退避"
        ]
      },
      {
        "label": "业务幂等与校验",
        "any": [
          "幂等",
          "业务键",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "受害事务第一条 UPDATE 已成功，第二条失败：只重试第二条 SQL 可以吗？",
      "reference": "不能假定第一条仍已提交。InnoDB 的死锁受害事务被回滚；应检查错误码和客户端事务状态，重新开启事务执行整个业务单元，配合唯一业务标识、有限退避和最终对账。",
      "criteria": [
        {
          "label": "受害事务整笔回滚",
          "any": [
            "回滚",
            "事务失败"
          ]
        },
        {
          "label": "完整有限重试与幂等",
          "any": [
            "整个事务",
            "整个业务单元",
            "从头",
            "幂等",
            "唯一业务标识",
            "有限退避"
          ]
        }
      ]
    }
  },
  "44": {
    "criteria": [
      {
        "label": "缓存与DB非原子",
        "any": [
          "不是天然",
          "原子",
          "并发读"
        ]
      },
      {
        "label": "失效失败与旧回填",
        "any": [
          "失效可能失败",
          "回填",
          "旧值"
        ]
      },
      {
        "label": "补偿及版本治理",
        "any": [
          "outbox",
          "CDC",
          "版本"
        ]
      },
      {
        "label": "按一致性目标选策略",
        "any": [
          "强一致",
          "绕过",
          "数据库权威"
        ]
      },
      {
        "label": "验证窗口",
        "any": [
          "并发",
          "断网",
          "失败测试"
        ]
      }
    ],
    "followup": {
      "prompt": "数据库提交后缓存删除失败，TTL设为1小时能保证1小时内用户拿到新值吗？",
      "reference": "不保证立刻拿到新值，且并发旧回填可能改变有效时间。应记录失效任务可重试，校验版本或读权威库以满足一致性要求。",
      "criteria": [
        {
          "label": "不能靠TTL保证",
          "any": [
            "不保证",
            "旧回填"
          ]
        },
        {
          "label": "失效重试和版本",
          "any": [
            "重试",
            "校验版本",
            "权威库"
          ]
        }
      ]
    }
  },
  "49": {
    "criteria": [
      {
        "label": "绑定冲突证据",
        "any": [
          "EADDRINUSE",
          "地址已占用",
          "绑定失败"
        ]
      },
      {
        "label": "精准端口定位",
        "any": [
          "ss",
          "netstat"
        ]
      },
      {
        "label": "进程归属",
        "any": [
          "PID",
          "归属",
          "进程"
        ]
      },
      {
        "label": "先摘流量/安全停机",
        "any": [
          "优雅停机",
          "摘除",
          "授权"
        ]
      },
      {
        "label": "启动与请求回验",
        "any": [
          "健康检查",
          "实际请求",
          "回验"
        ]
      }
    ],
    "followup": {
      "prompt": "监听 127.0.0.1:8080，本机请求正常，但其他机器连接失败。还应先杀掉占端口进程吗？",
      "reference": "不应。服务已打开本地监听，只绑定回环地址，先确认预期对外入口及监听地址；授权后调整配置或通过代理，并保留访问控制。",
      "criteria": [
        {
          "label": "本地监听与远端可达不同",
          "any": [
            "回环",
            "127.0.0.1",
            "监听地址"
          ]
        },
        {
          "label": "安全变更和验证",
          "any": [
            "代理",
            "访问控制",
            "验证"
          ]
        }
      ]
    }
  },
  "56": {
    "criteria": [
      {
        "label": "先按事件区分阶段",
        "any": [
          "describe",
          "Events",
          "PodScheduled"
        ]
      },
      {
        "label": "单节点 requests 与约束",
        "any": [
          "requests",
          "污点",
          "亲和"
        ]
      },
      {
        "label": "镜像/Registry 凭据",
        "any": [
          "ImagePullBackOff",
          "imagePullSecrets",
          "Registry"
        ]
      },
      {
        "label": "不盲目删除或扩容",
        "any": [
          "回滚",
          "修正",
          "资源碎片"
        ]
      },
      {
        "label": "Ready 与业务验证",
        "any": [
          "Ready",
          "EndpointSlice",
          "错误率"
        ]
      }
    ],
    "followup": {
      "prompt": "集群 CPU 利用率只有 20%，为什么 requests=4 核的 Pod 仍可能 Pending？",
      "reference": "调度基于单节点的可分配容量减去已有 Pod 请求和约束，而不是全局实时 CPU 利用率。各节点只能提供 2 核或受亲和/污点限制时即调度失败；查看 FailedScheduling 事件和 allocated resources。",
      "criteria": [
        {
          "label": "按各节点已请求资源",
          "any": [
            "requests",
            "可分配",
            "单节点"
          ]
        },
        {
          "label": "调度约束和事件",
          "any": [
            "污点",
            "亲和",
            "FailedScheduling"
          ]
        }
      ]
    }
  },
  "77": {
    "criteria": [
      {
        "label": "代理边界与自调用",
        "any": [
          "自调用",
          "this",
          "外部代理"
        ]
      },
      {
        "label": "版本及可见性差异",
        "any": [
          "Spring 6",
          "类代理",
          "接口代理"
        ]
      },
      {
        "label": "回滚依据与异常状态",
        "any": [
          "rollbackFor",
          "受检异常",
          "rollback-only"
        ]
      },
      {
        "label": "事务资源与线程边界",
        "any": [
          "事务管理器",
          "数据源",
          "线程绑定"
        ]
      },
      {
        "label": "可复现事务验收",
        "any": [
          "独立事务读",
          "回滚验证",
          "测试环境"
        ]
      }
    ],
    "followup": {
      "prompt": "Spring 6类代理下，外层REQUIRED调用同类内层REQUIRES_NEW并随后抛异常，内层一定独立提交吗？",
      "reference": "不一定，默认代理模式的同类自调用绕过内层事务拦截；可能仍参与外层物理事务，外层回滚一起撤销。通过外部独立Service代理调用，在隔离库分别测试内外提交状态和连接使用。",
      "criteria": [
        {
          "label": "内层传播未被拦截",
          "any": [
            "自调用",
            "绕过代理"
          ]
        },
        {
          "label": "验证独立提交",
          "any": [
            "独立Service",
            "隔离库",
            "回滚"
          ]
        }
      ]
    }
  },
  "79": {
    "criteria": [
      {
        "label": "分清绑定和文本替换",
        "any": [
          "PreparedStatement",
          "参数绑定",
          "占位符"
        ]
      },
      {
        "label": "动态标识符白名单",
        "any": [
          "固定片段",
          "白名单",
          "choose"
        ]
      },
      {
        "label": "拒绝原始SQL输入",
        "any": [
          "未知值拒绝",
          "任意SQL",
          "非法输入"
        ]
      },
      {
        "label": "普通值仍绑定",
        "any": [
          "#{",
          "绑定参数",
          "LIKE"
        ]
      },
      {
        "label": "测试真实语义",
        "any": [
          "隔离测试库",
          "预编译参数",
          "注入测试"
        ]
      }
    ],
    "followup": {
      "prompt": "需要按用户传来的 `sort` 排序，能用 `ORDER BY #{sort}` 代替列名吗？",
      "reference": "通常不能，绑定参数是值而不是SQL标识符；把客户端枚举映射到有限代码定义的列和方向（如 MyBatis choose 固定片段），未知值拒绝，实际输入不拼入SQL语法。",
      "criteria": [
        {
          "label": "参数不能代表标识符",
          "any": [
            "列名",
            "标识符",
            "SQL语法"
          ]
        },
        {
          "label": "安全映射",
          "any": [
            "choose",
            "白名单",
            "枚举"
          ]
        }
      ]
    }
  },
  "86": {
    "criteria": [
      {
        "label": "建库保留元信息与权限",
        "any": [
          "切块",
          "来源",
          "权限"
        ]
      },
      {
        "label": "检索与重排",
        "any": [
          "Top-K",
          "向量检索",
          "重排"
        ]
      },
      {
        "label": "上下文与引用拒答",
        "any": [
          "引用",
          "证据不足",
          "拒答"
        ]
      },
      {
        "label": "分段定位故障",
        "any": [
          "检索不到",
          "重排",
          "上下文截断"
        ]
      },
      {
        "label": "依据核验与授权",
        "any": [
          "忠实度",
          "Recall@K",
          "权限过滤"
        ]
      }
    ],
    "followup": {
      "prompt": "两个文档分别写生产15秒、测试30秒，检索只命中测试手册。生产问题怎样答？",
      "reference": "说明缺少生产环境的可信依据，不可把测试值当生产配置；重新检索正确环境并核对来源、版本、权限；若需真实生效值，读取授权的运行时配置。",
      "criteria": [
        {
          "label": "不跨环境推断",
          "any": [
            "证据不足",
            "拒答",
            "测试不是生产",
            "缺少生产环境的可信依据",
            "不可把测试值当生产配置"
          ]
        },
        {
          "label": "核实生产证据",
          "any": [
            "生产手册",
            "运行时配置",
            "权限"
          ]
        }
      ]
    }
  },
  "87": {
    "criteria": [
      {
        "label": "任务材料和目标",
        "any": [
          "脱敏日志",
          "明确目标",
          "时间范围"
        ]
      },
      {
        "label": "事实推测区分",
        "any": [
          "待确认",
          "区分事实",
          "证据"
        ]
      },
      {
        "label": "结构化和可验证输出",
        "any": [
          "字段",
          "JSON Schema",
          "程序校验"
        ]
      },
      {
        "label": "权限不是Prompt保证",
        "any": [
          "白名单",
          "批准",
          "最小权限"
        ]
      },
      {
        "label": "固定样本回归",
        "any": [
          "固定模型",
          "测试集",
          "评价指标"
        ]
      }
    ],
    "followup": {
      "prompt": "结构化输出JSON完全符合schema，能否直接执行其中描述的线上重启动作？",
      "reference": "不能。格式正确不代表事实、目标或权限正确。程序验证操作与资源范围、允许工具、审批及变更条件；未授权不执行。隔离测试、保留审计记录。",
      "criteria": [
        {
          "label": "格式不等于安全",
          "any": [
            "schema",
            "格式正确",
            "事实"
          ]
        },
        {
          "label": "程序权限控制",
          "any": [
            "白名单",
            "审批",
            "不执行"
          ]
        }
      ]
    }
  },
  "106": {
    "criteria": [
      {
        "label": "核心→队列→上限→拒绝",
        "any": [
          "corePoolSize",
          "队列",
          "maximumPoolSize"
        ]
      },
      {
        "label": "队列不同与极限",
        "any": [
          "有界队列",
          "无界队列",
          "SynchronousQueue"
        ]
      },
      {
        "label": "拒绝策略语义",
        "any": [
          "AbortPolicy",
          "CallerRunsPolicy",
          "丢弃"
        ]
      },
      {
        "label": "资源背压与隔离",
        "any": [
          "下游连接池",
          "限流",
          "背压"
        ]
      },
      {
        "label": "压测指标",
        "any": [
          "队列长度",
          "拒绝计数",
          "P95"
        ]
      }
    ],
    "followup": {
      "prompt": "core=2,max=4,队列容量2，初始无线程，所有运行任务都阻塞，第7个execute任务怎样处理？大线程池都能解决吗？",
      "reference": "前两个运行，3/4排队，5/6扩容运行，第7触发拒绝。增大线程数不一定改善，可能把压力传给下游连接池、内存与CPU，应看拒绝、排队及实际吞吐，设计有界队列、背压与明确拒绝处理。",
      "criteria": [
        {
          "label": "第七个拒绝",
          "any": [
            "第7",
            "拒绝",
            "饱和"
          ]
        },
        {
          "label": "下游/背压",
          "any": [
            "连接池",
            "排队",
            "背压"
          ]
        }
      ]
    }
  },
  "133": {
    "criteria": [
      {
        "label": "以指标与执行计划为依据",
        "any": [
          "慢查询",
          "EXPLAIN",
          "扫描行数"
        ]
      },
      {
        "label": "索引/SQL的条件化选择",
        "any": [
          "联合索引",
          "覆盖索引",
          "ICP"
        ]
      },
      {
        "label": "保持结果语义",
        "any": [
          "半开区间",
          "ORDER BY",
          "稳定排序"
        ]
      },
      {
        "label": "生产读写安全",
        "any": [
          "EXPLAIN ANALYZE会执行",
          "隔离环境",
          "变更授权",
          "EXPLAIN ANALYZE` 会执行",
          "先获授权",
          "隔离验证"
        ]
      },
      {
        "label": "比较优化前后及回归",
        "any": [
          "P95",
          "执行时间",
          "结果一致"
        ]
      }
    ],
    "followup": {
      "prompt": "查询 `YEAR(create_time)=2024`，拟改为 `BETWEEN '2024-01-01' AND '2024-12-31'`。这在DATETIME下等价吗？生产怎样回验？",
      "reference": "不是。12月31日午夜后记录可能遗漏。改为 >=2024-01-01 AND <2025-01-01，明确类型/时区；隔离库对比边界及结果、计划、扫描行数和P95；授权后分阶段变更并回滚。",
      "criteria": [
        {
          "label": "半开区间与末日漏数",
          "any": [
            "半开",
            "12月31日",
            "2025-01-01"
          ]
        },
        {
          "label": "回验与安全",
          "any": [
            "隔离",
            "结果一致",
            "授权"
          ]
        }
      ]
    }
  },
  "142": {
    "criteria": [
      {
        "label": "过期与内存淘汰区别",
        "any": [
          "TTL",
          "过期删除",
          "惰性"
        ]
      },
      {
        "label": "内存压力相关指标",
        "any": [
          "INFO memory",
          "evicted_keys",
          "maxmemory"
        ]
      },
      {
        "label": "策略适用范围",
        "any": [
          "allkeys",
          "volatile",
          "noeviction"
        ]
      },
      {
        "label": "关键数据隔离",
        "any": [
          "隔离",
          "会话",
          "持久化"
        ]
      },
      {
        "label": "验证错误、命中及数据完整",
        "any": [
          "命中率",
          "写错误",
          "完整性"
        ]
      }
    ],
    "followup": {
      "prompt": "为什么 Redis 使用 volatile-lru，但达到 maxmemory 后仍可能拒写？",
      "reference": "volatile 策略只淘汰带过期时间的 key。若没有足够可淘汰候选，行为可能类似 noeviction；检查带 TTL 的 key 数量与内存分布，不能随意给关键数据追加 TTL。",
      "criteria": [
        {
          "label": "volatile只处理带TTL key",
          "any": [
            "带过期",
            "TTL",
            "过期时间"
          ]
        },
        {
          "label": "候选不足导致拒写",
          "any": [
            "noeviction",
            "拒写",
            "候选"
          ]
        }
      ]
    }
  },
  "143": {
    "criteria": [
      {
        "label": "复制异步与PSYNC",
        "any": [
          "异步",
          "PSYNC"
        ]
      },
      {
        "label": "全量/部分同步条件",
        "any": [
          "backlog",
          "offset",
          "全量"
        ]
      },
      {
        "label": "主客观下线",
        "any": [
          "主观下线",
          "客观下线",
          "quorum"
        ]
      },
      {
        "label": "多数授权故障转移",
        "any": [
          "多数授权",
          "副本提升"
        ]
      },
      {
        "label": "数据丢失边界及验收",
        "any": [
          "数据差异",
          "未复制",
          "数据丢失"
        ]
      }
    ],
    "followup": {
      "prompt": "quorum设2且有5个Sentinel，2个判定主节点不可用，能保证立刻发生故障转移吗？",
      "reference": "不能。客观下线达到quorum后还需哨兵多数授权等条件；例如5个中需多数参与授权，此外受副本可用性和网络时延影响。",
      "criteria": [
        {
          "label": "quorum不同于多数授权",
          "any": [
            "多数授权",
            "多数"
          ]
        },
        {
          "label": "其他切换前提",
          "any": [
            "副本可用",
            "网络",
            "条件"
          ]
        }
      ]
    }
  },
  "160": {
    "criteria": [
      {
        "label": "流量控制作用",
        "any": [
          "rwnd",
          "接收窗口"
        ]
      },
      {
        "label": "拥塞控制作用",
        "any": [
          "cwnd",
          "拥塞窗口"
        ]
      },
      {
        "label": "瓶颈约束和算法差异",
        "any": [
          "较小",
          "SACK",
          "CUBIC",
          "BBR"
        ]
      },
      {
        "label": "测量证据",
        "any": [
          "抓取",
          "ss -ti",
          "延迟"
        ]
      }
    ],
    "followup": {
      "prompt": "接收窗口还有很大余量，但路径丢包与排队严重，发送速率为何仍可能下降？",
      "reference": "网络反馈触发拥塞控制限制 cwnd 或发送速率，即使 rwnd 足够大也受网络路径限制；还需区分误码、拥塞和应用其他限制。",
      "criteria": [
        {
          "label": "流量窗口不是唯一",
          "any": [
            "rwnd",
            "接收窗口"
          ]
        },
        {
          "label": "拥塞路径限制",
          "any": [
            "cwnd",
            "拥塞控制",
            "路径"
          ]
        }
      ]
    }
  },
  "186": {
    "criteria": [
      {
        "label": "检索增强生成机制",
        "any": [
          "检索",
          "外部知识"
        ]
      },
      {
        "label": "索引与在线检索",
        "any": [
          "分块",
          "索引",
          "重排"
        ]
      },
      {
        "label": "权限与版本",
        "any": [
          "权限",
          "版本"
        ]
      },
      {
        "label": "幻觉/错误边界",
        "any": [
          "检索错",
          "幻觉",
          "不足"
        ]
      },
      {
        "label": "可测评估",
        "any": [
          "Recall@K",
          "引用准确",
          "测试"
        ]
      }
    ],
    "followup": {
      "prompt": "已经检索到正确文档，但回答仍错，应从哪里复查？",
      "reference": "区分检索命中与生成忠实性：核对实际传入段落、版本、截断与上下文冲突，再看生成是否引用正确；不只调整向量库。",
      "criteria": [
        {
          "label": "实际输入依据",
          "any": [
            "实际传入",
            "上下文",
            "截断"
          ]
        },
        {
          "label": "生成忠实与验证",
          "any": [
            "引用",
            "忠实",
            "生成"
          ]
        }
      ]
    }
  },
  "208": {
    "criteria": [
      {
        "label": "理解反复退出与退避",
        "any": [
          "退避",
          "CrashLoopBackOff"
        ]
      },
      {
        "label": "状态及上一实例日志",
        "any": [
          "--previous",
          "lastState"
        ]
      },
      {
        "label": "退出原因与OOM区别",
        "any": [
          "OOMKilled",
          "退出码"
        ]
      },
      {
        "label": "探针及配置核对",
        "any": [
          "startupProbe",
          "Liveness",
          "Readiness"
        ]
      },
      {
        "label": "隔离复现回退",
        "any": [
          "回滚",
          "隔离环境",
          "rollout"
        ]
      }
    ],
    "followup": {
      "prompt": "为什么 kubectl logs 的当前输出可能为空，而 --previous 有关键日志？",
      "reference": "容器不断重启，当前实例可能刚启动；上一次退出的容器日志可能保留，需要同时核对 lastState 和事件。",
      "criteria": [
        {
          "label": "当前与上一实例区别",
          "any": [
            "上一实例",
            "--previous",
            "上一次退出",
            "当前实例"
          ]
        },
        {
          "label": "状态交叉验证",
          "any": [
            "lastState",
            "事件"
          ]
        }
      ]
    }
  },
  "375": {
    "criteria": [
      {
        "label": "挂载和 inode",
        "any": [
          "挂载点",
          "df -i",
          "inode"
        ]
      },
      {
        "label": "目录定位范围",
        "any": [
          "du",
          "find",
          "-xdev"
        ]
      },
      {
        "label": "已删除仍打开取证",
        "any": [
          "lsof",
          "unlink",
          "fd"
        ]
      },
      {
        "label": "保留策略与安全处置",
        "any": [
          "保留",
          "归档",
          "扩容"
        ]
      },
      {
        "label": "回验业务与空间",
        "any": [
          "错误率",
          "回验",
          "空间变化"
        ]
      }
    ],
    "followup": {
      "prompt": "旧日志被删除后 df 仍100%，du 也看不到它，为什么重建同名空文件不能释放空间？",
      "reference": "旧 inode 仍被进程打开，重建同名会创建/指向另一个文件；必须由原进程关闭对应fd，先用 lsof +L1 确认，再协调日志重新打开或滚动重启。",
      "criteria": [
        {
          "label": "旧对象仍被引用",
          "any": [
            "inode",
            "fd",
            "引用"
          ]
        },
        {
          "label": "不误截断且安全释放",
          "any": [
            "lsof",
            "重新打开",
            "滚动重启"
          ]
        }
      ]
    }
  },
  "381": {
    "criteria": [
      {
        "label": "容器主进程生命周期",
        "any": [
          "主进程",
          "PID 1",
          "Exited(0)"
        ]
      },
      {
        "label": "状态与日志取证",
        "any": [
          "docker inspect",
          "docker logs",
          "docker events"
        ]
      },
      {
        "label": "区分OOM证据",
        "any": [
          "OOMKilled",
          "cgroup",
          "ExitCode"
        ]
      },
      {
        "label": "保护数据卷和回退",
        "any": [
          "数据卷",
          "备份",
          "digest"
        ]
      },
      {
        "label": "业务检查而非只看running",
        "any": [
          "健康检查",
          "真实请求",
          "重启数"
        ]
      }
    ],
    "followup": {
      "prompt": "镜像里启动脚本执行 service start 后马上成功退出，为什么容器也结束？",
      "reference": "服务被脚本放到后台而作为容器主进程的脚本已经退出。需要用前台运行方式，通常用 exec 将服务作为主进程以正确接收停止信号；如果本来是批处理任务，Exited(0) 是正常结果。",
      "criteria": [
        {
          "label": "后台化主进程退出",
          "any": [
            "后台",
            "主进程",
            "脚本退出"
          ]
        },
        {
          "label": "前台或exec启动",
          "any": [
            "前台",
            "exec",
            "信号"
          ]
        }
      ]
    }
  },
  "382": {
    "criteria": [
      {
        "label": "层缓存顺序与锁文件",
        "any": [
          "锁文件",
          "COPY",
          "依赖层"
        ]
      },
      {
        "label": "BuildKit缓存与跨Runner",
        "any": [
          "cache mount",
          "BuildKit",
          "cache-from"
        ]
      },
      {
        "label": "multi-stage及小上下文",
        "any": [
          "multi-stage",
          "dockerignore",
          "运行镜像"
        ]
      },
      {
        "label": "凭据secret mount",
        "any": [
          "secret mount",
          "ARG",
          "token"
        ]
      },
      {
        "label": "可复现和信任边界",
        "any": [
          "digest",
          "锁定",
          "缓存污染"
        ]
      }
    ],
    "followup": {
      "prompt": "把私有 token 用 ARG 传入并在后一条 RUN 删除，为什么仍不安全？",
      "reference": "构建参数、构建日志、镜像历史或较早的不可变层可能保留 secret，后一层删除不能清除旧层数据。使用受控 secret mount，避免将内容复制进产物；若已泄漏，撤销轮换 token 并审查相关缓存和制品。",
      "criteria": [
        {
          "label": "旧层或历史仍留token",
          "any": [
            "旧层",
            "历史",
            "日志"
          ]
        },
        {
          "label": "secret mount与轮换",
          "any": [
            "secret mount",
            "轮换",
            "撤销"
          ]
        }
      ]
    }
  },
  "448": {
    "criteria": [
      {
        "label": "稳定支付动作键",
        "any": [
          "动作",
          "payment_operation_id",
          "业务唯一"
        ]
      },
      {
        "label": "事务内原子去重与扣减",
        "any": [
          "同一事务",
          "唯一索引",
          "账本"
        ]
      },
      {
        "label": "处理重复与未知响应",
        "any": [
          "未决",
          "查询",
          "参数"
        ]
      },
      {
        "label": "提交后确认",
        "any": [
          "提交",
          "ACK",
          "确认"
        ]
      },
      {
        "label": "重试以及对账补偿",
        "any": [
          "对账",
          "死信",
          "补偿"
        ]
      }
    ],
    "followup": {
      "prompt": "扣款服务提交成功但回执在返回前丢失，消息重投怎么办？",
      "reference": "同一支付动作ID重投，通过业务数据库唯一约束和同事务已提交状态认领；若外部服务结果不明，使用原幂等号查询状态并对账，不能重新生成新号盲扣，确认真实完成后 ACK。",
      "criteria": [
        {
          "label": "复用原动作ID",
          "any": [
            "动作ID",
            "幂等号",
            "唯一"
          ]
        },
        {
          "label": "查确定状态再确认",
          "any": [
            "查询状态",
            "已提交",
            "对账"
          ]
        }
      ]
    }
  },
  "623": {
    "criteria": [
      {
        "label": "需求和SLO",
        "any": [
          "SLO",
          "预算",
          "租户"
        ]
      },
      {
        "label": "检索及重排",
        "any": [
          "分块",
          "混合检索",
          "重排"
        ]
      },
      {
        "label": "权限与版本前置",
        "any": [
          "权限",
          "撤回",
          "知识版本"
        ]
      },
      {
        "label": "缓存隔离及最小日志",
        "any": [
          "缓存键",
          "脱敏",
          "留存"
        ]
      },
      {
        "label": "可信评测和回退",
        "any": [
          "Recall@K",
          "引用",
          "灰度",
          "P95"
        ]
      }
    ],
    "followup": {
      "prompt": "两个租户问的是同一个问题，怎样避免复用缓存时产生越权引用？",
      "reference": "缓存键包含租户、权限范围、知识版本及必要上下文；撤回权限或文档时失效，并在答复返回前核验引用权限。用交叉租户与撤权测试验证，不储存不必要的敏感内容。",
      "criteria": [
        {
          "label": "隔离与版本",
          "any": [
            "租户",
            "权限范围",
            "知识版本"
          ]
        },
        {
          "label": "撤权验证",
          "any": [
            "撤回",
            "失效",
            "核验引用"
          ]
        }
      ]
    }
  },
  "791": {
    "criteria": [
      {
        "label": "正类及混淆矩阵",
        "any": [
          "TP",
          "FP",
          "FN"
        ]
      },
      {
        "label": "精确率召回率含义与计算",
        "any": [
          "Precision",
          "精确率",
          "Recall",
          "召回率"
        ]
      },
      {
        "label": "F1及不平衡",
        "any": [
          "F1",
          "不平衡",
          "PR"
        ]
      },
      {
        "label": "回归指标",
        "any": [
          "MAE",
          "RMSE",
          "R²"
        ]
      },
      {
        "label": "成本阈值及独立评估",
        "any": [
          "阈值",
          "验证集",
          "错误成本"
        ]
      }
    ],
    "followup": {
      "prompt": "模型在1000条中有10条正样本，它全部预测为负，准确率99%，能直接上线吗？",
      "reference": "不能，正类召回为0，精确率分母为0，应明确约定；结合误报漏报成本、PR曲线、阈值及独立数据评估。",
      "criteria": [
        {
          "label": "不能只看accuracy",
          "any": [
            "召回",
            "漏报",
            "不平衡"
          ]
        },
        {
          "label": "下一步证据",
          "any": [
            "PR",
            "阈值",
            "验证"
          ]
        }
      ]
    }
  },
  "819": {
    "criteria": [
      {
        "label": "来源和真实故障层证据",
        "any": [
          "同一源",
          "超时",
          "拒绝"
        ]
      },
      {
        "label": "Service selector/port与EndpointSlice",
        "any": [
          "selector",
          "EndpointSlice",
          "ready"
        ]
      },
      {
        "label": "真实集群域与DNS",
        "any": [
          "DNS",
          "集群域",
          "namespace"
        ]
      },
      {
        "label": "Service数据面及策略两端方向",
        "any": [
          "kube-proxy",
          "数据面",
          "NetworkPolicy"
        ]
      },
      {
        "label": "安全修复与业务回验",
        "any": [
          "权限",
          "复测",
          "请求"
        ]
      }
    ],
    "followup": {
      "prompt": "Pod IP直连成功，Service DNS能解析但VIP连接失败，如何继续？",
      "reference": "从相同源核对Service port/targetPort/protocol及ready端点，确认实际代理模式或其它数据面、源egress和目标ingress策略、节点差异；获准只读查规则，不直接清空或重启。",
      "criteria": [
        {
          "label": "准确缩小至Service路径",
          "any": [
            "端口",
            "数据面",
            "EndpointSlice"
          ]
        },
        {
          "label": "不破坏策略与同源验证",
          "any": [
            "NetworkPolicy",
            "同源",
            "只读"
          ]
        }
      ]
    }
  },
  "822": {
    "criteria": [
      {
        "label": "Deployment/ReplicaSet关系",
        "any": [
          "ReplicaSet",
          "Deployment"
        ]
      },
      {
        "label": "正确配置不可用及额外副本",
        "any": [
          "maxUnavailable",
          "maxSurge"
        ]
      },
      {
        "label": "readiness/startup/liveness区别",
        "any": [
          "readiness",
          "startup",
          "liveness"
        ]
      },
      {
        "label": "进度观测和回滚",
        "any": [
          "rollout status",
          "rollout undo"
        ]
      },
      {
        "label": "数据兼容与业务验证",
        "any": [
          "数据库",
          "兼容",
          "错误率"
        ]
      }
    ],
    "followup": {
      "prompt": "maxSurge=1、maxUnavailable=0 时，新 Pod 始终 readiness 失败，Deployment 会怎样？",
      "reference": "Deployment 会尝试增加一个新副本，但不能以降低可用副本数的方式释放旧实例；更新可能停滞并出现 ProgressDeadlineExceeded。控制器不会自动把所有失败发布回滚，需定位探针/启动或容量后人工回退或修复。",
      "criteria": [
        {
          "label": "旧副本保持及更新停滞",
          "any": [
            "旧副本",
            "停滞",
            "ProgressDeadlineExceeded"
          ]
        },
        {
          "label": "人工处理而非自动回滚",
          "any": [
            "人工回退",
            "rollout undo",
            "修复"
          ]
        }
      ]
    }
  },
  "828": {
    "criteria": [
      {
        "label": "明确处理中及权威库存",
        "any": [
          "待确认",
          "PENDING",
          "库存"
        ]
      },
      {
        "label": "原子条件扣减",
        "any": [
          "UPDATE",
          "条件更新",
          "原子"
        ]
      },
      {
        "label": "订单事件可靠发布与幂等",
        "any": [
          "Outbox",
          "事件ID",
          "幂等"
        ]
      },
      {
        "label": "预留状态机和取消竞态",
        "any": [
          "预占",
          "取消",
          "支付"
        ]
      },
      {
        "label": "故障恢复验证",
        "any": [
          "并发",
          "重复",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "订单状态pending收到库存成功，但支付超时任务同时取消。能直接无条件释放库存吗？",
      "reference": "不能。根据订单/预占唯一ID、可验证支付状态和状态机原子转换，仅释放仍未确认且可取消预留；处理消息重复乱序和未知支付结果，恢复对账。",
      "criteria": [
        {
          "label": "状态机防重复与错误释放",
          "any": [
            "状态",
            "预占",
            "取消"
          ]
        },
        {
          "label": "查实支付与对账",
          "any": [
            "未知",
            "确认",
            "对账"
          ]
        }
      ]
    }
  },
  "829": {
    "criteria": [
      {
        "label": "Outbox同库本地事务",
        "any": [
          "同一事务",
          "Outbox",
          "消息表"
        ]
      },
      {
        "label": "half message和回查状态",
        "any": [
          "半消息",
          "回查",
          "Unknown"
        ]
      },
      {
        "label": "未知结果与持久证据",
        "any": [
          "事务结果",
          "稳定ID",
          "超时"
        ]
      },
      {
        "label": "消费原子幂等",
        "any": [
          "幂等",
          "去重",
          "本地事务"
        ]
      },
      {
        "label": "积压补偿及故障回验",
        "any": [
          "对账",
          "重试",
          "告警"
        ]
      }
    ],
    "followup": {
      "prompt": "本地业务已提交，RocketMQ回查连接一直失败或Outbox relay在收到确认后退出，是否能宣称最终保证成功？",
      "reference": "不可无条件保证；需按具体事务消息回查限制恢复并核对持久事务结果，Outbox保留待发状态并可能重复投递；下游按稳定事件ID幂等，监控积压和对账。",
      "criteria": [
        {
          "label": "结果未知及恢复",
          "any": [
            "回查",
            "待发",
            "持久"
          ]
        },
        {
          "label": "幂等和对账",
          "any": [
            "事件ID",
            "幂等",
            "对账"
          ]
        }
      ]
    }
  },
  "837": {
    "criteria": [
      {
        "label": "load含运行/不可中断任务",
        "any": [
          "D状态",
          "不可中断",
          "可运行"
        ]
      },
      {
        "label": "按时间窗口观察队列",
        "any": [
          "vmstat",
          "1/5/15",
          "run queue"
        ]
      },
      {
        "label": "定位 I/O 和进程",
        "any": [
          "iostat",
          "pidstat",
          "wchan"
        ]
      },
      {
        "label": "PSI 区分资源受阻",
        "any": [
          "PSI",
          "/proc/pressure"
        ]
      },
      {
        "label": "按指标止血和验证",
        "any": [
          "限流",
          "暂停",
          "P99",
          "await"
        ]
      }
    ],
    "followup": {
      "prompt": "iostat 显示某 NVMe 的 %util 约 100%，能否直接认定磁盘带宽已用尽？",
      "reference": "不能。%util 近似反映设备 I/O 请求活动时间；并行设备可能在高 util 下仍有吞吐余量。必须结合 await、队列、读写吞吐、设备能力与业务延迟判定。",
      "criteria": [
        {
          "label": "util不等同吞吐饱和",
          "any": [
            "活动时间",
            "并行",
            "吞吐"
          ]
        },
        {
          "label": "结合等待和队列验证",
          "any": [
            "await",
            "队列",
            "延迟"
          ]
        }
      ]
    }
  },
  "883": {
    "criteria": [
      {
        "label": "上一实例 reason/logs",
        "any": [
          "OOMKilled",
          "lastState",
          "--previous"
        ]
      },
      {
        "label": "容器与宿主限制区分",
        "any": [
          "cgroup",
          "limit",
          "宿主机"
        ]
      },
      {
        "label": "JVM heap 外开销",
        "any": [
          "metaspace",
          "线程栈",
          "直接内存"
        ]
      },
      {
        "label": "回滚/修复根因",
        "any": [
          "回滚",
          "泄漏",
          "Xmx"
        ]
      },
      {
        "label": "按相同负载验证",
        "any": [
          "重启数",
          "GC",
          "压测"
        ]
      }
    ],
    "followup": {
      "prompt": "只设置 -Xmx1024m、容器 limit=1GiB，为什么仍可能 OOMKilled？",
      "reference": "堆可用上限几乎吃满整个容器限额，native/直接内存、线程栈等仍需内存；内存限制还可能计入其他进程与部分文件缓存。根据真实占用留冗余，压测验证，并定位异常增长来源。",
      "criteria": [
        {
          "label": "堆非进程总占用",
          "any": [
            "直接内存",
            "线程栈",
            "native"
          ]
        },
        {
          "label": "预留余量并压测",
          "any": [
            "余量",
            "冗余",
            "压测"
          ]
        }
      ]
    }
  },
  "884": {
    "criteria": [
      {
        "label": "selector 与实际标签",
        "any": [
          "selector",
          "标签"
        ]
      },
      {
        "label": "EndpointSlice ready条件",
        "any": [
          "EndpointSlice",
          "conditions",
          "ready"
        ]
      },
      {
        "label": "Pod/Service 端口核对",
        "any": [
          "targetPort",
          "Pod IP",
          "ClusterIP"
        ]
      },
      {
        "label": "逐层区分 DNS、网络策略、数据面",
        "any": [
          "DNS",
          "NetworkPolicy",
          "kube-proxy"
        ]
      },
      {
        "label": "业务恢复验证",
        "any": [
          "真实调用",
          "5xx",
          "超时"
        ]
      }
    ],
    "followup": {
      "prompt": "标签匹配且 EndpointSlice ready=true，Pod IP 直连成功，但 Service VIP 访问失败，下一步怎么缩小？",
      "reference": "核对 Service 端口/协议及实际源和目标网络策略、kube-proxy 或其他 Service 数据面实现状态，检查节点间差异和 conntrack；从同一源做对照，避免直接重启整个集群。",
      "criteria": [
        {
          "label": "校验 Service port 和协议",
          "any": [
            "port",
            "协议"
          ]
        },
        {
          "label": "检查数据面与节点区别",
          "any": [
            "kube-proxy",
            "数据面",
            "conntrack",
            "网络策略"
          ]
        }
      ]
    }
  },
  "885": {
    "criteria": [
      {
        "label": "区分unauthorized其他错误",
        "any": [
          "unauthorized",
          "凭证",
          "镜像"
        ]
      },
      {
        "label": "核对同namespace和ServiceAccount",
        "any": [
          "命名空间",
          "ServiceAccount",
          "namespace"
        ]
      },
      {
        "label": "凭证安全最小权限",
        "any": [
          "短期",
          "最小权限",
          "dockerconfigjson"
        ]
      },
      {
        "label": "模板spec实际引用",
        "any": [
          "imagePullSecrets",
          "template"
        ]
      },
      {
        "label": "运行证据与轮换",
        "any": [
          "Events",
          "Ready",
          "轮换"
        ]
      }
    ],
    "followup": {
      "prompt": "能否把仓库用户名和密码写在部署YAML或命令历史中来快速修复？",
      "reference": "不应。使用审批秘密管理流程、受保护文件创建同命名空间Secret，只给目标仓库拉取权限，模板引用；检查类型/事件而非打印data，并轮换泄露凭证。",
      "criteria": [
        {
          "label": "秘密不进明文仓库或日志",
          "any": [
            "最小权限",
            "明文",
            "Secret"
          ]
        },
        {
          "label": "正确模板与验证",
          "any": [
            "imagePullSecrets",
            "Events",
            "Ready",
            "模板引用",
            "检查类型/事件"
          ]
        }
      ]
    }
  },
  "888": {
    "criteria": [
      {
        "label": "删除时间与优雅终止",
        "any": [
          "deletionTimestamp",
          "grace",
          "preStop"
        ]
      },
      {
        "label": "节点与finalizer",
        "any": [
          "finalizer",
          "节点",
          "控制器"
        ]
      },
      {
        "label": "检查存储与实际进程",
        "any": [
          "数据卷",
          "存储卷",
          "容器进程",
          "旧实例"
        ]
      },
      {
        "label": "强删的API与真实状态区别",
        "any": [
          "API server",
          "kubelet",
          "双写"
        ]
      },
      {
        "label": "验证业务和数据",
        "any": [
          "业务错误率",
          "数据保护",
          "替代副本"
        ]
      }
    ],
    "followup": {
      "prompt": "失联节点上的数据库 StatefulSet Pod 卡在 Terminating，直接强删会有什么风险？",
      "reference": "控制面不等待旧容器停止，可能创建同身份的新Pod；旧进程仍在写或卷未隔离时会发生双写，先确认节点和数据隔离再由负责人决定。",
      "criteria": [
        {
          "label": "强删不证明旧容器已停",
          "any": [
            "旧容器",
            "旧进程",
            "控制面"
          ]
        },
        {
          "label": "同身份双写隔离",
          "any": [
            "双写",
            "数据卷",
            "存储卷",
            "隔离"
          ]
        }
      ]
    }
  },
  "890": {
    "criteria": [
      {
        "label": "唯一所有者与代次",
        "any": [
          "唯一",
          "owner",
          "令牌"
        ]
      },
      {
        "label": "原子获取与同主范围",
        "any": [
          "Lua",
          "原子",
          "HSET"
        ]
      },
      {
        "label": "重入次数与安全释放",
        "any": [
          "重入",
          "计数",
          "HINCRBY"
        ]
      },
      {
        "label": "租约与丢锁风险",
        "any": [
          "TTL",
          "租期",
          "故障转移"
        ]
      },
      {
        "label": "业务正确性保障",
        "any": [
          "fencing",
          "条件更新",
          "约束"
        ]
      }
    ],
    "followup": {
      "prompt": "A 线程暂停至租期结束，B 已获锁时 A 恢复。为什么不能靠解锁返回值保证库存正确？",
      "reference": "先说明所有者校验防误删；但 TTL 过期后旧持有者可能仍执行，必须让权威资源以条件更新、事务约束或校验 fencing token 拒绝重复/陈旧写入。",
      "criteria": [
        {
          "label": "识别旧执行者",
          "any": [
            "TTL",
            "过期",
            "陈旧"
          ]
        },
        {
          "label": "资源端保护",
          "any": [
            "fencing",
            "条件更新",
            "事务"
          ]
        }
      ]
    }
  },
  "965": {
    "criteria": [
      {
        "label": "前序首节点定根",
        "any": [
          "根A",
          "A是根",
          "前序"
        ]
      },
      {
        "label": "中序划分左右",
        "any": [
          "左子树",
          "中序"
        ]
      },
      {
        "label": "后序左右根正确序列",
        "any": [
          "D E B C A",
          "DEBCA"
        ]
      }
    ],
    "followup": {
      "prompt": "如果节点值有重复，还能保证前序和中序唯一还原树吗？",
      "reference": "仅用重复节点值的序列可能不唯一；需要区分节点身份或使用额外约束。",
      "criteria": [
        {
          "label": "重复导致不唯一",
          "any": [
            "重复",
            "不唯一"
          ]
        },
        {
          "label": "唯一身份或约束",
          "any": [
            "身份",
            "约束"
          ]
        }
      ]
    }
  },
  "1079": {
    "criteria": [
      {
        "label": "rate平均每秒速率与重置",
        "any": [
          "rate",
          "重置",
          "增长率"
        ]
      },
      {
        "label": "irate最近两个样本",
        "any": [
          "irate",
          "两个样本"
        ]
      },
      {
        "label": "increase窗口增长总量",
        "any": [
          "increase",
          "总量"
        ]
      },
      {
        "label": "先rate后聚合",
        "any": [
          "先rate",
          "先计算",
          "sum"
        ]
      },
      {
        "label": "窗口/采样与验证",
        "any": [
          "采样间隔",
          "压测",
          "窗口"
        ]
      }
    ],
    "followup": {
      "prompt": "为什么不能先对所有 Counter 求和，再对合计做 rate？",
      "reference": "不同实例独立重启，聚合后的总值可能下降、回升或被其他实例抵消，导致无法准确识别每个计数器重置。应该逐序列 rate，再按服务等业务维度聚合。",
      "criteria": [
        {
          "label": "聚合可能掩盖重置",
          "any": [
            "掩盖",
            "Counter reset",
            "重置"
          ]
        },
        {
          "label": "逐序列rate再求和",
          "any": [
            "逐序列",
            "先rate",
            "每个实例"
          ]
        }
      ]
    }
  },
  "1130": {
    "criteria": [
      {
        "label": "冷暖条件与实际入口",
        "any": [
          "缓存",
          "无痕",
          "入口"
        ]
      },
      {
        "label": "网络/重定向/验证证据",
        "any": [
          "TTFB",
          "304",
          "Waterfall"
        ]
      },
      {
        "label": "实际SW与HTTP区分",
        "any": [
          "Service Worker",
          "ETag",
          "memory cache"
        ]
      },
      {
        "label": "Main线程与首屏指标",
        "any": [
          "FCP",
          "LCP",
          "Long Task"
        ]
      },
      {
        "label": "对比验证及隐私",
        "any": [
          "复测",
          "弱网",
          "脱敏"
        ]
      }
    ],
    "followup": {
      "prompt": "资源全部显示200但用户等8秒才出现首页，能直接说后端慢吗？",
      "reference": "不能。区分缓存来源、document下载、关键资源、真实主线程执行/布局绘制及数据等待，并用FCP/LCP可交互时点交叉验证。",
      "criteria": [
        {
          "label": "分段证据",
          "any": [
            "Timing",
            "Main",
            "FCP"
          ]
        },
        {
          "label": "相关性不等于根因",
          "any": [
            "验证",
            "缓存",
            "首屏"
          ]
        }
      ]
    }
  },
  "1132": {
    "criteria": [
      {
        "label": "curl累计时间指标",
        "any": [
          "time_namelookup",
          "time_connect",
          "time_appconnect"
        ]
      },
      {
        "label": "用差值拆段且识别TTFB边界",
        "any": [
          "差值",
          "累计",
          "time_starttransfer"
        ]
      },
      {
        "label": "地区/DNS/CDN对照",
        "any": [
          "地区",
          "DNS",
          "CDN"
        ]
      },
      {
        "label": "保留SNI证书与受控排查",
        "any": [
          "--resolve",
          "SNI",
          "证书校验"
        ]
      },
      {
        "label": "联合源站日志与业务回归",
        "any": [
          "upstream",
          "trace ID",
          "P95"
        ]
      }
    ],
    "followup": {
      "prompt": "time_starttransfer=2s，time_appconnect=0.2s，是否能断言数据库用了 1.8s？",
      "reference": "不能。差值还包含请求发送、网络、网关排队/回源、应用线程与业务逻辑、其他依赖。关联请求 ID、网关 upstream 时间及应用 Trace/SQL 指标才能进一步拆分。",
      "criteria": [
        {
          "label": "TTFB不等于数据库时间",
          "any": [
            "请求发送",
            "网络",
            "网关排队"
          ]
        },
        {
          "label": "链路日志进一步拆分",
          "any": [
            "Trace",
            "upstream",
            "SQL指标"
          ]
        }
      ]
    }
  },
  "1133": {
    "criteria": [
      {
        "label": "生命周期与首次未受控",
        "any": [
          "install",
          "waiting",
          "activate"
        ]
      },
      {
        "label": "HTTP与CacheStorage边界",
        "any": [
          "Cache API",
          "HTTP",
          "freshness"
        ]
      },
      {
        "label": "有界导航回退及完整版本",
        "any": [
          "网络优先",
          "完整",
          "版本"
        ]
      },
      {
        "label": "保护私有数据及活动编辑",
        "any": [
          "私有",
          "草稿",
          "skipWaiting"
        ]
      },
      {
        "label": "真实跨代/弱网络测试",
        "any": [
          "弱网",
          "离线",
          "多tab"
        ]
      }
    ],
    "followup": {
      "prompt": "新SW准备好时另一个Tab正在录屏，可以立即skipWaiting并清空老缓存再强刷吗？",
      "reference": "不能。先检查活跃任务，确保新旧完整资源可共存，待安全时点启用；只清无引用旧版本，不能清用户学习/草稿。测试多tab及旧代离线重连。",
      "criteria": [
        {
          "label": "安全启用不强刷",
          "any": [
            "录屏",
            "等待",
            "完整版本",
            "检查活跃任务",
            "安全时点启用",
            "新旧完整资源可共存"
          ]
        },
        {
          "label": "验证数据保留",
          "any": [
            "多tab",
            "离线",
            "草稿"
          ]
        }
      ]
    }
  },
  "1145": {
    "criteria": [
      {
        "label": "同一不可变制品逐级晋级",
        "any": [
          "digest",
          "一次构建",
          "制品"
        ]
      },
      {
        "label": "自动测试和人工门禁",
        "any": [
          "门禁",
          "审批",
          "staging"
        ]
      },
      {
        "label": "环境权限和凭据作用域",
        "any": [
          "受保护环境",
          "最小权限",
          "凭据"
        ]
      },
      {
        "label": "并行部署控制",
        "any": [
          "resource_group",
          "序列化",
          "旧部署"
        ]
      },
      {
        "label": "灰度回退及数据兼容",
        "any": [
          "灰度",
          "回退",
          "migration"
        ]
      }
    ],
    "followup": {
      "prompt": "同一个提交在 staging 测试通过，生产 job 又执行 docker build，为什么仍有风险？",
      "reference": "依赖、基础镜像、构建参数或外部网络可能变化，得到的镜像不再是已测试的二进制制品。将 staging 验证过的不可变 digest 晋级到 prod，环境差异通过受控配置而非重新构建注入。",
      "criteria": [
        {
          "label": "重新构建产生不确定性",
          "any": [
            "依赖变化",
            "基础镜像",
            "不同产物"
          ]
        },
        {
          "label": "晋级已测不可变digest",
          "any": [
            "digest",
            "一次构建",
            "不可变"
          ]
        }
      ]
    }
  },
  "1154": {
    "criteria": [
      {
        "label": "Kafka内部事务处理offset和输出",
        "any": [
          "sendOffsetsToTransaction",
          "Kafka事务",
          "offset"
        ]
      },
      {
        "label": "read_committed只读已提交事务",
        "any": [
          "read_committed",
          "已提交"
        ]
      },
      {
        "label": "MySQL外部副作用不自动原子",
        "any": [
          "MySQL",
          "外部系统",
          "原子域"
        ]
      },
      {
        "label": "业务幂等与本地事务",
        "any": [
          "唯一键",
          "幂等",
          "本地事务"
        ]
      },
      {
        "label": "Outbox及崩溃验证",
        "any": [
          "Outbox",
          "CDC",
          "重投"
        ]
      }
    ],
    "followup": {
      "prompt": "Kafka 消费者事务提交成功，但 MySQL 更新失败，Kafka Exactly-Once 是否保证库存已扣减？",
      "reference": "不保证，MySQL 不在同一个 Kafka 事务内。采用本地事务提交库存及去重+Outbox，确认数据库成功再提交消费位移；遇到故障让消息重投并依赖幂等处理与对账，不能仅依赖 Kafka 事务。",
      "criteria": [
        {
          "label": "外部数据库不在 Kafka事务",
          "any": [
            "MySQL",
            "外部",
            "不保证"
          ]
        },
        {
          "label": "本地事务+幂等与位移",
          "any": [
            "Outbox",
            "幂等",
            "位移"
          ]
        }
      ]
    }
  },
  "1155": {
    "criteria": [
      {
        "label": "恢复位移",
        "any": [
          "提交位移",
          "offset",
          "__consumer_offsets"
        ]
      },
      {
        "label": "处理成功与提交分离",
        "any": [
          "业务完成",
          "位移未提交"
        ]
      },
      {
        "label": "重复消费幂等",
        "any": [
          "幂等",
          "去重"
        ]
      },
      {
        "label": "缺少或无效位移重置",
        "any": [
          "auto.offset.reset",
          "位移不可用"
        ]
      }
    ],
    "followup": {
      "prompt": "数据库写入成功，但提交 offset 前消费者宕机，重启后可能发生什么？",
      "reference": "可能从之前已提交位移重读这条消息；业务侧基于唯一业务键等幂等处理，再在正确时点提交。",
      "criteria": [
        {
          "label": "重复消费原因",
          "any": [
            "重读",
            "重复",
            "已提交位移"
          ]
        },
        {
          "label": "幂等与提交",
          "any": [
            "幂等",
            "唯一键"
          ]
        }
      ]
    }
  },
  "1180": {
    "criteria": [
      {
        "label": "KV缓存历史key/value",
        "any": [
          "key/value",
          "KV Cache",
          "历史 token"
        ]
      },
      {
        "label": "token数条件下增长",
        "any": [
          "token数",
          "线性"
        ]
      },
      {
        "label": "架构精度与批量",
        "any": [
          "KV头",
          "量化",
          "精度",
          "批量"
        ]
      },
      {
        "label": "推理显存其他组成",
        "any": [
          "权重",
          "运行时",
          "中间激活"
        ]
      }
    ],
    "followup": {
      "prompt": "两个模型层数相同，为什么 GQA 模型的 KV Cache 可能更小？",
      "reference": "GQA 使用较少 KV 头共享给多个query头；在其余条件相同时，历史token每层缓存更少。",
      "criteria": [
        {
          "label": "GQA减少KV头",
          "any": [
            "KV 头",
            "KV头",
            "共享"
          ]
        },
        {
          "label": "其余条件相同",
          "any": [
            "其余条件",
            "相同"
          ]
        }
      ]
    }
  },
  "1207": {
    "criteria": [
      {
        "label": "采集/表达式/通知三段",
        "any": [
          "Targets",
          "采集",
          "Alertmanager"
        ]
      },
      {
        "label": "分母、标签和空数据验证",
        "any": [
          "分母",
          "空数据",
          "标签"
        ]
      },
      {
        "label": "Counter先rate后聚合",
        "any": [
          "rate",
          "Counter",
          "sum"
        ]
      },
      {
        "label": "pending/firing与for",
        "any": [
          "pending",
          "firing",
          "for"
        ]
      },
      {
        "label": "低流量门槛和验证",
        "any": [
          "最小请求量",
          "低流量",
          "测试通知"
        ]
      }
    ],
    "followup": {
      "prompt": "Prometheus 已显示 firing，但值班人员手机仍没有通知，优先改 expr 还是检查哪里？",
      "reference": "expr 已触发，应先核实 Prometheus 到 Alertmanager 的发送是否成功，再核查 Alertmanager 的路由匹配、静默/抑制、接收器与下游通知渠道状态；用测试通知证明链路恢复。",
      "criteria": [
        {
          "label": "已触发不改表达式",
          "any": [
            "firing",
            "expr"
          ]
        },
        {
          "label": "检查通知路由抑制及渠道",
          "any": [
            "route",
            "silence",
            "inhibition",
            "receiver",
            "路由匹配",
            "静默",
            "抑制",
            "接收器",
            "通知渠道"
          ]
        }
      ]
    }
  },
  "1227": {
    "criteria": [
      {
        "label": "异步复制与旧主写入风险",
        "any": [
          "异步复制",
          "双主",
          "网络分区"
        ]
      },
      {
        "label": "Sentinel 和具体角色取证",
        "any": [
          "ROLE",
          "INFO replication",
          "offset"
        ]
      },
      {
        "label": "隔离旧主及保留对账",
        "any": [
          "隔离",
          "备份",
          "对账"
        ]
      },
      {
        "label": "min replicas和可用性取舍",
        "any": [
          "min-replicas-to-write",
          "min-replicas-max-lag"
        ]
      },
      {
        "label": "验证故障切换和数据",
        "any": [
          "故障演练",
          "数据丢失",
          "复制延迟"
        ]
      }
    ],
    "followup": {
      "prompt": "设置 min-replicas-to-write=1 是否保证切换时零数据丢失？",
      "reference": "不保证。该设置根据已连接副本和最近 ACK 延迟判断能否接受写，单次写仍可能尚未到新主副本。收紧阈值会减少风险但可能在副本故障时拒写；必须核对一致性目标与对账恢复策略。",
      "criteria": [
        {
          "label": "异步 ACK 不是单写强确认",
          "any": [
            "异步",
            "ACK",
            "单次写"
          ]
        },
        {
          "label": "风险与可用性取舍",
          "any": [
            "拒写",
            "可用性",
            "对账"
          ]
        }
      ]
    }
  },
  "1250": {
    "criteria": [
      {
        "label": "Broker与框架重试边界",
        "any": [
          "Spring",
          "默认",
          "初次"
        ]
      },
      {
        "label": "区分永久与暂态错误",
        "any": [
          "非可重试",
          "退避",
          "反序列化"
        ]
      },
      {
        "label": "恢复器及DLT成功才推进",
        "any": [
          "DeadLetter",
          "DLT",
          "确认"
        ]
      },
      {
        "label": "顺序与poll约束",
        "any": [
          "顺序",
          "max.poll.interval",
          "分区"
        ]
      },
      {
        "label": "幂等告警及对账",
        "any": [
          "幂等",
          "补偿",
          "告警"
        ]
      }
    ],
    "followup": {
      "prompt": "DefaultErrorHandler恢复器把死信发出但Broker未确认或回调失败，能直接提交当前offset吗？",
      "reference": "不能默认为已可靠移交，要让恢复失败可见并保留待处理状态，按实际AckMode确认，在授权环境测试DLT不可用时不跳过，业务幂等并补偿。",
      "criteria": [
        {
          "label": "死信未确认不可推进",
          "any": [
            "确认",
            "恢复失败",
            "offset"
          ]
        },
        {
          "label": "验证与补偿",
          "any": [
            "幂等",
            "对账",
            "告警"
          ]
        }
      ]
    }
  },
  "1252": {
    "criteria": [
      {
        "label": "send语义和异步结果",
        "any": [
          "Future",
          "回调",
          "异步"
        ]
      },
      {
        "label": "新旧SpringAPI版本",
        "any": [
          "CompletableFuture",
          "whenComplete",
          "addCallback"
        ]
      },
      {
        "label": "重试/总时限与max.block边界",
        "any": [
          "delivery.timeout.ms",
          "retry",
          "max.block.ms"
        ]
      },
      {
        "label": "acks/minISR与幂等限制",
        "any": [
          "min.insync.replicas",
          "acks",
          "幂等"
        ]
      },
      {
        "label": "未知结果处理和验证",
        "any": [
          "超时",
          "未知",
          "Outbox",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "Producer因delivery.timeout.ms超时，是否能判定Broker肯定没有写并直接生成新业务ID重发？",
      "reference": "不能，原写入可能成功但确认丢失。记录原稳定事件ID与待确认状态，按业务幂等和可恢复Outbox/对账处理重投；同时检查实际错误和配置。",
      "criteria": [
        {
          "label": "未知结果不可断言未写",
          "any": [
            "超时",
            "未知",
            "确认"
          ]
        },
        {
          "label": "使用稳定ID防副作用",
          "any": [
            "幂等",
            "事件ID",
            "对账"
          ]
        }
      ]
    }
  },
  "1253": {
    "criteria": [
      {
        "label": "Rebalance原因与消费组状态",
        "any": [
          "Rebalance",
          "consumer-groups",
          "lag"
        ]
      },
      {
        "label": "区分poll及心跳/session",
        "any": [
          "max.poll.interval.ms",
          "session timeout",
          "heartbeat"
        ]
      },
      {
        "label": "批次和下游背压",
        "any": [
          "max.poll.records",
          "背压",
          "分区热点"
        ]
      },
      {
        "label": "正确提交offset及幂等",
        "any": [
          "offset",
          "幂等",
          "提前提交"
        ]
      },
      {
        "label": "恢复验证及部署演练",
        "any": [
          "lag",
          "滚动发布",
          "重平衡次数"
        ]
      }
    ],
    "followup": {
      "prompt": "将 max.poll.interval.ms 从 5 分钟调到 1 小时就能解决重复消费吗？",
      "reference": "只能减少某些 poll timeout，无法解决进程失败、下游卡顿、分区变更或 offset 提交与业务副作用不原子的重复问题；长超时还会延长处理失效检测。缩短批次、修复下游并保证业务幂等与正确提交。",
      "criteria": [
        {
          "label": "仅缓解poll超时的边界",
          "any": [
            "poll",
            "超时",
            "失效检测"
          ]
        },
        {
          "label": "下游修复和幂等提交",
          "any": [
            "背压",
            "幂等",
            "offset"
          ]
        }
      ]
    }
  },
  "1347": {
    "criteria": [
      {
        "label": "慢日志与实际瓶颈",
        "any": [
          "慢查询",
          "rows_examined",
          "锁等待"
        ]
      },
      {
        "label": "计划关键字段",
        "any": [
          "EXPLAIN",
          "rows",
          "filtered",
          "key"
        ]
      },
      {
        "label": "ANALYZE实际执行边界",
        "any": [
          "EXPLAIN ANALYZE",
          "实际执行",
          "受控"
        ]
      },
      {
        "label": "复合索引与选择性",
        "any": [
          "复合索引",
          "user_id",
          "created_at"
        ]
      },
      {
        "label": "写入成本与压测",
        "any": [
          "写入成本",
          "P95",
          "压测"
        ]
      }
    ],
    "followup": {
      "prompt": "EXPLAIN 估计 100 行，但 EXPLAIN ANALYZE 实际处理 100 万行，如何判断原因？",
      "reference": "核对统计信息过时、列分布倾斜、关联性、函数/隐式类型转换和查询参数差异；在受控条件下更新统计（例如 ANALYZE TABLE）或改索引/SQL，复查计划与实际耗时，不直接强制固定计划。",
      "criteria": [
        {
          "label": "统计偏差/数据倾斜",
          "any": [
            "统计信息",
            "倾斜",
            "选择性"
          ]
        },
        {
          "label": "受控更新统计和复核",
          "any": [
            "ANALYZE TABLE",
            "复查",
            "实际耗时"
          ]
        }
      ]
    }
  },
  "1406": {
    "criteria": [
      {
        "label": "召回覆盖",
        "any": [
          "召回",
          "候选覆盖"
        ]
      },
      {
        "label": "粗排和精排目标",
        "any": [
          "粗排",
          "精排"
        ]
      },
      {
        "label": "列表重排",
        "any": [
          "重排",
          "多样性"
        ]
      },
      {
        "label": "串行耗时正确",
        "any": [
          "1600ms",
          "2400ms",
          "800ms"
        ]
      },
      {
        "label": "批量实测非理论",
        "any": [
          "批大小",
          "P99",
          "资源竞争"
        ]
      }
    ],
    "followup": {
      "prompt": "粗排2000条、单条0.15毫秒，若都串行，能在50毫秒内完成吗？",
      "reference": "不能，仅粗排串行2000×0.15=300毫秒，超过50毫秒。可以测试批处理与并行、缩小候选或模型开销，但仍需用P99等真实延迟与质量确认。",
      "criteria": [
        {
          "label": "单位算术",
          "any": [
            "300毫秒",
            "300ms"
          ]
        },
        {
          "label": "批量与真实延迟",
          "any": [
            "批处理",
            "P99",
            "并行"
          ]
        }
      ]
    }
  },
  "1434": {
    "criteria": [
      {
        "label": "区分历史快照和实际游标",
        "any": [
          "SQL_ID",
          "child cursor",
          "plan hash"
        ]
      },
      {
        "label": "实际执行统计与估算",
        "any": [
          "DISPLAY_CURSOR",
          "ALLSTATS",
          "A-Rows"
        ]
      },
      {
        "label": "分析基数读等待",
        "any": [
          "基数",
          "逻辑读",
          "等待"
        ]
      },
      {
        "label": "验证好的plan hash再加载",
        "any": [
          "plan_hash_value",
          "已验证",
          "手工加载"
        ]
      },
      {
        "label": "监控回归和授权边界",
        "any": [
          "回退",
          "授权",
          "许可"
        ]
      }
    ],
    "followup": {
      "prompt": "同一SQL_ID有多个 child cursor，怎么避免把慢计划也装进 baseline？",
      "reference": "首先按实际执行指标比较代表性参数、定位已验证好的 plan_hash_value，再按正确游标来源加载选定计划；手工加载不会自动证明它更快，变更后回验并保留回退。",
      "criteria": [
        {
          "label": "明确目标计划",
          "any": [
            "plan_hash_value",
            "child cursor"
          ]
        },
        {
          "label": "证明与回退",
          "any": [
            "实际执行",
            "回验",
            "回退"
          ]
        }
      ]
    }
  },
  "1555": {
    "criteria": [
      {
        "label": "Trace与父Span上下文",
        "any": [
          "Trace ID",
          "Span ID",
          "traceparent"
        ]
      },
      {
        "label": "inject/extract与代理/异步",
        "any": [
          "inject",
          "extract",
          "消息元数据"
        ]
      },
      {
        "label": "关联日志及导出取证",
        "any": [
          "日志关联",
          "collector",
          "exporter"
        ]
      },
      {
        "label": "head/tail取舍",
        "any": [
          "head sampling",
          "tail sampling",
          "采样"
        ]
      },
      {
        "label": "baggage与隐私边界",
        "any": [
          "baggage",
          "个人数据",
          "信任边界"
        ]
      }
    ],
    "followup": {
      "prompt": "将每个用户的 ID 放入 Prometheus label，并同时做 baggage，有什么风险？",
      "reference": "大量唯一值会产生高基数时间序列，增加存储和查询成本；baggage 会跨服务边界传播，可能暴露个人信息。用低基数业务维度做指标；如确需受控排障，在授权且最小化的日志/trace 允许字段中记录脱敏标识。",
      "criteria": [
        {
          "label": "高基数成本",
          "any": [
            "高基数",
            "时间序列"
          ]
        },
        {
          "label": "跨界隐私和最小化",
          "any": [
            "隐私",
            "脱敏",
            "个人信息",
            "最小化"
          ]
        }
      ]
    }
  },
  "1604": {
    "criteria": [
      {
        "label": "共同可见评分",
        "any": [
          "共同评分",
          "pairs"
        ]
      },
      {
        "label": "相似度归一",
        "any": [
          "余弦",
          "cosine"
        ]
      },
      {
        "label": "正确加权平均",
        "any": [
          "权重和",
          "/den"
        ]
      },
      {
        "label": "避免已评分",
        "any": [
          "未观察",
          "R[uid][i]!=0"
        ]
      },
      {
        "label": "边界与评估",
        "any": [
          "冷启动",
          "时间划分"
        ]
      }
    ],
    "followup": {
      "prompt": "同一候选两个近邻评分5、3，相似度0.8和0.2。加权均值是多少？只有相似度0.2的一个邻居给4分呢？",
      "reference": "前者(0.8×5+0.2×3)/(0.8+0.2)=4.6，后者(0.2×4)/0.2=4。权重和为0或无邻居时应明确回退。",
      "criteria": [
        {
          "label": "归一结果",
          "any": [
            "4.6"
          ]
        },
        {
          "label": "单邻居和零权重",
          "any": [
            "0.2×4",
            "权重和为0",
            "无邻居"
          ]
        }
      ]
    }
  },
  "1614": {
    "criteria": [
      {
        "label": "区分阻塞死锁膨胀",
        "any": [
          "阻塞",
          "死锁",
          "MVCC"
        ]
      },
      {
        "label": "锁链取证",
        "any": [
          "pg_stat_activity",
          "pg_blocking_pids",
          "pg_locks"
        ]
      },
      {
        "label": "旧行和autovacuum指标",
        "any": [
          "n_dead_tup",
          "autovacuum",
          "长事务"
        ]
      },
      {
        "label": "协调事务和维护风险",
        "any": [
          "rollback",
          "强锁",
          "VACUUM FULL"
        ]
      },
      {
        "label": "验证等待和增长趋势",
        "any": [
          "查询延迟",
          "死元组",
          "表大小"
        ]
      }
    ],
    "followup": {
      "prompt": "普通 VACUUM 执行成功，但 df 看到的磁盘占用没下降，是故障吗？",
      "reference": "不一定。普通 VACUUM 主要将旧行版本释放成表内可复用空间，通常不会像重写表那样明显归还操作系统空间。真正需要缩小文件时评估额外空间、强锁、维护窗口和备份，再选适合的重写/维护方案。",
      "criteria": [
        {
          "label": "普通VACUUM回收内部空间",
          "any": [
            "可复用",
            "表内",
            "内部空间"
          ]
        },
        {
          "label": "FULL强锁与维护窗",
          "any": [
            "VACUUM FULL",
            "强锁",
            "维护窗口"
          ]
        }
      ]
    }
  },
  "1629": {
    "criteria": [
      {
        "label": "首访与导航分段",
        "any": [
          "TTFB",
          "LCP",
          "hydration"
        ]
      },
      {
        "label": "服务端到下游证据",
        "any": [
          "请求ID",
          "链路",
          "Nitro"
        ]
      },
      {
        "label": "重复请求版本边界",
        "any": [
          "useAsyncData",
          "useFetch",
          "payload"
        ]
      },
      {
        "label": "性能优化与共享缓存隔离",
        "any": [
          "个性化",
          "缓存",
          "lazy"
        ]
      },
      {
        "label": "弱网多账号回验",
        "any": [
          "弱网",
          "账号",
          "时延"
        ]
      }
    ],
    "followup": {
      "prompt": "服务端接口90ms，浏览器仍等4秒，直接开启共享缓存就能解决吗？",
      "reference": "不能。先按同请求区分连接、HTML、静态资源、hydration和重复请求；公共页面才可按规则缓存，用户身份数据不共享；优化后测首访、返回和多账号。",
      "criteria": [
        {
          "label": "定位证据",
          "any": [
            "TTFB",
            "hydration",
            "请求"
          ]
        },
        {
          "label": "缓存安全",
          "any": [
            "私有",
            "个性化",
            "多账号"
          ]
        }
      ]
    }
  },
  "1635": {
    "criteria": [
      {
        "label": "区分heap/external/RSS",
        "any": [
          "heapUsed",
          "external",
          "RSS"
        ]
      },
      {
        "label": "等量负载与GC基线",
        "any": [
          "GC",
          "平台",
          "同等负载"
        ]
      },
      {
        "label": "证据引用路径",
        "any": [
          "retained size",
          "引用",
          "快照"
        ]
      },
      {
        "label": "安全隔离与脱敏",
        "any": [
          "暂停",
          "隔离",
          "敏感数据"
        ]
      },
      {
        "label": "修复及验证",
        "any": [
          "TTL",
          "清理",
          "回测"
        ]
      }
    ],
    "followup": {
      "prompt": "heapUsed空闲后稳定但RSS不断增加，能断言JS对象泄漏并立刻在生产抓两次快照吗？",
      "reference": "不能。RSS包括原生分配、Buffer/外部内存、分配器等；查external与arrayBuffers、原生指标，必要时获准隔离副本采集并防快照停顿及泄露。",
      "criteria": [
        {
          "label": "堆与RSS不同",
          "any": [
            "external",
            "原生",
            "Buffer"
          ]
        },
        {
          "label": "取证风险",
          "any": [
            "隔离",
            "快照",
            "授权"
          ]
        }
      ]
    }
  },
  "1646": {
    "criteria": [
      {
        "label": "Profiler确认瓶颈",
        "any": [
          "Profiler",
          "等待",
          "trace"
        ]
      },
      {
        "label": "并发及prefetch",
        "any": [
          "prefetch",
          "AUTOTUNE",
          "interleave"
        ]
      },
      {
        "label": "缓存随机性语义",
        "any": [
          "cache",
          "shuffle",
          "随机增强"
        ]
      },
      {
        "label": "形状与数据完整性",
        "any": [
          "batch",
          "shard",
          "drop_remainder"
        ]
      },
      {
        "label": "相同条件对比吞吐内存",
        "any": [
          "吞吐",
          "样本",
          "内存"
        ]
      }
    ],
    "followup": {
      "prompt": "缓存放在随机数据增强之后的第一轮吞吐很快，应该保留吗？",
      "reference": "需要先确认期望语义：cache后会复用首次缓存的增强结果；需每轮变化则将随机增强移到cache之后并核对shuffle、重复与内存。",
      "criteria": [
        {
          "label": "识别随机结果固定",
          "any": [
            "随机增强",
            "缓存",
            "固定"
          ]
        },
        {
          "label": "调整及验证",
          "any": [
            "cache后",
            "样本",
            "吞吐"
          ]
        }
      ]
    }
  },
  "1693": {
    "criteria": [
      {
        "label": "分级授权与及时遏制",
        "any": [
          "授权",
          "分级",
          "隔离"
        ]
      },
      {
        "label": "可信证据、哈希和保管",
        "any": [
          "证据",
          "哈希",
          "保管"
        ]
      },
      {
        "label": "识别受影响范围与假设",
        "any": [
          "范围",
          "身份",
          "假设"
        ]
      },
      {
        "label": "可信重建与凭据治理",
        "any": [
          "重建",
          "凭据",
          "入口"
        ]
      },
      {
        "label": "恢复验证与复盘",
        "any": [
          "恢复",
          "验证",
          "复盘"
        ]
      }
    ],
    "followup": {
      "prompt": "疑似横向扩散正在持续，但还未拿到完整内存镜像。应该先做什么？",
      "reference": "优先按授权预案及时隔离、保护业务及数据，同时尽可能保存已有只读证据；由可信管理路径收集最小必要材料，记录未取到的证据及原因，不无限延误遏制。",
      "criteria": [
        {
          "label": "持续危害时优先遏制",
          "any": [
            "隔离",
            "遏制",
            "预案"
          ]
        },
        {
          "label": "同步保全及记记录",
          "any": [
            "证据",
            "保全",
            "记录"
          ]
        }
      ]
    }
  },
  "2031": {
    "criteria": [
      {
        "label": "健康颜色取决于主副分片",
        "any": [
          "主分片",
          "副本",
          "red",
          "yellow"
        ]
      },
      {
        "label": "分片原因与磁盘诊断",
        "any": [
          "allocation/explain",
          "_cat/shards",
          "水位"
        ]
      },
      {
        "label": "内存和写线程池分开诊断",
        "any": [
          "heap",
          "GC",
          "thread_pool",
          "rejected"
        ]
      },
      {
        "label": "安全恢复与限流",
        "any": [
          "限流",
          "快照",
          "恢复节点"
        ]
      },
      {
        "label": "业务写入/搜索回归",
        "any": [
          "写入成功率",
          "查询",
          "分片恢复"
        ]
      }
    ],
    "followup": {
      "prompt": "allocation explain 显示没有有效主分片副本，能直接分配空主分片让集群变绿吗？",
      "reference": "这可能永久丢失原分片数据，只能在确认无可恢复副本与快照、明确业务影响、授权并备份现状后作为最后手段；先恢复原节点、验证快照和重建索引来源。",
      "criteria": [
        {
          "label": "空主分片的数据丢失风险",
          "any": [
            "丢失",
            "空主分片",
            "永久"
          ]
        },
        {
          "label": "优先恢复可用副本与快照",
          "any": [
            "快照",
            "有效副本",
            "恢复原节点"
          ]
        }
      ]
    }
  },
  "2135": {
    "criteria": [
      {
        "label": "正确loss logits",
        "any": [
          "from_logits=True"
        ]
      },
      {
        "label": "梯度记录范围",
        "any": [
          "GradientTape",
          "梯度"
        ]
      },
      {
        "label": "预热真实更新",
        "any": [
          "LearningRateSchedule",
          "optimizer.iterations"
        ]
      },
      {
        "label": "裁剪在更新前",
        "any": [
          "clip_by_global_norm"
        ]
      },
      {
        "label": "梯度边界",
        "any": [
          "None",
          "nonfinite"
        ]
      }
    ],
    "followup": {
      "prompt": "base_lr=0.002，预热20个step，采用示例(step+1)/20的schedule，step 0、19、20的学习率？",
      "reference": "step 0是0.0001，step 19达到0.002，之后保持0.002；schedule读optimizer迭代步数。若混合精度先按API恢复梯度尺度再裁剪。",
      "criteria": [
        {
          "label": "线性预热数值",
          "any": [
            "0.0001",
            "0.002"
          ]
        },
        {
          "label": "优化器步数或scale",
          "any": [
            "迭代步数",
            "梯度尺度"
          ]
        }
      ]
    }
  },
  "2211": {
    "criteria": [
      {
        "label": "序列维倒数第二",
        "any": [
          "shape[-2]",
          "倒数第二维"
        ]
      },
      {
        "label": "因果下三角",
        "any": [
          "tril",
          "下三角"
        ]
      },
      {
        "label": "softmax前屏蔽",
        "any": [
          "masked_fill",
          "负无穷"
        ]
      },
      {
        "label": "缓存偏移",
        "any": [
          "缓存",
          "位置偏移"
        ]
      },
      {
        "label": "数值例",
        "any": [
          "[1,2,4]",
          "1.,2.,4."
        ]
      }
    ],
    "followup": {
      "prompt": "V每个位置分别为2、4、9，Q/K全0，无padding，因果注意力输出三位置是什么？",
      "reference": "第一位置2，第二位置平均(2+4)/2=3，第三位置(2+4+9)/3=5。原因是下三角保留可见位置并在每行softmax归一。",
      "criteria": [
        {
          "label": "正确输出",
          "any": [
            "2，第二位置",
            "第三位置",
            "=5"
          ]
        },
        {
          "label": "可见及归一化",
          "any": [
            "下三角",
            "softmax"
          ]
        }
      ]
    }
  },
  "2301": {
    "criteria": [
      {
        "label": "确定超时在哪一跳",
        "any": [
          "上游",
          "逐跳",
          "网关日志"
        ]
      },
      {
        "label": "upstream计时区分阶段",
        "any": [
          "upstream_connect_time",
          "upstream_response_time",
          "upstream_header_time"
        ]
      },
      {
        "label": "核对应用与依赖",
        "any": [
          "连接池",
          "线程池",
          "慢SQL",
          "链路追踪"
        ]
      },
      {
        "label": "有证据止血和回退",
        "any": [
          "摘除",
          "回滚",
          "限流"
        ]
      },
      {
        "label": "超时非幂等与业务验证",
        "any": [
          "幂等",
          "POST",
          "对账"
        ]
      }
    ],
    "followup": {
      "prompt": "一笔扣款请求收到 504，业务方能立刻重新扣款吗？",
      "reference": "不能。上游可能已执行成功但响应未按时到达。按原业务订单号查询状态，或用同一幂等键安全重放；服务端唯一键/去重记录与事务保证不会多次扣款，未解决时走对账补偿。",
      "criteria": [
        {
          "label": "504不证明没有执行",
          "any": [
            "已经执行",
            "未知",
            "响应"
          ]
        },
        {
          "label": "同幂等键/状态查询",
          "any": [
            "幂等键",
            "查询状态",
            "对账"
          ]
        }
      ]
    }
  }
};

;/* ===== << js/mock-rubrics.js ===== */

;/* ===== >> js/mock-depth.js ===== */
/* 实战面试的本机作答、题目抽取、可解释的关键词核对。不把词语匹配称作评分。 */
window.MockDepth = (() => {
  "use strict";
  const KEY = "iti_mock_depth_private_v1";
  const MAX_MAIN = 2500, MAX_FOLLOW = 1500;
  const ID = /^[a-z0-9]+-[a-z0-9]+$/;
  const sceneTypes = new Set(["场景题","故障排查题","系统设计题","配置题","方案设计题","性能优化题"]);
  const text = (x, n) => typeof x === "string" ? x.slice(0, n) : "";
  function normalized(s) {
    return String(s || "").normalize("NFKC").toLowerCase().replace(/[\s\-_/]+/g, "");
  }
  const isWithdrawn=q=>!!(q?._qualityWithdrawn||window.Services?.isOfficialWithdrawn?.(q));
  function rubric(q) {
    if(!q||isWithdrawn(q)||q._qualitySeed||q._qualityLocal||q._qualityImported||window.Services?.qualityFence?.anchor?.adminRubricStaleIds?.includes(q?.id))return null;
    const item = window.InterviewRubrics?.[String(q.id)];
    return item && Array.isArray(item.criteria) && item.followup && typeof item.followup.prompt === "string" ? item : null;
  }
  function followup(q, mainAnswer = "") {
    if(isWithdrawn(q))return {prompt:"本题已下线，暂停追问练习。",reference:"原有作答记录保留。",criteria:[],curated:false};
    const curated = rubric(q);
    if (curated) {
      const missed=coverage(mainAnswer,curated.criteria).rows.find(x=>!x.matched);
      const probe=String(mainAnswer||"").trim()&&missed ? "补充核对：刚才未检测到「"+missed.label+"」相关表述。可结合实际场景说明它的作用与边界。关键词未命中不代表没有讲到；该补充不纳入专用追问考点统计。" : "";
      return { ...curated.followup, curated: true, probe };
    }
    const prompt = sceneTypes.has(q.type) ? "如果按你的方案处理后问题仍然存在，你会先用什么证据排除其他原因？什么时候应停止操作、回滚或升级给其他同事？"
      : q.type === "编程题" || q.type === "计算题" ? "请再说明边界情况、复杂度或计算假设，以及怎样设计一个能验证正确性的用例。"
      : "请举一个具体工程例子，说明你的做法适用的条件、一个常见反例，以及如何验证它的效果。";
    const reference = sceneTypes.has(q.type) ? "复盘自己提出的假设，补充可观测证据、失败分支、业务风险、回滚条件和验证指标。结合本题参考答案核对，不能仅靠术语判断。"
      : "结合本题标准答案，检查概念或算法是否准确、是否给出可复现的例子、边界、权衡和验证方式。此为通用反思提示，不是本题专用标准答案。";
    return { prompt, reference, criteria: [], curated: false };
  }
  function coverage(answer, criteria) {
    const val = normalized(answer), hasAnswer = !!String(answer || "").trim();
    const rows = (Array.isArray(criteria) ? criteria : []).slice(0, 8).flatMap(c => {
      if (!c || typeof c.label !== "string" || !Array.isArray(c.any)) return [];
      const aliases = c.any.filter(a => typeof a === "string" && normalized(a).length >= 2).slice(0, 16);
      if (!aliases.length) return [];
      const matched = hasAnswer ? aliases.filter(a => val.includes(normalized(a))) : [];
      return [{ label: c.label.slice(0, 180), matched: matched.length > 0, hits: matched.slice(0, 3) }];
    });
    return { rows, count: rows.filter(r => r.matched).length, total: rows.length, hasAnswer };
  }
  function sanitizeGrade(j) {
    if (!j || !Number.isFinite(j.score) || j.score < 0 || j.score > 100) return null;
    const dims = {};
    for (const k of ["correct","complete","clarity"]) if (Number.isFinite(j.dims?.[k])) dims[k] = Math.round(Math.max(0,Math.min(100,j.dims[k])));
    return { score: Math.round(j.score), verdict: text(j.verdict,30), dims,
      comment: text(j.comment,1000), missing: Array.isArray(j.missing) ? j.missing.slice(0,8).map(x=>text(x,300)).filter(Boolean) : [],
      improved: text(j.improved,3000), cached: !!j.cached };
  }
  function cleanRow(row) {
    const src = row && typeof row === "object" ? row : {};
    return { draft: text(src.draft,MAX_MAIN), follow: text(src.follow,MAX_FOLLOW),
      locked: !!src.locked, reviewed: !!src.reviewed, skipped: !!src.skipped, followSkipped: !!src.followSkipped,
      ms: Number.isFinite(src.ms) && src.ms >= 0 ? Math.min(86400000,Math.round(src.ms)) : 0,
      grade: sanitizeGrade(src.grade) };
  }
  function readAll() {
    try { const d=JSON.parse(localStorage.getItem(KEY)||"{}"); return d && typeof d==="object" && !Array.isArray(d) ? d : {}; }
    catch (_) { return {}; }
  }
  function cleanSession(s) {
    if (!s || typeof s !== "object" || !ID.test(s.id) || !Number.isSafeInteger(s.posId) ||
        !Array.isArray(s.ids) || s.ids.length > 20 || s.ids.some(x => !Number.isSafeInteger(x) || x<=0)) return null;
    const ids=[...new Set(s.ids)], rows=Object.create(null);
    for (const id of ids) rows[id]=cleanRow(s.rows?.[id]);
    const marks={};
    for(const id of ids)if(["master","familiar","unknown"].includes(s.marks?.[id]))marks[id]=s.marks[id];
    return { id:s.id,posId:s.posId,years:text(s.years,20),ids,rows,marks,at:Number.isFinite(s.at)?s.at:0,
      completedAt:Number.isFinite(s.completedAt)?s.completedAt:0,elapsed:Number.isFinite(s.elapsed)?Math.max(0,s.elapsed):0 };
  }
  function load(id) { return ID.test(String(id||"")) ? cleanSession(readAll()[id]) : null; }
  function save(session) {
    const s=cleanSession(session);
    if(!s)return false;
    const records=readAll();records[s.id]=s;
    // 只限制已经完成的本机复盘，不在没有提示的情况下丢弃未完成回答。
    const completed=Object.values(records).filter(x=>x?.completedAt).sort((a,b)=>b.completedAt-a.completedAt);
    for(const old of completed.slice(8))delete records[old.id];
    try{localStorage.setItem(KEY,JSON.stringify(records));return true;}catch(_){return false;}
  }
  function create(s) {
    const row=cleanSession({ ...s, rows:{}, marks:{}, at:Date.now() });
    return row && save(row) ? row : null;
  }
  function remove(id) {
    const all=readAll();delete all[id];
    try{localStorage.setItem(KEY,JSON.stringify(all));return true;}catch(_){return false;}
  }
  function recent() {return Object.values(readAll()).map(cleanSession).filter(x=>x?.completedAt).sort((a,b)=>b.completedAt-a.completedAt);}
  function complete(s,ms,marks) {s.completedAt=Date.now();s.elapsed=ms;s.marks={...marks};return save(s);}
  function select(preferred, matched, skills, num, deep, random=Math.random) {
    matched=matched.filter(q=>q&&!isWithdrawn(q));
    preferred=preferred.filter(q=>q&&!isWithdrawn(q));
    const roleIds=new Set(matched.map(q=>q.id));
    const primary=[...new Map(preferred.filter(q=>roleIds.has(q.id)).map(q=>[q.id,q])).values()];
    const preferredIds=new Set(primary.map(q=>q.id));
    const rest=[...new Map(matched.filter(q=>!preferredIds.has(q.id)).map(q=>[q.id,q])).values()];
    const candidates=[...primary,...rest], n=Math.min(Number(num)||0,candidates.length,20);
    if(n<=0)return [];
    const choose=[],used=new Set(),covered=new Set(),catCount=new Map();
    let sceneCount=0,curatedCount=0;
    const availableScene=(primary.length>=n?primary:candidates).filter(q=>sceneTypes.has(q.type)).length;
    const sceneGoal=deep?Math.min(availableScene,Math.ceil(n*.6)):0;
    const curatedGoal=deep?Math.min((primary.length>=n?primary:candidates).filter(rubric).length,Math.max(1,Math.min(3,Math.floor(n/3)))):0;
    const keyed=q=>skills.reduce((acc,s,idx)=>acc+(s.matches(q)?(Number(s.weight)||1)*(covered.has(idx) ? .25 : 1):0),1);
    while(choose.length<n){
      let pool=primary.filter(q=>!used.has(q.id));
      if(!pool.length)pool=rest.filter(q=>!used.has(q.id));
      // 每隔一题优先场景/排障，并在最后若配额不足时优先补齐；不越过岗位题池。
      if(deep&&sceneCount<sceneGoal&&(choose.length%2===0||n-choose.length<=sceneGoal-sceneCount)){
        const scenes=pool.filter(q=>sceneTypes.has(q.type));
        if(scenes.length)pool=scenes;
      }
      if(deep&&curatedCount<curatedGoal&&(choose.length%3===0||n-choose.length<=curatedGoal-curatedCount)){
        const curated=pool.filter(rubric);
        if(curated.length)pool=curated;
      }
      const next=pool.map(q=>{
        const variety=1/(1+(catCount.get(q.categoryId)||0)*.6);
        const reviewed=deep&&rubric(q)?1.8:1;
        const w=Math.max(.05,keyed(q)*variety*reviewed);
        const r=Math.max(1e-12,Math.min(.999999999999,Number(random())||0));
        return {q,key:-Math.log(r)/w};
      }).sort((a,b)=>a.key-b.key)[0]?.q;
      if(!next)break;
      used.add(next.id);choose.push(next);
      if(sceneTypes.has(next.type))sceneCount++;
      if(rubric(next))curatedCount++;
      catCount.set(next.categoryId,(catCount.get(next.categoryId)||0)+1);
      skills.forEach((s,idx)=>{if(s.matches(next))covered.add(idx);});
    }
    return choose;
  }
  function summary(pool,session){
    let answers=0,followups=0,reviewed=0,curated=0,matched=0,total=0,ai=0,ms=0;
    const rows=pool.map(q=>{
      const r=cleanRow(session?.rows?.[q.id]), valid=r.locked&&!r.skipped&&!!r.draft.trim(), fvalid=r.reviewed&&!r.followSkipped&&!!r.follow.trim();
      if(valid)answers++;if(fvalid)followups++;if(r.reviewed)reviewed++; if(r.grade)ai++; ms+=r.ms;
      const spec=rubric(q), main=valid&&spec?coverage(r.draft,spec.criteria):null,
        extra=fvalid&&spec?coverage(r.follow,spec.followup.criteria):null;
      if(main){curated++;matched+=main.count;total+=main.total;}
      if(extra){matched+=extra.count;total+=extra.total;}
      return {q,r,main,extra,mark:session?.marks?.[q.id]||"skip"};
    });
    return {answers,followups,reviewed,curated,matched,total,ai,ms,rows};
  }
  return { KEY, MAX_MAIN, MAX_FOLLOW, normalized, rubric, followup, coverage, sanitizeGrade, cleanRow, create, load, save, remove, recent, complete, select, summary };
})();

;/* ===== << js/mock-depth.js ===== */

;/* ===== >> js/ai-revision-common.js ===== */
/* AI revision v2 shared protocol. Canonical JSON + P-256 receipt; no secret. */
(function(g){
"use strict";
const E=new TextEncoder(), POLICY="iti-ai-v2", PROMPTS={variant:"variant-20260927e-v2",grade:"grade-20260927g-v2"};
const hashRE=/^[a-f0-9]{64}$/;
function canonical(v){
  if(v===null||typeof v==="boolean"||typeof v==="string")return JSON.stringify(v);
  if(typeof v==="number"&&Number.isFinite(v))return JSON.stringify(v);
  if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
  if(v&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
  throw Error("invalid canonical value");
}
const u8=v=>typeof v==="string"?E.encode(v):v;
async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",u8(v))),n=>n.toString(16).padStart(2,"0")).join("");}
const digest=v=>hash(canonical(v));
const clip=(v,n)=>String(v??"").trim().slice(0,n);
function project(q){
 if(!q||!Number.isSafeInteger(q.id)||q.id<1||!Number.isSafeInteger(q.createdAt)||!Number.isSafeInteger(q.categoryId)||q.status!=="published")throw Error("非正式公开题");
 const v={id:q.id,createdAt:q.createdAt,categoryId:q.categoryId,status:q.status};
 for(const k of ["title","body","answer","source","type"]){if(typeof q[k]!=="string")throw Error("题目字段缺失");v[k]=q[k];}
 if(!Array.isArray(q.tags)||q.tags.some(t=>typeof t!=="string")||!q.answer.trim()||!q.title.trim())throw Error("题目正文未就绪");
 v.tags=q.tags.slice();return v;
}
const legacy=q=>({id:q.id,title:q.title,answer:q.answer});
const owner=id=>hash("iti-ai-owner-v2:"+String(id));
const answerDigest=my=>hash("iti-ai-answer-v2:"+my);
const profile=p=>({release:p.release,version:p.version,at:p.at,bankSha:p.bankSha,receiptSha:p.receiptSha,manifestSha:p.manifestSha,contentProof:p.contentProof});
function validProfile(p){return !!p&&/^20[0-9]{6}[a-z]$/.test(p.release)&&Number.isSafeInteger(p.version)&&p.version>=131&&Number.isSafeInteger(p.at)&&[p.bankSha,p.receiptSha,p.manifestSha,p.contentProof].every(v=>hashRE.test(v));}
const equal=(a,b)=>canonical(a)===canonical(b);
const bankIdentity=p=>({version:p.version,at:p.at,bankSha:p.bankSha});
const bankProof=p=>({...bankIdentity(p),contentProof:p.contentProof});
const contentDescriptor=o=>({bank:bankIdentity(o.profile),manifestContentSha:o.manifestContentSha,receiptContentSha:o.receiptContentSha,shards:o.shards});
function pubJwk(j){
 if(!j||j.kty!=="EC"||j.crv!=="P-256"||!/^[-_A-Za-z0-9]{43}$/.test(j.x)||!/^[-_A-Za-z0-9]{43}$/.test(j.y))throw Error("AI验签密钥配置有误");
 return {kty:"EC",crv:"P-256",x:j.x,y:j.y};
}
const keyId=j=>digest(pubJwk(j));
function b64(a){return btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function unb64(s){if(typeof s!=="string"||!/^[-_A-Za-z0-9]{86}$/.test(s))throw Error("invalid signature");return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=="),c=>c.charCodeAt(0));}
async function makeSigner(jwk){
 const pub=pubJwk(jwk), id=await keyId(pub);
 const key=await crypto.subtle.importKey("jwk",{...pub,d:jwk.d},{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
 return {id,pub,async sign(payload){const data={policy:POLICY,keyId:id,payload};return {...data,signature:b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,E.encode(canonical(data))))};}};
}
async function makeVerifier(jwk){
 const pub=pubJwk(jwk),id=await keyId(pub),key=await crypto.subtle.importKey("jwk",pub,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
 return async function(proof){
  try{if(!proof||proof.policy!==POLICY||proof.keyId!==id)return false;
   const data={policy:proof.policy,keyId:proof.keyId,payload:proof.payload};
   return await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,unb64(proof.signature),E.encode(canonical(data)));
  }catch(_){return false;}
 };
}
const score=v=>Number.isInteger(v)&&v>=0&&v<=100;
function validResult(kind,r){
 if(!r||typeof r!=="object")return false;
 if(kind==="variant")return Array.isArray(r.variants)&&r.variants.length>=1&&r.variants.length<=3&&r.variants.every(x=>x&&typeof x.title==="string"&&x.title.length>=6&&typeof x.answer==="string"&&x.answer.length>=30&&typeof x.focus==="string");
 return score(r.score)&&["优秀","合格","不合格"].includes(r.verdict)&&r.dims&&["correct","complete","clarity"].every(k=>score(r.dims[k]))&&typeof r.comment==="string"&&Array.isArray(r.missing)&&r.missing.every(x=>typeof x==="string")&&typeof r.improved==="string";
}
function live(p,now){return p&&Number.isSafeInteger(p.issuedAt)&&Number.isSafeInteger(p.expiresAt)&&p.issuedAt<=now+60000&&p.expiresAt>now&&p.expiresAt>p.issuedAt;}
const C={POLICY,PROMPTS,hashRE,canonical,hash,digest,clip,project,legacy,owner,answerDigest,profile,validProfile,equal,bankIdentity,bankProof,contentDescriptor,pubJwk,keyId,makeSigner,makeVerifier,validResult,live};
g.AIRevisionCommon=C;if(typeof module==="object"&&module.exports)module.exports=C;
})(globalThis);

;/* ===== << js/ai-revision-common.js ===== */

;/* ===== >> js/ai-revision-trust.js ===== */
/* Generated from approved release. Public verification key only. */
globalThis.IAITrust={"profile":{"release":"20270102g","version":132,"at":1798363333183,"bankSha":"1c9890a5b1d679b2c0ed303d238abda756c97aeb4c08d214e6ea67d8fb264441","receiptSha":"7d06728c681c27a947550bd74bf2ebcc4d0316ea241681394a891ae782e16093","manifestSha":"5a2a81928fb5b4669ab53d241e8be5d4374dbefea06aab0c3d9fb2bfbe5d985d","contentProof":"133d32658ba6f74f5af8fcefa77421e6819535bb002c43675777fa00dcbb7b6b"},"key":{"kty":"EC","crv":"P-256","x":"8eGT0QubO-wDDxRVZRp7MAGKuTSiU9aEBUWlbJjDkv0","y":"s2LaAXq8gvxuwieU9zGcWWus7UdlNsyJ4i-1A1fW0TU"}};

;/* ===== << js/ai-revision-trust.js ===== */

;/* ===== >> js/ai-revision-client.js ===== */
/* Versioned online AI, current-release signature verification and owner-scoped local cache. */
(function(g){
"use strict";
const C=g.AIRevisionCommon,PREFIX="iti_ai_receipt_v2:";
const fail=(s,status)=>Object.assign(new Error(s),{status});
function createClient({account,trust,question,storage,online=()=>navigator.onLine!==false,clock=Date.now}){
 let verifyPromise;
 function session(){
  const a=account(),user=a?.getUser(),token=a?.getToken();
  if(!a||!a.isLoggedIn()||!user||!token||a.learningActive&& !a.learningActive())throw fail("请先登录后使用 AI",401);
  return {a,id:String(user.id),token};
 }
 const guard=s=>{if(String(s.a.getUser()?.id)!==s.id||s.a.getToken()!==s.token||s.a.learningActive&&!s.a.learningActive())throw fail("账号已切换，未应用本次 AI 结果",401);};
 function configured(){
  if(!C.validProfile(trust?.profile)||!trust?.key)throw fail("AI 正式核验服务尚未准备好，请稍后重试",503);
  if(!verifyPromise)verifyPromise=C.makeVerifier(trust.key);
  return verifyPromise;
 }
 async function run(kind,shown,my){
  if(!["variant","grade"].includes(kind))throw fail("参数错误",400);
  const s=session(),verify=await configured();guard(s);
  if(shown?._qualityWithdrawn||shown?.status==="offline")throw fail("此题已下线；历史记录保留，不再生成 AI 变式或改卷",409);
  if(!shown||shown._qualityLocal||shown._qualityImported||shown._qualityAdminDraft||shown._qualitySeed)throw fail("本机独立题不是当前正式公开题，不发送至 AI 服务",409);
  const full=await question(shown.id);guard(s);
  if(full?._qualityWithdrawn||full?.status==="offline")throw fail("此题已下线；历史记录保留，不再生成 AI 变式或改卷",409);
  if(!full||full._qualityPending||full._qualityLocal||full._qualityImported||full._qualityAdminDraft||full._qualitySeed)throw fail("新版题目尚未核验，请联网读取后重试",409);
  const q=C.project(full);
  if(q.id!==shown.id||q.createdAt!==shown.createdAt||q.title!==shown.title||(shown.body&&shown.body!==q.body)||(shown.answer&&shown.answer!==q.answer))throw fail("页面题目已发生变化，请重新打开题目后提交",409);
  const qd=await C.digest(q),scope=await C.owner(s.id);
  my=kind==="grade"&&typeof my==="string"?my.trim():null;
  if(kind==="grade"&&(!my||my.length<10||my.length>4000))throw fail("回答需要 10–4000 个字",400);
  const ad=kind==="grade"?await C.answerDigest(my):null;
  const base={kind,profile:C.profile(trust.profile),id:q.id,questionDigest:qd,owner:kind==="grade"?scope:null,answerDigest:ad,prompt:C.PROMPTS[kind]};
  const ck=PREFIX+await C.digest({base,scope});
  let saved=null;
  try{saved=JSON.parse(storage.getItem(ck)||"null");}catch(_){}
  async function validate(proof,model){
   if(!(await verify(proof)))return false;
   const p=proof.payload,m=p?.meta;
   return C.live(p,clock())&&m&&typeof m.model==="string"&&m.model.length>0&&(!model||m.model===model)&&
     C.equal(m,{...base,model:m.model})&&C.validResult(kind,p.result)&&p.resultDigest===await C.digest(p.result);
  }
  function remember(proof){
   try{storage.setItem(ck,JSON.stringify(proof));}catch(_){}
  }
  const output=(proof,cached,offline=false)=>({...proof.payload.result,cached,offline,revisionProof:proof});
  if(!online()){
   if(await validate(saved,null)){guard(s);return output(saved,true,true);}
   throw fail("离线时仅能复用当前题目、当前账号已核验的 AI 结果，请联网后生成",503);
  }
  const auth=await s.a.openVerifiedAI(async proof=>{
   if(!await verify(proof))return null;
   const p=proof.payload;
   if(!p||p.kind!=="capability"||!C.live(p,clock())||!C.validProfile(p.profile)||!C.equal(C.profile(p.profile),base.profile)||!C.equal(p.prompts,C.PROMPTS)||typeof p.model!=="string"||!p.model)return null;
   return p;
  });guard(s);
  if(await validate(saved,auth.cap.model)){guard(s);return output(saved,true);}
  const b={protocol:C.POLICY,id:q.id,profile:base.profile,question:q,questionDigest:qd};
  if(kind==="grade"){b.my=my;b.answerDigest=ad;}
  const j=await auth.submit(kind,b);guard(s);
  if(!await validate(j?.revisionProof,auth.cap.model))throw fail("AI 回执的题库、账号或签名不符，未应用结果；请更新页面后重试",409);
  // Use the signed payload, not mutable outer response fields.
  remember(j.revisionProof);return output(j.revisionProof,!!j.cached);
 }
 return {run};
}
g.AIRevisionClient={createClient};if(typeof module==="object"&&module.exports)module.exports=g.AIRevisionClient;
})(globalThis);

;/* ===== << js/ai-revision-client.js ===== */

;/* ===== >> js/app.js ===== */
/* =========================================================================
 *  app.js  —  路由 / 顶部栏 / 侧边栏 / 主题 / 全部页面
 * ========================================================================= */
(function () {
  "use strict";
  /* 重复执行防护（2026-10-07）：
     脚本改由 index.html 的内联加载器动态加载，并且带「超时 → 重试」——
     因为实测 Cloudflare 到中国大陆的链路上约有一半请求会卡死到超时。
     重试的代价是：卡住的那次请求可能在超时后才姗姗返回并执行，
     若不做防护就会把整个 app 初始化跑两遍（重复绑事件、重复发请求）。
     这里用一个全局标记挡住第二次执行。 */
  if (window.__ITI_APP_BOOTED__) return;
  window.__ITI_APP_BOOTED__ = true;
  const App = {};
  const $ = U.qs, $$ = U.qsa;
  let main, sidebar, topbar;
  let charts = [];

  /* ============================ 主题 ============================ */
  App.getTheme = () => ITITheme.get();
  App.setTheme = mode => ITITheme.set(mode);
  function applyTheme() { ITITheme.apply(); }

  /* ============================ 节日背景开关 ============================ */
  /* 存储 key 与 js/festival.js 的 LS_KEY 保持一致；off=用户关闭 */
  App.getFestivalOff = () => { try { return localStorage.getItem("iti_festival") === "off"; } catch (e) { return false; } };
  App.setFestivalOff = function (off) {
    try {
      if (off) localStorage.setItem("iti_festival", "off");
      else localStorage.removeItem("iti_festival");
    } catch (e) {}
    if (window.FestivalBG) window.FestivalBG.apply();
  };

  /* ============================ 路由 ============================ */
  function parseHash() {
    const hash = location.hash || "";
    const routeSource = hash !== "#/" && hash.indexOf("#/") === 0 ? hash.slice(1) : ((location.pathname || "/") + location.search);
    const [path, qs] = routeSource.split("?");
    const q = {};
    if (qs) qs.split("&").forEach(p => { const [k, v] = p.split("="); q[decodeURIComponent(k)] = decodeURIComponent(v || ""); });
    const parts = path.split("/").filter(Boolean);
    // 保留面试首页原有的内部 page 标识及学习周报深链。
    if (!parts.length || path === "/index.html") {
      parts[0] = q.view === "study" || q.to === "week-report" ? "home" : "portal";
    }
    if (parts.length === 1 && parts[0] === "interview") parts[0] = "home";
    return { path, parts, q };
  }

  const isHubPage = r => ["portal", "tools", "learn", "ai", "updates"].includes(r.parts[0]);
  const hubNav = r => isHubPage(r) || isStudyView(r) || ["docs", "about", "terms", "privacy"].includes(r.parts[0]);
  const learningSection = r => ["learn","docs","favorites","history","review","roadmap","account","feedback","me"].includes(r.parts[0]);

  let videoToolOnly = false, toolShellOnly = false;
  const isVideoTool = r => r.parts[0] === "tools" && r.parts[1] === "video-ratio" && r.parts.length === 2;
  const isVideoPath = path => /^\/tools\/video-ratio\/?(?:[?#]|$)/.test(path);
  const isVideoShell = path => /^\/tools\/?(?:[?#]|$)/.test(path) || isVideoPath(path);
  const isLocalToolsShell = path => /^\/tools(?:\/(?:qingjian|cleanaway|software|lenomusic|html-runner|json|base64|url|timestamp|text|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?\/?(?:[?#]|$)/.test(path);
  const videoActive = () => isVideoTool(parseHash());
  function mayLeaveVideo() {
    const busy = main?.querySelector("#vr-cancel:not([hidden]), #vr-ai-stop:not([hidden])");
    if (!busy) return true;
    if (!window.confirm("视频仍在分析或转换，离开将取消当前任务。确定离开？")) return false;
    busy.click(); return true;
  }
  const pausedForVideo = new Set();
  function deferForVideo(fn) {
    if (!videoActive()) return false;
    pausedForVideo.add(fn);
    return true;
  }
  function resumeAfterVideo() {
    if (!pausedForVideo.size) return;
    const work = [...pausedForVideo]; pausedForVideo.clear();
    work.forEach(fn => setTimeout(fn, 0));
  }
  App.go = function (hash) {
    const rawPath = String(hash || "/").replace(/^#/, "");
    const path = window.ITIUpdate?.holdURL?.(rawPath) || rawPath;
    // The recorder has an isolated document with a narrowly scoped permission
    // policy. Never leave its navigation in the general SPA shell.
    if (/^\/tools\/screen-recorder\/?(?:[?#]|$)/.test(path) || /^\/updates\/?(?:[?#]|$)/.test(path)) {
      if (mayLeaveVideo()) location.assign(path);
      return;
    }
    // An isolated startup has no question bank; only the local tool directory and video
    // route may switch in its document. Other sections still start a complete application.
    if (toolShellOnly && !isLocalToolsShell(path)) { location.assign(path); return; }
    if (isVideoPath(path) && videoActive() && main?.querySelector("#vr-canvas")) return;
    if (!isVideoPath(path) && !mayLeaveVideo()) return;
    try {
      history.pushState(null, "", path);
      route();
    } catch (e) {
      location.hash = path;
    }
  };

  App.requireAdmin = function () {
    if (Auth.isAdmin()) return true;
    main.innerHTML = `<div class="empty"><div class="em-ic">${U.icon("shield")}</div>
      <h3>需要管理员权限</h3><p>该功能仅管理员可用，请先登录管理员模式。</p>
      <button class="btn btn-primary" id="to-login">${U.icon("user")} 管理员登录</button></div>`;
    $("#to-login").onclick = openAdminLogin;
    return false;
  };

  /* 服务端管理员守卫（20260913f）：帐号管理页专用，按登录用户的 D1 role 判定，
     与本地密码门禁（Auth.isAdmin）解耦——本地密码只管题目编辑端。 */
  App.requireServerAdmin = function () {
    if (window.Account && Account.isServerAdmin()) return true;
    main.innerHTML = `<div class="empty"><div class="em-ic">${U.icon("shield")}</div>
      <h3>需要管理员权限</h3><p>请使用管理员帐号在「帐号」页登录后访问。</p>
      <button class="btn btn-primary" id="to-acc">${U.icon("user")} 前往登录</button></div>`;
    $("#to-acc").onclick = () => App.go("/account");
    return false;
  };

  /* 审核守卫（20260919f）：投稿审核队列专用，admin 与 expert 都能进。
     与 requireServerAdmin 分开的原因：专家能审核，但**绝不能进帐号管理/群组管理**，
     两处入口用两道不同的守卫，避免将来有人图省事把 users 页也放开给 expert。 */
  App.requireReviewer = function () {
    if (window.Account && Account.isReviewer()) return true;
    const logged = window.Account && Account.isLoggedIn();
    main.innerHTML = `<div class="empty"><div class="em-ic">${U.icon("shield")}</div>
      <h3>需要审核权限</h3><p>${logged ? "当前帐号没有审核权限。请联系管理员把你的角色设为「专家」。" : "请先登录有审核权限的帐号（管理员或专家）。"}</p>
      <button class="btn btn-primary" id="to-acc2">${U.icon("user")} ${logged ? "切换到其它帐号" : "前往登录"}</button></div>`;
    if (logged) {
      $("#to-acc2").onclick = async () => { await Account.logout(); renderTopbar(); App.go("/account"); };
    } else {
      $("#to-acc2").onclick = () => App.go("/account");
    }
    return false;
  };

  /* 启动时 /auth/me 刷新完本地用户缓存后由 account.js 回调：重渲染导航，
     若正停在帐号管理页则重跑路由（提权/禁用立即生效，无需手动刷新）。 */
  App.onAccountRefreshed = function () {
    try {
      renderTopbar();
      renderSidebar(parseHash());
      const r = parseHash();
      /* 这些页的可见性/内容都取决于服务端角色，提权或降级后需要重跑一次路由 */
      if (r.parts[0] === "admin" && ["users", "submissions", "groups", "inbox", "reports"].indexOf(r.parts[1]) >= 0) route();
    } catch (e) {}
  };

  function clearCharts() { charts.forEach(c => { try { c.dispose(); } catch (e) {} }); charts = []; }
  App.registerChart = function (chart) { charts.push(chart); };

  /* 页面级键盘快捷键：每次路由切换自动清理，避免监听器泄漏 */
  let pageKeyHandler = null;
  function setPageKeys(handler) {
    if (pageKeyHandler) document.removeEventListener("keydown", pageKeyHandler);
    pageKeyHandler = handler || null;
    if (handler) document.addEventListener("keydown", handler);
  }
  function typingInField(e) {
    const t = e.target;
    return !!(t && (t.closest?.("#topbar, #interview-subnav, #learning-subnav, #sidebar, summary") || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable));
  }

  function deferredPage(label) {
    if (window.__extraReady) return page404(parseHash().path);
    setMain(`<div class="empty"><div class="em-ic">${U.icon("refresh")}</div><h3>${U.esc(label)}模块加载中</h3><p class="muted">功能模块正在后台下载，完成后会自动打开。</p></div>`);
    const panel = main.querySelector(".empty");
    App._deferredRoute = panel;
    // 不阻塞首屏结束；离开当前路由后，迟到的结果不能重绘新页面。
    Promise.resolve().then(() => window.__itiLoadExtra()).catch(() => false).then(ok => {
      if (ok || !panel.isConnected || panel !== App._deferredRoute) return;
      panel.querySelector("h3").textContent = label + "模块加载失败";
      panel.querySelector("p").textContent = "请检查网络后重试。";
      const button = document.createElement("button");
      button.className = "btn btn-primary";
      button.id = "module-retry";
      button.innerHTML = U.icon("refresh") + " 重试";
      button.onclick = () => deferredPage(label);
      panel.appendChild(button);
    });
  }

  App.deferredReady = function () {
    if (App._deferredRoute?.isConnected) route();
    renderTopbar();
    renderSidebar(parseHash());
    try { if (window.Account) Account.autoSyncIfDue(); } catch (e) { console.warn("account autosync error", e); }
  };

  /* SPA 详情页与静态 SEO 页共用内容时，canonical 必须指向唯一的静态地址。
     每次路由先恢复首页，题目详情再覆盖为 /q/<id>，避免切换页面后残留旧 canonical。 */
  function setCanonical(path) {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", "https://itinterview.com.cn" + path);
  }

  let stopSessionTimer = null;
  async function route() {
    window.__itiInterviewPreviewActive=false;
    // Recovery or delayed startup must not remount the existing local file input.
    if (videoActive() && main?.querySelector("#vr-canvas")) return;
    if (!videoActive()) {
      // A browser Back/Forward event has already changed the URL. Keep the video alive
      // if the visitor declines leaving an unfinished analysis or encode.
      if (!mayLeaveVideo()) { history.pushState(null, "", "/tools/video-ratio"); return; }
      resumeAfterVideo();
    }
    document.querySelector("#lightbox[open]")?.close();
    App._deferredRoute = null;
    if (stopSessionTimer) { stopSessionTimer(); stopSessionTimer = null; }
    clearCharts();
    setPageKeys(null);
    const r = parseHash();
    window.dispatchEvent(new Event("iti:route-change"));
    setCanonical("/");
    closeDrawer();
    closeNavMenus();
    if (topbar.dataset.workspace !== String(r.parts[0] === "admin") ||
        topbar.dataset.hub !== String(hubNav(r)) || topbar.dataset.learning !== String(learningSection(r))) renderTopbar();
    renderSidebar(r);
    bindSwipeNav();          // 手势监听挂在 #main 上，幂等绑定（路由切换只需确保已挂）
    /* 动态 document.title：浏览器标签/历史/收藏可区分页面（404 与详情页会再覆盖） */
    document.title = "IT面试题库";
    if (r.parts[0] === "admin") {
      document.title = "管理后台 · IT面试题库";
      const sub = r.parts[1] || "dashboard";
      /* 帐号管理（20260913f）：唯一走服务端角色鉴权的管理页，先于本地密码门禁处理 */
      if (sub === "users") {
        if (!window.Account) return deferredPage("帐号管理");
        if (!App.requireServerAdmin()) return;
        return Account.renderAdminPage();
      }
      /* 题目报错反馈（20261019）：服务端管理员专属的纠错处理队列。 */
      if (sub === "reports") {
        if (!window.Submit) return deferredPage("报错反馈");
        if (!App.requireServerAdmin()) return;
        return window.Submit.renderReports();
      }
      /* 投稿审核（20260919f）：admin + expert 都能进，服务端按 role 裁剪可见范围；
         expert 可选「未分配」的投稿，避免没人管的分组把投稿卡死。 */
      if (sub === "submissions") {
        if (!window.Submit) return deferredPage("投稿审核");
        if (!App.requireReviewer()) return;
        return window.Submit ? Submit.renderReview() : page404(r.parts.join("/"));
      }
      /* 专家群组管理：仅 admin（分组等于分配权限，不能让专家自己扩权） */
      if (sub === "groups") {
        if (!window.Submit) return deferredPage("专家群组");
        if (!App.requireServerAdmin()) return;
        return window.Submit ? Submit.renderGroups() : page404(r.parts.join("/"));
      }
      /* 待入库（20260919h）：审核通过 → 收进本机题库。也仅 admin ——
         写 bank_id 等于走上发布链路，专家不该碰（与群组管理同理）。 */
      if (sub === "inbox") {
        if (!window.Submit) return deferredPage("待入库");
        if (!App.requireServerAdmin()) return;
        return window.Submit ? Submit.renderInbox() : page404(r.parts.join("/"));
      }
      if (!App.requireAdmin()) return;
      if (sub === "audit") return pageAdminAudit();
      if (sub === "quality") return pageAdminQuality();
      if (sub === "dashboard") return pageAdminDashboard();
      if (sub === "questions") return pageAdminQuestions();
      if (sub === "question") return pageAdminQuestionEdit(r.parts[2]);
      if (sub === "categories") return pageAdminCategories();
      if (sub === "positions") return pageAdminPositions();
      if (sub === "ai") return pageAdminAI();
      if (sub === "import") return pageAdminImport();
      if (sub === "backup") return pageAdminBackup();
      if (sub === "settings") return pageAdminSettings();
      return pageAdminDashboard();
    }
    switch (r.parts[0]) {
      case "portal":
        document.title = "IT智汇 · IT学习、面试与实用工具";
        return Hub.home(homeRoles);
      case "updates":
        if (r.parts.length !== 1) return page404(r.parts.join("/"));
        setCanonical("/updates");
        return LearningHub.mountUpdates(r.q);
      case "learn":
        if (r.parts.length !== 1) return page404(r.parts.join("/"));
        setCanonical("/learn");
        return LearningHub.mount(r.q);
      case "ai":
        if (r.parts.length !== 1) return page404(r.parts.join("/"));
        document.title = "AI 学习 · IT智汇";
        setCanonical("/ai");
        return Hub.ai(r.q);
      case "tools":
        if (r.parts[1] === "screen-recorder" && r.parts.length === 2) {
          if (location.hash.startsWith("#/")) { location.replace("/tools/screen-recorder"); return; }
          return setMain('<div class="empty"><h3>录屏工具尚未加载</h3><p>请联网后打开独立录屏工具，以便获得浏览器共享权限。</p><a class="btn btn-primary" href="/tools/screen-recorder?resetCache=1">重新打开录屏</a></div>');
        }
        if (r.parts.length > 2) return page404(r.parts.join("/"));
        { const oldPath=location.href, ready=await Hub.tools(r.parts[1]); if(location.href!==oldPath)return; if(!ready)return page404(r.parts.join("/")); }
        setCanonical("/tools" + (r.parts[1] ? "/" + r.parts[1] : ""));
        return;
      case "home":
        document.title = (isStudyView(r) ? "我的学习" : "IT面试题库") + " · IT智汇";
        setCanonical(isStudyView(r) ? "/?view=study" : "/interview");
        return pageHome();
      case "category": return pageCategory(r.q);
      case "position": return r.parts[1] ? pagePositionDetail(r.parts[1]) : pagePositions();
      /* 岗位刷题计划 */
      case "roadmap": return window.Roadmap ? (r.parts[1] ? pageRoadmapDetail(r.parts[1]) : pageRoadmap()) : deferredPage("刷题计划");
      /* 「学」版块：技术教程（方向 × 初级/中级/高级），
         #/docs | #/docs/<dir> | #/docs/<dir>/<level>/<chapter> */
      case "docs":
        if (r.parts[1] === "paths" && r.parts.length === 2) { history.replaceState(null, "", "/learn"); return route(); }
        if (!window.pageDocs) return deferredPage("技术教程");
        if (!r.parts[1]) return window.pageDocs();
        if (r.parts[2] && r.parts[3]) return window.pageDocsChapter(r.parts[1], r.parts[2], r.parts[3]);
        return window.pageDocsDir(r.parts[1]);
      case "questions": return pageQuestions(r.q);
      case "question": return pageQuestionDetail(r.parts[1], r.q);
      case "quiz": return pageQuiz(r.q);
      case "favorites": return pageFavorites();
      case "history": return pageHistory();
      case "help":
        if (typeof pageHelp !== "function") return deferredPage("使用指南");
        return pageHelp();
      case "feedback":
        if (!window.Account) return deferredPage("我的反馈");
        return pageFeedback();
      case "about": return pageAbout();
      /* 隐私政策 / 用户协议（20261101b）：正文在 js/legal.js（extra bundle），
         与静态页 privacy.html / terms.html 共用同一份数据，避免两处口径不一致。 */
      case "privacy":
        if (typeof window.pagePrivacy !== "function") return deferredPage("隐私政策");
        return window.pagePrivacy();
      case "terms":
        if (typeof window.pageTerms !== "function") return deferredPage("用户协议");
        return window.pageTerms();
      case "practice": return r.parts[1] === "interviews" ? pageInterviews() : pagePractice(r.q);
      case "review": return pageReview();
      case "random": {
        const pool = Services.questions.filter(x => x.status === "published");
        return pool.length ? App.go("/question/" + pool[Math.floor(Math.random() * pool.length)].id) : pageHome();
      }
      case "mock": return pageMock();
      case "panorama": return pagePanorama(r.q);
      /* 投稿（20260919f）：必须登录，未登录由页面自己给登录引导（不硬跳转，免得丢草稿意图） */
      case "submit": return window.Submit ? Submit.renderSubmitPage() : deferredPage("投稿");
      case "me": return (r.parts[1] === "submissions" && window.Submit) ? Submit.renderMine() : deferredPage("我的投稿");
      case "account": return window.Account ? Account.renderLoginPage() : deferredPage("我的帐号");
      default: return page404(r.parts.join("/"));
    }
  }

  /* ============================ 404 页 ============================ */
  function page404(path) {
    document.title = "页面不存在 · IT面试题库";
    setMain(`<div class="empty" style="padding:60px 0">
      <div style="font-size:56px;font-weight:700;color:var(--c-primary);opacity:.25">404</div>
      <h1 style="font-size:22px">页面不存在</h1>
      <p class="secondary">访问的地址 <code>${U.esc("/" + (path || ""))}</code> 不存在或已被移动。</p>
      <div class="pill-row" style="justify-content:center;margin-top:16px">
        <a class="btn btn-primary" href="/">${U.icon("home")} 返回首页</a>
        <a class="btn" href="/questions">${U.icon("layers")} 浏览题目</a>
      </div></div>`);
  }

  /* ============================ 顶部栏 ============================ */
  /* ============================ 移动端抽屉（≤720px） ============================
   * 打开态统一由 body.drawer-open 表达（CSS 负责侧栏位移与遮罩显隐）。
   * 关键：抽屉里**任何一次站内跳转**都必须自动收起 —— 否则用户点完菜单，侧栏还杵在那儿，
   * 得再点一次顶栏三条横线才关得掉（用户 2026-09-19 反馈）。 */
  function drawerOpen() { return document.body.classList.contains("drawer-open"); }
  function syncDrawerA11y() {
    const b = document.getElementById("menu-toggle");
    if (b) b.setAttribute("aria-expanded", drawerOpen() ? "true" : "false");
  }
  function closeDrawer() {
    if (!drawerOpen()) return;
    document.body.classList.remove("drawer-open");
    syncDrawerA11y();
  }
  function toggleDrawer() {
    document.body.classList.toggle("drawer-open");
    syncDrawerA11y();
  }

  function isStudyView(r) {
    return (!r.parts[0] || r.parts[0] === "home") && (r.q.view === "study" || r.q.to === "week-report");
  }
  function closeNavMenus(except) {
    document.querySelectorAll("#interview-subnav .learn-nav details[open]").forEach(menu => {
      if (menu !== except) menu.open = false;
    });
  }
  function learningNav() {
    const link = (id, label, href) => `<a data-nav="${id}" href="${href}">${label}</a>`;
    const group = (id, label, links) => `<details class="dropdown-wrap">
      <summary data-nav="${id}">${label}${U.icon("chevronDown")}</summary>
      <div class="dropdown">${links.map(([href, icon, text]) => `<a href="${href}">${U.icon(icon)}${text}</a>`).join("")}</div>
    </details>`;
    return `<nav class="learn-nav" aria-label="面试功能导航">
      ${link("home", "面试首页", "/interview")}
      ${link("questions", "题库", "/questions")}
      ${link("position", "岗位题单", "/position")}
      ${group("tech", "知识点题库", [["/category", "layers", "按技术分类"], ["/panorama?view=all", "grid", "题库全景"]])}
      ${group("practice", "刷题练习", [["/practice", "refresh", "自由练习"], ["/practice/interviews", "fileText", "面试实录"], ["/quiz", "clock", "限时小测"], ["/random", "dice", "随机一题"]])}
      ${link("mock", "模拟面试", "/mock")}
      ${group("study", "刷题记录", [["/?view=study&tab=it", "barChart", "查看学习记录"], ["/roadmap", "map", "刷题计划"], ["/review", "alert", "错题重练"], ["/favorites", "bookmark", "收藏夹"], ["/history", "history", "浏览历史"], ["/submit", "plus", "投稿题目"], ...(window.Account?.isLoggedIn() ? [["/me/submissions", "fileText", "我的投稿"]] : [])])}
    </nav>`;
  }
  function accountLink() {
    if (!window.Account?.isLoggedIn()) {
      return `<a class="btn btn-ghost btn-sm" href="/account" title="登录 / 注册帐号">${U.icon("user")} 登录</a>`;
    }
    const u = Account.getUser();
    const badge = u.role === "admin" ? '<span class="tag tag-primary" style="transform:scale(.85)">管</span>'
      : u.role === "expert" ? '<span class="tag tag-ai" style="transform:scale(.85)">专</span>' : "";
    return `<a class="btn btn-ghost btn-sm" href="/account" title="我的帐号（${Account.roleLabel(u.role)}）" style="gap:6px">${U.icon("user")} <span class="acct-name">${U.esc((u.nick || u.email).split("@")[0].slice(0, 10))}</span>${badge}</a>`;
  }
  function renderTopbar() {
    const r = parseHash();
    const workspace = r.parts[0] === "admin";
    const hub = hubNav(r);
    topbar.dataset.hub = String(hub);
    topbar.dataset.learning = String(learningSection(r));
    topbar.dataset.workspace = String(workspace);
    const staff = Auth.isAdmin() || window.Account?.isReviewer();
    const staffUrl = Auth.isAdmin() ? "/admin/dashboard" : "/admin/submissions";
    topbar.innerHTML = `
      <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="打开菜单" aria-controls="sidebar">${U.icon("menu")}</button>
      <a class="brand" href="/" aria-label="IT智汇首页"><span class="logo" aria-hidden="true">IT</span> IT智汇</a>
      ${workspace ? `<b class="workspace-label">管理后台</b>` : Hub.nav()}
      <div class="topbar-actions">
        ${workspace ? `<a href="/" class="btn btn-sm desktop-only">返回前台</a>
          ${Auth.isAdmin() ? `<button class="btn btn-sm desktop-only" id="admin-logout">退出管理</button>` : ""}`
          : hub ? "" : `${staff ? `<a class="icon-btn desktop-only" href="${staffUrl}" title="管理后台" aria-label="管理后台">${U.icon("shield")}</a>` : ""}
            <button class="icon-btn" id="top-search-btn" aria-label="搜索题目" title="搜索题目">${U.icon("search")}</button>`}
        <button class="icon-btn" id="theme-btn" type="button"></button>
        ${workspace && Cloud.isEditor() ? `<span id="autopub-chip" class="vis-chip autopub" style="display:none"></span>` : ""}
        <span id="net-chip" class="vis-chip net-off" style="display:none" title="当前无网络连接，展示的是本地缓存的数据">⚡ 离线 · 本地缓存</span>
        ${hub ? "" : accountLink()}
      </div>`;
    document.getElementById("interview-subnav")?.remove();
    document.getElementById("learning-subnav")?.remove();
    if (!workspace && learningSection(r)) {
      topbar.insertAdjacentHTML("afterend", '<div id="learning-subnav"><nav class="learning-subnav-inner" aria-label="学习功能导航"><a href="/learn" data-learn-nav="routes">岗位路线</a><a href="/docs" data-learn-nav="docs">技术教程</a><a href="/learn?section=practice" data-learn-nav="practice">实战练习</a><div class="interview-actions"></div></nav></div>');
      const sub = document.getElementById("learning-subnav");
      if (!hub) {
        sub.querySelector("nav").prepend(topbar.querySelector("#menu-toggle"));
        const actions = sub.querySelector(".interview-actions");
        [...topbar.querySelector(".topbar-actions").children].filter(el => !["theme-btn","net-chip","top-search-btn"].includes(el.id)).forEach(el => actions.append(el));
        topbar.querySelector("#top-search-btn")?.remove();
      }
    } else if (!workspace && !hub) {
      topbar.insertAdjacentHTML("afterend", '<div id="interview-subnav"><div class="interview-subnav-inner"><div class="interview-mobile-links"><a href="/questions" data-nav="questions">题库</a><a href="/position" data-nav="position">岗位题单</a><a href="/mock" data-nav="mock">模拟面试</a></div>' + learningNav() + '<div class="interview-actions"></div></div></div>');
      const sub = document.getElementById("interview-subnav");
      sub.querySelector(".interview-subnav-inner").prepend(topbar.querySelector("#menu-toggle"));
      const actions = sub.querySelector(".interview-actions");
      [...topbar.querySelector(".topbar-actions").children].filter(el => !["theme-btn","net-chip"].includes(el.id)).forEach(el => actions.append(el));
    }
    document.querySelectorAll("#interview-subnav details").forEach(menu => {
      menu.ontoggle = () => { if (menu.open) closeNavMenus(menu); };
    });
    syncNav(parseHash());
    ITITheme.bind();
    $("#menu-toggle").onclick = () => toggleDrawer();
    const tsb = $("#top-search-btn");
    if (tsb) tsb.onclick = openSearchSheet;
    syncDrawerA11y();
    updateNetChip();
    if ($("#admin-logout")) $("#admin-logout").onclick = exitAdmin;
    refreshVisitorStats();
  }
  function exitAdmin() {
    Auth.logout();
    U.toast("已退出管理员模式", "info");
    App.go("/");
  }
  function syncNav(r) {
    const page = r.parts[0] || "home";
    const study = isStudyView(r) || ["review","favorites","history","roadmap","submit","me","feedback","account"].includes(page);
    const section = study ? "study" : ["category","docs","panorama"].includes(page) ? "tech"
      : ["quiz","random"].includes(page) ? "practice" : page === "question" ? "questions" : page;
    document.body.classList.toggle("workspace", page === "admin");
    document.body.classList.toggle("hub-site", hubNav(r));
    document.body.classList.toggle("public-site", page !== "admin");
    document.body.dataset.page = isStudyView(r) ? "study" : page;
    const primary = study ? "study" : learningSection(r) ? "learn" : page === "updates" ? "portal" : ["portal", "tools", "ai"].includes(page) ? page : hubNav(r) || page === "admin" ? "" : "interview";
    const activeLearning = page === "docs" ? "docs" : page === "learn" ? (r.q.lab || r.q.section === "practice" ? "practice" : "routes") : "study";
    document.querySelectorAll("#learning-subnav [data-learn-nav]").forEach(a => { if (a.dataset.learnNav === activeLearning) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
    document.querySelectorAll("#topbar [data-nav], #interview-subnav [data-nav]").forEach(item => {
      if (item.dataset.nav === (topbar.contains(item) ? primary : section)) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
  }

  /* ============================ 移动端搜索浮层（2026-09-24 评审 P1-4） ============================
   * 顶栏在 ≤720px 放不下搜索框（实测 390px 加回去会溢出 172px），原先只好把搜索移进抽屉。
   * 结果是「在题库/详情页想搜下一道题」必须先点汉堡或回首页 —— 折损最频繁的动作之一。
   * 这里用浮层承载：一个输入框 + 热门词，回车直达题目列表，复用 attachHistory 的最近搜索。
   * ⚠️ 输入框的直接父元素必须是 .drawer-search（position:relative）—— attachHistory 把
   *    .search-dd 下拉 append 到 input.parentNode 并按它定位，换成别的容器下拉会飘。 */
  function openSearchSheet() {
    const m = U.modal({ title: "搜索题目", footer: false });
    m.body.innerHTML = `
      <div class="drawer-search" style="display:block">
        <span class="icon">${U.icon("search")}</span>
        <input id="sheet-search" type="text" placeholder="搜索题目、技术、岗位、标签…" autocomplete="off" enterkeyhint="search" aria-label="搜索题目" />
      </div>
      <div class="sheet-hot-title">热门搜索</div>
      <div class="hot-tags" style="justify-content:flex-start;margin-top:10px">
        ${HOT_TERMS.map(t => `<button type="button" class="tag" data-sug="${U.esc(t)}">${U.esc(t)}</button>`).join("")}
      </div>`;
    const input = m.body.querySelector("#sheet-search");
    const go = (t) => { if (!t) return; shPush(t); m.close(); App.go("/questions?q=" + encodeURIComponent(t)); };
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(input.value.trim()); } });
    attachHistory(input, go);
    m.body.querySelectorAll("[data-sug]").forEach(b => { b.onclick = () => go(b.dataset.sug); });
    /* 自动聚焦：手机上会同时弹起键盘，省掉一次点击。延迟一点等弹窗进场动画结束 */
    setTimeout(() => { try { input.focus(); } catch (_) {} }, 80);
  }

  /* 离线提示：断网时顶栏常驻「离线」徽章（PWA 离线可用，但需告知数据是本地缓存） */
  function updateNetChip() {
    const el = document.getElementById("net-chip");
    if (el) el.style.display = navigator.onLine ? "none" : "";
  }
  window.addEventListener("online", updateNetChip);
  window.addEventListener("offline", updateNetChip);

  /* ============================ 侧边栏 ============================ */
  /* ---- 侧栏分区折叠（20260919j）----
     背景：用户反馈「侧栏分类能不能折叠，比如管理模块，全部展开很乱」。侧栏在管理员视角下
     是 投稿2 + 导航13 + 技术分类(整棵树) + 管理4 + 审核1 + 站点3，确实又长又杂。
     设计取舍：
       · **投稿 / 导航 / 技术分类 默认展开** —— 它们是核心入口，藏起来会让人找不到站；
       · **管理 / 审核 / 站点 默认折叠** —— 后台类分区，正是「乱」的来源（访客根本看不到它
         们，只有自己的帐号会看到）。
       · 但**当前所在页面若属于某个折叠分区，会自动把它打开** —— 否则会出现
         「我明明在仪表盘，侧栏里却看不到仪表盘」，这是折叠式导航最容易踩的坑。
       · 自动展开只发生在「路由**切进**该分区」这一下：之后用户手动收起就不会被再次强开
         （否则点了收起又被弹回来，像个 bug）。离开该分区再回来才会重新自动展开。
       · 用户的手动选择存 localStorage，跨会话记住；localStorage 不可用（隐私模式）时
         静默退化成「每次都用默认值」，不影响渲染。
     ⚠️ 键名一律用英文 slug，**不要用中文标签当键** —— 以后改文案就会把用户的折叠状态丢掉。 */
  const LS_NAVCOLLAPSE = "iti_nav_collapsed_v1";
  const NAV_SECS = {
    nav:    { label: "面试题库", def: false },
    practice: { label: "刷题练习", def: false },
    study:  { label: "刷题记录", def: false },
    submit: { label: "投稿", def: false },
    more:   { label: "更多", def: true },
    admin:  { label: "题库管理", def: false },
    review: { label: "审核", def: false },
    site:   { label: "站点", def: false },
  };
  let _navCollapsed = null;      // { slug: bool }，惰性装载
  const _navAutoOpen = {};       // 因「路由切进该分区」而临时展开
  let _navSecLast = null;        // 上一次渲染时路由所属的分区

  function loadNavCollapsed() {
    if (_navCollapsed) return _navCollapsed;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(LS_NAVCOLLAPSE) || "{}") || {}; } catch (_) { saved = {}; }
    _navCollapsed = {};
    Object.keys(NAV_SECS).forEach(k => { _navCollapsed[k] = Object.prototype.hasOwnProperty.call(saved, k) ? !!saved[k] : NAV_SECS[k].def; });
    return _navCollapsed;
  }
  function saveNavCollapsed() {
    try { localStorage.setItem(LS_NAVCOLLAPSE, JSON.stringify(_navCollapsed || {})); } catch (_) { /* 隐私模式：忽略 */ }
  }
  /** 当前路由属于哪个分区（用于「所在分区自动展开」）。返回的键必须是 NAV_SECS 里的 slug。 */
  function navSectionOf(r) {
    const p0 = r.parts[0] || "home", p1 = r.parts[1] || "";
    if (p0 === "submit") return "submit";
    if (p0 === "me" && p1 === "submissions") return "submit";
    if (isStudyView(r) || ["roadmap", "review", "favorites", "history"].includes(p0)) return "study";
    if (["practice", "quiz", "mock", "random"].includes(p0)) return "practice";
    if (p0 === "help" || p0 === "about") return "more";
    /* 「技术体系」项现位于「导航」区（2026-09-23 晚起，原 cats 分区已整体移除），
       故 category 路由归 nav 分区，进入该页时导航区会保持展开。 */
    if (p0 === "admin") {
      if (p1 === "submissions") return "review";
      if (["inbox", "users", "groups", "reports"].includes(p1)) return "site";
      return "admin";
    }
    return "nav";
  }
  /** 路由切进某分区时把它标记为「自动展开」；同一分区内多次渲染不重复触发。 */
  function navSyncAutoOpen(r) {
    const cur = navSectionOf(r);
    if (cur !== _navSecLast) {
      _navSecLast = cur;
      Object.keys(_navAutoOpen).forEach(k => { delete _navAutoOpen[k]; });
      _navAutoOpen[cur] = true;
    }
    return cur;
  }
  function navIsOpen(key, r) {
    if (_navAutoOpen[key]) return true;
    return !loadNavCollapsed()[key];
  }
  /** 渲染一个可折叠分区：标题是 <button>（键盘可用 + aria-expanded），内容包在 .nav-section-body。
      折叠用 CSS 的 display:none（见 style.css），**不用 height 动画** —— 后者在侧栏这种
      overflow:auto 的容器里容易出滚动条抖动，而且分区内容高度差异极大。 */
  function navSec(key, extraCls, inner) {
    const st = NAV_SECS[key];
    if (!st) return inner;
    const open = navIsOpen(key, _navSecCtx);
    return `<div class="nav-section${open ? "" : " collapsed"}" data-sec="${key}">`
      + `<button type="button" class="nav-section-title nav-sec-toggle${extraCls ? " " + extraCls : ""}"`
      + ` data-sec="${key}" aria-expanded="${open ? "true" : "false"}" aria-controls="navsec-${key}">`
      + `<span class="nav-sec-label">${st.label}</span>`
      + `<span class="nav-sec-chev" aria-hidden="true">${U.icon("chevronDown")}</span></button>`
      + `<div class="nav-section-body" id="navsec-${key}">${inner}</div></div>`;
  }
  let _navSecCtx = { parts: [] };   // navSec 渲染时用的「当前路由」，由 renderSidebar 赋值

  function renderSidebar(r) {
    syncNav(r);
    if (hubNav(r)) {
      sidebar.replaceChildren();
      document.getElementById("tabbar")?.replaceChildren();
      return;
    }
    const navItem = (href, icon, label, active, badge, extraCls) =>
      `<a class="side-nav-item ${active ? "active" : ""}${badge ? " has-due" : ""}${extraCls ? " " + extraCls : ""}" href="${href}">${U.icon(icon)}<span>${label}</span>${badge ? `<span class="due-badge">${badge}</span>` : ""}</a>`;
    const p0 = r.parts[0] || "home";
    const interviews = p0 === "practice" && (r.parts[1] === "interviews" || isInterview(r.q.scope, r.q.ids));
    const workspace = p0 === "admin";
    _navSecCtx = r;
    navSyncAutoOpen(r);
    let html = workspace ? navItem("/", "home", "返回前台", false, 0, "mobile-only") : `
      ${navSec("nav", "", `
        ${navItem("/", "grid", "IT智汇首页", false)}
        ${navItem("/tools", "monitor", "IT工具", false)}
        ${navItem("/interview", "home", "面试首页", p0 === "home" && !isStudyView(r))}
        ${navItem("/questions", "fileText", "全部题目", p0 === "questions" || p0 === "question")}
        ${navItem("/position", "briefcase", "岗位题单", p0 === "position")}
        ${navItem("/category", "layers", "技术体系", p0 === "category")}
        ${navItem("/docs", "bookOpen", "技术教程", p0 === "docs")}
        ${navItem("/panorama?view=all", "grid", "题库全景", p0 === "panorama")}`)}
      ${navSec("practice", "", `
        ${navItem("/practice", "refresh", "自由练习", p0 === "practice" && !interviews)}
        ${navItem("/practice/interviews", "fileText", "面试实录", interviews)}
        ${navItem("/quiz", "clock", "限时小测", p0 === "quiz")}
        ${navItem("/mock", "play", "模拟面试", p0 === "mock")}
        ${navItem("/random", "dice", "随机一题", p0 === "random")}`)}
      ${navSec("study", "", `
        ${navItem("/?view=study&tab=it", "barChart", "查看学习记录", isStudyView(r))}
        ${navItem("/review", "alert", "错题重练", p0 === "review", App.reviewDue || 0)}
        ${navItem("/roadmap", "map", "刷题计划", p0 === "roadmap")}
        ${navItem("/favorites", "bookmark", "收藏夹", p0 === "favorites")}
        ${navItem("/history", "history", "浏览历史", p0 === "history")}`)}
      ${navSec("submit", "", `
        ${navItem("/submit", "plus", "投稿题目", p0 === "submit")}
        ${(window.Account && Account.isLoggedIn()) ? navItem("/me/submissions", "fileText", "我的投稿", p0 === "me" && r.parts[1] === "submissions") : ""}`)}
      ${navSec("more", "", `
        ${navItem("/help", "fileText", "使用指南", p0 === "help")}
        ${navItem("/about", "info", "关于本站", p0 === "about")}`)}`;

    if (!workspace && (Auth.isAdmin() || window.Account?.isReviewer())) {
      html += navItem(Auth.isAdmin() ? "/admin/dashboard" : "/admin/submissions", "shield", "管理后台");
    }
    if (workspace && Auth.isAdmin()) {
      html += navSec("admin", "", `
        ${navItem("/admin/dashboard", "barChart", "仪表盘", p0 === "admin" && r.parts[1] === "dashboard")}
        ${navItem("/admin/questions", "fileText", "题目管理", ["questions","question"].includes(r.parts[1]))}
        ${navItem("/admin/categories", "layers", "分类管理", r.parts[1] === "categories")}
        ${navItem("/admin/positions", "briefcase", "岗位管理", r.parts[1] === "positions")}
        ${navItem("/admin/quality", "alert", "内容质量", p0 === "admin" && r.parts[1] === "quality")}
        ${navItem("/admin/audit", "fileText", "审计日志", p0 === "admin" && r.parts[1] === "audit")}
        ${navItem("/admin/ai", "sparkles", "AI 出题", p0 === "admin" && r.parts[1] === "ai")}
        ${navItem("/admin/import", "upload", "批量导入", p0 === "admin" && r.parts[1] === "import")}
        ${navItem("/admin/backup", "database", "备份恢复", r.parts[1] === "backup")}
        ${navItem("/admin/settings", "user", "系统设置", r.parts[1] === "settings")}`);
    }
    /* 审核队列（20260919f）：admin + expert 都能进（服务端按 role 裁剪可见范围）。
       角标 = 待审条数，由 Submit.refreshPending() 异步拉取后回写 App.reviewPending。 */
    if (workspace && window.Account && Account.isReviewer()) {
      html += navSec("review", "", `
        ${navItem("/admin/submissions", "check", "投稿审核", p0 === "admin" && r.parts[1] === "submissions", App.reviewPending || 0)}`);
    }
    /* 服务端管理员（20260913f）：帐号管理入口不依赖本地密码门禁；
       待入库（20260919h）同理 —— 它是「审核 → 入库」的收尾步骤，只给管理员。 */
    if (workspace && window.Account && Account.isServerAdmin()) {
      html += navSec("site", "", `
        ${navItem("/admin/inbox", "download", "待入库", p0 === "admin" && r.parts[1] === "inbox", App.inboxPending || 0)}
        ${navItem("/admin/reports", "alert", "报错反馈", p0 === "admin" && r.parts[1] === "reports", App.reportPending || 0)}
        ${navItem("/admin/users", "users", "帐号管理", p0 === "admin" && r.parts[1] === "users")}
        ${navItem("/admin/groups", "layers", "专家群组", p0 === "admin" && r.parts[1] === "groups")}`);
    }
    if (workspace && Auth.isAdmin()) html += `<button class="btn mobile-only" id="drawer-logout">退出管理</button>`;
    sidebar.innerHTML = html;
    if ($("#drawer-logout")) $("#drawer-logout").onclick = exitAdmin;
    renderTabbar(r);         // 底部 tab 栏与侧栏同源更新（含待复习角标）
    /* 分区折叠：点击分区标题收起/展开。**按 aria-expanded 推断当前状态**（它才是真实渲染结果），
       不重新算一遍 —— 免得「自动展开」与「用户偏好」两套逻辑在这里打架。
       用户手动操作后清掉 _navAutoOpen：这样连点两次是「收起 → 展开」，不会被路由强开弹回。 */
    $$("#sidebar .nav-sec-toggle").forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const k = btn.dataset.sec;
        if (!NAV_SECS[k]) return;
        const opened = btn.getAttribute("aria-expanded") === "true";
        delete _navAutoOpen[k];
        const st = loadNavCollapsed();
        st[k] = opened;                       // 本来是展开的 → 收起
        saveNavCollapsed();
        renderSidebar(parseHash());
      };
    });
  }

  /* ============================ 底部 tab 栏（移动端） ============================
   * 仅 <=720px 由 CSS 显示，桌面端零影响。复用侧边栏同一份「待复习」计数
   * （App.reviewDue），并由 renderSidebar 统一触发刷新，角标始终与侧栏一致。 */
  function renderTabbar(r) {
    const el = document.getElementById("tabbar");
    if (!el) return;
    const p0 = (r && r.parts[0]) || "home";
    const due = App.reviewDue || 0;
    const item = (href, icon, label, active, badge, extraCls) =>
      `<a class="tab-item${active ? " active" : ""}${extraCls ? " " + extraCls : ""}" href="${href}"${active ? ' aria-current="page"' : ""}>` +
      `${U.icon(icon)}<span>${label}</span>` +
      `${badge ? `<i class="tab-badge">${badge > 99 ? "99+" : badge}</i>` : ""}</a>`;
    el.innerHTML =
      item("/interview", "home", "面试", p0 === "home" && !isStudyView(r)) +
      item("/questions", "layers", "题库", ["questions","question","position","category","docs","panorama"].includes(p0)) +
      item("/practice", "refresh", "刷题", ["practice","quiz","mock"].includes(p0)) +
      item("/review", "alert", "错题", p0 === "review", due) +
      item("/?view=study", "user", "我的", isStudyView(r) || ["favorites","history","roadmap","account","me","submit"].includes(p0));
  }

  /* ============================ 移动端手势：左右滑动切题 ============================
   * 刻意不重新实现导航：滑动直接点击页面上已有的「上一题 / 下一题」按钮，
   * 与键盘快捷键走同一个出口 —— 顺序、同分类循环、练习进度与完成判定全部与手动点击一致。
   * 仅在题目详情页与刷题练习页生效（模拟面试最后一题是「提交面试」，绝不能被误滑触发）。 */
  const SWIPE_MIN_DX = 60;   // 水平最小位移（px）
  const SWIPE_EDGE = 28;     // 屏幕左右边缘内不响应（避开系统侧滑返回手势）
  function bindSwipeNav() {
    const el = document.getElementById("main");
    if (!el || el.dataset.swipeBound === "1") return;   // 幂等：内容替换无需重绑
    el.dataset.swipeBound = "1";
    let sx = 0, sy = 0, active = false;
    el.addEventListener("touchstart", e => {
      active = false;
      if (e.touches.length !== 1) return;
      const t = e.target;
      if (t && t.closest && t.closest("input,textarea,select,[contenteditable],.modal,.md pre,.hljs,.swipe-off")) return;
      const x = e.touches[0].clientX;
      if (x < SWIPE_EDGE || x > window.innerWidth - SWIPE_EDGE) return;
      sx = x; sy = e.touches[0].clientY; active = true;
    }, { passive: true });
    el.addEventListener("touchmove", e => {
      if (!active || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      /* 纵向意图明显时立刻放手，把滚动完全交还给浏览器 */
      if (Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx) * 1.2) active = false;
    }, { passive: true });
    el.addEventListener("touchend", e => {
      if (!active) return;
      active = false;
      const cur = (location.hash || "").replace(/^#\/?/, "").split("?")[0].split("/")[0];
      if (cur !== "question" && cur !== "practice") return;
      if (document.querySelector("#modal-root .modal-mask, #modal-root .modal")) return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < SWIPE_MIN_DX || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      /* 右滑 = 上一题，左滑 = 下一题（与翻页直觉一致） */
      const btn = dx > 0
        ? (document.getElementById("prev-btn") || document.getElementById("prev"))
        : (document.getElementById("next-btn") || document.getElementById("next"));
      if (btn && btn.offsetParent !== null) btn.click();
    }, { passive: true });
  }

  /* renderTree（原侧栏分类树渲染器）已于 2026-09-23 晚随「技术分类」分区一并删除。
     分类树现在只在「技术体系」页内渲染（见同文件 pageCategory 里的局部 renderTree）。 */

  /* ============================ 通用组件 ============================ */
  /* 来源标签：把数据里的 source 字段翻成人话再上界面。
     ⚠️ 不要直接把 q.source 打到用户面前 —— 实测详情页 meta 行会渲染出「来源: seed」，
     seed / principles 都是建库期的内部标记，用户看不懂是什么意思（2026-09-24 评审 P2-11）。
     管理后台的表格仍显示原始值（那里需要看真实字段）。 */
  const SRC_LABEL = {
    seed: "题库内置",
    principles: "第一性原理",
    manual: "站内整理",
    ai: "AI 生成",
    import: "批量导入",
    submission: "用户投稿",
  };
  function srcLabel(s) {
    const v = String(s == null ? "" : s).trim();
    if (!v) return "";
    if (/^https?:\/\//i.test(v)) return "外部来源";
    return SRC_LABEL[v] || "其他来源";
  }
  /* 外部来源显示真实域名（2026-10-19）：原先所有 URL 都显示「外部来源」，
     读者无法判断出处、也点不进去。返回空串表示不是可解析的 URL。 */
  function srcHost(s) {
    const v = String(s == null ? "" : s).trim();
    if (!/^https?:\/\//i.test(v)) return "";
    try { return new URL(v).hostname.replace(/^www\./i, ""); } catch (e) { return ""; }
  }

  /* 答案质量维度面板（20261101）：把单一 AI 参考分拆成可解释的客观维度。
     维度：篇幅、示例/代码、来源、人工复核、时效性。
     只做提示，不替代内容本身。 */
  function answerQualityPanel(q) {
    const ans = (q.answer || "").trim();
    const len = ans.length;
    const hasCode = ans.indexOf("```") >= 0 || /\n\s{4}\S/.test(ans);
    const hasReview = !!q.reviewedAt;
    const days = q.updatedAt ? Math.max(0, Math.round((Date.now() - q.updatedAt) / 86400000)) : null;

    const src = String(q.source || "").trim();
    let srcLabel2 = "其他来源", srcCls = "";
    if (/^https?:\/\//i.test(src)) {
      srcLabel2 = "含外部参考链接";
      srcCls = "";
    } else if (src === "seed") { srcLabel2 = "种子题库"; srcCls = ""; }
    else if (src === "ai") { srcLabel2 = "AI 生成"; srcCls = "aq-warn"; }
    else if (src === "manual") { srcLabel2 = "站内整理"; srcCls = ""; }
    else if (src === "web") { srcLabel2 = "网络整理"; srcCls = ""; }

    let fresh = "", freshCls = "";
    if (days !== null) {
      if (days <= 7) { fresh = "近 7 天更新"; freshCls = "aq-good"; }
      else if (days <= 30) { fresh = days + " 天前更新"; freshCls = "aq-good"; }
      else if (days <= 90) { fresh = days + " 天前更新"; freshCls = "aq-warn"; }
      else { fresh = days + " 天前更新"; freshCls = "aq-bad"; }
    }

    const items = [];
    if (len) items.push(`<span class="aq-item">答案篇幅约 ${len} 字符</span>`);
    if (q.aiScore > 0) items.push(`<span class="aq-item">AI 参考分 ${U.esc(String(q.aiScore))}</span>`);
    items.push(`<span class="aq-item"><span class="aq-dot ${hasCode ? "aq-good" : "aq-warn"}"></span>${hasCode ? "含示例/代码" : "无代码示例"}</span>`);
    items.push(`<span class="aq-item"><span class="aq-dot ${srcCls}"></span>来源：${U.esc(srcLabel2)}</span>`);
    items.push(`<span class="aq-item"><span class="aq-dot ${hasReview ? "aq-good" : "aq-warn"}"></span>${hasReview ? "已人工复核" : "未人工复核"}</span>`);
    if (fresh) items.push(`<span class="aq-item"><span class="aq-dot ${freshCls}"></span>${fresh}</span>`);

    let tip = "";
    if (days !== null && days > 30 && !hasReview) {
      tip = `<div class="aq-tip">该答案已 ${days} 天未更新且未人工复核，技术内容可能随版本变化，建议结合官方文档理解。</div>`;
    } else if (!hasReview) {
      tip = `<div class="aq-tip">本答案尚未人工复核，仅供参考。发现错误可通过「更多」中的「报错」反馈。</div>`;
    }

    return `<div class="aq-panel"><span class="aq-title">答案质量参考</span>${items.join("")}${tip}</div>`;
  }

  const studyStates = {
    new: ["未练习", ""], done: ["已练习", "tag-primary"],
    mastered: ["已掌握", "tag-success"], weak: ["待复习", "tag-warning"]
  };
  function studyTag(state) {
    const [label, cls] = studyStates[state];
    return `<span class="tag ${cls}" data-study="${state}">${label}</span>`;
  }
  function qCard(q, matches, state, practice) {
    if(q._qualityWithdrawn)return `<a class="card card-hover q-card" href="/question/${q.id}"><div class="q-title">${U.esc(q.title)}</div><p class="muted">原有学习记录保留，已暂停练习</p><span class="tag tag-warning">已下线</span></a>`;
    const hl = (t, k) => matches ? Search.highlight(t, matches, k) : U.esc(t);
    const diffCls = "diff-" + q.difficulty;
    const ansHit = (matches || []).some(m => m.key === "answer") && (q.answer || "").trim();
    if (state) {
      return `<a class="card card-hover q-card bank-row" href="/question/${q.id}${practice?"?lab="+practice.kind:""}">
        <div class="q-title">${hl(q.title, "title")}</div>
        ${ansHit ? `<div class="q-answer-hit">答案中命中：${Search.excerpt(q.answer, matches)}</div>` : ""}
        <div class="q-meta">${studyTag(state)}<span class="tag ${diffCls}">${U.esc(q.difficulty)}</span>
          ${practice?`<span class="tag tag-success">${U.esc(practice.title)}</span>`:""}
          <span class="tag">${U.esc(q.type)}</span>
        ${q._qualityPending?'<span class="tag tag-warning">已校订 · 待读取新版</span>':(q._qualityLocal?'<span class="tag tag-outline">本机独立题</span>':"")}
        ${MockDepth.rubric(q)?'<span class="tag tag-success">精选实战 · 含追问</span>':""}
          ${q.catName ? `<span class="tag tag-primary">${U.esc(q.catName)}</span>` : ""}
        </div></a>`;
    }
    /* 卡片 chip 精简（2026-09-23）：只保留「难度 + 主分类 + 1 个主标签」，岗位折叠成「+N 岗位」。
       原因：原先每卡最多 3 岗位 + 4 标签，一屏十几张卡全是彩色小胶囊，视觉噪音大、扫读困难。
       完整标签与岗位在题目详情页展示。
       注意：主标签若与分类名相同（如分类「Redis」+ 标签「Redis」）必须去重，否则同一词出现两次。 */
    const tagList = (q.tags || []).filter(t => t != null && String(t).trim());
    const catName = q.catName || "";
    const mainTag = tagList.find(t => t !== catName);
    const restTags = tagList.filter(t => t !== mainTag);
    const posList = (q.positionNames || []).filter(Boolean);
    const posFold = posList.length === 1
      ? `<span class="tag tag-outline" style="cursor:pointer" onclick="event.preventDefault();event.stopPropagation();App.go('/questions?pos=${encodeURIComponent(posList[0])}')">${U.esc(posList[0])}</span>`
      : (posList.length > 1
        ? `<span class="tag tag-outline tag-fold" title="${U.esc(posList.join(" / "))}">+${posList.length} 岗位</span>`
        : "");
    return `<a class="card card-hover q-card" href="/question/${q.id}">
      <div class="q-title">${hl(q.title, "title")}</div>
      <div class="q-excerpt">${hl((q.body || "").replace(/[#*`>]/g, "").slice(0, 100), "body")}</div>
      ${ansHit ? `<div class="q-answer-hit">答案中命中：${Search.excerpt(q.answer, matches)}</div>` : ""}
      <div class="q-meta">
        <span class="tag ${diffCls}">${q.difficulty}</span>
        <span class="tag">${U.esc(q.type)}</span>
        ${q._qualityPending?'<span class="tag tag-warning">已校订 · 待读取新版</span>':(q._qualityLocal?'<span class="tag tag-outline">本机独立题</span>':"")}
        ${MockDepth.rubric(q)?'<span class="tag tag-success">精选实战 · 含追问</span>':""}
        ${catName ? `<span class="tag tag-primary">${U.esc(catName)}</span>` : ""}
        ${posFold}
        ${mainTag ? `<span class="tag">${U.esc(mainTag)}</span>` : ""}
        ${restTags.length ? `<span class="tag tag-more" title="${U.esc(restTags.join(" / "))}">+${restTags.length}</span>` : ""}
      </div>
      <div class="q-foot">
        ${(q.views || 0) > 0 ? `<span>${U.icon("eye")} ${q.views}</span>` : ""}
        ${(q.favorites || 0) > 0 ? `<span>${U.icon("bookmark")} ${q.favorites}</span>` : ""}
        ${(q.aiScore || 0) > 0 ? `<span>${U.icon("star")} ${q.aiScore}</span>` : ""}
        <span class="muted">${U.fmtDate(q.updatedAt)}</span>
      </div>
    </a>`;
  }

  function setMain(html, after) {
    /* 满宽逃生舱：HTML 开头放 <!-- wide --> 可加 .container-wide（max-width:100%）脱离 1180px 限宽。
       注意：全站目前统一使用 1180px 居中宽度（含「技术教程」全模块），此项保留备用，暂无页面使用。 */
    const wide = typeof html === "string" && html.indexOf("<!-- wide -->") >= 0;
    main.innerHTML = `<div class="container page-enter${wide ? " container-wide" : ""}">${html}</div>`;
    window.scrollTo(0, 0);
    if (after) after();
    U.highlightAll(main);
  }
  window.setMain = setMain;   // 暴露给拆分出去的模块（js/guide.js）复用

  /* ============================ 首页 ============================ */
  /* ============================ 今日5题 & 学习打卡 & 最近搜索 ============================ */
  const SH_KEY = "search_history";
  const HOT_TERMS = ["Redis", "MySQL 索引", "消息队列", "JVM", "TCP 三次握手", "分布式事务", "操作系统", "算法"];
  function shGet() { try { return JSON.parse(localStorage.getItem(SH_KEY) || "[]"); } catch (e) { return []; } }
  function shPush(q) { if (!q) return; const arr = shGet().filter(x => x.q !== q); arr.unshift({ q, t: Date.now() }); localStorage.setItem(SH_KEY, JSON.stringify(arr.slice(0, 10))); }
  /* 全局同一时刻只允许存在一个搜索下拉；document 层「点外面关闭」只装一次（单例委托）。
     ⚠️ 原先每个 attachHistory 内部各自 document.addEventListener，而 attachHistory 的调用点
     （首页 hero-search、题目列表 q-search、顶栏、抽屉）都在**每次路由渲染时重跑** ——
     监听器会随浏览不断累积。改成单例后彻底消除。 */
  let activeDd = null, ddDocBound = false;
  function attachHistory(input, onGo) {
    if (!input) return;
    let dd = null;
    const close = () => {
      if (dd) { dd.remove(); dd = null; }
      if (activeDd && activeDd.input === input) activeDd = null;
    };
    const show = (html) => {
      if (activeDd && activeDd.input !== input) activeDd.close();   // 别的输入留下的下拉先收掉
      close();
      dd = document.createElement("div");
      dd.className = "search-dd";
      dd.innerHTML = html;
      input.parentNode.appendChild(dd);
      activeDd = { input, close };
      dd.addEventListener("click", (e) => {
        const del = e.target.closest(".sd-del");
        if (del) { e.stopPropagation(); localStorage.setItem(SH_KEY, JSON.stringify(shGet().filter(x => x.q !== del.dataset.del))); open(); return; }
        if (e.target.closest(".sd-clear")) { localStorage.removeItem(SH_KEY); open(); return; }
        const it = e.target.closest("[data-q]");
        if (it && it.dataset.q != null) { input.value = it.dataset.q; close(); onGo(it.dataset.q); }
      });
    };
    const open = () => {
      const hist = shGet();
      let h;
      if (hist.length) {
        h = `<div class="sd-head"><span>最近搜索</span><button type="button" class="sd-clear">清空</button></div>`
          + hist.map(x => `<div class="sd-item" data-q="${U.esc(x.q)}"><span class="sd-ic">${U.icon("history")}</span><span class="sd-q">${U.esc(x.q)}</span><button type="button" class="sd-del" data-del="${U.esc(x.q)}" title="删除这条">×</button></div>`).join("");
      } else {
        h = `<div class="sd-head"><span>热门搜索</span></div><div class="sd-hot">${HOT_TERMS.map(t => `<button type="button" class="tag tag-link" data-q="${U.esc(t)}">${U.esc(t)}</button>`).join("")}</div>`;
      }
      show(h);
    };
    /* 实时题目联想（20261005a）：输入时用 Fuse 索引取标题最相近的 8 题，点击直达详情。
       联想源是整库 Fuse 索引（Services.reload 时构建，含 title/tags/body/answer 权重），
       140ms 防抖避免每键触发；空结果时收起下拉不打扰 */
    const suggest = (term) => {
      let rows = "";
      try {
        if (Services.fuse) {
          const res = Search.run(Services.fuse, term);
          const seen = new Set();
          for (const [id, hits] of res) {
            const q = Services.questions.find(x => x.id === id);
            if (!q || seen.has(q.title)) continue;
            seen.add(q.title);
            rows += `<div class="sd-item" data-q="${U.esc(q.title)}"><span class="sd-ic">${U.icon("search")}</span><span class="sd-q">${Search.highlight(q.title, hits, "title")}</span><span class="sd-cat muted">${U.esc(q.catName || "")}</span></div>`;
            if (seen.size >= 8) break;
          }
        }
      } catch (e) {}
      if (!rows) { close(); return; }
      show(`<div class="sd-head"><span>题目联想 · 回车看全部结果</span></div>` + rows);
    };
    input.addEventListener("focus", open);
    let sgTimer = 0;
    input.addEventListener("input", () => {
      clearTimeout(sgTimer);
      const v = input.value.trim();
      if (!v) { open(); return; }
      sgTimer = setTimeout(() => { if (input.value.trim() === v) suggest(v); }, 140);
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    if (!ddDocBound) {
      ddDocBound = true;
      document.addEventListener("click", (e) => {
        if (!activeDd) return;
        if (e.target.closest(".search-dd") || e.target === activeDd.input) return;
        activeDd.close();
      });
    }
  }

  function dateKey(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function getProfile() {
    try {
      const base=JSON.parse(localStorage.getItem("iti_profile")||"{}")||{};
      const picked=JSON.parse(localStorage.getItem("iti_focus_v1")||"null");
      const goal=window.LearningHub?.focusRole();
      if(!goal||!picked?.id||picked.id!==goal.id||!(picked.at>=Number(base.savedAt||0)))return base;
      const posid=goal.pos||0;
      return {...base,posid,route:goal.id,start:posid&&posid===Number(base.posid)&&base.start||dateKey(new Date(picked.at))};
    } catch (_) { return {}; }
  }
  function saveProfile(p) {
    try { localStorage.setItem("iti_profile", JSON.stringify(p || {})); window.Account?.learningChanged(); return true; }
    catch (_) { U.toast("计划未保存，请检查浏览器存储后重试", "warn"); return false; }
  }
  function dayOffset(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return dateKey(date);
  }
  function daysTo(date) {
    return (Date.parse(date) - Date.parse(dateKey())) / 864e5;
  }
  function planPool(profile) {
    const pos = Services.getPosition(Number(profile.posid));
    let pool = pos ? Services.positionPool(pos) : Services.published();
    if(profile.route==="ai-annotation"){
      const related=new Set([315,471,791,972,1003,1278,1528,1545,1833,1834,1895,2215]);
      pool=pool.filter(q=>related.has(q.id));
    }
    const unfiltered = pool;
    if (profile.years === "0-1年") pool = pool.filter(q => q.difficulty === "初级" || q.difficulty === "中级");
    else if (profile.years === "1-3年") pool = pool.filter(q => q.difficulty !== "专家");
    return pool.length >= 5 ? pool : unfiltered;
  }
  async function dailyQuestions(profile, day) {
    const pos = Services.getPosition(Number(profile.posid));
    const ids = planPool(profile).map(q => q.id);
    const count = Math.min(Math.max(parseInt(profile.daily, 10) || 5, 1), 20, ids.length);
    if (!pos) {
      let h = 2166136261;
      for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      const rnd = mulberry32(h >>> 0);
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      return ids.slice(0, count);
    }
    await Roadmap.load();
    const allowed = new Set(ids);
    const key = [pos.id, profile.years, count, profile.start, profile.interview].join("|");
    let saved;
    try { saved = JSON.parse(learningValue("iti_daily_plan")); } catch (_) {}
    if (saved?.key !== key || !Array.isArray(saved.ids)) saved = null;
    // 当天的题单固定，刷新后保留顺序和已完成的题。跨天时把漏题排在新题前。
    const previous = saved ? saved.ids.filter(id => allowed.has(id)) : [];
    if (saved?.day === day && previous.length === count) return previous;
    const last = new Map();
    for (const row of await DB.db.dailyDone.toArray()) {
      if (row.day >= day) continue;
      for (const id of row.ids || []) if (!last.has(id) || last.get(id) < row.day) last.set(id, row.day);
    }
    const ordered = Roadmap.build(pos).weeks.flatMap(w => w.ids).filter(id => allowed.has(id));
    const pending = id => !Roadmap.isMastered(id, pos.id);
    const missed = previous.filter(id => saved.day === day || (pending(id) && (last.get(id) || "") < saved.day));
    const fresh = ordered.filter(id => pending(id) && (!last.has(id) || last.get(id) < profile.start));
    const review = ordered.slice().sort((a, b) => Number(pending(b)) - Number(pending(a)) ||
      (last.get(a) || "").localeCompare(last.get(b) || ""));
    const list = [...new Set([...missed, ...fresh, ...review])].slice(0, count);
    saveLearningValue("iti_daily_plan", JSON.stringify({ key, day, ids: list }), "每日题单");
    return list;
  }
  /* 温故知新：3-30 天前浏览过、未进错题本、今日未打卡的题，混入今日清单前 2 位
     （设置开关 review_stale，默认关；候选按「最久未看优先」，同日内稳定） */
  async function buildDailyList() {
    const day = dateKey();
    const currentProfile = getProfile();
    const base = await dailyQuestions(currentProfile, day);
    App.dailyGoal=JSON.stringify(currentProfile);
    App.dailyDay = day;
    try {
      if (localStorage.getItem("review_stale") === "1" && DB.db) {
        const pos = Services.getPosition(Number(getProfile().posid));
        const allowed = new Set(planPool(currentProfile).map(q => q.id));
        const key = [App.dailyDay, pos && pos.id, ...base].join(",");
        const cached = JSON.parse(localStorage.getItem("iti_daily_extra") || "null");
        if (cached && cached.key === key && cached.ids.every(id => allowed.has(id))) return cached.ids.concat(base);
        const [rows, weakRows, done] = await Promise.all([
          DB.db.histories.toArray(), DB.db.weakBank.toArray(), dailyDoneGet()
        ]);
        const weakIds = new Set(weakRows.map(w => w.questionId));
        const doneSet = new Set(done);
        const now = Date.now();
        const stale = rows
          .filter(h => typeof h.questionId === "number" && now - h.createdAt >= 3 * 864e5 && now - h.createdAt <= 30 * 864e5
            && !weakIds.has(h.questionId) && !doneSet.has(h.questionId))
          .sort((a, b) => a.createdAt - b.createdAt || a.questionId - b.questionId)
          .map(h => h.questionId)
          .filter(id => allowed.has(id) && !base.includes(id));
        const ids = Array.from(new Set(stale)).slice(0, 2);
        localStorage.setItem("iti_daily_extra", JSON.stringify({ key, ids }));
        return ids.concat(base);
      }
    } catch (e) {}
    return base;
  }
  const dailyLink = id => `/question/${id}?daily=${dateKey()}`;
  const dailyOverview = "/interview?to=today-set";
  /* —— 今日5题完成记录：IndexedDB dailyDone 表（随个人数据云同步，换设备不丢） ——
   * 兼容：首次运行时把旧版 localStorage 的当日记录迁移进 IDB。 */
  async function dailyDoneGet(day) {
    day = day || dateKey();
    try {
      const rows = await DB.db.dailyDone.where("day").equals(day).toArray();
      if (rows.length) return rows[0].ids || [];
      /* 迁移：旧数据在 localStorage daily_done_<day>，只迁今天这一天（历史记录无从补齐） */
      let legacy = [];
      try { legacy = JSON.parse(localStorage.getItem("daily_done_" + day) || "[]"); } catch (e) {}
      if (legacy.length) await DB.db.dailyDone.add({ day, ids: legacy, updatedAt: Date.now() });
      return legacy;
    } catch (e) { return []; }
  }
  async function recordCompletions(questionIds) {
    if (!questionIds.length) return;
    const day = dateKey(), table = DB.db.dailyDone;
    await DB.db.transaction("rw", table, async () => {
      const row = await table.where("day").equals(day).first();
      const old = row ? row.ids : await dailyDoneGet(day);
      const ids = Array.from(new Set([...(old || []), ...questionIds].map(Number)));
      if (ids.length === (old || []).length) return;
      const current = row || await table.where("day").equals(day).first();
      await table.put({ ...current, day, ids, updatedAt: Date.now() });
    });
  }
  async function saveRouteProgress(completedId) {
    try {
      await DB.db.transaction("rw", [DB.db.settings, DB.db.dailyDone], async () => {
        await Roadmap.flush();
        if (completedId) await recordCompletions([completedId]);
      });
      return true;
    } catch (_) {
      await Roadmap.reload();
      U.toast("计划进度未保存，请重试", "warn");
      return false;
    }
  }
  // 先合并同一轮的最终自评，避免改答案时反复推进复习间隔。
  async function recordAssessments(marks, posId, report) {
    const entries = Object.entries(marks).map(([id, mark]) => [Number(id), mark]);
    if (!entries.length && !report) return;
    await Roadmap.load();
    await Roadmap.flush();
    const db = DB.db;
    let duplicate;
    try {
      // 交卷、复习间隔、打卡和掌握标记一起提交，失败后重试不会重复顺延。
      await db.transaction("rw", [db.questions, db.weakBank, db.dailyDone, db.settings, db.histories], async () => {
        const completed = entries.map(([id]) => id);
        if (report) {
          const records = await quizReports();
          duplicate = records.find(r => r.attempt === report.attempt);
          if (duplicate) return;
          await DB.setSetting("quizResults", [report, ...records]);
          completed.push(...report.ids.filter(id => !marks[id] && report.answers[id]?.trim()));
          for (const id of completed) await Services.addHistory(id);
        }
        for (const [id, mark] of entries) {
          const mastered = mark === "master";
          if (mastered) await Services.weakGrade(id, true);
          else await Services.addWeak(id, mark);
        }
        await recordCompletions(completed);
        for (const [id, mark] of entries) Roadmap.setMastered(id, mark === "master", posId);
        await Roadmap.flush();
      });
    } catch (e) {
      await Roadmap.reload();
      Services.weakCount = await db.weakBank.count();
      throw e;
    }
    App.reviewDue = Object.keys(Services.qualityFence?.anchor?.withdrawnQuestions||{}).length?(await Services.weakList()).due.length:await db.weakBank.filter(w => w.dueAt <= Date.now()).count();
    renderSidebar(parseHash());
    return duplicate;
  }
  async function studyStatus() {
    const [weak, days] = await Promise.all([
      DB.db.weakBank.toArray(), DB.db.dailyDone.toArray(), Roadmap.load()
    ]);
    const scheduled = new Set(weak.map(w => w.questionId));
    const practiced = new Set(days.flatMap(row => row.ids || []));
    return id => Roadmap.isMastered(id) ? "mastered" : scheduled.has(id) ? "weak" : practiced.has(id) ? "done" : "new";
  }
  /* 同一天完成同一道题只计一次，访问和跳过不算打卡。 */
  function streakInfo(rows) {
    const daily = new Map();
    for (const row of rows) {
      if (!row.ids?.length || row.day > dateKey()) continue;
      if (!daily.has(row.day)) daily.set(row.day, new Set());
      row.ids.forEach(id => daily.get(row.day).add(id));
    }
    const total = daily.size;
    const has = k => daily.has(k);
    let streak = 0;
    const d = new Date();
    if (!has(dateKey(d))) d.setDate(d.getDate() - 1);
    while (has(dateKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    const cells = [];
    const c = new Date(); c.setDate(c.getDate() - 34);
    for (let i = 0; i < 35; i++) { const k = dateKey(c); cells.push({ k, n: daily.get(k)?.size || 0 }); c.setDate(c.getDate() + 1); }
    return { streak, total, cells };
  }

  function homeRoles() {
    return [
      ["database", "Java 后端", "Java后端工程师"],
      ["monitor", "前端", "前端开发工程师"],
      ["barChart", "算法", "算法工程师"],
      ["layers", "运维 / DevOps", "DevOps工程师"],
      ["sparkles", "AI / 机器学习", "机器学习工程师"],
      ["check", "测试", "测试工程师"]
    ].map(([icon, label, name]) => {
      const pos = Services.positions.find(p => Services.posFullName(p) === name && !Services.isHiddenPosition(p));
      return { icon, label, pos, count: Services.positionPool(pos).length };
    }).filter(r => r.pos && r.count >= 5);
  }

  async function dailyProgress() {
    if (App.dailyDay !== dateKey() || App.dailyGoal !== JSON.stringify(getProfile())) App.dailyList = await buildDailyList();
    const byId = new Map(Services.published().map(q => [q.id, q]));
    const five = App.dailyList.filter(id => byId.has(id));
    const doneSet = new Set(await dailyDoneGet());
    const fiveLeft = five.filter(id => !doneSet.has(id));
    return { byId, five, doneSet, fiveLeft, completed: five.length - fiveLeft.length };
  }

  // Independent session-only experiment progress. Never joins DB, account sync,
  // question mastery or tutorial progress, and never requests the AI bundle.
  const sessionLabIds=Object.freeze(["foundation-rule-learning","foundation-classification","foundation-kmeans","foundation-gradient","foundation-reward","foundation-overfit","neuron-activation","cnn-filter","toy-tokenizer","embedding-cosine","self-attention","llm-pretrain","llm-sft-lora","llm-sampling","llm-context","llm-quant","llm-kv","local-rag","agent-mcp","eval-metrics","prompt-injection","deployment-queue","vision-pixels","audio-samples","vision-denoise","support-diagnosis"]);
  function studyTab(r) {
    return r.q.to !== "week-report" && ["it","ai"].includes(r.q.tab) ? r.q.tab : "all";
  }
  const studyURL = tab => "/?view=study" + (tab === "all" ? "" : "&tab=" + tab);
  function studyHeading(tab, plan="") {
    const tabs = [["all","全部"],["it","IT 学习"],["ai","AI 学习"]];
    return `<div class="section-head study-head"><h1>我的学习</h1>
      <div class="study-actions">${plan}<a class="btn btn-sm" href="/account">${U.icon("user")}我的帐号</a></div></div>
      <nav class="study-tabs" aria-label="学习记录分类">${tabs.map(([key,label]) =>
        `<a href="${U.esc(studyURL(key))}"${key===tab?' aria-current="page"':""}>${label}</a>`).join("")}</nav>`;
  }

  function recentStudy(tab) {
    const last = LearningHub.nextStudy(tab);
    const dest = last?.href || "/learn";
    return `<div class="study-recent">
      <div><small>${last?"最近学习":"开始学习"}</small><h2>${last?U.esc(last.title):tab==="it"?"选择想学的岗位":"选择学习方向"}</h2></div>
      <div class="study-actions"><a class="btn btn-primary" data-study-resume href="${U.esc(dest)}">${last?"继续上次学习":"开始 IT 学习"} ${U.icon("chevronRight")}</a>
       ${!last && tab==="all"?'<a class="btn" href="/ai">开始 AI 学习</a>':""}</div></div>`;
  }

  // No classroom bundle is loaded here. Match only known IDs and numeric scores.
  const projectCases = [["rag","知识库更新验收"],["agent","审批助手设计"],["support","模型接口故障复盘"],
    ["capacity","推理服务容量评估"],["eval","模型上线评审"],["label","标注质量仲裁"]];
  function aiPractice() {
    let readable = true;
    function result(id) {
      try {
        const raw=sessionStorage.getItem("iti-ai-practice-v1:"+id);
        if(id==="tickets")return /^(?:[0-9]|10)$/.test(raw)?Number(raw):null;
        return raw==="true"?true:raw==="false"?false:null;
      } catch (_) { readable=false; return null; }
    }
    const score=result("tickets"), rows=[];
    for(const [id,name] of projectCases){
      const ok=result(id);
      if(ok!==null)rows.push(`<li><a href="/ai?view=project&amp;case=${id}">${name}</a><span>${ok?"判断正确":"待复习"}</span></li>`);
    }
    return `<section class="learn-card" data-study-project><h2>AI 项目实战</h2>
      <p>${readable?`客服工单 · ${score===null?"尚未提交":"最近答对 "+score+" / 10 题"}<br>案例判断 · 已练 ${rows.length} / ${projectCases.length} 项`:"本次实战记录暂时无法读取"}</p>
      ${rows.length?' <ul class="study-results">'+rows.join("")+'</ul>':""}
      <small>仅当前标签页，记录最近得分和判断结果。方案正文不保存。</small>
      <div class="learn-actions"><a href="/ai?view=project">${score===null?"进入项目实战":"再练一次工单"} →</a>
      <a href="/learn?section=report">实操报告</a></div></section>`;
  }


  function aiSessionStudy(full){
    let done=new Set(),readable=true;
    try{
      const raw=sessionStorage.getItem("iti-ai-lab-completed-v1")||"[]";
      // Bound this untrusted client-local metadata before parsing.
      if(raw.length>8192)throw Error("invalid experiment record");
      const a=JSON.parse(raw);if(!Array.isArray(a))throw Error("invalid experiment record");
      done=new Set(a.filter(id=>typeof id==="string"&&sessionLabIds.includes(id)));
    }catch(_){readable=false;}
    const next=sessionLabIds.find(id=>!done.has(id));
    const dest=readable&&next?"/ai?view=lab&amp;experiment="+next:"/ai?view=labs";
    const count=readable?"本会话已确认 "+done.size+" / "+sessionLabIds.length+" 项":"本会话实验记录暂时无法读取";
    const a=LearningHub.aiCourse();
    const label=a.done.length===8?"开始项目实战":a.started?"继续第 "+a.at+" 课":"开始 AI 学习";
    const detail=a.started && a.done.length<8 ? " · 第 "+a.at+" 课，第 "+a.step+" 步" : "";
    const lessons=Array.from({length:8},(_,i)=>{
      const n=i+1, ok=a.done.includes(n), review=a.review.includes(n);
      const state=review?"待复习":ok?"已通过":a.at===n&&a.started?"学习中":"未开始";
      return `<li><a href="/ai?lesson=${n}">第 ${n} 课</a><span>${state}</span></li>`;
    }).join("");
    return `<section class="study-section" aria-label="AI 学习记录">
      <div class="study-row"><h2>AI 学习</h2>${full?'<a href="/ai">进入 AI 学习 →</a>':'<a href="/?view=study&amp;tab=ai">查看 AI 学习记录 →</a>'}</div>
      <div class="study-grid">
        <section class="learn-card" data-study-ai-intro>
          <h2>AI 入门短课</h2>
          <p>${a.readable?"已通过 "+a.done.length+" / 8 课"+detail:"短课记录暂时无法读取"}</p>
          ${a.readable?`<progress aria-label="已通过短课" max="8" value="${a.done.length}"></progress>`:""}
          <small>${a.session?"仅当前标签页":"进度保存在本机浏览器"}</small>
          ${full&&a.readable?`<details><summary>课程明细${a.review.length?" · "+a.review.length+" 课待复习":""}</summary><ul class="study-results">${lessons}</ul></details>`:""}
          <div class="learn-actions"><a href="${U.esc(a.href)}">${label} →</a></div>
        </section>
        <section class="learn-card" data-ai-progress>
          <h2>AI 仿真实验进度</h2><p>${count}</p>
          ${readable?`<progress aria-label="已确认实验" max="${sessionLabIds.length}" value="${done.size}"></progress>`:""}
          <small>仅当前浏览器会话。实验结束时点击「确认完成此实验」即可记录。</small>
          <div class="learn-actions"><a data-ai-continue href="${dest}">${readable&&next?(done.size?"继续未完成实验":"开始第一个实验"):"查看全部实验"} →</a>
          ${readable&&next?'<a href="/ai?view=labs">实验中心</a>':""}</div>
        </section>
        ${aiPractice()}
      </div></section>`;
  }


  async function pageHome() {
    const route = parseHash(), study = isStudyView(route), tab = studyTab(route);
    if(study && tab==="ai") {
      setMain(`<div class="study-center">${studyHeading(tab)}${aiSessionStudy(true)}</div>`);
      return;
    }
    const { byId, five, doneSet, fiveLeft, completed } = await dailyProgress();
    const published = Services.published();
    const hotTags = ["Java", "MySQL", "Redis", "Vue3", "Kubernetes", "AI大模型"];
    const profile = getProfile();
    const target = Services.getPosition(Number(profile.posid));
    const remaining = daysTo(profile.interview);
    const roleShortcuts = study ? "" : homeRoles().map(({icon, label, pos, count}) => `
      <article class="home-role">
        <span class="home-role-icon">${U.icon(icon)}</span>
        <a class="role-link" href="/position/${pos.id}" aria-label="${U.esc(label)}题单"><b>${U.esc(label)}</b></a>
        <span>${count} 题 · <a class="role-quiz" href="/quiz?posid=${pos.id}&n=20" aria-label="${U.esc(label)}一键小测">一键小测</a></span>
      </article>`).join("");
    /* 今日题单和继续上次只指向仍在发布的题。 */
    let fiveHtml = "";
    if (five.length) {
      const rows = five.map(id => {
        const q = byId.get(id);
        const ok = doneSet.has(id);
        const title = U.esc(q.title);
        return `<a href="${dailyLink(id)}" class="daily-row">
          <span role="img" aria-label="${ok ? "已完成" : "未完成"}">${ok ? "&#x2705;" : "&#x2B1C;"}</span>
          <span class="daily-title" title="${title}">${title}</span></a>`;
      });
      fiveHtml = `<section class="card today-set" id="today-set" tabindex="-1" aria-label="今日题单">
        <div class="wk-head">
          <span class="daily-icon" aria-hidden="true">&#x1F3AF;</span><h2>今日题单</h2>
          <span class="tag ${fiveLeft.length ? "tag-primary" : "tag-success"}">${completed}/${five.length}</span>
          ${fiveLeft.length ? `<a class="btn btn-primary btn-sm" href="${dailyLink(fiveLeft[0])}">${completed ? "继续练习" : "开始刷题"} →</a>`
                            : `<a class="btn btn-sm" href="/practice">自由练习 →</a>`}</div>
        ${fiveLeft.length ? "" : `<div class="note">今日 ${five.length} 题已完成，明天见！</div>`}
        ${profile.route?`<p class="muted" data-daily-route>${U.esc(LearningHub.focusRole()?.name||"岗位")} · ${LearningHub.focusRole()?.related||!target?"相关题目":"岗位题单"} · <a href="/learn">更换目标</a></p>`:""}
        <div class="daily-list">${rows.slice(0, 5).join("")}
          ${rows.length > 5 ? `<details class="wk-sec"><summary>其余 ${rows.length - 5} 题</summary>${rows.slice(5).join("")}</details>` : ""}
        </div>
        <label class="checkbox daily-pref"><input type="checkbox" id="stale-toggle" ${localStorage.getItem("review_stale") === "1" ? "checked" : ""}> 加入 3 天前看过的题</label>
      </section>`;
    }
    const dailyRows = await DB.db.dailyDone.toArray();
    const sk = streakInfo(dailyRows);
    const heatHtml = sk.cells.map(c => `<span class="heat-cell h${c.n === 0 ? 0 : c.n <= 2 ? 1 : c.n <= 4 ? 2 : c.n <= 8 ? 3 : 4}" title="${c.k} · ${c.n} 题"></span>`).join("");
    const streakHtml = `<div class="card" style="padding:16px 18px">
      <div class="wk-head" style="margin-bottom:10px"><span style="font-size:20px">🔥</span><h2>学习打卡</h2>
        <span class="muted" style="margin-left:auto;font-size:12px">累计 ${sk.total} 天</span></div>
      <div style="font-size:26px;font-weight:700;color:#f59e0b">连续 ${sk.streak} 天</div>
      <div class="heat-grid" style="margin-top:10px">${heatHtml}</div>
      <div class="muted" style="font-size:11px;margin-top:6px">最近 35 天 · 每天完成 1 题即可打卡</div>
    </div>`;
    let resumeHtml = "";
    try {
      const last = JSON.parse(localStorage.getItem("last_question") || "null");
      const practice = unfinishedSessions(byId).find(s => s.at > (last?.at || 0));
      const lq = practice ? byId.get(practice.ids[practice.i]) : last && byId.get(Number(last.id));
      if (lq) {
        const link = practice ? practice.url : LearningHub.resumePath({...last,id:lq.id,daily:five.includes(lq.id)?last.daily:""});
        resumeHtml = `<a class="card card-hover home-resume" href="${U.esc(link)}">
          <span class="resume-icon" aria-hidden="true">&#x1F4D6;</span>
          <span class="resume-info"><b>继续上次${practice ? ` · ${practice.i + 1}/${practice.ids.length}` : ""}</b>
            <span class="muted" title="${U.esc(lq.title)}">${U.esc(lq.title)}</span></span>
          <span class="tag tag-primary">继续 →</span></a>`;
      }
    } catch (e) {}
    /* —— 学习周报：口径修正（真实可解释）+ 环比上周 + 一周柱状图 + 行动入口 ——
       口径说明：
       - 刷题数 = 本周实际作答或自评的不同题数
       - 完成5题天数 = 当天至少完成 5 道不同的题
       - 新增薄弱 = 本周新进错题本的题数；薄弱分类 Top 优先本周，无则回退累计并标注 */
    let weekHtml = "";
    try {
      const db = DB.db;
      const now = new Date();
      const dow = (now.getDay() + 6) % 7;   // 0=周一
      const day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).setHours(0, 0, 0, 0);
      const ws = day0 - dow * 864e5;             // 本周一 0 点
      const wPrev = ws - 7 * 864e5;              // 上周一 0 点
      const we = day0 + 864e5;                   // 本周区间终点（明天 0 点）
      const mmdd = t => { const d = new Date(t); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
      const weakAll = await db.weakBank.toArray();
      const countQuestions = (from, to) => new Set(dailyRows.filter(row => {
        const time = Date.parse(row.day + "T00:00:00");
        return time >= from && time < to;
      }).flatMap(row => row.ids || [])).size;
      const weekQs = countQuestions(ws, we);
      const prevQs = countQuestions(wPrev, ws);
      const weekWeakNew = weakAll.filter(w => (w.createdAt || 0) >= ws && (w.createdAt || 0) < we).length;
      const prevWeakNew = weakAll.filter(w => (w.createdAt || 0) >= wPrev && (w.createdAt || 0) < ws).length;
      const completedDays = dailyRows.filter(row => new Set(row.ids || []).size >= 5);
      const countDays = (start, end) => new Set(completedDays.filter(row => {
        const time = Date.parse(row.day + "T00:00:00");
        return time >= start && time < end;
      }).map(row => row.day)).size;
      const weekDays = countDays(ws, we);
      const prevDays = countDays(wPrev, ws);

      /* 环比徽章：goodWhenDown 用于「新增薄弱」这类越少越好的指标 */
      const trendBadge = (cur, prev, goodWhenDown) => {
        if (!prev) return cur > 0 ? '<span class="wk-trend good">新增</span>' : "";
        const pct = Math.round((cur - prev) / prev * 100);
        if (pct === 0) return '<span class="wk-trend flat">持平</span>';
        const up = pct > 0;
        const good = goodWhenDown ? !up : up;
        return `<span class="wk-trend ${good ? "good" : "bad"}">${up ? "↑" : "↓"} ${Math.abs(pct)}%</span>`;
      };

      /* 一周迷你柱状图：按天去重 */
      const dayNames = ["一", "二", "三", "四", "五", "六", "日"];
      const perDay = Array.from({ length: 7 }, (_, i) => {
        const a = ws + i * 864e5, b = a + 864e5;
        return { i, n: i <= dow ? countQuestions(a, b) : -1, future: i > dow };
      });
      const maxN = Math.max(1, ...perDay.map(d => d.n));
      const bars = perDay.map(d => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">
        <span class="muted" style="font-size:10px;line-height:12px;height:12px">${d.future ? "" : d.n}</span>
        <div class="bar-track">${d.future ? "" : `<div class="bar-fill${d.i === dow ? " today" : ""}" style="height:${Math.max(6, Math.round((d.n || 0) / maxN * 100))}%" title="${d.n} 题"></div>`}</div>
        <span class="muted" style="font-size:11px">${d.future ? "" : (d.i === dow ? "今" : dayNames[d.i])}</span>
      </div>`).join("");

      /* 薄弱分类：优先本周新增，无则回退累计；标签可点击跳分类刷题 */
      const weakCatsWeek = {}, weakCatsAll = {};
      for (const w of weakAll) {
        const q = Services.questions.find(x => x.id === w.questionId);
        if (!q || q.categoryId == null) continue;
        weakCatsAll[q.categoryId] = (weakCatsAll[q.categoryId] || 0) + 1;
        if ((w.createdAt || 0) >= ws) weakCatsWeek[q.categoryId] = (weakCatsWeek[q.categoryId] || 0) + 1;
      }
      const catTag = ([cid, n]) => { const c = Services.catMap.get(parseInt(cid)) || Services.catMap.get(cid); const name = c ? c.name : ("#" + cid); return `<a class="tag tag-outline" href="/questions?cat=${cid}">${U.esc(name)} <b>${n}</b></a>`; };
      const weekTop = Object.entries(weakCatsWeek).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const allTop = Object.entries(weakCatsAll).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const catLine = weekTop.length
        ? '<span class="muted" style="font-size:12px">本周新增薄弱：</span>' + weekTop.map(catTag).join(" ")
        : (allTop.length ? '<span class="muted" style="font-size:12px">本周无新增 · 累计薄弱：</span>' + allTop.map(catTag).join(" ")
                         : '<span class="muted">暂无，保持住！</span>');

      /* 本周标记不会的题：默认折叠进明细，避免撑长卡片 */
      const weekWeakQs = weakAll.filter(w => (w.createdAt || 0) >= ws && (w.createdAt || 0) < we)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5)
        .map(w => Services.questions.find(x => x.id === w.questionId)).filter(Boolean);
      const weakDetails = weekWeakQs.length
        ? `<details class="wk-sec">
            <summary><b>本周标记不会的题</b> <span class="muted" style="font-size:12px">（${weekWeakNew} 道）</span></summary>
            <div style="margin-top:4px">${weekWeakQs.map(q => `<a href="/question/${q.id}" style="text-decoration:none;display:flex;gap:8px;padding:5px 0;border-bottom:1px dashed var(--border)"><span>❌</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${U.esc(q.title)}</span></a>`).join("")}
            <a href="/review" class="muted" style="font-size:12px;display:inline-block;margin-top:6px">全部都在错题重练 →</a></div>
          </details>`
        : "";

      const allZero = weekQs === 0 && weekDays === 0 && weekWeakNew === 0;
      const rangeLabel = `本周 ${mmdd(ws)} ~ ${mmdd(day0)}`;

      /* 近 8 周每周刷题数（不同题，与周报口径一致） */
      const weeks8 = Array.from({ length: 8 }, (_, i) => {
        const a2 = ws - (7 - i) * 7 * 864e5, b2 = a2 + 7 * 864e5;
        const n = countQuestions(a2, b2);
        return { a: a2, n, cur: i === 7 };
      });
      const maxW = Math.max(1, ...weeks8.map(w => w.n));
      const weekBars = weeks8.map(w => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">
        <span class="muted" style="font-size:10px;line-height:12px;height:12px">${w.n}</span>
        <div class="bar-track"><div class="bar-fill${w.cur ? " today" : ""}" style="height:${Math.max(6, Math.round((w.n || 0) / maxW * 100))}%" title="${mmdd(w.a)} 那一周：${w.n} 题"></div></div>
        <span class="muted" style="font-size:11px">${w.cur ? "本周" : mmdd(w.a)}</span>
      </div>`).join("");
      /* 周报归档：每周一条存 localStorage（保留最近 26 周），卡片「历史」可查 */
      const wkKey = String(ws);
      try {
        const store = JSON.parse(localStorage.getItem("iti_weekly_log") || "[]");
        if (!store.some(x => x.ws === wkKey) && !allZero) {
          store.unshift({ ws: wkKey, range: rangeLabel, total: weekQs, days: weekDays, weakNew: weekWeakNew });
          localStorage.setItem("iti_weekly_log", JSON.stringify(store.slice(0, 26)));
        }
      } catch (e) {}
      /* 周报分享图数据 + 激励语 */
      const wkSlogan = weekDays >= 5 ? "打卡王者 · 节奏无敌" : weekQs >= 15 ? "稳稳的输入，量变到质变" : weekQs > 0 ? "开始了，就赢过昨天的自己" : "随时可以出发";
      App._weekStats = {
        range: `本周 ${mmdd(ws)} ~ ${mmdd(day0)}`,
        total: weekQs, days: weekDays, weakNew: weekWeakNew,
        daily: perDay.map(d => ({ n: d.future ? 0 : Math.max(0, d.n || 0), label: d.future ? "" : (d.i === dow ? "今" : dayNames[d.i]) })),
        weakTop: (weekTop.length ? weekTop : allTop).slice(0, 3).map(([cid, n]) => { const c = Services.catMap.get(parseInt(cid)); return { name: c ? c.name : "#" + cid, n }; }),
        weakIsWeek: weekTop.length > 0,
        slogan: wkSlogan
      };
      weekHtml = `<div class="card" id="week-report" style="padding:16px 18px;margin-top:20px">
        <div class="wk-head" style="margin-bottom:12px"><span style="font-size:20px">📊</span><h2>学习周报</h2>
          <span class="muted" style="font-size:12px;white-space:nowrap">${rangeLabel}</span><span class="spacer"></span>
          <span class="wk-actions"><button id="wk-history-btn" class="btn btn-sm">历史</button><button id="wk-share-btn" class="btn btn-sm">📸 分享周报</button></span></div>
        <div id="wk-history" style="display:none"></div>
        ${allZero
          ? `<div style="text-align:center;padding:6px 0 2px"><div style="font-size:15px">本周还没开始，随时可以出发 💪</div><div style="margin-top:10px"><a class="btn btn-primary btn-sm" href="/random">随机来一题 →</a> <a class="btn btn-sm" href="/practice">进入刷题</a></div></div>`
          : `<div class="wk-stats">
              <div class="wk-stat"><div class="wk-num" style="color:var(--c-primary)">${weekQs}${trendBadge(weekQs, prevQs, false)}</div><div class="wk-label">刷题数 · 不同题</div></div>
              <div class="wk-stat"><div class="wk-num" style="color:var(--c-warning)">${weekDays}${trendBadge(weekDays, prevDays, false)}</div><div class="wk-label">完成5题天数</div></div>
              <div class="wk-stat"><div class="wk-num" style="color:var(--c-danger)">${weekWeakNew}${trendBadge(weekWeakNew, prevWeakNew, true)}</div><div class="wk-label">新增薄弱</div></div>
            </div>
            <div class="wk-sec">
              <div class="muted" style="font-size:11px;margin-bottom:6px">每天刷了几题（柱子上方数字 = 当天题数）</div>
              <div class="wk-bars">${bars}</div>
            </div>
            <div class="wk-sec">
              <div class="muted" style="font-size:11px;margin-bottom:6px">近 8 周对比（柱子上方数字 = 该周刷的不同题数 · 深色为本周）</div>
              <div class="wk-bars">${weekBars}</div>
            </div>
            <div class="wk-sec" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">${catLine}</div>
            ${weakDetails}`}
      </div>`;

      /* —— 周报分享图弹窗（复用卡片生成思路） —— */
      function openWeekShareDialog(st) {
        const m = U.modal({ title: "分享我的学习周报", closable: true });
        m.body.innerHTML = `<div id="wk-share-preview" class="muted" style="text-align:center;padding:30px 0">正在生成周报图…</div>`
          + `<div class="muted" style="font-size:12px;margin-top:10px;text-align:center">手机：长按图片发给朋友；电脑：点「复制图片」后到微信聊天框 Ctrl+V 粘贴</div>`;
        const btnCopy = document.createElement("button");
        btnCopy.className = "btn"; btnCopy.textContent = "复制图片"; btnCopy.disabled = true;
        const btnSave = document.createElement("button");
        btnSave.className = "btn"; btnSave.textContent = "保存图片"; btnSave.disabled = true;
        const isWxMobile = /MicroMessenger/i.test(navigator.userAgent) && /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent);
        if (isWxMobile) { btnSave.style.display = "none"; btnCopy.style.display = "none"; }
        m.foot.appendChild(btnSave);
        m.foot.appendChild(btnCopy);
        (async () => {
          try {
            const { canvas } = await window.WeekCard.render(st);
            const box = m.body.querySelector("#wk-share-preview");
            if (!box) return;
            box.innerHTML = "";
            const img = document.createElement("img");
            img.src = canvas.toDataURL("image/png");
            img.alt = "学习周报分享图";
            img.style.cssText = "width:100%;max-width:300px;border-radius:12px;box-shadow:0 8px 24px rgba(15,23,42,.18)";
            box.appendChild(img);
            const file = await window.WeekCard.toFile(canvas, "学习周报-" + String(st.range || "").replace(/[^\d-~]/g, "") + ".png");
            if (isWxMobile) {
              const hint = document.createElement("div");
              hint.className = "muted"; hint.style.cssText = "font-size:13px;margin-top:6px;text-align:center";
              hint.textContent = "👆 点击图片放大后，长按选择「发送给朋友」分享到微信";
              box.appendChild(hint);
              img.style.cursor = "zoom-in";
              img.onclick = () => {
                const ov = document.createElement("div");
                ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.92);z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:16px;cursor:zoom-out";
                const big = document.createElement("img"); big.src = img.src; big.style.cssText = "max-width:94vw;max-height:82vh;border-radius:12px";
                const tip = document.createElement("div"); tip.style.cssText = "color:#e2e8f0;font-size:14px;margin-top:12px;text-align:center";
                tip.innerHTML = "长按图片 → <b>发送给朋友</b> 或 <b>保存图片</b><br><span style=\"font-size:12px;opacity:.75\">点击任意处关闭</span>";
                ov.appendChild(big); ov.appendChild(tip);
                ov.onclick = () => ov.remove();
                document.body.appendChild(ov);
              };
            } else { btnCopy.disabled = false; }
            btnSave.disabled = false;
            btnCopy.onclick = async () => {
              try {
                await navigator.clipboard.write([new ClipboardItem({ "image/png": file })]);
                U.toast("周报图已复制，到微信聊天框 Ctrl+V 粘贴即可发送", "success");
              } catch (e) { U.toast("复制图片被浏览器拦截，请改用「保存图片」后发送", "error"); }
            };
            btnSave.onclick = () => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(file); a.download = file.name;
              document.body.appendChild(a); a.click(); a.remove();
              setTimeout(() => URL.revokeObjectURL(a.href), 2000);
              U.toast("周报图已保存", "success");
            };
          } catch (e) {
            const box = m.body.querySelector("#wk-share-preview");
            if (box) box.innerHTML = `<div class="muted">周报图生成失败，请稍后再试。</div>`;
          }
        })();
      }

      /* —— 渲染后执行：8 周热力图 + 周目标彩带 —— */
      App._wkInit = () => {
        const wsb = $("#wk-share-btn");
        const whb = $("#wk-history-btn");
        if (whb) whb.onclick = () => {
          const panel = $("#wk-history");
          if (!panel) return;
          if (panel.style.display !== "none") { panel.style.display = "none"; return; }
          let rows = [];
          try { rows = JSON.parse(localStorage.getItem("iti_weekly_log") || "[]"); } catch (e) {}
          panel.innerHTML = rows.length
            ? `<div class="wk-sec"><div class="muted" style="font-size:11px;margin-bottom:4px">历史周报（近 26 周，存于本机）</div>${rows.map(x => `<div style="display:flex;gap:10px;font-size:13px;padding:4px 0;border-bottom:1px dashed var(--border)"><span style="min-width:118px">${U.esc(x.range)}</span><span>刷题 <b>${x.total}</b></span><span>打卡 <b>${x.days}</b> 天</span><span>新增薄弱 <b>${x.weakNew}</b></span></div>`).join("")}</div>`
            : `<div class="muted" style="font-size:12px;padding:4px 0">还没有历史周报——从本周开始积累吧。</div>`;
          panel.style.display = "block";
        };
        if (wsb) wsb.onclick = () => openWeekShareDialog(App._weekStats);
        if (allZero) return;

        if ((weekDays >= 5 || weekQs >= 15) && !/MicroMessenger/i.test(navigator.userAgent)) {
          const key = "iti_confetti_" + rangeLabel;
          let fire = true;
          try { if (sessionStorage.getItem(key) === "1") fire = false; } catch (e) {}
          if (fire) {
            try { sessionStorage.setItem(key, "1"); } catch (e) {}
            U.loadScript("confetti", U.CONFETTI_URL).then(() => {
              if (!window.confetti) return;
              window.confetti({ particleCount: 150, spread: 78, origin: { y: 0.65 }, colors: ["#2563EB", "#38BDF8", "#F59E0B", "#10B981"] });
              setTimeout(() => { try { window.confetti({ particleCount: 90, spread: 100, origin: { y: 0.6 }, colors: ["#2563EB", "#F59E0B", "#EC4899"] }); } catch (e) {} }, 350);
            }).catch(() => {});
          }
        }
      };
    } catch (e) { weekHtml = ""; }
    const quizStats = (Stats.getLocalStats() || {}).quizWeek || {};
    const quizStatsHtml = quizStats.count ? `<div class="card" style="padding:16px 18px">
      <div class="wk-head"><span style="font-size:20px">🎯</span><h2>小测看板</h2></div>
      <div class="wk-stats">
        <div class="wk-stat"><div class="wk-num" style="color:var(--c-primary)">${quizStats.count}</div><div class="wk-label">本周小测</div></div>
        <div class="wk-stat"><div class="wk-num" style="color:var(--c-success,var(--c-primary))">${quizStats.score}%</div><div class="wk-label">自评掌握率</div></div>
        <div class="wk-stat"><div class="wk-num" style="color:var(--c-warning)">${quizStats.avgSec || 0}s</div><div class="wk-label">平均每题耗时</div></div>
      </div>
    </div>` : "";
    /* —— 到期复习横幅：有到期题时在首页最顶部醒目提醒（比侧边栏小圆点显眼得多） —— */
    let dueBannerHtml = "";
    try {
      const wl = await Services.weakList();
      const dn = (wl.due || []).length;
      App.reviewDue = dn;
      if (dn > 0) {
        dueBannerHtml = `<a class="review-banner" href="/review">
          <span class="rb-count">${dn}</span>
          <span class="rb-txt"><b>今天有 ${dn} 道题待复习</b></span>
          <span class="rb-cta">立即复习 →</span></a>`;
      }
    } catch (e) {}
    const current = parseHash();
    if (!["", "home", undefined].includes(current.parts[0]) || study !== isStudyView(current) || (study && tab !== studyTab(current))) return;
    const returning = !!(target || resumeHtml || dueBannerHtml || completed || quizStats.count || sk.total);
    const progress = [
      target && U.esc(Services.posFullName(target)),
      target && (remaining > 0 ? `距面试 ${remaining} 天` : remaining === 0 ? "今天面试" : ""),
      five.length && (fiveLeft.length ? `今日还剩 ${fiveLeft.length} 题` : "今日题单已完成"),
      sk.streak && `连续打卡 ${sk.streak} 天`
    ].filter(Boolean).join(" · ");
    const plan = `<button class="btn btn-sm" id="profile-btn" type="button">${U.icon("map")}${target ? "修改备考计划" : "定制备考计划"}</button>`;
    const roles = roleShortcuts ? `<section class="role-section">
      <div class="section-head"><h2>按岗位练习</h2><a class="more" href="/position">全部岗位 ${U.icon("chevronRight")}</a></div>
      <div class="home-roles">${roleShortcuts}</div></section>` : "";
    const practice = `<div class="grid home-practice">
      ${fiveHtml}
      <section class="card prep-links">
        <div class="wk-head">${U.icon("layers")}<h2>专项练习</h2>${plan}</div>
        <a class="btn btn-ghost" href="/questions?lab=1">${U.icon("play")}动手实验 ${U.icon("chevronRight")}</a>
        <a class="btn btn-ghost" href="/practice/interviews">${U.icon("bookOpen")}面试实录 ${U.icon("chevronRight")}</a>
        <button class="btn btn-ghost" id="jd-start" type="button">${U.icon("fileText")}按招聘 JD 组题 ${U.icon("chevronRight")}</button>
        <a class="btn btn-ghost" href="/quiz${target ? "?posid=" + target.id : ""}">${U.icon("clock")}限时小测 ${U.icon("chevronRight")}</a>
        <a class="btn btn-ghost" href="/mock${target ? "?pos=" + target.id : ""}">${U.icon("play")}模拟面试 ${U.icon("chevronRight")}</a>
      </section></div>`;
    let goalsHtml="";
    if(study){
      try{
        const status=await studyStatus(),pool=planPool(profile);
        const weak=pool.filter(q=>status(q.id)==="weak"),done=pool.filter(q=>status(q.id)==="mastered");
        const groups=new Map();
        for(const q of weak){
          const group=Services.categories?.find(c=>c.id===q.categoryId)?.name||"其他";
          groups.set(group,(groups.get(group)||0)+1);
        }
        const top=[...groups].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([label,count])=>U.esc(label)+" "+count+" 题").join(" · ");
        goalsHtml=`<section class="learn-card" id="goal-evidence"><h2>${U.esc(LearningHub.focusRole()?.name||(target?Services.posFullName(target):"全部岗位"))} · 复习建议</h2><p>当前范围 ${pool.length} 题，已标记掌握 ${done.length} 题，错题 ${weak.length} 题。仅按学习记录统计。</p>${weak.length?`<p>建议优先复习 ${top}</p><a href="/question/${weak[0].id}">重练 · ${U.esc(weak[0].title)}</a>`:'<a href="/interview?to=today-set">完成今日题单，找出薄弱点 →</a>'}</section>`;
      }catch(_){}
      if(!isStudyView(parseHash()) || tab !== studyTab(parseHash()))return;
    }
    setMain(study ? `
      <div class="study-center">
        ${studyHeading(tab,plan)}
        ${recentStudy(tab)}
        ${tab==="all"?aiSessionStudy(false):""}
        <section class="study-section" aria-label="IT 学习与面试记录">
          <div class="study-row"><h2>IT 学习与面试</h2><a href="${tab==="all"?"/?view=study&amp;tab=it":"/learn"}">${tab==="all"?"查看 IT 学习记录":"进入 IT 学习"} →</a></div>
          <p class="study-progress">${progress}</p>
          <nav class="pill-row study-shortcuts" aria-label="学习和刷题记录">
            <a class="btn btn-sm" href="/favorites">${U.icon("bookmark")}收藏夹</a>
            <a class="btn btn-sm" href="/history">${U.icon("history")}刷题历史</a>
            <a class="btn btn-sm" href="/review">${U.icon("alert")}错题重练</a>
            <a class="btn btn-sm" href="/roadmap">${U.icon("map")}刷题计划</a>
            <a class="btn btn-sm" href="/learn?section=report">实战练习报告</a>
            ${profile.route&&target?'<button type="button" class="btn btn-sm" id="goal-to-plan">将当前方向保存为备考计划</button>':""}
          </nav>
          ${goalsHtml}${LearningHub.studyPanel()}
          <section class="home-learning">
            ${resumeHtml}${dueBannerHtml}
            <div class="grid grid-cols-2"><div class="card"><h2>今日面试练习</h2><p>继续今日题单、JD 练习或模拟面试。</p><a class="btn btn-primary" href="/interview">前往 IT 面试 →</a></div>${streakHtml}</div>
            <div class="muted">题库同步 · <a href="/account" data-learning-status>${window.Account?.learningStatus() || "登录后自动同步"}</a></div>
          </section>
          ${weekHtml}${quizStatsHtml}
        </section>
      </div>


    ` : `
      <section class="hero home-search">
        <h1>${returning ? "今日面试练习" : "IT 面试题库"}</h1>
        <a class="study-progress" href="/?view=study&amp;tab=it">${returning && progress ? progress + " · " : ""}查看学习记录 ${U.icon("chevronRight")}</a>
        <div class="hero-search" role="search">
          <input id="hero-search" type="search" autocomplete="off" aria-label="搜索题库" placeholder="搜索 ${published.length.toLocaleString("zh-CN")} 道面试题" />
          <button class="btn btn-primary btn-lg" id="hero-go">${U.icon("search")} 搜索</button>
        </div>
        ${returning ? "" : `<div class="hot-tags">${hotTags.map(t => `<a class="tag" href="/questions?q=${encodeURIComponent(t)}">${U.esc(t)}</a>`).join("")}</div>`}
      </section>
      ${resumeHtml}${dueBannerHtml}
      ${returning ? practice + roles : roles + practice}
      <div class="home-browse"><a href="/questions?sort=updated">最新题目 ${U.icon("chevronRight")}</a><a href="/category">按技术浏览 ${U.icon("chevronRight")}</a></div>
    `, () => {
      if (!study) return;
      if (weekHtml && App._wkInit) App._wkInit();

    });
    $("#profile-btn").onclick = editPlan;
    if($("#goal-to-plan"))$("#goal-to-plan").onclick=editPlan;
    const staleToggle = $("#stale-toggle");
    if (staleToggle) staleToggle.onchange = async () => {
      try { localStorage.setItem("review_stale", staleToggle.checked ? "1" : "0"); } catch (e) {}
      App.dailyList = await buildDailyList();
      U.toast(staleToggle.checked ? "已开启温故知新：3 天前看过的题会混入今日清单" : "已关闭温故知新", "info");
      pageHome();
    };
    if (!study) {
      $("#jd-start").onclick = openJobPractice;
      const input = $("#hero-search");
      const heroGo = t => {
        const v = (t || input.value).trim();
        if (!v) return App.go("/questions");
        shPush(v); Stats.recordAction("home_search", v); App.go("/questions?q=" + encodeURIComponent(v));
      };
      input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) heroGo(); });
      $("#hero-go").onclick = () => heroGo();
      attachHistory(input, heroGo);
      $$(".home-role a").forEach(a => a.addEventListener("click", () => Stats.recordAction("role_entry", a.getAttribute("aria-label"))));
      scrollToSection(["today-set"]);
      return;
    }
    /* 深链滚到首页某区块（如页脚「学习周报」→ #/?to=week-report）。
       只认白名单内的 id，避免任意 id 被构造成跳转；滚完把 to 从 hash 里摘掉，
       免得用户手动返回时又被滚一次。 */
    scrollToSection(HOME_SCROLL_TARGETS);
  }

  function sessionId() {
    return Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join("-");
  }
  // 本地保留整份题号，链接只带当前组。补练沿用原组的下一组位置。
  function jobGroup(sheet, ids) {
    const url = "/practice?" + new URLSearchParams({ scope: "jd", ids: ids.join(","), sheet: sheet.id });
    return { url, sheet, ids, i: 0, marks: {} };
  }
  function nextJobGroup(sheet, start = sheet.offset + 10) {
    const available = new Set(Services.published().map(q => q.id));
    for (let offset = start; offset < sheet.all.length; offset += 10) {
      const ids = sheet.all.slice(offset, offset + 10).filter(id => available.has(id));
      if (ids.length) return jobGroup({ ...sheet, offset }, ids);
    }
    return null;
  }
  function selectJobGroup(all, offset) {
    const existing = savedPractices().find(s => s.sheet && s.sheet.all.length === all.length &&
      s.sheet.all.every((id, i) => all[i] === id));
    if (existing && (offset == null || existing.sheet.offset === offset)) return existing;
    const unused = existing && (existing.complete || (!existing.i && !existing.sheet.offset && !Object.keys(existing.marks).length));
    const sheet = { ...(unused ? existing.sheet : { id: sessionId() }), all, offset: offset || 0 };
    return jobGroup(sheet, all.slice(sheet.offset, sheet.offset + 10));
  }
  function openJobPractice() {
    const dialog = U.modal({ title: "按招聘 JD 组题" });
    dialog.el.classList.add("jd-dialog");
    dialog.body.innerHTML = `<label class="field"><span>职位描述或技术要求</span>
      <textarea class="full" id="jd-text" rows="4" maxlength="8000" autocomplete="off" spellcheck="false" placeholder="例如：熟悉 Java、Spring Boot、Redis 和 MySQL"></textarea>
      <div class="field-hint">仅在当前浏览器匹配，不保存职位描述。</div></label>
      <div class="jd-result"></div>`;
    dialog.foot.innerHTML = `<button class="btn" id="jd-match">匹配题库</button>
      <button class="btn btn-primary" id="jd-run" disabled>开始练习</button>`;
    const input = dialog.body.querySelector("#jd-text");
    const result = dialog.body.querySelector(".jd-result");
    const run = dialog.foot.querySelector("#jd-run");
    const match = dialog.foot.querySelector("#jd-match");
    let selected = [], all = [];
    let revision = 0;
    input.oninput = () => {
      revision++;
      selected = [];
      result.textContent = "";
      input.rows = 4;
      run.disabled = true;
      run.textContent = "开始练习";
      match.textContent = "匹配题库";
      match.disabled = !input.value.trim();
    };
    input.oninput();
    match.onclick = async () => {
      const request = ++revision;
      match.disabled = run.disabled = true;
      match.textContent = "匹配中…";
      result.textContent = "";
      let status;
      try { status = await studyStatus(); }
      catch (_) { /* 记录不可用时只展示题库数据。 */ }
      if (!input.isConnected || revision !== request) return;
      match.disabled = false;
      match.textContent = "匹配题库";
      const { groups, missing } = Services.jobQuestions(input.value, status);
      const total = groups.length + missing.length;
      selected = [];
      if (!total) {
        result.innerHTML = '<p role="status" class="secondary">未识别到技术名称，请补充岗位所需的语言、框架或工具。</p>';
        return;
      }
      input.rows = 2;
      const coverage = Math.round(groups.length * 100 / total);
      result.innerHTML = `<div class="wk-head" role="status"><b>题库覆盖 ${coverage}%</b><span class="muted">已识别的 ${total} 项技能中，${groups.length} 项有题</span></div>
        ${missing.length ? `<p class="jd-missing">暂无匹配题 · ${missing.map(U.esc).join("、")}</p>` : ""}`;
      if (!groups.length) return;
      const combine = groups.length > 1;
      result.insertAdjacentHTML("beforeend", `<div class="jd-skills pill-row" role="group" aria-label="专项练习">
        ${combine ? '<button type="button" class="tag" data-skill="-1">全部技能</button>' : ""}
        ${groups.map((g, i) => `<button type="button" class="tag" data-skill="${i}">${U.esc(g.name)}</button>`).join("")}
        </div>
        <div class="jd-progress" role="status"></div>
        <div class="state-quick" role="group" aria-label="练习范围"></div>
        <div class="jd-preview" aria-live="polite"></div>`);
      let skill = combine ? -1 : 0;
      let filter = "all", offset = 0;
      const preview = result.querySelector(".jd-preview");
      const filters = result.querySelector(".state-quick");
      const show = () => {
        const scope = skill < 0 ? groups : [groups[skill]];
        const pool = Services.jobSelection(scope, filter);
        selected = pool.slice(offset, offset + 10);
        all = pool.map(q => q.id);
        run.disabled = !selected.length;
        run.textContent = selected.length ? `开始练习 · ${selected.length} 题` : "开始练习";
        const source = skill < 0 ? "综合练习" : groups[skill].name + " 专项";
        const page = Math.floor(offset / 10) + 1;
        const pages = Math.ceil(pool.length / 10);
        preview.innerHTML = `<div class="wk-head"><b>${U.esc(source)}</b><span class="muted">${pool.length} 道可练</span>
          <button class="btn btn-sm" id="jd-save">保存完整题单</button>
          ${pages > 1 ? `<span class="jd-pages">
            <button class="icon-btn" id="jd-prev" title="上一组" aria-label="上一组" ${!offset ? "disabled" : ""}>${U.icon("chevronRight")}</button>
            <span class="muted">${page}/${pages} 组</span>
            <button class="icon-btn" id="jd-next" title="下一组" aria-label="下一组" ${page === pages ? "disabled" : ""}>${U.icon("chevronRight")}</button></span>` : ""}
          </div><ol start="${offset + 1}">${selected.map(q => `<li>${U.esc(q.title)}</li>`).join("")}</ol>`;
        const save = preview.querySelector("#jd-save");
        save.onclick = () => {
          const row = selectJobGroup(all);
          row.sheet.keep = true;
          if (!savePractice(row.url, row)) return;
          save.textContent = "已保存 · 查看";
          save.onclick = () => { dialog.close(); App.go("/practice"); };
          U.toast(`已保存 ${all.length} 题，可在刷题练习中继续`, "success");
        };
        if (pages > 1) {
          for (const [id, delta] of [["jd-prev", -10], ["jd-next", 10]]) {
            preview.querySelector("#" + id).onclick = () => {
              offset += delta;
              show();
              const control = preview.querySelector("#" + id);
              (control.disabled ? preview.querySelector(".icon-btn:enabled") : control).focus({preventScroll:true});
            };
          }
        }
        for (const button of filters.children) {
          const active = button.dataset.filter === filter;
          button.classList.toggle("active", active);
          button.setAttribute("aria-pressed", String(active));
        }
      };
      const choose = index => {
        skill = index;
        filter = "all";
        offset = 0;
        for (const button of result.querySelectorAll("[data-skill]")) {
          const active = Number(button.dataset.skill) === skill;
          button.classList.toggle("tag-primary", active);
          button.setAttribute("aria-pressed", String(active));
        }
        const scope = skill < 0 ? groups : [groups[skill]];
        const pool = Services.jobSelection(scope);
        const counts = { all: pool.length, new: 0, weak: 0, done: 0, mastered: 0 };
        if (status) for (const q of pool) counts[status(q.id)]++;
        const states = [["weak","待复习"], ["new","未练习"], ["done","已练习"], ["mastered","已掌握"]]
          .filter(([key]) => counts[key]);
        result.querySelector(".jd-progress").textContent = !status ? "学习记录暂时不可用，已按题库匹配" :
          states.length === 1 ? `共 ${pool.length} 题，全部${states[0][1]}` : `已掌握 ${counts.mastered}/${pool.length} 题`;
        filters.innerHTML = states.length > 1 ? [["all","全部"], ...states]
          .map(([key, label]) => `<button type="button" data-filter="${key}">${label} ${counts[key]}</button>`).join("") : "";
        show();
      };
      for (const button of result.querySelectorAll("[data-skill]")) {
        button.onclick = () => choose(Number(button.dataset.skill));
      }
      filters.onclick = event => {
        const key = event.target.closest("[data-filter]")?.dataset.filter;
        if (!key) return;
        filter = key;
        offset = 0;
        show();
      };
      choose(skill);
    };
    run.onclick = () => {
      if (!selected.length) return;
      const row = selectJobGroup(all, all.indexOf(selected[0].id));
      if (!savePractice(row.url, row)) return;
      dialog.close();
      App.go(row.url);
    };
  }

  function editPlan() {
    try {
      const profile = getProfile();
      const popular = homeRoles().map(r => r.pos);
      const seen = new Set();
      const roles = popular.concat(Services.positions).filter(pos => {
        const key = Services.posKey(pos);
        if (Services.isHiddenPosition(pos) || seen.has(key) || Services.positionPool(pos).length < 5) return false;
        seen.add(key);
        return true;
      });
      if (!roles.length) return U.toast("暂时没有可选岗位", "warn");
      const m = U.modal({ title: "定制你的刷题计划" });
      m.body.innerHTML = `
        <p class="muted">保存后按所选岗位安排题单。登录同一账号并启用同步，可在另一台设备获取备考计划。实战记录可在练习报告单独合并。</p>
        <label class="field"><span>目标岗位</span><input id="ob-search" type="search" class="full" placeholder="搜索岗位名称或方向"></label>
        <select id="ob-pos" aria-label="目标岗位" class="full" style="margin-bottom:14px"></select>
        <label class="field"><span>工作年限</span><select id="ob-year" class="full">${["0-1年","1-3年","3-5年","5年以上"].map(y => `<option>${y}</option>`).join("")}</select></label>
        <span class="ob-period" id="ob-period">备考周期</span><div class="pill-row" id="ob-presets" role="group" aria-labelledby="ob-period">${[0,7,14,30].map(n => `<button class="btn btn-sm" data-days="${n}">${n ? n + " 天冲刺" : "日常练习"}</button>`).join("")}</div>
        <label class="field"><span>面试日期（可选）</span><input class="full" type="date" id="ob-date" min="${dayOffset(1)}"></label>
        <label class="field"><span>每日可用时间</span><select id="ob-time" class="full"><option value="">按题量安排</option>${[10,15,20,30,45,60,90].map(n => `<option value="${n}">${n} 分钟</option>`).join("")}</select></label>
        <label class="field"><span>每日目标</span><select id="ob-daily" class="full">${Array.from({ length: 20 }, (_, i) => i + 1).map(n => `<option value="${n}" ${n === 5 ? "selected" : ""}>${n} 题</option>`).join("")}</select></label>
        <div class="muted" id="ob-summary" aria-live="polite"></div>`;
      const save = document.createElement("button");
      save.className = "btn btn-primary"; save.textContent = "保存计划";
      const field = name => m.body.querySelector("#ob-" + name);
      const pos = field("pos"), years = field("year"), daily = field("daily"), date = field("date");
      if (profile.years) years.value = profile.years;
      if (profile.daily) daily.value = profile.daily;
      try {
        const budget = JSON.parse(localStorage.getItem("iti_plan_budget_v1") || "null");
        if (budget && budget.savedAt === profile.savedAt) field("time").value = budget.minutes;
      } catch (_) {}
      if (daysTo(profile.interview) > 0) date.value = profile.interview;
      const selection = () => ({ posid: Number(pos.value), years: years.value, interview: date.value, daily: Number(daily.value) });
      const update = (suggest = false) => {
        const days = daysTo(date.value);
        const count = pos.value ? planPool(selection()).length : 0;
        const invalid = !date.validity.valid || (date.value && !(days > 0));
        save.disabled = !count || !!invalid;
        for (const btn of field("presets").children) {
          const active = Number(btn.dataset.days) === (days || 0);
          btn.classList.toggle("btn-primary", active);
          btn.setAttribute("aria-pressed", String(active));
        }
        if (field("time").value && count) {
          const pool = planPool(selection());
          const costs = { "初级": 3, "中级": 5, "高级": 8, "专家": 10 };
          const average = pool.reduce((sum, q) => sum + (costs[q.difficulty] || 5), 0) / count;
          daily.value = String(Math.min(count, 20, Math.max(1, Math.floor(Number(field("time").value) / average))));
        } else if (suggest && days > 0) daily.value = [5,10,15,20].find(n => n * days >= count) || 20;
        const n = Math.min(count, Number(daily.value));
        field("summary").textContent = !count ? "没有匹配的岗位" : invalid ? "请选择明天或之后的面试日期" :
          days > 0 ? `面试前可练 ${days} 天，每天 ${n} 题，可覆盖 ${Math.min(days * n, count)} / ${count} 题` :
          `可练 ${count} 题，每天 ${n} 题`;
      };
      const search = (suggest = false) => {
        const query = field("search").value.toLowerCase().replace(/\s+/g, "");
        const selected = Number(pos.value || profile.posid);
        pos.innerHTML = roles.filter(p => Services.posFullName(p).toLowerCase().replace(/\s+/g, "").includes(query))
          .map(p => `<option value="${p.id}" ${selected === p.id ? "selected" : ""}>${U.esc(Services.posFullName(p))}</option>`).join("");
        update(suggest && selected !== Number(pos.value));
      };
      field("search").oninput = () => search(true);
      search();
      pos.onchange = years.onchange = date.oninput = () => update(true);
      field("time").onchange = () => update();
      daily.onchange = () => { field("time").value = ""; update(); };
      for (const btn of field("presets").children) btn.onclick = () => {
        const days = Number(btn.dataset.days);
        date.value = days ? dayOffset(days) : "";
        update(true);
      };
      const skip = document.createElement("button");
      skip.className = "btn"; skip.textContent = "取消";
      save.onclick = async () => {
        update();
        if (save.disabled) return;
        const plan = selection();
        const unchanged = Object.keys(plan).every(k => plan[k] === profile[k]);
        const savedAt = Date.now();
        if (!saveProfile({ ...plan, start: unchanged && profile.start || dateKey(), savedAt })) return;
        try {
          if (field("time").value) localStorage.setItem("iti_plan_budget_v1", JSON.stringify({ savedAt, minutes: Number(field("time").value) }));
          else localStorage.removeItem("iti_plan_budget_v1");
        } catch (_) {}
        App.dailyList = await buildDailyList();
        m.close();
        if (parseHash().parts[0] === "roadmap") await pageRoadmap();
        else await pageHome();
      };
      skip.onclick = () => m.close();
      m.foot.appendChild(save); m.foot.appendChild(skip);
    } catch (e) {}
  }

  /* 首页可深链锚点白名单（2026-09-23：修复页脚「学习周报」指向不存在的 #/report） */
  const HOME_SCROLL_TARGETS = ["week-report"];
  /* 把视口滚到指定区块，并同步修正 hash（只改 query，不动 path）。
     只应在**页面内容渲染完之后**调用。 */
  function scrollToSection(whitelist) {
    const r = parseHash();
    const to = r.q && r.q.to;
    if (!to || whitelist.indexOf(to) < 0) return;
    if (isStudyView(r)) r.q.view = "study";
    /* 摘掉 to：用 replace 避免产生额外历史记录 */
    const rest = Object.keys(r.q).filter(k => k !== "to" && r.q[k] !== undefined)
      .map(k => encodeURIComponent(k) + "=" + encodeURIComponent(r.q[k])).join("&");
    const clean = (r.path || "/") + (rest ? "?" + rest : "");
    try { history.replaceState(null, "", clean); } catch (e) {}
    /* 等一帧再滚，确保周报卡（依赖 IndexedDB 统计）已挂进 DOM */
    requestAnimationFrame(() => {
      const el = document.getElementById(to);
      if (!el) return;
      if (to === "today-set") el.focus({ preventScroll: true });
      const tb = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h"), 10) || 60;
      try { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - tb - 12, behavior: "smooth" }); } catch (e) { el.scrollIntoView(); }
      /* 短暂高亮，帮用户定位到刚跳过来的区块 */
      el.classList.add("flash-target");
      setTimeout(() => el.classList.remove("flash-target"), 1600);
    });
  }

  /* ============================ 题库全景图 ============================ */
  function pagePanorama(q) {
    const view = (q && q.view) ? q.view : "all";
    document.title = "题库全景 · IT面试题库";
    if (!window.Panorama) { return App.go("/"); }
    setMain(Panorama.html(view), () => Panorama.afterRender(view));
  }

  /* ============================ 技术体系页 ============================ */
  let _catMapChart = null;
  window.addEventListener("resize", () => { if (_catMapChart) _catMapChart.resize(); });
  /* 人工精选的域级架构图（data/tech-maps.json），整个会话只拉一次 */
  let _techMapsP = null, _techMapsCache = null;
  function loadTechMaps() {
    if (!_techMapsP) _techMapsP = fetch(window.itiAsset?window.itiAsset("/data/tech-maps.json"):"/data/tech-maps.json").then(r => r.ok ? r.json() : null).catch(() => null);
    return _techMapsP;
  }

  async function pageCategory(q) {
    document.title = "技术体系 · IT面试题库";
    const catId = q.cat ? parseInt(q.cat) : null;
    const tree = Services.categoryTree();
    const childrenOfId = id => Services.childrenOf(id);
    const listHtml = async (id) => {
      const ids = [id].concat(Services.descendantIds(id));
      let qs = Services.browsableQuestions().filter(x => ids.indexOf(x.categoryId) >= 0);
      qs = Search.sort(qs, "updated");
      return qs;
    };
    const selfMatches = (n, f) => !f || String(n.name || "").toLowerCase().indexOf(f) >= 0;
    const nodeMatches = (n, f) => {
      if (!f) return true;
      if (selfMatches(n, f)) return true;
      const kids = n.children || childrenOfId(n.id) || [];
      return kids.some(k => nodeMatches(k, f));
    };
    /* 搜索时数字显示「匹配题数」而不是分类总题数：
       否则父节点 66、唯一匹配的子节点 48，看起来像算错了（66 里还有未显示的
       MongoDB / HBase / Cassandra / 直属题）。清空搜索后恢复分类总题数。 */
    const matchedCount = (n, f) => {
      if (!f) return n.count || 0;
      if (selfMatches(n, f)) return n.count || 0;
      const kids = n.children || childrenOfId(n.id) || [];
      return kids.reduce((sum, k) => sum + matchedCount(k, f), 0);
    };
    const treeHtml = (nodes, isRoot, filter, showAll) => nodes.filter(c => showAll || nodeMatches(c, filter)).map(c => {
      /* fix 20261001g：此前递归用 childrenOfId(c.id)（原始分类对象，无 count 字段），
         导致子分类计数全部渲染成 undefined；统一改用 categoryTree 节点自带的 children（含 count），
         并对渲染加 || 0 兜底。 */
      const kidsAll = c.children || childrenOfId(c.id);
      /* 长尾治理（20261005a）：题量 <3 的叶子分类不再单独占行（题库 276 个分类里
         203 个不足 5 题，树被撑得又长又空）。它们的题目本就通过 descendantIds
         并入了当前分类的题目列表，隐藏节点只影响树的观感、不动任何数据。
         规则：① 有子级的节点（域级）始终保留；② 顶层一级域不隐藏；③ 被隐藏的
         小分类在父节点展开处汇总一行提示。搜索时例外：小分类也要能被搜到；
         父节点自身名命中时，整棵子树都展示，保证计数能对上。 */
      const SMALL = 3;
      const selfMatch = !!filter && selfMatches(c, filter);
      const showAllHere = !!showAll || selfMatch;
      const kidsKept = kidsAll.filter(k => {
        if (filter) return showAllHere || nodeMatches(k, filter);
        return isRoot || (k.children && k.children.length) || (k.count || 0) >= SMALL;
      });
      const kidsHidden = (filter || isRoot) ? [] : kidsAll.filter(k => kidsKept.indexOf(k) < 0);
      const hiddenN = kidsHidden.length;
      const hiddenQ = kidsHidden.reduce((s, k) => s + (k.count || 0), 0);
      const open = filter ? true : (catId === c.id || (catId != null && Services.descendantIds(catId).indexOf(c.id) >= 0));
      const hasKids = (kidsKept.length || hiddenN) > 0;
      const shownCount = (!filter || showAllHere) ? (c.count || 0) : kidsKept.reduce((sum, k) => sum + matchedCount(k, filter), 0);
      /* 分类自身的直属题（不在任何子分类里）：父分类名命中时把差额补一行，
         否则「父 66 / 子加起来 62」会让人以为算错。 */
      const directQ = Math.max(0, (c.count || 0) - kidsAll.reduce((sum, k) => sum + (k.count || 0), 0));
      const directHint = ((showAllHere || !filter) && hasKids && directQ > 0)
        ? `<div class="muted" style="font-size:12px;padding:3px 0 3px 26px">本分类直属 ${directQ} 题（不在子分类中）</div>` : "";
      return `<div class="tree-node"><div class="tree-row ${open ? "open" : ""} ${catId === c.id ? "active" : ""}" data-id="${c.id}">
        ${hasKids ? `<span class="twist">${U.icon("chevronRight")}</span>` : `<span class="twist" style="visibility:hidden">${U.icon("chevronRight")}</span>`}
        <span>${U.esc(c.icon || "📁")} ${U.esc(c.name)}</span><span class="tree-count">${shownCount}</span></div>
        ${hasKids ? `<div class="tree-children" ${open ? "" : 'style="display:none"'}>${kidsKept.length ? treeHtml(kidsKept, false, filter, showAllHere) : ""}${hiddenN ? `<div class="muted" style="font-size:12px;padding:3px 0 3px 26px">🔒 另有 ${hiddenN} 个小分类（${hiddenQ} 题）未单列，题目已并入本分类列表</div>` : ""}${directHint}</div>` : ""}</div>`;
    }).join("");

    let selected = catId != null ? Services.getCategory(catId) : null;
    let qs = catId != null ? await listHtml(catId) : Services.browsableQuestions();
    if (!catId) qs = Search.sort(qs, "updated");

    const renderList = (arr) => {
      const grid = $("#cat-list-grid");
      if (!arr.length) { grid.innerHTML = `<div class="empty">${U.icon("fileText")}<p>该分类下暂无题目</p></div>`; return; }
      /* 第一性原理必读题强制置顶（标记：tags 含「第一性原理」） */
      const isFp = q => (q.tags || []).indexOf("第一性原理") >= 0;
      const fp = arr.filter(isFp), rest = arr.filter(q => !isFp(q));
      const fpHtml = fp.length ? `<div style="grid-column:1/-1;display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0 4px">
            <span class="tag" style="background:linear-gradient(135deg,#1E40AF,#6D28D9);color:#fff;border:none;font-weight:700">🧬 第一性原理 · 必读</span>
            <span class="muted" style="font-size:12px">先明白这门技术因何而生、解决了什么、边界在哪，再看下面的细节题</span>
          </div>` + fp.map(q => qCard(q)).join("") : "";
      const restHtml = rest.length ? rest.slice(0, 40).map(q => qCard(q)).join("") : "";
      grid.innerHTML = fpHtml + restHtml;
    };

    /* 技术全景图：有「架构图 | 分支树」双标签——人工精选的域级架构图优先，
       分支树为自动生成的以当前分类为根的 ECharts 树（子技术 + 题量 + 薄弱标记） */
    function initCatMap() {
      const box = $("#catmap-box");
      if (!box) return;
      const toggle = $("#catmap-toggle");
      if (toggle) toggle.onclick = () => {
        const open = box.style.display !== "none";
        box.style.display = open ? "none" : "flex";
        toggle.textContent = open ? "展开" : "收起";
        if (!open && _catMapChart) _catMapChart.resize();
      };
      Services.getWeakQuestions().then(wq => {
        const weakMap = new Map();
        (wq || []).forEach(w => { if (w.categoryId) weakMap.set(w.categoryId, (weakMap.get(w.categoryId) || 0) + 1); });
        return weakMap;
      }).catch(() => new Map()).then(weakMap => {
        const dark = App.getTheme() === "dark";
        const findNode = (nodes, id) => { for (const n of nodes) { if (n.id === id) return n; if (n.children && n.children.length) { const r = findNode(n.children, id); if (r) return r; } } return null; };
        const renderTree = () => {
          box.style.height = "min(58vh,480px)";
          box.style.overflowY = "hidden";
          const host = $("#catmap-body") || box;
          host.style.height = "100%";
          host.innerHTML = `<div style="width:100%;height:100%"></div>`;
          U.loadScript("echarts", U.ECHARTS_URL).then(() => {
            const holder = host.firstElementChild;
            if (!holder || !window.echarts) return;
            const toData = (node, hlId) => ({
              id: node.id,
              name: node.name + " · " + (node.count || 0) + "题",
              count: node.count || 0,
              weak: weakMap.get(node.id) || 0,
              itemStyle: { color: (weakMap.get(node.id) || 0) > 0 ? "#F59E0B" : (node.id === hlId ? "#1D4ED8" : (node.count ? "#3B82F6" : "#CBD5E1")) },
              label: { color: dark ? "#e2e8f0" : "#334155", fontWeight: node.id === hlId ? 700 : 400 },
              children: (node.children || []).map(c => toData(c, hlId))
            });
            let data, depth = 2;
            const selfNode = findNode(tree, catId);
            if (selfNode && selfNode.children && selfNode.children.length) {
              data = toData(selfNode, catId);
              data.name = selected.name + " · " + qs.length + "题";   // 根节点显示含子分类的总题数
            } else {
              /* 叶子分类：展示它在同级技术中的位置 */
              const pNode = selected.parentId ? findNode(tree, selected.parentId) : null;
              data = pNode ? toData(pNode, catId) : { name: "技术体系 · " + qs.length + "题", count: qs.length, weak: 0, itemStyle: { color: "#1D4ED8" }, label: { color: dark ? "#e2e8f0" : "#334155" }, children: tree.map(c => toData(c, catId)) };
              depth = 1;
            }
            if (_catMapChart) { try { _catMapChart.dispose(); } catch (e) {} }
            _catMapChart = echarts.init(holder);
            _catMapChart.setOption({
              tooltip: { trigger: "item", triggerOn: "mousemove", formatter: p => (p.data && p.data.count != null) ? U.esc(String(p.name).replace(/ · \d+题$/, "")) + "：" + p.data.count + " 题" + (p.data.weak ? " · 薄弱 " + p.data.weak + " 题" : "") : "" },
              series: [{
                type: "tree", data: [data], orient: "LR", roam: true,
                left: "1%", right: "22%", top: "2%", bottom: "2%",
                initialTreeDepth: depth, expandAndCollapse: true, animationDuration: 300,
                symbol: "circle", symbolSize: 12,
                lineStyle: { color: dark ? "#334155" : "#BFDBFE", width: 1.3, curveness: 0.5 },
                label: { position: "left", verticalAlign: "middle", align: "right", fontSize: 12, distance: 5 },
                leaves: { label: { position: "right", verticalAlign: "middle", align: "left", distance: 5 } },
                emphasis: { focus: "descendant" }
              }]
            });
            /* 点击末级节点直达对应分类；上层节点保留展开/收起 */
            _catMapChart.on("click", params => {
              const d = params.data;
              if (d && d.id && (!d.children || !d.children.length)) App.go("/category?cat=" + d.id);
            });
          }).catch(() => {});
        };
        const renderTechMap = (key) => {
          const map = _techMapsCache && _techMapsCache[String(key)];
          if (!map || !map.layers || !map.layers.length) { renderTree(); return; }
          box.style.height = "auto";
          box.style.overflowY = "visible";
          const PAL = [["rgba(37,99,235,.07)", "#2563EB"], ["rgba(16,185,129,.08)", "#059669"], ["rgba(139,92,246,.08)", "#7C3AED"], ["rgba(245,158,11,.09)", "#D97706"], ["rgba(236,72,153,.07)", "#DB2777"], ["rgba(6,182,212,.08)", "#0891B2"]];
          const resolveCat = (name) => {
            if (!name) return 0;
            const sub = new Set([Number(key)].concat(Services.descendantIds(Number(key))));
            const hit = Services.categories.find(c => c.name === name && sub.has(c.id)) || Services.categories.find(c => c.name === name);
            return hit ? hit.id : 0;
          };
          const host = $("#catmap-body") || box;
          host.innerHTML = map.layers.map((L, i) => {
            const pal = PAL[i % PAL.length];
            const chips = (L.items || []).map(it => {
              const cid = resolveCat(it);
              if (!cid) return `<span class="tm-chip">${U.esc(it)}</span>`;
              const cnt = Services.catCounts[cid] || 0;
              const wk = weakMap.get(cid) || 0;
              return `<span class="tm-chip link${wk ? " has-weak" : ""}" data-cat="${cid}" title="查看「${U.esc(it)}」分类题目">${U.esc(it)}<i>${cnt}题</i>${wk ? `<i class="tm-weak">薄弱${wk}</i>` : ""}</span>`;
            }).join("");
            return `<div class="tm-layer" style="background:${pal[0]};border-left-color:${pal[1]}"><div class="tm-name" style="color:${pal[1]}">${U.esc(L.name || "")}</div><div class="tm-items">${chips}</div></div>${i < map.layers.length - 1 ? '<div class="tm-arrow">▼</div>' : ""}`;
          }).join("") + (map.note ? `<p class="muted" style="font-size:12px;margin:12px 0 0">${U.esc(map.note)}</p>` : "");
          host.querySelectorAll(".tm-chip.link").forEach(ch => { ch.onclick = () => App.go("/category?cat=" + ch.dataset.cat); });
        };
        loadTechMaps().then(maps => {
          /* tech-maps.json 结构为 {version,updatedAt,maps:{id:...}}（旧版 id 平铺在根上，两种都兼容） */
          _techMapsCache = (maps && maps.maps) ? maps.maps : (maps || {});
          /* 从当前分类向上找最近的有人工架构图的域（叶子分类也能看到所属域的全景） */
          let mapKey = null, p = catId, guard = 0;
          while (p && guard++ < 10) { if (_techMapsCache[String(p)]) { mapKey = String(p); break; } const c = Services.getCategory(p); p = c ? (c.parentId || 0) : 0; }
          const wireSeg = (active) => {
            $$("#catmap-seg button").forEach(b => {
              b.classList.toggle("active", b.dataset.t === active);
              b.onclick = () => {
                if (b.classList.contains("active")) return;
                frame(b.dataset.t);
                if (b.dataset.t === "map") { if (_catMapChart) { try { _catMapChart.dispose(); } catch (e) {} _catMapChart = null; } renderTechMap(mapKey); }
                else renderTree();
              };
            });
          };
          const frame = (active) => {
            box.style.display = "flex";
            box.style.flexDirection = "column";
            box.innerHTML = `<div class="seg" id="catmap-seg" style="margin-bottom:10px;flex-shrink:0"><button data-t="map"${active === "map" ? ' class="active"' : ""}>架构图</button><button data-t="tree"${active === "tree" ? ' class="active"' : ""}>分支树</button></div><div id="catmap-body" style="flex:1;min-height:0;position:relative"></div>`;
            wireSeg(active);
          };
          if (mapKey) { frame("map"); renderTechMap(mapKey); }
          else renderTree();
        });
      });
    }

    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>技术体系</span></div>
      <div class="layout cat-layout">
        <aside class="card tree-panel">
          <div class="nav-section-title" style="padding-left:0">分类树（按技术演进）</div>
          <input id="cat-tree-search" type="search" placeholder="搜索分类，如 Redis、Kubernetes…" autocomplete="off" aria-label="搜索技术分类" />
          <div class="muted" style="font-size:11px;margin:-4px 0 8px">只过滤左侧分类树，点分类查看题目；搜索时数字为匹配题数</div>
          <div id="page-tree">${treeHtml(tree, true, "", false)}</div>
        </aside>
        <div>
          <div class="section-head" style="margin-top:0"><h2>${selected ? U.esc(selected.name) : "全部题目"}</h2>
            <span class="muted">${qs.length} 题</span></div>
          ${selected ? `
          <div class="card" id="catmap-card" style="margin:0 0 16px">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <div class="nav-section-title" style="padding-left:0;margin:0">🗺️ 技术全景图</div>
              <span class="muted" style="font-size:12px">架构图/分支树：点击末级节点直达分类 · <span style="color:#F59E0B">橙</span>=有薄弱题（来自错题本）</span>
              <span class="spacer"></span>
              <button id="catmap-toggle" class="btn btn-sm btn-secondary">收起</button>
            </div>
            <div id="catmap-box" class="chart-fade" style="height:min(58vh,480px);margin-top:8px" role="img" aria-label="技术体系分类与架构图"></div>
          </div>` : ""}
          <div class="toolbar">
            <div class="seg" id="sort-seg">
              <button data-s="updated" class="active">最新</button>
              <button data-s="views">最热</button>
              <button data-s="favorites">收藏最多</button>
              <button data-s="aiScore">AI评分</button>
            </div>
            <span class="spacer"></span>
            ${Auth.isAdmin() ? `<a class="btn btn-ai btn-sm" href="/admin/question/new?cat=${catId || ""}">${U.icon("plus")} 新增题目</a>` : ""}
          </div>
          <div class="grid grid-cols-2" id="cat-list-grid"></div>
        </div>
      </div>
    `, selected ? () => initCatMap() : null);
    renderList(qs);
    const bindTreeRows = () => {
      $$("#page-tree .tree-row").forEach(row => {
        row.onclick = (e) => {
          const id = parseInt(row.dataset.id);
          if (e.target.closest(".twist")) { row.classList.toggle("open"); const ch = row.parentElement.querySelector(".tree-children"); if (ch) ch.style.display = ch.style.display === "none" ? "block" : "none"; return; }
          App.go("/category?cat=" + id);
        };
      });
    };
    bindTreeRows();
    const catTreeSearch = $("#cat-tree-search");
    if (catTreeSearch) {
      let treeTimer = null;
      catTreeSearch.addEventListener("input", () => {
        clearTimeout(treeTimer);
        treeTimer = setTimeout(() => {
          const box = $("#page-tree");
          if (!box) return;
          const html = treeHtml(tree, true, catTreeSearch.value.trim().toLowerCase(), false);
          box.innerHTML = html || '<div class="muted" style="padding:12px 0;font-size:13px">没有匹配的分类，换个关键词试试</div>';
          bindTreeRows();
        }, 120);
      });
    }
    $$("#sort-seg button").forEach(b => b.onclick = () => {
      $$("#sort-seg button").forEach(x => x.classList.remove("active")); b.classList.add("active");
      renderList(Search.sort(qs, b.dataset.s));
    });
  }

  /* ============================ 岗位体系页 ============================ */
  async function pagePositions() {
    document.title = "岗位体系 · IT面试题库";
    const byStage = Services.positionsByStage();
    const hiddenIds = new Set(Services.positions.filter(p => Services.isHiddenPosition(p)).map(p => p.id));
    const fakeIds = new Set(Services.positions.filter(p => Services.isFakePosition(p)).map(p => p.id));
    const hasFake = fakeIds.size > 0;
    const html = byStage.map(s => {
      // 按名字去重：同名岗位只显示第一个（防止 seed 重复写入或树节点重名）
      const seen = new Set();
      const uniq = s.list.filter(p => {
        if (hiddenIds.has(p.id)) return false;        // 隐藏与分类同名的岗位（它是分类，不是岗位）
        if (seen.has(Services.posKey(p))) return false;
        seen.add(Services.posKey(p));
        return true;
      });
      if (!uniq.length) return "";
      return `<div class="section-head" style="margin-top:24px"><h2>${U.esc(s.stage)}</h2><span class="tag tag-ai">${U.esc(s.list[0] ? s.list[0].tag : "")}</span></div>
      <div class="grid grid-cols-auto">${uniq.map(p => {
        const qn = Services.positionPool(p).length;
        const skillN = Services.skillsOf(p.id).length;
        const demand = p.demand || "中";
        const catLink = p.categoryId ? `<a href="/category?cat=${p.categoryId}">${U.esc(p.category || "")}</a>` : U.esc(p.category || "");
        return `<a class="card card-hover" href="/position/${p.id}" style="text-decoration:none">
          <div style="font-weight:700">${U.esc(Services.posFullName(p))}</div>
          <div class="muted" style="font-size:12px;margin-top:4px">${catLink}</div>
          <div class="q-meta" style="margin-top:10px">
            <span class="tag">${qn} 题</span>
            ${qn < 5 ? '<span class="tag tag-warning">题量偏少</span>' : ""}
            <!-- 「0 技术栈」与「热度 中」都藏起来（2026-09-24 评审 P2-15）：
                 此前 142 张卡片上的「热度 中」结论完全一致 —— 一水儿相同的标签等于没有标签，
                 反而让整页显得信息稀薄；「0 技术栈」更会让人以为站内是空的。
                 现在只在真正有差异时展示：技术栈为 0 不显示，热度只在「高 / 低」时出现。 -->
            ${skillN ? `<span class="tag tag-outline">${skillN} 技术栈</span>` : ""}
            ${demand === "高" ? `<span class="tag tag-success">需求旺盛</span>` : demand === "低" ? `<span class="tag tag-warning">需求较少</span>` : ""}
          </div>
        </a>`;
      }).join("")}</div>`;
    }).join("");
    const cleanBtn = hasFake ? `<button id="clean-fake-pos" class="btn btn-secondary" style="margin-left:auto">清理 ${fakeIds.size} 条无效岗位</button>` : "";
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>岗位体系</span></div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px"><h1 style="margin:0">岗位体系</h1>${cleanBtn}</div>
      <p class="secondary">按 IT 行业岗位出现的先后顺序组织，点击岗位查看必考/加分技术栈与题目。</p>${html}`);
    if (hasFake) {
      $("#clean-fake-pos").onclick = async () => {
        const n = await DB.migrateRemoveFakePositions();
        await Services.reload();
        U.toast("已清理 " + n + " 条无效岗位", "success");
        pagePositions();
      };
    }
  }

  /* ============================ 岗位详情页 ============================ */
  function skillUrl(skill, scoped = true) {
    return `/questions?skill=${encodeURIComponent(skill.techName)}&${scoped ? "posid" : "role"}=${skill.positionId}`;
  }
  async function pagePositionDetail(id) {
    const p = Services.getPosition(parseInt(id));
    if (!p) { setMain(`<div class="empty">未找到该岗位</div>`); return; }
    /* 岗位页此前一律沿用站点通用标题，搜索引擎和分享出去都看不出是哪个岗位。 */
    document.title = Services.posFullName(p) + "面试题 · IT面试题库";
    const skills = Services.skillsOf(p.id);
    const required = skills.filter(s => s.required);
    const bonus = skills.filter(s => !s.required);
    const posQs = Services.positionPool(p);
    const qn = posQs.length;
    const plan = Services.positionPlan(posQs);
    const planUrl = `/practice?scope=featured&pos=${p.id}`;
    const startLabel = plan.all.length < qn ? `练精选 ${plan.all.length} 题` : `顺序练习 ${qn} 题`;
    const dist = { "初级": 0, "中级": 0, "高级": 0, "专家": 0 };
    posQs.forEach(q => { if (dist[q.difficulty] != null) dist[q.difficulty]++; });
    /* 新岗位尚未配置技能时，用该岗位的题目分类分布兜底。 */
    const catTally = new Map();
    posQs.forEach(q => {
      if (q.categoryId == null) return;
      catTally.set(q.categoryId, (catTally.get(q.categoryId) || 0) + 1);
    });
    const catById = new Map((Services.categories || []).map(c => [c.id, c]));
    const topCats = [...catTally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    const catCard = ([cid, n]) => {
      const c = catById.get(cid);
      const name = (c && c.name) || ("分类 #" + cid);
      return `<div class="skill-card" style="cursor:pointer" onclick="App.go('/category?cat=${cid}')">
        <div class="sk-name">${U.esc(name)}</div>
        <div class="muted" style="font-size:12px;margin-top:4px">本岗位 ${n} 题</div>
      </div>`;
    };
    const published = Services.published();
    const skillCard = (s) => {
      const relatedCount = Services.skillPool(s, published).length;
      const localCount = Services.skillPool(s, posQs).length;
      const link = relatedCount ? `href="${U.esc(skillUrl(s, !!localCount))}"` : 'aria-disabled="true"';
      /* 旧数据里的 stars 多数统一写成 5，直接展示会把「了解」也显示成五星。
         岗位页这里的星级改为表达掌握深度；后台技术栈的重要度字段保持不动。 */
      const depthStars = { "了解": 3, "熟悉": 4, "精通": 5 };
      const starCount = depthStars[s.depth] || Math.min(5, Math.max(1, parseInt(s.stars, 10) || 3));
      return `<a class="skill-card ${s.required ? "" : "bonus"}" style="color:inherit;text-decoration:none;cursor:${relatedCount ? "pointer" : "default"}" ${link}>
        <div class="sk-name">${U.esc(s.techName)} ${s.required ? "" : '<span class="tag tag-ai" style="font-size:10px">加分</span>'}</div>
        <div class="sk-depth">掌握深度：${U.esc(s.depth)}</div>
        <div title="掌握深度 ${starCount}/5" aria-label="掌握深度 ${starCount}/5">${U.stars(starCount)}</div>
        <div class="muted" style="font-size:12px;margin-top:4px">本岗位 ${localCount} 题 · 全站 ${relatedCount} 题</div>
      </a>`;
    };
    const hot = posQs.slice().sort((a, b) => (b.views || 0) + (b.favorites || 0) - (a.views || 0) - (a.favorites || 0)).slice(0, 6);
    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/position">岗位体系</a><span class="sep">/</span><span>${U.esc(Services.posFullName(p))}</span></div>
      <h1>${U.esc(Services.posFullName(p))} <span class="tag tag-ai">${U.esc(p.stage)}</span></h1>
      <p class="secondary">${U.esc(p.description || (p.category ? "隶属「" + p.category + "」方向" : "该岗位共关联 " + qn + " 道题目"))}</p>
      <div class="grid position-stats">
        <div class="card stat"><div class="num">${qn}</div><div class="label">岗位题目数</div></div>
        <div class="card stat ai"><div class="num">${skills.length || topCats.length}</div><div class="label">${skills.length ? "技术栈数量" : "覆盖技术分类"}</div></div>
      </div>
      ${skills.length ? `
      <div class="section-head"><h2>必考技术栈</h2></div>
      <div class="grid grid-cols-3">${required.length ? required.map(skillCard).join("") : '<div class="muted">暂无配置</div>'}</div>
      <div class="section-head"><h2>加分技术栈</h2></div>
      <div class="grid grid-cols-3">${bonus.length ? bonus.map(skillCard).join("") : '<div class="muted">暂无配置</div>'}</div>` : `
      <div class="section-head"><h2>高频技术分类</h2><span class="muted" style="font-size:12px">按本岗位现有题目统计（技术栈尚未人工整理）</span></div>
      <div class="grid grid-cols-3">${topCats.length ? topCats.map(catCard).join("") : '<div class="muted">暂无题目</div>'}</div>`}
      <div class="section-head"><h2>题目难度分布</h2></div>
      <div class="card" id="pos-chart" role="img" aria-label="岗位题目难度分布：${U.esc(Object.entries(dist).map(([name,value])=>name+" "+value+" 题").join("，"))}">
        ${Object.entries(dist).map(([name,value],i)=>`<div style="display:flex;align-items:center;gap:12px;margin:12px 0"><span style="min-width:46px">${name}</span><div style="flex:1;height:12px;border-radius:99px;background:var(--bg-subtle);overflow:hidden"><div style="height:100%;width:${qn?value/qn*100:0}%;background:${["#10B981","#3B82F6","#F59E0B","#EF4444"][i]}"></div></div><b style="min-width:58px;text-align:right">${value} 题</b></div>`).join("")}</div>
      ${(() => {
        /* 岗位题单（20261021）：把岗位题按「基础 → 进阶 → 冲刺」排成可执行顺序；
           题量 <5 的岗位明确提示，并推荐同阶段题量充足的相邻岗位，避免点进来只有两题。 */
        const thin = qn < 5;
        const { base, adv, sprint, all } = plan;
        const row = (q) => `<li style="margin:5px 0"><a href="/question/${q.id}">${U.esc(q.title)}</a> <span class="tag diff-${q.difficulty}" style="transform:scale(.85)">${U.esc(q.difficulty)}</span></li>`;
        const stageCard = (title, desc, list) => list.length ? `<div class="card"><div class="pf-card-head"><h2>${title}</h2><span class="muted" style="font-size:12px">${list.length} 题</span></div><div class="muted" style="font-size:12px;margin-bottom:6px">${desc}</div><ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.7">${list.map(row).join("")}</ol></div>` : "";
        const allCard = thin ? `<div class="card"><div class="pf-card-head"><h2>该岗位全部题目</h2><span class="muted" style="font-size:12px">${posQs.length} 题</span></div><div class="muted" style="font-size:12px;margin-bottom:6px">当前题量较少，先按顺序把这些题过一遍；建议同时看相邻岗位。</div><ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.7">${all.map(row).join("")}</ol></div>` : "";
        const allPos = Services.positionsByStage().flatMap(x => x.list).filter(x => x.id !== p.id && !Services.isHiddenPosition(x) && (x.stage || "") === (p.stage || ""));
        const adj = allPos.filter(x => Services.questionCountForPosition(x) >= 8).slice(0, 3);
        const adjHtml = adj.length ? `<div class="note" style="margin-top:12px;font-size:13px">同阶段题量更足的岗位：${adj.map(x => `<a href="/position/${x.id}">${U.esc(Services.posFullName(x))}（${Services.questionCountForPosition(x)} 题）</a>`).join(" · ")}</div>` : "";
        return `<div class="section-head"><h2>岗位题单</h2>${qn ? `<a class="more" href="${planUrl}">${startLabel} →</a>` : ""}</div>
          ${thin ? `<div class="note" style="margin-bottom:10px">该岗位目前有 <b>${qn}</b> 题。${adjHtml}</div>` : `<div class="muted" style="font-size:13px;margin:-4px 0 10px">本页精选 ${all.length}/${qn} 题，按「基础 → 进阶 → 冲刺」顺序分组。</div>`}
          <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">${thin ? allCard : stageCard("第 1 阶段 · 基础", "先过初级/中级高频题，建立知识框架", base) + stageCard("第 2 阶段 · 进阶", "覆盖中级/高级场景题，练分析和取舍", adv) + stageCard("第 3 阶段 · 冲刺", "面试前快速过题，优先看高浏览/高收藏", sprint)}</div>`;
      })()}
      <div class="section-head"><h2>热门题目</h2></div>
      <div class="grid grid-cols-2">${hot.length ? hot.map(q => qCard(q)).join("") : '<div class="muted">暂无题目</div>'}</div>
      <div class="pill-row" style="margin-top:20px">
        <a class="btn btn-primary" href="/mock?pos=${p.id}">${U.icon("play")} 一键模拟面试</a>
        ${qn >= 5 ? `<a class="btn" href="/quiz?posid=${p.id}&n=20">${Math.min(qn,20)} 题限时小测</a>` : ""}
        <a class="btn" href="/questions?posid=${p.id}">查看全部题目</a>
      </div>
    `);
  }

  /* ============================ 岗位刷题计划 ============================ */
  function rmHours(min) {
    if (!min) return "0 分钟";
    if (min < 60) return min + " 分钟";
    const h = min / 60;
    return (h >= 10 ? Math.round(h) : Math.round(h * 10) / 10) + " 小时";
  }
  function rmPct(done, total) {
    if (!total || !done) return 0;
    if (done === total) return 100;
    return Math.min(99.99, Math.max(0.01, Math.round(done * 10000 / total) / 100));
  }
  /* 可生成路线图的岗位（去重、隐藏岗位过滤、题量门槛） */
  function rmPosStages() {
    const seen = new Set();
    const out = [];
    Services.positionsByStage().forEach(s => {
      const list = [];
      s.list.forEach(p => {
        if (Services.isHiddenPosition(p)) return;
        const key = Services.posKey(p);
        if (seen.has(key)) return;
        seen.add(key);
        if (!Services.positionPool(p).length) return;
        list.push(p);
      });
      out.push({ stage: s.stage, list: list });
    });
    return out.filter(s => s.list.length);
  }
  /* 路线图里单题的勾选行（点标题进详情，点圆圈切换掌握） */
  function rmRowHtml(q, posId) {
    const done = Roadmap.isMastered(q.id, posId);
    return `<div class="rm-row${done ? " done" : ""}" data-q="${q.id}">
      <button type="button" class="rm-check${done ? " on" : ""}" data-act="chk" aria-pressed="${done}" aria-label="${done ? "在本岗重新练习" : "标记为已掌握"} ${U.esc(q.title)}">${U.icon("check")}</button>
      <a class="rm-title" href="/question/${q.id}?roadmap=${posId}">${U.esc(q.title)}</a>
      <span class="tag diff-${U.esc(q.difficulty || "")}">${U.esc(q.difficulty || "")}</span>
    </div>`;
  }

  function weekUrl(posId, week, all = false) {
    return `/practice?scope=roadmap&pos=${posId}&week=${week}&mode=seq${all ? "&all=1" : ""}&run=1`;
  }

  function roadmapResume(rm) {
    for (const saved of savedPractices()) {
      const params = new URL(saved.url, location.origin).searchParams;
      const week = Number(params.get("week"));
      if (params.get("scope") !== "roadmap" || Number(params.get("pos")) !== rm.pos.id ||
          params.get("all") || !rm.weeks[week - 1]) continue;
      const w = rm.weeks[week - 1];
      if (w.ids.includes(saved.ids[saved.i]) && Roadmap.masteredCount(w.ids, rm.pos.id) < w.count) {
        return { week, url: saved.url, id: saved.ids[saved.i] };
      }
    }
    return null;
  }

  async function goalSummary(target, profile) {
    const { five, fiveLeft, completed, byId } = await dailyProgress();
    const remaining = daysTo(profile.interview);
    const days = remaining > 0 ? `距面试 ${remaining} 天` : remaining === 0 ? "今天面试" : remaining < 0 ? "面试日期已过" : "日常练习";
    const rm = Roadmap.build(target);
    const week = Roadmap.nextWeek(rm);
    const resume = roadmapResume(rm);
    const { due } = await Services.weakList();
    const name = Services.posFullName(target);
    const planIds = planPool(profile).map(q => q.id);
    const mastered = Roadmap.masteredCount(planIds, target.id);
    const pct = rmPct(mastered, planIds.length);
    const next = byId.get(fiveLeft[0]);
    const weekly = `<a class="btn btn-sm" href="/roadmap/${target.id}">${U.icon("map")} ${rm.short ? "短期计划" : "完整路线"} · ${rm.weeks.length} 周</a>
      ${week ? `<a class="btn btn-sm" id="goal-week" href="${U.esc(resume?.url || weekUrl(target.id, week))}">${U.icon("play")} ${resume ? "继续上次" : "练习"} · 第 ${resume?.week || week} 周</a>` :
      `<a class="btn btn-sm" href="/mock?pos=${target.id}">已全部掌握 · 模拟面试</a>`}
      ${rm.short ? `<a class="btn btn-sm" href="/questions?posid=${target.id}">岗位题库 · ${rm.total} 题</a>` : ""}`;
    return `<section id="rm-goal" class="home-learning" style="margin-top:14px">
      <div class="section-head" style="margin:0;gap:8px;flex-wrap:wrap">
        <h2 style="overflow-wrap:anywhere">${U.esc(name)}</h2>
        <button class="btn btn-sm" id="profile-btn">${U.icon("user")} 修改计划</button>
      </div>
      <div class="pill-row"><span class="tag tag-primary">${days}</span><span class="tag">${U.esc(profile.years || "全部年限")}</span>
        <span class="tag">每天 ${Math.min(planIds.length, Number(profile.daily) || 5)} 题</span></div>
      <div class="card" style="padding:16px 18px">
        <div class="wk-head"><h2>今日题单</h2><span id="goal-count" class="tag ${next ? "tag-primary" : "tag-success"}">${completed}/${five.length}</span>
          <span class="spacer"></span>
          ${next ? `<a id="goal-daily" class="btn btn-sm btn-primary" href="${dailyLink(next.id)}">${completed ? "继续练习" : "开始刷题"} →</a>` :
          `<a class="btn btn-sm" href="/mock?pos=${target.id}">模拟面试</a>`}</div>
        <p class="secondary" style="margin:10px 0;overflow-wrap:anywhere">${next ? `下一题 · ${U.esc(next.title)}` : "今日题单已完成"}</p>
        <div class="progress"><span style="width:${pct}%"></span></div>
        <div class="progress-text">计划范围已掌握 ${mastered}/${planIds.length} · ${pct}%</div>
        <div class="pill-row" style="margin-top:12px">${weekly}
          <a class="btn btn-sm" href="/review">${U.icon("clock")} 到期复习 · ${due.length} 题</a>
        </div>
      </div>
    </section>`;
  }

  async function pageRoadmap() {
    document.title = "刷题计划 · IT面试题库";
    await Roadmap.load();
    const profile = getProfile();
    const target = Services.getPosition(Number(profile.posid));
    const goal = target && Services.positionPool(target).length ? await goalSummary(target, profile) : "";
    const stages = rmPosStages();
    if (!stages.length && !goal) {
      setMain(`<div class="empty"><div class="em-ic">${U.icon("map")}</div>
        <h3>暂无可用刷题计划</h3>
        <a class="btn btn-primary" href="/position">${U.icon("briefcase")} 去岗位体系看看</a></div>`);
      return;
    }
    const unique = new Set();
    const positions = stages.flatMap(s => s.list);
    positions.forEach(p => Roadmap.build(p).weeks.forEach(w => w.ids.forEach(id => unique.add(id))));
    const started = positions.filter(p => Roadmap.started(p.id));
    const doneAll = Roadmap.masteredCount(unique);
    const renderStage = s => {
      const cards = s.list.map(p => {
        const rm = Roadmap.build(p);
        const pct = rmPct(rm.mastered, rm.total);
        return `<a class="card card-hover" href="/roadmap/${p.id}" style="text-decoration:none">
          <div style="font-weight:700;overflow-wrap:anywhere">${U.esc(Services.posFullName(p))}${p.id === target?.id ? ' <span class="tag tag-primary">目标岗位</span>' : ""}</div>
          <div class="muted" style="font-size:12px;margin-top:4px">${rm.short ? "短期计划 · " : ""}${rm.weeks.length} 周 · ${rm.total} 题 · 约 ${rmHours(rm.minutes)}</div>
          <div class="progress" style="margin-top:10px"><span style="width:${pct}%"></span></div>
          <div class="progress-text">已掌握 ${rm.mastered}/${rm.total} · ${pct}%</div>
        </a>`;
      }).join("");
      return `<div class="section-head" style="margin-top:24px"><h2>${U.esc(s.stage)}</h2><span class="tag">${s.list.length} 个岗位</span></div>
        <div class="grid grid-cols-3">${cards}</div>`;
    };
    if (parseHash().parts[0] !== "roadmap" || parseHash().parts[1]) return;
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>刷题计划</span></div>
      <div class="section-head" style="margin:0;gap:10px;flex-wrap:wrap">
        <h1 style="margin:0">${goal ? "我的备考计划" : "岗位刷题计划"}</h1>
        ${goal ? "" : `<button class="btn btn-primary btn-sm" id="profile-btn">${U.icon("user")} 定制计划</button>`}
      </div>
      ${goal}
      ${goal ? `<div class="section-head"><h2>全部岗位计划</h2></div>` : ""}
      <div class="roadmap-summary">
        <div class="rm-stat"><div class="num">${positions.length}</div><div class="label">可规划岗位</div></div>
        <div class="rm-stat"><div class="num">${started.length}</div><div class="label">已开始</div></div>
        <div class="rm-stat"><div class="num">${rmPct(doneAll, unique.size)}%</div><div class="label">总掌握度</div><div class="rm-sub">${doneAll}/${unique.size} · 去重</div></div>
      </div>
      <div class="pill-row" style="align-items:center">
        <input id="rm-search" type="search" style="flex:1 1 210px;min-width:0" placeholder="搜索岗位名称或方向" aria-label="搜索岗位名称或方向">
        <label class="pill-row" style="align-items:center;min-height:36px;cursor:pointer"><input type="checkbox" id="rm-started" style="margin:0;width:16px;height:16px">仅看已开始</label>
      </div>
      <div id="rm-results"></div>`);
    $("#profile-btn").onclick = editPlan;
    const clean = s => s.toLowerCase().replace(/\s+/g, "");
    const filter = () => {
      const term = clean($("#rm-search").value);
      const onlyStarted = $("#rm-started").checked;
      const groups = stages.map(s => ({ ...s, list: s.list.filter(p =>
        (!onlyStarted || Roadmap.started(p.id)) && clean(Services.posFullName(p)).includes(term)) }));
      $("#rm-results").innerHTML = groups.filter(s => s.list.length).map(renderStage).join("") ||
        `<div class="empty">${onlyStarted && !started.length ? "还没有开始练习的岗位" : "没有匹配的岗位"}<div><button class="btn btn-sm" id="rm-clear">查看全部岗位</button></div></div>`;
      const clear = $("#rm-clear");
      if (clear) clear.onclick = () => { $("#rm-search").value = ""; $("#rm-started").checked = false; filter(); };
    };
    $("#rm-search").oninput = $("#rm-started").onchange = filter;
    filter();
  }

  async function pageRoadmapDetail(id) {
    const p = Services.getPosition(parseInt(id));
    if (!p) {
      setMain(`<div class="empty"><div class="em-ic">${U.icon("map")}</div><h3>未找到该岗位</h3>
        <a class="btn btn-primary" href="/roadmap">返回计划</a></div>`);
      return;
    }
    await Roadmap.load();
    const rm = Roadmap.build(p);
    const name = Services.posFullName(p);
    document.title = name + " 刷题计划 · IT面试题库";

    if (!rm.total) {
      setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/roadmap">刷题计划</a><span class="sep">/</span><span>${U.esc(name)}</span></div>
        <div class="empty"><div class="em-ic">${U.icon("map")}</div><h3>该岗位暂无可练题目</h3>
        <a class="btn btn-primary" href="/roadmap">查看其他岗位计划</a></div>`);
      return;
    }

    let resume = roadmapResume(rm);
    let curWeek = resume?.week || Roadmap.nextWeek(rm);
    const rowsHtml = w => w.questions.map(q => rmRowHtml(q, p.id)).join("");
    const weekHtml = (w) => {
      /* 主题多的时候只展示前 8 个，其余折叠成计数，避免标签堆成一整屏 */
      const shown = w.topics.slice().sort((a, b) => b.count - a.count);
      const topics = shown.slice(0, 8).map(t => `<span class="tag tag-outline">${U.esc(t.name)} · ${t.count}</span>`).join("") +
        (shown.length > 8 ? `<span class="tag">其余 ${shown.length - 8} 个技术点</span>` : "");
      const done = Roadmap.masteredCount(w.ids, p.id);
      const wpct = rmPct(done, w.count);
      const dist = ["初级", "中级", "高级", "专家"]
        .filter(d => w.diffDist[d] > 0)
        .map(d => `<span class="tag diff-${d}">${d} ${w.diffDist[d]}</span>`).join("");
      return `<div class="rm-week" data-w="${w.n}">
        <div class="rm-week-head" role="button" tabindex="0" aria-expanded="false">
          <div class="rm-week-n">W${w.n}</div>
          <div style="flex:1;min-width:0">
            <div class="rm-week-title">${U.esc(w.title)}</div>
            <div class="rm-week-meta">${w.count} 题 · ${rmHours(w.minutes)} · 每天约 ${w.daily} 题<b style="color:var(--c-primary)" class="rm-week-tip"></b></div>
            <div class="progress" style="margin-top:8px"><span style="width:${wpct}%"></span></div>
          </div>
          <div style="flex:none;text-align:right">
            <div class="muted rm-week-count" style="font-size:12px">${done}/${w.count}</div>
            <span class="btn btn-sm">${U.icon("chevronDown")} <span class="rm-toggle-txt">展开</span></span>
          </div>
        </div>
        <div class="rm-week-body">
          <div class="pill-row" style="margin-bottom:8px">${topics}</div>
          <div class="pill-row rm-dist-row" style="margin-bottom:10px"><span class="muted" style="font-size:12px;align-self:center">难度分布</span>${dist}</div>
          <div class="pill-row" style="margin-bottom:4px">
            <a class="btn btn-primary btn-sm rm-practice" href="${weekUrl(p.id, w.n)}">${U.icon("play")} 开始本周练习</a>
            <a class="btn btn-sm" href="${weekUrl(p.id, w.n, true)}">重练整周</a>
            <button type="button" class="btn btn-sm" data-act="all">${U.icon("check")} 本周全部掌握</button>
            <button type="button" class="btn btn-sm" data-act="none">${U.icon("refresh")} 重置本周进度</button>
          </div>
          <div class="rm-rows"></div>
        </div>
      </div>`;
    };

    const pct = rmPct(rm.mastered, rm.total);
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/roadmap">刷题计划</a><span class="sep">/</span><span>${U.esc(name)}</span></div>
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <h1 style="margin:0">${U.esc(name)} ${rm.short ? "短期计划" : "学习路线"}</h1>
        <span class="tag tag-ai">${U.esc(p.stage || "")}</span>
      </div>
      <p class="secondary">按技术分类由浅入深拆成 ${rm.weeks.length} 周，共 ${rm.total} 道题、约 ${rmHours(rm.minutes)}。
        重置仅影响本路线。</p>
      <div class="grid rm-totals" style="margin:16px 0;grid-template-columns:repeat(auto-fit,minmax(min(200px,46%),1fr))">
        <div class="card rm-stat"><div class="num">${rm.weeks.length}</div><div class="label">学习周数</div></div>
        <div class="card rm-stat"><div class="num">${rm.total}</div><div class="label">题目总数</div></div>
        <div class="card rm-stat"><div class="num" id="rm-done" style="color:var(--c-ai)">${rm.mastered}</div><div class="label">已掌握</div></div>
        <div class="card rm-stat"><div class="num" id="rm-pct">${pct}%</div><div class="label">完成度</div></div>
      </div>
      <div class="card" style="margin-bottom:6px">
        <div class="progress"><span id="rm-bar" style="width:${pct}%"></span></div>
        <div class="pill-row" style="margin-top:12px">
          <a class="btn btn-primary btn-sm" id="rm-continue"></a>
          <a class="btn btn-sm" href="/practice?scope=pos&pos=${p.id}&mode=seq">${U.icon("layers")} 全岗位顺序刷题</a>
          <a class="btn btn-sm" href="/position/${p.id}">${U.icon("briefcase")} 岗位详情</a>
          <button type="button" class="btn btn-sm btn-danger" id="rm-reset" style="margin-left:auto">${U.icon("trash")} 重置本岗进度</button>
        </div>
      </div>
      ${rm.weeks.map(weekHtml).join("")}`);

    /* —— 交互：展开/折叠、单题勾选、整周批量 —— */
    const refreshTotals = () => {
      const done = Roadmap.masteredCount(rm.weeks.flatMap(w => w.ids), p.id);
      const pc = rmPct(done, rm.total);
      const el = $("#rm-done"); if (el) el.textContent = done;
      const ep = $("#rm-pct"); if (ep) ep.textContent = pc + "%";
      const eb = $("#rm-bar"); if (eb) eb.style.width = pc + "%";
      resume = roadmapResume(rm);
      curWeek = resume?.week || Roadmap.nextWeek(rm);
      const next = $("#rm-continue");
      next.href = curWeek ? resume?.url || weekUrl(p.id, curWeek) : `/mock?pos=${p.id}`;
      next.innerHTML = U.icon("play") + (curWeek ? ` ${resume ? "继续上次" : "继续学习"}（第 ${curWeek} 周）` : " 已全部掌握 · 模拟面试");
      $$(".rm-week").forEach((box, i) => {
        const w = rm.weeks[i];
        const left = w.count - Roadmap.masteredCount(w.ids, p.id);
        box.querySelector(".rm-week-tip").textContent = !left ? " · 已完成" : w.n === curWeek ? " · 建议从这里继续" : "";
        const link = box.querySelector(".rm-practice");
        link.style.display = left ? "" : "none";
        link.href = w.n === resume?.week ? resume.url : weekUrl(p.id, w.n);
        link.innerHTML = U.icon("play") + (w.n === resume?.week ? " 继续上次" : ` 练习未掌握的 ${left} 题`);
      });
    };

    $$(".rm-week").forEach(box => {
      const w = rm.weeks[parseInt(box.dataset.w) - 1];
      if (!w) return;
      const head = box.querySelector(".rm-week-head");
      const rows = box.querySelector(".rm-rows");
      const toggleTxt = box.querySelector(".rm-toggle-txt");
      const open = () => {
        /* 题目行按需渲染：大岗位（200+ 题）一次性铺开会让首屏很卡 */
        if (rows.dataset.rendered !== "1") { rows.innerHTML = rowsHtml(w); rows.dataset.rendered = "1"; }
        box.classList.add("open");
        head.setAttribute("aria-expanded", "true");
        if (toggleTxt) toggleTxt.textContent = "收起";
      };
      const close = () => {
        box.classList.remove("open");
        head.setAttribute("aria-expanded", "false");
        if (toggleTxt) toggleTxt.textContent = "展开";
      };
      const syncWeek = () => {
        const done = Roadmap.masteredCount(w.ids, p.id);
        const pc = rmPct(done, w.count);
        const bar = box.querySelector(".rm-week-head .progress > span");
        if (bar) bar.style.width = pc + "%";
        const cnt = box.querySelector(".rm-week-count");
        if (cnt) cnt.textContent = done + "/" + w.count;
        if (rows.dataset.rendered === "1") rows.innerHTML = rowsHtml(w);
        if (done === w.count) clearWeekPractice(p.id, w.n);
        refreshTotals();
      };
      head.onclick = (e) => { if (e.target.closest("button, a")) return; box.classList.contains("open") ? close() : open(); };
      head.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); box.classList.contains("open") ? close() : open(); } };
      rows.onclick = async (e) => {
        const btn = e.target.closest('[data-act="chk"]');
        if (!btn) return;
        e.preventDefault();
        const qid = parseInt(btn.closest(".rm-row").dataset.q);
        const on = Roadmap.toggle(qid, p.id);
        btn.disabled = true;
        if (!await saveRouteProgress(on && qid)) { btn.disabled = false; return; }
        syncWeek();
        U.toast(on ? "已标记掌握" : "已加入本岗待练题目", on ? "success" : "warn");
      };
      box.querySelector('.rm-week-body [data-act="all"]').onclick = async () => {
        w.ids.forEach(qid => Roadmap.setMastered(qid, true, p.id));
        if (!await saveRouteProgress()) return;
        syncWeek(); U.toast("本周 " + w.count + " 题已全部标记掌握", "success");
      };
      box.querySelector('.rm-week-body [data-act="none"]').onclick = async () => {
        if (!(await U.confirm("重置本周路线和练习断点？其他岗位、题库掌握记录和打卡将保留。"))) return;
        Roadmap.reset(p.id, w.ids);
        if (!await saveRouteProgress()) return;
        clearWeekPractice(p.id, w.n);
        syncWeek(); U.toast("已重置本周进度", "info");
      };
      if (w.n === curWeek) { open(); }
      else { close(); }
    });
    refreshTotals();
    $("#rm-reset").onclick = async () => {
      if (!(await U.confirm("重置「" + name + "」的路线和每周练习断点？其他岗位、题库掌握记录和打卡将保留。", { danger: true }))) return;
      Roadmap.reset(p.id, rm.weeks.flatMap(w => w.ids), true);
      if (!await saveRouteProgress()) return;
      clearWeekPractice(p.id);
      U.toast("已重置本岗进度", "success");
      pageRoadmapDetail(p.id);
    };
  }

  /* ============================ 题目列表页 ============================ */
  const coachingIds=new Set([1, 36, 56, 59, 86, 133, 142, 143, 186, 199, 200, 202, 208, 226, 375, 415, 448, 531, 583, 589, 619, 623, 760, 817, 825, 826, 837, 883, 884, 888, 972, 1154, 1155, 1227, 1250, 1289, 1299, 1347, 1585, 1635, 1677, 2078, 2079, 2081, 2127, 2137, 2284, 2296, 2331, 2332]);
  const focusQuestions=new Set([1, 5, 12, 20, 34, 35, 36, 44, 49, 56, 59, 70, 71, 77, 79, 86, 87, 106, 133, 142, 143, 160, 186, 199, 200, 201, 202, 205, 206, 208, 225, 226, 366, 367, 370, 372, 375, 380, 381, 382, 404, 415, 419, 432, 434, 439, 442, 443, 448, 463, 502, 507, 511, 515, 521, 531, 553, 562, 566, 572, 583, 586, 589, 590, 603, 619, 623, 629, 636, 654, 656, 657, 680, 749, 760, 788, 791, 817, 819, 822, 825, 826, 828, 829, 836, 837, 883, 884, 885, 888, 890, 962, 965, 970, 972, 1030, 1045, 1065, 1067, 1079, 1130, 1132, 1133, 1145, 1154, 1155, 1176, 1179, 1180, 1195, 1207, 1227, 1234, 1250, 1252, 1253, 1268, 1273, 1282, 1289, 1292, 1297, 1299, 1347, 1406, 1434, 1531, 1543, 1544, 1550, 1555, 1557, 1570, 1573, 1584, 1585, 1586, 1591, 1599, 1601, 1604, 1605, 1614, 1619, 1627, 1629, 1634, 1635, 1643, 1646, 1669, 1672, 1677, 1684, 1686, 1687, 1693, 1702, 1705, 1710, 1725, 1735, 1743, 1752, 1755, 1758, 1759, 1761, 1767, 1769, 1771, 1772, 1777, 1781, 1783, 1803, 1807, 1814, 1819, 1831, 1836, 1838, 1840, 1845, 1851, 1854, 1855, 1873, 1882, 1886, 1890, 1904, 1907, 1914, 1915, 1934, 1939, 1947, 1993, 1996, 2000, 2007, 2008, 2016, 2021, 2024, 2027, 2031, 2039, 2043, 2056, 2064, 2076, 2077, 2078, 2079, 2081, 2082, 2087, 2092, 2093, 2095, 2096, 2099, 2108, 2109, 2110, 2116, 2117, 2124, 2127, 2128, 2134, 2135, 2136, 2137, 2138, 2141, 2160, 2170, 2174, 2178, 2179, 2184, 2187, 2188, 2190, 2198, 2202, 2206, 2208, 2209, 2211, 2213, 2216, 2218, 2221, 2222, 2228, 2242, 2249, 2254, 2264, 2265, 2270, 2280, 2282, 2284, 2285, 2289, 2295, 2296, 2297, 2298, 2299, 2300, 2301, 2303, 2305, 2306, 2307, 2308, 2309, 2311, 2312, 2313, 2314, 2315, 2316, 2317, 2318, 2321, 2322, 2324, 2326, 2327, 2328, 2329, 2331, 2332]);
  const labModes={"1":"动手实验",code:"片段还原",case:"案例辨析"};
  const bankCatalog=()=>U.loadScript("BankCatalog","/js/bank-catalog.js");
  function availablePractice(q,catalog,kind){
    if(!catalog||q.status!=="published"||q._qualityWithdrawn||q._qualitySeed||q._qualityLocal||q._qualityImported||q._qualityAdminDraft)return null;
    const title=kind==="1"?catalog.models.get(q.id):kind==="code"?catalog.codes.has(q.id)&&labModes.code:catalog.pairs[q.id]&&labModes.case;
    return title?{kind,title}:null;
  }
  async function pageQuestions(q) {
    document.title = "题目列表 · IT面试题库";
    const mode=Object.hasOwn(labModes,q.lab)?q.lab:"";
    const originalUrl=location.href;
    const catalog=mode?await bankCatalog().catch(()=>null):null;
    if(location.href!==originalUrl)return;
    if(mode&&!catalog){
      setMain('<p class="empty">练习目录加载失败。<button class="btn" id="lab-retry">重试</button> <a href="/questions">全部题库</a></p>');
      $("#lab-retry").onclick=()=>pageQuestions(q);
      return;
    }
    const diffs = ["初级", "中级", "高级", "专家"];
    const types = Search.questionTypes;
    const sourceOptions = { manual: "手动", ai: "AI", import: "导入", submission: "用户投稿",
      seed: "题库内置", principles: "第一性原理", url: "外部链接", other: "其他来源" };
    const source = q.source || "";
    if (source && !Object.hasOwn(sourceOptions, source)) sourceOptions[source] = source === "web" ? "网络整理" : source;
    let base = Services.browsableQuestions();
    if(mode)base=base.filter(x=>availablePractice(x,catalog,mode));
    if (q.quality==="oral") base=base.filter(x=>x.status==="published"&&coachingIds.has(x.id)&&!x._qualitySeed&&!x._qualityLocal&&!x._qualityImported&&!x._qualityAdminDraft&&!x._qualityWithdrawn);
    if (q.quality==="focus") base=base.filter(x=>x.status==="published"&&focusQuestions.has(x.id));
    if (q.quality==="curated") base=base.filter(x=>x.status==="published"&&MockDepth.rubric(x));
    if (q.cat) { const id = parseInt(q.cat); const ids = [id].concat(Services.descendantIds(id)); base = base.filter(x => ids.indexOf(x.categoryId) >= 0); }
    const role = Services.getPosition(Number(q.posid || q.role));
    const skill = q.skill && role && Services.skillsOf(role.id).find(s => s.techName === q.skill);
    if (q.posid) base = base.filter(x => x.status === "published" && Services.matchPosition(x, role));
    if (q.skill) base = skill ? Services.skillPool(skill, base.filter(x => x.status === "published")) : [];
    if (q.pos) {
      const matching = Services.positions.filter(p => Services.posFullName(p) === q.pos || p.name === q.pos);
      if (!matching.length) matching.push({ name: q.pos });
      base = base.filter(x => matching.some(pos => Services.matchPosition(x, pos)));
    }
    const stateMode = q.state || "";
    const status = await studyStatus();
    const statePredicates = [];
    if (stateMode === "fav") {
      const ids = new Set((await Services.getFavorites()).map(x => x.id));
      statePredicates.push(x => ids.has(x.id));
    } else if (Object.hasOwn(studyStates, stateMode)) {
      statePredicates.push(x => status(x.id) === stateMode);
    }

    const filters = { difficulty: q.diff ? [q.diff] : [], type: q.type ? [Search.questionType(q.type)] : [], source: source ? [source] : [], status: q.status ? [q.status] : [], tags: [], aiMin: null, aiMax: null, q: q.q || "", predicates: statePredicates,
      catFilter: q.fcat ? parseInt(q.fcat, 10) : null, posFilter: q.fpos ? parseInt(q.fpos, 10) : null };
    let sortBy = q.sort || "";
    const activeSort = () => sortBy || (filters.q.trim() ? "relevance" : "updated");
    if (q.nocat) base = base.filter(x => x.categoryId == null);   /* 全景图「未归类」节点跳转过来 */

    /* 分页：每页 20 条。page 支持 ?page= 深链，刷新 / 前进后退不丢页 */
    const PAGE_SIZE = 20;
    let page = Math.max(1, parseInt(q.page, 10) || 1);
    let totalPages = 1;

    /* 翻页、切换排序时沿用当前路由格式，兼容旧的 #/questions 链接。 */
    const syncRouteParams = (patch) => {
      try {
        const useHash = location.hash.startsWith("#/");
        const raw = useHash ? location.hash.slice(1) : (location.pathname + location.search);
        const qi = raw.indexOf("?");
        const path = qi < 0 ? raw : raw.slice(0, qi);
        if (path !== "/questions") return;
        const sp = new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1));
        Object.keys(patch).forEach(k => {
          const v = patch[k];
          if (v === null || v === undefined || v === "") sp.delete(k); else sp.set(k, String(v));
        });
        const qs = sp.toString().replace(/\+/g, "%20");
        history.replaceState(null, "", (useHash ? "#" : "") + path + (qs ? "?" + qs : ""));
      } catch (_) {}
    };

    /* 保存常用筛选（20261021）：只存筛选条件，不存页码；同一 query 覆盖名称，最多 8 组 */
    const SAVED_FILTER_KEY = "iti_saved_filters_v1";
    const readSavedFilters = () => {
      try {
        const rows = JSON.parse(localStorage.getItem(SAVED_FILTER_KEY) || "[]");
        return Array.isArray(rows) ? rows.filter(x => x && x.name && typeof x.query === "string").slice(0, 8) : [];
      } catch (e) { return []; }
    };
    const hasAnyFilter = () => !!(filters.q || filters.difficulty.length || filters.type.length || filters.source.length
      || filters.status.length || stateMode || filters.catFilter || filters.posFilter || q.cat || q.posid || q.pos || q.skill || q.nocat || q.quality || mode);
    const currentFilterQuery = () => {
      const sp = new URLSearchParams();
      const put = (k, v) => { if (v !== null && v !== undefined && v !== "") sp.set(k, String(v)); };
      put("q", filters.q);
      if (filters.difficulty.length === 1) put("diff", filters.difficulty[0]);
      if (filters.type.length === 1) put("type", filters.type[0]);
      if (filters.source.length === 1) put("source", filters.source[0]);
      if (filters.status.length === 1) put("status", filters.status[0]);
      put("state", stateMode);
      put("lab",mode);
      put("cat", q.cat); put("posid", q.posid); put("pos", q.pos);
      put("role", q.role); put("skill", q.skill); put("nocat", q.nocat); put("quality", q.quality);
      put("fcat", filters.catFilter); put("fpos", filters.posFilter);
      if (sortBy) put("sort", sortBy);
      return sp.toString().replace(/\+/g, "%20");
    };
    const renderSavedFilters = () => {
      const box = $("#saved-filters");
      if (!box) return;
      const rows = readSavedFilters();
      if (!rows.length) { box.innerHTML = ""; return; }
      box.innerHTML = `<span class="muted" style="font-size:12px">已保存筛选</span>` + rows.map((r, i) =>
        `<span class="saved-filter-chip" style="display:inline-flex;align-items:center;border:1px solid var(--border);border-radius:999px;overflow:hidden;background:var(--bg-elevated);font-size:12px"><a href="#/questions?${U.esc(r.query)}" data-saved-route="${U.esc(r.query)}" style="padding:4px 8px;color:var(--c-primary);text-decoration:none">${U.esc(r.name)}</a><button type="button" data-del-saved="${i}" title="删除这组筛选" aria-label="删除这组筛选" style="border:0;border-left:1px solid var(--border);background:transparent;padding:2px 8px;cursor:pointer;color:var(--muted)">×</button></span>`
      ).join("");
      box.querySelectorAll("a[data-saved-route]").forEach(a => {
        a.onclick = (e) => { e.preventDefault(); App.go("/questions?" + a.dataset.savedRoute); };
      });
      box.querySelectorAll("[data-del-saved]").forEach(b => {
        b.onclick = (e) => {
          e.preventDefault(); e.stopPropagation();
          const rows2 = readSavedFilters(); rows2.splice(parseInt(b.dataset.delSaved, 10), 1);
          try { localStorage.setItem(SAVED_FILTER_KEY, JSON.stringify(rows2)); } catch (_) {}
          renderSavedFilters(); U.toast("已删除这组筛选", "info");
        };
      });
    };

    const updateFilterBadge = () => {
      const n = (filters.difficulty.length ? 1 : 0) + (filters.type.length ? 1 : 0)
        + (filters.source.length ? 1 : 0) + (filters.status.length ? 1 : 0) + (stateMode ? 1 : 0)
        + (filters.catFilter ? 1 : 0) + (filters.posFilter ? 1 : 0);
      const b = $("#filter-badge");
      if (!b) return;
      b.textContent = n;
      b.style.display = n ? "" : "none";
      $("#clear-filters").hidden = !hasAnyFilter();
    };
    let results = [], fuseMap = null;
    const apply = (resetPage) => {
      const term = filters.q.trim();
      if (!term && sortBy === "relevance") sortBy = "";
      $("#q-keyword").textContent = term ? ` / ${term}` : "";
      $$("#sort-seg button").forEach(b => {
        b.hidden = b.dataset.s === "relevance" && !term;
        b.classList.toggle("active", b.dataset.s === activeSort());
      });
      let arr = Search.filter(base, Services.fuse ? { ...filters, q: "" } : filters);
      /* 结果页二次筛选：分类含子分类、岗位按技术栈匹配 */
      if (filters.catFilter) {
        const ids = [filters.catFilter].concat(Services.descendantIds(filters.catFilter));
        arr = arr.filter(x => ids.indexOf(x.categoryId) >= 0);
      }
      if (filters.posFilter) {
        const p = Services.getPosition(filters.posFilter);
        if (p) arr = arr.filter(x => Services.matchPosition(x, p));
      }
      fuseMap = (term && Services.fuse) ? Search.run(Services.fuse, term) : null;
      if (fuseMap && activeSort() === "relevance") {
        // Fuse 的返回顺序已按相关度排序，交集保留该顺序，避免同义词命中被更新时间提前。
        const allowed = new Map(arr.map(item => [item.id, item]));
        results = Array.from(fuseMap.keys(), id => allowed.get(id)).filter(Boolean);
      } else {
        results = Search.sort(fuseMap ? arr.filter(x => fuseMap.has(x.id)) : arr, activeSort());
      }
      Stats.recordSearch(filters.q, results.length);
      if (resetPage !== false) page = 1;   /* 筛选 / 搜索 / 来源一变就回第一页，否则停在越界页会渲染出空白列表 */
      renderGrid(results);
      updateFilterBadge();
    };
    const renderGrid = (arr) => {
      const grid = $("#q-grid");
      if (!arr.length) {
        const term = String(filters.q || "").trim();
        const lower = term.toLowerCase();
        const cats = term ? Services.categories.filter(c => (c.name || "").toLowerCase().indexOf(lower) >= 0).slice(0, 4) : [];
        const seenPos = new Set();
        const positions = term ? Services.positions.filter(p => {
          if (Services.isHiddenPosition(p)) return false;
          const name = Services.posFullName(p);
          if (seenPos.has(name)) return false;
          if (name.toLowerCase().indexOf(lower) < 0 && (p.name || "").toLowerCase().indexOf(lower) < 0) return false;
          seenPos.add(name); return true;
        }).slice(0, 4) : [];
        const tags = term ? [...new Set(Services.browsableQuestions().flatMap(x => x.tags || []).filter(t => String(t).toLowerCase().indexOf(lower) >= 0))].slice(0, 5) : [];
        const topCats = Services.categories.map(c => {
          const ids = [c.id].concat(Services.descendantIds(c.id));
          return { id: c.id, name: c.name, count: Services.browsableQuestions().filter(x => ids.indexOf(x.categoryId) >= 0).length };
        }).filter(c => c.count > 0).sort((a, b) => b.count - a.count).slice(0, 4);
        const topPos = Services.positions.filter(p => !Services.isHiddenPosition(p))
          .map(p => ({ p: p, n: Services.questionCountForPosition(p) }))
          .filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 4);
        const hot = term ? `<div class="sd-hot" style="margin-top:10px;justify-content:flex-start">${HOT_TERMS.map(t => `<button type="button" class="tag tag-link" data-sug="${U.esc(t)}">${U.esc(t)}</button>`).join("")}</div>` : "";
        const chipRow = (label, items) => items.length ? `<div class="pill-row" style="margin-top:8px;align-items:center"><span class="muted" style="font-size:12px">${label}</span>${items.join("")}</div>` : "";
        const catChips = cats.map(c => `<a class="tag tag-outline" href="/category?cat=${c.id}">${U.esc(c.name)}</a>`);
        const posChips = positions.map(p => `<a class="tag tag-outline" href="/questions?posid=${p.id}">${U.esc(Services.posFullName(p))}</a>`);
        const tagChips = tags.map(t => `<a class="tag tag-outline" href="/questions?q=${encodeURIComponent(t)}">${U.esc(t)}</a>`);
        const fallbackCats = (!cats.length && term) ? topCats.map(c => `<a class="tag tag-outline" href="/category?cat=${c.id}">${U.esc(c.name)} <span class="muted">${c.count || 0}</span></a>`) : [];
        const fallbackPos = (!positions.length && term) ? topPos.map(x => `<a class="tag tag-outline" href="/questions?posid=${x.p.id}">${U.esc(Services.posFullName(x.p))} <span class="muted">${x.n}</span></a>`) : [];
        const clearBtn = hasAnyFilter() ? `<button type="button" class="btn btn-sm" id="zero-clear">清除全部筛选</button>` : "";
        grid.innerHTML = `<div class="empty" style="text-align:left;align-items:flex-start">
          <div style="display:flex;gap:8px;align-items:center">${U.icon("search")}<b>没有匹配的题目${term ? `：${U.esc(term)}` : ""}</b></div>
          ${chipRow("相关分类", catChips)}${chipRow("相关岗位", posChips)}${chipRow("相关标签", tagChips)}
          ${term ? `<p class="muted" style="margin-top:8px">换个关键词试试，或看看热门：</p>${hot}` : `<p class="muted" style="margin-top:8px">换个筛选条件看看</p>`}
          ${chipRow("热门分类", fallbackCats)}${chipRow("热门岗位", fallbackPos)}
          ${clearBtn ? `<div class="pill-row" style="margin-top:12px">${clearBtn}</div>` : ""}
        </div>`;
        $$("#q-grid [data-sug]").forEach(b => b.onclick = () => { $("#q-search").value = b.dataset.sug; filters.q = b.dataset.sug; apply(); });
        const zc = $("#zero-clear"); if (zc) zc.onclick = () => App.go("/questions");
        $("#q-count").textContent = "0";
        totalPages = 1;
        renderPager();
        return;
      }
      $("#q-count").textContent = arr.length;
      totalPages = Math.max(1, Math.ceil(arr.length / PAGE_SIZE));
      if (page > totalPages) page = totalPages;    /* 数据变少时夹住页码，避免停在空页 */
      grid.innerHTML = arr.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(x => qCard(x, fuseMap ? fuseMap.get(x.id) : null, status(x.id),availablePractice(x,catalog,mode))).join("");
      renderPager();
    };

    /* 页码窗口：首末页 + 当前页 ±2，中间断档折成省略号 —— 58 页也只占一行，不再铺成一条长龙 */
    const pagerWindow = (cur, pages) => {
      const keep = {};
      [1, cur - 2, cur - 1, cur, cur + 1, cur + 2, pages].forEach(v => { if (v >= 1 && v <= pages) keep[v] = 1; });
      const nums = Object.keys(keep).map(Number).sort((a, b) => a - b);
      const out = [];
      nums.forEach((v, i) => {
        if (i && v - nums[i - 1] === 2) out.push(nums[i - 1] + 1);   /* 只差一个数就直接补上，不必出省略号 */
        else if (i && v - nums[i - 1] > 2) out.push("gap");
        out.push(v);
      });
      return out;
    };

    const goPage = (p) => {
      const t = Math.min(Math.max(1, p | 0), totalPages);
      if (t === page) return;
      page = t;
      renderGrid(results);
      const g = $("#q-grid");
      if (!g) return;
      const topbar = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h"), 10) || 60;
      try { window.scrollTo({ top: g.getBoundingClientRect().top + window.scrollY - topbar - 12, behavior: "smooth" }); } catch (_) {}
    };

    const renderPager = () => {
      const pg = $("#q-pager"); if (!pg) return;
      if (page < 1) page = 1;                       /* 自身兜底夹取，不依赖调用方 */
      if (page > totalPages) page = totalPages;
      syncRouteParams({ q: filters.q.trim(), sort: sortBy, diff: filters.difficulty[0], type: filters.type[0],
        source: filters.source[0], status: filters.status[0], page: totalPages > 1 && page > 1 ? page : null });
      if (skill) {
        const next = new URLSearchParams(currentFilterQuery());
        next.delete(q.posid ? "posid" : "role");
        next.set(q.posid ? "role" : "posid", role.id);
        $("#skill-scope").href = "/questions?" + next.toString().replace(/\+/g, "%20");
      }
      if (totalPages <= 1) { pg.innerHTML = ""; return; }
      const btn = (label, p, cls, dis) => `<button type="button" class="${cls || ""}" data-p="${p}"${dis ? " disabled" : ""}>${label}</button>`;
      let h = btn("‹ 上一页", page - 1, "pg-nav", page <= 1);
      pagerWindow(page, totalPages).forEach(v => {
        h += (v === "gap") ? `<span class="pg-gap">…</span>` : btn(v, v, v === page ? "active" : "", false);
      });
      h += btn("下一页 ›", page + 1, "pg-nav", page >= totalPages);
      h += `<span class="pg-jump">跳至 <input class="pg-input" type="number" min="1" max="${totalPages}" value="${page}" inputmode="numeric" aria-label="跳转到指定页码" /> / ${totalPages} 页</span>`;
      pg.innerHTML = h;
      $$("#q-pager button[data-p]").forEach(b => b.onclick = () => goPage(parseInt(b.dataset.p, 10)));
      const inp = pg.querySelector(".pg-input");
      if (inp) {
        const jump = () => {
          const v = parseInt(inp.value, 10);
          if (v >= 1 && v <= totalPages) goPage(v); else inp.value = page;
        };
        inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); jump(); } });
        inp.addEventListener("change", jump);
      }
    };

    const catOpts = (() => {
      const walk = (nodes, depth = 0) => nodes.map(c =>
        `<option value="${c.id}" ${filters.catFilter === c.id ? "selected" : ""}>${"　".repeat(depth)}${U.esc(c.name)}</option>` +
        walk(c.children || [], depth + 1)
      ).join("");
      return walk(Services.categoryTree());
    })();
    const posOpts = (() => {
      const seen = new Set();
      return Services.positionsByStage().map(stage => {
        const rows = stage.list.filter(p => {
          if (Services.isHiddenPosition(p)) return false;
          const name = Services.posFullName(p);
          if (seen.has(name)) return false;
          seen.add(name); return true;
        });
        return rows.length ? `<optgroup label="${U.esc(stage.stage)}">${rows.map(p => `<option value="${p.id}" ${filters.posFilter === p.id ? "selected" : ""}>${U.esc(Services.posFullName(p))}</option>`).join("")}</optgroup>` : "";
      }).join("");
    })();
    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>题目列表</span>${q.cat ? `<span class="sep">/</span><span>${U.esc(Services.catName(parseInt(q.cat)))}</span>` : ""}${q.pos ? `<span class="sep">/</span><span>${U.esc(q.pos)}</span>` : ""}${role ? `<span class="sep">/</span><a href="/position/${role.id}">${U.esc(Services.posFullName(role))}</a>` : ""}${skill ? `<span class="sep">/</span><span>${U.esc(skill.techName)} · ${q.posid ? "本岗位" : "全站"}</span><a id="skill-scope" href="${U.esc(skillUrl(skill, !q.posid))}">${q.posid ? "查看全站" : "仅看本岗位"}</a>` : ""}<span id="q-keyword" style="max-width:100%;overflow-wrap:anywhere"></span></div>
      <h1 class="bank-heading">面试题库 <span class="muted" id="q-count"></span></h1>
      <div id="lab-modes" class="pill-row" style="margin:10px 0;display:flex;flex-wrap:wrap;gap:6px">
        ${[["","全部题目"],...Object.entries(labModes)].map(([key,label])=>`<button type="button" class="btn btn-sm ${key===mode?"btn-primary":""}" aria-pressed="${key===mode}" data-mode="${key}">${key==="1"?U.icon("play"):""}${label}</button>`).join("")}
      </div>
      <p class="secondary">${q.quality==="oral"?'<b>口述示范题单</b> · 打开题目后展开「重点练习」，先作答再看示范与追问。<a href="/questions?quality=focus">全部重点题</a>':'<a class="btn btn-sm" href="/questions?quality=oral">口述示范 50 题</a> '}${q.quality==="oral"?"":q.quality==="focus"?'<b>重点练习 300 题</b> · 从已发布题目按岗位覆盖和题型筛选，含专用追问题与场景练习。<a href="/questions">全部题库</a>':q.quality==="curated"?'<b>精选实战题</b> · 参考公开岗位技能与官方技术资料原创整理，含本题专用追问。<a href="/questions"> 查看全部题库 →</a>':'<a class="btn btn-sm" href="/questions?quality=curated">专用追问实战题</a> <a class="btn btn-sm" href="/questions?quality=focus">重点练习 300 题</a>'}</p>
      <div class="list-tools bank-tools">
        <div class="bank-search"><input id="q-search" type="search" autocomplete="off" aria-label="搜索题目、技术或题号" placeholder="搜索题目" value="${U.esc(q.q || "")}" /></div>
        <button type="button" class="btn btn-sm filter-toggle" id="filter-toggle" aria-expanded="false" aria-controls="q-toolbar">
          ${U.icon("filter")} 筛选<span class="ft-badge" id="filter-badge" style="display:none"></span>
        </button>
        <button type="button" id="clear-filters" hidden>重置</button>
        <span class="spacer"></span>
        <div class="seg" id="sort-seg">
          <button data-s="relevance">相关度</button>
          <button data-s="updated">最新</button>
          <button data-s="views">最热</button>
          <button data-s="favorites">收藏</button>
          <button data-s="aiScore">AI评分</button>
        </div>
      </div>
      <div class="toolbar collapsible" id="q-toolbar">
        <select id="f-diff" aria-label="难度" class="select-mini"><option value="">全部难度</option>${diffs.map(d => `<option ${q.diff === d ? "selected" : ""}>${d}</option>`).join("")}</select>
        <select id="f-type" aria-label="题型" class="select-mini"><option value="">全部题型</option>${types.map(t => `<option>${t}</option>`).join("")}</select>
        <select id="f-source" aria-label="来源" class="select-mini"><option value="">全部来源</option>${Object.entries(sourceOptions).map(([key, label]) => `<option value="${U.esc(key)}">${U.esc(label)}</option>`).join("")}</select>
        ${Auth.isAdmin() ? `<select id="f-status" class="select-mini"><option value="">状态</option><option value="published">已发布</option><option value="draft">草稿</option><option value="offline">下线</option></select>` : ""}
        <select id="f-cat" class="select-mini" title="按分类二次筛选"><option value="">全部分类</option>${catOpts}</select>
        <select id="f-pos" class="select-mini" title="按岗位二次筛选"><option value="">全部岗位</option>${posOpts}</select>
        <div class="state-quick" id="state-quick">
          <button data-state="" class="${!stateMode ? "active" : ""}">全部状态</button>
          ${Object.entries(studyStates).map(([key, [label]]) => `<button data-state="${key}" class="${stateMode === key ? "active" : ""}">${label}</button>`).join("")}
          <button data-state="fav" class="${stateMode === "fav" ? "active" : ""}">已收藏</button>
        </div>
        <button type="button" class="btn btn-sm" id="save-filter" title="保存当前筛选条件">${U.icon("bookmark")} 保存筛选</button>
      </div>
      <div id="saved-filters" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0 8px"></div>
      <div class="grid grid-cols-2" id="q-grid"></div>
      <div class="pager" id="q-pager"></div>
    `);
    $("#clear-filters").onclick = () => App.go("/questions");
    $$("#lab-modes button").forEach(btn=>btn.onclick=()=>{
      const sp=new URLSearchParams(currentFilterQuery());
      if(btn.dataset.mode)sp.set("lab",btn.dataset.mode);else sp.delete("lab");
      App.go("/questions"+(sp.size?"?"+sp.toString().replace(/\+/g,"%20"):""));
    });
    const ftBtn = $("#filter-toggle");
    if (ftBtn) ftBtn.onclick = () => {
      const opened = ftBtn.getAttribute("aria-expanded") === "true";
      ftBtn.setAttribute("aria-expanded", opened ? "false" : "true");
      const bar = $("#q-toolbar");
      if (bar) bar.classList.toggle("open", !opened);
    };
    if (stateMode || q.diff || q.type || source || q.fcat || q.fpos || q.status) ftBtn.click();
    $("#q-search").addEventListener("input", U.debounce(e => {
      if (!e.target.isConnected) return;
      filters.q = e.target.value.trim(); apply();
    }, 300));
    attachHistory($("#q-search"), t => { $("#q-search").value = t; filters.q = t; apply(); });
    const sq = $("#state-quick");
    if (sq) sq.querySelectorAll("button").forEach(b => {
      b.onclick = () => {
        const next = b.dataset.state;
        const raw = location.hash.indexOf("#/") === 0 ? location.hash.slice(1) : (location.pathname + location.search);
        const [path, query] = raw.split("?");
        const p = new URLSearchParams(query || "");
        if (next) p.set("state", next); else p.delete("state");
        p.delete("page");
        App.go(path + (p.toString() ? "?" + p.toString().replace(/\+/g, "%20") : ""));
      };
    });
    $("#f-diff").onchange = e => { filters.difficulty = e.target.value ? [e.target.value] : []; apply(); };
    $("#f-type").onchange = e => { filters.type = e.target.value ? [e.target.value] : []; apply(); };
    if (filters.type.length) $("#f-type").value = filters.type[0];
    if (filters.source.length) { const f = $("#f-source"); if (f) f.value = filters.source[0]; }   // 同步来源下拉框（?source= 跳转时）
    $("#f-source").onchange = e => { filters.source = e.target.value ? [e.target.value] : []; apply(); };
    /* 结果页二次筛选（20261021）：分类含子分类，岗位按技术栈匹配；同步到 URL，刷新不丢 */
    $("#f-cat").onchange = e => {
      const v = e.target.value;
      filters.catFilter = v ? parseInt(v, 10) : null;
      syncRouteParams({ fcat: v || null });
      apply();
    };
    $("#f-pos").onchange = e => {
      const v = e.target.value;
      filters.posFilter = v ? parseInt(v, 10) : null;
      syncRouteParams({ fpos: v || null });
      apply();
    };
    if (Auth.isAdmin()) {
      $("#f-status").value = filters.status[0] || "";
      $("#f-status").onchange = e => { filters.status = e.target.value ? [e.target.value] : []; apply(); };
    }
    $$("#sort-seg button").forEach(b => b.onclick = () => {
      sortBy = b.dataset.s;
      apply();
    });
    /* 保存当前筛选：名称弹窗 + 本机 localStorage；空条件不保存 */
    $("#save-filter").onclick = () => {
      if (!hasAnyFilter()) { U.toast("先设置关键词或筛选条件，再保存", "warn"); return; }
      const rows = readSavedFilters();
      const m = U.modal({ title: "保存当前筛选" });
      const defaultName = filters.q ? "搜索：" + filters.q.slice(0, 12) : "筛选 " + (rows.length + 1);
      m.body.innerHTML = `<p class="muted" style="font-size:13px;margin:0 0 10px">保存后可在题目列表上方一键打开；最多 8 组，同一组条件会覆盖名称。</p>
        <label class="field"><span>名称</span><input id="save-filter-name" type="text" maxlength="20" value="${U.esc(defaultName)}" placeholder="例如：Java 中级 + 未做过"></label>`;
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消"; cancel.onclick = () => m.close();
      const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "保存";
      const save = () => {
        const name = (m.body.querySelector("#save-filter-name").value || "").trim().slice(0, 20);
        if (!name) { U.toast("请填写名称", "warn"); return; }
        const query = currentFilterQuery();
        if (!query) { U.toast("当前没有可保存的筛选条件", "warn"); return; }
        const next = readSavedFilters();
        const same = next.findIndex(r => r.query === query);
        if (same >= 0) next[same].name = name; else next.unshift({ name: name, query: query });
        try { localStorage.setItem(SAVED_FILTER_KEY, JSON.stringify(next.slice(0, 8))); } catch (e) { U.toast("保存失败：浏览器存储不可用", "error"); return; }
        renderSavedFilters(); m.close(); U.toast("已保存筛选：" + name, "success");
      };
      ok.onclick = save;
      m.body.querySelector("#save-filter-name").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); save(); } });
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      setTimeout(() => { const i = m.body.querySelector("#save-filter-name"); if (i) { i.focus(); i.select(); } }, 30);
    };
    renderSavedFilters();
    apply(false);   /* 首屏：尊重 ?page= 深链，不重置页码 */
  }

  /* ============================ 限时小测 ============================ */
  const quizKey = "iti_quiz_state";
  const quizReports = async () => (await DB.getSetting("quizResults")) || [];
  function savedQuizzes() {
    return readSessions(quizKey).filter(s => typeof s.key === "string" && s.key.startsWith("quiz|") &&
      Number.isFinite(s.left) && s.left >= 0 && s.ids.length <= 50 && new Set(s.ids).size === s.ids.length)
      .map(s => ({ ...s, attempt: s.attempt || s.at || 1 }));
  }
  function saveQuiz(attempt, row, tick = false) {
    const rows = savedQuizzes().filter(s => s.attempt !== attempt);
    if (row) rows.unshift({ ...row, attempt });
    return writeSessions(quizKey, rows, !tick || row.left % 15 === 0);
  }
  function quizSummary(r) {
    const total = r.ids.length;
    const ok = r.ids.filter(id => r.marks[id] === "master").length;
    const bad = r.ids.filter(id => r.marks[id] === "unknown").length;
    const unrated = r.ids.filter(id => !r.marks[id] && r.answers[id]?.trim()).length;
    return { scope: r.scope, total, ok, bad, skipped: total - ok - bad - unrated, unrated,
      score: Math.round(ok / total * 100), duration: r.duration, at: r.at, attempt: r.attempt };
  }
  function showQuizReport(r, again) {
    const { ok, score, duration, total, skipped, unrated, bad } = quizSummary(r);
    const byId = new Map(Services.published().map(item => [item.id, item]));
    const wrong = r.ids.filter(id => r.marks[id] === "unknown" && byId.has(id));
    const counts = new Map();
    for (const id of wrong) {
      const cat = byId.get(id).categoryId;
      if (cat != null) counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    const weakTop = Array.from(counts).sort((a,b) => b[1] - a[1]).slice(0, 3)
      .map(([id, n]) => `${Services.catName(id) || "#" + id} ${n} 题`);
    const result = id => r.marks[id] === "master" ? "已掌握" : r.marks[id] === "unknown" ? "不会" :
      r.answers[id]?.trim() ? "已答未自评" : "未作答";
    const detail = (id, index) => {
      const question = byId.get(id);
      return `<details class="quiz-detail"><summary>${index + 1}. <span class="tag ${r.marks[id] === "master" ? "tag-success" : r.marks[id] ? "tag-danger" : ""}">${result(id)}</span>
          ${question ? U.esc(question.title) : `题目 #${id} 已下架`}</summary>
        <p style="white-space:pre-wrap">${U.esc(r.answers[id]?.trim() || "未填写文字回答")}</p>
        ${question ? `<a href="/question/${id}">查看参考答案</a>` : ""}</details>`;
    };
    setMain(`<div class="breadcrumb"><a href="/quiz">限时小测</a><span class="sep">/</span><span>结果</span></div>
      <h1>掌握率 ${score}%</h1>
      <div class="card" id="quiz-report">
        <div class="pill-row" style="margin:0 0 12px">
          <span class="tag tag-success">已掌握 ${ok}</span><span class="tag tag-danger">不会 ${bad}</span>
          <span class="tag">未作答 ${skipped}</span>${unrated ? `<span class="tag">已答未自评 ${unrated}</span>` : ""}
          <span class="tag">${U.esc(r.scope)}</span><span class="tag">用时 ${mockTime(duration * 1000)}</span>
          <span class="tag">平均 ${Math.round(duration / total)} 秒/题</span>
        </div>
        ${weakTop.length ? `<h2>薄弱方向</h2><div class="pill-row">${weakTop.map(x => `<span class="tag tag-warning">${U.esc(x)}</span>`).join("")}</div>` : ""}
        ${ok === total ? `<p class="secondary">这轮全部标记为已掌握，可以换更高难度继续挑战。</p>` : ""}
        <div class="pill-row" style="margin-top:14px">
          ${wrong.length ? `<a class="btn btn-primary" id="quiz-wrong" href="/practice?scope=quiz&ids=${wrong.join(",")}">${U.icon("refresh")} 重练本场错题 · ${wrong.length}</a>` : ""}
          ${again ? `<button class="btn ${wrong.length ? "" : "btn-primary"}" id="quiz-again">${U.icon("refresh")} 再来一轮</button>` : ""}
          <a class="btn" href="/quiz">小测历史</a><a class="btn" href="/review">去错题重练</a>
        </div>
      </div>
      <div class="section-head"><h2>逐题结果</h2><span class="muted">${U.fmtDate(r.at)}</span></div>
      <div class="card quiz-result">${r.ids.map(detail).join("")}</div>`);
    if (again) $("#quiz-again").onclick = again;
  }
  async function pageQuiz(q) {
    document.title = "限时小测 · IT面试题库";
    const published = Services.published();
    const reports = await quizReports();
    if (q.result) {
      const report = reports.find(r => String(r.attempt) === q.result);
      if (report) return showQuizReport(report);
      U.toast("未找到这场小测的记录", "warn");
      delete q.result;
    }
    const byId = new Map(published.map(item => [item.id, item]));
    const pending = unfinishedSessions(byId).filter(row => row.kind === "quiz");
    const historyItem = (r, i) => {
      const stats = quizSummary(r);
      return `<div class="resume-row">
        <div><span class="record-title">${U.esc(r.scope)} · ${stats.score}%</span>
          <div class="muted">${U.fmtDate(r.at)} · 共 ${stats.total} 题 · 不会 ${stats.bad} 题</div></div>
        <a class="btn btn-sm" href="/quiz?result=${encodeURIComponent(r.attempt)}">复盘</a>
        <button class="icon-btn" data-drop-report="${i}" title="删除记录" aria-label="删除小测记录">${U.icon("trash")}</button>
      </div>`;
    };
    const quizPositions = Services.positions.filter(p => !Services.isHiddenPosition(p) && Services.positionPool(p).length >= 5)
      .slice().sort((a, b) => Services.posFullName(a).localeCompare(Services.posFullName(b), "zh-CN"));
    let pool = [], scopeName = "全库", total = 20, requested = 20, minutes = 30, stateKey = "", saved = null;
    const configure = () => {
      pool = published.slice();
      scopeName = "全库";
      if (q.posid) {
        const pos = Services.getPosition(parseInt(q.posid));
        if (pos) { pool = Services.positionPool(pos); scopeName = Services.posFullName(pos); }
      }
      if (q.cat) {
        const id = parseInt(q.cat);
        const ids = [id].concat(Services.descendantIds(id));
        pool = pool.filter(x => ids.indexOf(x.categoryId) >= 0);
        scopeName = Services.catName(id) || scopeName;
      }
      if (q.diff) pool = pool.filter(x => x.difficulty === q.diff);
      requested = Math.min(50, Math.max(5, parseInt(q.n, 10) || 20));
      total = Math.min(requested, pool.length);
      minutes = Math.max(1, Math.round(total * 1.5));
      stateKey = ["quiz", q.posid || "", q.cat || "", q.diff || "", total].join("|");
      saved = pending.find(s => q.resume ? String(s.attempt) === q.resume : s.key === stateKey);
    };
    configure();

    const renderIntro = () => setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>限时小测</span></div>
      <h1>限时小测</h1>
      <div class="card" style="max-width:760px">
        <div class="grid grid-cols-3" style="margin-bottom:14px">
          <label class="field"><span>目标岗位</span><select id="quiz-pos">
            <option value="">全库随机</option>
            ${quizPositions.map(p => `<option value="${p.id}" ${String(q.posid || "") === String(p.id) ? "selected" : ""}>${U.esc(Services.posFullName(p))}</option>`).join("")}
          </select></label>
          <label class="field"><span>难度</span><select id="quiz-diff">
            ${[["", "全部难度"], ["初级", "初级"], ["中级", "中级"], ["高级", "高级"], ["专家", "专家"]].map(x => `<option value="${x[0]}" ${(q.diff || "") === x[0] ? "selected" : ""}>${x[1]}</option>`).join("")}
          </select></label>
          <label class="field"><span>入卷题数</span><select id="quiz-count">
            ${[...new Set([5, 10, 20, 30, 50, requested])].sort((a,b) => a-b)
              .map(n => `<option value="${n}" ${requested === n ? "selected" : ""}>${n} 题</option>`).join("")}
          </select></label>
        </div>
        <div class="pill-row" style="margin:0 0 12px">
          <span class="tag tag-primary">${U.esc(scopeName)}</span>
          <span class="tag">${pool.length} 题可用</span>
          <span class="tag">${total} 题入卷</span>
          <span class="tag">${minutes} 分钟</span>
        </div>
        <p class="secondary">题目随机抽取。先写下你的答案，再对照参考答案自评「已掌握」或「不会」；结束后错题会自动进入错题重练，学习周报也会记录这轮小测。</p>
        ${pool.length < 5 ? `<div class="note" style="margin-bottom:12px">当前范围可用题目不足 5 道，请更换岗位或难度。</div>` : ""}
        <div class="pill-row">
          ${saved ? `<button class="btn" id="quiz-resume">继续上次（第 ${saved.i + 1}/${saved.ids.length} 题）</button>` : ""}
          <button class="btn btn-primary" id="quiz-start" ${pool.length < 5 ? "disabled" : ""}>${U.icon("play")} ${saved ? "另开一场" : "开始小测"}</button>
          <a class="btn" href="/practice">${U.icon("refresh")} 自由刷题</a>
        </div>
      </div>
      <div style="max-width:760px;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:14px">
        ${sessionList(pending, byId, false, "未完成小测")}
        ${reports.length ? `<section class="card" id="quiz-history">
          <div class="pf-card-head"><h2>小测历史</h2><span class="tag">${reports.length} 场</span></div>
          ${reports.slice(0, 5).map(historyItem).join("")}
          ${reports.length > 5 ? `<details><summary>其余 ${reports.length - 5} 场</summary>${reports.slice(5).map((r,i) => historyItem(r,i+5)).join("")}</details>` : ""}
        </section>` : ""}
      </div>`, () => {
        $$("#unfinished [data-remove]").forEach(b => b.onclick = async () => {
          if (await U.confirm("删除这场小测的进度和未交卷答案？", { danger: true }) &&
              b.isConnected && pending[Number(b.dataset.remove)].remove()) pageQuiz(q);
        });
        $$("[data-drop-report]").forEach(b => b.onclick = async () => {
          if (!await U.confirm("删除本场逐题记录和回答？周报统计、错题和掌握标记会保留。", { danger: true }) || !b.isConnected) return;
          const id = reports[Number(b.dataset.dropReport)].attempt;
          try {
            await DB.db.transaction("rw", DB.db.settings, async () => {
              await DB.setSetting("quizResults", (await quizReports()).filter(r => r.attempt !== id));
            });
            pageQuiz(q);
          } catch (_) { U.toast("删除失败，请重试", "warn"); }
        });
        const onConfig = () => {
          q.posid = $("#quiz-pos").value;
          q.diff = $("#quiz-diff").value;
          q.n = $("#quiz-count").value;
          /* 从分类页带入的范围，在用户主动选岗位后让位给新岗位。 */
          if (q.posid) delete q.cat;
          configure();
          const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v));
          history.replaceState(null, "", "/quiz?" + params.toString().replace(/\+/g, "%20"));
          renderIntro();
        };
        ["#quiz-pos", "#quiz-diff", "#quiz-count"].forEach(id => { $(id).onchange = onConfig; });
        const r = $("#quiz-resume");
        if (r) r.onclick = () => { Stats.recordAction("quiz_resume", scopeName); start(saved); };
        $("#quiz-start").onclick = () => { if (pool.length >= 5) { Stats.recordAction("quiz_start", scopeName); start(); } };
      });

    const start = (resume) => {
      const list = resume
        ? resume.ids.map(id => byId.get(id))
        : pool.slice().sort(() => Math.random() - .5).slice(0, total);
      const [, originalPos, originalCat] = (resume?.key || stateKey).split("|");
      const originalScope = Services.catName(Number(originalCat)) ||
        Services.posFullName(Services.getPosition(Number(originalPos))) || (originalPos || originalCat ? "原题单" : "全库");
      const durationLimit = resume ? Math.round(resume.original.ids.length * 1.5) * 60 : minutes * 60;
      if (resume && resume.original.ids.length !== list.length) {
        U.toast(`题库已更新，合并或跳过 ${resume.original.ids.length - list.length} 题，保留原剩余时间`, "info");
      }
      let i = (resume && resume.i) || 0, timer = null, finishing = false;
      let left = resume ? resume.left : minutes * 60;
      const deadline = Date.now() + left * 1000;
      const answers = (resume && resume.answers) || {};
      const attempt = resume?.attempt || sessionId();
      const marks = (resume && resume.marks) || {};
      const fmt = n => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
      const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
      stopSessionTimer = stopTimer;
      const ids = list.map(x => x.id);
      let editedAt = Date.now();
      const persist = (tick = false) => {
        if (!tick) editedAt = Date.now();
        const progress = { key: stateKey, ids, i, left, answers, marks, at: editedAt };
        return saveQuiz(attempt, resume ? Services.quizDraft(resume, progress) : progress, tick);
      };
      const keywordHint = (it, val) => {
        const words = (it.tags || []).concat(String(it.title || "").split(/[，。,.\s、：:？?！!]+/)).filter(x => x && x.length > 1);
        const hit = words.filter(w => String(val || "").indexOf(w) >= 0).length;
        return hit ? `<span class="tag tag-success">关键词命中 ${hit}</span>` : "";
      };
      const show = () => {
        const it = list[i];
        const ok = list.filter(x => marks[x.id] === "master").length;
        const bad = list.filter(x => marks[x.id] === "unknown").length;
        persist();
        Stats.recordAction("quiz_question", String(it.id));
        setMain(`
          <div class="breadcrumb"><a href="/quiz">限时小测</a><span class="sep">/</span><span>第 ${i + 1}/${list.length} 题</span></div>
          <div class="quiz-head">
            <span class="tag tag-primary">剩余 ${fmt(left)}</span>
            <span class="tag">已掌握 ${ok}</span>
            <span class="tag">不会 ${bad}</span>
            <span class="tag">待自评 ${list.length - ok - bad}</span>
            ${marks[it.id] ? `<span class="tag">本题已选${marks[it.id] === "master" ? "掌握" : "不会"}</span>` : ""}
          </div>
          <div class="card qd-body md"><b class="prompt-title" role="heading" aria-level="2">${U.esc(it.title)}</b><div id="quiz-body">${U.md(it.body || "")}</div></div>
          <label class="field quiz-answer"><span>你的回答</span><textarea id="qans-input" placeholder="先用自己的话说一遍，再看参考答案">${U.esc(answers[it.id] || "")}</textarea></label>
          <div style="margin:12px 0"><button class="btn btn-primary" id="qa">${U.icon("eye")} 显示答案</button><span id="kw-hint"></span></div>
          <div class="qd-answer md" id="qans" style="display:none"></div>
          <div id="qmark" class="pill-row" style="display:none;margin-top:12px">
            <button class="btn btn-success" data-m="ok">${U.icon("check")} 已掌握</button>
            <button class="btn btn-danger" data-m="bad">不会</button>
          </div>
          <div class="quiz-pager pill-row"><button class="btn" id="qprev" ${i ? "" : "disabled"}>上一题</button><button class="btn btn-primary" id="qnext">${i === list.length - 1 ? "交卷" : "下一题 →"}</button></div>`);
        U.highlightAll(main);
        const input = $("#qans-input");
        input.dataset.learningKey = "quizzes:" + attempt;
        if (input) input.oninput = () => {
          answers[it.id] = input.value;
          persist();
          $("#kw-hint").innerHTML = keywordHint(it, input.value);
        };
        bindAnswer(it, $("#qa"), $("#quiz-body"), $("#qans"), $("#qmark"), "quiz:" + attempt);
        $$("#qmark button").forEach(b => b.onclick = () => {
          if (finishing) return;
          marks[it.id] = b.dataset.m === "ok" ? "master" : "unknown";
          next();
        });
        $("#qprev").onclick = () => { if (!finishing && i > 0) { i--; show(); } };
        $("#qnext").onclick = next;
      };
      const next = async () => {
        if (finishing) return;
        if (i < list.length - 1) { i++; show(); }
        else await finish();
      };
      const finish = async () => {
        if (finishing) return;
        finishing = true;
        stopTimer();
        persist();
        const submit = $("#qnext");
        submit.disabled = $("#qans-input").disabled = true;
        const report = { attempt, ids, marks, answers, scope: originalScope, at: Date.now(),
          duration: Math.max(1, durationLimit - left) };
        let duplicate;
        try {
          duplicate = await recordAssessments(marks, Number(originalPos), report);
        } catch (err) {
          if (submit.isConnected) {
            submit.disabled = false;
            submit.textContent = "重新交卷";
            submit.onclick = () => { finishing = false; finish(); };
            U.toast("进度未保存，请重新交卷", "warn");
          }
          return;
        }
        saveQuiz(attempt, null);
        if (!duplicate) Stats.recordQuiz(quizSummary(report));
        if (!submit.isConnected) return;
        const base = location.pathname + location.search;
        history.replaceState(null, "", "/quiz?result=" + encodeURIComponent(attempt));
        showQuizReport(duplicate || report, () => {
          history.replaceState(null, "", base);
          if (pool.length >= 5) start();
          else pageQuiz(q);
        });
      };
      show();
      if (left <= 0) return finish();
      timer = setInterval(() => {
        left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        persist(true);
        const el = document.querySelector(".quiz-head .tag");
        if (el) el.textContent = "剩余 " + fmt(left);
        if (left <= 0) { stopTimer(); U.toast("时间到，小测已结束", "warn"); finish(); }
      }, 1000);
    };
    if (q.resume) {
      const url = new URL(location.href);
      url.searchParams.delete("resume");
      history.replaceState(null, "", url);
      delete q.resume;
      if (saved) return start(saved);
      U.toast("这场小测已结束或题目已变更", "warn");
      configure();
    }
    renderIntro();
  }

  /* ============================ 题目详情页 ============================ */
  function answerSections(text) {
    // 在已净化的 Markdown 块之间分段，保留完整列表、代码、表格和原始复制内容。
    const template = document.createElement("template");
    template.innerHTML = U.md(text);
    const blocks = Array.from(template.content.children);
    if (Array.from(template.content.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) return template.innerHTML;
    const follow = blocks.findIndex(b => b.matches("h1,h2,h3,h4,h5,h6,p,blockquote") &&
      /^(?:常见|面试|常识)?追问(?:点|[：:\s\d]|$)/.test(b.textContent.trim()));
    const details = (title, items) => `<details class="wk-sec" style="font-size:inherit"><summary>${title}</summary>${items.map(b => b.outerHTML).join("")}</details>`;
    const tail = follow > 0 ? details("常见追问", blocks.splice(follow)) : "";
    const first = blocks[0];
    if (!first) return template.innerHTML;
    const headingOnly = first.matches("p") && first.firstElementChild?.matches("strong,b") &&
      first.textContent.trim() === first.firstElementChild.textContent.trim();
    const lead = first.matches("h1,h2,h3,h4,h5,h6") || headingOnly || /[：:]$/.test(first.textContent.trim()) ? 2 : 1;
    const brief = blocks.slice(0, lead);
    const short = brief.map(b => b.textContent).join("").length <= 320 && !brief.some(b => b.matches("pre,table"));
    if (!short) {
      const points = blocks.flatMap(b => Array.from(b.querySelectorAll("li > strong:first-child"), el => el.textContent));
      if (points.length >= 3 && points.length <= 10 && points.every(t => t.length < 32)) {
        return `<h2 class="answer-title">面试要点</h2><p>${U.esc(points.join(" · "))}</p>` + details("详细解析", blocks) + tail;
      }
      return `<h2 class="answer-title">详细解析</h2>` + blocks.map(b => b.outerHTML).join("") + tail;
    }
    return `<h2 class="answer-title">面试简答</h2>` + brief.map(b => b.outerHTML).join("") +
      (blocks.length > lead ? details("详细解析", blocks.slice(lead)) : "") + tail;
  }

  // Links are limited to the published, individually verified question IDs.
  const questionLabRefs=Object.freeze({"85":[["self-attention","Transformer：自注意力的 Q / K / V"]],"86":[["local-rag","RAG：先查资料，再回答"]],"88":[["llm-sft-lora","微调：SFT 与 LoRA 小实验"]],"89":[["embedding-cosine","词向量：余弦相似度"]],"592":[["foundation-overfit","训练集与测试集：过度拟合"]],"594":[["foundation-gradient","梯度下降：模型如何降低误差"]],"785":[["neuron-activation","单神经元：权重如何影响激活"]],"791":[["foundation-classification","分类阈值、漏报与误报"],["eval-metrics","AI 评测：准确率高就一定可靠吗？"]],"792":[["vision-pixels","让机器“看见”：像素、亮度与颜色通道"]],"793":[["foundation-rule-learning","程序规则与学习规则"],["foundation-kmeans","无监督学习：K-means 聚类"],["foundation-reward","强化学习：行动、奖励与Q值"]],"796":[["cnn-filter","CNN：卷积核与池化"]],"973":[["prompt-injection","提示注入与最小权限"]],"1177":[["llm-quant","量化：INT8 / INT4 的真实误差"]],"1180":[["llm-kv","KV Cache：上下文长度与显存"]],"1181":[["support-diagnosis","大模型服务排障：401、429、显存与首Token延迟"]],"1183":[["deployment-queue","部署压测原理：并发、排队与 P95"]],"1265":[["toy-tokenizer","分词：文本怎样成为 Token"],["llm-context","上下文窗口：Token 预算和截断"]],"1266":[["llm-sampling","推理采样：温度 / Top-k / Top-p"]],"1270":[["agent-mcp","Agent 与 MCP：工具怎样被安全调用"]],"2210":[["llm-pretrain","预训练：猜下一个词"]]});
  async function bankWorkbench(host,q,requested){
    const catalog=await bankCatalog().catch(()=>null);
    if(!host.isConnected)return;
    const modes=Object.keys(labModes).map(k=>availablePractice(q,catalog,k)).filter(Boolean);
    if(!modes.length){
      if(!catalog&&requested){
        host.innerHTML='<button class="btn">重新加载练习目录</button>';
        host.firstChild.onclick=()=>bankWorkbench(host,q,requested);
      }
      return;
    }
    const mode = modes.find(m => m.kind === requested) || modes[0];
    host.style.cssText="margin:16px 0;scroll-margin-top:86px";
    host.innerHTML=`<div class="pill-row" style="display:flex;align-items:center;flex-wrap:wrap;gap:8px">
      ${modes.map(({kind,title})=>`<button type="button" class="btn btn-sm" data-practice="${kind}" aria-controls="bank-exercise" aria-expanded="false">${U.icon(kind==="1"?"play":"layers")}${labModes[kind]}${kind==="1"?" · "+U.esc(title):""}</button>`).join("")}
      <a data-practice-list style="margin-left:auto;font-size:14px" href="/questions?lab=${mode.kind}">更多${labModes[mode.kind]} →</a></div><div id="bank-exercise"></div>`;
    const buttons=host.querySelectorAll("[data-practice]"),panel=host.querySelector("#bank-exercise");
    const slots=new Map();
    async function select(btn){
      const kind=btn.dataset.practice,opening=btn.getAttribute("aria-expanded")!=="true";
      for(const b of buttons){
        b.classList.toggle("btn-primary",opening&&b===btn);
        b.setAttribute("aria-expanded",String(opening&&b===btn));
      }
      try{
        const last=JSON.parse(localStorage.getItem("last_question")||"null");
        if(host.isConnected&&last?.id===q.id)localStorage.setItem("last_question",JSON.stringify({...last,lab:opening?kind:"",at:Date.now()}));
      }catch(_){}
      for(const el of slots.values())el.hidden=true;
      if(!opening)return;
      const list = host.querySelector("[data-practice-list]");
      list.href = "/questions?lab=" + kind;
      list.textContent = "更多" + labModes[kind] + " →";
      if(slots.has(kind)){slots.get(kind).hidden=false;return}
      const slot=document.createElement("div");
      slots.set(kind,slot);panel.appendChild(slot);
      slot.addEventListener("iti-attempt",ev=>{
        if(!slot.isConnected||!ev.detail||q._qualityLocal)return;
        try{
          const id=q.id+":"+kind;
          const all=JSON.parse(localStorage.getItem("iti_attempt_v1")||"{}");
          all[id]={passed:!!ev.detail.ok,at:Date.now(),count:(Number(all[id]?.count)||0)+1};
          localStorage.setItem("iti_attempt_v1",JSON.stringify(all));window.Account?.learningChanged();
        }catch(_){}
      });
      slot.style.scrollMarginTop="86px";
      slot.textContent="练习加载中…";
      try{
        if(kind==="1"){
          const [engine,bank]=await Promise.all([U.loadScript("CloudWorkshop","/js/cloud-workshop.js"),U.loadScript("BankLabs","/js/bank-labs.js")]);
          const lab=bank.byId.get(q.id);
          await engine.mount(slot,lab.cloud,lab.cloud?null:lab);
          const title=catalog.models.get(q.id);
          const related=[...catalog.models].filter(([,model])=>model===title).map(([id])=>id);
          const bridge=document.createElement("details");
          bridge.className="wk-sec";
          bridge.innerHTML=`<summary>把实验用到本题${related.length>1?" · "+related.length+" 题共用这一模型":""}</summary><p>${U.esc(q.title)}</p><p>${U.esc((q.body||"").slice(0,240))}</p><p>先预测「${U.esc(title)}」的结果。只改一个条件再运行，对照两次输出，指出哪些观察能支持本题的回答，哪些还需要补充证据。</p><a href="/learn?section=report">查看练习记录</a>`;
          slot.prepend(bridge);
        }else{
          const practice=await U.loadScript("BankPractice","/js/bank-practice.js");
          await practice.mount(slot,q.id,kind==="case"?catalog.pairs[q.id]:null);
        }
      }catch(_){
        slot.innerHTML='<p>当前练习材料未能加载。<button class="btn btn-sm">重试</button></p>';
        slot.querySelector("button").onclick=()=>{slots.delete(kind);slot.remove();btn.setAttribute("aria-expanded","false");select(btn)};
      }
    }
    buttons.forEach(btn=>btn.onclick=()=>select(btn));
    const active=Array.from(buttons).find(b=>b.dataset.practice===requested);
    if(active){
      await select(active);
      if(host.isConnected&&active.getAttribute("aria-expanded")==="true")host.scrollIntoView({block:"start"});
    }
  }
  function questionLabLinks(q){
    const refs=q?.status==="published"&&Object.hasOwn(questionLabRefs,q.id)?questionLabRefs[q.id]:null;
    if(!refs?.length)return "";
    return '<section class="card" data-ai-related><h3>对应 AI 仿真实验</h3><p class="muted">通过可交互实验理解考点，不必运行真实模型。</p><div class="pill-row">'+refs.slice(0,3).map(([id,title])=>'<a class="btn btn-sm" href="/ai?view=lab&amp;experiment='+id+'">'+U.esc(title)+' →</a>').join("")+(refs.length>3?'<a class="btn btn-sm" href="/ai?view=labs">查看全部实验 →</a>':"")+'</div></section>';
  }
  function questionCategoryLinks(q) {
    const links = [], seen = new Set();
    let node = Services.getCategory(q.categoryId);
    while (node && Number.isSafeInteger(node.id) && node.id > 0 && !seen.has(node.id)) {
      seen.add(node.id);
      links.unshift(`<a href="/category?cat=${node.id}">${U.esc(node.name)}</a>`);
      node = Services.getCategory(node.parentId);
    }
    if (!links.length && Array.isArray(q.catPath)) {
      links.push(...q.catPath.map(name => U.esc(name)));
    }
    return links.map(link => link + '<span class="sep">/</span>').join("");
  }
  async function pageQuestionDetail(id, params = {}) {
    const originalUrl = location.href;
    await Cloud.reviewReady;
    if (location.href !== originalUrl) return;
    const validId = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
    const q = validId ? await Services.getQuestion(Number(id)) : null;
    if (!q && validId) {
      const target = Number((await Cloud.getRemovedMap())[id]);
      // 只认已发布的最终目标题，避免错误映射造成循环或占用浏览器后退历史。
      if (Number.isSafeInteger(target) && target > 0 && target !== Number(id) &&
          (await Services.getQuestion(target))?.status === "published") {
        if (location.href !== originalUrl) return;
        const search = location.hash.startsWith("#/") ? new URL(location.hash.slice(1), location.origin).search : location.search;
        history.replaceState(null, "", `/question/${target}${search}`);
        return route();
      }
    }
    if (location.href !== originalUrl) return;
    if (!q) { setMain(`<div class="empty">未找到该题目</div>`); return; }
    if(q._qualityWithdrawn){
      const replacement=q.withdrawnReplacementId; // trusted canonical release ID; avoid local same-ID collision
      if(location.href!==originalUrl)return;
      document.title=q.title+" · IT面试题库";setCanonical("/q/"+q.id);
      setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/questions">面试题库</a><span class="sep">/</span><span>历史题目</span></div>
      <section class="card" data-question-withdrawn><h1>${U.esc(q.title)}</h1><span class="tag tag-warning">已下线 · 暂停练习</span><p>本题不再提供原题内容及参考答案。原题号、已有收藏和学习记录仍然保留。</p>
      <div class="pill-row">${replacement?`<a class="btn btn-primary" href="/q/${replacement}">查看替代题 →</a>`:""}
      <a class="btn" href="/questions">浏览当前题库</a><a class="btn" href="/favorites">我的收藏</a>${Auth.isAdmin()?`<a class="btn" href="/admin/question/${q.id}">后台题目管理</a>`:""}</div></section>`);
      return;
    }
    if(params.daily===dateKey()&&(App.dailyDay!==params.daily||App.dailyGoal!==JSON.stringify(getProfile())))await dailyProgress();
    const daily = params.daily === dateKey() && App.dailyDay === params.daily && App.dailyList.includes(q.id);
    const sourcePos = Services.getPosition(Number(daily ? getProfile().posid : params.roadmap));
    const routeId = sourcePos && Services.matchPosition(q, sourcePos) ? sourcePos.id : undefined;
    const dailyIndex = daily ? App.dailyList.indexOf(q.id) : -1;
    const interview = !daily && !routeId && params.interview === "1" && interviewIds.includes(q.id);
    const isCurrent = () => {
      const route = parseHash();
      return route.parts[0] === "question" && route.parts[1] === id && route.q.daily === params.daily &&
        route.q.roadmap === params.roadmap && route.q.interview === params.interview;
    };
    if (!isCurrent()) return;
    document.title = q.title + " · IT面试题库";   // 详情页 title 用题目标题
    setCanonical("/q/" + q.id);
    await Services.incViews(q.id); // View counters update the corresponding in-memory question; no full reload/index rebuild.
    await Services.addHistory(q.id);   // 必须用数字 id：路由里的字符串 id 写进 IndexedDB 后类型不匹配，读取永远查不到
    Stats.recordView(id);
    try { localStorage.setItem("last_question", JSON.stringify({ id: q.id, title: q.title, daily: daily ? params.daily : "", roadmap: daily ? undefined : routeId, interview, lab:Object.hasOwn(labModes,params.lab)?params.lab:"", at: Date.now() })); } catch (e) {}
    const fav = await Services.isFavorite(q.id);
    const weakInfo = await Services.weakInfo(q.id);
    await Roadmap.load();
    const related = (q.relatedIds || []).map(rid => Services.questions.find(x => x.id === rid&&!x._qualityWithdrawn)).filter(Boolean);
    if (!related.length) related.push(...Services.browsableQuestions().filter(x => x.id !== q.id && x.categoryId === q.categoryId).slice(0, 4));
    const posByName = new Map(Services.positions.map(p => [Services.posFullName(p), p]));
    const posTags = (q.positionNames || []).map((n, i) => {
      const pos = Services.getPosition(q.positionIds?.[i]) || posByName.get(n);
      return pos ? `<a class="tag tag-outline" href="/position/${pos.id}">${U.esc(Services.posFullName(pos))}</a>` : `<a class="tag tag-outline" href="/questions?pos=${encodeURIComponent(n)}">${U.esc(n)}</a>`;
    }).join("");
    const techTags = (q.tags || []).filter(t => t != null && String(t).trim()).map(t => `<span class="tag">${U.esc(t)}</span>`).join("");
    const pathHtml = questionCategoryLinks(q);
    /* 复习时先看到个人批注，再往下看标准答案。 */
    const myNote = await DB.noteGet(q.id);
    if (!isCurrent()) return;
    const noteQuote = (myNote && myNote.text)
      ? `<div class="note-quote"><span class="nq-tag">✍️ 我的批注</span>${U.esc(myNote.text)}</div>`
      : "";
    const sourceUrl = /^https?:\/\//i.test(String(q.source || "").trim()) ? String(q.source).trim() : "";
    const sourceHost = srcHost(q.source);
    /* 翻页行（2026-09-24 评审 P1-9）：原先只有页面最底部一组，刷题时最高频的「下一题」
       要滚过四张相关推荐卡才够得着。现在同一结构出现两次 —— 答案区下方（主链路）+ 页面最底。
       只有第一组带 id：键盘 ←/→ 与移动端滑动手势仍按 getElementById("prev-btn") 找它；
       两组统一用 .js-prev / .js-next 类绑定，避免页面里出现重复 id。 */
    const pagerHtml = (withId) => `
      <div class="qd-pager${withId ? " qd-pager-main" : ""}" style="margin-top:16px">
        <button class="btn js-prev"${withId ? ' id="prev-btn"' : ""}>← 上一题</button>
        <button class="btn js-next"${withId ? ' id="next-btn"' : ""}>下一题 →</button>
      </div>`;
    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span>${pathHtml}<span>#${q.id}</span></div>
      ${daily ? `<a class="tag tag-primary" id="daily-index" href="${dailyOverview}">返回今日题单 · 第 ${dailyIndex + 1}/${App.dailyList.length} 题</a>` :
        interview ? `<a class="tag tag-primary" href="${interviewPath}">返回面试实录 · 第 ${interviewIds.indexOf(q.id) + 1}/${interviewIds.length} 题</a>` :
        routeId ? `<a class="tag tag-primary" href="/roadmap/${routeId}">${U.esc(Services.posFullName(sourcePos))} · 返回学习路线</a>` : ""}
      <div class="qd-head">
        <h1>${U.esc(q.title)}</h1>
        <div class="q-meta" style="margin:10px 0">
          <span class="tag diff-${q.difficulty}">${q.difficulty}</span>
          <span class="tag">${U.esc(q.type)}</span>
          ${q.catName ? `<span class="tag tag-primary">${U.esc(q.catName)}</span>` : ""}
          ${q.years ? `<span class="tag tag-outline">${U.esc(q.years)}</span>` : ""}
          ${MockDepth.rubric(q)?'<a class="tag tag-success" href="/questions?quality=curated">精选实战 · 有专用追问</a>':""}
          ${posTags || techTags ? `<details class="topic-details"><summary>相关标签</summary>
            <div class="q-meta">${posTags}${techTags}</div></details>` : ""}
        </div>
        ${focusQuestions.has(q.id)?`<details class="topic-details" id="focus-practice"><summary>重点练习 · ${coachingIds.has(q.id)?"先答再看口述示范与追问":"用 30 秒和 2 分钟各答一遍"}</summary>
        <p>30 秒 · 用一句话回答“${U.esc(q.title)}”，再说一个成立条件。</p>
        <p>2 分钟 · ${({"故障排查题":"从影响面讲到证据、止损与恢复验证。","系统设计题":"明确容量和延迟要求，再讲核心组件、瓶颈与降级。","编程题":"讲清数据结构、复杂度和边界测试。","场景题":"先列出已知条件和待核实信息，再说决策依据与验收方法。"}[q.type]||"结合一个具体例子说明原理，并指出一个常见误区。")}</p>
        <p>进阶 · 如果最关键的条件变了，结论还成立吗？请给反例。</p><div id="oral-practice"></div><a href="/questions?quality=oral">口述示范题单</a> · <a href="/questions?quality=focus">返回重点题单</a></details>`:""}
        <div class="answer-trust">
          <span>更新：${U.fmtDate(q.updatedAt)}</span>
          ${(q.views || 0) > 0 ? `<span>浏览 ${q.views}</span>` : ""}
          ${(q.favorites || 0) > 0 ? `<span>收藏 ${q.favorites}</span>` : ""}
          <span data-reviewed-source>${sourceUrl
            ? `来源：<a href="${U.esc(sourceUrl)}" target="_blank" rel="noopener nofollow">${U.esc(sourceHost || srcLabel(q.source))} ↗</a>`
            : (srcLabel(q.source) ? `来源：${U.esc(srcLabel(q.source))}` : "")}</span>
          <span data-reviewed-status>${q._qualityPending?"新版待读取":(q.reviewedAt ? `已人工复核 · ${U.fmtDate(q.reviewedAt)}` : "未人工复核")}</span>
        </div>
      </div>
      ${q._qualityLocal?'<p class="muted" data-local-question>本机独立题（不是当前公开题库中该编号的题目）。本机内容及记录保留。</p>':""}
      <div class="qd-body md" id="detail-body">${U.md(q.body)}</div>
      <div class="q-actions">
        <button class="btn btn-primary btn-lg q-actions-main" id="show-answer">${U.icon("eye")} 查看答案</button>
        <div class="q-actions-sub">
          <button class="btn ${fav ? "btn-danger" : ""}" id="fav-btn">${fav ? U.icon("bookmarkFill") + " 取消收藏" : U.icon("bookmark") + " 收藏"}</button>
          <button class="btn ${Roadmap.isMastered(q.id, routeId) ? "btn-success" : ""}" id="master-btn" aria-pressed="${Roadmap.isMastered(q.id, routeId)}">${U.icon("check")} 已掌握</button>
          <button class="btn" id="weak-btn" title="加入错题重练，按记忆曲线安排复习">${U.icon("alert")} 不太会</button>
          <button class="btn" id="q-more-btn" type="button" aria-expanded="false" aria-controls="q-actions-more">更多</button>
          <div class="q-actions-more" id="q-actions-more">
            <button class="btn" id="share-btn" title="分享这道题">${U.icon("link")} 分享</button>
            <button class="btn" id="hit-btn" title="面试时遇到过这道题"></button>
            <button class="btn" id="variant-btn" title="AI 生成同考点变式题，检验你是否真正掌握（不是背答案）">${U.icon("sparkles")} AI 变式</button>
            <button class="btn" id="grade-btn" title="写下你的回答，AI 面试官按评分表打分并给改进版">${U.icon("edit")} AI 改卷</button>
            <button class="btn" id="report-btn" title="提交纠错反馈">${U.icon("alert")} 报错</button>
            ${Auth.isAdmin() ? `<a class="btn btn-sm" href="/admin/question/${q.id}">${U.icon("edit")} 编辑</a>
            <button class="btn btn-sm" id="del-btn">${U.icon("trash")} 删除</button>
            <button class="btn btn-sm btn-ai" id="opt-btn">${U.icon("sparkles")} AI优化</button>` : ""}
          </div>
          ${weakInfo ? `<span class="tag tag-warning" id="weak-status" title="该题在错题重练中，按记忆曲线第 ${weakInfo.box + 1}/8 阶段循环">📅 复习中 · ${Services.reviewDelay(weakInfo.dueAt)}</span>` : ""}
        </div>
      </div>
      <div id="bank-workbench"></div>
      ${questionLabLinks(q)}
      <div class="note-card${myNote && myNote.text ? "" : " is-empty"}" id="note-card">
        <div class="note-head"><b>✍️ 我的批注</b><span class="muted" id="note-saved"></span><span class="note-toggle-hint">点击展开</span></div>
        <textarea id="note-input" placeholder="写下你的思路、踩过的坑、面试时打算怎么讲…（登录后随账号同步）"></textarea>
        <div class="pill-row" style="margin-top:8px">
          <button class="btn btn-primary btn-sm" id="note-save">保存批注</button>
          <button class="btn btn-sm" id="note-clear">清空</button>
        </div>
        <div class="note-tip">仅自己可见 · 不随题库发布上传</div>
      </div>
      <div id="variant-box" style="display:none"></div>
      <div id="grade-box" style="display:none"></div>
      <div class="qd-answer md" id="answer-box" style="display:none">
        <div class="qd-answer-toolbar">
          <button class="btn btn-sm" id="copy-answer" type="button">${U.icon("copy") || ""} 复制答案</button>
          <button class="btn btn-sm" id="copy-question" type="button">${U.icon("copy") || ""} 复制题目</button>
          <span class="spacer"></span>
          <button class="btn btn-sm" id="qd-font-dec" type="button" aria-label="缩小答案字号">A-</button>
          <button class="btn btn-sm" id="qd-font-reset" type="button" aria-label="恢复默认字号">A</button>
          <button class="btn btn-sm" id="qd-font-inc" type="button" aria-label="放大答案字号">A+</button>
        </div>
        ${noteQuote}<div id="detail-answer"></div></div>
      ${pagerHtml(true)}
      <div class="section-head"><h2>相关推荐</h2></div>
      <div class="grid grid-cols-2">${related.map(x => qCard(x)).join("")}</div>
      ${pagerHtml(false)}
    `, () => { U.highlightAll(main); });
    const answerContent = $("#detail-answer");
    const bodyContent = $("#detail-body");
    let revisionLoad;
    const refreshRevision=()=>{
      if(!q._qualityPending)return Promise.resolve(q);
      if(q._qualitySeed){
        bodyContent.innerHTML='<p class="muted">旧离线示例已经校订，请联网进入正式题库获取新版本。</p><a class="btn btn-sm" href="/interview">进入正式题库</a>';
        return Promise.resolve(null);
      }
      if(revisionLoad)return revisionLoad;
      const job=Cloud.ensureQuestionBody(q.id).catch(()=>null).then(full=>{
        if(!bodyContent.isConnected)return null;
        if(!full||!full.answer){
          bodyContent.innerHTML='<p class="muted">本题已校订，暂未读取新版。原学习记录保留；请联网重试。</p><button class="btn btn-sm" data-revision-retry>读取本题新版</button>';
          bodyContent.querySelector("[data-revision-retry]").onclick=refreshRevision;
          return null;
        }
        const fields={answer:full.answer,body:full.body||"",title:full.title||q.title,source:full.source||"",type:full.type||q.type,firstPrinciples:full.firstPrinciples||null,aiScore:full.aiScore||0,reviewedAt:full.reviewedAt||0};
        Object.assign(q,fields,{_qualityPending:false});
        const head=main.querySelector("h1");if(head)head.textContent=q.title;
        bodyContent.innerHTML=U.md(q.body);U.highlightAll(bodyContent);
        const status=main.querySelector("[data-reviewed-status]");if(status)status.textContent="已读取当前发布版";
        const slot=main.querySelector("[data-reviewed-source]");
        if(slot&&/^https?:\/\//i.test(q.source)){
          slot.innerHTML='技术参考：<a href="'+U.esc(q.source)+'" target="_blank" rel="noopener nofollow">'+U.esc(srcHost(q.source)||srcLabel(q.source))+' ↗</a>';
        }
        return q;
      });
      revisionLoad=job;
      job.then(full=>{if(!full&&revisionLoad===job)revisionLoad=null;});
      return job;
    };
    const labHost=$("#bank-workbench");
    if(q._qualityPending)refreshRevision().then(full=>{if(full)bankWorkbench(labHost,full,params.lab)});
    else bankWorkbench(labHost,q,params.lab);
    const loadAnswer = async () => {
      answerContent.textContent = "答案加载中…";
      if (!(q.answer || "").trim()) {
        if(q._qualityLocal){answerContent.textContent="本机题目尚未填写参考答案。不会使用同编号的公开题答案替代。";return;}
        const wasPending=!!q._qualityPending;
        const full = wasPending?await refreshRevision():await Cloud.ensureQuestionBody(q.id).catch(() => null);
        if (!answerContent.isConnected) return;
        if (!full || !(full.answer || "").trim()) {
          answerContent.innerHTML = `<button class="btn btn-sm">答案未加载，重试</button>`;
          answerContent.querySelector("button").onclick = loadAnswer;
          return;
        }
        const fields = { answer: full.answer, body: wasPending?(full.body||""):(q.body || full.body || ""), firstPrinciples: q.firstPrinciples || full.firstPrinciples };
        Object.assign(q, fields);
        bodyContent.innerHTML = U.md(q.body);
        U.highlightAll(bodyContent);
      }
      answerContent.innerHTML = answerQualityPanel(q) + answerSections(q.answer);
      for (const image of answerContent.querySelectorAll('img[src^="/assets/diagrams/"]')) {
        if (image.closest("a, button")) continue;
        const preview = document.createElement("button");
        preview.type = "button";
        preview.className = "diagram-preview";
        preview.title = "放大查看";
        preview.setAttribute("aria-label", "放大查看：" + (image.alt || "题目图解"));
        preview.onclick = () => U.openLightbox(image.src, image.alt);
        image.replaceWith(preview);
        preview.appendChild(image);
      }
      if (ansBox.style.display !== "none") U.highlightAll(answerContent);
    };
    $("#show-answer").onclick = () => {
      const open = ansBox.style.display === "none";
      ansBox.style.display = open ? "block" : "none";
      $("#show-answer").innerHTML = U.icon("eye") + (open ? " 收起答案" : " 查看答案");
      if (open) U.highlightAll(ansBox);
    };
    /* 答案复制 / 字号（20261020）：面试准备时经常要把题目和答案贴到笔记/微信；
       字号只作用于答案区，存本机，刷新后保持。 */
    const ansBox = $("#answer-box");
    loadAnswer();
    const rawAnswer = () => (q.answer || "").trim();
    const focusBox=$("#focus-practice"),oral=$("#oral-practice");
    if(focusBox&&oral){
      async function open(){
        if(!focusBox.open||oral.dataset.started)return;
        oral.dataset.started="1";oral.textContent="准备口述计时…";
        try{
          const api=await U.loadScript("ITIDrills","/js/drills.js");
          if(oral.isConnected)api.oral(oral,q,rawAnswer,coachingIds.has(q.id),mark=>assess(mark));
        }catch(_){
          delete oral.dataset.started;
          oral.innerHTML='<button type="button" class="btn btn-sm">重试加载计时练习</button>';
          oral.firstChild.onclick=open;
        }
      }
      focusBox.ontoggle=open;open();
    }
    const copyAns = $("#copy-answer");
    if (copyAns) copyAns.onclick = async () => {
      const txt = rawAnswer();
      if (!txt) { U.toast("答案还在载入，稍后再试", "info"); return; }
      const ok = await U.copyText(txt);
      U.toast(ok ? "答案已复制（Markdown）" : "复制失败，请手动选中复制", ok ? "success" : "error");
    };
    const copyQ = $("#copy-question");
    if (copyQ) copyQ.onclick = async () => {
      const txt = "# " + (q.title || "") + "\n\n" + (q.body || "") + "\n\n## 答案\n" + (rawAnswer() || "（答案载入中）")
        + "\n\n---\n题目链接：" + location.origin + "/question/" + q.id
        + (q.source ? "\n来源：" + q.source : "");
      const ok = await U.copyText(txt);
      U.toast(ok ? "题目已复制（Markdown）" : "复制失败，请手动选中复制", ok ? "success" : "error");
    };
    const fsKey = "iti_qd_font";
    const applyFs = (v) => {
      const n = Math.max(14, Math.min(20, v || 16));
      if (ansBox) ansBox.style.setProperty("--qd-fs", n + "px");
      try { localStorage.setItem(fsKey, String(n)); } catch (e) {}
    };
    let curFs = 16;
    try { curFs = parseInt(localStorage.getItem(fsKey) || "16", 10) || 16; } catch (e) {}
    applyFs(curFs);
    const fsChange = (d) => { curFs = Math.max(14, Math.min(20, curFs + d)); applyFs(curFs); U.toast("答案字号：" + curFs + "px", "info"); };
    const dec = $("#qd-font-dec"), inc = $("#qd-font-inc"), rst = $("#qd-font-reset");
    if (dec) dec.onclick = () => fsChange(-1);
    if (inc) inc.onclick = () => fsChange(1);
    if (rst) rst.onclick = () => { curFs = 16; applyFs(curFs); U.toast("答案字号已恢复", "info"); };
    const moreBtn = $("#q-more-btn"), moreBox = $("#q-actions-more");
    if (moreBtn && moreBox) moreBtn.onclick = () => {
      const open = moreBox.classList.toggle("open");
      moreBtn.textContent = open ? "收起" : "更多";
      moreBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    /* 批注写入 IndexedDB 后回显到答案顶部。 */
    try {
      const noteEl = $("#note-input");
      if (noteEl) {
        const savedEl = $("#note-saved");
        /* 未填写批注时卡片收成一行虚线占位（.is-empty 由 CSS 折叠），点击展开，
           避免空批注大框紧跟操作区、比答案还抢眼。有内容或聚焦后自动展开。 */
        const noteCard = $("#note-card");
        const expandNote = () => { if (noteCard) noteCard.classList.remove("is-empty"); };
        if (noteCard) {
          noteCard.addEventListener("click", (e) => {
            if (noteCard.classList.contains("is-empty")) { expandNote(); noteEl.focus(); }
          });
        }
        const paintSaved = (t) => { if (savedEl) savedEl.textContent = t ? "已保存 · " + U.fmtDate(t) : "尚未填写"; };
        const syncQuote = (txt) => {
          const box = $("#answer-box");
          if (!box) return;
          const old = box.querySelector(".note-quote");
          if (old) old.remove();
          if (txt) box.insertAdjacentHTML("afterbegin", `<div class="note-quote"><span class="nq-tag">✍️ 我的批注</span>${U.esc(txt)}</div>`);
        };
        noteEl.value = myNote ? myNote.text : "";
        paintSaved(myNote ? myNote.updatedAt : 0);
        /* 已有批注则默认展开；输入时也确保展开 */
        if (myNote && myNote.text) expandNote();
        noteEl.addEventListener("focus", expandNote);
        $("#note-save").onclick = async () => {
          try {
            const r = await DB.noteSet(q.id, noteEl.value);
            paintSaved(r ? r.updatedAt : 0);
            syncQuote(r ? r.text : "");
            if (r && r.text) expandNote();
            U.toast(r ? "批注已保存" : "批注已清空", "success");
          } catch (e) { console.warn("note save error", e); U.toast("批注保存失败", "error"); }
        };
        $("#note-clear").onclick = async () => {
          if (!noteEl.value.trim()) { noteEl.value = ""; paintSaved(0); return; }
          if (!(await U.confirm("清空这道题的批注？内容不可恢复。", { okText: "清空" }))) return;
          try {
            noteEl.value = "";
            await DB.noteSet(q.id, "");
            paintSaved(0); syncQuote("");
            U.toast("批注已清空", "info");
          } catch (e) { console.warn("note clear error", e); }
        };
      }
    } catch (e) { console.warn("note init error", e); }
    const favBtn = $("#fav-btn");
    favBtn.onclick = async () => {
      favBtn.disabled = true;
      try {
        const nowFav = await Services.toggleFavorite(q.id);
        if (!favBtn.isConnected) return;
        favBtn.classList.toggle("btn-danger", nowFav);
        favBtn.innerHTML = nowFav ? U.icon("bookmarkFill") + " 取消收藏" : U.icon("bookmark") + " 收藏";
        U.toast(nowFav ? "已收藏" : "已取消收藏", "success");
      } catch (err) {
        if (favBtn.isConnected) U.toast("收藏状态未保存，请重试", "error");
      } finally { favBtn.disabled = false; }
    };
    const masterBtn = $("#master-btn"), weakBtn = $("#weak-btn");
    let lastMark;
    const assess = async mark => {
      if(mark===lastMark)return true;
      if(masterBtn.disabled||!masterBtn.isConnected||!isCurrent())return false;
      masterBtn.disabled = weakBtn.disabled = true;
      try {
        await recordAssessments({ [q.id]: mark }, routeId);
        lastMark = mark;
        const info = await Services.weakInfo(q.id);
        if (!masterBtn.isConnected) return;
        const ok = mark === "master";
        masterBtn.classList.toggle("btn-success", ok);
        masterBtn.setAttribute("aria-pressed", String(ok));
        weakBtn.classList.toggle("btn-warning", !ok);
        weakBtn.setAttribute("aria-pressed", String(!ok));
        $("#weak-status")?.remove();
        if (info) weakBtn.insertAdjacentHTML("afterend", `<span class="tag tag-warning" id="weak-status">下次复习 · ${Services.reviewDelay(info.dueAt)}</span>`);
        U.toast(ok ? "已记录掌握" : "已加入错题重练", ok ? "success" : "warn");return true;
      } catch (err) { U.toast("自评未保存，请重试", "error"); }
      finally { masterBtn.disabled = weakBtn.disabled = false; }
    };
    masterBtn.onclick = () => assess("master");
    weakBtn.onclick = () => assess("unknown");
    /* 分享：弹窗预览精美卡片图 → 可直接分享到微信；同时提供复制链接（用户主动取消分享时不降级） */
    $("#share-btn").onclick = () => openShareDialog(q);
    /* 「考到过」轻互动（20261005a）：匿名标记这道题在真实面试中被问到过。
       计数存 Cloudflare Worker KV（hit:<id>），每台浏览器每题只记一次（localStorage 去重）。
       拉取失败静默降级为「只显示按钮不显示人数」，绝不影响页面主流程 */
    {
      const hitBtn = $("#hit-btn");
      const hitKey = "iti_hit_" + q.id;
      let hitMarked = false;
      try { hitMarked = localStorage.getItem(hitKey) === "1"; } catch (e) {}
      const renderHit = (n, marked) => {
        hitBtn.innerHTML = (marked ? "🎯 已标记考到过" : "🎯 考到过") + (n ? " · " + n + " 人" : "");
        hitBtn.classList.toggle("btn-hit-marked", marked);
      };
      renderHit(0, hitMarked);
      try {
        const base = (typeof Stats !== "undefined" && Stats.cfApi) ? (Stats.cfApi() || "").replace(/\/+$/, "") : "";
        if (base) {
          fetch(base + "/interviewed?id=" + q.id, { mode: "cors" })
            .then(r => r.json())
            .then(j => { if (j && typeof j.hits === "number") renderHit(j.hits, hitMarked); })
            .catch(() => {});
        }
      } catch (e) {}
      hitBtn.onclick = async () => {
        if (hitMarked) { U.toast("这台设备已经标记过这道题啦，感谢反馈", "info"); return; }
        try { localStorage.setItem(hitKey, "1"); } catch (e) {}
        hitMarked = true;
        const j = typeof Stats !== "undefined" && Stats.cfPost ? await Stats.cfPost("/interviewed", { id: q.id }) : null;
        renderHit((j && j.hits) || 1, true);
        U.toast("已标记「考到过」，感谢反馈 🙏", "success");
      };
    }
    /* 纠错反馈（20261020）：站内提交 + AI 相关性预检 + 反馈进度查询。
       写入 Worker /report → D1 reports；AI 判定与本题无关会直接拒绝并计次，
       登录用户累计 3 次封号（匿名按 IP 限流）。网络失败保留「复制反馈」兜底。 */
    $("#report-btn").onclick = () => {
      const m = U.modal({ title: "报错 / 纠错" });
      m.body.innerHTML = `<p class="muted" style="margin:0 0 10px">题目：<b>#${q.id}</b> ${U.esc(q.title)}</p>
        <label class="field"><span>问题描述</span><textarea id="report-text" placeholder="例如：答案里的 …… 写错了；正确应该是 ……" style="min-height:110px"></textarea></label>
        <label class="field"><span>联系方式（可选）</span><input id="report-contact" type="text" placeholder="微信 / 邮箱，方便我回复你" autocomplete="off"></label>
        <input id="report-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
        <p class="muted" style="font-size:12px;margin:8px 0 0">提交前会由 AI 检查是否与本题相关；无关内容会被拒绝，登录用户累计 3 次将封禁账号（匿名按 IP 限流）。联系方式不会公开。</p>
        <p style="font-size:12px;margin:8px 0 0"><a href="/feedback" id="report-my-feedback">查看我提交过的反馈 →</a></p>`;
      const ta = m.body.querySelector("#report-text");
      const contact = m.body.querySelector("#report-contact");
      const hp = m.body.querySelector("#report-hp");
      const myFb = m.body.querySelector("#report-my-feedback");
      if (myFb) myFb.onclick = (e) => { e.preventDefault(); m.close(); App.go("/feedback"); };
      setTimeout(() => { try { ta.focus(); } catch (e) {} }, 50);
      const reportText = () => "题目：#" + q.id + " " + (q.title || "") + "\n链接：" + location.origin + "/question/" + q.id +
        "\n联系方式：" + ((contact.value || "").trim() || "（未填写）") + "\n问题描述：\n" + ((ta.value || "").trim() || "（未填写）");
      const copy = document.createElement("button");
      copy.className = "btn"; copy.type = "button"; copy.textContent = "复制反馈";
      copy.onclick = async () => {
        const ok = await U.copyText(reportText());
        U.toast(ok ? "反馈内容已复制，可直接发给我" : "复制失败，请手动选中复制", ok ? "success" : "warn");
      };
      const submit = document.createElement("button");
      submit.className = "btn btn-primary"; submit.type = "button"; submit.textContent = "检查并提交";
      const close = document.createElement("button");
      close.className = "btn"; close.type = "button"; close.textContent = "关闭"; close.onclick = () => m.close();
      const saveTicket = (t) => {
        try {
          const a = JSON.parse(localStorage.getItem("iti_feedback_tickets") || "[]");
          a.unshift(t);
          localStorage.setItem("iti_feedback_tickets", JSON.stringify(a.slice(0, 30)));
        } catch (e) {}
      };
      submit.onclick = async () => {
        const detail = (ta.value || "").trim();
        if (detail.length < 5) { U.toast("请把问题描述写清楚（至少 5 个字）", "warn"); try { ta.focus(); } catch (e) {} return; }
        submit.disabled = true; submit.textContent = "AI 检查中…";
        try {
          if (!window.Account || typeof Account.call !== "function") throw new Error("反馈服务还在加载，请稍后重试，或先点「复制反馈」");
          const r = await Account.call("POST", "/report", {
            questionId: q.id, title: q.title || "", categoryName: q.catName || "", detail: detail,
            contact: (contact.value || "").trim(), pageUrl: location.origin + "/question/" + q.id,
            hp: (hp.value || "").trim()
          });
          if (!r || !r.ok) throw new Error((r && r.error) || "提交失败");
          saveTicket({ id: r.id, token: r.token || "", questionId: q.id, title: q.title || "", status: "open", createdAt: Date.now() });
          m.body.innerHTML = `<div style="text-align:center;padding:22px 6px"><div style="font-size:44px;line-height:1">✅</div>
            <h3 style="margin:10px 0 6px">已收到反馈</h3>
            <p class="muted" style="margin:0">编号 <b>#${r.id || "-"}</b>。查询码已保存在本机，可在「我的反馈」查看处理进度。</p>
            ${r.warning ? `<p class="muted" style="margin:8px 0 0;color:var(--c-warning)">${U.esc(r.warning)}</p>` : ""}</div>`;
          m.foot.innerHTML = "";
          const fb = document.createElement("button");
          fb.className = "btn"; fb.type = "button"; fb.textContent = "查看我的反馈"; fb.onclick = () => { m.close(); App.go("/feedback"); };
          const done = document.createElement("button");
          done.className = "btn btn-primary"; done.type = "button"; done.textContent = "关闭"; done.onclick = () => m.close();
          m.foot.appendChild(fb); m.foot.appendChild(done);
        } catch (e) {
          submit.disabled = false; submit.textContent = "检查并提交";
          const msg = (e && e.message) || "提交失败，可先复制反馈";
          if (e && (e.status === 403 || e.status === 429)) {
            m.body.innerHTML = `<div class="empty" style="padding:18px 6px"><div class="em-ic">${U.icon("shield")}</div><h3>暂时无法提交反馈</h3><p class="muted">${U.esc(msg)}</p></div>`;
            m.foot.innerHTML = "";
            const done = document.createElement("button");
            done.className = "btn btn-primary"; done.type = "button"; done.textContent = "关闭"; done.onclick = () => m.close();
            m.foot.appendChild(done);
          } else {
            U.toast(msg, "warn");
          }
        }
      };
      m.foot.appendChild(close); m.foot.appendChild(copy); m.foot.appendChild(submit);
    };

    /* ================= AI 变式训练（20260927e） =================
       把原题内容发给服务端（POST /ai/variant），由 Worker 调 DeepSeek 生成
       3 道同考点变式题（KV 全局缓存，同一道题全站只生成一次）。
       本机逐题自评：「没答上」自动把原题加入错题重练（艾宾浩斯）。
       变式与作答记录只存本机 localStorage，不入正式题库。 */
    const vBox = $("#variant-box");
    $("#variant-btn").onclick = () => {
      if (vBox.style.display === "block") { vBox.style.display = "none"; return; }
      vBox.style.display = "block";
      if (!vBox.dataset.loaded) openVariantPanel();
    };
    function openVariantPanel() {
      vBox.dataset.loaded = "1";
      const stat = vStatsGet(q.id);
      const statLine = (stat.ok || stat.bad) ? `<span class="muted" style="font-size:12px">已练 ${(stat.ok || 0) + (stat.bad || 0)} 题 · 答上 ${stat.ok || 0}</span>` : "";
      vBox.innerHTML = `<div class="card" style="margin-top:12px">
        <div class="section-head" style="margin:0 0 8px"><h2 style="font-size:15px">${U.icon("sparkles")} AI 变式训练</h2>${statLine}</div>
        <div id="v-body"><div class="muted" style="padding:16px 0;text-align:center">正在加载变式题…（首次生成约 10~30 秒，结果全站共享，生成过的题秒开）</div></div>
      </div>`;
      openVariantChallenge(vBox.querySelector("#v-body"), q, {
        onAssess(good) {
          if (good) return;
          assess("unknown");
        },
      });
    }

    /* ================= AI 改卷（20260927g） =================
       写下自己的回答 → 服务端 DeepSeek 以面试官视角按
       正确性/完整性/表达打分 → 分数+总评+缺失点+改进版。
       作答与评分只存本机 localStorage，不入题库。 */
    const gBox = $("#grade-box");
    const G_HIST_KEY = "grade_hist_v1"; // retained unchanged; old records have no verified owner/version.
    const gHistKey=id=>{const owner=window.Account?.getUser()?.id;return owner==null?null:"iti_grade_history_v2:"+encodeURIComponent(String(owner))+":"+id;};
    const gHistGet=id=>{try{const k=gHistKey(id);return k?JSON.parse(localStorage.getItem(k)||"null"):null;}catch(_){return null;}};
    const gHistSet=(id,rec)=>{try{const k=gHistKey(id);if(k)localStorage.setItem(k,JSON.stringify(rec));}catch(_){}};
    const gLegacyGet=id=>{try{return window.Account?.isLoggedIn()&&Account.learningActive()?JSON.parse(localStorage.getItem(G_HIST_KEY)||"{}")[id]||null:null;}catch(_){return null;}};
    const gVerdictTag = v => v === "优秀" ? '<span class="tag tag-success">优秀</span>'
      : v === "合格" ? '<span class="tag tag-warning">合格</span>'
      : '<span class="tag" style="color:#dc2626;border-color:#dc2626">不合格</span>';
    $("#grade-btn").onclick = () => {
      if (gBox.style.display === "block") { gBox.style.display = "none"; return; }
      gBox.style.display = "block";
      if (!gBox.dataset.loaded) openGradePanel();
    };
    function openGradePanel() {
      gBox.dataset.loaded = "1";
      const hist = gHistGet(q.id);
      if(aiLocalOnly(q)){gBox.innerHTML='<p class="muted">本机独立题或已下线题不发送正式公开题 AI。旧学习记录保留。</p>';return;}
      const oldHist=gLegacyGet(q.id);
      const histLine = hist ? `<span class="muted" style="font-size:12px">历史评分（生成时版本 ${U.esc(hist.release||"未知")}）：${U.esc(String(hist.score))} 分 · ${gVerdictTag(hist.verdict)} · ${new Date(hist.at).toLocaleDateString()}</span>` : (oldHist?`<span class="muted">旧版历史评分（非新版评分）：${U.esc(String(oldHist.score))} 分</span>`:"");
      gBox.innerHTML = `<div class="card" style="margin-top:12px">
        <div class="section-head" style="margin:0 0 8px"><h2 style="font-size:15px">✍️ AI 改卷</h2>${histLine}</div>
        <div class="muted" style="font-size:12px;margin-bottom:8px">不看标准答案，用自己的话写下回答（面试口述就写提纲+关键词），AI 面试官从<b>正确性 / 完整性 / 表达</b>三维度打分，指出缺失点并给改进版。每天 20 次。</div>
        <textarea id="grade-input" rows="6" placeholder="在这里作答…（10 字以上）" style="width:100%;box-sizing:border-box;border:1px solid var(--c-border,#e2e8f0);border-radius:8px;padding:10px;font:inherit;resize:vertical">${(hist?.my||oldHist?.my)?U.esc(hist?.my||oldHist?.my):""}</textarea>
        <div class="pill-row" style="margin-top:8px">
          <button class="btn btn-primary btn-sm" id="grade-go">交卷评分</button>
          <span class="muted" style="font-size:12px">需登录 · 主动提交至现有 AI 服务；同版本评分按账号隔离缓存，请勿填写敏感资料</span>
        </div>
        <div id="grade-res"></div>
      </div>`;
      $("#grade-go").onclick = async () => {
        const btn = $("#grade-go"), res = $("#grade-res");
        const my = $("#grade-input").value.trim();
        if (my.length < 10) { U.toast("再写多一点（至少 10 个字），太短评不出东西", "warn"); return; }
        btn.disabled = true; btn.textContent = "AI 评卷中…（约 10~30 秒）";
        res.innerHTML = "";
        try {
          const j = await versionedAI("grade",q,my);
          if(!res.isConnected)return;
          if (!j || typeof j.score !== "number") {
            res.innerHTML = `<div class="muted" style="padding:8px 0">${U.esc((j && j.error) || "评分结果异常，请重试")}</div>`;
            btn.disabled = false; btn.textContent = "交卷评分"; return;
          }
          renderGradeResult(res, j);
          gHistSet(q.id,{at:Date.now(),my,score:j.score,verdict:j.verdict,release:j.revisionProof.payload.meta.profile.release});
          await recordCompletions([q.id]);
          btn.disabled = false; btn.textContent = "改一改，重新交卷";
        } catch (e) {
          btn.disabled = false; btn.textContent = "交卷评分";
          if (e && e.status === 401) res.innerHTML = `<div style="padding:10px 0;line-height:2">AI 改卷为<b>登录用户免费功能</b>。<br><a class="btn btn-primary" href="/account">登录 / 注册后使用 →</a></div>`;
          else res.innerHTML = `<div class="muted" style="padding:8px 0">${U.esc((e && e.message) || "评分失败，请稍后重试")}</div>`;
        }
      };
    }
    function renderGradeResult(res, j) {
      const dim = (name, v) => `<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span class="muted" style="font-size:12px;width:48px">${name}</span><div style="flex:1;height:8px;background:var(--c-border,#e2e8f0);border-radius:4px;overflow:hidden"><div style="width:${Math.max(0, Math.min(100, v))}%;height:100%;background:${v >= 80 ? "var(--c-ok,#16a34a)" : v >= 60 ? "#f59e0b" : "#ef4444"}"></div></div><span style="font-size:12px;width:32px;text-align:right">${v}</span></div>`;
      const d = j.dims || {};
      res.innerHTML = `<div style="border-top:1px dashed var(--c-border,#e2e8f0);margin-top:12px;padding-top:12px">
        <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
          <b style="font-size:30px">${j.score}<span class="muted" style="font-size:14px"> / 100</span></b>
          ${gVerdictTag(j.verdict)}
          <span class="muted" style="font-size:12px">${j.offline?"离线 · 本机同版本已核验评分":j.cached?"同版本、同账号、同回答已核验复用":"当前正式题库 · AI 已核验回执"}</span>
        </div>
        <div style="margin-top:8px">${dim("正确性", d.correct || 0)}${dim("完整性", d.complete || 0)}${dim("表达", d.clarity || 0)}</div>
        ${j.comment ? `<div style="margin-top:10px;line-height:1.8">${U.esc(j.comment)}</div>` : ""}
        ${j.missing && j.missing.length ? `<div style="margin-top:10px"><b style="font-size:13px">缺失 / 加分点</b><ul style="margin:6px 0 0;padding-left:18px;line-height:1.8">${j.missing.map(m => `<li>${U.esc(m)}</li>`).join("")}</ul></div>` : ""}
        ${j.improved ? `<div style="margin-top:10px"><b style="font-size:13px">参考改进版</b><div class="md" style="margin-top:6px">${U.md(j.improved)}</div></div>` : ""}
        <div class="muted" style="font-size:12px;margin-top:8px">评语仅代表 AI 视角，以标准答案为准 · 改完可以再交一次看分数变化</div>
      </div>`;
      U.highlightAll(res);
    }

    /* 分享弹窗：生成题目卡片预览，支持「分享/保存图片」与「复制链接」 */
    async function openShareDialog(q) {
      if(q._qualityLocal||q._qualitySeed){U.toast("本机独立或旧示例题不作为当前正式公开题分享。","warn");return;}
      if(q._qualityPending){
        const m=U.modal({title:"分享新版题目链接",closable:true}),url=location.origin+"/q/"+q.id;
        m.body.innerHTML='<p class="muted">本题已校订，当前尚未读取新版；可直接分享已发布的线上题目链接，暂不生成卡片。</p><input readonly value="'+U.esc(url)+'" style="width:100%"><button class="btn btn-primary" data-copy-revised-link>复制链接</button>';
        m.body.querySelector("[data-copy-revised-link]").onclick=async()=>{if(await U.copyText(url))U.toast("链接已复制","success");};
        return;
      }
      /* 分享前先确认线上题号（2026-10-19）：
         编辑端本地可能有「同标题但 id 不同」的旧题/重复题，直接拿 q.id 会生成
         q/1815 这类线上不存在的链接，卡片标题与打开的页面自然对不上。
         优先查 manifest：当前 id 存在就用它；不存在则按归一化标题匹配线上同名题；
         manifest 不可用时退回本地「同标题、已发布、id 更小」的候选。 */
      let shareId = Number(q.id);
      let publicKnown = null;
      try {
        const idx = await Cloud.fetchManifestIndex({ timeout: 4000 });
        if (idx) {
          if (idx[shareId]) publicKnown = true;
          else {
            const key = normTitleKey(q.title);
            const hit = Object.values(idx).find(x => normTitleKey(x.title) === key);
            if (hit) { shareId = Number(hit.id); publicKnown = true; }
            else publicKnown = false;
          }
        }
      } catch (e) {}
      if (publicKnown == null) {
        const key = normTitleKey(q.title);
        const dup = (Services.questions || [])
          .filter(x => Number(x.id) !== Number(q.id) && x.status === "published" && normTitleKey(x.title) === key)
          .sort((a, b) => a.id - b.id)[0];
        if (dup) shareId = Number(dup.id);
      }
      /* 卡片用「线上对应题」的内容，保证图片里的标题/答案与打开的页面一致 */
      const cardQ = (shareId !== Number(q.id) ? (Services.questions.find(x => Number(x.id) === shareId) || q) : q);
      const url = location.origin + "/q/" + shareId;
      const m = U.modal({ title: "分享这道题", closable: true });
      const linkNote = shareId !== Number(q.id)
        ? `<div class="note" style="font-size:12px;margin-top:6px;text-align:center">已匹配线上第 <b>#${shareId}</b> 题，分享链接按线上题号生成</div>`
        : (publicKnown === false
          ? `<div class="note" style="font-size:12px;margin-top:6px;text-align:center;color:#b45309">⚠️ 当前线上题库找不到这道题，分享页可能打不开；请先在管理端发布/同步</div>`
          : "");
      m.body.innerHTML = `<div id="sc-preview" class="muted" style="text-align:center;padding:30px 0">正在生成卡片…</div>
        ${linkNote}
        <div id="sc-qr-wrap" style="display:none;align-items:center;justify-content:center;gap:10px;margin:12px auto 0;padding:10px;border:1px solid var(--border);border-radius:10px;width:max-content;max-width:100%">
          <div id="sc-qr" aria-label="题目分享二维码"></div>
          <div style="font-size:12px;color:var(--muted);line-height:1.7;max-width:150px">扫码在手机上打开这道题<br><span style="font-size:11px">微信扫一扫 / 手机相机</span></div>
        </div>
        <div class="muted" style="font-size:12px;margin-top:10px;text-align:center">手机上点「分享图片」可直接发到微信；电脑推荐「复制图片」后到微信聊天框 Ctrl+V 粘贴发送</div>`;
      /* 分享二维码（20261022）：本地 vendor/qrcode.min.js，不依赖外部二维码服务 */
      (async () => {
        try {
          await U.loadScript("QRCode", "/vendor/qrcode.min.js");
          const qrBox = m.body.querySelector("#sc-qr");
          const wrap = m.body.querySelector("#sc-qr-wrap");
          if (qrBox && wrap && window.QRCode) {
            new QRCode(qrBox, { text: url, width: 112, height: 112, colorDark: "#0f172a", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
            wrap.style.display = "flex";
          }
        } catch (e) { /* 二维码加载失败不影响图片/链接分享 */ }
      })();
      const btnShare = document.createElement("button");
      btnShare.className = "btn btn-primary"; btnShare.textContent = "分享图片"; btnShare.disabled = true;
      const btnSave = document.createElement("button");
      btnSave.className = "btn"; btnSave.textContent = "保存图片"; btnSave.disabled = true;
      const btnCopy = document.createElement("button");
      btnCopy.className = "btn"; btnCopy.textContent = "复制链接";
      /* 微信内置浏览器：navigator.share 文件分享不可用、a[download] 也不可靠；
         正确姿势是长按预览大图 →「发送给朋友/保存图片」，全屏大图点击可关闭 */
      /* 微信内置浏览器：手机端 navigator.share 文件分享不可用、a[download] 也不可靠，
         走「点图放大 → 长按发送给朋友」专属路径；电脑微信（WindowsWechat）按普通桌面处理 */
      const isWx = /MicroMessenger/i.test(navigator.userAgent);
      const isWxMobile = isWx && /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent);
      if (isWxMobile) {
        btnSave.style.display = "none"; btnShare.style.display = "none";
      }
      /* 电脑端最顺滑路径：卡片图进剪贴板，微信聊天框 Ctrl+V 直接粘贴发送 */
      const canClipboardImg = !!(navigator.clipboard && window.ClipboardItem);
      const btnCopyImg = document.createElement("button");
      btnCopyImg.className = "btn"; btnCopyImg.textContent = "复制图片"; btnCopyImg.disabled = true;
      if (!canClipboardImg || isWxMobile) btnCopyImg.style.display = "none";
      m.foot.appendChild(btnCopy);
      m.foot.appendChild(btnCopyImg);
      m.foot.appendChild(btnSave);
      m.foot.appendChild(btnShare);

      btnCopy.onclick = async () => {
        const ok = await U.copyText(url);
        U.toast(ok ? "链接已复制，粘贴即可分享给朋友" : "复制失败，请手动复制地址栏链接", ok ? "success" : "error");
      };

      btnCopyImg.onclick = async () => {
        if (!file) return;
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": file })]);
          U.toast("卡片图已复制，到微信聊天框 Ctrl+V 粘贴即可发送", "success");
        } catch (e) {
          U.toast("复制图片被浏览器拦截，请改用「保存图片」后发送", "error");
        }
      };
      let file = null;
      try {
        const { canvas } = await window.ShareCard.render(cardQ, url);
        const box = m.body.querySelector("#sc-preview");
        box.innerHTML = "";
        const img = document.createElement("img");
        img.src = canvas.toDataURL("image/png");
        img.alt = "题目分享卡片预览";
        img.style.cssText = "width:100%;max-width:300px;border-radius:12px;box-shadow:0 8px 24px rgba(15,23,42,.18)";
        box.appendChild(img);
        file = await window.ShareCard.toFile(canvas, "IT面试题库-" + (cardQ.title || "题目").slice(0, 20) + ".png");
        if (isWxMobile) {
          /* 微信环境：点击预览图放大为全屏图（长按即可发送给朋友/保存到相册） */
          const hint = document.createElement("div");
          hint.className = "muted"; hint.style.cssText = "font-size:13px;margin-top:6px;text-align:center";
          hint.textContent = "👆 点击图片放大后，长按选择「发送给朋友」直接分享到微信";
          box.appendChild(hint);
          img.style.cursor = "zoom-in";
          img.onclick = () => {
            const ov = document.createElement("div");
            ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.92);z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:16px;cursor:zoom-out";
            const big = document.createElement("img");
            big.src = img.src;
            big.style.cssText = "max-width:94vw;max-height:82vh;border-radius:12px";
            const tip = document.createElement("div");
            tip.style.cssText = "color:#e2e8f0;font-size:14px;margin-top:12px;text-align:center";
            tip.innerHTML = "长按图片 → <b>发送给朋友</b> 或 <b>保存图片</b><br><span style='font-size:12px;opacity:.75'>点击任意处关闭</span>";
            ov.appendChild(big); ov.appendChild(tip);
            ov.onclick = () => ov.remove();
            document.body.appendChild(ov);
          };
        } else {
          btnSave.disabled = false; btnShare.disabled = false;
          if (canClipboardImg) btnCopyImg.disabled = false;
        }
      } catch (e) {
        m.body.querySelector("#sc-preview").innerHTML = `<div class="muted">卡片生成失败，可直接复制链接分享。</div>`;
      }

      btnSave.onclick = () => {
        if (!file) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file); a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        U.toast("图片已保存", "success");
      };
      btnShare.onclick = async () => {
        if (!file) return;
        const payload = { files: [file], title: cardQ.title + " · IT面试题库", text: cardQ.title };
        if (navigator.canShare && navigator.canShare(payload)) {
          try { await navigator.share(payload); return; }
          catch (e) {
            if (e && e.name === "AbortError") return;   // 用户主动取消不算失败
            /* 系统分享不可用（如电脑上没有微信分享目标）→ 降级为保存，绝不空手而归 */
            btnSave.click();
            U.toast("系统分享不可用，已保存卡片图片，可直接发送给微信朋友", "info");
          }
        }
        // 不支持文件分享（多数桌面浏览器）→ 降级为保存
        btnSave.click();
      };
    }
    if (Auth.isAdmin()) {
      $("#del-btn").onclick = async () => {
        if (await U.confirm("确定删除该题？此操作不可逆。", { danger: true, okText: "删除" })) {
          const removed=await Services.deleteQuestion(q.id); U.toast(removed?.soft?"本机已标记待手动确认下线":"已删除本机草稿", "success"); App.go("/questions");
        }
      };
      $("#opt-btn").onclick = () => openOptimizeModal(q);
    }
    const publishedIds = interview && new Set(Services.published().map(item => item.id));
    const siblings = daily ? App.dailyList : routeId ? Roadmap.build(sourcePos).weeks.flatMap(w => w.ids) :
      interview ? interviewIds.filter(id => publishedIds.has(id)) :
      Services.browsableQuestions().filter(x => x.categoryId === q.categoryId).map(x => x.id).sort((a, b) => a - b);
    const sibIdx = siblings.indexOf(q.id);
    if (sibIdx >= 0 && (daily || interview || siblings.length > 1)) {
      /* 消费方是**两组**翻页（答案区下方 + 页面最底），所以按类遍历绑定，
         不能再用 $("#next-btn").onclick —— 那样只有第一组生效。 */
      const saveQdScroll = () => { try { sessionStorage.setItem("qd_scroll_" + q.id, String(window.scrollY)); } catch (e) {} };
      const go = delta => {
        saveQdScroll();
        const i = sibIdx + delta;
        if (daily) App.go(siblings[i] && dateKey() === params.daily ? dailyLink(siblings[i]) : dailyOverview);
        else if (interview) App.go(siblings[i] ? `/question/${siblings[i]}?interview=1` : interviewPath);
        else if (routeId) App.go(siblings[i] ? `/question/${siblings[i]}?roadmap=${routeId}` : `/roadmap/${routeId}`);
        else App.go("/question/" + siblings[(i + siblings.length) % siblings.length]);
      };
      $$(".qd-pager .js-next").forEach(b => {
        if (daily && sibIdx === siblings.length - 1) b.textContent = "返回今日题单";
        else if (interview && sibIdx === siblings.length - 1) b.textContent = "返回面试实录";
        else if (routeId && sibIdx === siblings.length - 1) b.textContent = "返回学习路线";
        b.onclick = () => go(1);
      });
      $$(".qd-pager .js-prev").forEach(b => {
        b.disabled = (daily || interview || !!routeId) && !sibIdx;
        b.onclick = () => go(-1);
      });
      /* 空闲时预取下一题的答案分片：点「下一题」时少等一次网络（20261020） */
      try {
        const nextId = daily || interview || routeId ? siblings[sibIdx + 1] : siblings[(sibIdx + 1) % siblings.length];
        if (nextId && nextId !== q.id && window.Cloud && Cloud.ensureQuestionBody) {
          const prefetch = () => Cloud.ensureQuestionBody(nextId).catch(() => {});
          if ("requestIdleCallback" in window) window.requestIdleCallback(prefetch, { timeout: 3000 });
          else setTimeout(prefetch, 1500);
        }
      } catch (e) {}
    } else {
      /* 该题没有同分类邻居：两组翻页一起藏（原来只处理了带 id 的那一组） */
      $$(".qd-pager").forEach(el => { el.style.display = "none"; });
    }
    /* 从同组上一题/下一题返回时恢复滚动位置（只恢复一次，恢复后删除） */
    try {
      const sk = "qd_scroll_" + q.id;
      const savedY = sessionStorage.getItem(sk);
      if (savedY != null) {
        sessionStorage.removeItem(sk);
        const y = parseInt(savedY, 10) || 0;
        setTimeout(() => { try { window.scrollTo(0, y); } catch (e) {} }, 30);
      }
    } catch (e) {}
    setPageKeys(e => {
      if (typingInField(e)) return;
      if (document.querySelector("#modal-root .modal-mask, #modal-root .modal, #lightbox[open]") || e.target.closest(".diagram-preview")) return;
      if (e.key === "ArrowLeft" && $("#prev-btn").style.display !== "none") { $("#prev-btn").click(); }
      else if (e.key === "ArrowRight" && $("#next-btn").style.display !== "none") { $("#next-btn").click(); }
      else if (e.key === " " || e.code === "Space") { e.preventDefault(); $("#show-answer").click(); }
      else if (e.key === "s" || e.key === "S") { $("#fav-btn").click(); }
    });
  }

  /* ==================== AI 变式共享层（详情页训练 + 复习闯关共用，20260927f） ====================
     本机缓存/统计与 /ai/variant 请求收敛到这里，两个入口复用同一份代码与同一份缓存。 */
  const V_STAT_KEY = "variant_stats_v1"; // historical self-assessment counters remain intact.
  let revisionAIClient=null;
  function versionedAI(kind,q,my){
    if(!revisionAIClient)revisionAIClient=AIRevisionClient.createClient({account:()=>window.Account,trust:window.IAITrust,
      storage:localStorage,question:async id=>{
        const current=await Services.getQuestion(id);
        return current?.answer&&!current._qualityPending?current:await Cloud.ensureQuestionBody(id);
      }});
    return revisionAIClient.run(kind,q,my);
  }
  const aiLocalOnly=q=>!!(q?._qualityWithdrawn||q?.status==="offline"||q?._qualityLocal||q?._qualityImported||q?._qualityAdminDraft||q?._qualitySeed);
  function vStatsGet(id) {
    try { const s = JSON.parse(localStorage.getItem(V_STAT_KEY) || "{}")[id]; return s || { ok: 0, bad: 0 }; }
    catch (e) { return { ok: 0, bad: 0 }; }
  }
  function vStatsAdd(id, ok) {
    try {
      const all = JSON.parse(localStorage.getItem(V_STAT_KEY) || "{}");
      const s = all[id] || { ok: 0, bad: 0 };
      ok ? s.ok++ : s.bad++; s.at = Date.now();
      all[id] = s;
      localStorage.setItem(V_STAT_KEY, JSON.stringify(all));
    } catch (e) {}
  }
  /* 打开变式面板：登录检查 → 取本机缓存 → 调 /ai/variant → 渲染。
     opts.onAssess(good) 逐题自评回调；opts.tagFor(good) 自定义结果标签；
     opts.footer 自定义底部说明；opts.onReady(total) 渲染完成（闯关计总数）；
     opts.loginAlt 未登录/失败时的兜底提示。 */
  function openVariantChallenge(vBody, q, opts = {}) {
    if(aiLocalOnly(q)){vBody.textContent="本机独立题或已下线题不发送正式公开题 AI；原学习记录保留。";return;}
    const loginHint = () => {
      vBody.innerHTML = `<div style="padding:14px 0;line-height:2">AI 变式为<b>登录用户免费功能</b>（防滥用限额，每天可生成 20 题）。<br>
        <a class="btn btn-primary" href="/account" style="margin-top:6px">登录 / 注册后使用 →</a>${opts.loginAlt || ""}</div>`;
    };
    const retryHint = (msg) => {
      vBody.innerHTML = `<div class="muted" style="padding:12px 0">${U.esc(msg || "加载失败，请稍后重试")}<div style="margin-top:10px"><button class="btn btn-sm" id="v-retry">重试</button></div>${opts.loginAlt || ""}</div>`;
      const r = vBody.querySelector("#v-retry");
      if (r) r.onclick = () => start();
    };
    const start = () => {
      if (!(window.Account && Account.isLoggedIn())) { loginHint(); return; }
      vBody.innerHTML = `<div class="muted" style="padding:16px 0;text-align:center">${opts.loadingMsg || "正在加载变式题…（首次生成约 10~30 秒，结果全站共享，生成过的题秒开）"}</div>`;
      (async () => {
        try {
          const j = await versionedAI("variant",q);
          if(!vBody.isConnected)return;
          if (!j || !Array.isArray(j.variants) || !j.variants.length) { retryHint((j && j.error) || "未生成出有效变式"); return; }
          renderVariantItems(vBody, q, j.variants, opts);
          const notice=document.createElement("p");notice.className="muted";
          notice.textContent=j.offline?"离线 · 本机同版本已核验变式":(j.cached?"已核验 · 同版本AI变式复用":"已核验 · 当前正式题库AI变式");
          vBody.prepend(notice);
        } catch (e) {
          if (e && e.status === 401) loginHint();
          else retryHint(e && e.message);
        }
      })();
    };
    start();
  }
  function renderVariantItems(vBody, q, list, opts = {}) {
    vBody.innerHTML = list.map((v, i) => `
      <div class="v-item" style="border:1px solid var(--c-border,#e2e8f0);border-radius:10px;padding:12px 14px;margin-top:10px">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="tag tag-primary">变式 ${i + 1}</span>
          ${v.focus ? `<span class="tag tag-outline">${U.esc(v.focus)}</span>` : ""}
        </div>
        <div style="margin:8px 0;font-weight:600;line-height:1.7">${U.esc(v.title)}</div>
        <div class="pill-row">
          <button class="btn btn-sm v-show">${U.icon("eye")} 看参考答案</button>
          <button class="btn btn-sm btn-primary v-ok">${U.icon("check")} 答上了</button>
          <button class="btn btn-sm v-bad">${U.icon("alert")} 没答上</button>
        </div>
        <div class="v-answer md" style="display:none;margin-top:8px;border-top:1px dashed var(--c-border,#e2e8f0);padding-top:8px">${U.md(v.answer)}</div>
      </div>`).join("")
      + (opts.footer || `<div class="muted" style="font-size:12px;margin-top:8px">先自己答再看答案 · 自评只存本机 · 「没答上」会把原题加入错题重练</div>`);
    if (opts.onReady) opts.onReady(list.length);
    const items = vBody.querySelectorAll(".v-item");
    list.forEach((v, i) => {
      const item = items[i];
      if (!item) return;
      const showBtn = item.querySelector(".v-show"), ansBox = item.querySelector(".v-answer");
      showBtn.onclick = () => {
        ansBox.style.display = ansBox.style.display === "none" ? "block" : "none";
        U.highlightAll(ansBox);
      };
      const okBtn = item.querySelector(".v-ok"), badBtn = item.querySelector(".v-bad");
      const done = (good) => {
        okBtn.disabled = true; badBtn.disabled = true;
        item.querySelector(".pill-row").insertAdjacentHTML("afterbegin",
          opts.tagFor ? opts.tagFor(good) : (good ? '<span class="tag tag-success">✓ 这题算是真会了</span>' : '<span class="tag tag-warning">已记入错题重练</span>'));
        vStatsAdd(q.id, good);
        if (opts.onAssess) opts.onAssess(good, item);
      };
      okBtn.onclick = () => done(true);
      badBtn.onclick = () => done(false);
    });
  }

  /* ============================ 错题重练（艾宾浩斯记忆曲线） ============================ */
  /* —— 复习打卡（20261005a）：每次点「会了」（含 AI 闯关成功）记 1 次今日复习完成，
     连续打卡天数由 review_days 日期表推导。localStorage 存储即可——打卡是轻量激励，
     不值得为它加一张 IndexedDB 表；换设备丢失也不影响复习调度本身。 —— */
  function reviewStats() {
    let days = [];
    try { days = JSON.parse(learningValue("review_days") || "[]"); } catch (e) {}
    const has = new Set(days);
    let streak = 0;
    const d = new Date();
    if (!has.has(dateKey(d))) d.setDate(d.getDate() - 1);
    while (has.has(dateKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    let done = 0;
    try { done = parseInt(learningValue("review_done_" + dateKey())) || 0; } catch (e) {}
    return { streak, done };
  }
  function markReviewDone() {
    const today = dateKey();
    try {
      const n = (parseInt(learningValue("review_done_" + today)) || 0) + 1;
      saveLearningValue("review_done_" + today, String(n), "今日复习次数");
      let days = [];
      try { days = JSON.parse(learningValue("review_days") || "[]"); } catch (e) {}
      if (days.indexOf(today) < 0) { days.push(today); saveLearningValue("review_days", JSON.stringify(days.slice(-400)), "复习打卡"); }
    } catch (e) { U.toast("复习打卡未保存，请检查浏览器存储", "warn"); }
    return reviewStats();
  }

  async function pageReview() {
    document.title = "错题重练 · IT面试题库";
    if (stopSessionTimer) { stopSessionTimer(); stopSessionTimer = null; }
    const { due, upcoming } = await Services.weakList();
    if (parseHash().path !== "/review") return;
    App.reviewDue = due.length;
    renderSidebar(parseHash());
    // 一道题今天可能复习多次，进度分母包含已完成、当前到期及稍后的次数。
    const rv0 = reviewStats();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const later = upcoming.filter(w => w.dueAt < midnight.getTime()).length;
    const dueTotal = due.length + later + rv0.done;
    const fmtTime = ts => { const d = new Date(ts); return (dateKey(d) === dateKey() ? "今天" : (d.getMonth() + 1) + "/" + d.getDate()) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
    const rvPct = Math.min(100, Math.round((rv0.done / Math.max(1, dueTotal)) * 100));
    const rvHeader = dueTotal ? `<div class="card" style="padding:14px 18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px">
      <div style="font-size:22px">📆</div>
      <div style="flex:1;min-width:200px">
          <div style="font-weight:600;font-size:14px">今日复习进度 <span id="rv-done" style="color:var(--primary,#2563EB)">${rv0.done}</span> / ${dueTotal}${due.length || later ? "" : " · 今日任务已清空 🎉"}</div>
        <div style="height:6px;background:var(--border,#e2e8f0);border-radius:99px;margin-top:6px;overflow:hidden"><div id="rv-bar" style="height:100%;width:${rvPct}%;background:linear-gradient(90deg,#10b981,#3b82f6);border-radius:99px;transition:width .4s"></div></div>
      </div>
      <span id="rv-streak" class="tag ${rv0.streak >= 3 ? "tag-warning" : ""}" title="每天完成至少 1 次复习即打卡，中断清零">🔥 连续复习 ${rv0.streak} 天</span>
    </div>` : "";
    const scheduleBucket = (offset) => {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offset);
      const end = new Date(d);
      const next = end.setDate(end.getDate() + 1);
      return [...due, ...upcoming].filter(w => (w.dueAt || 0) >= d.getTime() && (w.dueAt || 0) < next).length;
    };
    const scheduleHtml = (due.length || upcoming.length) ? `<div class="card" id="review-schedule" style="padding:12px 16px;margin-bottom:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <b style="font-size:13px">复习计划</b>
      <span class="tag tag-warning">当前到期 ${due.length}</span>
      <span class="tag">今天稍后 ${later}</span>
      <span class="tag">明天 ${scheduleBucket(1)}</span>
      <span class="tag">后天 ${scheduleBucket(2)}</span>
      <span class="tag">近 7 天 ${[...due, ...upcoming].filter(w => (w.dueAt || 0) < Date.now() + 7 * 864e5).length}</span>
      ${upcoming.length ? `<span class="muted">下次复习 ${fmtTime(upcoming[0].dueAt)}</span>` : ""}
    </div>` : "";
    /* 一次性取出全部批注建索引（避免每张卡片各查一次库） */
    let noteByQ = new Map();
    try { noteByQ = new Map((await DB.notesAll()).map(n => [n.questionId, n])); } catch (e) {}
    const noteLine = (qid) => {
      const n = noteByQ.get(qid);
      if (!n || !n.text) return "";
      const txt = n.text.length > 60 ? n.text.slice(0, 60) + "…" : n.text;
      return `<div class="note-mini">✍️ <b>我的批注</b>：${U.esc(txt)}</div>`;
    };
    const cardOf = (w, isDue) => {
      const q = w._q;
      return `<div class="card rv-card" data-qid="${q.id}">
        <div style="display:flex;align-items:center;gap:10px">
          <a class="rv-title" href="/question/${q.id}">${U.esc(q.title)}</a>
          <span class="tag ${isDue ? "tag-warning" : ""}">${isDue ? "第 " + ((w.box || 0) + 1) + " 次 · 待复习" : fmtTime(w.dueAt)}</span>
        </div>
        <div class="muted" style="font-size:12px;margin-top:4px">${Roadmap.isMastered(q.id) ? "已掌握 · 定期巩固" : Services.weakLabel(w)}${isDue ? " · 排期 " + fmtTime(w.dueAt) : ""}${w.lastOkAt ? " · 上次会了 " + fmtTime(w.lastOkAt) : ""}</div>
        ${noteLine(q.id)}
        <div class="pill-row" style="margin-top:10px">
          ${isDue ? `<button class="btn btn-success btn-sm" data-act="ok">${U.icon("check")} 会了</button>
          <button class="btn btn-warning btn-sm" data-act="again">还不会，稍后再来</button>
          <button class="btn btn-sm" data-act="challenge" title="AI 出 3 道同考点变式，先答再看，全对自动顺延记忆间隔">⚡ AI 闯关</button>` : ""}
          <button class="btn btn-sm" data-act="del">${U.icon("x")} 移出</button>
        </div>
      </div>`;
    };
    await Roadmap.load();
    if (parseHash().path !== "/review") return;
    const panels = $$("#main .rv-card .vc-panel").map(node => [node.closest(".rv-card").dataset.qid, node]);
    const active = document.activeElement;
    const scroll = window.scrollY;
    setMain(`
      <div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>错题重练</span></div>
      <div class="section-head" style="flex-wrap:wrap"><h2>🧠 错题重练</h2><span class="muted">艾宾浩斯记忆曲线</span></div>
      ${rvHeader}
      ${scheduleHtml}
      ${due.length
        ? `<h3 class="review-group-title" style="margin:14px 0 10px">📌 待复习（${due.length}）</h3><div style="display:grid;gap:10px">${due.map(w => cardOf(w, true)).join("")}</div>`
        : `<div class="empty">
             <div class="em-ic" style="margin-inline:auto">${U.icon("check")}</div>
             <div class="em-title">当前没有到期的复习任务</div>
             ${upcoming.length ? "" : `<div class="em-desc">标记为「不会」或「不熟悉」的题目会按记忆曲线安排复习。</div>`}
             <div class="empty-cta">
               <a class="btn btn-primary" href="/practice?scope=weak">${U.icon("refresh")} 练薄弱题</a>
               <a class="btn" href="/questions">${U.icon("layers")} 去题库标记</a>
             </div>
           </div>`}
      ${upcoming.length ? `<h3 class="review-group-title" style="margin:22px 0 10px">🕒 已排程（${upcoming.length}）</h3><div style="display:grid;gap:10px">${upcoming.map(w => cardOf(w, false)).join("")}</div>` : ""}
      ${due.length && U.canHover() ? `<div class="muted kbd-hint" style="font-size:12px;margin-top:14px">快捷键：回车 确认「会了」· Esc 关闭弹窗</div>` : ""}
    `);
    // 到期或跨天重排列表时保留正在作答的变式题、已揭示的答案和自评。
    for (const [id, panel] of panels) {
      const host = $(`.rv-card[data-qid="${id}"]`);
      if (!host) continue;
      if (!host.querySelector('[data-act="challenge"]') && !panel.querySelector(".vc-close")) {
        const close = document.createElement("button");
        close.className = "btn btn-sm vc-close";
        close.textContent = "收起变式题";
        close.onclick = () => panel.remove();
        panel.appendChild(close);
      }
      host.appendChild(panel);
    }
    if (panels.length) {
      if (active?.isConnected) active.focus({ preventScroll: true });
      window.scrollTo(0, scroll);
    }
    const refresh = () => {
      if (parseHash().path !== "/review") return;
      if ($(".rv-card [data-act]:disabled")) {
        updateTimer = setTimeout(refresh, 1000);
        return;
      }
      const y = window.scrollY;
      pageReview().then(() => { if (parseHash().path === "/review") window.scrollTo(0, y); });
    };
    let updateTimer = setTimeout(refresh, Math.max(50, Math.min(midnight.getTime(), upcoming[0]?.dueAt || Infinity) - Date.now() + 50));
    stopSessionTimer = () => clearTimeout(updateTimer);
    const wByQid = new Map([...due, ...upcoming].map(w => [w._q.id, w]));
    $$("#main .rv-card [data-act]").forEach(b => b.onclick = async () => {
      const card = b.closest(".rv-card");
      const qid = parseInt(card.dataset.qid);
      const act = b.dataset.act;
      if (act === "challenge") {
        const w = wByQid.get(qid);
        if (!w) { U.toast("数据未就绪，请刷新页面重试", "warn"); return; }
        let panel = card.querySelector(".vc-panel");
        if (panel) { panel.style.display = panel.style.display === "none" ? "block" : "none"; return; }
        panel = document.createElement("div");
        panel.className = "vc-panel";
        panel.innerHTML = `<div class="card" style="margin-top:10px">
          <div class="section-head" style="margin:0 0 8px"><h2 style="font-size:15px">${U.icon("sparkles")} 复习闯关 · AI 变式</h2><span class="muted" id="vc-prog"></span></div>
          <div class="vc-body"><div class="muted" style="padding:12px 0;text-align:center">正在加载变式题…</div></div>
        </div>`;
        card.appendChild(panel);
        const prog = panel.querySelector("#vc-prog");
        let graded = false, okN = 0, badN = 0, total = 0;
        openVariantChallenge(panel.querySelector(".vc-body"), w._q, {
          loginAlt: `<div class="muted" style="margin-top:8px;font-size:12px">暂时不想登录？直接用上方「会了 / 还不会」自评也可以</div>`,
          loadingMsg: "正在加载变式题…（首次生成约 10~30 秒，生成过的题秒开）",
          tagFor: good => good ? '<span class="tag tag-success">✓ 答上了</span>' : '<span class="tag tag-warning">❌ 未通过</span>',
          footer: `<div class="muted" style="font-size:12px;margin-top:8px">全部答上 = 闯关成功，记忆间隔自动顺延；任意一题没答上 = 本关未通过，间隔重置 5 分钟后重来</div>`,
          onReady(n) { total = n; prog.textContent = "已答 0/" + n; },
          onAssess(good) {
            if (graded) return;
            good ? okN++ : badN++;
            prog.textContent = "已答 " + (okN + badN) + "/" + total;
            if (badN > 0 || (total && okN === total)) {
              graded = true;
              panel.closest(".rv-card")?.querySelector(badN ? '[data-act="again"]' : '[data-act="ok"]')?.click();
            }
          },
        });
        return;
      }
      const controls = card.querySelectorAll("[data-act]");
      controls.forEach(el => el.disabled = true);
      try {
        if (act === "del") { await Services.removeWeak(qid); U.toast("已移出错题本", "info"); }
        else {
          await recordAssessments({ [qid]: act === "ok" ? "master" : "unknown" });
          if (act === "ok") markReviewDone();
          const review = await Services.weakInfo(qid);
          const minutes = review && Math.max(1, Math.ceil((review.dueAt - Date.now()) / 60000));
          U.toast(act === "ok" ? "👍 已掌握，下次复习时间已顺延" : minutes ? "好的，" + minutes + " 分钟后再次提醒" : "复习安排已更新", act === "ok" ? "success" : "warn");
        }
      } catch (_) {
        controls.forEach(el => el.disabled = false);
        U.toast("复习进度未保存，请重试", "warn");
        return;
      }
      if (card.isConnected) {
        const panel = card.querySelector(".vc-panel");
        if (panel && panel.style.display === "none") panel.remove();
        pageReview();
      }
    });
  }

  /* ============================ 收藏夹 ============================ */
  async function pageFavorites() {
    document.title = "收藏夹 · IT面试题库";
    const favs = await Services.getFavorites();
    const PAGE = 40; let shown = Math.min(PAGE, favs.length);
    const renderGrid = () => {
      $("#fav-grid").innerHTML = favs.length
        ? favs.slice(0, shown).map(q => qCard(q)).join("") + (shown < favs.length ? `<div class="pill-row" style="grid-column:1/-1;justify-content:center"><button class="btn" id="fav-more">加载更多（${favs.length - shown}）</button></div>` : "")
        : '<div class="empty">还没有收藏任何题目</div>';
      const mb = $("#fav-more");
      if (mb) mb.onclick = () => { shown = Math.min(shown + PAGE, favs.length); renderGrid(); };
    };
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>收藏夹</span></div>
      <div class="section-head record-head"><h2>我的收藏（${favs.length}）</h2>
        <div class="pill-row"><button class="btn btn-sm" id="exp-md">${U.icon("download")} 导出MD</button>
        <button class="btn btn-sm" id="print-fav">${U.icon("layers")} 打印</button>
        <button class="btn btn-sm btn-danger" id="clear-fav">${U.icon("trash")} 清空</button></div></div>
      <div class="grid grid-cols-2" id="fav-grid"></div>`);
    renderGrid();
    $("#exp-md").onclick = () => exportFavMarkdown(favs);
    $("#print-fav").onclick = () => window.print();
    $("#clear-fav").onclick = async () => { if (await U.confirm("确定清空全部收藏？", { danger: true })) { await db.favorites.clear(); await Services.reload(); U.toast("已清空收藏", "success"); pageFavorites(); } };
  }
  function exportFavMarkdown(favs) {
    let md = "# 我的收藏题目\n\n";
    favs.forEach(q => { if(q._qualityWithdrawn){md+=`## ${q.title}\n\n原题已下线；历史收藏记录保留。\n\n---\n\n`;return;} md += `## ${q.title}\n\n**难度**：${q.difficulty} **题型**：${q.type}\n\n${q.body}\n\n**答案**\n\n${q.answer}\n\n---\n\n`; });
    U.download("我的收藏题目.md", md, "text/markdown");
  }

  /* ============================ 浏览历史 ============================ */
  async function pageHistory() {
    document.title = "浏览历史 · IT面试题库";
    const all = await Services.getHistories();   /* [{q, at, views}] 按浏览时间倒序 */
    const [weakRows, favRows, days] = await Promise.all([
      DB.db.weakBank.toArray(), DB.db.favorites.toArray(), DB.db.dailyDone.toArray(), Roadmap.load()
    ]);
    const practiced = new Set(days.flatMap(row => row.ids || []));
    const mastered = Services.published().filter(q => Roadmap.isMastered(q.id)).length;
    const weakSet = new Set(weakRows.map(w => w.questionId));
    const favSet = new Set(favRows.map(f => f.questionId));
    const PAGE = 40; let shown = Math.min(PAGE, all.length);
    let term = "";

    const hisCard = ({ q, at, views }) => {
      const badges = [];
      if (weakSet.has(q.id)) badges.push('<span class="tag tag-warning">📅 复习中</span>');
      if (favSet.has(q.id)) badges.push('<span class="tag tag-primary">★ 已收藏</span>');
      if ((views || 1) > 1) badges.push(`<span class="tag">看过 ${views} 次</span>`);
      return `<div class="card card-hover" style="position:relative;cursor:pointer" onclick="App.go('/question/${q.id}')">
        <button class="icon-btn" data-del="${q.id}" title="删除这条记录" aria-label="删除这条浏览记录" style="position:absolute;top:10px;right:10px;z-index:2">${U.icon("x")}</button>
        ${qCard(q).replace('href="/question/' + q.id + '"', '').replace('class="card card-hover q-card"', 'class="q-card"')}
        <div class="muted" style="font-size:12px;margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span>浏览于 ${U.fmtDate(at)}</span>${badges.join("")}</div>
      </div>`;
    };
    const groupOf = (at) => {
      const now = new Date();
      const day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      if (at >= day0) return "今天";
      if (at >= day0 - 86400000) return "昨天";
      if (at >= day0 - 6 * 86400000) return "本周更早";
      return "更早";
    };
    const renderGrid = () => {
      const t = term.trim().toLowerCase();
      const view = !t ? all : all.filter(({ q }) => ((q.title || "") + " " + (q.tags || []).join(" ")).toLowerCase().indexOf(t) >= 0);
      const gCounts = {};
      view.forEach(item => { const g = groupOf(item.at); gCounts[g] = (gCounts[g] || 0) + 1; });
      let html = "";
      if (!view.length) {
        html = term
          ? '<div class="empty" style="grid-column:1/-1">没有匹配的浏览记录</div>'
          : `<div class="empty" style="grid-column:1/-1"><div class="em-ic">${U.icon("history")}</div>暂无浏览记录<div style="margin-top:12px"><a class="btn btn-primary" href="/questions">去看几道题试试 →</a></div></div>`;
      } else {
        let last = null;
        view.slice(0, shown).forEach(item => {
          const g = groupOf(item.at);
          if (g !== last) {
            html += `<div style="grid-column:1/-1;display:flex;align-items:center;gap:10px;margin-top:10px">
              <h2 class="tag tag-primary history-group">${g}</h2>
              <span style="flex:1;height:1px;background:var(--border)"></span>
              <span class="muted" style="font-size:11px;flex:none">${gCounts[g] || 0} 题</span>
            </div>`;
            last = g;
          }
          html += hisCard(item);
        });
        if (shown < view.length) html += `<div class="pill-row" style="grid-column:1/-1;justify-content:center"><button class="btn" id="his-more">加载更多（${view.length - shown}）</button></div>`;
      }
      $("#his-grid").innerHTML = html;
      const mb = $("#his-more");
      if (mb) mb.onclick = () => { shown = Math.min(shown + PAGE, view.length); renderGrid(); };
      $$("#his-grid [data-del]").forEach(b => b.onclick = async (e) => {
        e.stopPropagation();
        await Services.removeHistory(parseInt(b.dataset.del));
        U.toast("已删除该条记录", "info");
        pageHistory();
      });
    };
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>浏览历史</span></div>
      <div class="section-head record-head"><h2>浏览历史（${all.length}）</h2>
        <div class="pill-row">
          <a class="btn btn-sm btn-primary" href="/practice?scope=hist" title="把历史题目作为题池开始刷题">${U.icon("play")} 重刷历史</a>
          <button class="btn btn-sm btn-danger" id="clear-h">${U.icon("trash")} 清空</button></div></div>
      <div class="history-tools">
        <input id="his-q" class="full" placeholder="在历史中搜索标题 / 标签…" />
        <span class="muted" id="study-totals">浏览 ${all.length} 题 · 练习 ${practiced.size} 题 · 已掌握 ${mastered} 题</span>
      </div>
      <div class="grid grid-cols-2" id="his-grid"></div>`);
    $("#his-q").addEventListener("input", U.debounce(e => { term = e.target.value; shown = PAGE; renderGrid(); }, 250));
    $("#clear-h").onclick = async () => {
      if (!all.length) return;
      if (!(await U.confirm("确定清空全部浏览历史？（8 秒内可撤销）", { danger: true }))) return;
      const undoOwner = window.Account?.getUser()?.id;
      const backup = await DB.db.histories.toArray();
      await DB.db.histories.clear();
      U.toast("已清空浏览历史（8 秒内可撤销）", "info", 8000);
      const root = document.getElementById("toast-root");
      if (root && backup.length) {
        const el = document.createElement("div");
        el.className = "toast";
        el.style.borderLeftColor = "var(--c-warning)";
        el.innerHTML = '<span style="flex:1">误删了？点这撤销</span><button class="btn btn-sm" type="button">撤销清空</button>';
        el.querySelector("button").onclick = async () => {
          if (window.Account?.getUser()?.id !== undoOwner || (window.Account && !Account.learningActive())) {
            el.remove();
            return;
          }
          try { await DB.db.histories.bulkAdd(backup); } catch (e) {}
          el.remove();
          U.toast("已恢复 " + backup.length + " 条浏览记录", "success");
          if (parseHash().path === "/history" || parseHash().path === "/") pageHistory();
        };
        root.appendChild(el);
        setTimeout(() => { el.remove(); }, 8000);
      }
      pageHistory();
    };
    renderGrid();
  }

  /* ============================ 面试实录 ============================ */
  const interviewGroups = [
    { title: "大模型与知识库", ids: [2294, 2295, 86, 87, 471] },
    { title: "Linux 与 Java 诊断", ids: [2296, 2297, 940, 2298] },
    { title: "Kubernetes 调度", ids: [226] },
    { title: "前端与网关", ids: [2299, 2300, 2301] },
    { title: "重大活动保障", ids: [2302, 2303] }
  ];
  const interviewIds = interviewGroups.flatMap(g => g.ids);
  const interviewPath = "/practice/interviews";
  function isInterview(scope, ids) {
    // 首次分享使用了小测重练链接，仅兼容这一套题的完整原序。
    return scope === "interview" || (scope === "quiz" && ids === interviewIds.join(","));
  }
  function interviewUrl(ids) {
    return "/practice?" + new URLSearchParams({ scope: "interview", ids: ids.join(",") });
  }
  function interviewLabel(ids) {
    const group = interviewGroups.find(g => g.ids.join(",") === ids.join(","));
    const suffix = group?.title || (ids.join(",") === interviewIds.join(",") ? "" : "专项补练");
    return "云运维面试实录" + (suffix ? " · " + suffix : "");
  }
  async function pageInterviews() {
    document.title = "云运维面试实录 · IT面试题库";
    setCanonical(interviewPath);
    const params=parseHash().q;
    if(params.set==="aliyun-support"){
      document.title="阿里云一线售后技术支持 · 云运维面试实录";
      setMain(`<div class="breadcrumb"><a href="${interviewPath}">云运维面试实录</a><span class="sep">/</span>阿里云一线售后技术支持</div>
        <div id="cloud-notes" role="region" aria-label="面试题与参考答案">正在载入图文实录…</div>`);
      const slot=$("#cloud-notes");
      try{
        const notes=await U.loadScript("CloudSupportNotes","/js/cloud-support.js");
        if(slot.isConnected)notes.mount(slot,params.n);
      }catch{
        if(slot.isConnected){
          slot.innerHTML='<button type="button" class="btn">重新加载实录</button>';
          slot.firstChild.onclick=pageInterviews;
        }
      }
      return;
    }
    const [status, favorites] = await Promise.all([studyStatus(), Services.getFavorites()]);
    if (parseHash().parts.join("/") !== "practice/interviews"||parseHash().q.set==="aliyun-support") return;
    const byId = new Map(Services.published().map(q => [q.id, q]));
    const fav = new Set(favorites.map(q => q.id));
    const ids = interviewIds.filter(id => byId.has(id));
    const sessions = unfinishedSessions(byId).filter(s => s.kind === "interview-set" &&
      new URL(s.url, location.origin).searchParams.get("ids") === s.ids.join(","));
    const subset = state => ids.filter(id => status(id) === state);
    const weak = subset("weak"), fresh = subset("new"), done = subset("done");
    const start = (list, label, primary = false) => {
      if (!list.length) return "";
      const saved = sessions.find(s => s.ids.join(",") === list.join(","));
      const text = saved ? `继续${label} · ${saved.i + 1}/${list.length}` : `${label} · ${list.length} 题`;
      return `<a class="btn ${primary ? "btn-primary" : "btn-sm"}" href="${U.esc(saved?.url || interviewUrl(list))}">${U.icon("play")} ${text}</a>`;
    };
    const favorite = id => {
      const label = fav.has(id) ? "取消收藏" : "收藏";
      return `<button class="icon-btn" data-fav="${id}" title="${label}" aria-label="${label}：${U.esc(byId.get(id).title)}" aria-pressed="${fav.has(id)}">${U.icon(fav.has(id) ? "bookmarkFill" : "bookmark")}</button>`;
    };
    const groups = interviewGroups.map(group => {
      const list = group.ids.filter(id => byId.has(id));
      if (!list.length) return "";
      return `<section class="card interview-group" style="margin-top:16px">
        <div class="pf-card-head"><h2>${group.title}</h2>${start(list, "分组练习")}</div>
        ${list.map(id => `<div class="resume-row">
          <div class="interview-item">
            <span class="interview-number">${interviewIds.indexOf(id) + 1}.</span>
            <a class="interview-question" href="/question/${id}?interview=1">${U.esc(byId.get(id).title)}</a>
            <div class="muted">${studyTag(status(id))} ${U.esc(byId.get(id).difficulty)}</div>
          </div>
          ${favorite(id)}</div>`).join("")}
      </section>`;
    }).join("");
    const recent = sessions[0];
    setMain(`<div class="breadcrumb"><a href="/practice">刷题练习</a><span class="sep">/</span><span>面试实录</span></div>
      <h1>云运维面试实录</h1>
      <section class="card interview-group" style="margin:16px 0 24px">
        <div class="pf-card-head"><h2><a href="${interviewPath}?set=aliyun-support">阿里云一线售后技术支持</a></h2>
          <a class="btn btn-sm" href="${interviewPath}?set=aliyun-support">图文实录 · 13 题 ${U.icon("chevronRight")}</a></div>
        <p class="secondary">数据库连表与授权、COS 上传、Linux 三剑客、Kubernetes、Nginx、服务器、大数据与存储</p>
      </section>
      <h2>往期分组练习</h2>
      ${ids.length < interviewIds.length ? `<p class="secondary">部分题目暂不可用，当前题库有 ${ids.length}/${interviewIds.length} 题。<button class="btn btn-sm" id="interview-retry">${U.icon("refresh")} 重新加载</button></p>` : ""}
      ${ids.length ? `<p class="secondary">共 ${ids.length} 题 · 已掌握 ${subset("mastered").length} · 待加强 ${weak.length} · 未作答 ${fresh.length}${done.length ? " · 已练习 " + done.length : ""}</p>
        <div class="pill-row" style="align-items:center">
          ${start(ids, ids.length === interviewIds.length ? "整套练习" : "练习可用题目", true)}
          ${weak.length && weak.length < ids.length ? start(weak, "练薄弱题") : ""}
          ${fresh.length && fresh.length < ids.length ? start(fresh, "补练未答题") : ""}
          ${ids.length === interviewIds.length ? `<button class="btn btn-sm" id="interview-fav"></button>` : ""}
          <button class="btn btn-sm" id="interview-share">${U.icon("copy")} 分享题单</button>
        </div>
        ${recent && recent.ids.length < ids.length ? `<p class="secondary"><a href="${U.esc(recent.url)}">继续上次：${U.esc(recent.label)} · 第 ${recent.i + 1}/${recent.ids.length} 题</a></p>` : ""}
        ${groups}` : ""}`);
    if ($("#interview-retry")) $("#interview-retry").onclick = () => location.reload();
    if (!ids.length) return;
    $("#interview-share").onclick = async () => {
      const ok = await U.copyText(location.origin + interviewPath);
      U.toast(ok ? "题单链接已复制" : "复制失败，请复制地址栏链接", ok ? "success" : "warn");
    };
    const all = $("#interview-fav"), buttons = $$("#main [data-fav]");
    const refreshAll = () => {
      if (!all) return;
      all.disabled = ids.every(id => fav.has(id));
      all.innerHTML = all.disabled ? U.icon("bookmarkFill") + " 已全部收藏" : U.icon("bookmark") + " 收藏整套";
    };
    refreshAll();
    const save = async id => {
      buttons.forEach(button => button.disabled = true);
      if (all) all.disabled = true;
      try {
        if (!id) {
          const count = await Services.addFavorites(ids);
          ids.forEach(item => fav.add(item));
          U.toast(`新增收藏 ${count} 题`, "success");
        } else {
          const added = await Services.toggleFavorite(id);
          if (added) fav.add(id); else fav.delete(id);
          U.toast(added ? "已收藏" : "已取消收藏", "success");
        }
        for (const button of buttons) {
          const qid = Number(button.dataset.fav);
          const added = fav.has(qid);
          button.title = added ? "取消收藏" : "收藏";
          button.setAttribute("aria-label", button.title + "：" + byId.get(qid).title);
          button.setAttribute("aria-pressed", String(added));
          button.innerHTML = U.icon(added ? "bookmarkFill" : "bookmark");
        }
      } catch (_) { U.toast("收藏未保存，请重试", "warn"); }
      finally {
        buttons.forEach(button => button.disabled = false);
        refreshAll();
      }
    };
    if (all) all.onclick = () => save();
    buttons.forEach(button => button.onclick = () => save(Number(button.dataset.fav)));
  }

  /* ============================ 练习进度 ============================ */
  const practiceKey = "iti_practice_v1";
  const mockKey = "iti_mock_v1";
  const pendingWrites = new Map();
  function saveLearningValue(key, value, label, notify = true) {
    if (window.Account && !Account.learningActive()) return false;
    const previous = pendingWrites.get(key);
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      if (notify || previous) window.Account?.learningChanged();
      if (previous) {
        previous.notice?.remove();
        pendingWrites.delete(key);
        U.toast(label + "已保存", "success");
      }
      return true;
    } catch (_) {
      const entry = { value, notice: previous?.notice };
      pendingWrites.set(key, entry);
      if (!entry.notice?.isConnected) {
        entry.notice = U.toast(label + "未保存，请检查浏览器存储", "warn", 0, {
          action: { label: "重试", onClick: () => {
            const latest = pendingWrites.get(key);
            if (!latest) return;
            latest.notice = null;
            saveLearningValue(key, latest.value, label);
          } }
        });
      }
      return false;
    }
  }
  function learningValue(key) {
    return pendingWrites.has(key) ? pendingWrites.get(key).value : localStorage.getItem(key);
  }
  function readSessions(key) {
    try {
      const raw = JSON.parse(learningValue(key) || "[]");
      // 旧版只有一份未交卷记录，单场继续兼容原格式。
      const rows = key === quizKey && !Array.isArray(raw) ? [raw] : raw;
      return rows.filter(s => s && Array.isArray(s.ids) && Number.isInteger(s.i) &&
        s.i >= 0 && Number.isInteger(s.ids[s.i]));
    } catch (_) { return []; }
  }
  function writeSessions(key, rows, notify = true) {
    const value = rows.length ? JSON.stringify(key === quizKey && rows.length === 1 ? rows[0] : rows) : null;
    return saveLearningValue(key, value, key === quizKey ? "小测进度" : key === mockKey ? "面试进度" : "练习进度", notify);
  }
  function savedPractices() {
    return readSessions(practiceKey).filter(s => typeof s.url === "string" && s.url.startsWith("/practice?") &&
      (!s.sheet || (/^[a-z0-9]+-[a-z0-9]+$/.test(s.sheet.id) && Array.isArray(s.sheet.all) &&
        Number.isInteger(s.sheet.offset) && s.sheet.offset >= 0 && s.sheet.offset < s.sheet.all.length)));
  }
  function savePractice(url, state) {
    const rows = savedPractices().filter(s => s.url !== url && (!state?.sheet || s.sheet?.id !== state.sheet.id));
    if (state) rows.unshift({ ...state, url, at: Date.now() });
    return writeSessions(practiceKey, rows);
  }
  function unfinishedSessions(byId) {
    const rows = [];
    for (const s of savedPractices()) {
      if (s.complete) continue;
      const params = new URL(s.url, location.origin).searchParams;
      const scope = params.get("scope");
      if (isInterview(scope, params.get("ids"))) {
        rows.push({ ...s, label: interviewLabel(s.ids), kind: "interview-set", remove: () => savePractice(s.url, null) });
        continue;
      }
      const pos = Services.getPosition(Number(params.get("pos")));
      const name = Services.posFullName(pos);
      const labels = {
        all: "全库练习", weak: "薄弱题本", hist: "浏览历史", pos: "岗位练习", featured: "岗位精选",
        roadmap: `第 ${Number(params.get("week"))} 周${params.has("all") ? "重练" : "计划"}`,
        mock: "面试补练", quiz: "小测错题重练", jd: "JD 专项练习", cat: Services.catName(Number(params.get("cat"))) || "技术分类"
      };
      if (!Object.hasOwn(labels, scope) || (["roadmap","featured","pos"].includes(scope) && !pos)) continue;
      let item = s;
      if (s.sheet && !s.ids.some(id => byId.has(id))) item = nextJobGroup(s.sheet);
      if (!item) continue;
      const group = item.sheet ? `第 ${1 + Math.floor(item.sheet.offset / 10)} 组 · 共 ${item.sheet.all.length} 题` : "";
      const mode = params.get("mode");
      const label = [name, labels[scope], params.get("diff"), group,
        mode && scope !== "roadmap" ? (mode === "seq" ? "顺序" : "随机") : ""].filter(Boolean).join(" · ");
      rows.push({ ...item, at: s.at, label, kind: scope === "quiz" ? "quiz-review" : scope, remove: () => savePractice(s.url, null) });
    }
    for (const s of savedMocks()) {
      const pos = Services.getPosition(s.posId);
      rows.push({ ...s, kind: "interview", label: `模拟面试 · ${Services.posFullName(pos)} · ${s.years}`,
        url: mockUrl(s), remove: () => forgetMock(s.id) });
    }
    for (const draft of savedQuizzes()) {
      const quiz = Services.resumeQuiz(draft, byId);
      if (!quiz) continue;
      const [, posid, cat, diff, n] = quiz.key.split("|");
      const params = new URLSearchParams({ n, resume: quiz.attempt || 1 });
      if (posid) params.set("posid", posid);
      if (cat) params.set("cat", cat);
      if (diff) params.set("diff", diff);
      const name = Services.posFullName(Services.getPosition(Number(posid))) || (cat && Services.catName(Number(cat))) || "全库";
      rows.push({ ...quiz, kind: "quiz", url: "/quiz?" + params, label: `限时小测 · ${name}${diff ? " · " + diff : ""}`,
        at: quiz.at || Number(quiz.attempt) || 0, remove: () => saveQuiz(quiz.attempt, null) });
    }
    return rows.flatMap(s => {
      const ids = s.ids.filter(id => byId.has(id));
      if (!ids.length) return [];
      const i = Math.min(ids.length - 1, s.ids.slice(0, s.i).filter(id => byId.has(id)).length);
      return [{ ...s, ids, i }];
    }).sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  function sessionList(rows, byId, completed = false, title = "未完成练习") {
    if (!rows.length) return "";
    const item = (s, i) => `<div class="resume-row" data-kind="${s.kind}">
      <div><span class="record-title">${U.esc(s.label)}</span>
        ${s.sheet || s.kind === "quiz" || s.kind === "interview-set" ? `<div class="muted resume-title">${U.esc(byId.get(s.ids[s.i])?.title || "")}</div>` : ""}
        <div class="muted">${completed ? "已练完" : `第 ${s.i + 1}/${s.ids.length} 题`}${s.kind === "quiz" ? " · 剩余 " + mockTime(s.left * 1000) : ""}${s.at ? " · " + U.fmtDate(s.at) : ""}</div>
      </div>
      <a class="btn btn-sm" href="${U.esc(s.url)}">${completed ? "重练" : "继续"}</a>
      <button class="icon-btn" data-remove="${i}" title="删除进度" aria-label="删除进度 ${U.esc(s.label)}">${U.icon("trash")}</button>
    </div>`;
    return `<section class="card" id="${completed ? "saved-jobs" : "unfinished"}">
      <div class="pf-card-head"><h2>${completed ? "已完成的 JD 题单" : title}</h2><span class="tag">${rows.length} 组</span></div>
      ${rows.slice(0, 4).map(item).join("")}
      ${rows.length > 4 ? `<details><summary>其余 ${rows.length - 4} 组</summary>${rows.slice(4).map((s, i) => item(s, i + 4)).join("")}</details>` : ""}
    </section>`;
  }
  function clearWeekPractice(posId, week) {
    for (const row of savedPractices()) {
      const params = new URL(row.url, location.origin).searchParams;
      if (params.get("scope") === "roadmap" && Number(params.get("pos")) === posId &&
          (!week || Number(params.get("week")) === week)) savePractice(row.url, null);
    }
  }
  async function pagePractice(q) {
    document.title = "刷题练习 · IT面试题库";
    if (isInterview(q.scope, q.ids)) {
      const ids = String(q.ids ?? interviewIds.join(",")).split(",").map(Number);
      if (ids.length > interviewIds.length || new Set(ids).size !== ids.length || ids.some(id => !interviewIds.includes(id))) {
        return setMain(`<div class="empty">题单无效，<a href="${interviewPath}">返回面试实录</a></div>`);
      }
      const byId = new Map(Services.published().map(item => [item.id, item]));
      const list = ids.map(id => byId.get(id)).filter(Boolean);
      if (list.length !== ids.length) {
        return setMain(`<div class="empty">题单尚未载入完整，进度已保留。<a href="${interviewPath}">查看可用题目</a></div>`);
      }
      // 继续使用已有记录的同步键，避免老链接和新入口产生两个断点。
      const saved = savedPractices().find(s => {
        const params = new URL(s.url, location.origin).searchParams;
        return isInterview(params.get("scope"), params.get("ids")) && params.get("ids") === ids.join(",");
      });
      document.title = interviewLabel(ids) + " · IT面试题库";
      return runPractice(list, saved?.url || interviewUrl(ids), saved);
    }
    const diffs = ["初级", "中级", "高级", "专家"];
    const scope = q.scope || (q.cat ? "cat" : q.pos ? "pos" : "all");
    const mode = q.mode || (["weak", "roadmap"].includes(scope) ? "seq" : "random");
    const params = new URLSearchParams({ scope });
    const custom = ["jd", "mock", "quiz"].includes(scope);
    if (custom) params.set("ids", String(q.ids || "").split(",").slice(0, scope === "quiz" ? 50 : scope === "mock" ? 20 : 10).map(Number).join(","));
    if (scope === "jd" && /^[a-z0-9]+-[a-z0-9]+$/.test(q.sheet)) params.set("sheet", q.sheet);
    for (const k of ["cat", "pos", "week"]) if (q[k]) params.set(k, String(Number(q[k])));
    if (!custom && scope !== "featured") {
      params.set("mode", mode);
      if (scope === "roadmap" && q.all === "1") params.set("all", "1");
      if (q.diff) params.set("diff", q.diff);
      params.set("run", "1");
    }
    let url = "/practice?" + params.toString();
    let saved = savedPractices().find(s => params.has("sheet") ? s.sheet?.id === q.sheet : s.url === url);
    if (custom) {
      const byId = new Map(Services.published().map(item => [item.id, item]));
      if (saved?.sheet) {
        if (!saved.ids.some(id => byId.has(id))) {
          const next = nextJobGroup(saved.sheet);
          if (!next) savePractice(saved.url, null);
          saved = next;
        }
        if (saved) {
          url = saved.url;
          history.replaceState(null, "", url);
        }
      }
      const ids = new Set(saved?.sheet ? saved.ids : params.get("ids").split(",").map(Number));
      const list = Array.from(ids, id => byId.get(id)).filter(Boolean);
      if (!list.length) return setMain(`<div class="empty">题单已失效，<a href="${scope === "mock" ? "/mock" : scope === "quiz" ? "/quiz" : "/"}">重新组题</a></div>`);
      return runPractice(list, url, saved, scope === "mock" ? Services.getPosition(Number(q.pos)) : null);
    }
    if (scope === "featured") {
      const pos = Services.getPosition(Number(q.pos));
      const plan = Services.positionPlan(Services.positionPool(pos));
      if (!plan.all.length) return setMain(`<div class="empty">暂无可练习的题目，<a href="/position">重新选择岗位</a></div>`);
      return runPractice(plan.all, url, saved, pos);
    }
    if (scope === "roadmap") {
      await Roadmap.load();
      const pos = Services.getPosition(Number(q.pos));
      const week = Roadmap.build(pos).weeks[Number(q.week) - 1];
      if (!week) return setMain(`<div class="empty">未找到该周计划，<a href="/roadmap">返回刷题计划</a></div>`);
      const list = week.questions.filter(item => (!q.diff || q.diff === item.difficulty) &&
        (q.all === "1" || !Roadmap.isMastered(item.id, pos.id)));
      if (!list.length) {
        savePractice(url, null);
        return setMain(`<div class="empty"><h2>${q.diff ? "该难度暂无待练题目" : "本周已全部掌握"}</h2>
          <a class="btn btn-primary" href="/roadmap/${pos.id}">返回计划</a>
          <a class="btn" href="${weekUrl(pos.id, week.n, true)}">重练整周</a></div>`);
      }
      let checkpoint;
      if (saved) {
        // 用题号恢复位置。旧版断点可能是按分类排序的，不能沿用它的题序。
        const available = new Set(list.map(item => item.id));
        const focus = saved.ids.slice(saved.i).find(id => available.has(id));
        const index = list.findIndex(item => item.id === focus);
        checkpoint = { ...saved, ids: list.map(item => item.id), i: Math.max(0, index) };
      }
      Roadmap.start(pos.id);
      await saveRouteProgress();
      if (parseHash().parts[0] !== "practice") return;
      history.replaceState(null, "", url);
      return runPractice(list, url, checkpoint, pos, week.n);
    }

    /* 构建分类树 options */
    const buildCatOpts = (nodes, depth = 0) => nodes.map(c =>
      `<option value="${c.id}" ${q.cat == c.id ? "selected" : ""}>${"　".repeat(depth)}${U.esc(c.name)} (${c.count || 0})</option>` +
      buildCatOpts(c.children || [], depth + 1)
    ).join("");
    const catOpts = buildCatOpts(Services.categoryTree());

    /* 构建岗位 options（按 stage 分组，排除隐藏/伪岗位，同名去重） */
    const byStage = Services.positionsByStage();
    const posSeen = new Set();
    const posOpts = byStage.map(s => {
      const uniq = s.list.filter(p => {
        if (Services.isHiddenPosition(p)) return false;
        const key = Services.posKey(p);
        if (posSeen.has(key)) return false;
        posSeen.add(key);
        return true;
      });
      if (!uniq.length) return "";
      return `<optgroup label="${U.esc(s.stage)}">${uniq.map(p => `<option value="${p.id}" ${q.pos == p.id ? "selected" : ""}>${U.esc(Services.posFullName(p))} (${Services.positionPool(p).length})</option>`).join("")}</optgroup>`;
    }).join("");

    /* 计算题目池 */
    let pool = [];
    if (scope === "weak") {
      pool = await Services.getWeakQuestions();
    } else if (scope === "hist") {
      /* 浏览历史作为题池：最近看过的在前，重刷温故 */
      pool = (await Services.getHistories()).map(h => h.q);
    } else {
      pool = Services.published().slice();
      if (scope === "cat" && q.cat) { const id = parseInt(q.cat); const ids = [id].concat(Services.descendantIds(id)); pool = pool.filter(x => ids.indexOf(x.categoryId) >= 0); }
      if (scope === "pos" && q.pos) { const pos = Services.getPosition(parseInt(q.pos)); pool = pool.filter(x => Services.matchPosition(x, pos)); }
    }
    if (q.diff) pool = pool.filter(x => x.difficulty === q.diff);

    const start = (order, resume) => {
      let list = pool.slice();
      if (scope === "weak") {
        // 薄弱题本：保持「最近标记优先」原序（getWeakQuestions 已按 updatedAt 倒序），
        // 仅随机模式打乱；顺序模式不按分类重排，确保刚标记的题立即可见
        if (order === "random") list.sort(() => Math.random() - 0.5);
      } else {
        if (order === "random") list.sort(() => Math.random() - 0.5);
        if (order === "seq") list.sort((a, b) => (a.categoryId || 0) - (b.categoryId || 0));
      }
      if (!list.length) return U.toast("没有可用题目", "warn");
      history.replaceState(null, "", url);
      runPractice(list, url, resume, scope === "pos" ? Services.getPosition(Number(q.pos)) : null);
    };
    if (q.run === "1" && pool.length && saved) return start(mode, saved);
    if (!pool.length && saved) savePractice(url, null);

    const scopeUrl = (s) => {
      const p = new URLSearchParams();
      p.set("mode", $("#pm").value);
      if ($("#pd").value) p.set("diff", $("#pd").value);
      if (s !== "all") p.set("scope", s);
      if (s === "cat" && $("#pcat").value) p.set("cat", $("#pcat").value);
      if (s === "pos" && $("#ppos").value) p.set("pos", $("#ppos").value);
      return "/practice?" + p.toString();
    };

    const weakN = Services.weakCount || 0;
    const byId = new Map(Services.published().map(item => [item.id, item]));
    const sessions = unfinishedSessions(byId);
    const completedJobs = savedPractices().filter(s => s.complete && s.sheet?.keep).map(s => ({
      ...s, kind: "jd", label: `JD 专项练习 · 共 ${s.sheet.all.length} 题`, remove: () => savePractice(s.url, null)
    }));

    const selectedCatLabel = scope === "cat" && q.cat ? U.esc(Services.catName(parseInt(q.cat))) : "";
    const selectedPosLabel = scope === "pos" && q.pos ? U.esc(Services.posFullName(Services.getPosition(parseInt(q.pos)))) : "";

    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>刷题练习</span></div>
      <h1>刷题练习</h1>
      <p class="secondary">共 ${pool.length} 道可用题目。选择模式开始。</p>
      <!-- 两栏布局（2026-09-24 评审 P1-5）：原先表单卡固定 560px 靠左，右栏约 600px 全空，
           整页看着像「没做完」。右侧补上真实可用的入口卡片，把空白变成有价值的信息。 -->
      <div class="page-form">
      <div class="page-form-main">
      <div class="card">
        <label class="field"><span>刷题模式</span>
          <select id="pm" class="full">
            <option value="random" ${mode === "random" ? "selected" : ""}>随机刷题</option>
            <option value="seq" ${mode === "seq" ? "selected" : ""}>顺序刷题（按分类）</option>
          </select></label>

        <div class="field" style="margin-bottom:14px"><span>练习范围</span>
          <div class="scope-seg" id="psc">
            <button type="button" class="btn btn-sm ${scope === "all" ? "btn-primary" : "btn-secondary"}" data-scope="all">全部题目</button>
            <button type="button" class="btn btn-sm ${scope === "cat" ? "btn-primary" : "btn-secondary"}" data-scope="cat">${U.icon("layers")} 技术体系</button>
            <button type="button" class="btn btn-sm ${scope === "pos" ? "btn-primary" : "btn-secondary"}" data-scope="pos">${U.icon("briefcase")} 岗位体系</button>
            <button type="button" class="btn btn-sm ${scope === "weak" ? "btn-primary" : "btn-secondary"}" data-scope="weak">${U.icon("alert")} 薄弱题本 (${weakN})</button>
          </div>
          ${scope === "weak" ? `<div class="row" style="margin-top:10px"><span class="muted" style="font-size:12px">仅练习标记为「不熟悉」或「不会」的题目。${weakN ? "" : " 当前为空，去全部题目里标记吧。"}</span>${weakN ? `<button class="btn btn-sm btn-danger" id="clear-weak" style="margin-left:auto">清空薄弱题本</button>` : ""}</div>` : ""}
        </div>

        <div id="cat-panel" class="field ${scope === "cat" ? "" : "hidden"}">
          <span>选择技术分类 ${selectedCatLabel ? `<span class="tag tag-primary">${selectedCatLabel}</span>` : ""}</span>
          <input id="pcat-search" class="full" type="search" placeholder="搜索分类名称…" style="margin-bottom:8px">
          <select id="pcat" class="full" size="6">${catOpts}</select>
        </div>

        <div id="pos-panel" class="field ${scope === "pos" ? "" : "hidden"}">
          <span>选择岗位 ${selectedPosLabel ? `<span class="tag tag-primary">${selectedPosLabel}</span>` : ""}</span>
          <input id="ppos-search" class="full" type="search" placeholder="搜索岗位名称或方向…" style="margin-bottom:8px">
          <select id="ppos" class="full" size="6">${posOpts}</select>
        </div>

        <label class="field"><span>难度筛选（可选）</span>
          <select id="pd" class="full"><option value="">全部</option>${diffs.map(d => `<option ${q.diff === d ? "selected" : ""}>${d}</option>`).join("")}</select></label>
        ${saved && pool.length ? `<button class="btn full" id="resume-p" style="margin-bottom:10px">继续上次（第 ${saved.i + 1}/${saved.ids.length} 题）</button>` : ""}
        <button class="btn btn-primary btn-lg full" id="start-p">${U.icon("play")} ${saved ? "重新开始" : "开始刷题"}</button>
      </div>
      </div>
      <aside class="page-form-side">
        ${sessionList(sessions, byId)}
        ${sessionList(completedJobs, byId, true)}
        <div class="card">
          <div class="pf-card-head"><h2>薄弱题本</h2><span class="tag ${weakN ? "tag-warning" : ""}">${weakN} 题</span></div>
          <p class="pf-card-desc">${weakN
            ? "标记为「不熟悉 / 不会」的题目，会按艾宾浩斯记忆曲线安排复习。"
            : "还没标记过题目。在题目详情点「不太会」，这里就会攒下你的薄弱点。"}</p>
          <div class="pf-card-actions">
            ${weakN ? `<button type="button" class="btn btn-sm" id="side-weak">${U.icon("alert")} 练薄弱题</button>` : ""}
            <a class="btn btn-sm" href="/review">${U.icon("clock")} 错题重练</a>
          </div>
        </div>
        <div class="card">
          <div class="pf-card-head"><h2>换个方式练</h2></div>
          <div class="pf-card-actions">
            <a class="btn btn-sm" href="/practice/interviews">${U.icon("fileText")} 面试实录</a>
            <a class="btn btn-sm" href="/random">${U.icon("dice")} 随机一题</a>
            <a class="btn btn-sm" href="/mock">${U.icon("play")} 模拟面试</a>
            <a class="btn btn-sm" href="/quiz">${U.icon("clock")} 限时小测</a>
            <a class="btn btn-sm" href="/roadmap">${U.icon("map")} 刷题计划</a>
            <a class="btn btn-sm" href="/history">${U.icon("history")} 浏览历史</a>
          </div>
        </div>
      </aside>
      </div>`);

    $$(".resume-row [data-remove]").forEach(button => button.onclick = async () => {
      const rows = button.closest("#saved-jobs") ? completedJobs : sessions;
      const row = rows[Number(button.dataset.remove)];
      if (!await U.confirm(`删除「${row.label}」的题单和本轮进度？已记录的掌握、错题和打卡会保留。`, { danger: true })) return;
      if (button.isConnected && row.remove()) pagePractice(q);
    });

    /* 范围切换 */
    $$("#psc button").forEach(b => b.onclick = () => App.go(scopeUrl(b.dataset.scope)));

    /* 分类/岗位选择后更新 URL */
    const $cat = $("#pcat"), $pos = $("#ppos");
    if ($cat) $cat.onchange = () => App.go(scopeUrl("cat"));
    if ($pos) $pos.onchange = () => App.go(scopeUrl("pos"));

    /* 搜索过滤 select 选项（不影响已选值） */
    function bindSearch(inputId, selectId) {
      const input = $(inputId), sel = $(selectId);
      if (!input || !sel) return;
      input.oninput = () => {
        const v = input.value.trim().toLowerCase();
        Array.from(sel.options).forEach(opt => {
          if (opt.disabled) return;
          opt.style.display = !v || opt.textContent.toLowerCase().includes(v) ? "" : "none";
        });
        Array.from(sel.getElementsByTagName("optgroup")).forEach(g => {
          const visible = Array.from(g.querySelectorAll("option")).some(o => o.style.display !== "none");
          g.style.display = visible ? "" : "none";
        });
      };
    }
    bindSearch("#pcat-search", "#pcat");
    bindSearch("#ppos-search", "#ppos");

    const $clearWeak = $("#clear-weak");
    if ($clearWeak) $clearWeak.onclick = async () => {
      if (!(await U.confirm("确定清空薄弱题本？所有「不熟悉 / 不会」标记将移除", { danger: true }))) return;
      await Services.clearWeak();
      U.toast("已清空薄弱题本", "success");
      pagePractice({ mode: $("#pm").value, scope: "all" });
    };

    $("#pd").onchange = e => App.go(scopeUrl(scope));
    $("#pm").onchange = e => App.go(scopeUrl(scope));
    $("#start-p").onclick = () => start($("#pm").value);
    if ($("#resume-p")) $("#resume-p").onclick = () => start($("#pm").value, saved);
    const sideWeak = $("#side-weak");
    if (sideWeak) sideWeak.onclick = () => App.go(scopeUrl("weak"));
  }

  /* 题库首次启动只含元数据，切题后不再更新原来的节点。 */
  // 仅记录展开状态，不缓存答案正文。切换账号时与本机私有记录一起切换。
  function bindAnswer(q, reveal, body, answer, mark, sessionKey) {
    const viewKey = "iti_answer_view_v1";
    const state = JSON.stringify([sessionKey, q.id]);
    let wasOpen = false;
    try {
      wasOpen = localStorage.getItem(viewKey) === state;
      if (!wasOpen) localStorage.removeItem(viewKey);
    } catch (_) {}
    let loading;
    function ensureText() {
      if(q._qualitySeed||(q._qualityLocal&&!q.answer))return Promise.resolve(null);
      if (q.answer) return Promise.resolve(q);
      if (!loading) loading = Cloud.ensureQuestionBody(q.id).catch(() => null).then(full => {
        if (full && (full.body || q._qualityPending) && body.isConnected) {
          body.innerHTML = U.md(full.body || "");
          U.highlightAll(body);
        }
        if (!full || !full.answer) loading = null;
        return full;
      });
      return loading;
    }
    if (!q.answer) ensureText();
    reveal.onclick = async () => {
      reveal.disabled = true;
      reveal.textContent = "正在加载答案…";
      const full = await ensureText();
      if (!reveal.isConnected) return;
      if (!full || !full.answer) {
        reveal.disabled = false;
        reveal.textContent = "答案未加载，重试";
        return;
      }
      reveal.style.display = "none";
      answer.innerHTML = U.md(full.answer);
      answer.style.display = "block";
      mark.style.display = "flex";
      U.highlightAll(answer);
      try { localStorage.setItem(viewKey, state); } catch (_) {}
    };
    if (wasOpen) reveal.click();
  }

  function runPractice(list, url, saved, position, week, sheet = saved?.sheet) {
    if (!list.length) { U.toast("没有可用题目", "warn"); return; }
    const original = list;
    const params = new URL(url, location.origin).searchParams;
    const isJob = params.get("scope") === "jd";
    const interview = isInterview(params.get("scope"), params.get("ids"));
    let i = 0, marks = {};
    if (saved) {
      const byId = new Map(list.map(q => [q.id, q]));
      const resumed = saved.ids.map(id => byId.get(id)).filter(Boolean);
      if (resumed.length) {
        list = resumed;
        i = Math.min(saved.ids.slice(0, saved.i).filter(id => byId.has(id)).length, list.length - 1);
        marks = saved.marks || {};
      }
    }
    const ids = list.map(q => q.id);
    const show = () => {
      const q = list[i];
      savePractice(url, { ids, i, marks, sheet });
      const weakTag = q._weakMarked ? `<div class="tag tag-warning" style="margin:0 0 10px">来自薄弱题本</div>` : "";
      const source = interview ? `<a href="${interviewPath}">${interviewLabel(ids)}</a>`
        : isJob ? `<a href="/">首页</a><span class="sep">/</span><span>JD 专项练习</span>`
        : week ? `<a href="/roadmap/${position.id}">${U.esc(Services.posFullName(position))} · 第 ${week} 周</a>`
        : position ? `<a href="/position/${position.id}">${U.esc(Services.posFullName(position))}</a>` : `<a href="/practice">刷题练习</a>`;
      setMain(`<div class="breadcrumb">${source}<span class="sep">/</span><span>第 ${i + 1}/${list.length} 题</span></div>
        ${marks[q.id] ? `<span class="tag ${marks[q.id] === "master" ? "tag-success" : "tag-warning"}" data-study="${marks[q.id] === "master" ? "mastered" : "weak"}">本轮自评 · ${marks[q.id] === "master" ? "已掌握" : marks[q.id] === "familiar" ? "不熟悉" : "不会"}</span>` : weakTag}
        <div class="card qd-body md"><b class="prompt-title" role="heading" aria-level="2">${U.esc(q.title)}</b><div id="practice-body">${U.md(q.body || "")}</div></div>
        <div style="margin:12px 0"><button class="btn btn-primary" id="sa">${U.icon("eye")} 显示答案</button></div>
        <div class="qd-answer md" id="ab" style="display:none"></div>
        <div id="mark" style="display:none;margin-top:12px" class="pill-row">
          <button class="btn btn-success" data-m="master">${U.icon("check")} 已掌握</button>
          <button class="btn btn-warning" data-m="familiar">不熟悉</button>
          <button class="btn btn-danger" data-m="unknown">不会</button>
        </div>
        <div class="pill-row" style="margin-top:14px"><button class="btn" id="prev">← 上一题</button><button class="btn btn-primary" id="next">下一题 →</button>
          <button class="btn btn-sm" id="restart-practice">${U.icon("refresh")} 重新开始</button></div>`);
      U.highlightAll(main);
      $("#sa").dataset.learningKey = "practices:" + (sheet?.id || url);
      bindAnswer(q, $("#sa"), $("#practice-body"), $("#ab"), $("#mark"), "practice:" + url);
      $("#prev").disabled = i === 0;
      if (i === list.length - 1) $("#next").textContent = "完成练习";
      $("#restart-practice").onclick = () => {
        try { localStorage.removeItem("iti_answer_view_v1"); } catch (_) {}
        runPractice(original, url, null, position, week, sheet);
      };
      const mark = async (m) => {
        const buttons = $$("#mark button, #next, #prev, #restart-practice");
        const step = $("#next");
        buttons.forEach(b => b.disabled = true);
        try {
          if (marks[q.id] !== m || Roadmap.isMastered(q.id, position?.id) !== (m === "master")) await recordAssessments({ [q.id]: m }, position?.id);
          marks[q.id] = m;
          if (!step.isConnected) return;
          U.toast(m === "master" ? "已标记为掌握" : "已加入错题重练", m === "master" ? "success" : "warn");
          next();
        } catch (e) {
          buttons.forEach(b => b.disabled = b.id === "prev" && !i);
          U.toast("自评未保存，请重试", "error");
        }
      };
      $$("#mark button").forEach(b => b.onclick = () => mark(b.dataset.m));
      $("#next").onclick = next; $("#prev").onclick = () => { if (i > 0) { i--; show(); } };
      function next() {
        if (i < list.length - 1) { i++; show(); return; }
        if (isJob) return finishJobPractice(ids, marks, sheet, url);
        savePractice(url, null);
        if (interview) return finishInterview(ids, marks);
        const rated = ids.filter(id => marks[id]);
        const mastered = rated.filter(id => marks[id] === "master").length;
        finishPractice(list.length, mastered, rated.length - mastered, week && position);
      }
    };
    show();
  }
  function finishInterview(ids, marks) {
    const weak = ids.filter(id => marks[id] && marks[id] !== "master");
    const skipped = ids.filter(id => !marks[id]);
    history.replaceState(null, "", interviewPath);
    try { localStorage.removeItem("iti_answer_view_v1"); } catch (_) {}
    setMain(`<div class="empty jd-summary" id="interview-summary"><div class="em-ic">${U.icon("check")}</div>
      <h2>实录练习完成</h2><div class="muted">${interviewLabel(ids)}</div>
      <p>本轮共 ${ids.length} 题 · 掌握 ${ids.length - weak.length - skipped.length} · 待加强 ${weak.length} · 未作答 ${skipped.length}</p>
      <div class="empty-cta">
        ${weak.length ? `<a class="btn btn-primary" id="interview-weak" href="${interviewUrl(weak)}">重练薄弱题 · ${weak.length}</a>` : ""}
        ${skipped.length ? `<a class="btn" id="interview-skipped" href="${interviewUrl(skipped)}">补练未作答 · ${skipped.length}</a>` : ""}
        <a class="btn" href="${interviewUrl(interviewIds)}">${U.icon("refresh")} ${ids.length === interviewIds.length ? "整套重练" : "整套练习"}</a>
        <a class="btn" href="${interviewPath}">返回面试实录</a>
      </div></div>`);
  }
  function finishJobPractice(ids, marks, sheet, url) {
    const skipped = ids.filter(id => !marks[id]);
    const weak = ids.filter(id => marks[id] && marks[id] !== "master");
    const next = sheet && nextJobGroup(sheet);
    if (next) {
      if (savePractice(next.url, next)) history.replaceState(null, "", next.url);
    } else {
      // 主动保存的题单在完结后仍可整套重练，临时题单只保留到练完为止。
      const first = sheet?.keep && nextJobGroup(sheet, 0);
      if (first) savePractice(first.url, { ...first, complete: true });
      else savePractice(url, null);
      history.replaceState(null, "", "/practice");
    }
    const repeat = subset => {
      const row = jobGroup(sheet || { id: sessionId(), all: ids, offset: 0 }, subset);
      if (savePractice(row.url, row)) App.go(row.url);
    };
    setMain(`<div class="empty jd-summary"><div class="em-ic">${U.icon("check")}</div>
      <h2>JD 专项练习完成</h2><p>本组共 ${ids.length} 题 · 掌握 ${ids.length - skipped.length - weak.length} · 待加强 ${weak.length} · 未作答 ${skipped.length}</p>
      <div class="empty-cta">
        ${next ? `<button class="btn btn-primary" id="jd-continue">下一组 · ${next.ids.length} 题 ${U.icon("chevronRight")}</button>` : ""}
        ${weak.length ? `<button class="btn" id="jd-weak">重练薄弱题 · ${weak.length}</button>` : ""}
        ${skipped.length ? `<button class="btn" id="jd-skipped">补练未作答 · ${skipped.length}</button>` : ""}
        ${weak.length === ids.length || skipped.length === ids.length ? "" : `<button class="btn" id="jd-repeat">${U.icon("refresh")} 重练本组</button>`}
        <button class="btn" id="jd-rematch">重新组题</button>
      </div></div>`);
    if (next) $("#jd-continue").onclick = () => App.go(next.url);
    if (weak.length) $("#jd-weak").onclick = () => repeat(weak);
    if (skipped.length) $("#jd-skipped").onclick = () => repeat(skipped);
    if ($("#jd-repeat")) $("#jd-repeat").onclick = () => repeat(ids);
    $("#jd-rematch").onclick = openJobPractice;
  }
  function finishPractice(total, mastered, weak, route) {
    setMain(`<div class="empty"><div class="em-ic">${U.icon("check")}</div>
      <h2>刷题完成</h2><p>共 ${total} 题 · 掌握 ${mastered} · 待加强 ${weak} · 未作答 ${total - mastered - weak}</p>
      ${weak ? `<p class="muted">${weak} 道已加入薄弱题本，<a href="/practice">返回练习页</a>选择「薄弱题本」可专练这些题。</p>` : ""}
      ${route ? `<a class="btn btn-primary" href="/roadmap/${route.id}">${U.icon("map")} 返回学习路线</a>` :
      `<a class="btn btn-primary" href="/practice">${U.icon("refresh")} 再来一轮</a>`}</div>`);
  }

  /* ============================ 模拟面试 ============================ */
  function mockCoverageHtml(q, row, isFollowup = false) {
    const spec = MockDepth.rubric(q);
    const content = isFollowup ? row.follow : row.draft;
    const criteria = isFollowup ? spec?.followup?.criteria : spec?.criteria;
    if (!spec || !criteria?.length || !content?.trim()) return "";
    const result = MockDepth.coverage(content, criteria);
    return `<div class="mock-rubric" data-testid="mock-rubric">
      <strong>${isFollowup ? "追问" : "主问题"}考点核对 · 提及 ${result.count}/${result.total}</strong>
      <p class="muted">只检查关键词有没有出现，不能判断答案正确性、逻辑或能力；按参考答案人工核对。</p>
      <ul>${result.rows.map(x => `<li><span class="tag ${x.matched ? "tag-success" : "tag-outline"}">${x.matched ? "检测到提及" : "未检测到"}</span> ${U.esc(x.label)}${x.hits.length ? `<small> · ${U.esc(x.hits.join("、"))}</small>` : ""}</li>`).join("")}</ul></div>`;
  }
  function mockAIHtml(data,historical=false) {
    const j=MockDepth.sanitizeGrade(data);
    if(!j)return "";
    return `<div class="mock-ai-result">
      <b>${historical?"历史AI参考评分（生成时版本，非当前重新评分）":"AI 参考评分"}：${j.score}/100</b> ${U.esc(j.verdict)}${j.cached?" · 复用此前评价":""}
      <div class="pill-row">${[["正确性","correct"],["完整性","complete"],["表达","clarity"]].filter(([,k])=>j.dims[k]!=null).map(([name,k])=>`<span class="tag">${name} ${j.dims[k]}</span>`).join("")}</div>
      ${j.comment?`<p>${U.esc(j.comment)}</p>`:""}
      ${j.missing.length?`<b>建议补足</b><ul>${j.missing.map(x=>`<li>${U.esc(x)}</li>`).join("")}</ul>`:""}
      ${j.improved?`<details><summary>${historical?"历史改进建议（生成时版本）":"参考改进版"}</summary><div class="mock-user-answer">${U.esc(j.improved)}</div></details>`:""}
      <small class="muted">仅 AI 对主问题的建议；不是录用判断，也不会修改你的自评与错题记录。</small></div>`;
  }
  function mockDepthReport(pool, record) {
    const stats=MockDepth.summary(pool,record), duration=mockTime(record.elapsed||0);
    const statsHtml=`<div class="mock-depth-summary card">
      <div class="pf-card-head"><h2>实战作答复盘</h2><span class="tag">本机 · 原回答不自动上传</span></div>
      <div class="mock-depth-stats">
        <div><b>${stats.answers}/${pool.length}</b><span>已提交主回答</span></div>
        <div><b>${stats.followups}/${pool.length}</b><span>已完成追问</span></div>
        <div><b>${stats.total ? stats.matched+"/"+stats.total : "—"}</b><span>精选题关键词覆盖</span></div>
        <div><b>${stats.ai}</b><span>AI 评卷记录（含历史）</span></div>
      </div>
      <p class="secondary">本次总用时 ${duration}（含作答、阅读与复盘）。关键词覆盖按当前考点复核，仅统计有专用考点且已作答的题目，不是原次考试得分；未检测到不等于不会。</p>
      ${stats.rows.map(({q,r,mark})=>`<details class="mock-review-row"><summary><span>${U.esc(q.title)}</span><span class="tag tag-outline">${mockTime(r.ms)} · ${r.locked&&!r.skipped?"有作答":"未作答"}</span></summary>
        <p class="muted">自评：${({master:"掌握",familiar:"不熟悉",unknown:"不会"})[mark]||"未自评"} · <a href="/question/${q.id}">查看完整参考答案 ↗</a></p>
        <b>你的主问题答案</b><div class="mock-user-answer">${U.esc(r.draft||"（未填写）")}</div>
        ${mockCoverageHtml(q,r)}
        <b>追问：${U.esc(MockDepth.followup(q,r.draft).prompt)}</b>${MockDepth.followup(q,r.draft).probe?`<p class="muted">${U.esc(MockDepth.followup(q,r.draft).probe)}</p>`:""}<div class="mock-user-answer">${U.esc(r.follow||"（未填写）")}</div>
        ${mockCoverageHtml(q,r,true)}
        <details><summary>追问参考 / ${MockDepth.followup(q).curated?"专用参考":"通用反思"}</summary><div class="mock-user-answer">${U.esc(MockDepth.followup(q).reference)}</div></details>
        ${mockAIHtml(r.grade,true)}
      </details>`).join("")}
    </div>`;
    const indent=s=>String(s||"（未填写）").split(/\r?\n/).map(x=>"    "+x).join("\n");
    const md=`\n## 实战作答复盘（包含本机原回答，请勿随意转发）\n\n主回答 ${stats.answers}/${pool.length}，追问 ${stats.followups}/${pool.length}，精选题关键词覆盖 ${stats.total?stats.matched+"/"+stats.total:"无专用考点"}（并非评分），AI 评卷记录（含历史） ${stats.ai} 题。\n\n${stats.rows.map(({q,r,main,extra})=>`### ${q.title}\n\n- 用时：${mockTime(r.ms)}\n- 主回答：\n\n${indent(r.draft)}\n\n- 追问：${MockDepth.followup(q,r.draft).prompt}\n${MockDepth.followup(q,r.draft).probe||""}\n\n${indent(r.follow)}\n\n- 追问参考：${MockDepth.followup(q).reference}\n${main?("- 主问题未检测到："+main.rows.filter(x=>!x.matched).map(x=>x.label).join("；")+"\n"):""}${extra?("- 追问未检测到："+extra.rows.filter(x=>!x.matched).map(x=>x.label).join("；")+"\n"):""}${r.grade?("- "+"历史AI参考评分（生成时版本，非当前重新评分）"+"："+r.grade.score+"/100；"+r.grade.comment+"\n"):""}- 题目参考：${location.origin}/question/${q.id}\n`).join("\n")}`;
    return {html:statsHtml,md};
  }
  function renderMockReview(record) {
    const available=new Map(Services.published().map(q=>[q.id,q]));
    const pool=record.ids.map(id=>available.get(id)).filter(Boolean);
    const pos=Services.getPosition(record.posId);
    const name=pos?Services.posFullName(pos):"历史岗位";
    const report=mockDepthReport(pool,record);
    setMain(`<div class="mock-page"><div class="breadcrumb"><a href="/mock">模拟面试</a><span class="sep">/</span><span>本机复盘</span></div>
      <h1>${U.esc(name)} · 实战复盘</h1><p class="secondary">${U.fmtDate(record.completedAt)} · ${U.esc(record.years)}${pool.length<record.ids.length?" · 部分原题已不可用":""}</p>
      ${report.html}<div class="pill-row"><button class="btn btn-primary" id="mock-review-export">导出含原回答的报告</button><button class="btn" id="mock-review-remove">删除本机复盘</button><a class="btn" href="/mock">再面一次</a></div></div>`);
    $("#mock-review-export").onclick=()=>U.download("实战面试复盘.md","# "+name+" · 实战复盘\n"+report.md,"text/markdown");
    $("#mock-review-remove").onclick=async()=>{
      if(!(await U.confirm("删除这份本机实战作答和复盘？云端自评摘要不受影响。",{danger:true})))return;
      if(!MockDepth.remove(record.id)){U.toast("删除本机复盘失败","error");return;}
      App.go("/mock");
    };
  }
  function mockDepthStage(q,r) {
    if(!r.locked) return `<div class="mock-stage">
      <div class="mock-step"><span class="tag tag-success">1/3 · 独立作答</span><span class="muted">建议先口述，再用自己的话写要点。</span></div>
      <label class="field"><span>你的回答（10 字以上）</span><textarea id="mock-draft" rows="6" maxlength="${MockDepth.MAX_MAIN}" placeholder="先说判断，再写原理/证据、操作顺序、取舍和验证。不确定也可以写思路。">${U.esc(r.draft)}</textarea></label>
      <div class="mock-privacy">作答自动保存在当前浏览器、当前账号的本机记录，不随面试成绩同步。请勿填写真实客户信息、密钥或内部日志。</div>
      <div class="pill-row"><button class="btn btn-primary" id="mock-submit-main" disabled>提交作答，接受追问 →</button><button class="btn btn-ghost" id="mock-skip-main">不会，查看参考</button></div></div>`;
    const follow=MockDepth.followup(q,r.draft);
    if(!r.reviewed) return `<div class="mock-stage">
      <div class="mock-step"><span class="tag tag-success">2/3 · 面试官追问</span><span class="tag tag-outline">${follow.curated?"本题专用追问":"通用进阶追问"}</span></div>
      <details><summary>已提交主回答（锁定）</summary><div class="mock-user-answer">${U.esc(r.draft)}</div></details>
      <p class="mock-follow-prompt">${U.esc(follow.prompt)}</p>
      ${follow.probe?`<p class="mock-privacy">${U.esc(follow.probe)}</p>`:""}
      <label class="field"><span>追问回答</span><textarea id="mock-follow" rows="5" maxlength="${MockDepth.MAX_FOLLOW}" placeholder="给出具体情境、依据和实际验证。">${U.esc(r.follow)}</textarea></label>
      <div class="pill-row"><button class="btn btn-primary" id="mock-submit-follow">提交追问，查看参考 →</button><button class="btn btn-ghost" id="mock-skip-follow">跳过追问，查看参考</button></div></div>`;
    return `<div class="mock-stage">
      <div class="mock-step"><span class="tag tag-success">3/3 · 核对反馈</span><span class="muted">回顾自己讲过的内容，对照参考，再自评。</span></div>
      <details open><summary>你的原回答${r.skipped?"（未作答）":""}</summary><div class="mock-user-answer">${U.esc(r.draft||"（未填写）")}</div></details>
      ${mockCoverageHtml(q,r)}
      <div class="mock-reference" id="mock-reference"><b>主问题参考答案</b><div id="mock-reference-body" class="qd-answer md">正在加载…</div></div>
      <div class="mock-reference"><b>追问：${U.esc(follow.prompt)}</b><div class="mock-user-answer">${U.esc(r.follow||"（未填写）")}</div>
        ${mockCoverageHtml(q,r,true)}
        <b>${follow.curated?"追问参考答案":"通用反思提示"}</b><p>${U.esc(follow.reference)}</p></div>
      ${!r.skipped&&r.draft.trim().length>=10?`<div class="mock-privacy">${aiLocalOnly(q)?'<p>本机独立题或已下线题不发送至正式公开题 AI；此前评分仍保留。</p>':'<p>可选 AI 评卷：点击才会将主问题及你的回答发送至现有 AI 服务，评卷结果可能缓存。不要输入敏感资料。</p><button class="btn btn-sm" id="mock-deep-ai" disabled>AI 参考评卷（需登录）</button>'}<div id="mock-deep-ai-result">${mockAIHtml(r.grade,true)}</div></div>`:""}
    </div>`;
  }

  const mockYears = ["校招/实习", "0-1年", "1-3年", "3-5年", "5年以上"];
  const mockUrl = s => `/mock?pos=${s.posId}&resume=${s.id}`;
  function savedMocks() {
    return readSessions(mockKey).flatMap(s => {
      const pos = Services.getPosition(s.posId);
      if (!pos || !/^[a-z0-9]+-[a-z0-9]+$/.test(s.id) || !mockYears.includes(s.years) ||
          !Number.isFinite(s.elapsed) || s.elapsed < 0 || s.ids.length > 20 || new Set(s.ids).size !== s.ids.length) return [];
      const available = new Set(Services.positionPool(pos).map(q => q.id));
      const ids = s.ids.filter(id => available.has(id));
      const i = s.ids.slice(0, s.i).filter(id => available.has(id)).length;
      if (i >= ids.length) return [];
      const marks = {};
      for (const id of ids.slice(0, i)) {
        if (["master", "familiar", "unknown"].includes(s.marks?.[id])) marks[id] = s.marks[id];
      }
      return [{ ...s, ids, i, marks }];
    });
  }
  function forgetMock(id, keepReview = false) {
    const ok = writeSessions(mockKey, readSessions(mockKey).filter(s => s.id !== id));
    if (ok && !keepReview && !MockDepth.load(id)?.completedAt) MockDepth.remove(id);
    return ok;
  }
  function mockTime(ms) {
    const seconds = Math.floor(ms / 1000);
    return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
  }
  async function pageMock() {
    document.title = "模拟面试 · IT面试题库";
    const byStage = Services.positionsByStage();
    const seen = new Set(); const allPos = [];
    for (const s of byStage) {
      for (const p of s.list) {
        if (Services.isHiddenPosition(p)) continue;
        const key = Services.posKey(p);
        if (seen.has(key)) continue;
        seen.add(key);
        allPos.push(p);
      }
    }
    /* 按岗位名排序，便于搜索匹配 */
    allPos.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    const years = mockYears;
    const url = new URL(location.href);
    const profile = getProfile();
    const posId = url.searchParams.get("pos") || profile.posid;
    const pending = savedMocks();
    const review = url.searchParams.get("review");
    if (review) {
      const record = MockDepth.load(review);
      if (record?.completedAt) return renderMockReview(record);
      history.replaceState(null,"","/mock");
      U.toast("这份复盘仅保存在原浏览器，或已经删除","info");
    }
    const localReviews = MockDepth.recent();
    const resume = url.searchParams.get("resume");
    if (resume) {
      const session = pending.find(s => s.id === resume);
      if (session) return runMock(session);
      history.replaceState(null, "", "/mock");
      U.toast("这场面试已结束或题单已失效", "info");
    }
    const recent = pending.find(s => s.posId === Number(posId)) || pending[0];

    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>模拟面试</span></div>
      <h1>模拟面试</h1><p class="secondary">像真实面试一样，先独立回答，再接受追问，最后按参考答案和明确考点复盘。</p>
      <details class="card"><summary>按岗位热身 · 技术面、项目面、场景面、综合面</summary>
      <p>每个岗位有一个案例。任选一种方式回答，再看追问和要点。</p>
      <div class="pill-row">${(window.LearningHub?.routes||[]).map(p=>`<a class="btn btn-sm" href="/learn?role=${p.id}&section=audition">${U.esc(p.name)}</a>`).join("")}</div></details>
      <!-- 两栏布局（2026-09-24 评审 P1-5）：表单原先固定 560px 靠左、右栏约 600px 全空。
           右侧放「面试流程说明」与热身入口，都是这张表单真正缺少的上下文。 -->
      <div class="page-form">
      <div class="page-form-main">
      ${recent ? `<div class="card" style="margin-bottom:14px;overflow-wrap:anywhere">
        <div class="pf-card-head"><h2>未完成的面试</h2><a href="/practice">管理进度</a></div>
        <p class="pf-card-desc">${U.esc(Services.posFullName(Services.getPosition(recent.posId)))} · ${U.esc(recent.years)}
          · 第 ${recent.i + 1}/${recent.ids.length} 题 · ${mockTime(recent.elapsed)} · ${MockDepth.load(recent.id)?"实战模拟":"快速自评（仅进度）"}</p>
        <a class="btn btn-sm" id="m-resume" href="${mockUrl(recent)}">${U.icon("play")} 继续面试</a>
      </div>` : ""}
      <div class="card">
        <label class="field"><span>目标岗位</span>
          <input id="m-pos-input" class="full" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-describedby="m-pos-hint" placeholder="输入岗位名或关键词搜索…" autocomplete="off">
          <input type="hidden" id="m-pos" value="">
          <div id="m-pos-hint" class="muted" aria-live="polite" style="font-size:12px;margin-top:4px"></div>
        </label>
        <label class="field"><span>工作年限</span><select id="m-year" class="full">${years.map(y => `<option>${y}</option>`).join("")}</select></label>
        <label class="field"><span>面试方式</span><select id="m-mode" class="full"><option value="deep">实战模拟 · 独立作答 + 追问 + 复盘（推荐）</option><option value="quick">快速自评 · 查看答案后自评</option></select></label>
        <p class="muted mock-privacy">实战回答仅保存在本机浏览器；登录同步只包含进度和自评成绩。AI 参考评卷完全可选，点击时才发送主回答。</p>
        <label class="field"><span>题目数量</span><select id="m-num" class="full" disabled><option>请选择岗位</option></select></label>
        <button class="btn btn-primary btn-lg full" id="m-start">${U.icon("play")} ${recent ? "开始新面试" : "开始模拟面试"}</button>
      </div>
      </div>
      <aside class="page-form-side">
        <div class="card">
          <div class="pf-card-head"><h2>这场面试怎么进行</h2></div>
          <ol class="pf-steps">
            <li>按岗位技术栈与年限抽题，实战模式优先场景和故障排查，并尽量覆盖不同技能；每轮最多 20 题。</li>
            <li>锁定自己的回答，再接受本题专用或通用进阶追问；不看参考答案也可以练。</li>
            <li>核对参考答案、考点提及情况和改进建议。关键词覆盖不是评分；自评和可选 AI 建议分开。</li>
            <li>结束后查看用时、实际作答、技术覆盖及薄弱项，再针对性补练。原回答只在本机复盘。</li>
          </ol>
        </div>
        ${localReviews.length ? `<div class="card">
          <div class="pf-card-head"><h2>本机实战复盘</h2><span class="tag">最近 ${localReviews.length} 场</span></div>
          <div class="mock-local-reviews">${localReviews.slice(0,5).map(r=>`<a href="/mock?review=${r.id}">${U.esc(Services.posFullName(Services.getPosition(r.posId))||"历史岗位")} · ${U.fmtDate(r.completedAt)} · ${r.ids.length} 题 →</a>`).join("")}</div>
          <p class="muted">只保存在此浏览器和账号下，保留最近8份完成复盘；请按需导出，清除浏览器数据会丢失。</p>
        </div>` : ""}
        <div class="card">
          <div class="pf-card-head"><h2>先热身再来</h2></div>
          <div class="pf-card-actions">
            <a class="btn btn-sm" href="/questions?quality=oral">口述示范</a><a class="btn btn-sm" href="/questions?quality=focus">重点 300 题</a><a class="btn btn-sm" href="/questions?quality=curated">精选实战题</a><a class="btn btn-sm" href="/random">${U.icon("dice")} 随机一题</a>
            <a class="btn btn-sm" href="/practice">${U.icon("refresh")} 刷题练习</a>
            <a class="btn btn-sm" href="/roadmap">${U.icon("map")} 刷题计划</a>
          </div>
        </div>
      </aside>
      </div>`);
    const posInput = $("#m-pos-input");
    const posHidden = $("#m-pos");
    const posHint = $("#m-pos-hint");
    const countSelect = $("#m-num");
    let preferredCount = 10;
    countSelect.onchange = () => { preferredCount = Number(countSelect.value); };
    const updateCounts = pos => {
      const size = Services.positionPool(pos).length;
      const counts = Services.mockCounts(size);
      countSelect.disabled = !counts.length;
      countSelect.innerHTML = counts.length
        ? counts.map(n => `<option value="${n}">${n}</option>`).join("")
        : `<option value="">${pos ? "暂无可用题目" : "请选择岗位"}</option>`;
      if (counts.length) countSelect.value = String(counts.find(n => n >= preferredCount) || counts.at(-1));
      if (pos) posHint.textContent = `本岗位 ${size} 题可用`;
    };
    const clean = s => s.toLowerCase().replace(/\s+/g, "");
    const resolve = () => allPos.find(p => clean(Services.posFullName(p)) === clean(posInput.value));
    let active = -1;
    const close = () => {
      $("#m-pos-dropdown")?.remove();
      active = -1;
      posInput.setAttribute("aria-expanded", "false");
      posInput.removeAttribute("aria-controls");
      posInput.removeAttribute("aria-activedescendant");
    };
    const select = p => {
      posHidden.value = p.id;
      posInput.value = Services.posFullName(p);
      updateCounts(p);
      close();
    };
    const search = () => {
      close();
      const val = clean(posInput.value);
      const exact = resolve();
      posHidden.value = exact ? exact.id : "";
      const matches = allPos.filter(p => clean(Services.posFullName(p)).includes(val));
      posHint.textContent = !val || exact ? "" : matches.length ? `找到 ${matches.length} 个岗位` : "未找到匹配岗位";
      updateCounts(exact);
      if (matches.length) renderDropdown(matches);
    };
    posInput.oninput = search;
    posInput.onfocus = search;
    posInput.onblur = close;
    posInput.addEventListener("keydown", e => {
      if (e.isComposing) return;
      if (e.key === "Escape") return close();
      if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
      e.preventDefault();
      if (!$("#m-pos-dropdown")) search();
      const choices = $$("#m-pos-dropdown .mpos-item");
      if (!choices.length) return;
      if (e.key === "Enter") {
        if (active < 0 && resolve()) return select(resolve());
        return choices[Math.max(active, 0)].click();
      }
      active = e.key === "ArrowDown" ? (active + 1) % choices.length : (active <= 0 ? choices.length : active) - 1;
      choices.forEach((item, i) => {
        item.classList.toggle("active", i === active);
        item.setAttribute("aria-selected", String(i === active));
      });
      posInput.setAttribute("aria-activedescendant", choices[active].id);
      choices[active].scrollIntoView({ block: "nearest" });
    });
    function renderDropdown(items) {
      const dd = document.createElement("div");
      dd.id = "m-pos-dropdown";
      dd.setAttribute("role", "listbox");
      dd.style.cssText = "position:absolute;left:0;z-index:100;background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow-md);max-height:240px;overflow-y:auto;width:100%;";
      posInput.parentElement.style.position = "relative";
      posInput.parentElement.appendChild(dd);
      posInput.setAttribute("aria-controls", dd.id);
      posInput.setAttribute("aria-expanded", "true");
      dd.innerHTML = items.map(p => `<div class="mpos-item" id="m-option-${p.id}" role="option" data-id="${p.id}">${U.esc(Services.posFullName(p))}</div>`).join("");
      dd.onmousedown = e => e.preventDefault();
      dd.onclick = e => {
        e.preventDefault();
        const item = e.target.closest(".mpos-item");
        if (item) select(Services.getPosition(Number(item.dataset.id)));
      };
    }
    const initial = allPos.find(p => p.id === Number(posId));
    if (initial) select(initial);
    if (years.includes(profile.years)) $("#m-year").value = profile.years;
    $("#m-start").onclick = () => {
      const pos = resolve();
      if (!pos) { U.toast("请先选择一个目标岗位", "warn"); posInput.focus(); return; }
      select(pos);
      startMock(pos.id, $("#m-year").value, parseInt($("#m-num").value), $("#m-mode").value);
    };
  }

  async function startMock(posId, years, num, mode = "deep") {
    const pos = Services.getPosition(posId);
    const skills = Services.skillsOf(posId).map(s => ({
      matches: Services.skillMatcher(s), weight: (Number(s.stars) || 1) * (s.required ? 2 : 1)
    }));
    const matched = Services.positionPool(pos);
    if (!matched.length) { U.toast("该岗位暂无已发布题目，请更换岗位", "warn"); return; }
    const preferred = planPool({ posid: posId, years: years === "校招/实习" ? "0-1年" : years });
    // 实战模式优先场景与未覆盖技能；始终只在真实岗位题池内无放回抽取。
    const pool=MockDepth.select(preferred,matched,skills,num,mode==="deep");
    if(!pool.length){U.toast("请选择有效的题目数量","warn");return;}
    if(pool.length<num)U.toast(`该岗位共 ${pool.length} 道可用题目，本轮全部抽取`,"info");
    const session = { id: sessionId(), posId, years, ids: pool.map(q => q.id), i: 0, marks: {}, elapsed: 0 };
    if(mode==="deep"&&!MockDepth.create(session)){U.toast("本机作答存储不可用，请检查浏览器空间或使用快速自评","warn");return;}
    history.pushState(null, "", mockUrl(session));
    runMock(session);
  }

  function runMock(session) {
    const { posId, years, ids, marks } = session;
    const pos = Services.getPosition(posId);
    const byId = new Map(Services.positionPool(pos).map(q => [q.id, q]));
    const pool = ids.map(id => byId.get(id));
    if (!pool.length || pool.some(q=>!q)) { U.toast("题单已变化，请重新开始","warn");return pageMock(); }
    let deep = MockDepth.load(session.id);
    if(deep?.completedAt)deep=null;
    if(deep){
      // 跨设备只同步进度和自评；本机私有回答按题号保留，其他设备作答不会凭空显示。
      deep.ids=ids.slice();deep.marks={...marks};
      for(const id of ids)deep.rows[id]=MockDepth.cleanRow(deep.rows[id]);
    }
    let i = session.i, elapsed = session.elapsed;
    let since = document.hidden ? null : performance.now(), stopped = false;
    const duration = () => elapsed + (since === null ? 0 : performance.now() - since);
    let phaseStart=duration(), phaseMs=deep?.rows?.[ids[i]]?.ms||0;
    let editedAt = Date.now();
    const saveDepth = (quiet=false) => {
      if (!deep) return true;
      const row=deep.rows[ids[i]];
      if(row)row.ms=Math.max(0,Math.round(phaseMs+duration()-phaseStart));
      deep.marks={...marks};deep.at=Date.now();
      const ok=MockDepth.save(deep);
      const el=$("#mock-save-state");
      if(el)el.textContent=ok?"作答已保存在本机":"本机存储不足或不可用，请复制回答并重试。";
      if(!ok&&!quiet)U.toast("本机作答未保存，请先复制答案或清理浏览器存储","warn");
      return ok;
    };
    const persist = (tick = false) => {
      if (stopped) return false;
      if (!tick) editedAt = Date.now();
      if(!saveDepth(tick))return false;
      const row = { ...session, i, elapsed: Math.round(duration()), at: editedAt };
      return writeSessions(mockKey, [row, ...readSessions(mockKey).filter(s => s.id !== session.id)]);
    };
    const pause = () => {
      if (since === null) return;
      elapsed = duration(); since = null; persist();
    };
    const visibility = () => {
      if (document.hidden) pause();
      else if (since === null) since = performance.now();
    };
    const tick = setInterval(() => {
      if (since === null) return;
      const timer = $("#timer");
      if (timer) timer.textContent = mockTime(duration());
      if (Math.floor(duration() / 1000) % 5 === 0) persist(true);
    }, 1000);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", visibility);
    const stop = () => {
      stopped = true;clearInterval(tick);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", visibility);
      stopSessionTimer = null;
    };
    stopSessionTimer = (superseded = false) => { if (!superseded) pause(); stop(); };
    const next = () => {
      if (stopped) return false;
      if(deep&&!deep.rows[ids[i]].reviewed){U.toast("先提交本题作答和追问，或选择跳过","warn");return false;}
      if(!persist())return false;
      if (i < pool.length - 1) {
        i++;phaseStart=duration();phaseMs=deep?.rows?.[ids[i]]?.ms||0;show();
      } else {
        const ms = duration();
        if(deep&&!MockDepth.complete(deep,ms,marks)){U.toast("本机复盘未保存，请重试","warn");return false;}
        stop();forgetMock(session.id,true);
        history.replaceState(null, "", `/mock?pos=${pos.id}`);
        $$("#mark button, #next, #sa, #m-pause, #mock-deep-ai").forEach(b => b.disabled = true);
        finishMock(pos, years, pool, ms, marks, session.id, deep);
      }
      return true;
    };
    const show = () => {
      const q = pool[i], row=deep?.rows?.[q.id];
      persist();
      setMain(`<div class="mock-page"><div class="breadcrumb"><a href="/mock?pos=${pos.id}">模拟面试</a><span class="sep">/</span><span>${U.esc(Services.posFullName(pos))} · 第 ${i + 1}/${pool.length} 题</span></div>
        <div class="card mock-question"><div class="mock-question-top"><span class="tag diff-${U.esc(q.difficulty)}">${U.esc(q.difficulty)}</span><span class="tag tag-outline">${U.esc(q.type||"面试题")}</span>
          <span class="muted">${U.icon("clock")} <span id="timer">${mockTime(duration())}</span></span><button class="btn btn-sm" id="m-pause">暂停面试</button></div>
          <div class="progress-bar mock-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${pool.length}" aria-valuenow="${i+1}" aria-label="面试题目进度"><span style="width:${Math.round((i+1)*100/pool.length)}%"></span></div>
          <div class="qd-body md" data-q="${q.id}"><b class="prompt-title" role="heading" aria-level="2">${U.esc(q.title)}</b><div id="mock-body">${U.md(q.body || (deep?"正在加载题干…":""))}</div></div>
          ${deep?mockDepthStage(q,row):`<div style="margin-top:12px"><button class="btn btn-primary" id="sa">${U.icon("eye")} 查看答案</button></div><div class="qd-answer md" id="ab" style="display:none"></div>`}
          ${deep?'<div id="mock-save-state" class="muted" aria-live="polite">本机作答记录</div>':""}
          <div id="mark" style="display:none;margin-top:12px" class="pill-row">
            ${deep?'<span class="muted">对照参考后自评：</span>':""}
            <button class="btn btn-success" data-m="master">${U.icon("check")} 掌握</button>
            <button class="btn btn-warning" data-m="familiar">不熟悉</button>
            <button class="btn btn-danger" data-m="unknown">不会</button>
          </div>
          <div class="pill-row" style="margin-top:14px"><button class="btn btn-primary" id="next" ${deep&&!row.reviewed?"hidden disabled":""}>${i === pool.length - 1 ? "提交面试" : "下一题 →"}${deep?"（不自评）":""}</button></div>
        </div></div>`);
      U.highlightAll(main);
      $("#m-pause").dataset.learningKey = "mocks:" + session.id;
      $("#m-pause").onclick = () => {
        if (!persist()) return;
        history.replaceState(null, "", `/mock?pos=${pos.id}`); route();
      };
      if (!deep) {
        bindAnswer(q, $("#sa"), $("#mock-body"), $("#ab"), $("#mark"), "mock:" + session.id);
      } else {
        const body=$("#mock-body"), card=$(".mock-question");
        saveDepth(true);
        let full=null;
        const bindInput=(selector,key)=>{
          const el=$(selector);
          if(el)el.oninput=()=>{row[key]=el.value;saveDepth(true);};
        };
        bindInput("#mock-draft","draft");bindInput("#mock-follow","follow");
        const ready=async()=>{
          if(!body.isConnected)return;
          try{
            full=(q._qualitySeed||(q._qualityLocal&&!q.answer))?null:(q.answer ? q : await Cloud.ensureQuestionBody(q.id));
            if(!full || !full.answer)throw new Error("题目正文暂不可用");
            if(!body.isConnected)return;
            body.innerHTML=U.md(full.body || "");U.highlightAll(body);
            const submit=$("#mock-submit-main");if(submit)submit.disabled=false;
            const reference=$("#mock-reference-body");
            if(reference){reference.innerHTML=U.md(full.answer);U.highlightAll(reference);$("#mark").style.display="flex";}
            const ai=$("#mock-deep-ai");if(ai)ai.disabled=aiLocalOnly(q);
          }catch(_){
            if(!body.isConnected)return;
            body.innerHTML='<p class="muted">题干或答案暂未加载。<button class="btn btn-sm" id="mock-load-retry">重试加载</button></p>';
            $("#mock-load-retry").onclick=ready;
            if($("#mock-reference-body"))$("#mock-reference-body").textContent="尚未加载参考答案，请重试。";
          }
        };
        ready();
        const advanceStage=(change)=>{
          const backup={...row};
          change();
          if(!saveDepth()){Object.assign(row,backup);return;}
          show();
        };
        const mainSubmit=$("#mock-submit-main");
        if(mainSubmit)mainSubmit.onclick=()=>{
          row.draft=$("#mock-draft").value.trim();
          if(row.draft.length<10){U.toast("至少写10个字，或明确选择不会","warn");return;}
          advanceStage(()=>{row.locked=true;row.skipped=false;});
        };
        const mainSkip=$("#mock-skip-main");
        if(mainSkip)mainSkip.onclick=async()=>{
          if(row.draft.trim()&&!(await U.confirm("放弃已输入的主回答，查看参考答案？",{danger:true})))return;
          if(!card.isConnected)return;
          advanceStage(()=>{row.draft="";row.locked=true;row.skipped=true;row.followSkipped=true;row.reviewed=true;});
        };
        const followSubmit=$("#mock-submit-follow");
        if(followSubmit)followSubmit.onclick=()=>{
          row.follow=$("#mock-follow").value.trim();
          if(row.follow.length<5){U.toast("补充具体思路，或明确跳过追问","warn");return;}
          advanceStage(()=>{row.reviewed=true;row.followSkipped=false;});
        };
        const followSkip=$("#mock-skip-follow");
        if(followSkip)followSkip.onclick=async()=>{
          if(row.follow.trim()&&!(await U.confirm("放弃已输入的追问回答？",{danger:true})))return;
          if(!card.isConnected)return;
          advanceStage(()=>{row.follow="";row.reviewed=true;row.followSkipped=true;});
        };
        const ai=$("#mock-deep-ai");
        if(ai)ai.onclick=async()=>{
          if(!card.isConnected||!full||aiLocalOnly(q))return;
          const res=$("#mock-deep-ai-result");
          if(!window.Account||!Account.isLoggedIn()){
            res.innerHTML='<p class="muted">AI 评卷需要登录。游客原回答不会自动迁移到其他账号；建议先完成并导出这次复盘，再登录。也可直接使用本机考点核对和自评。</p>';return;
          }
          ai.disabled=true;ai.textContent="AI 评卷中…";
          try{
            const data=await versionedAI("grade",q,row.draft);
            if(!card.isConnected||stopped)return;
            const grade=MockDepth.sanitizeGrade(data);
            if(!grade)throw new Error(data?.error||"评卷结果异常");
            row.grade=grade;saveDepth();res.innerHTML=mockAIHtml(grade)+(data.offline?'<p class="muted">离线 · 同版本已核验结果</p>':'<p class="muted">当前正式题库 · AI 已核验回执</p>');
          }catch(e){if(card.isConnected)res.innerHTML=`<p class="muted">${U.esc(e?.message||"AI 暂不可用，请使用参考答案自评。")}</p>`;}
          finally{if(ai.isConnected){ai.disabled=false;ai.textContent="AI 参考评卷（主动提交）";}}
        };
      }
      const mk = async (m) => {
        const step = $("#next");
        const buttons = $$("#mark button, #next, #m-pause");
        buttons.forEach(b => b.disabled = true);
        try { await recordAssessments({ [q.id]: m }, pos.id); }
        catch (_) { U.toast("自评未保存，请重试", "error");buttons.forEach(b=>b.disabled=false);return; }
        if (stopped || !step.isConnected) return;
        marks[q.id] = m;
        if(!next())buttons.forEach(b=>b.disabled=false);
      };
      $$("#mark button").forEach(b => b.onclick = () => mk(b.dataset.m));
      $("#next").onclick = next;
    };
    show();
  }

  async function finishMock(pos, years, pool, ms, marks, id, deep = null) {
    const screen = $("#next");
    const name = Services.posFullName(pos);
    const sec = Math.floor(ms / 1000);
    const mastery = { master: 0, familiar: 0, unknown: 0 };
    const cov = Object.create(null);
    for (const q of pool) {
      if (marks[q.id]) mastery[marks[q.id]]++;
      for (const tag of q.tags || []) cov[tag] = (cov[tag] || 0) + 1;
    }
    const covKeys = Object.keys(cov);
    /* 逐题结果：mark 是本次面试的原始判断，用于报告建议；skip 表示未标记 */
    const results = pool.map(q => ({ q: q, mark: (marks || {})[q.id] || "skip" }));
    const weak = results.filter(r => r.mark === "familiar" || r.mark === "unknown");
    const skipped = results.filter(r => r.mark === "skip");
    const retry = rows => `/practice?scope=mock&pos=${pos.id}&ids=${rows.map(r => r.q.id).join(",")}`;
    const weakCat = new Map();
    weak.forEach(r => {
      const name = r.q.catName || "未分类";
      const cur = weakCat.get(name) || { name: name, id: r.q.categoryId, count: 0 };
      cur.count++; weakCat.set(name, cur);
    });
    const topCats = [...weakCat.values()].sort((a, b) => b.count - a.count).slice(0, 3);
    /* 覆盖缺口只代表“本次没抽到”，不代表不会；避免误导用户 */
    const rolePool = Services.positionPool(pos);
    const gaps = Services.skillsOf(pos.id).filter(s => s.required && !pool.some(Services.skillMatcher(s)));
    const missed = gaps.filter(s => rolePool.some(Services.skillMatcher(s)));
    const unavailable = gaps.filter(s => !missed.includes(s));
    const statusText = m => m === "master" ? "掌握" : m === "familiar" ? "不熟悉" : m === "unknown" ? "不会" : deep ? "未自评" : "未作答";
    const statusCls = m => m === "master" ? "tag-success" : m === "familiar" ? "tag-warning" : m === "unknown" ? "tag-danger" : "tag-outline";
    const weakLink = "/review";
    const recItems = [];
    if (skipped.length) recItems.push(`<li>还有 ${skipped.length} 题${deep?"未标记自评":"未作答"}。<a id="mock-skipped" href="${retry(skipped)}">补练未作答题 →</a></li>`);
    if (weak.length) recItems.push(`<li>本次有 ${weak.length} 道薄弱题。<a id="mock-weak" href="${retry(weak)}">重练本次薄弱题 →</a></li>`);
    if (mastery.master === pool.length) recItems.push(`<li>本轮已全部掌握。<a href="/quiz?posid=${pos.id}&n=20">继续岗位小测 →</a></li>`);
    const topics = new Map();
    for (const row of results) {
      if (row.mark === "skip") continue;
      for (const tag of new Set(row.q.tags?.length ? row.q.tags : [row.q.catName || "未分类"])) {
        if (!topics.has(tag)) topics.set(tag, { tag, total: 0, rows: [], score: 0 });
        const topic = topics.get(tag);
        topic.total++;
        if (row.mark === "master") continue;
        topic.rows.push(row);
        topic.score += row.mark === "unknown" ? 2 : 1;
      }
    }
    const seenTopics = new Set();
    for (const t of [...topics.values()].sort((a, b) => b.score - a.score || b.rows.length / b.total - a.rows.length / a.total)) {
      if (!t.rows.length || seenTopics.size === 3) break;
      const href = retry(t.rows);
      if (seenTopics.has(href)) continue;
      seenTopics.add(href);
      recItems.push(`<li><b>薄弱知识点 · ${U.esc(t.tag)}</b>（${t.rows.length}/${t.total} 题待巩固）：<a data-mock-topic href="${href}">专项重练 →</a></li>`);
    }
    topCats.slice(0, 2).forEach(c => {
      const href = c.id != null ? `/practice?scope=cat&cat=${c.id}&mode=seq` : `/questions?q=${encodeURIComponent(c.name)}`;
      recItems.push(`<li><b>薄弱分类 · ${U.esc(c.name)}</b>（${c.count} 题）：<a href="${href}">按该分类顺序刷 →</a></li>`);
    });
    recItems.push(`<li><a href="/position/${pos.id}">${U.esc(name)}岗位题单 →</a></li>`);
    if (missed.length) recItems.push(`<li><b>本次未抽到的必考技术栈</b>：${missed.map(s => `<a href="${U.esc(skillUrl(s))}">${U.esc(s.techName)}</a>`).join("、")}</li>`);
    if (unavailable.length) recItems.push(`<li><b>本岗位暂无对应题目</b>：${unavailable.map(s => U.esc(s.techName)).join("、")}</li>`);
    const resultHtml = `<details class="card mock-results" style="max-width:640px;margin:12px auto 0;text-align:left">
      <summary>逐题结果（${results.length} 题）</summary>
      ${results.map(r => `<div class="mock-result-row">
        <span class="tag ${statusCls(r.mark)}">${statusText(r.mark)}</span>
        <a href="/question/${r.q.id}">${U.esc(r.q.title)}</a>
      </div>`).join("")}
    </details>`;
    const depthReport=deep?mockDepthReport(pool,deep):null;
    const md = `# 模拟面试报告\n\n- 岗位：${name}\n- 年限：${years}\n- 题目数：${pool.length}\n- 用时：${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}\n- 掌握：${mastery.master} 不熟悉：${mastery.familiar} 不会：${mastery.unknown} ${deep?"未自评":"未作答"}：${skipped.length}\n- 抽题范围：${covKeys.join("、")}\n\n## 下一步建议\n${recItems.map(x => "- " + x.replace(/<[^>]+>/g, "")).join("\n")}\n\n## 逐题结果\n${results.map(r => `- [${statusText(r.mark)}] ${r.q.title}（${location.origin}/question/${r.q.id}）`).join("\n")}\n`;
    /* 云端保存：登录后写入，失败静默，绝不打断面试结果展示 */
    let saved = false;
    try {
      if (skipped.length < pool.length && window.Account && Account.isLoggedIn()) {
        saved = await Account.saveReport({
          id, position: name, years: String(years || ""),
          total: pool.length, master: mastery.master, familiar: mastery.familiar,
          unknown: mastery.unknown, duration: sec, coverage: covKeys.join("、"),
        });
      }
    } catch (e) { saved = false; }
    /* 历次成绩趋势：拉取云端历史做对比（未登录或接口不可用时静默跳过） */
    let histHtml = "";
    try {
      const all = saved ? (await Account.getReports()).filter(r => r.position === name) : [];
      const pct = r => (r.total ? Math.round(r.master / r.total * 100) : 0);
      if (all.length > 1) {
        const rowHtml = r => `<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--border)">
            <span class="muted" style="font-size:12px;min-width:84px">${U.fmtDate(r.at)}</span>
            <span style="flex:1;height:7px;border-radius:4px;background:rgba(128,128,128,.18);overflow:hidden"><span style="display:block;height:100%;width:${pct(r)}%;background:var(--c-success,#16A34A)"></span></span>
            <b style="min-width:40px;text-align:right">${pct(r)}%</b>
            <span class="muted" style="font-size:12px;min-width:70px;text-align:right">${r.master}/${r.total}</span>
          </div>`;
        const collapsed = all.length > 6;
        const rows = all.slice(0, 6).map(rowHtml).join("");
        const delta = pct(all[0]) - pct(all[all.length - 1]);
        histHtml = `<div style="max-width:520px;margin:20px auto 0;text-align:left">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
            <b style="font-size:17px">历次自评掌握趋势</b>
            <span class="tag ${delta > 0 ? "tag-success" : delta < 0 ? "tag-danger" : "tag-warning"}">${delta > 0 ? "↑ 提升 " + delta + " 个百分点" : delta < 0 ? "↓ 下降 " + Math.abs(delta) + " 个百分点" : "持平"}</span>
          </div>
          ${rows}
          ${collapsed ? `<div id="hist-extra" style="display:none">${all.slice(6).map(rowHtml).join("")}</div>` : ""}
          <div class="muted" style="font-size:12px;margin-top:8px">共 ${all.length} 次记录 · <span data-learning-status>${Account.learningStatus()}</span>${collapsed ? ` · <a href="#" id="hist-more" style="color:var(--c-primary)">查看全部</a>` : ""}</div>
        </div>`;
      } else if (saved) {
        histHtml = `<div style="max-width:520px;margin:16px auto 0;padding:12px 14px;border:1px solid var(--c-primary,#2563EB);background:rgba(37,99,235,.08);border-radius:10px;font-size:14px;line-height:1.6"><b style="color:var(--c-primary,#2563EB)">本次成绩 · </b><span data-learning-status>${Account.learningStatus()}</span>，再面一次就能看到趋势对比</div>`;
      } else {
        /* 未登录：结果页云端功能处原本「隐身」，补引导避免用户困惑；升级为醒目提示条，避免低调灰字被忽略 */
        histHtml = `<div style="max-width:520px;margin:16px auto 0;padding:12px 14px;border:1px solid var(--c-primary,#2563EB);background:rgba(37,99,235,.08);border-radius:10px;font-size:14px;line-height:1.6"><b style="color:var(--c-primary,#2563EB)">账户提示 · </b>登录后可保存成绩到云端，并留存历次趋势对比 · <a href="/account" style="color:var(--c-primary,#2563EB);font-weight:600">去登录 →</a></div>`;
      }
    } catch (e) {}
    if (!screen.isConnected) return;
    if (skipped.length === pool.length) histHtml = `<p class="muted">本轮未标记自评，不计入自评趋势；实战原回答仍可本机复盘。</p>`;
    else if (!saved && window.Account && Account.isLoggedIn()) histHtml = `<p class="muted">本轮报告未同步，可导出到本机。</p>`;
    setMain(`<div style="max-width:640px;margin:0 auto;text-align:left;overflow-wrap:anywhere">
      <h2>${U.icon("check")} ${U.esc(name)} · 面试报告</h2>
      <div class="grid" style="margin:16px auto;grid-template-columns:repeat(2,minmax(0,1fr))">
        <div class="card"><div class="num">${pool.length}</div><div class="label">题目</div></div>
        <div class="card"><div class="num">${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}</div><div class="label">用时</div></div>
        <div class="card"><div class="num" style="color:var(--c-success)">${mastery.master}</div><div class="label">掌握</div></div>
        <div class="card"><div class="num" style="color:var(--c-danger)">${mastery.unknown}</div><div class="label">不会</div></div>
        <div class="card"><div class="num" style="color:var(--c-warning)">${mastery.familiar}</div><div class="label">不熟悉</div></div>
        <div class="card"><div class="num" id="mock-skip-count">${skipped.length}</div><div class="label">${deep?"未自评":"未作答"}</div></div>
      </div>
      <p class="secondary">${U.esc(years)} · 已自评 ${pool.length - skipped.length}/${pool.length} 题${skipped.length === pool.length ? "" : ` · 自评掌握率 ${Math.round(mastery.master / pool.length * 100)}%`}</p>
      <div class="card" style="max-width:640px;margin:12px auto;text-align:left">
        <div class="pf-card-head"><h2>下一步建议</h2><span class="muted" style="font-size:12px">按优先级排序</span></div>
        <ol class="mock-suggestions" style="margin:0;padding-left:20px;font-size:14px;line-height:1.8">${recItems.join("")}</ol>
      </div>
      ${weak.length ? `<div class="note" style="max-width:640px;margin:0 auto 10px">已自动加入错题本 <b>${weak.length}</b> 题 · <a href="${weakLink}">去错题本复习 →</a></div>` : ""}
      ${resultHtml}
      ${depthReport?.html || ""}
      <p class="secondary">抽题范围：${U.esc(covKeys.join("、") || "—")}</p>
      ${histHtml}
      <div class="pill-row" style="justify-content:center">
        <button class="btn btn-primary" id="exp">${U.icon("download")} ${deep?"导出报告（含原回答）":"导出报告(MD)"}</button>
        <a class="btn" href="/mock?pos=${pos.id}">${U.icon("refresh")} 再面一次</a>
      </div></div>`);
    $("#exp").onclick = () => U.download("模拟面试报告.md", md+(depthReport?.md||""), "text/markdown");
    const histMore = $("#hist-more");
    if (histMore) histMore.onclick = (e) => {
      e.preventDefault();
      const ex = $("#hist-extra");
      const open = ex.style.display === "none";
      ex.style.display = open ? "block" : "none";
      histMore.textContent = open ? "收起" : "查看全部";
    };
  }

  /* ============================ 管理员：登录 ============================ */
  async function openAdminLogin() {
    if (!(await Auth.hasAdmin())) {
      const m = U.modal({ title: "设置管理员密码", closable: true });
      m.body.innerHTML = `<div class="note">首次使用，请设置管理员密码。该密码仅用于当前浏览器本地权限隔离，使用浏览器 Crypto API 哈希后保存，不会以明文存储，也非服务端安全认证。</div>
        <label class="field"><span>管理员密码</span><input type="password" id="pw1" /></label>
        <label class="field"><span>确认密码</span><input type="password" id="pw2" /></label>`;
      const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "设置并登录";
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消";
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      const doSetup = async () => {
        const a = $("#pw1").value, b = $("#pw2").value;
        if (a.length < 6) { U.toast("密码至少 6 位", "warn"); return; }
        if (a !== b) { U.toast("两次输入不一致", "error"); return; }
        await Auth.setup(a); Auth.login(); m.close(); U.toast("管理员已设置并登录", "success"); renderTopbar(); route();
      };
      ok.onclick = doSetup; cancel.onclick = m.close;
      return;
    }
    const m = U.modal({ title: "管理员登录", closable: true });
    m.body.innerHTML = `<label class="field"><span>管理员密码</span><input type="password" id="pw" /></label>
      <div class="note">提示：管理员密码仅用于本机权限隔离。忘记密码可在浏览器开发者工具清除 IndexedDB 中 settings 表的 adminHash 后重新设置。</div>`;
    const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "登录";
    const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消";
    m.foot.appendChild(cancel); m.foot.appendChild(ok);
    const login = async () => {
      const okv = await Auth.verify($("#pw").value);
      if (!okv) { U.toast("密码错误", "error"); return; }
      Auth.login(); m.close(); U.toast("登录成功", "success"); renderTopbar(); route();
    };
    ok.onclick = login; $("#pw").addEventListener("keydown", e => { if (e.key === "Enter") login(); });
  }

  /* ============================ 管理员操作审计（本机） ============================ */
  const Audit = (() => {
    const KEY = "iti_admin_audit_v1";
    const MAX = 300;
    const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
    const log = (action, detail) => {
      if (!action) return;
      const user = (window.Account && Account.getUser && Account.getUser()) || null;
      const rows = read();
      rows.unshift({ at: Date.now(), action: String(action).slice(0, 60), detail: String(detail || "").slice(0, 500), user: user ? (user.email || user.nick || "") : "本机管理员" });
      try { localStorage.setItem(KEY, JSON.stringify(rows.slice(0, MAX))); } catch (e) {}
    };
    return { log, all: read, clear: () => { try { localStorage.removeItem(KEY); } catch (e) {} } };
  })();
  window.Audit = Audit;

  async function pageAdminAudit() {
    document.title = "审计日志 · IT面试题库";
    const render = (filter) => {
      const rows = Audit.all().filter(x => !filter || ((x.action || "") + " " + (x.detail || "") + " " + (x.user || "")).toLowerCase().includes(filter.toLowerCase()));
      const body = $("#audit-body");
      if (!body) return;
      body.innerHTML = rows.length ? `<table class="data"><thead><tr><th>时间</th><th>操作</th><th>详情</th><th>操作人</th></tr></thead><tbody>${rows.map(r => `<tr><td class="muted" style="white-space:nowrap">${U.fmtDate(r.at)}</td><td><span class="tag tag-outline">${U.esc(r.action)}</span></td><td>${U.esc(r.detail || "")}</td><td class="muted">${U.esc(r.user || "")}</td></tr>`).join("")}</tbody></table>` : `<div class="empty"><div class="em-ic">${U.icon("fileText")}</div><p>暂无审计记录</p></div>`;
      const count = $("#audit-count"); if (count) count.textContent = rows.length + " 条";
    };
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>审计日志</span></div>
      <h1>审计日志 <span class="muted" id="audit-count" style="font-size:16px"></span></h1>
      <p class="secondary">记录本机管理员在报错反馈、内容质量等页面的关键操作，最多保留 300 条；用于回溯，不作为服务端安全审计。</p>
      <div class="toolbar"><input id="audit-q" class="full" style="max-width:300px" placeholder="搜索操作/详情/操作人…"><span class="spacer"></span><button class="btn btn-sm" id="audit-export">${U.icon("download")} 导出 JSON</button><button class="btn btn-sm btn-danger" id="audit-clear">清空</button></div>
      <div id="audit-body" class="muted" style="padding:12px 0">加载中…</div>`);
    render("");
    $("#audit-q").addEventListener("input", U.debounce(e => render(e.target.value.trim()), 200));
    $("#audit-export").onclick = () => U.download("admin-audit-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(Audit.all(), null, 2), "application/json");
    $("#audit-clear").onclick = async () => {
      if (!(await U.confirm("清空本机审计日志？不可恢复。", { okText: "清空" }))) return;
      Audit.clear(); render(""); U.toast("审计日志已清空", "info");
    };
  }

  /* ============================ 管理员：内容质量 ============================ */
  async function pageAdminQuality() {
    document.title = "内容质量 · IT面试题库";
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>内容质量</span></div>
      <h1>内容质量</h1>
      <p class="secondary">由 <code>python3 tools/content-audit.py</code> 生成的全库体检报告：近重复、来源失效、答案偏短、无来源。报告只做初筛，不自动下架题目；复核/忽略状态保存在本机。</p>
      <div id="cq-body" class="muted" style="padding:18px 0">加载中…</div>`);
    const box = document.getElementById("cq-body");
    if (!box) return;
    let r;
    try {
      const res = await fetch("/data/quality-report.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      r = await res.json();
    } catch (e) {
      box.innerHTML = `<div class="empty"><div class="em-ic">${U.icon("alert")}</div><h3>报告还没生成</h3><p class="muted">在仓库执行：<code>python3 tools/content-audit.py</code>，然后重新发布。</p></div>`;
      return;
    }
    const CK_IGNORED = "iti_quality_ignored_v1";
    const CK_REVIEWED = "iti_quality_reviewed_v1";
    const loadSet = (k) => { try { const a = JSON.parse(localStorage.getItem(k) || "[]"); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } };
    const saveSet = (k, set) => { try { localStorage.setItem(k, JSON.stringify([...set])); } catch (e) {} };
    const ignored = loadSet(CK_IGNORED);
    const reviewed = loadSet(CK_REVIEWED);
    let showIgnored = false;
    const keyOf = (kind, d) => kind === "dup" ? `dup:${d.a.id}:${d.b.id}` : `${kind}:${d.id}`;
    const rowActions = (key) => `<span style="margin-left:8px;white-space:nowrap"><button class="btn btn-sm" data-cq="review" data-key="${U.esc(key)}">${reviewed.has(key) ? "✓ 已复核" : "标记复核"}</button> <button class="btn btn-sm" data-cq="ignore" data-key="${U.esc(key)}">${ignored.has(key) ? "恢复" : "忽略"}</button></span>`;
    const allKeys = [];
    (r.duplicates || []).forEach(d => allKeys.push(keyOf("dup", d)));
    (r.brokenSources || []).forEach(d => allKeys.push(keyOf("src", d)));
    (r.shortAnswers || []).forEach(d => allKeys.push(keyOf("short", d)));
    (r.noSource || []).forEach(d => allKeys.push(keyOf("nosrc", d)));
    const card = (n, label, cls) => `<div class="stat"><div class="num" style="${cls ? "color:var(--c-" + cls + ")" : ""}">${n ?? 0}</div><div class="label">${label}</div></div>`;
    const qlink = (x) => `<a href="/admin/question/${x.id}">#${x.id} ${U.esc((x.title || "").slice(0, 60))}</a>`;
    const section = (title, list, kind, render, empty) => {
      const visible = (list || []).filter(d => showIgnored || !ignored.has(keyOf(kind, d)));
      const hidden = (list || []).length - visible.length;
      return `<div class="card" style="margin-top:16px"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">${title}</h2><span class="muted" style="font-size:12px">${visible.length} 条${hidden ? " · 已忽略 " + hidden : ""}</span></div>${visible.length ? `<div class="muted" style="font-size:13px;line-height:1.9">${visible.slice(0, 60).map(render).join("")}</div>` : `<div class="muted">${hidden ? "已全部忽略（可点上方“显示已忽略”）" : empty}</div>`}</div>`;
    };
    const render = () => {
      const s = r.summary || {};
      const ignoredTotal = [...new Set(allKeys)].filter(k => ignored.has(k)).length;
      box.innerHTML = `<div class="stat-grid">
          ${card(s.total, "总题数")}${card(s.nearDuplicates, "近重复对", "warning")}${card(s.brokenSources, "来源失效", "danger")}
          ${card(s.shortAnswers, "答案偏短", "warning")}${card(s.noSource, "无来源", "warning")}${card(reviewed.size, "已复核")}
        </div>
        <div class="pill-row" style="margin:10px 0 0;align-items:center">
          <span class="muted" style="font-size:12px">生成时间：${U.esc(r.generatedAt || "—")} · 来源 404/410 计“失效”，403/超时计“未知”；状态仅存本机。</span>
          <span class="spacer"></span>
          <button class="btn btn-sm" id="cq-toggle">${showIgnored ? "隐藏已忽略" : "显示已忽略"} (${ignoredTotal})</button>
        </div>
        ${section("近重复（建议人工合并）", r.duplicates || [], "dup", d => `<div>相似度 <b>${d.similarity}</b>：${qlink(d.a)} ↔ ${qlink(d.b)} <span class="muted">· ${U.esc(d.category || "")}</span>${rowActions(keyOf("dup", d))}</div>`, "本次没有发现 ≥0.82 的近重复。")}
        ${section("来源失效（404/410）", r.brokenSources || [], "src", d => `<div>${qlink(d)} <span class="tag tag-danger">${U.esc(d.status)}</span> <span class="muted">${U.esc(d.url)}</span>${rowActions(keyOf("src", d))}</div>`, "没有发现 404/410 来源。")}
        ${section("答案偏短（<200 字）", r.shortAnswers || [], "short", d => `<div>${qlink(d)} <span class="muted">· ${d.length} 字 · ${U.esc(d.category || "")}</span>${rowActions(keyOf("short", d))}</div>`, "没有偏短答案。")}
        ${section("无来源（非 http）", r.noSource || [], "nosrc", d => `<div>${qlink(d)} <span class="muted">· ${U.esc(d.source || "空")}</span>${rowActions(keyOf("nosrc", d))}</div>`, "所有题都有 http 来源。")}`;
      $("#cq-toggle").onclick = () => { showIgnored = !showIgnored; render(); };
      box.querySelectorAll("[data-cq]").forEach(b => {
        b.onclick = () => {
          const key = b.dataset.key;
          if (b.dataset.cq === "review") {
            if (reviewed.has(key)) reviewed.delete(key); else reviewed.add(key);
            saveSet(CK_REVIEWED, reviewed);
            if (window.Audit) Audit.log("quality.review", (reviewed.has(key) ? "标记已复核 " : "取消复核 ") + key);
          } else {
            if (ignored.has(key)) ignored.delete(key); else ignored.add(key);
            saveSet(CK_IGNORED, ignored);
            if (window.Audit) Audit.log("quality.ignore", (ignored.has(key) ? "忽略 " : "恢复 ") + key);
          }
          render();
        };
      });
    };
    render();
  }

  /* ============================ 管理员：仪表盘 ============================ */
  async function pageAdminDashboard() {
    const s = await Services.stats();
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>仪表盘</span></div>
      <h1>管理员仪表盘</h1>
      <div class="stat-grid">
        <div class="stat"><div class="num">${s.total}</div><div class="label">题目总数</div></div>
        <div class="stat"><div class="num" style="color:var(--c-success)">${s.published}</div><div class="label">已发布</div></div>
        <div class="stat"><div class="num" style="color:var(--c-warning)">${s.draft}</div><div class="label">草稿</div></div>
        <div class="stat ai"><div class="num">${s.ai}</div><div class="label">AI 生成</div></div>
      </div>
      <div class="card" id="data-health" style="margin-top:20px">
        <div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">数据健康（发布版本 / 分片 / 页面）</h2></div>
        <div id="dh-body" class="muted">正在读取线上版本…</div>
      </div>
      <div class="card" id="quality-todo" style="margin-top:20px">
        <div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">内容质量待办</h2><a class="more" href="/admin/quality">完整报告 →</a></div>
        <div id="quality-body" class="muted">统计中…</div>
      </div>
      <div class="grid grid-cols-2" style="margin-top:20px">
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">技术体系分布</h2></div><div id="c1" style="height:280px" role="img" aria-label="技术体系题目分布图"></div></div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">难度分布</h2></div><div id="c2" style="height:280px" role="img" aria-label="题目难度分布图"></div></div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">题型分布</h2></div><div id="c3" style="height:280px" role="img" aria-label="题型分布图"></div></div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">AI 评分分布</h2></div><div id="c4" style="height:280px" role="img" aria-label="AI 评分分布图"></div></div>
      </div>
      <div class="grid grid-cols-2" style="margin-top:20px">
        <div class="card"><h2 style="font-size:16px">题目不足的分类（<5题）</h2>${s.insufficient.length ? `<table class="data">${s.insufficient.map(x => `<tr><td>${U.esc(x.name)}</td><td>${x.count}</td></tr>`).join("")}</table>` : '<div class="muted">无</div>'}</div>
        <div class="card"><h2 style="font-size:16px">空分类</h2>${s.empty.length ? `<div class="pill-row">${s.empty.map(n => `<span class="tag tag-warning">${U.esc(n)}</span>`).join("")}</div>` : '<div class="muted">无</div>'}</div>
      </div>
      <div class="grid grid-cols-2" style="margin-top:20px">
        <div class="card"><h2 style="font-size:16px">最近 AI 生成</h2>${s.aiLogs.length ? `<table class="data">${s.aiLogs.map(l => `<tr><td>${U.esc(l.positionName || "-")}</td><td>${l.genCount || 0}题</td><td class="muted">${U.fmtDate(l.createdAt)}</td></tr>`).join("")}</table>` : '<div class="muted">暂无</div>'}</div>
        <div class="card"><h2 style="font-size:16px">收藏排行</h2>${s.topFav.length ? `<table class="data">${s.topFav.map(q => `<tr><td><a href="/question/${q.id}">${U.esc(q.title)}</a></td><td>${q.favorites}</td></tr>`).join("")}</table>` : '<div class="muted">暂无</div>'}</div>
      </div>
      <div class="grid grid-cols-2" style="margin-top:20px">
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">访问统计</h2></div>
          ${Stats.cfEnabled()
            ? `<div class="muted" style="margin-bottom:8px">已接入云端统计（Cloudflare Worker），下方为访客地域分布。</div>`
            : `<div style="text-align:center;padding:24px 16px"><div style="font-size:48px;margin-bottom:8px">${U.icon("barChart")}</div><p class="muted" style="margin-bottom:16px">配置云端统计接口后可查看访客地域分布与浏览量</p><a class="btn" href="/admin/settings">前往配置 →</a></div>`}
          ${Stats.cfEnabled() ? `<div id="c-geo" style="height:240px;margin-top:12px" role="img" aria-label="访客地域分布图"><div class="muted" style="text-align:center;padding:40px 0">正在加载访客数据…</div></div>` : ""}
        </div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">本机浏览最多题目 Top</h2></div><div id="c-topq"></div></div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">搜索反馈</h2></div><div id="c-searches"></div></div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">转化漏斗</h2></div><div id="c-funnel"></div></div>
        <div class="card"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">搜索收录监控</h2></div>
          <div class="pill-row" style="flex-wrap:wrap">
            <a class="btn btn-sm" href="https://search.google.com/search-console" target="_blank" rel="noopener">Google Search Console</a>
            <a class="btn btn-sm" href="https://ziyuan.baidu.com/site" target="_blank" rel="noopener">百度搜索资源平台</a>
            <a class="btn btn-sm" href="/sitemap.xml" target="_blank" rel="noopener">Sitemap</a>
          </div>
          <div class="muted" style="font-size:12px;margin-top:8px">收录与点击数据以平台后台为准；每周记录一次覆盖率、点击量与 Top 查询。</div>
        </div>
      </div>
    `, () => {
      const axisColor = App.getTheme() === "dark" ? "#aeb9c9" : "#475569";
      /* 数据健康卡（20261020）：读构建产物 build-info + 线上 version/manifest，三套版本必须一致。
         线上任何一项对不上就用红字提示，不再靠人肉发现。 */
      (async function loadDataHealth() {
        const box = document.getElementById("dh-body");
        if (!box) return;
        const j = async (u) => { const r = await fetch(u + (u.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); };
        try {
          const [bi, ver, man] = await Promise.all([
            j("/data/build-info.json"), j("/data/version.json"), j("/data/manifest.json")
          ]);
          const checks = [
            ["version.json", ver.version === bi.version && ver.publishedAt === bi.publishedAt],
            ["manifest", man.version === bi.version && man.publishedAt === bi.publishedAt],
            ["题数", bi.qPages === bi.count],
            ["分片", bi.shards >= 1],
            ["sitemap", bi.sitemapEntries > 0],
          ];
          const bad = checks.filter(x => !x[1]);
          box.innerHTML = `<div class="pill-row" style="margin-bottom:10px">` +
            checks.map(([n, ok]) => `<span class="tag ${ok ? "tag-success" : "tag-danger"}">${ok ? "✓" : "✗"} ${n}</span>`).join("") +
            `</div><table class="data"><tbody>
              <tr><td>线上 version</td><td><b>${ver.version}</b> · ${U.fmtDate(ver.publishedAt)}</td></tr>
              <tr><td>发布题数</td><td>${bi.count}（q 页 ${bi.qPages} / 分类页 ${bi.cPages} / 岗位页 ${bi.pPages}）</td></tr>
              <tr><td>manifest / 分片</td><td>${man.version} / ${bi.shards} 片</td></tr>
              <tr><td>sitemap</td><td>${bi.sitemapEntries} 条</td></tr>
              <tr><td>构建时间</td><td>${bi.builtAt ? U.fmtDate(Date.parse(bi.builtAt)) : "—"}</td></tr>
            </tbody></table>` +
            (bad.length ? `<p class="muted" style="color:var(--c-danger);margin:8px 0 0">发现 ${bad.length} 项不一致：${bad.map(x => x[0]).join("、")}。请检查发布链路或重新构建。</p>`
              : `<p class="muted" style="color:var(--c-success);margin:8px 0 0">三套版本一致，线上数据健康。</p>`);
        } catch (e) {
          box.innerHTML = `<div class="muted">读取失败：${U.esc(e && e.message || e)}。如果这是旧版构建，重新发一次版即可生成 build-info.json。</div>`;
        }
      })();
      /* 内容质量待办（20261020）：先把最容易翻车的几类挑出来，管理端不用逐题翻。
         只看已发布题；答案 <80 字、无来源 URL、AI 分 0/未复核、归一化标题重复。 */
      (function renderQualityTodo() {
        const box = document.getElementById("quality-body");
        if (!box) return;
        const qs = (Services.questions || []).filter(q => q.status === "published");
        const shortAns = qs.filter(q => (q.answer || "").trim().length > 0 && (q.answer || "").trim().length < 80);
        const noSrc = qs.filter(q => !/^https?:\/\//i.test(String(q.source || "").trim()));
        const noReview = qs.filter(q => !q.reviewedAt || !(q.aiScore || 0));
        const norm = (t) => String(t || "").toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");
        const seen = new Map(), dups = [];
        qs.forEach(q => { const k = norm(q.title); if (!k) return; if (seen.has(k)) dups.push(q); else seen.set(k, q); });
        const row = (label, arr, cls) => `<div style="display:flex;align-items:center;gap:8px;margin:8px 0;flex-wrap:wrap">
          <span class="tag ${cls}">${label}</span><b>${arr.length}</b>
          ${arr.slice(0, 4).map(q => `<a class="tag tag-outline" href="/admin/question/${q.id}" title="${U.esc(q.title)}">#${q.id} ${U.esc((q.title || "").slice(0, 18))}</a>`).join("")}
        </div>`;
        box.innerHTML = row("答案过短", shortAns, "tag-warning") + row("无来源链接", noSrc, "tag-outline") + row("AI 未复核/0 分", noReview, "tag-outline") + row("疑似重复标题", dups, "tag-danger")
          + `<div class="muted" style="font-size:12px;margin-top:6px">提示：答案过短、无来源、疑似重复都可能被用户报错；处理完刷新即可。</div>`;
      })();

      /* 本地浏览最多题目（不依赖 echarts，同步渲染） */
      const localStats = Stats.getLocalStats();
      const tq = localStats.topQuestions || [];
      const topBox = document.getElementById("c-topq");
      if (topBox) {
        if (!tq.length) topBox.innerHTML = '<div class="muted">暂无浏览记录</div>';
        else topBox.innerHTML = `<table class="data"><thead><tr><th>#</th><th>题目</th><th>浏览</th></tr></thead><tbody>${tq.slice(0, 15).map((x, i) => { const q = Services.questions.find(z => z.id === parseInt(x.id)); return `<tr><td>${i + 1}</td><td>${q ? `<a href="/question/${q.id}">${U.esc(q.title)}</a>` : "题目#" + U.esc(x.id)}</td><td>${x.views}</td></tr>`; }).join("")}</tbody></table>`;
      }
      const searchBox = document.getElementById("c-searches");
      if (searchBox) {
        const zero = (localStats.searches || []).filter(x => !x.count).slice(0, 15);
        searchBox.innerHTML = zero.length
          ? `<div class="muted" style="margin-bottom:8px">零结果关键词（本机最近记录）</div><div class="pill-row">${zero.map(x => `<span class="tag tag-warning">${U.esc(x.term)}</span>`).join("")}</div>`
          : '<div class="muted">暂无零结果搜索</div>';
      }
      const funnelBox = document.getElementById("c-funnel");
      if (funnelBox) {
        const eventCount = (name) => (localStats.events || []).filter(x => x.name === name).length;
        const searches = (localStats.searches || []).length;
        const roleEntries = eventCount("role_entry");
        const quizStarts = eventCount("quiz_start");
        const questionViews = eventCount("quiz_question");
        const quizDone = (localStats.quizzes || []).length;
        const rows = [
          ["访问", localStats.total || 0],
          ["搜索/选岗位", searches + roleEntries],
          ["开始小测", quizStarts],
          ["进入答题", questionViews],
          ["完成小测", quizDone]
        ];
        const base = rows[0][1] || 1;
        funnelBox.innerHTML = rows.map(([name, value], i) => `<div style="display:flex;align-items:center;gap:10px;margin:7px 0"><span style="width:82px;color:var(--muted);font-size:12px">${name}</span><div style="flex:1;height:8px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${Math.max(2, Math.round(value / (i ? base : 1) * 100))}%;background:${i === rows.length - 1 ? "#10b981" : "#2563eb"}"></div></div><b style="min-width:38px;text-align:right">${value}</b></div>`).join("");
      }
      /* 图表区统一走按需加载的 echarts（失败静默，不影响面板其余内容） */
      U.loadScript("echarts", U.ECHARTS_URL).then(() => {
        const mk = (id, type, data, name) => { const box = $(id); box.classList.add("chart-fade"); const c = echarts.init(box); charts.push(c); c.setOption({ tooltip: { trigger: type === "pie" ? "item" : "axis" }, legend: type === "pie" ? { textStyle: { color: axisColor } } : undefined, xAxis: type === "bar" ? { type: "category", data: data.map(d => d[0]), axisLabel: { color: axisColor, rotate: 30 } } : undefined, yAxis: type === "bar" ? { type: "value", axisLabel: { color: axisColor } } : undefined, series: [{ type, data: type === "pie" ? data.map(d => ({ name: d[0], value: d[1] })) : data.map(d => d[1]), name, itemStyle: { color: type === "pie" ? undefined : "#2563EB" }, label: { color: axisColor } }] }); };
        mk("#c1", "bar", Object.entries(s.byCat).filter(([, v]) => v > 0).slice(0, 12), "题目数");
        mk("#c2", "pie", Object.entries(s.byDiff), "难度");
        mk("#c3", "bar", Object.entries(s.byType), "题型");
        mk("#c4", "pie", Object.entries(s.byAiBand), "AI评分");
        /* 可选 Cloudflare Worker 地域分布（20260927d：加载/失败状态可视化，失败可重试。
           旧版失败时静默吞掉 → 该区域永远空白，看起来像「没显示」。 */
        if (Stats.cfEnabled()) {
          const drawGeo = (st) => {
            const geo = (st && st.byCountry) || {};
            const geoArr = Object.entries(geo).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 12);
            const geoBox = document.getElementById("c-geo");
            if (!geoBox) return;
            if (geoArr.length) { geoBox.classList.add("chart-fade"); const c = echarts.init(geoBox); charts.push(c); c.setOption({ tooltip: { trigger: "item" }, series: [{ type: "pie", radius: ["42%", "70%"], data: geoArr.map(([k, v]) => ({ name: countryName(k), value: v })), label: { color: axisColor } }] }); }
            else geoBox.innerHTML = '<div class="muted" style="text-align:center;padding:40px 0">暂无访客数据</div>';
          };
          const geoFail = () => {
            const geoBox = document.getElementById("c-geo");
            if (!geoBox) return;
            geoBox.innerHTML = '<div class="muted" style="text-align:center;padding:32px 0">云端访客数据加载失败（网络或接口暂时不可用）<br><a href="javascript:void(0)" id="geo-retry">重试</a>　<a href="/admin/settings">检查接口设置 →</a></div>';
            const r = document.getElementById("geo-retry");
            if (r) r.onclick = loadGeo;
          };
          const loadGeo = () => {
            const geoBox = document.getElementById("c-geo");
            if (geoBox && !geoBox.dataset.ready) geoBox.innerHTML = '<div class="muted" style="text-align:center;padding:40px 0">正在加载访客数据…</div>';
            Stats.cfGetStats(true).then(st => { if (st) { const b = document.getElementById("c-geo"); if (b) b.dataset.ready = "1"; drawGeo(st); } else geoFail(); }).catch(geoFail);
          };
          loadGeo();
        }
      }).catch(() => {
        /* echarts 加载失败时，地域分布卡片也不能留在「加载中」假状态 */
        const geoBox = document.getElementById("c-geo");
        if (geoBox && !geoBox.dataset.ready) geoBox.innerHTML = '<div class="muted" style="text-align:center;padding:40px 0">图表组件加载失败，请检查网络后刷新重试</div>';
      });
    });
  }

  /* ============================ 管理员：题目管理 ============================ */
  async function pageAdminQuestions() {
    const qs = Services.questions.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>题目管理</span></div>
      <div class="section-head"><h2>题目管理（${qs.length}）</h2>
        <div><a class="btn btn-ai" href="/admin/question/new">${U.icon("plus")} 新增题目</a>
        <a class="btn" href="/admin/ai">${U.icon("sparkles")} AI 出题</a></div></div>
      <div class="toolbar"><input id="f" class="full" style="max-width:300px" placeholder="筛选标题…" /></div>
      <div class="card" style="padding:0"><table class="data"><thead><tr><th>标题</th><th>分类</th><th>难度</th><th>题型</th><th>状态</th><th>来源</th><th>AI</th><th>操作</th></tr></thead><tbody id="tb"></tbody></table></div>`);
    const render = (filter) => {
      const tb = $("#tb");
      const arr = qs.filter(q => !filter || q.title.indexOf(filter) >= 0).slice(0, 100);
      tb.innerHTML = arr.map(q => `<tr>
        <td><a href="/question/${q.id}">${U.esc(q.title)}</a></td>
        <td>${U.esc(q.catName || "-")}</td>
        <td><span class="tag diff-${q.difficulty}">${q.difficulty}</span></td>
        <td>${U.esc(q.type)}</td>
        <td><span class="tag ${q.status === "published" ? "tag-success" : q.status === "draft" ? "tag-warning" : "tag-danger"}">${q.status === "published" ? "已发布" : q.status === "draft" ? "草稿" : "下线"}</span></td>
        <td>${U.esc(q.source)}</td><td>${q.aiScore || 0}</td>
        <td class="row">
          <a class="btn btn-sm" href="/admin/question/${q.id}">${U.icon("edit")}</a>
          <button class="btn btn-sm" data-dup="${q.id}">${U.icon("copy")}</button>
          <button class="btn btn-sm btn-danger" data-del="${q.id}">${U.icon("trash")}</button>
        </td></tr>`).join("");
      $$("#tb [data-del]").forEach(b => b.onclick = async () => { if (await U.confirm("删除该题？不可逆。", { danger: true })) { await Services.deleteQuestion(parseInt(b.dataset.del)); await Services.reload(); U.toast("已删除", "success"); render($("#f").value); } });
      $$("#tb [data-dup]").forEach(b => b.onclick = async () => { const nid = await Services.duplicateQuestion(parseInt(b.dataset.dup)); await Services.reload(); U.toast("已复制为草稿", "success"); App.go("/admin/question/" + nid); });
    };
    $("#f").addEventListener("input", U.debounce(e => render(e.target.value.trim()), 300));
    render("");
  }

  /* ============================ 标题查重（新增/AI生成入库前提示，不强制拦截） ============================ */
  function normTitleKey(t) { return String(t || "").replace(/\s+/g, "").replace(/[？?！!，,。．.；;：:、·\-—＿_（）()\[\]【】"]/g, "").toLowerCase(); }
  function findTitleDups(titles, excludeId) {
    const lib = new Map();
    Services.questions.forEach(q => { const k = normTitleKey(q.title); if (!lib.has(k)) lib.set(k, []); lib.get(k).push(q); });
    const statusText = s => s === "published" ? "已发布" : (s === "draft" ? "草稿" : "已下线");
    const seen = new Set();
    const dups = [];
    titles.forEach(t => {
      const k = normTitleKey(t);
      const reasons = [];
      (lib.get(k) || []).forEach(q => { if (q.id !== excludeId) reasons.push("题库已有 ID " + q.id + "《" + q.title + "》（" + statusText(q.status) + "）"); });
      if (seen.has(k)) reasons.push("与本批次其它题目重复");
      seen.add(k);
      if (reasons.length) dups.push({ title: t, reasons: reasons });
    });
    return dups;
  }
  async function confirmTitleDups(dups, okText) {
    if (!dups || !dups.length) return true;
    const lines = dups.slice(0, 8).map(d => "·《" + d.title + "》" + d.reasons.map(r => " → " + r).join("；"));
    const more = dups.length > 8 ? "（其余 " + (dups.length - 8) + " 条略）" : "";
    return U.confirm("发现 " + dups.length + " 个疑似重复标题" + (dups.length > 8 ? "（仅列前 8 条）" : "") + "：", { okText: okText || "仍要保存", note: lines.join("；") + more });
  }

  /* ============================ 管理员：题目编辑 ============================ */
  async function pageAdminQuestionEdit(id) {
    const isNew = !id || id === "new";
    const q = isNew ? { title: "", body: "", answer: "", difficulty: "中级", type: "简答题", status: "draft", tags: [], positionNames: [], years: "", remark: "", categoryId: null } : await Services.getEditingQuestion(parseInt(id));
    if (!q) { setMain(`<div class="empty">未找到题目</div>`); return; }
    const view=isNew?q:await Services.getQuestion(parseInt(id));
    if(view?._qualityPending&&!Services.isPrivateReviewedDraft(q)){setMain('<div class="card"><p>公开题已经校订。请先从正式题库同步新版，再打开编辑，避免把占位内容误保存。</p><a class="btn" href="/question/'+q.id+'">读取正式题目</a></div>');return;}
    const catOpts = (sel) => { const build = (pid, depth) => Services.childrenOf(pid).map(c => `<option value="${c.id}" ${sel === c.id ? "selected" : ""}>${"　".repeat(depth)}${U.esc(c.name)}</option>` + build(c.id, depth + 1)).join(""); return `<option value="">未分类</option>` + build(0, 0); };
    const flatCats = []; (function walk(nodes, prefix) { nodes.forEach(n => { const path = prefix ? prefix + " / " + n.name : n.name; flatCats.push({ id: n.id, name: n.name, path: path }); if (n.children && n.children.length) walk(n.children, path); }); })(Services.categoryTree(), "");
    const diffs = ["初级", "中级", "高级", "专家"];
    const types = Search.questionTypes;
    const allPos = Services.positions;
    const tagInput = (arr) => `<div class="tag-input" id="tag-box">${arr.map(t => `<span class="chip">${U.esc(t)}<span class="x" data-t="${U.esc(t)}">${U.icon("x")}</span></span>`).join("")}<input id="tag-add" placeholder="输入标签回车添加" /></div>`;
    const posByName = new Map(allPos.map(p => [Services.posFullName(p), p]));
    const posSelIds = (q.positionIds || []).slice();
    if (!posSelIds.length) (q.positionNames || []).forEach(n => { const pos = posByName.get(n); if (pos && posSelIds.indexOf(pos.id) < 0) posSelIds.push(pos.id); });
    const posInput = () => {
      const byStage = Services.positionsByStage();
      return byStage.map(s => {
        const seen = new Set();
        const uniq = s.list.filter(p => { if (Services.isHiddenPosition(p)) return false; if (seen.has(Services.posKey(p))) return false; seen.add(Services.posKey(p)); return true; });
        if (!uniq.length) return "";
        return `<div style="margin-bottom:10px"><div style="font-size:13px;font-weight:600;color:var(--muted);margin-bottom:6px">${U.esc(s.stage)}</div><div class="row" style="flex-wrap:wrap;gap:8px">${uniq.map(p => `<label class="chip" style="cursor:pointer;user-select:none"><input type="checkbox" name="f-pos" value="${p.id}" ${posSelIds.indexOf(p.id) >= 0 ? "checked" : ""} style="margin-right:4px">${U.esc(Services.posFullName(p))}</label>`).join("")}</div></div>`;
      }).join("");
    };

    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><a href="/admin/questions">题目管理</a><span class="sep">/</span><span>${isNew ? "新增" : "编辑"}</span></div>
      <div class="row" style="justify-content:space-between;margin-bottom:12px">
        <h1>${isNew ? "新增题目" : "编辑题目"}</h1>
        <div class="pill-row">
          <button class="btn" id="save-draft">保存草稿</button>
          <button class="btn btn-primary" id="save-pub">发布/保存</button>
          <button class="btn btn-ai" id="ai-opt">${U.icon("sparkles")} AI辅助</button>
        </div>
      </div>
      <label class="field"><span>题目标题</span><input id="f-title" value="${U.esc(q.title)}" /></label>
      <div id="f-title-dup" class="dup-hint" style="display:none"></div>
      <div class="grid grid-cols-2" style="gap:16px">
        <label class="field"><span>技术分类（可搜索）</span>
          <div class="combo" id="cat-combo">
            <input id="f-cat-text" class="full" placeholder="输入关键词搜索分类…" autocomplete="off" />
            <input type="hidden" id="f-cat" value="${q.categoryId != null ? q.categoryId : ""}" />
            <div class="combo-list" id="cat-list" style="display:none"></div>
          </div></label>
        <label class="field"><span>难度</span><select id="f-diff" class="full">${diffs.map(d => `<option ${q.difficulty === d ? "selected" : ""}>${d}</option>`).join("")}</select></label>
        <label class="field"><span>题型</span><select id="f-type" class="full">${types.map(t => `<option ${Search.questionType(q.type) === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
        <label class="field"><span>工作年限</span><input id="f-years" value="${U.esc(q.years || "")}" placeholder="如 1-3年" /></label>
        <label class="field"><span>状态</span><select id="f-status" class="full"><option value="draft" ${q.status === "draft" ? "selected" : ""}>草稿</option><option value="published" ${q.status === "published" ? "selected" : ""}>已发布</option><option value="offline" ${q.status === "offline" ? "selected" : ""}>下线</option></select></label>
        <label class="field"><span>技术标签</span>${tagInput(q.tags || [])}</label>
      <label class="field"><span>仅下线时：同分类替代题 ID（可选；无替代仍保留原题号与历史）</span><input id="f-withdraw-replacement" type="number" min="1" value="${U.esc(q._adminWithdrawal?.replacementId||"")}" /></label>
      </div>
      <label class="field"><span>适用岗位</span>${posInput()}</label>
      <div class="grid grid-cols-2" style="gap:16px">
        <div class="field"><span>题目正文（Markdown，支持直接粘贴图片）</span><div class="editor-split">
          <div class="editor-pane"><div class="pane-head"><span>编辑（可直接粘贴图片）</span></div><textarea id="f-body">${U.esc(q.body || "")}</textarea></div>
          <div class="editor-pane"><div class="pane-head"><span>预览</span></div><div class="preview-pane md" id="prev-body"></div></div>
        </div></div>
        <div class="field"><span>参考答案（Markdown，支持直接粘贴图片）</span><div class="editor-split">
          <div class="editor-pane"><div class="pane-head"><span>编辑（可直接粘贴图片）</span></div><textarea id="f-answer">${U.esc(q.answer || "")}</textarea></div>
          <div class="editor-pane"><div class="pane-head"><span>预览</span></div><div class="preview-pane md" id="prev-answer"></div></div>
        </div></div>
      </div>
      <label class="field"><span>管理员备注</span><input id="f-remark" value="${U.esc(q.remark || "")}" /></label>
      <div class="note">每次保存会自动创建版本记录，可在题目详情页恢复历史版本。</div>
    `, () => {
      const upd = () => { $("#prev-body").innerHTML = U.md($("#f-body").value); $("#prev-answer").innerHTML = U.md($("#f-answer").value); U.highlightAll($("#prev-answer")); };
      $("#f-body").addEventListener("input", upd); $("#f-answer").addEventListener("input", upd); upd();
      wireImagePaste("#f-body"); wireImagePaste("#f-answer");
      wireTagInput("#tag-box", "#tag-add");
      wireCombo("#f-cat-text", "#f-cat", "#cat-list", flatCats);
      /* 实时相似题提示（20260919m）：此前手动新增只有「保存时」的精确标题比对（findTitleDups），
         输入过程中毫无提醒 —— 等保存弹窗才发现重复，题已经写完了。这里复用投稿页同一套
         二元组 Dice（Submit.dupMatches，submit.js 提供），停键 250ms 就地提示相似题，
         **不拦截保存**：拦截仍由 save() 里的 findTitleDups 兜底，两层语义不同（提示 vs 确认）。 */
      const dupBox = $("#f-title-dup");
      let dupTimer = null;
      const checkTitleDup = () => {
        if (dupTimer) clearTimeout(dupTimer);
        dupTimer = setTimeout(() => {
          if (!dupBox) return;
          const fn = window.Submit && Submit.dupMatches;
          const t = $("#f-title").value.trim();
          if (!fn || t.length < 4) { dupBox.style.display = "none"; dupBox.innerHTML = ""; return; }
          const hits = fn(t, Services.questions || [], 0.6, isNew ? null : q.id).slice(0, 3);
          if (!hits.length) { dupBox.style.display = "none"; dupBox.innerHTML = ""; return; }
          dupBox.style.display = "";
          dupBox.innerHTML = "⚠️ 题库里有 " + hits.length + " 道相似题："
            + hits.map(h => ` <a href="/question/${h.id}">《${U.esc(h.title)}》${Math.round(h.d * 100)}%</a>`).join("、")
            + "（保存前会再拦一次）";
        }, 250);
      };
      $("#f-title").addEventListener("input", checkTitleDup);
      checkTitleDup();
    });

    async function save(status) {
      const tags = $$("#tag-box .chip").map(c => c.dataset.t);
      const posBoxes = $$("input[name='f-pos']:checked");
      const posIds = posBoxes.map(cb => parseInt(cb.value));
      const posNames = posBoxes.map(cb => { const pos = Services.getPosition(parseInt(cb.value)); return pos ? Services.posFullName(pos) : ""; }).filter(Boolean);
      const data = {
        title: $("#f-title").value.trim() || "未命名题目",
        body: $("#f-body").value, answer: $("#f-answer").value,
        categoryId: $("#f-cat").value ? parseInt($("#f-cat").value) : null,
        difficulty: $("#f-diff").value, type: $("#f-type").value, years: $("#f-years").value.trim(),
        status: status,_withdrawalReplacementId:status==="offline"&&$("#f-withdraw-replacement").value?Number($("#f-withdraw-replacement").value):null, tags: tags, positionIds: posIds, positionNames: posNames, remark: $("#f-remark").value.trim()
      };
      const dup = findTitleDups([data.title], isNew ? null : q.id);
      if (dup.length && !(await confirmTitleDups(dup))) { U.toast("已取消保存，请检查重复题目", "warn"); return; }
      if (isNew) { const nid = await Services.addQuestion(Object.assign(data, { source: "manual" })); await Services.reload(); U.toast("已保存", "success"); App.go("/admin/question/" + nid); }
      else { await Services.updateQuestion(q.id, data); await Services.reload(); U.toast("本机已保存并生成版本，线上变更需审核发布", "success"); }
    }
    $("#save-draft").onclick = () => save("draft");
    $("#save-pub").onclick = () => save($("#f-status").value || "published");
    $("#ai-opt").onclick = () => openOptimizeModal(q, true);
  }
  /* ---------- 编辑器粘贴图片：压缩为 JPEG data URL，以 Markdown 图片插入光标处 ---------- */
  function pasteLoadImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("图片文件无法读取")); };
      img.src = url;
    });
  }
  function pasteCompress(file, maxDim, quality) {
    return pasteLoadImage(file).then(img => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      return { dataUrl: c.toDataURL("image/jpeg", quality), w: w, h: h };
    });
  }
  function pasteInsert(ta, text) {
    const s = ta.selectionStart == null ? ta.value.length : ta.selectionStart;
    const e = ta.selectionEnd == null ? ta.value.length : ta.selectionEnd;
    ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
    const pos = s + text.length;
    ta.selectionStart = ta.selectionEnd = pos;
    ta.focus();
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  /* ---------- 图片外置助手：data URL → 二进制 → 仓库文件 assets/q/ ---------- */
  function dataUrlToBytes(dataUrl) {
    const b64 = dataUrl.split(",")[1] || "";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  /* Public image migration is now part of the same trusted proposal.
     Draft images remain entirely in this browser. */
  async function sanitizedImageData(dataUrl){
    const m=/^data:image\/(jpeg|jpg|png|webp);base64,/i.exec(dataUrl);
    if(!m)throw Error("仅支持静态JPEG/PNG/WebP；动画或SVG保留原内容，需单独处理");
    const bytes=dataUrlToBytes(dataUrl);
    const file=new Blob([bytes],{type:"image/"+m[1]});
    let r=await pasteCompress(file,1400,.85);
    if(r.dataUrl.length>500*1024)r=await pasteCompress(file,1000,.7);
    if(r.dataUrl.length>500*1024)throw Error("图片压缩后仍超过500KB");
    return r.dataUrl;
  }
  function wireImagePaste(sel) {
    const ta = $(sel); if (!ta) return;
    ta.addEventListener("paste", e => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      let file = null;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.kind === "file" && it.type && it.type.indexOf("image/") === 0) { file = it.getAsFile(); if (file) break; }
      }
      if (!file) return;  // 纯文本粘贴走默认行为
      e.preventDefault();
      pasteCompress(file, 1400, 0.85)
        .then(r => r.dataUrl.length > 500 * 1024 ? pasteCompress(file, 1000, 0.7) : r)
        .then(r => {
          if (r.dataUrl.length > 500 * 1024) { U.toast("图片过大（" + U.fmtSize(r.dataUrl.length) + "），已尝试压缩仍超 500KB，请缩小后再粘贴", "warn"); return null; }
          return r;
        })
        .then(async r => {
          if (!r) return;
          // Do not upload on paste. Explicit public save + verified CI externalizes the image.
          pasteInsert(ta, "\n![粘贴图片](" + r.dataUrl + ")\n");
          U.toast("已插入图片 " + r.w + "×" + r.h + "（" + U.fmtSize(r.dataUrl.length) + "）", "success");
        })
        .catch(err => U.toast("图片处理失败：" + err.message, "error"));
    });
  }
  function wireTagInput(boxSel, inputSel) {
    const box = $(boxSel); if (!box) return;
    // 事件委托：无论初始渲染还是动态添加的标签，点击 .x 即可删除对应 chip（覆盖 SVG 命中/穿透问题）
    box.addEventListener("click", e => {
      const x = e.target.closest(".x");
      if (x) { const chip = x.closest(".chip"); if (chip) chip.remove(); }
    });
    const input = inputSel ? $(inputSel) : null;
    if (input) input.addEventListener("keydown", e => {
      if (e.key === "Enter" && input.value.trim()) {
        const v = input.value.trim(); e.preventDefault();
        const chip = document.createElement("span"); chip.className = "chip"; chip.dataset.t = v;
        chip.innerHTML = U.esc(v) + `<span class="x">${U.icon("x")}</span>`;
        box.insertBefore(chip, input); input.value = "";
      }
    });
  }

  // 可搜索分类组合框：input 显示路径（父/子/孙），隐藏 input 存 categoryId
  function wireCombo(inputSel, hiddenSel, listSel, items) {
    const input = $(inputSel), hidden = $(hiddenSel), list = $(listSel);
    if (!input || !hidden || !list) return;
    let picked = hidden.value ? parseInt(hidden.value) : null;
    const dataOf = (id) => items.find(it => String(it.id) === String(id));
    function render(q) {
      q = (q || "").trim().toLowerCase();
      const filtered = items.filter(it => !q || it.name.toLowerCase().indexOf(q) >= 0 || it.path.toLowerCase().indexOf(q) >= 0);
      const head = `<div class="combo-item ${picked == null ? "active" : ""}" data-id="">未分类</div>`;
      const body = filtered.length
        ? filtered.map(it => `<div class="combo-item ${it.id === picked ? "active" : ""}" data-id="${it.id}">${U.esc(it.path)}</div>`).join("")
        : `<div class="combo-item muted" style="cursor:default">无匹配分类</div>`;
      list.innerHTML = head + body;
      list.querySelectorAll(".combo-item[data-id]").forEach(el => {
        el.onclick = () => {
          const id = el.dataset.id;
          if (id === "") { picked = null; hidden.value = ""; input.value = ""; }
          else { picked = parseInt(id); hidden.value = id; input.value = el.textContent; }
          list.style.display = "none";
        };
      });
    }
    input.addEventListener("focus", () => { render(""); list.style.display = "block"; });
    input.addEventListener("input", () => { picked = null; render(input.value); list.style.display = "block"; });
    input.addEventListener("blur", () => {
      setTimeout(() => {
        list.style.display = "none";
        const it = dataOf(hidden.value);
        input.value = it ? it.path : "";
      }, 150);
    });
    const init = dataOf(hidden.value);
    if (init) input.value = init.path;
  }

  /* AI 优化弹窗（题目详情/编辑通用） */
  function openOptimizeModal(q, fromEdit) {
    const actions = [["optimize", "优化题目表述"], ["answer", "补充标准答案"], ["followup", "生成面试追问"], ["similar", "生成相似题"], ["difficulty", "评估难度"], ["check", "检查答案准确性"], ["rubric", "生成评分标准"]];
    const m = U.modal({ title: "AI 题目优化", wide: true });
    m.body.innerHTML = `<div class="note ai">${U.icon("sparkles")} 调用 DeepSeek Harness 对题目进行优化。请确保已在「系统设置」填写可用的 API Key。</div>
      <div class="pill-row" id="acts">${actions.map(a => `<button class="btn btn-ai btn-sm" data-a="${a[0]}">${a[1]}</button>`).join("")}</div>
      <div class="ai-log" id="opt-log"></div>
      <div class="ai-stream" id="out" style="margin-top:12px;min-height:120px">选择上方操作开始…</div>`;
    m.foot.innerHTML = `<button class="btn" id="apply" style="display:none">${U.icon("check")} 应用到编辑区</button>`;
    let lastResult = null;
    function normalizeResult(v) {
      if (Array.isArray(v)) {
        return v.map((item, i) => {
          if (typeof item === "string") return (i + 1) + ". " + item;
          const lines = [];
          if (item.title) lines.push("**" + (i + 1) + ". " + item.title + "**");
          if (item.body) lines.push(item.body);
          if (item.question && !item.body) lines.push(item.question);
          if (item.answer) lines.push("**参考答案：**\n" + item.answer);
          return lines.join("\n\n");
        }).join("\n\n---\n\n");
      }
      return String(v);
    }
    $$("#acts button", m.body).forEach(b => b.onclick = async () => {
      if (!API.getKey()) { U.toast("请先到系统设置填写 API Key", "warn"); App.go("/admin/settings"); return; }
      const out = $("#out"); out.classList.add("cursor-blink"); out.textContent = "生成中…";
      const olog = makeLog($("#opt-log"));
      olog("info", "开始执行：" + (b.textContent || b.dataset.a));
      try {
        const parsed = await API.optimize(q, b.dataset.a,
          (delta, full) => { out.textContent = full; out.scrollTop = out.scrollHeight; },
          (ev, p) => aiEvent(olog, ev, p)
        );
        lastResult = parsed && parsed.result ? parsed.result : (parsed && parsed.raw ? parsed.raw : String(parsed));
        const displayText = normalizeResult(lastResult);
        out.classList.remove("cursor-blink"); out.innerHTML = U.md(displayText);
        olog("ok", "优化完成");
        const apply = $("#apply"); apply.style.display = fromEdit ? "inline-flex" : "none";
      } catch (e) {
        out.classList.remove("cursor-blink");
        olog("err", errMsg(e));
        out.innerHTML = `<span class="tag tag-danger">出错</span> ` + errMsg(e);
        if (e.code === "CORS") out.innerHTML += `<div class="note">当前 API 服务不允许浏览器跨域直接调用，纯静态项目无法绕过该限制，请确认接口支持 CORS 或使用本地代理。</div>`;
      }
    });
    const apply = $("#apply"); if (apply) apply.onclick = () => {
      if (lastResult == null) return;
      if (b && 0) {}
      // 仅编辑模式可写回：尝试更新 body/answer 文本域
      const ta = document.getElementById("f-body"), aa = document.getElementById("f-answer");
      if (ta && aa) { aa.value = normalizeResult(lastResult); aa.dispatchEvent(new Event("input")); }
      m.close(); U.toast("已应用到参考答案", "success");
    };
  }
  /* ============================ AI 实时进度日志 ============================ */
  // 创建一个写入指定容器的日志函数：log(type, msg)，type ∈ info|ok|warn|err|spin
  function makeLog(el) {
    const label = { info: "信息", ok: "完成", warn: "警告", err: "错误", spin: "进行" };
    let autoScroll = true;
    if (el && el.parentNode) {
      const bar = document.createElement("div");
      bar.className = "ai-log-toolbar";
      bar.innerHTML = `<button type="button" class="log-btn" data-act="copy">${U.icon("copy")} 复制日志</button>
        <button type="button" class="log-btn active" data-act="auto">${U.icon("arrowDown")} 自动滚动</button>`;
      el.parentNode.insertBefore(bar, el);
      const copyBtn = bar.querySelector('[data-act="copy"]');
      const autoBtn = bar.querySelector('[data-act="auto"]');
      autoBtn.onclick = () => {
        autoScroll = !autoScroll;
        autoBtn.classList.toggle("active", autoScroll);
        if (autoScroll && el) el.scrollTop = el.scrollHeight;
      };
      copyBtn.onclick = () => {
        const text = Array.prototype.map.call(el.querySelectorAll(".log-line"), l => l.textContent).join("\n");
        const done = () => { copyBtn.classList.add("copied"); copyBtn.innerHTML = U.icon("check") + " 已复制"; setTimeout(() => { copyBtn.classList.remove("copied"); copyBtn.innerHTML = U.icon("copy") + " 复制日志"; }, 1400); };
        const fallback = () => { try { const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.top = "-9999px"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.focus(); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); done(); } catch (e2) { U.toast("复制失败，请手动选择文本", "error"); } };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
          else fallback();
        } catch (e) { fallback(); }
      };
    }
    return function log(type, msg) {
      if (!el) return;
      const line = document.createElement("div");
      line.className = "log-line" + (type && type !== "info" ? " " + type : "");
      const ts = new Date().toLocaleTimeString("zh-CN", { hour12: false });
      const tsEl = document.createElement("span"); tsEl.className = "log-ts"; tsEl.textContent = ts;
      const dotEl = document.createElement("span"); dotEl.className = "log-dot";
      const msgEl = document.createElement("span"); msgEl.className = "log-msg";
      if (label[type]) msgEl.textContent = "[" + label[type] + "] " + (msg || ""); else msgEl.textContent = msg || "";
      line.appendChild(tsEl); line.appendChild(dotEl); line.appendChild(msgEl);
      el.appendChild(line);
      if (autoScroll) el.scrollTop = el.scrollHeight;
    };
  }
  function errCodeLabel(code) {
    const m = { NO_KEY: "未配置 API Key", INVALID_KEY: "API Key 无效", TIMEOUT: "请求超时", CORS: "跨域被拒绝", HTTP: "接口返回错误" };
    return m[code] || code;
  }
  function aiEvent(log, ev, p) {
    if (!log) return;
    p = p || {};
    if (ev === "connecting") log("info", "正在连接 DeepSeek Harness API（模型 " + (p.model || "默认") + "）…");
    else if (ev === "connected") log("ok", "API 连接成功，开始生成");
    else if (ev === "first") log("info", "已收到首个响应片段，开始流式输出");
    else if (ev === "tick") log("muted", "仍在生成中… 已耗时 " + (p.elapsed || 0) + " 秒，已接收 " + (p.chars || 0) + " 字符");
    else if (ev === "done") log("ok", "流式输出完成，共接收 " + (p.chars || 0) + " 字符" + (p.elapsed ? "，耗时 " + p.elapsed + " 秒" : ""));
    else if (ev === "error") log("err", "请求出错（" + errCodeLabel(p.code) + (p.status ? " " + p.status : "") + "）");
  }
  function errMsg(e) { const map = { NO_KEY: "未配置 API Key", INVALID_KEY: "API Key 无效，请检查是否正确填写", TIMEOUT: "请求超时，请检查网络或增大超时时间", CORS: "跨域请求被拒绝（CORS）", HTTP: "接口返回错误 " + (e.status || "") }; return map[e.code] || ("请求失败：" + (e.message || e.code || "")); }

  /* ============================ 管理员：分类管理 ============================ */
  async function pageAdminCategories() {
    const tree = Services.categoryTree();
    const render = () => {
      const node = (c) => `<div class="tree-node"><div class="tree-row open" data-id="${c.id}">
        <span>${U.esc(c.icon || "📁")} ${U.esc(c.name)}</span><span class="tree-count">${c.count}</span>
        <span class="row" style="margin-left:auto;gap:4px">
          <button class="icon-btn" data-add="${c.id}" title="新增子分类">${U.icon("plus")}</button>
          <button class="icon-btn" data-edit="${c.id}" title="编辑">${U.icon("edit")}</button>
          <button class="icon-btn" data-del="${c.id}" title="删除">${U.icon("trash")}</button>
        </span></div>
        ${c.children.length ? `<div class="tree-children">${c.children.map(node).join("")}</div>` : ""}</div>`;
      setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>分类管理</span></div>
        <div class="section-head"><h2>技术分类管理</h2><button class="btn btn-primary btn-sm" id="add-root">${U.icon("plus")} 新增一级分类</button></div>
        <div class="card" id="cat-tree">${tree.map(node).join("")}</div>
        <div class="note">支持多级分类；删除含题目的分类会先提示题目数量，需先移动或删除题目。AI 补全技术体系请前往「AI 出题 → 检查题库完整度」。</div>`);
      $("#add-root").onclick = () => editCat(null);
      $$("#cat-tree [data-add]").forEach(b => b.onclick = e => { e.stopPropagation(); editCat(null, parseInt(b.dataset.add)); });
      $$("#cat-tree [data-edit]").forEach(b => b.onclick = e => { e.stopPropagation(); editCat(parseInt(b.dataset.edit)); });
      $$("#cat-tree [data-del]").forEach(b => b.onclick = async e => {
        e.stopPropagation();
        const r = await Services.deleteCategory(parseInt(b.dataset.del));
        if (r && r.error === "hasQuestions") { U.toast(`该分类下还有 ${r.count} 道题目，无法删除`, "error"); return; }
        await Services.reload(); U.toast("已删除分类", "success"); render(); renderSidebar(parseHash());
      });
    };
    function editCat(id, parentId) {
      const c = id != null ? Services.getCategory(id) : null;
      const m = U.modal({ title: c ? "编辑分类" : "新增分类" });
      m.body.innerHTML = `<label class="field"><span>分类名称</span><input id="cn" value="${c ? U.esc(c.name) : ""}" /></label>
        <label class="field"><span>图标（emoji）</span><input id="ci" value="${c ? U.esc(c.icon || "📁") : "📁"}" style="max-width:80px" /></label>
        <label class="field"><span>年代/说明</span><input id="ce" value="${c ? U.esc(c.era || "") : ""}" placeholder="如 1990s-至今" /></label>
        <label class="field"><span>描述</span><textarea id="cd">${c ? U.esc(c.description || "") : ""}</textarea></label>`;
      const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "保存";
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消";
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      ok.onclick = async () => {
        const data = { name: $("#cn").value.trim(), icon: $("#ci").value.trim() || "📁", era: $("#ce").value.trim(), description: $("#cd").value.trim() };
        if (!data.name) { U.toast("请输入名称", "warn"); return; }
        if (c) await Services.updateCategory(c.id, data); else await Services.addCategory(parentId != null ? parentId : (id != null ? c.parentId : 0), data);
        await Services.reload(); m.close(); U.toast("已保存", "success"); render(); renderSidebar(parseHash());
      };
      cancel.onclick = m.close;
    }
    render();
  }

  /* ============================ 管理员：岗位管理 ============================ */
  async function pageAdminPositions() {
    const byStage = Services.positionsByStage();
    const hiddenIds = new Set(Services.positions.filter(p => Services.isHiddenPosition(p)).map(p => p.id));
    const fakeIds = new Set(Services.positions.filter(p => Services.isFakePosition(p)).map(p => p.id));
    const totalHidden = hiddenIds.size;
    const notice = totalHidden > 0 ? `<div style="margin-bottom:12px;padding:8px 12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;color:#0369a1;font-size:13px">已隐藏 ${totalHidden} 条与分类同名的无效岗位（其中 ${fakeIds.size} 条可安全清理），可在「岗位体系」页点击清理。</div>` : "";
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>岗位管理</span></div>
      <div class="section-head"><h2>岗位管理</h2><button class="btn btn-primary btn-sm" id="add-pos">${U.icon("plus")} 新增岗位</button></div>${notice}
      <div id="pos-wrap">${byStage.map(s => { const seen = new Set(); const uniq = s.list.filter(p => { if (hiddenIds.has(p.id)) return false; if (seen.has(Services.posKey(p))) return false; seen.add(Services.posKey(p)); return true; }); if (!uniq.length) return ""; return `<div class="section-head" style="margin:18px 0 8px"><h2 style="font-size:16px">${U.esc(s.stage)}</h2></div>
        <div class="grid grid-cols-auto">${uniq.map(p => `<div class="card"><div class="row" style="justify-content:space-between"><b>${U.esc(Services.posFullName(p))}</b>
          <span class="row" style="gap:4px"><button class="icon-btn" data-sk="${p.id}" title="技术栈">${U.icon("star")}</button><button class="icon-btn" data-edit="${p.id}">${U.icon("edit")}</button><button class="icon-btn" data-del="${p.id}">${U.icon("trash")}</button></span></div>
          <div class="muted" style="font-size:12px">${U.esc(p.category || "")} · 题目 ${Services.questionCountForPosition(p)} · 技术栈 ${Services.skillsOf(p.id).length}</div></div>`).join("")}</div>`;
    }).join("")}</div>`);
    $("#add-pos").onclick = () => editPos(null);
    $$("[data-edit]").forEach(b => b.onclick = () => editPos(parseInt(b.dataset.edit)));
    $$("[data-del]").forEach(b => b.onclick = async () => { if (await U.confirm("删除该岗位？关联技术栈也会删除。", { danger: true })) { await Services.deletePosition(parseInt(b.dataset.del)); await Services.reload(); U.toast("已删除", "success"); pageAdminPositions(); renderSidebar(parseHash()); } });
    $$("[data-sk]").forEach(b => b.onclick = () => editSkills(parseInt(b.dataset.sk)));
    function editPos(id) {
      const p = id != null ? Services.getPosition(id) : null;
      const m = U.modal({ title: p ? "编辑岗位" : "新增岗位" });
      const catOptions = (sel) => { const build = (pid, depth) => Services.childrenOf(pid).map(c => `<option value="${c.id}" ${sel === c.id ? "selected" : ""}>${"　".repeat(depth)}${U.esc(c.name)}</option>` + build(c.id, depth + 1)).join(""); return build(0, 0); };
      m.body.innerHTML = `<label class="field"><span>岗位名称</span><input id="pn" value="${p ? U.esc(p.name) : ""}" /></label>
        <label class="field"><span>细分方向</span><input id="pdir" value="${p ? U.esc(p.direction || "") : ""}" placeholder="可选，如 大客户答疑 / 监控运维" /></label>
        <label class="field"><span>所属阶段</span><input id="ps" value="${p ? U.esc(p.stage) : ""}" placeholder="如 互联网时代" /></label>
        <label class="field"><span>分类/方向</span><select id="pcat" class="full"><option value="">未选择</option>${catOptions(p && p.categoryId)}</select></label>
        <label class="field"><span>市场需求热度</span><select id="pdmd" class="full"><option value="高" ${p && p.demand === "高" ? "selected" : ""}>高</option><option value="中" ${p && p.demand !== "高" && p.demand !== "低" ? "selected" : ""}>中</option><option value="低" ${p && p.demand === "低" ? "selected" : ""}>低</option></select></label>
        <label class="field"><span>描述</span><textarea id="pdesc">${p ? U.esc(p.description || "") : ""}</textarea></label>`;
      const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "保存";
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消";
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      ok.onclick = async () => {
        const categoryId = $("#pcat").value ? parseInt($("#pcat").value) : null;
        const data = { name: $("#pn").value.trim(), direction: $("#pdir").value.trim(), stage: $("#ps").value.trim() || "未分类", categoryId: categoryId, demand: $("#pdmd").value, description: $("#pdesc").value.trim() };
        if (!data.name) { U.toast("请输入名称", "warn"); return; }
        const conflictCat = Services.getCategoryByName(data.name);
        if (conflictCat) {
          const linkedToItself = data.categoryId === conflictCat.id;
          if (!linkedToItself || !p) {
            U.toast(`「${data.name}」是技术分类名称，不能作为岗位名。请改为具体岗位（如「公有云售后技术支持」）`, "warn");
            return;
          }
        }
        if (p) await Services.updatePosition(p.id, data); else await Services.addPosition(data);
        await Services.reload(); m.close(); U.toast("已保存", "success"); pageAdminPositions(); renderSidebar(parseHash());
      };
      cancel.onclick = m.close;
    }
    function editSkills(posId) {
      const p = Services.getPosition(posId);
      const skills = Services.skillsOf(posId);
      const m = U.modal({ title: p.name + " · 技术栈", wide: true });
      const row = (s) => `<tr data-id="${s.id || ""}"><td><input class="full sk-tech" value="${U.esc(s.techName || "")}" /></td>
        <td><select class="full sk-req"><option value="1" ${s.required ? "selected" : ""}>必考</option><option value="0" ${!s.required ? "selected" : ""}>加分</option></select></td>
        <td><select class="full sk-stars">${[1,2,3,4,5].map(n => `<option ${s.stars === n ? "selected" : ""}>${n}</option>`).join("")}</select></td>
        <td><select class="full sk-depth"><option ${s.depth === "了解" ? "selected" : ""}>了解</option><option ${s.depth === "熟悉" ? "selected" : ""}>熟悉</option><option ${s.depth === "精通" ? "selected" : ""}>精通</option></select></td>
        <td><button class="icon-btn sk-del">${U.icon("trash")}</button></td></tr>`;
      m.body.innerHTML = `<div class="note">技术名称尽量与系统分类名一致，便于自动关联题目。</div>
        <table class="data"><thead><tr><th>技术名称</th><th>类型</th><th>重要度</th><th>掌握深度</th><th></th></tr></thead><tbody id="sk-tb">${skills.map(row).join("")}</tbody></table>
        <button class="btn btn-sm" id="sk-add">${U.icon("plus")} 添加一行</button>`;
      const ok = document.createElement("button"); ok.className = "btn btn-primary"; ok.textContent = "保存";
      const cancel = document.createElement("button"); cancel.className = "btn"; cancel.textContent = "取消";
      m.foot.appendChild(cancel); m.foot.appendChild(ok);
      const refresh = () => { $$("#sk-tb tr").forEach(tr => { const del = tr.querySelector(".sk-del"); del.onclick = () => { tr.remove(); }; }); };
      refresh();
      $("#sk-add").onclick = () => { const tb = $("#sk-tb"); const tmp = document.createElement("tbody"); tmp.innerHTML = row({ required: true, stars: 3, depth: "了解" }); tb.appendChild(tmp.firstChild); refresh(); };
      ok.onclick = async () => {
        const rows = [];
        $$("#sk-tb tr").forEach(tr => {
          const tech = tr.querySelector(".sk-tech").value.trim(); if (!tech) return;
          const old = skills.find(s => s.id === Number(tr.dataset.id));
          const categoryId = old?.techName === tech && old.categoryId != null ? old.categoryId : Services.getCategoryByName(tech)?.id ?? null;
          rows.push({ ...(old || {}), positionId: posId, categoryId, techName: tech, required: tr.querySelector(".sk-req").value === "1", stars: parseInt(tr.querySelector(".sk-stars").value), depth: tr.querySelector(".sk-depth").value });
        });
        if (new Set(rows.map(s => s.techName)).size !== rows.length) return U.toast("技术名称不能重复", "warn");
        const table = DB.db.positionSkills;
        await DB.db.transaction("rw", table, async () => {
          await table.where("positionId").equals(posId).delete();
          if (rows.length) await table.bulkAdd(rows);
        });
        await Services.reload(); m.close(); U.toast("已保存技术栈", "success"); pageAdminPositions();
      };
      cancel.onclick = m.close;
    }
  }

  /* ============================ 管理员：AI 出题 ============================ */
  async function pageAdminAI() {
    const byStage = Services.positionsByStage();
    const posOpts = byStage.map(s => { const seen = new Set(); const uniq = s.list.filter(p => { if (Services.isHiddenPosition(p)) return false; if (seen.has(Services.posKey(p))) return false; seen.add(Services.posKey(p)); return true; }); return `<optgroup label="${U.esc(s.stage)}">${uniq.map(p => `<option value="${p.id}">${U.esc(Services.posFullName(p))}</option>`).join("")}</optgroup>`; }).join("");
    const steps = ["粘贴JD", "AI解析", "配置参数", "生成中", "预览入库"];
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>AI 出题</span></div>
      <div class="steps" id="steps">${steps.map((s, i) => `<div class="step" data-i="${i}"><span class="dot">${i + 1}</span>${s}</div>`).join("")}</div>
      <div class="card" id="ai-main"></div>`);
    function setStep(i) {
      const steps = $$("#steps .step");
      const total = steps.length || 1;
      const prog = total > 1 ? (i / (total - 1)) * 100 : 0;
      const wrap = $("#steps");
      if (wrap) wrap.style.setProperty("--step-progress", prog + "%");
      steps.forEach(s => { const n = parseInt(s.dataset.i); s.classList.toggle("active", n === i); s.classList.toggle("done", n < i); });
    }
    const main = $("#ai-main");
    if (!API.getKey()) {
      main.innerHTML = `<div class="note ai">${U.icon("sparkles")} 尚未配置 DeepSeek Harness API Key。请先在系统设置填写后使用 AI 功能。</div>
        <a class="btn btn-primary" href="/admin/settings">前往系统设置</a>`;
      return;
    }
    // Step 1
    setStep(0);
    main.innerHTML = `<h2>方式一：粘贴岗位 JD 生成</h2>
      <label class="field"><span>岗位名称</span><input id="jd-name" placeholder="如 Java后端工程师" /></label>
      <label class="field"><span>工作年限</span><select id="jd-year" class="full">${["校招/实习","0-1年","1-3年","3-5年","5年以上"].map(y => `<option>${y}</option>`).join("")}</select></label>
      <label class="field"><span>岗位 JD 原文</span><textarea id="jd-text" style="min-height:160px" placeholder="粘贴招聘 JD 全文…"></textarea></label>
      <div class="pill-row"><button class="btn btn-ai" id="jd-parse">${U.icon("sparkles")} 开始 AI 解析</button>
      <span style="align-self:center">— 或 —</span>
      <button class="btn" id="by-pos">${U.icon("briefcase")} 按已有岗位生成</button></div>`;
    $("#jd-parse").onclick = () => doParse($("#jd-name").value.trim(), $("#jd-year").value, $("#jd-text").value.trim());
    $("#by-pos").onclick = () => {
      main.innerHTML = `<h2>方式二：按岗位生成</h2><label class="field"><span>选择岗位</span><select id="sel-pos" class="full">${posOpts}</select></label>
        <label class="field"><span>工作年限</span><select id="sel-year" class="full">${["0-1年","1-3年","3-5年","5年以上"].map(y => `<option>${y}</option>`).join("")}</select></label>
        <label class="field"><span>生成数量</span><select id="sel-num" class="full"><option>5</option><option selected>10</option><option>20</option><option>30</option></select></label>
        <button class="btn btn-ai" id="gen-pos">${U.icon("sparkles")} 生成题目</button>`;
      $("#gen-pos").onclick = () => generateByPos(parseInt($("#sel-pos").value), $("#sel-year").value, parseInt($("#sel-num").value));
    };

    async function doParse(name, years, jd) {
      if (!jd) { U.toast("请粘贴岗位 JD", "warn"); return; }
      setStep(1);
      main.innerHTML = `<h2>AI 解析中…</h2><div class="ai-log" id="parse-log"></div><details class="ai-raw"><summary>查看流式原始输出</summary><div class="ai-stream" id="parse-out">调用 DeepSeek Harness 解析 JD…</div></details>`;
      const plog = makeLog($("#parse-log"));
      plog("info", "开始解析岗位 JD（工作年限：" + years + "）");
      try {
        const res = await API.analyzeJD(jd, years,
          (d, f) => { const o = $("#parse-out"); if (o) { o.textContent = f; o.scrollTop = o.scrollHeight; } },
          (ev, p) => aiEvent(plog, ev, p)
        );
        if (!res || res.raw) throw new Error("解析失败");
        setStep(2);
        plog("ok", "JD 解析完成，已提取技术栈与软技能标签");
        const tagsHtml = (arr, key) => (arr || []).map(t => `<span class="chip" data-k="${key}" data-v="${U.esc(t)}">${U.esc(t)}<span class="x">${U.icon("x")}</span></span>`).join("");
        main.innerHTML = `<h2>解析结果（可增删标签）</h2>
          <div class="field"><span>岗位名称</span><input id="p-name" value="${U.esc(res.positionName || name)}" /></div>
          <div class="field"><span>工作年限</span><input id="p-years" value="${U.esc(res.years || years)}" /></div>
          <div class="field"><span>必备技术栈</span><div class="tag-input" id="req-box">${tagsHtml(res.required, "req")}</div></div>
          <div class="field"><span>加分技术栈</span><div class="tag-input" id="bon-box">${tagsHtml(res.bonus, "bon")}</div></div>
          <div class="field"><span>软技能</span><div class="tag-input" id="soft-box">${tagsHtml(res.soft, "soft")}</div></div>
          <div class="field"><span>生成总数</span><select id="p-num" class="full"><option>5</option><option selected>10</option><option>20</option><option>30</option><option>自定义</option></select></div>
          <button class="btn btn-ai" id="gen">${U.icon("sparkles")} 立即生成</button>`;
        [["#req-box"], ["#bon-box"], ["#soft-box"]].forEach(([sel]) => {
          const box = $(sel); if (!box) return;
          box.addEventListener("click", e => { const x = e.target.closest(".x"); if (x) { const c = x.closest(".chip"); if (c) c.remove(); } });
        });
        $("#gen").onclick = () => {
          const pname = $("#p-name").value.trim();
          const matchedPos = Services.positions.find(p => p.name === pname);
          const spec = {
            positionName: pname, positionId: matchedPos ? matchedPos.id : null,
            years: $("#p-years").value.trim(),
            count: parseInt($("#p-num").value) || 10,
            techList: $$("#req-box .chip").map(c => c.dataset.v).concat($$("#bon-box .chip").map(c => c.dataset.v)),
            answer: true, followup: true
          };
          generate(spec, jd);
        };
      } catch (e) {
        plog("err", errMsg(e));
        $("#parse-out").innerHTML = `<span class="tag tag-danger">解析出错</span> ` + errMsg(e) + (e.code === "CORS" ? `<div class="note">当前 API 服务不允许浏览器跨域直接调用，纯静态项目无法绕过该限制，请确认接口支持 CORS 或使用本地代理。</div>` : "");
      }
    }

    async function generateByPos(posId, years, num) {
      const pos = Services.getPosition(posId);
      const skills = Services.skillsOf(posId);
      const techList = skills.map(s => ({ tech: s.techName, n: s.stars }));
      setStep(3);
      main.innerHTML = `<h2>生成中…</h2><div class="progress"><span id="pg" style="width:0%"></span></div><div class="progress-text" id="pg-t">准备中</div><div class="ai-log" id="gen-log"></div><details class="ai-raw"><summary>查看流式原始输出</summary><div class="ai-stream" id="gen-out"></div></details>`;
      try {
        await runGenerate({ positionName: Services.posFullName(pos), positionId: pos.id, years, count: num, techList, answer: true, followup: true }, null);
      } catch (e) { $("#gen-out").innerHTML = `<span class="tag tag-danger">出错</span> ` + errMsg(e); }
    }

    async function generate(spec, jd) {
      setStep(3);
      main.innerHTML = `<h2>生成中…</h2><div class="progress"><span id="pg" style="width:0%"></span></div><div class="progress-text" id="pg-t">准备中</div><div class="ai-log" id="gen-log"></div><details class="ai-raw"><summary>查看流式原始输出</summary><div class="ai-stream" id="gen-out"></div></details>`;
      try { await runGenerate(spec, jd); }
      catch (e) { $("#gen-out").innerHTML = `<span class="tag tag-danger">出错</span> ` + errMsg(e) + (e.code === "CORS" ? `<div class="note">跨域受限：请确认 DeepSeek Harness 接口支持 CORS，或使用本地代理。</div>` : ""); }
    }

    async function runGenerate(spec, jd) {
      const log = makeLog($("#gen-log"));
      log("info", "准备生成：岗位「" + (spec.positionName || "-") + "」，目标 " + (spec.count || 10) + " 题");
      const out = $("#gen-out");
      let qCount = 0, cancelled = false;
      // 取消按钮
      const cancelBtn = document.createElement("button");
      cancelBtn.className = "btn btn-sm btn-danger";
      cancelBtn.id = "gen-cancel";
      cancelBtn.textContent = U.icon("x") + " 取消生成";
      cancelBtn.style.cssText = "margin-top:8px";
      const toolbar = out ? out.previousElementSibling : null;
      if (toolbar && toolbar.classList.contains("ai-log-toolbar")) toolbar.appendChild(cancelBtn);
      // 已耗时计时器
      let t0 = Date.now(), elapsedTimer = null;
      const startElapsed = () => {
        elapsedTimer = setInterval(() => {
          if (cancelled) return;
          const el = Math.round((Date.now() - t0) / 1000);
          const pt = $("#pg-t"); if (pt) pt.textContent = "流式接收中 " + (out ? out.textContent.length : 0) + " 字符 · 已耗时 " + el + "s";
        }, 1000);
      };
      const stopElapsed = () => { if (elapsedTimer) { clearInterval(elapsedTimer); elapsedTimer = null; } };
      let ctrlRef = null;
      cancelBtn.onclick = () => {
        cancelled = true;
        if (ctrlRef) ctrlRef.abort();
        stopElapsed();
        log("warn", "用户取消了生成操作");
        U.toast("已取消生成", "warning");
        cancelBtn.disabled = true;
        cancelBtn.textContent = "已取消";
      };
      startElapsed();
      let res;
      try {
        res = await API.generate(Object.assign({ jd }, spec),
          (d, f) => {
            if (cancelled) return;
            if (out) { out.textContent = f; out.scrollTop = out.scrollHeight; }
            const pct = Math.min(95, Math.floor((f.length / Math.max(50, (spec.count || 10) * 120)) * 100));
            const pg = $("#pg"); if (pg) pg.style.width = pct + "%";
            const n = (f.match(/标题/g) || []).length;
            if (n !== qCount) { qCount = n; log("info", "已检测到 " + n + " 个题目…"); }
          },
          (ev, p) => { if (!cancelled) aiEvent(log, ev, p); },
          { onCtrl: c => { ctrlRef = c; } }
        );
      } catch (e) {
        stopElapsed();
        if (cancelBtn.parentNode) cancelBtn.remove();
        if (cancelled || (e && e.code === "CANCELLED")) {
          out.innerHTML = `<span class="tag tag-warning">生成已取消</span><div class="note">已接收部分内容，可复制后手动保存。</div><pre style="white-space:pre-wrap">${U.esc(out ? out.textContent : "")}</pre>`;
          return;
        }
        log("err", errMsg(e));
        out.innerHTML = `<span class="tag tag-danger">生成失败</span><div class="note">${U.esc(errMsg(e))}</div>`;
        return;
      }
      stopElapsed();
      if (cancelBtn.parentNode) cancelBtn.remove();
      const pg = $("#pg"); if (pg) pg.style.width = "100%";
      log("ok", "正在解析返回内容…");
      // 尽力提取成功（但可能不完整）
      if (res && res._extracted && Array.isArray(res.questions) && res.questions.length) {
        log("ok", "通过尽力提取恢复 " + res.questions.length + " 道题目（原始 JSON 可能被截断）");
        setStep(4);
        showResult(res, spec, log);
        return;
      }
      if (!res || res.raw || !Array.isArray(res.questions) || !res.questions.length) {
        log("warn", "AI 未返回有效题目，已展示原始内容");
        const dump = res && res.raw ? res.raw : (res ? JSON.stringify(res, null, 2) : "");
        const head = dump.slice(0, 500);
        const tail = dump.length > 500 ? " …（共 " + dump.length + " 字符，尾部省略）" : "";
        out.innerHTML = `<span class="tag tag-warning">AI 未返回有效题目</span>
          <div class="note">已展示原始内容（前500字符），您可复制后手动编辑保存为题目。如果内容被截断，可尝试减少题目数量后重新生成。</div>
          <details open><summary style="cursor:pointer;font-weight:600;margin-bottom:6px">查看原始输出 (${dump.length} 字符)</summary><pre style="white-space:pre-wrap;max-height:400px;overflow:auto">${U.esc(head)}${U.esc(tail)}</pre></details>`;
        return;
      }
      log("ok", "解析成功，共 " + ((res.questions || []).length) + " 道题目");
      setStep(4);
      showResult(res, spec, log);
    }

    function showResult(res, spec, log) {
      const questions = res.questions || [];
      const missing = res.missingCategories || [];
      const nameToCat = new Map(); Services.categories.forEach(c => nameToCat.set(c.name, c.id));
      const resolvePath = (path) => { if (!path || !path.length) return null; for (let i = path.length - 1; i >= 0; i--) if (nameToCat.has(path[i])) return nameToCat.get(path[i]); for (const n of path) if (nameToCat.has(n)) return nameToCat.get(n); return null; };
      // 初始化每行状态
      const rows = questions.map((q, i) => {
        const catId = resolvePath(q.categoryPath);
        return { q, catId, chosen: catId, selected: true, status: catId != null ? "matched" : "missing" };
      });
      const renderRows = () => {
        main.innerHTML = `<h2>生成结果（${rows.length} 题）</h2>
          <div class="pill-row" style="margin-bottom:10px">
            <button class="btn btn-sm" id="sel-all">全选</button>
            <button class="btn btn-sm" id="sel-inv">反选</button>
            <button class="btn btn-sm" id="sel-matched">仅已归类</button>
          </div>
          <div id="rows">${rows.map((r, i) => `<div class="card" style="margin-bottom:10px">
            <div class="row" style="justify-content:space-between">
              <label class="checkbox"><input type="checkbox" data-i="${i}" ${r.selected ? "checked" : ""}/> <b>${U.esc(r.q.title)}</b></label>
              <span class="tag ${r.status === "matched" ? "tag-success" : "tag-warning"}">${r.status === "matched" ? "已归类" : "待分类"}</span>
            </div>
            <div class="muted" style="font-size:12px">难度 ${U.esc(r.q.difficulty || "-")} · 题型 ${U.esc(r.q.type || "-")} · ${U.esc((r.q.tags || []).filter(t => t != null && String(t).trim()).join(","))}</div>
            <details style="margin-top:6px"><summary style="cursor:pointer">查看内容</summary><div class="qd-body md" style="margin-top:8px">${U.md((r.q.body || "") + "\n\n**答案**\n" + (r.q.answer || ""))}</div></details>
            ${r.status === "missing" ? `<div class="note">系统未发现匹配分类，请手动选择：<select class="sel-cat" data-i="${i}">${catOptions()}</select></div>` : ""}
          </div>`).join("")}</div>
          ${missing.length ? `<div class="note ai"><b>发现缺失技术分类建议：</b>${missing.map(m => `<div>· ${U.esc(m.name)}（父：${U.esc(m.parentPath || "-")}）— ${U.esc(m.reason || "")} <button class="btn btn-sm" data-miss="${U.esc(m.name)}">一键新增</button></div>`).join("")}</div>` : ""}
          <div class="pill-row" style="margin-top:14px"><button class="btn btn-success btn-lg" id="batch">${U.icon("check")} 批量入库选中题目</button></div>`;
        U.highlightAll(main);
        $$("#rows input[type=checkbox]").forEach(c => c.onchange = () => { rows[parseInt(c.dataset.i)].selected = c.checked; });
        $$(".sel-cat").forEach(s => s.onchange = () => { const i = parseInt(s.dataset.i); rows[i].chosen = s.value ? parseInt(s.value) : null; rows[i].status = s.value ? "matched" : "missing"; });
        $$("[data-miss]").forEach(b => b.onclick = async () => { await Services.addCategory(0, { name: b.dataset.miss, icon: "🆕" }); await Services.reload(); U.toast("已新增分类", "success"); showResult(res, spec, log); });
        $("#sel-all").onclick = () => { rows.forEach(r => r.selected = true); renderRows(); };
        $("#sel-inv").onclick = () => { rows.forEach(r => r.selected = !r.selected); renderRows(); };
        $("#sel-matched").onclick = () => { rows.forEach(r => r.selected = r.status === "matched"); renderRows(); };
        $("#batch").onclick = async () => {
          const sel = rows.filter(r => r.selected);
          const dups = findTitleDups(sel.map(r => r.q.title), null);
          if (dups.length && !(await confirmTitleDups(dups, "仍要全部入库"))) { if (log) log("warn", "已取消入库：存在 " + dups.length + " 个疑似重复标题"); return; }
          let okN = 0;
          const total = sel.length;
          if (log) log("info", "开始批量入库，共选中 " + total + " 题");
          for (const r of rows) {
            if (!r.selected) continue;
            const q = r.q;
            const name = spec.positionName || res.positionName;
            const pos = Services.getPosition(Number(spec.positionId)) || Services.positions.find(p => Services.posFullName(p) === name);
            const posNames = pos ? [Services.posFullName(pos)] : (name ? [name] : []);
            const posIds = pos ? [pos.id] : [];
            await Services.addQuestion({
              categoryId: r.chosen, title: q.title, body: q.body, answer: q.answer,
              difficulty: ["初级", "中级", "高级", "专家"].indexOf(q.difficulty) >= 0 ? q.difficulty : "中级",
              type: Search.questionType(q.type) || "简答题", positionNames: posNames, positionIds: posIds,
              years: q.years || (spec && spec.years) || "", tags: q.tags || [], source: "ai", aiScore: 85, status: "published"
            });
            okN++;
            if (log && (okN % 5 === 0 || okN === total)) log("ok", "已入库 " + okN + " / " + total + " 题");
          }
          await Services.reload();
          await Services.logAI({ positionName: res.positionName, genCount: okN, techStack: (res.techStack || []).join(",") });
          if (log) log("ok", "全部完成，成功入库 " + okN + " 道题目");
          U.toast(`成功入库 ${okN} 道题目`, "success");
          App.go("/admin/questions");
        };
      };
      const catOptions = () => `<option value="">（待分类）</option>` + Services.childrenOf(0).map(c => `<option value="${c.id}">${U.esc(c.name)}</option>`).join("");
      renderRows();
    }
  }

  /* ============================ 管理员：批量导入 ============================ */
  async function pageAdminImport() {
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>批量导入</span></div>
      <h1>批量导入题目</h1>
      <div class="card"><div class="section-head" style="margin:0 0 10px"><h2 style="font-size:16px">步骤一：下载模板</h2></div>
        <p class="secondary">支持 Excel(xlsx)、CSV、JSON、Markdown 导入。先下载标准模板填写。</p>
        <div class="pill-row">
          <button class="btn" id="dl-xlsx">${U.icon("download")} 下载Excel模板</button>
          <button class="btn" id="dl-md">${U.icon("download")} 下载Markdown示例</button>
        </div></div>
      <div class="card" style="margin-top:16px"><div class="section-head" style="margin:0 0 10px"><h2 style="font-size:16px">步骤二：上传文件</h2></div>
        <div class="dropzone" id="dz">${U.icon("upload")}<div style="margin-top:8px">点击或拖拽文件到此处（xlsx / csv / json / md）</div><input type="file" id="file" accept=".xlsx,.xls,.csv,.json,.md,.txt" style="display:none" /></div>
        <div id="map-area"></div>
      </div>`);
    $("#dl-xlsx").onclick = downloadTemplateXlsx;
    $("#dl-md").onclick = () => U.download("题目导入示例.md", sampleMd(), "text/markdown");
    const dz = $("#dz"), fileInput = $("#file");
    dz.onclick = () => fileInput.click();
    dz.ondragover = e => { e.preventDefault(); dz.classList.add("drag"); };
    dz.ondragleave = () => dz.classList.remove("drag");
    dz.ondrop = e => { e.preventDefault(); dz.classList.remove("drag"); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
    fileInput.onchange = () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); };

    async function handleFile(file) {
      try {
        const parsed = await IE.parseFile(file);
        let rows = [], headers = [];
        if (parsed.kind === "excel" || parsed.kind === "csv") { rows = parsed.rows; headers = parsed.headers; }
        else if (parsed.kind === "json") {
          const j = parsed.raw; const arr = Array.isArray(j) ? j : (j.questions || []);
          // 把对象数组转成带表头行
          const map = { title: "题目标题", body: "题目内容", answer: "参考答案", c1: "一级技术分类", c2: "二级技术分类", c3: "三级技术分类", difficulty: "难度", type: "题型", positions: "适用岗位", years: "工作年限", tags: "技术标签", status: "状态", remark: "管理员备注" };
          rows = arr.map(o => { const r = {}; for (const k in map) r[map[k]] = Array.isArray(o[k]) ? o[k].join(",") : (o[k] != null ? o[k] : ""); if (o.categoryPath) { r["一级技术分类"] = o.categoryPath[0] || ""; r["二级技术分类"] = o.categoryPath[1] || ""; r["三级技术分类"] = o.categoryPath[2] || ""; } return r; });
          headers = Object.values(map);
        } else if (parsed.kind === "md") { rows = parseMd(parsed.raw); headers = ["题目标题", "题目内容", "参考答案", "难度", "题型", "适用岗位", "技术标签"]; }
        if (!rows.length) { U.toast("未解析到任何数据行", "warn"); return; }
        const map = IE.autoMap(headers);
        showMapping(rows, map);
      } catch (e) { U.toast("解析失败：" + e.message, "error"); }
    }

    function showMapping(rows, map) {
      const fields = ["title", "body", "answer", "c1", "c2", "c3", "difficulty", "type", "positions", "years", "tags", "status", "remark"];
      const labels = { title: "题目标题", body: "题目内容", answer: "参考答案", c1: "一级分类", c2: "二级分类", c3: "三级分类", difficulty: "难度", type: "题型", positions: "适用岗位", years: "工作年限", tags: "技术标签", status: "状态", remark: "备注" };
      const sel = (f) => `<select class="sel-f" data-f="${f}"><option value="">（不映射）</option>${headers.map(h => `<option ${map[f] === h ? "selected" : ""}>${U.esc(h)}</option>`).join("")}</select>`;
      const preview = rows.slice(0, 10).map((r, i) => `<tr>${fields.map(f => `<td>${U.esc(String(r[map[f] || ""] || "").slice(0, 40))}</td>`).join("")}</tr>`).join("");
      const valid = rows.filter(r => IE.buildRecord(r, map).ok).length;
      const invalid = rows.length - valid;
      $("#map-area").innerHTML = `<div class="card" style="margin-top:16px"><div class="section-head" style="margin:0 0 8px"><h2 style="font-size:16px">步骤三：字段映射与预览</h2></div>
        <div class="note">有效数据 ${valid} 条 · 格式错误 ${invalid} 条</div>
        <table class="data"><thead><tr>${fields.map(f => `<th>${labels[f]}<br/>${sel(f)}</th>`).join("")}</tr></thead><tbody>${preview}</tbody></table>
        <div class="field" style="margin-top:12px"><span>重复题处理</span><select id="dup" class="full"><option value="skip">跳过重复题</option><option value="overwrite">覆盖已有</option><option value="new">导入为新题</option></select></div>
        <label class="field"><span>默认技术分类（题目未填分类时使用）</span><select id="def-cat" class="full"><option value="">未分类</option>${Services.childrenOf(0).map(c => `<option value="${c.id}">${U.esc(c.name)}</option>`).join("")}</select></label>
        <button class="btn btn-primary btn-lg" id="do-import">${U.icon("upload")} 执行导入（${rows.length} 行）</button>
        <div id="import-result"></div></div>`;
      $$(".sel-f").forEach(s => s.onchange = () => { const f = s.dataset.f; if (s.value) map[f] = s.value; else delete map[f]; });
      $("#do-import").onclick = async () => {
        const btn = $("#do-import"); btn.disabled = true; btn.textContent = "导入中…";
        const res = await IE.importRows(rows, map, { dup: $("#dup").value });
        await Services.logImport({ fileName: "import", total: rows.length, success: res.success, fail: res.fail });
        let html = `<div class="note ${res.fail ? "tag-warning" : "tag-success"}" style="margin-top:12px">成功 ${res.success} · 跳过 ${res.skip} · 失败 ${res.fail}</div>`;
        if (res.errors.length) html += `<details><summary>错误明细（${res.errors.length}）</summary><div class="note">${res.errors.map(e => U.esc(e)).join("<br/>")}</div></details>`;
        if (res.fail) html += `<button class="btn btn-sm" id="dl-fail">下载失败数据</button>`;
        $("#import-result").innerHTML = html;
        U.toast(`导入完成：成功 ${res.success}`, "success");
        renderSidebar(parseHash());
        if (res.fail) { const fails = rows.filter((r, i) => !IE.buildRecord(r, map).ok); $("#dl-fail").onclick = () => U.download("导入失败数据.json", JSON.stringify(fails, null, 2), "application/json"); }
      };
    }
  }
  async function downloadTemplateXlsx() {
    await U.loadScript("XLSX", U.XLSX_URL).catch(() => {});   /* xlsx 大库按需加载 */
    const headers = ["题目标题", "题目内容", "参考答案", "一级技术分类", "二级技术分类", "三级技术分类", "难度", "题型", "适用岗位", "工作年限", "技术标签", "状态", "管理员备注"];
    const ws = XLSX.utils.aoa_to_sheet([headers, ["示例：什么是索引", "请解释数据库索引的作用", "索引用于加速查询…", "数据库与数据存储", "关系型数据库", "MySQL", "初级", "简答题", "Java后端工程师", "0-1年", "MySQL,索引", "published", ""]]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "题目");
    const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    U.download("it-interview-import-template.xlsx", new Blob([out]), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  function sampleMd() {
    return `# 题目导入示例（Markdown）

## 什么是 Redis 缓存穿透？
标签: Redis,缓存
难度: 中级
题型: 简答题

缓存穿透是指查询不存在的数据…

**答案**
使用布隆过滤器或缓存空值…

## 简述 TCP 三次握手
标签: TCP,网络
难度: 中级
题型: 简答题

**答案**
第一次…`;
  }
  function parseMd(text) {
    const blocks = text.split(/^##\s+/m).slice(1);
    return blocks.map(b => {
      const lines = b.split("\n"); const title = lines.shift().trim();
      let body = [], answer = [], tags = [], diff = "中级", type = "简答题";
      let inAns = false;
      for (const ln of lines) {
        if (/^标签\s*[:：]/.test(ln)) tags = ln.split(/[:：]/)[1].split(/[,，、]/).map(s => s.trim()).filter(Boolean);
        else if (/^难度\s*[:：]/.test(ln)) diff = ln.split(/[:：]/)[1].trim();
        else if (/^题型\s*[:：]/.test(ln)) type = ln.split(/[:：]/)[1].trim();
        else if (/^\*\*?答案\*?/.test(ln)) { inAns = true; const t = ln.replace(/^\*\*?答案\*?\s*[:：]?/, "").trim(); if (t) answer.push(t); }
        else if (inAns) answer.push(ln);
        else body.push(ln);
      }
      return { "题目标题": title, "题目内容": body.join("\n").trim(), "参考答案": answer.join("\n").trim(), "难度": diff, "题型": type, "适用岗位": "", "技术标签": tags.join(","), "工作年限": "", "状态": "published", "管理员备注": "" };
    }).filter(r => r["题目标题"]);
  }

  /* ============================ 管理员：备份恢复 ============================ */
  async function pageAdminBackup() {
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>备份恢复</span></div>
      <h1>备份与恢复</h1>
      <div class="grid grid-cols-2">
        <div class="card"><h2 style="font-size:16px">导出备份</h2>
          <p class="secondary">导出全部数据（不含 API Key）为 JSON，便于迁移与恢复；也可导出 Excel / Markdown 便于查看编辑。</p>
          <div class="pill-row">
            <button class="btn btn-primary" id="bk-json">${U.icon("download")} 全量备份(JSON)</button>
            <button class="btn" id="bk-xlsx">${U.icon("download")} 导出Excel</button>
            <button class="btn" id="bk-md">${U.icon("download")} 导出Markdown</button>
          </div></div>
        <div class="card"><h2 style="font-size:16px">恢复备份</h2>
          <p class="secondary">上传此前导出的 JSON 备份文件，支持合并导入或全量覆盖。</p>
          <div class="dropzone" id="rz-dz">${U.icon("upload")}<div style="margin-top:8px">点击或拖拽备份 JSON 到此处</div><input type="file" id="rz-file" accept=".json" style="display:none" /></div>
          <div id="rz-area"></div></div>
      </div>`);
    $("#bk-json").onclick = async () => { const n = await IE.exportBackup(); U.toast("已备份：" + n, "success"); };
    $("#bk-xlsx").onclick = () => IE.exportExcel();
    $("#bk-md").onclick = () => IE.exportMarkdown();
    const dz = $("#rz-dz"), fi = $("#rz-file");
    dz.onclick = () => fi.click();
    dz.ondragover = e => { e.preventDefault(); dz.classList.add("drag"); };
    dz.ondragleave = () => dz.classList.remove("drag");
    dz.ondrop = e => { e.preventDefault(); dz.classList.remove("drag"); if (e.dataTransfer.files[0]) handleRestore(e.dataTransfer.files[0]); };
    fi.onchange = () => { if (fi.files[0]) handleRestore(fi.files[0]); };
    async function handleRestore(file) {
      let payload;
      try { payload = await IE.parseBackup(file); } catch (e) { U.toast(e.message, "error"); return; }
      const info = `备份时间：${U.fmtDate(payload.exportedAt)} · 分类 ${payload.categories ? payload.categories.length : 0} · 岗位 ${payload.positions ? payload.positions.length : 0} · 题目 ${payload.questions ? payload.questions.length : 0}`;
      $("#rz-area").innerHTML = `<div class="card" style="margin-top:12px"><div class="note">${U.esc(info)}</div>
        <label class="field"><span>恢复方式</span><select id="rz-mode" class="full"><option value="merge">合并导入（保留现有，追加备份）</option><option value="overwrite">全量覆盖（清除现有再导入）</option></select></label>
        <button class="btn btn-primary" id="rz-do">${U.icon("database")} 执行恢复</button></div>`;
      $("#rz-do").onclick = async () => {
        const mode = $("#rz-mode").value;
        if (mode === "overwrite") {
          const ok = await U.confirm("全量覆盖将清除当前所有数据！系统会先导出一份临时备份供您保存。确认继续？", { danger: true, okText: "确认覆盖", note: "此操作不可逆，建议先手动下载上面的全量备份。" });
          if (!ok) return;
          try { await IE.exportBackup(); } catch (e) {}
        }
        const btn = $("#rz-do"); btn.disabled = true; btn.textContent = "恢复中…";
        try { await IE.restore(payload, mode); U.toast("恢复完成", "success"); renderSidebar(parseHash()); App.go("/admin/dashboard"); }
        catch (e) { U.toast("恢复失败：" + e.message, "error"); btn.disabled = false; btn.textContent = "执行恢复"; }
      };
    }
  }

  /* ============================ 管理员：系统设置 ============================ */
  async function pageAdminSettings() {
    const cfg = API.getConfig();
    const theme = App.getTheme();
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>管理</span><span class="sep">/</span><span>系统设置</span></div>
      <h1>系统设置</h1>
      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">外观主题</h2>
        <div class="seg" id="theme-seg">
          ${ITITheme.options.map(([id,label])=>`<button data-t="${id}" aria-pressed="${theme === id}" class="${theme === id ? "active" : ""}">${label}</button>`).join("")}
        </div>
        <div style="margin-top:12px" class="secondary">节日背景（春节/中秋/国庆等按日期自动切换）</div>
        <div class="seg" id="festival-seg">
          <button data-f="on" class="${!App.getFestivalOff() ? "active" : ""}">${U.icon("check")} 开启</button>
          <button data-f="off" class="${App.getFestivalOff() ? "active" : ""}">${U.icon("x")} 关闭</button>
        </div></div>

      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">${U.icon("sparkles")} AI 设置（DeepSeek Harness）</h2>
        <div class="note ai">请使用个人或权限受控的 API Key。本系统为纯静态网页，API Key 保存在您的浏览器本地（sessionStorage 或 localStorage），请勿在公共设备上使用。若接口不支持 CORS，纯静态项目无法绕过，请确认接口支持跨域或使用本地代理。</div>
        <label class="field"><span>API Key</span>
          <div class="input-with-action"><input type="password" id="ai-key" value="${API.getKey() ? "************" : ""}" placeholder="粘贴 DeepSeek Harness API Key" />
          <button class="icon-btn trail" id="ai-show">${U.icon("eye")}</button></div></label>
        <label class="field"><span>接口地址 BaseURL</span><input id="ai-base" value="${U.esc(cfg.base)}" /></label>
        <label class="field"><span>模型名称</span><input id="ai-model" value="${U.esc(cfg.model)}" /></label>
        <div class="grid grid-cols-3">
          <label class="field"><span>超时(秒)</span><input id="ai-timeout" type="number" value="${cfg.timeout}" /></label>
          <label class="field"><span>温度</span><input id="ai-temp" type="number" step="0.1" value="${cfg.temp}" /></label>
          <label class="field"><span>单次最大题数</span><input id="ai-max" type="number" value="${cfg.max}" /></label>
        </div>
        <label class="field"><span>API Key 存储方式</span><select id="ai-store" class="full"><option value="local" ${cfg.store === "local" ? "selected" : ""}>本机长期保存(localStorage)</option><option value="session" ${cfg.store === "session" ? "selected" : ""}>仅本次会话(sessionStorage)</option></select></label>
        <div class="pill-row">
          <button class="btn btn-primary" id="ai-save">${U.icon("check")} 保存配置</button>
          <button class="btn" id="ai-test">${U.icon("play")} 测试连接</button>
          <button class="btn btn-danger" id="ai-clear">${U.icon("trash")} 清除 Key</button>
        </div>
        <div id="ai-test-out" class="muted" style="margin-top:8px"></div></div>

      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">${U.icon("upload")} 云端共享题库（发布）</h2>
        <p class="secondary">所有访客共享同一份题库：配置本正式仓库的 Contents 读写 Token 后，预览并提交已确认的公开题目差分。可信CI校验并原子发布；未通过时保留本机编辑和原线上版本。</p>
        <div class="note ai">Token 请使用 GitHub Fine-grained Token，仅授权本仓库的 Contents 读写权限，保存在当前浏览器本地，请勿在公共设备使用。创建步骤见仓库 README 或询问管理员。</div>
        <label class="field"><span>发布 Token（GitHub Fine-grained PAT）</span>
          <div class="input-with-action"><input type="password" id="pub-token" value="${Cloud.token() ? "************" : ""}" placeholder="github_pat_ 开头，仅授权本仓库 Contents 读写" />
          <button class="icon-btn trail" id="pub-show">${U.icon("eye")}</button></div></label>
        <div class="grid grid-cols-2">
          <label class="field"><span>仓库（owner/repo）</span><input id="pub-repo" value="${U.esc(Cloud.repo())}" /></label>
          <label class="field"><span>备份/旧分支配置（正式发布固定 release）</span><input id="pub-branch" value="${U.esc(Cloud.branch())}" /></label>
        </div>
        <div class="pill-row">
          <button class="btn btn-primary" id="pub-save">${U.icon("check")} 保存配置</button>
          <button class="btn" id="pub-publish">${U.icon("upload")} 发布题库到线上</button><button class="btn" id="pub-status">查看发布状态</button><button class="btn" id="pub-retry">重试待确认提案</button>
          <button class="btn" id="pub-sync">${U.icon("refresh")} 从云端拉取到本机</button>
        </div>
        <div id="pub-out" class="muted" style="margin-top:8px"></div></div>

      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">${U.icon("refresh")} 自动发布</h2>
        <p class="secondary">需主动开启。只提交已经保存且标记为公开的管理员修改；10 秒防抖后进入可信CI，不会自动把草稿、备注或本机记录上传。</p>
        <div class="pill-row">
          <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer">
            <input type="checkbox" id="auto-pub-toggle" ${Cloud.autoEnabled()?"checked":""} style="width:16px;height:16px" />
            <span>改动保存后自动提交公开差分</span>
          </label>
        </div>
        <div id="auto-pub-out" class="muted" style="margin-top:8px">${Cloud.isEditor() ? "" : "提示：本机编辑可保留，正式发布须走版本审核流程。"}</div></div>

      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">${U.icon("refresh")} 自动同步</h2>
        <p class="secondary">开启后，每次启动会自动与云端快照比对：<strong>云端新增的题目自动补入本机</strong>（本机已有内容一律保留）；本机某题答案明显短于云端时，判定为历史降质/截断并<strong>自动恢复完整版</strong>（浏览计数保留）。想手动精简某题答案时，建议先关闭此项。</p>
        <div class="pill-row">
          <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer">
            <input type="checkbox" id="auto-restore-toggle" ${Cloud.autoRestoreEnabled() ? "checked" : ""} style="width:16px;height:16px" />
            <span>自动补齐云端新题并恢复降质答案</span>
          </label>
        </div>
        <div id="auto-restore-out" class="muted" style="margin-top:8px"></div></div>

      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">${U.icon("fileText")} 题目图片外置</h2>
        <p class="secondary">公开题的内嵌静态图片先在本机重新压缩去除元数据，然后随同一正式发布提案在可信CI外置；私人草稿图不上传。旧公开图片链接保留。</p>
        <div class="pill-row">
          <button class="btn" id="img-scan">${U.icon("search")} 扫描公开内嵌图片</button>
          <button class="btn btn-primary" id="img-migrate" style="display:none">${U.icon("upload")} 一键迁移</button>
        </div>
        <div id="img-out" class="muted" style="margin-top:8px">${Cloud.isEditor() ? "" : "提示：迁移需先在上方配置发布 Token。"}</div></div>

      <div class="card" style="margin-bottom:16px"><h2 style="font-size:16px">${U.icon("shield")} 本地数据加密云备份 <span id="bk-chip" class="vis-chip bk ok" style="display:none"></span></h2>
        <p class="secondary">把只存在本机、清缓存即丢的数据——发布 Token、AI 配置与 Key、管理员密码、统计配置、收藏、浏览历史——用密码加密后备份到仓库 <code>data/local-backup.json</code>。仓库是公开的，但文件为 AES-256-GCM 密文，无密码无法解密。清缓存/换设备后，凭<strong>备份密码</strong>即可一键恢复全部配置。<strong>设好密码后完全自动</strong>：题目改动、设置修改、收藏/历史更新都会在 12 秒后自动加密备份，无需手动。顶栏/标题处的徽章显示备份状态。</p>
        <div class="note ai"><strong>请牢记备份密码</strong>：密码只存在本机，不随备份上传（密文由它解开）。忘记密码 = 备份无法恢复。建议同时把密码记到密码管理器。</div>
        <label class="field"><span>备份密码（至少 6 位）</span>
          <div class="input-with-action"><input type="password" id="bk-pass" value="${Backup.hasPassphrase() ? "************" : ""}" placeholder="用于加密本地数据备份" />
          <button class="icon-btn trail" id="bk-show">${U.icon("eye")}</button></div></label>
        <div class="pill-row">
          <button class="btn btn-primary" id="bk-save">${U.icon("check")} 保存备份密码</button>
          <button class="btn" id="bk-now">${U.icon("upload")} 立即备份到云端</button>
          <button class="btn" id="bk-restore">${U.icon("refresh")} 从云端恢复到本机</button>
        </div>
        <div id="bk-out" class="muted" style="margin-top:8px"></div></div>

      <div class="card"><h2 style="font-size:16px">${U.icon("shield")} Cloudflare Worker（可选·高级）</h2>
        <p class="secondary">可选：配置 Worker 后端后，仪表盘可显示云端访客地域分布，并提供账号登录 / 云同步。顶栏人数为本地计数，不依赖此接口。Worker 代码见仓库 cloudflare/ 目录。<br><b>提示：</b>Cloudflare 的 workers.dev 域名在国内网络常被拦截（表现为登录时提示「API 暂不可达」）。站点已内置<b>多入口自动择优</b>：每次打开页面会静默挑出当前网络能连通的入口（候选来自同源 <code>api-endpoints.json</code>，改这个文件即可全量切换后端、无需发版，备份入口为国内可直连的中转桥），通常无需手动干预；若仍连不上，可点下方「自动选择可用入口」立即重测。</p>
        <label class="field"><span>Worker 接口地址</span><input id="stats-api" value="${U.esc(Stats.cfApi())}" placeholder="https://your-worker.xxx.workers.dev" /></label>
        <label class="field"><span>访问密钥(可选)</span><input id="stats-key" value="${U.esc((typeof localStorage !== "undefined" && localStorage.getItem("stats_key")) || "")}" placeholder="与 Worker 的 STATS_KEY 一致" /></label>
        <div class="pill-row">
          <button class="btn" id="stats-save">${U.icon("check")} 保存</button>
          <button class="btn" id="stats-test">${U.icon("play")} 测试连接</button>
        <button class="btn" id="stats-autopick">${U.icon("refresh")} 自动选择可用入口</button>
        </div>
        <div id="stats-out" class="muted" style="margin-top:8px"></div></div>

      <div class="card"><h2 style="font-size:16px">数据管理</h2>
        <p class="secondary">首次初始化已写入示例数据。可追加恢复初始示例题目（不会覆盖现有数据）。</p>
        <button class="btn" id="restore-seed">${U.icon("refresh")} 恢复初始示例数据（追加）</button>
        <span class="muted" style="margin-left:10px">题目总数：${Services.questions.length}</span></div>`);
    $$("#theme-seg button").forEach(b => b.onclick = () => App.setTheme(b.dataset.t));
    $$("#festival-seg button").forEach(b => b.onclick = () => { App.setFestivalOff(b.dataset.f === "off"); $$("#festival-seg button").forEach(x => x.classList.remove("active")); b.classList.add("active"); });
    const keyInput = $("#ai-key"); let keyTouched = false;
    keyInput.addEventListener("input", () => keyTouched = true);
    $("#ai-show").onclick = () => { keyInput.type = keyInput.type === "password" ? "text" : "password"; };
    $("#ai-save").onclick = () => {
      API.saveConfig({ base: $("#ai-base").value.trim() || API.defaults.base, model: $("#ai-model").value.trim() || API.defaults.model, timeout: parseInt($("#ai-timeout").value) || 60, temp: parseFloat($("#ai-temp").value) || 0.7, max: parseInt($("#ai-max").value) || 20, store: $("#ai-store").value });
      if (keyTouched && keyInput.value && keyInput.value !== "************") API.setKey(keyInput.value.trim());
      else if (!keyTouched && API.getKey()) { API.setKey(API.getKey()); }
      U.toast("AI 配置已保存", "success");
    };
    $("#ai-clear").onclick = async () => { if (await U.confirm("清除当前 API Key？", { danger: true })) { API.clearKey(); keyInput.value = ""; U.toast("已清除", "success"); } };
    $("#ai-test").onclick = async () => {
      const out = $("#ai-test-out"); out.textContent = "测试中…";
      if (keyTouched && keyInput.value && keyInput.value !== "************") API.setKey(keyInput.value.trim());
      if (!API.getKey()) { out.innerHTML = `<span class="tag tag-warning">未填写 API Key</span>`; return; }
      const t0 = Date.now();
      try { const r = await API.testConnection(); out.innerHTML = `<span class="tag tag-success">连接成功</span> 响应 ${Date.now() - t0}ms`; }
      catch (e) { out.innerHTML = `<span class="tag tag-danger">失败</span> ` + errMsg(e) + (e.code === "CORS" ? `<div class="note">接口未开启 CORS 跨域，纯静态无法绕过，请用支持 CORS 的接口或本地代理。</div>` : ""); }
    };
    /* 云端共享题库 */
    const pubTokenInput = $("#pub-token"); let pubTokenTouched = false;
    pubTokenInput.addEventListener("input", () => pubTokenTouched = true);
    $("#pub-show").onclick = () => { pubTokenInput.type = pubTokenInput.type === "password" ? "text" : "password"; };
    $("#pub-save").onclick = () => {
      const tok = pubTokenTouched && pubTokenInput.value && pubTokenInput.value !== "************" ? pubTokenInput.value.trim() : Cloud.token();
      Cloud.saveConfig(tok, $("#pub-repo").value.trim(), $("#pub-branch").value.trim());
      U.toast("发布配置已保存", "success");
    };
    const publishStateText=p=>!p?"尚无本机提案":({proposal:"已准备提案",queued:"已提交，等待CI验证",unknown:"提交请求结果待确认；请检查状态，不重复推送",running:"CI正在验证",failed:"CI/提交失败；本机编辑保留", "ci-passed":"CI通过，正在核对线上版本",published:"已验证线上生效 "+(p.release||""),"no-change":"没有新的公开变更",superseded:"提案已被更新版本替代"}[p.state]||"状态待核对")+(p.runId?" · GitHub Actions #"+p.runId:"");
    $("#pub-status").onclick=async()=>{const out=$("#pub-out");out.textContent="正在查询发布状态…";try{out.textContent=publishStateText(await Cloud.refreshPublishStatus());}catch(e){out.textContent="状态暂不可达："+String(e.message||e)+"；本机修改保留。";}};
    $("#pub-retry").onclick=async()=>{const out=$("#pub-out");if(!await U.confirm("仅重试原有准确提案，可信CI会先核对正式父版本；不会覆盖新版本。",{okText:"重试原提案"}))return;try{out.textContent=publishStateText(await Cloud.retryPublish());}catch(e){out.textContent="未重试："+String(e.message||e);}};
    $("#pub-publish").onclick=async()=>{
      const out=$("#pub-out"),btn=$("#pub-publish");btn.disabled=true;out.textContent="正在核对正式版本与本机公开差分…";
      try{
        const plan=await Cloud.preparePublish("manual");
        if(!plan.count){out.textContent="没有新的经过确认的公开修改。"+(plan.unboundCount?" 有 "+plan.unboundCount+" 道未绑定正式版本的本机题，请重新确认保存。":"")+(plan.unboundMetaCount?" 有 "+plan.unboundMetaCount+" 项未绑定分类/岗位修改未纳入，请重新确认保存。":"")+(plan.withdrawPendingCount?" 有 "+plan.withdrawPendingCount+" 道待手动确认下线。":"")+" 未发布私人草稿或旧缓存。";return;}
        const list=plan.body.ops.map(x=>"#"+x.id+" "+(x.kind==="add"?"新增":x.kind==="withdraw"?"下线（保留原题号及记录，"+(x.replacementId?"替代链接 #"+x.replacementId:"无替代")+ "）":"编辑")+" · "+Object.keys(x.fields||{}).join("、")).concat((plan.body.metaOps||[]).map(x=>x.table+" #"+x.id+" "+(x.kind==="add"?"新增":"编辑")+" · "+Object.keys(x.fields).join("、"))).join("\n");
        const impact=plan.body.impact?.questionIds?.length||0;
        if(plan.body.ops.some(x=>x.kind==="withdraw")&&!await U.confirm("下线会停止旧答案和练习展示，原题号、收藏历史和历史作答仍保留；Git历史不能当作被擦除。仅对预览中标记下线的题目执行。确定？",{danger:true,okText:"确认下线公开题"})){out.textContent="已取消下线提交，本机标记保留。";return;}
        if(!await U.confirm("将以下 "+plan.count+" 项已经保存的公开修改提交到 GitHub 正式审核流程？\n"+list+(plan.unboundCount?"\n另有 "+plan.unboundCount+" 道未绑定正式版本的本机题不在此提案内。":"")+(plan.unboundMetaCount?"\n另有 "+plan.unboundMetaCount+" 项未绑定的分类/岗位本机配置不纳入此次提案。":"")+(impact?"\n明确同步更新 "+impact+" 道已关联题的岗位显示名，不更改题干和答案。":"")+"\nCI通过后才会上线；保留本机草稿，不提交私人记录。",{okText:"确认提交公开修改"})){out.textContent="已取消提交，编辑保留。";return;}
        const p=await Cloud.publish({mode:"manual",plan});out.textContent=publishStateText(p);
      }catch(e){out.textContent="未确认正式发布："+String(e.message||e)+"；本机修改保留。";}finally{btn.disabled=false;}
    };
    $("#pub-sync").onclick = async () => {
      const out = $("#pub-out");
      if (!(await U.confirm("用云端题库覆盖本机题库？本机的题目改动将丢失（收藏与浏览历史保留）。", { danger: true, okText: "覆盖同步" }))) return;
      out.textContent = "正在拉取云端题库…";
      try {
        const d = await Cloud.syncNow();
        await Services.reload();
        renderSidebar(parseHash());
        out.innerHTML = `<span class="tag tag-success">同步成功</span> 云端版本（${(d.questions || []).length} 题）已覆盖本机`;
        U.toast("已从云端同步题库", "success");
      } catch (e) {
        out.innerHTML = `<span class="tag tag-danger">同步失败</span> ` + U.esc(String(e && e.message || e));
      }
    };
    $("#stats-save").onclick = () => { if (typeof localStorage !== "undefined") { localStorage.setItem("stats_api", $("#stats-api").value.trim()); localStorage.setItem("stats_key", $("#stats-key").value.trim()); } U.toast("Worker 接口已保存", "success"); renderTopbar(); };
    /* 自动发布开关 */
    $("#auto-pub-toggle").onchange=async function(){
      const on=this.checked;
      if(on&&!await U.confirm("开启后，管理员保存的公开修改会自动提交可信CI；不含草稿、私人备注或学习记录，未通过不会替换正式站。确认开启？",{okText:"开启自动提交"})){this.checked=false;return;}
      Cloud.setAutoEnabled(on);$("#auto-pub-out").textContent=on?"已开启：保存公开修改10秒后自动提交，CI通过才上线。":"已关闭自动提交；仍可手动预览及发布。";
    };
    $("#auto-restore-toggle").onchange = function () {
      Cloud.setAutoRestore(this.checked);
      $("#auto-restore-out").textContent = this.checked
        ? "已开启：下次启动即自动补齐云端新题并修复降质答案。"
        : "已关闭：仅自动补入新题，本机已有答案不再被改动。";
      U.toast(this.checked ? "自动同步已开启" : "自动同步已关闭（仍会补新题）", "success");
    };
    /* ---------- 题目图片外置：扫描 + 迁移 ---------- */
    const IMG_INLINE_RE = /!\[[^\]]*\]\(data:image\/([a-zA-Z+.-]+);base64,([A-Za-z0-9+/=]+)\)/g;
    const scanInlineImages = () => {
      const found = [];
      Services.questions.filter(q=>q.status==="published"&&!q._qualityPending&&!q._qualityLocal&&!q._qualityImported).forEach(q => {
        ["body", "answer"].forEach(k => {
          const text = q[k] || "";
          IMG_INLINE_RE.lastIndex = 0;
          let m;
          while ((m = IMG_INLINE_RE.exec(text))) {
            found.push({ q, field: k, full: m[0], mime: m[1], b64: m[2], size: Math.round(m[2].length * 0.75) });
          }
        });
      });
      return found;
    };
    $("#img-scan").onclick = () => {
      const out = $("#img-out"), btn = $("#img-migrate");
      if (!Cloud.isEditor()) { out.innerHTML = "<span class='tag tag-warning'>尚未配置发布 Token</span> 请先在上方「云端共享题库」配置 Token 再扫描迁移。"; return; }
      const list = scanInlineImages();
      if (!list.length) {
        out.innerHTML = "<span class='tag tag-success'>未发现内嵌 base64 图片</span> 题库很干净。";
        btn.style.display = "none"; return;
      }
      const total = list.reduce((s, x) => s + x.size, 0);
      out.innerHTML = "发现 <b>" + list.length + "</b> 张内嵌图片（约 " + U.fmtSize(total) + "），将在本机压缩后随正式发布统一外置。";
      btn.style.display = "";
    };
    $("#img-migrate").onclick = async () => {
      const out = $("#img-out"), btn = $("#img-migrate");
      if (!Cloud.isEditor()) { U.toast("请先配置发布 Token", "warn"); return; }
      if (!(await U.confirm("确认仅迁移已经公开的静态图片？先在本机去除元数据，再随可信发布。动画和SVG原样保留并提示。", { okText: "开始迁移" }))) return;
      const list = scanInlineImages();
      if (!list.length) { out.textContent = "没有需要迁移的图片。"; btn.style.display = "none"; return; }
      btn.disabled = true;
      let done = 0;
      const updates=new Map(),skipped=[];
      for(const item of list){
        out.textContent="本机准备公开图 "+(done+skipped.length+1)+"/"+list.length;
        try{
          const dataUri="data:image/"+item.mime+";base64,"+item.b64;
          const url=await sanitizedImageData(dataUri);
          const patch=updates.get(item.q.id)||{};
          const current=Object.hasOwn(patch,item.field)?patch[item.field]:item.q[item.field]||"";
          patch[item.field]=current.split(dataUri).join(url);
          updates.set(item.q.id,patch);done++;
        }catch(e){skipped.push("#"+item.q.id+"："+String(e.message||e));}
      }
      for(const [id,patch] of updates)await Services.updateQuestion(id,patch);
      btn.disabled=false;
      out.textContent="本机已准备 "+done+" 张公开图片（尚未上传）；将随可信发布统一外置。"+(skipped.length?" "+skipped.length+" 张保留原内容，不能自动处理："+skipped.slice(0,5).join("；"):"");
      U.toast("本机图片准备完成："+done+" 张；尚未发布","info");
    };
    /* 本地数据加密备份 */
    const bkPassInput = $("#bk-pass"); let bkPassTouched = false;
    bkPassInput.addEventListener("input", () => bkPassTouched = true);
    $("#bk-show").onclick = () => { bkPassInput.type = bkPassInput.type === "password" ? "text" : "password"; };
    $("#bk-save").onclick = () => {
      const v = bkPassTouched && bkPassInput.value && bkPassInput.value !== "************" ? bkPassInput.value : (Backup.hasPassphrase() ? Backup.getPassphrase() : "");
      if (v && v.length < 6) { U.toast("备份密码至少 6 位", "error"); return; }
      const firstSet = v && !Backup.hasPassphrase();
      Backup.setPassphrase(v);
      U.toast(v ? "备份密码已保存：本机数据改动将自动加密备份到云端" : "已清除备份密码", "success");
      if (firstSet && Cloud.isEditor()) Backup.scheduleBackup();   // 首次设密码立即备一份当前状态
    };
    $("#bk-now").onclick = async () => {
      const out = $("#bk-out");
      if (!Cloud.token()) { out.innerHTML = '<span class="tag tag-warning">请先在上方配置发布 Token</span>'; return; }
      if (!Backup.hasPassphrase()) { out.innerHTML = '<span class="tag tag-warning">请先填写并保存备份密码</span>'; return; }
      out.textContent = "正在加密并上传备份…";
      try {
        const r = await Backup.publishBackup();
        out.innerHTML = `<span class="tag tag-success">备份成功</span> ${new Date(r.savedAt).toLocaleString("zh-CN")} 的本机数据已加密上传`;
        U.toast("本地数据已加密备份到云端", "success");
      } catch (e) { out.innerHTML = `<span class="tag tag-danger">备份失败</span> ` + U.esc(String(e && e.message || e)); }
    };
    $("#bk-restore").onclick = async () => {
      const out = $("#bk-out");
      let pass = Backup.hasPassphrase() ? Backup.getPassphrase() : "";
      pass = prompt("请输入备份密码（恢复云端加密备份到本机）", pass);
      if (pass == null || pass === "") return;
      if (!(await U.confirm("从云端解密备份并覆盖本机配置（Token、AI 配置、管理员密码、收藏、历史）？", { okText: "恢复" }))) return;
      out.textContent = "正在拉取并解密云端备份…";
      try {
        const r = await Backup.restore(pass);
        Backup.setPassphrase(pass);
        out.innerHTML = `<span class="tag tag-success">恢复成功</span> ${new Date(r.savedAt).toLocaleString("zh-CN")} 的备份：${r.settings} 项设置 / ${r.favorites} 收藏 / ${r.histories} 历史${r.hasToken ? "（含发布 Token，刷新后本机即恢复为编辑端）" : ""}。<b>3 秒后自动刷新页面…</b>`;
        U.toast("本地数据已从云端恢复", "success");
        setTimeout(() => location.reload(), 3000);
      } catch (e) { out.innerHTML = `<span class="tag tag-danger">恢复失败</span> ` + U.esc(String(e && e.message || e)); }
    };
    $("#stats-test").onclick = async () => { const out = $("#stats-out"); if (!Stats.cfApi()) { out.innerHTML = '<span class="tag tag-warning">请先填写接口地址</span>'; return; } out.textContent = "测试中…"; const j = await Stats.cfGetStats(true); out.innerHTML = j ? `<span class="tag tag-success">连接成功</span> 累计 ${j.total || 0} · 今日 ${j.today || 0}` : `<span class="tag tag-danger">连接失败</span>`; };
    const apBtn = $("#stats-autopick");
    if (apBtn) apBtn.onclick = async () => {
      const out = $("#stats-out");
      if (!window.Account || !Account.probeEndpoints) { out.textContent = "当前版本不支持自动选择"; return; }
      apBtn.disabled = true; out.textContent = "正在探测可用入口…";
      try {
        const res = await Account.probeEndpoints();
        const hit = res.filter(x => x.ok)[0];
        out.innerHTML = res.map(x => `<div>${x.ok ? '<span class="tag tag-success">可用</span>' : '<span class="tag tag-danger">不可达</span>'} <code>${U.esc(x.base)}</code> <span class="muted">${x.ms}ms</span></div>`).join("")
          + (hit ? `<div style="margin-top:6px"><b>已切换到：</b><code>${U.esc(hit.base)}</code></div>` : '<div style="margin-top:6px" class="tag tag-warning">所有入口都不可达，请换网络（Wi-Fi / 代理）后再试</div>');
        renderTopbar();
      } catch (e) { out.textContent = "探测失败：" + (e && e.message || e); }
      apBtn.disabled = false;
    };
    $("#restore-seed").onclick = async () => {
      if (await U.confirm("将初始示例题目追加合并到当前题库（不覆盖现有数据）？", { okText: "追加" })) {
        const n = await DB.resetSeedAppend(); await Services.reload(); U.toast("已追加 " + n + " 道示例题目", "success"); renderSidebar(parseHash());
      }
    };
  }

  /* ============================ 启动 ============================ */
  /* ============================ 首次进入加载动效 ============================ */
  const Boot = (() => {
    let started = 0, target = 0, raf = 0, rainRaf = 0, finished = false, revealed = false, capTimer = 0, readyResolve;
    const ready = new Promise(r => readyResolve = r);
    const el = id => document.getElementById(id);
    const NAMES = ["前端工程师","后端工程师","全栈工程师","测试工程师","测试开发工程师","运维工程师","SRE工程师","DevOps工程师","数据分析师","算法工程师","机器学习工程师","深度学习工程师","数据科学家","产品经理","网络安全工程师","渗透测试工程师","大数据开发工程师","云架构师","解决方案架构师","数据库管理员","人工智能工程师","移动端开发","iOS开发","Android开发","游戏开发工程师","嵌入式工程师","区块链工程师","爬虫工程师","推荐算法工程师","搜索算法工程师","音视频开发","性能测试工程师","自动化测试工程师","UI设计师","交互设计师","售前工程师","技术项目经理","视觉算法工程师","鸿蒙开发工程师","Go开发工程师","Java开发工程师","Python开发工程师","C++开发工程师","前端架构师","后端架构师","数据工程师","ETL工程师","BI工程师","运维开发工程师","大模型应用工程师","AIGC工程师"];
    function start() {
      const ov = el("boot-loader"); if (!ov) return;
      /* 回访（本会话已看过开场动画）直接跳过，不再强制等待 3.2s */
      let seen = false;
      try { seen = sessionStorage.getItem("iti_boot_seen") === "1"; } catch (_) {}
      /* 深链进入（分享卡/扫码经 q/<id>.html 跳转 #/question/<id> 等）直接进正题：
         用户带着明确目的而来，再播 3.2s 开场会形成「题目→动效→又回题目」的绕圈体验；
         同样按已看过标记，本会话内不再补播 */
      let deepLink = false;
      try {
        deepLink = (location.pathname && location.pathname !== "/") ||
          (!!location.hash && location.hash !== "#/" && location.hash !== "#");
      } catch (_) {}
      if (seen || deepLink || isHubPage(parseHash())) {
        try { sessionStorage.setItem("iti_boot_seen", "1"); } catch (_) {}
        ov.style.display = "none";
        reveal();
        return;
      }
      try { sessionStorage.setItem("iti_boot_seen", "1"); } catch (_) {}
      ov.style.display = "flex"; started = Date.now();
      let reduced = false;
      try { reduced = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) {}
      try { if (!reduced) initRain(); initNames(); } catch (e) { console.warn("boot fx", e); }
      loop();
      /* 弱网下初始化可能要几十秒：最多挡 3s（2026-11-19 由 5s 缩短），之后先撤掉加载屏，数据就绪后 route() 再渲染正文 */
      capTimer = setTimeout(reveal, 3000);
      ov.addEventListener("click", reveal);
    }
    function initRain() {
      const c = el("boot-rain"); if (!c) return;
      const ctx = c.getContext("2d");
      const resize = () => { c.width = innerWidth; c.height = innerHeight; };
      resize();
      const chars = "01ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ{}[]<>+=*/;constfunctionreturnimportexportclassasyncawait".split("");
      const fontSize = 14;
      let drops = [];
      const reset = () => { const cols = Math.floor(c.width / fontSize); drops = new Array(cols).fill(1); };
      reset();
      let last = 0;
      const draw = (ts) => {
        rainRaf = requestAnimationFrame(draw);
        if (ts && ts - last < 50) return; // 约 20fps，够用且省电
        last = ts || 0;
        ctx.fillStyle = "rgba(6,10,16,0.10)"; ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = "#1fae74"; ctx.font = fontSize + "px monospace";
        for (let i = 0; i < drops.length; i++) {
          const t = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(t, i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > c.height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
      };
      draw();
      addEventListener("resize", reset);
    }
    function initNames() {
      const box = el("boot-names"); if (!box) return;
      const N = Math.min(24, Math.max(12, Math.floor(innerWidth / 88)));
      for (let i = 0; i < N; i++) {
        const s = document.createElement("span");
        s.className = "boot-name";
        s.textContent = NAMES[Math.floor(Math.random() * NAMES.length)];
        s.style.top = (Math.random() * 100) + "vh";
        s.style.animationDuration = (13 + Math.random() * 18) + "s";
        s.style.animationDelay = (-Math.random() * 26) + "s";
        s.style.fontSize = (12 + Math.random() * 18) + "px";
        s.style.opacity = (0.16 + Math.random() * 0.30).toFixed(2);
        box.appendChild(s);
      }
    }
    function set(pct, status) {
      target = Math.max(target, pct);
      const s = el("boot-status"); if (s && status) s.textContent = status;
      const stage=document.querySelector("#fast-bank-status [data-bank-stage]");
      if(stage&&window.__ITI_FAST_HUB__?.page==="interview"&&status)stage.textContent=status;
    }
    function loop() {
      const fill = el("boot-bar-fill"); const pctEl = el("boot-pct");
      const cur = parseFloat((fill && fill.dataset.v) || "0");
      const next = cur + (target - cur) * 0.09;
      if (fill) { fill.dataset.v = next; fill.style.width = next + "%"; }
      if (pctEl) pctEl.textContent = Math.round(next) + "%";
      raf = requestAnimationFrame(loop);
    }
    function reveal() {
      if (revealed) return; revealed = true;
      finished = true;
      clearTimeout(capTimer);
      /* 提前撤屏（3s 上限 / 点击跳过）时正文可能还没渲染，先放个占位，route() 会覆盖 */
      const main = el("main");
      if (main && !main.innerHTML.trim()) {
        main.innerHTML = `<div class="container"><p role="status">正在准备题库…</p>
          <div class="skeleton" style="height:120px"></div><button hidden id="boot-retry">重新加载</button></div>`;
        const retry = el("boot-retry");
        retry.onclick = () => location.reload();
        setTimeout(() => { if (retry.isConnected) retry.hidden = false; }, 5000);
      }
      target = 100;
      setTimeout(() => {
        const fill = el("boot-bar-fill"); const pctEl = el("boot-pct");
        if (fill) fill.style.width = "100%"; if (pctEl) pctEl.textContent = "100%";
        const o = el("boot-loader");
        cancelAnimationFrame(raf); cancelAnimationFrame(rainRaf);
        if (o) { o.classList.add("done"); setTimeout(() => { o.style.display = "none"; }, 360); }
        if (readyResolve) readyResolve();
      }, 200);
    }
    function finish() {
      if (finished) return; finished = true;
      const skip = el("boot-skip"); if (skip) skip.style.opacity = "1";
      const elapsed = Date.now() - started;
      /* 2026-10-07（用户拍板）：开场动画从强制 3.2s 缩到 0.8s。
         原值 MIN=3200 的理由是「确保动效能看完」，但它是「加载慢」体感里
         固定的一段——网络再快它也在。0.8s 够看清开场一瞬（雨滴+职业名），
         数据就绪后立即进入正题；数据未就绪时动画仍会继续（finish 由 init
         完成时调用，wait 只补足到 MIN，不会提前露馅）。 */
      const MIN = 800;
      const wait = Math.max(0, MIN - elapsed);
      target = Math.min(target, 92); // 加载期间进度停在 ~92%，结束瞬间补满，避免早早钉在 100%
      setTimeout(reveal, wait);
    }
    return { start, set, finish, ready };
  })();

  /* ============================ 访客统计（本地计数 + 可选 Cloudflare Worker） ============================
     站内统计两条通道：本地计数（localStorage，用于打卡/热力图）与 Cloudflare Worker（全局访问与题目浏览计数）。
     注：百度统计已于 2026-09-23 按用户要求整体移除（含 index.html 里的 hm.js 上报脚本与后台配置入口）。 */
  const Stats = (() => {
    /* --- 本地计数（localStorage） --- */
    function readLocal() {
      try { return JSON.parse(learningValue("local_stats") || '{"total":0,"daily":{},"views":{}}'); }
      catch (e) { return { total: 0, daily: {}, views: {} }; }
    }
    function writeLocal(d, quiz = false) {
      if (quiz || pendingWrites.has("local_stats")) return saveLearningValue("local_stats", JSON.stringify(d), "小测统计");
      try { localStorage.setItem("local_stats", JSON.stringify(d)); } catch (e) {}
    }
    function recordVisit() {
      const today = dateKey();   /* 本地日期（原 UTC 会导致早 8 点前记到昨天） */
      const d = readLocal();
      d.total = (d.total || 0) + 1;
      d.daily[today] = (d.daily[today] || 0) + 1;
      writeLocal(d);
      cfPost("/visit");   /* 上报全局访问到 Cloudflare Worker（fire-and-forget） */
    }
    function recordView(id) {
      if (id == null) return;
      const d = readLocal();
      const k = String(id);
      const today = dateKey();
      d.daily[today] = (d.daily[today] || 0) + 1;
      d.views[k] = (d.views[k] || 0) + 1;
      writeLocal(d);
      cfPost("/view", { id });   /* 上报题目浏览到 Cloudflare Worker（fire-and-forget） */
    }
    function recordSearch(term, count) {
      if (!term) return;
      const d = readLocal();
      d.searches = d.searches || [];
      d.searches.unshift({ term: String(term).slice(0, 80), count: count || 0, at: Date.now() });
      d.searches = d.searches.slice(0, 100);
      writeLocal(d);
      cfPost("/event", { type: "search", term: String(term).slice(0, 80), count: count || 0 });
    }
    function recordQuiz(r) {
      if (!r || !r.total) return;
      const d = readLocal();
      d.quizzes = d.quizzes || [];
      d.quizzes.unshift(Object.assign({ at: Date.now() }, r));
      d.quizzes = d.quizzes.slice(0, 100);
      writeLocal(d, true);
      cfPost("/event", { type: "quiz", scope: r.scope, total: r.total, ok: r.ok, bad: r.bad, score: r.score });
    }
    function recordAction(name, detail) {
      if (!name) return;
      const d = readLocal();
      d.events = d.events || [];
      d.events.unshift({ name: String(name).slice(0, 40), detail: detail == null ? "" : String(detail).slice(0, 120), at: Date.now() });
      d.events = d.events.slice(0, 200);
      writeLocal(d);
      cfPost("/event", { type: String(name), detail: detail == null ? "" : String(detail) });
    }
    function getLocalStats() {
      const today = dateKey();
      const d = readLocal();
      const views = Object.entries(d.views || {})
        .map(([id, n]) => ({ id, views: n }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 20);
      /* 保留访问统计，学习打卡另取每日完成记录。 */
      const quizzes = (d.quizzes || []).slice(0, 20);
      const week = Date.now() - 7 * 864e5;
      const weekQuizzes = quizzes.filter(x => (x.at || 0) >= week);
      const quizTotal = weekQuizzes.reduce((a, x) => a + (x.total || 0), 0);
      const quizOk = weekQuizzes.reduce((a, x) => a + (x.ok || 0), 0);
      const quizDuration = weekQuizzes.reduce((a, x) => a + (x.duration || 0), 0);
      return {
        total: d.total || 0, todayCount: d.daily[today] || 0, topQuestions: views, daily: d.daily || {},
        searches: d.searches || [], events: d.events || [],
        quizzes,
        quizWeek: {
          count: weekQuizzes.length,
          total: quizTotal,
          ok: quizOk,
          score: quizTotal ? Math.round(quizOk / quizTotal * 100) : 0,
          avgSec: quizTotal ? Math.round(quizDuration / quizTotal) : 0
        }
      };
    }
    /* --- 可选 Cloudflare Worker（2026-08-27 起已部署，默认启用） ---
       默认地址指向本站官方 Worker（it-interview-stats.iti-interview.workers.dev）；
       管理员仍可在系统设置里用自己的地址覆盖（localStorage.stats_api）。 */
    const DEFAULT_STATS_API = "https://it-interview-stats.iti-interview.workers.dev";
    /* 与帐号系统共用入口解析（2026-09-08）：手填地址 → 上次探测成功的入口 → 远程配置 → 内置。
       account.js 尚未加载时退回原逻辑，行为不变。 */
    const cfApi = () => {
      if (typeof localStorage !== "undefined") {
        const manual = localStorage.getItem("stats_api");
        if (manual) return manual;
      }
      try { if (window.Account && window.Account.apiBase) return window.Account.apiBase(); } catch (e) {}
      return DEFAULT_STATS_API;
    };
    function cfEnabled() { return !!cfApi(); }
    function fetchWithTimeout(url, opts = {}, ms = 3000) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), ms);
      return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(t));
    }
    /* 超时跟随入口（20260927d）：Netlify 桥冷启动实测 13s+，给 20s；
       其余入口（workers.dev 直连等）给 10s。
       旧的统一 3s 超时会把冷启动中的桥误判为失败 → 静默 catch →
       管理后台「访客地域分布」整块空白无任何提示。 */
    function cfTimeout(base) {
      return /netlify\.app/i.test(base || "") ? 20000 : 10000;
    }
    async function cfPost(path, params) {
      const b = cfApi().replace(/\/+$/, ""); if (!b) return null;
      try {
        const u = new URL(b + path);
        const k = localStorage.getItem("stats_key") || "";
        if (k) u.searchParams.set("k", k);
        if (params) for (const kk in params) u.searchParams.set(kk, String(params[kk]));
        const r = await fetchWithTimeout(u.toString(), { method: "POST", mode: "cors" }, cfTimeout(b));
        return await r.json().catch(() => null);
      } catch (e) { return null; }
    }
    let cfCache = null, cfCacheAt = 0;
    /* 成功返回聚合 JSON；失败（网络/超时/CORS/密钥不符）返回 null（无缓存可回退时）。
       调用方以 null 判定「加载失败」，与「连接成功但暂无数据」区分开。
       20260927d：多入口回退 —— 首选入口失败时自动尝试帐号系统的其余候选
       （api-endpoints.json 的桥 / workers.dev 等），读路径不再绑死单点。 */
    async function cfGetStats(force) {
      if (!force && cfCache && Date.now() - cfCacheAt < 60000) return cfCache;
      const bases = [];
      const push = (u) => { const s = String(u || "").trim().replace(/\/+$/, ""); if (s && bases.indexOf(s) < 0) bases.push(s); };
      try { await window.Account?.ensureEndpoints?.(); } catch (_) {}
      push(cfApi());
      try { if (window.Account && window.Account.endpoints) window.Account.endpoints().forEach(push); } catch (e) {}
      if (!bases.length) return null;
      for (const b of bases) {
        try {
          const u = new URL(b + "/stats");
          const k = localStorage.getItem("stats_key") || "";
          if (k) u.searchParams.set("k", k);
          const r = await fetchWithTimeout(u.toString(), { mode: "cors" }, cfTimeout(b));
          const j = await r.json();
          cfCache = j; cfCacheAt = Date.now();
          return j;
        } catch (e) { /* 换下一个入口 */ }
      }
      return cfCache;
    }
    function enabled() { return true; }
    return { enabled, recordVisit, recordView, recordSearch, recordQuiz, recordAction, getLocalStats, cfEnabled, cfApi, cfPost, cfGetStats };
  })();

  const COUNTRY_NAMES = { CN: "中国", HK: "中国香港", TW: "中国台湾", MO: "中国澳门", US: "美国", JP: "日本", KR: "韩国", SG: "新加坡", GB: "英国", DE: "德国", FR: "法国", IN: "印度", CA: "加拿大", AU: "澳大利亚", RU: "俄罗斯", BR: "巴西", NL: "荷兰", ES: "西班牙", IT: "意大利", TH: "泰国", MY: "马来西亚", VN: "越南", ID: "印度尼西亚", PH: "菲律宾", NZ: "新西兰", SE: "瑞典", CH: "瑞士", AE: "阿联酋", ZA: "南非", XX: "未知地区" };
  function countryName(code) { return COUNTRY_NAMES[code] || code; }

  function flashVis(el) { if (!el) return; el.classList.remove("vis-flash"); void el.offsetWidth; el.classList.add("vis-flash"); }
  async function refreshVisitorStats() {
    const j = Stats.getLocalStats();
    const t = document.getElementById("vis-today"); const tot = document.getElementById("vis-total");
    const tv = (j.todayCount || 0).toLocaleString();
    const tt = (j.total || 0).toLocaleString();
    if (t && t.textContent !== tv) { t.textContent = tv; flashVis(t); }
    if (tot && tot.textContent !== tt) { tot.textContent = tt; flashVis(tot); }
  }

  function bindMobileKeyboard() {
    if (App._keyboardBound) return;
    App._keyboardBound = true;
    const sync = () => {
      const vv = window.visualViewport;
      const inset = vv ? Math.max(0, window.innerHeight - vv.height) : 0;
      const open = inset > 120;
      document.body.classList.toggle("keyboard-open", open);
      document.documentElement.style.setProperty("--keyboard-inset", (open ? Math.min(inset, 280) : 0) + "px");
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", sync);
      window.visualViewport.addEventListener("scroll", sync);
    }
    document.addEventListener("focusin", e => {
      if (!e.target.matches("input, textarea, select")) return;
      sync();
      setTimeout(() => { try { e.target.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (err) {} }, 250);
    });
    document.addEventListener("focusout", () => setTimeout(sync, 120));
    sync();
  }

  /* ---- 弱网首次题库拉取失败的恢复（2026-09-13 P1 修复）----
     访客首次打开时若 data/published.json（约 1.5MB）拉取失败，本机只剩 seed 的
     99 道题，界面上却没有任何提示、也不会再自动重试。这里：
     ① 常驻提示条（带「立即重试」按钮）；② 网络恢复 / 页面重新可见时自动重试；
     ③ 启动完成后补一次延迟自动重试；④ 补全成功就原位刷新界面（失败回退整页刷新）。 */
  function armSyncRecovery() {
    if (App._syncRecoveryArmed) return;
    App._syncRecoveryArmed = true;
    let busy = false, done = false;
    const off = () => {
      window.removeEventListener("online", onAuto);
      document.removeEventListener("visibilitychange", onVisible);
    };
    const finish = async (count) => {
      done = true; off(); App._syncRecoveryArmed = false;
      U.toast("已补全题库：共 " + count + " 题", "success", 5000);
      try {
        await Services.reload();
        App.dailyList = await buildDailyList();
        if(window.__itiInterviewPreviewActive)window.__itiPreviewBankAvailable?.(Services.questions.length,false);
        // Recovery can finish while the visitor is editing, recording or
        // answering. Only redraw the quiet interview overview. Any other route
        // receives the now-ready bank on its next ordinary navigation.
        const hero=document.querySelector("#hero-search"),focused=document.activeElement;
        const quiet=hero&&!hero.value&&!focused?.matches("input,textarea,select,[contenteditable=true]")&&!document.querySelector(".modal,dialog[open]");
        if (!videoActive()&&quiet&&parseHash().parts[0]==="home"&&!isStudyView(parseHash())) {
          renderTopbar();renderSidebar(parseHash());route();
        }
      } catch (e) { console.warn("refresh after sync recovery failed", e);U.toast("题库已补全，下次打开面试页面时显示新数据。","info"); }
    };
    const attempt = async (fromUser) => {
      if (busy || done) return;
      /* 启动流程未结束时不自动重试，避免与 init() 的 reload 竞态（用户手动点击不受限） */
      if (!fromUser && (!App.dailyList || deferForVideo(onAuto))) return;
      busy = true;
      try {
        const r = await Cloud.recoverIncompleteSync();
        if (r && r.applied) await finish(r.count);
        else if (fromUser) {
          if (r && r.failed) U.toast("仍无法连接云端题库，请检查网络后重试", "error", 5000);
          else U.toast("已保留现有本机数据；此题库不适合自动补全。如需核对请使用系统设置。", "info", 5000);
        }
      } catch (e) {
        if (fromUser) U.toast("重试失败：" + ((e && e.message) || e), "error", 5000);
      } finally { busy = false; }
    };
    function onAuto() { attempt(false); }
    function onVisible() { if (document.visibilityState === "visible") attempt(false); }
    window.addEventListener("online", onAuto);
    document.addEventListener("visibilitychange", onVisible);
    /* 启动完成后 20 秒补一次自动重试（应对「一开始几个请求都慢」的弱网） */
    setTimeout(() => attempt(false), 20000);
    /* 提示里的题数必须读 IndexedDB：armSyncRecovery 是在 boot 早期被调用的，
       此刻 Services.questions 还没装载（boot 后面才 await Services.reload()），
       用它会在提示里显示「0 题」。异步取真实条数，期间若已恢复成功就不打扰用户。 */
    (async () => {
      let n = (Services.questions || []).length;
      try { if (DB.db && DB.db.questions) n = await DB.db.questions.count(); } catch (_) {}
      if (done) return;
      U.toast("题库未完整下载（本机当前可用 " + n + " 题），请检查网络后重试。其它页面仍可使用。", "warn", 0,
        { action: { label: "立即重试", onClick: () => attempt(true) } });
    })();
  }

  async function init() {
    applyTheme();
    bindMobileKeyboard();
    const first = parseHash();
    videoToolOnly = isVideoTool(first);
    toolShellOnly = first.parts[0] === "tools" && isLocalToolsShell(location.pathname+location.search);
    window.__ITI_TOOL_ONLY_BOOT__=toolShellOnly;
    window.__itiVideoToolOnly = videoToolOnly;
    if (!window.indexedDB && !isHubPage(first)) {
      document.body.innerHTML = `<div class="empty" style="padding:80px"><div class="em-ic">${U.icon("alert")}</div><h3>当前浏览器不支持 IndexedDB</h3><p>请使用 Chrome / Firefox / Edge 等现代浏览器。</p></div>`;
      return;
    }
    main = $("#main"); sidebar = $("#sidebar"); topbar = $("#topbar");
    /* 移动端抽屉的三条「自助关闭」通道（只绑一次，别跟着 renderTopbar 重复挂监听）：
       ① 点抽屉里任意站内链接 → 跳走的同时收起抽屉（这是用户反馈的主问题）；
       ② 点侧栏外的遮罩 → 收起（此前遮罩被写死 hidden，点了没反应）；
       ③ Esc 键 / 路由变化 → 兜底收起。
       注意技术分类树的 `展开/收起` 是 div 不是 a，所以不会被①误关，展开时抽屉保持打开。 */
    sidebar.addEventListener("click", (e) => { if (e.target.closest('a[href^="/"]')) closeDrawer(); });
    const dmask = document.getElementById("drawer-mask");
    if (dmask) dmask.addEventListener("click", closeDrawer);
    document.addEventListener("click", e => closeNavMenus(e.target.closest(".learn-nav details")));
    document.addEventListener("focusin", e => closeNavMenus(e.target.closest(".learn-nav details")));
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      document.querySelector("#interview-subnav .learn-nav details[open] summary")?.focus();
      closeNavMenus();
      if (drawerOpen()) { closeDrawer(); $("#menu-toggle").focus(); }
    });
    window.matchMedia("(max-width: 1024px)").addEventListener?.("change", closeDrawer);
    window.matchMedia("(max-width: 720px)").addEventListener?.("change", closeDrawer);
    window.addEventListener("hashchange", closeDrawer);
    renderTopbar();
    const footEl = document.getElementById("footer");
    if (footEl && !footEl.dataset.filled) {
      footEl.dataset.filled = "1";
      footEl.innerHTML = `
        <div class="f-bottom">
          <a href="/">IT智汇</a>
          <a href="/learn">IT学习</a>
          <a href="/ai">AI 学习</a>
          <a href="/interview">IT面试</a>
          <a href="/tools">IT工具</a>
          <a href="/about">关于本站</a>
          <a href="/help">使用指南</a>
          <a href="/submit">投稿面试题</a>
          <a href="/privacy">隐私政策</a>
          <a href="/terms">用户协议</a>
          <a href="https://github.com/succedd/workbuddy_it-interview" target="_blank" rel="noopener">开源仓库</a>

        </div>`;
    }
    /* 待复习数预载（供侧边栏角标） */
    if (!toolShellOnly) Services.weakList().then(r => { App.reviewDue = r.due.length; }).catch(() => {});
    /* 标签点击即搜（事件委托；首页热词区有独立处理，跳过） */
    document.getElementById("main").addEventListener("click", (e) => {
      const tg = e.target.closest(".tag[data-tag]");
      if (tg && !e.target.closest(".hot-tags")) { e.preventDefault(); e.stopPropagation(); shPush(tg.dataset.tag); App.go("/questions?q=" + encodeURIComponent(tg.dataset.tag)); }
    });
    Boot.start();
    if (toolShellOnly) {
      // Local tools require no interview DB, seed, cloud sync, answers or deferred account bundle.
      // Continue using the same document for the video tool and its directory.
      // Leaving for question/learning pages starts the full application as before.
      try {
        const fast=window.__ITI_FAST_HUB__;
        if(fast?.url===location.pathname+location.search+location.hash&&main.querySelector("#hub-content")){
          if(!await window.__ITI_LIGHT_READY__)await route();
        }else await route();
        try { Stats.recordVisit(); } catch (_) {}
      }
      finally { Boot.finish(); }
      const localRoute = () => {
        if (!isLocalToolsShell(location.pathname + location.search)) {
          if (!mayLeaveVideo()) { history.pushState(null, "", "/tools/video-ratio"); return; }
          location.reload(); return;
        }
        renderTopbar(); route();
      };
      window.addEventListener("popstate", localRoute);
      window.addEventListener("hashchange", localRoute);
      document.addEventListener("click", e => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest?.('a[href^="/"]');
        if (!a || a.target === "_blank" || a.hasAttribute("download") || !isLocalToolsShell(a.getAttribute("href"))) return;
        e.preventDefault(); App.go(a.getAttribute("href"));
      });
      window.__ITI_APP_NAV_READY__ = true;
      window.dispatchEvent(new Event("iti:app-ready"));
      return;
    }
    // 工具无需题库。先开放本地交互，题库就绪后只补岗位和搜索索引，不能覆盖已输入的文本。
    if (isHubPage(first)) {
      // Fast hub already rendered and bound its real interactions. Preserve search
      // text, local stage state and lab answers entered while full scripts downloaded.
      const fast = window.__ITI_FAST_HUB__;
      if (fast && fast.url === location.pathname + location.search + location.hash && main.querySelector("#hub-content")) {
        renderSidebar(first);
        bindSwipeNav();
        setCanonical(first.parts[0] === "portal" ? "/" : "/" + first.parts[0]);
      } else await route();
      if (!window.indexedDB) return;
    }
    let cloudPending = null,needsSyncRecovery=false;
    try {
      /* 启动阶段打点（2026-10-06）：首屏「一直转圈」必须能定位到具体阶段。
         实测不限速下脚本 1.1s 就绪、CPU 仅占 0.8s，却有 6 秒空白 —— 靠猜改不对地方。
         这些 mark 几乎零成本（performance.mark 是纳秒级的），
         用 tools/mobile-perf.mjs 或 devtools 的 performance.getEntriesByType("mark") 即可读出。 */
      const _pm = (n) => {
        try {
          performance.mark(n);
          window.itiLoad?.log(n, 0, "成功");
        } catch (_) {}
      };
      _pm("boot:start");
      Boot.set(8, "检查本机题库…");
      let justSeeded = false;
      /* 回访快速路径（20261022）：本机已有完整题库时，先直接渲染本机数据，
         云端更新放到首屏之后后台做；不再为一次 meta 探测白等 6 秒（常见卡在 0%）。 */
      let localCount = 0;
      try { localCount = await DB.db.questions.count(); } catch (_) {}
      const localFast = localCount >= 400 && (!Cloud.isEditor() || location.pathname === "/");
      if (localCount) Cloud.reviewReady = Cloud.repairReviews().catch(e => console.warn("复核记录暂未同步", e));
      if (localFast) { Boot.set(25, "从本机载入题库…"); _pm("boot:local-fast"); }
      /* 跳过无谓的 seed（2026-10-06 移动端优化，实测省 1.6s）
         原先首访一定要先把 seed 的 99 题写进 IndexedDB，紧接着 Cloud.syncIfNeeded
         又把云端的 1540 题整包覆盖上去 —— 那 99 题从头到尾没人看过，却要付出
         「解析 seed.js + 逐条建索引 + 事务提交」约 1.6 秒（移动端更久）。
         现在先花约 120 字节探一下云端指纹：
           · 云端可达且有数据 → 直接走云端，不写那 99 题；
           · 云端不可达/无数据 → 老老实实 seed，保证离线首访也有内容（原有兜底不变）。
         `justSeeded = true` 在这里表示「本机没有需要保护的数据，可直接采用云端」，
         正是 syncIfNeeded 判定「全新访客」所用的语义，因此下游逻辑无需改动。 */
      let cloudProbe = null,coldOrSeedOnly=false;
      if(!localFast&&!Cloud.isEditor()){
        try{coldOrSeedOnly=localCount===0||await Cloud.looksUnseeded();}catch(_){}
      }
      if (!localFast) Boot.set(15, "检查云端题库…");
      if (!localFast && !coldOrSeedOnly) {
        try {
          if (!Cloud.isEditor()) cloudProbe = await Cloud.fetchMeta({ timeout: 2500 });
        } catch (_) { /* 探测失败按「云端不可用」处理，走 seed */ }
      }
      /* data/seed.js 有 111KB（gzip 约 40KB），里面是 99 道兜底题目。
         云端可达时它一行都用不上，却要在首屏下载并解析 —— 实测这笔开销不小。
         所以改成「要用才加载」：只有走 seed 兜底这条路时才把它取进来。
         加载失败就按没有种子数据处理（下面 try 会捕获，不会白屏）。 */
      const loadSeedJs = () => new Promise((resolve) => {
        if (window.SEED) return resolve(true);
        const el = document.createElement("script");
        let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);el.onload=el.onerror=null;if(!ok)el.remove();resolve(ok);};
        const timer=setTimeout(()=>finish(false),10000);
        el.src = window.itiAsset?window.itiAsset("/data/seed.js"):"/data/seed.js?v=" + (window.PAGE_VER || "");
        el.onload = () => finish(!!window.SEED);
        el.onerror = () => finish(false);
        document.head.appendChild(el);
      });
      if (localFast) {
        Boot.set(35, "从本机载入题库…");
        _pm("boot:seed-local");
      } else if (coldOrSeedOnly||(cloudProbe && cloudProbe.count > 0)) {
        justSeeded = coldOrSeedOnly; // Never treat an unverified local custom bank as a disposable seed.
        Boot.set(35, "从云端载入题库…");
        _pm("boot:seed-skipped");
      } else {
        try {
          await loadSeedJs();
          justSeeded = await DB.seed();
        } catch (e) { console.error("seed error", e); U.toast("初始化数据出错", "error"); }
      }
      _pm("boot:seed-done");
      Boot.set(35, "加载岗位与技术体系…");
      try { const n = await DB.migrateDedupPositions(); if (n > 0) console.log("已清理", n, "条重复岗位记录"); } catch (_) {}
      try { const n = await DB.migrateRemoveFakePositions(); if (n > 0) { console.log("已清理", n, "条伪岗位记录"); U.toast("已自动清理 " + n + " 条与分类同名的空岗位", "info"); } } catch (_) {}
      try { const n = await DB.migrateSeedDirectionExamples(); if (n > 0) console.log("已为公有云售后技术支持预置", n, "个细分方向示例岗位"); } catch (_) {}
      try { const n = await DB.migrateMergeDuplicateCategories(); if (n > 0) { console.log("已合并", n, "个重复分类"); U.toast("已自动合并 " + n + " 个重复分类", "info"); } } catch (_) {}
      _pm("boot:migrate-done");
      Boot.set(55, localFast ? "本机题库就绪，后台检查更新…" : "检查云端题库更新…");
      async function syncLibrary() {
        const r = await Cloud.syncIfNeeded(justSeeded);
        _pm("boot:sync-done");
        if (r && r.applied && !justSeeded) U.toast(r.recovered ? "题库补全完成：共 " + r.count + " 题" : "已同步云端题库最新版（共 " + r.count + " 题）", "success");
        if (r && r.pending) cloudPending = r;
        /* 网络失败（而非「云端没有快照」）：访客可能只有 seed 的 99 题，安排提示与重试 */
        if (r && r.failed) { console.warn("cloud sync fetch failed:", r.detail, "attempts=", r.attempts); if(localFast)armSyncRecovery();else needsSyncRecovery=true; }
        /* 编辑端（配置过 Token）：不做全量同步，但增量吸收云端自动扩充的新题，
           避免本地题库落后于线上而不自知。失败不影响启动。 */
        if (r && r.skipped && r.reason === "editor") {
          let changed = false;
          try {
            const a = await Cloud.absorbRemote();
            /* 自动同步结果：补新题 + 自动修复降质答案分别告知，
               两个都有值时合并成一条提示，避免弹两下 */
            if (a && (a.added > 0 || a.restored > 0 || a.posFixed > 0 || a.skillsAdded > 0)) {
              changed = true;
              const parts = [];
              if (a.added > 0) parts.push("补入 " + a.added + " 道新题");
              if (a.restored > 0) parts.push("同步 " + a.restored + " 道修订题目");
              if (a.posFixed > 0) parts.push("更新 " + a.posFixed + " 道题的岗位关联");
              if (a.skillsAdded > 0) parts.push("补齐 " + a.skillsAdded + " 条岗位技能");
              U.toast("已自动同步云端最新题库：" + parts.join("、"), "success", 8000);
              console.log("absorbRemote: +" + a.added + " new, " + a.restored + " restored, " + a.posFixed + " positions from cloud snapshot");
            }
            /* 编辑端落后提示（2026-09-09）：本机比云端少的题「吸收」补不回来时
               （如云端做过全量恢复），明确告知去设置页拉取，而不是让用户困惑
               「库里怎么少了这么多题」 */
            try {
              const cmp = await Cloud.localVsRemote();
              if (cmp && cmp.remote && cmp.remote > cmp.local) {
                U.toast("云端题库 " + cmp.remote + " 题，本机只有 " + cmp.local + " 题（少 " +
                  (cmp.remote - cmp.local) + " 题）。到「设置 → 发布 → 从云端拉取到本机」同步最新版",
                  "warn", 12000);
              }
            } catch (e3) { console.warn("localVsRemote error", e3); }
          } catch (e2) { console.warn("absorbRemote error", e2); }
          return changed;
        }
        return r && r.applied;
      }
      if (!localFast) await syncLibrary().catch(e => {console.warn("cloud sync error", e);if(justSeeded)needsSyncRecovery=true;});
      /* 兜底（配合上面的「跳过 seed」）：探测云端成功但真正拉取时失败
         （弱网中途断、远端 5xx 等），本机就会是一张空库 —— 那比「慢」更糟。
         这里检查题库是否真的落到了本机，为空就补跑 seed，保证任何情况下
         首访都有内容可看。isInitialized 只在真的 seed 过之后才为 true。 */
      if (justSeeded) {
        try {
          const n = await DB.db.questions.count();
          if (n === 0) {
            console.warn("云端题库未落到本机，回退 seed 兜底");
            await loadSeedJs();          /* 兜底路径同样要先把种子数据取进来 */
            await DB.seed();
            _pm("boot:seed-fallback");
          }
        } catch (_) {}
      }
      if(needsSyncRecovery&&!localFast)armSyncRecovery();
      Boot.set(60, "迁移与预置数据…");
      try { const n = await Services.repairHistoryIds(); if (n > 0) console.log("已修复", n, "条字符串 id 的浏览历史记录"); } catch (_) {}
      _pm("boot:repair-done");
      await Services.reload();
      _pm("boot:reload-done");
      App.dailyList = await buildDailyList();   /* 今日清单（含可选的温故知新混入），供首页与打卡判定共用 */
      _pm("boot:daily-done");
      Boot.set(85, "渲染界面…");
      window.addEventListener("hashchange", () => { renderTopbar(); route(); });
      window.addEventListener("popstate", () => { renderTopbar(); route(); });
      /* 站内链接统一走 history 路由；旧 #/ 链接仍兼容。 */
      document.addEventListener("click", (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest && e.target.closest('a[href^="#/"], a[href^="/"]');
        if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
        e.preventDefault();
        App.go(a.getAttribute("href"));
      });
      window.__ITI_APP_NAV_READY__ = true;
      try {
        if (location.hash.indexOf("#/") === 0) history.replaceState(null, "", location.hash === "#/" ? location.pathname + location.search : location.hash.slice(1));
      } catch (e) {}
      _pm("boot:route-start");
      Stats.recordVisit();
      const latestRoute=parseHash(),fast=window.__ITI_FAST_HUB__;
      if(window.__itiInterviewPreviewActive&&document.getElementById("fast-example")?.isConnected&&
         latestRoute.parts[0]==="home"&&location.pathname==="/interview"){
        renderTopbar();renderSidebar(latestRoute);bindSwipeNav();
        window.__itiPreviewBankAvailable?.(Services.questions.length,needsSyncRecovery||!!cloudPending);
      }else if(isHubPage(latestRoute)&&fast?.url===location.pathname+location.search+location.hash&&document.querySelector("#hub-content")) {
        renderTopbar();renderSidebar(latestRoute);bindSwipeNav();
        if(!await window.__ITI_LIGHT_READY__)await route();else Hub.refresh(homeRoles);
      } else await route();
      _pm("boot:route-called");
      /* 本机快速路径：首屏已出，后台再检查/吸收云端更新；成功则静默重载数据并重绘当前页 */
      if (localFast) {
        const backgroundUpdate = async () => {
          if (deferForVideo(backgroundUpdate)) return;
          try {
            if (await syncLibrary()) {
              await Services.reload();
              App.dailyList = await buildDailyList();
              Hub.refresh(homeRoles);
              if ((document.querySelector("#hero-search:not(:focus)")?.value===""||document.querySelector("#interview-retry"))&&!document.querySelector(".modal,dialog[open]")) route();
            }
          } catch (e) { console.warn("background sync error", e); }
        };
        setTimeout(backgroundUpdate, 1200);
      }
      // 首访、回访和重新联网共用同一份进度，首屏渲染后再补缺片。
      if (!Cloud.isEditor()) {
        let retry;
        const canHydrate=()=>{
          const c=navigator.connection, r=parseHash();
          return navigator.onLine!==false&&!document.hidden&&!c?.saveData&&!/^(?:slow-2g|2g|3g)$/.test(c?.effectiveType||"")&&
            !isHubPage(r)&&!["docs","about","terms","privacy","help","account","me","feedback","admin","submit"].includes(r.parts[0]);
        };
        const resume=async()=>{clearTimeout(retry);if(!canHydrate())return;try{await Cloud.hydrateAnswers(canHydrate);}catch(e){console.warn("answer sync error",e);}};
        const schedule=()=>{clearTimeout(retry);if(!canHydrate())return;retry=setTimeout(()=>{if("requestIdleCallback" in window)requestIdleCallback(resume,{timeout:5000});else resume();},15000);};
        window.addEventListener("online",schedule);window.addEventListener("popstate",schedule);window.addEventListener("iti:route-change",schedule);document.addEventListener("visibilitychange",schedule);schedule();
      }
      if(cloudPending)U.toast(cloudPending.reason==="newerLocal"?"当前网页版本较旧，本机较新数据保留，请先更新网页。":cloudPending.reason==="qualityConflict"?"本机存在独立题目或较新编辑，未自动覆盖；请先核对本机资料。":"检测到云端共享题库（"+cloudPending.count+" 题）。本机已有数据未自动覆盖，如需使用共享题库请到「系统设置 → 云端共享题库」手动同步","info");
      refreshVisitorStats();
      setInterval(refreshVisitorStats, 60000);
      try { Cloud.initAuto(); } catch (e) { console.warn("autopub init error", e); }
      try { Backup.initAuto(); } catch (e) { console.warn("auto backup init error", e); }
      try { window.Account?.autoSyncIfDue(); } catch (e) { console.warn("account autosync error", e); }   // 登录用户静默云同步个人数据
      try { startReviewWatcher(); } catch (e) { console.warn("review watcher error", e); }   // 艾宾浩斯到期复习提醒
      window.dispatchEvent(new Event("iti:app-ready"));
    } catch (e) {
      console.error("init error", e);
      window.itiLoad?.log("boot:init", 0, "初始化失败");
      if (document.querySelector("#hub-content")) {
        // Keep real navigation if the light interview entrance survived a boot
        // failure, but explicitly expose the error and a safe retry.
        const notice=document.getElementById("fast-bank-status");
        if(window.__ITI_FAST_HUB__?.page==="interview"&&notice){
          const label=notice.querySelector("[data-bank-stage]")||notice;
          label.textContent="完整题库加载未完成，请检查连接或浏览器存储后重新加载。下方网站入口仍可使用。";
          notice.hidden=false;
          notice.querySelector("[data-bank-watchdog]")?.remove();
          if(!notice.querySelector("#interview-init-retry")){
            const button=document.createElement("button");button.className="btn btn-sm";button.type="button";button.id="interview-init-retry";button.textContent="重新加载";button.onclick=()=>location.reload();notice.append(button);
          }
        }
        return;
      }
      setMain(`<div class="empty" role="alert"><p>题库加载失败，请检查网络或浏览器存储设置。</p>
        <button class="btn btn-primary" id="init-retry">重新加载</button>${loadReport()}</div>`);
      bindLoadReport();
      $("#init-retry").onclick = () => location.reload();
    } finally {
      Boot.finish();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* ============================ 到期复习提醒 ============================
   * 艾宾浩斯到期题目前只是侧边栏角标数字，用户不点开就不知道该复习了。
   * 启动 + 每 5 分钟轮询：发现新到期题（相对上次提醒增量）时 toast 提醒，
   * 并给侧边栏「错题重练」角标加脉冲动画。会话内同题只提醒一次，避免打扰。 */
  let reviewWatchTimer = null;
  function startReviewWatcher() {
    if (reviewWatchTimer) return;
    const notified = new Set();   // 同一题每次重新到期后再提醒
    let firstRun = true;
    const check = async () => {
      try {
        if (!Services.questions || !Services.questions.length) return;
        const { due } = await Services.weakList();
        const key = w => w.questionId + ":" + w.dueAt;
        const fresh = firstRun ? [] : due.filter(w => !notified.has(key(w)));
        notified.clear();
        due.forEach(w => notified.add(key(w)));
        firstRun = false;
        if (fresh.length && parseHash().path !== "/review") {
          U.toast("📚 有 " + fresh.length + " 道题到复习时间了，去「错题重练」巩固记忆", "info", 6000);
        }
        const item = document.querySelector('.side-nav-item[href="/review"]');
        if (item && due.length) item.classList.add("nav-pulse");
        /* 徽章数字实时更新：用户停留在任意页面时，新到期的题也能反映到侧边栏 */
        if (App.reviewDue !== due.length) { App.reviewDue = due.length; renderSidebar(parseHash()); }
      } catch (_) {}
    };
    check();
    reviewWatchTimer = setInterval(check, 5 * 60 * 1000);
  }

  /* ============================ 关于本站 ============================ */
  /* 关于本站/站长/联系信息；题数、分类数、岗位数、最近更新时间均从 Services 实时读取，
     每天 10:00 自动扩充流水线跑完后这些数字会自动更新，无需手动维护。 */
  /* ============================ 我的反馈 ============================
     匿名用户：提交时返回 id + token，本机保存 ticket，按 token 查状态；
     登录用户：直接 GET /me/feedback（服务端按 user_id），不暴露 token。
     管理员在「报错反馈」里标记 fixed/rejected 后，这里能看到进度与备注。 */
  async function pageFeedback() {
    document.title = "我的反馈 · IT面试题库";
    setMain(`<div class="breadcrumb"><a href="/">首页</a><span class="sep">/</span><span>我的反馈</span></div>
      <h1>我的反馈</h1>
      <p class="secondary">提交过的题目纠错都在这里；管理员标记「已修复 / 未通过」后，刷新即可看到进度。</p>
      <div id="fb-list" class="muted" style="padding:18px 0">加载中…</div>`);
    const box = document.getElementById("fb-list");
    if (!box) return;
    const localTickets = (() => {
      try { return JSON.parse(localStorage.getItem("iti_feedback_tickets") || "[]"); } catch (e) { return []; }
    })();
    const server = [];
    let logged = false;
    if (window.Account && Account.isLoggedIn()) {
      logged = true;
      try {
        const r = await Account.call("GET", "/me/feedback");
        (r && r.reports || []).forEach(x => server.push({
          id: x.id, questionId: x.question_id, title: x.question_title || "",
          status: x.status, note: x.admin_note || "", ai: x.ai_verdict || "",
          createdAt: x.created_at, updatedAt: x.updated_at, source: "server"
        }));
      } catch (e) { /* 离线/未登录降级到本机 ticket */ }
    }
    const byId = new Map(server.map(x => [x.id, x]));
    const pending = localTickets.filter(t => t && t.id && !byId.has(t.id));
    await Promise.all(pending.map(async (t) => {
      if (!t.token) {
        byId.set(t.id, { id: t.id, questionId: t.questionId, title: t.title || "", status: "unknown", note: "升级前提交的旧反馈，无法查询状态", ai: "", createdAt: t.createdAt, source: "local" });
        return;
      }
      try {
        const r = await Account.call("GET", "/report/status?id=" + encodeURIComponent(t.id) + "&token=" + encodeURIComponent(t.token));
        const x = r && r.report;
        if (x) byId.set(t.id, {
          id: x.id, questionId: x.question_id, title: x.question_title || t.title || "",
          status: x.status, note: x.admin_note || "", ai: x.ai_verdict || "",
          createdAt: x.created_at, updatedAt: x.updated_at, source: "local"
        });
      } catch (e) {
        byId.set(t.id, { id: t.id, questionId: t.questionId, title: t.title || "", status: "unknown", note: "查询失败或查询码已失效", ai: "", createdAt: t.createdAt, source: "local" });
      }
    }));
    const items = Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!items.length) {
      box.innerHTML = `<div class="empty"><div class="em-ic">${U.icon("check")}</div><h3>还没有提交过反馈</h3>
        <p class="muted">在题目详情页点「更多 → 报错」即可提交；${logged ? "提交后会自动出现在这里。" : "提交成功后会生成反馈编号和查询码，保存在这台设备上。"}</p>
        <a class="btn" href="/questions">去刷题</a></div>`;
      return;
    }
    const tag = (st) => st === "fixed" ? '<span class="tag tag-success">已修复</span>'
      : st === "rejected" ? '<span class="tag tag-danger">未通过</span>'
      : st === "open" ? '<span class="tag tag-warning">待处理</span>'
      : '<span class="tag tag-outline">未知</span>';
    box.innerHTML = items.map(x => `<div class="card" style="margin-bottom:12px">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        ${tag(x.status)}
        <a href="/question/${x.questionId}" style="font-weight:600">#${x.questionId} ${U.esc(x.title || "（题目）")}</a>
        <span class="spacer"></span><span class="muted" style="font-size:12px">提交 ${U.fmtDate(x.createdAt)}</span>
      </div>
      ${x.note ? `<div class="muted" style="font-size:13px;margin-top:8px;white-space:pre-wrap">处理备注：${U.esc(x.note)}</div>` : ""}
      ${x.ai === "irrelevant" || x.ai === "spam" || x.ai === "abuse" ? `<div class="muted" style="font-size:12px;margin-top:6px">AI 判定：与本题无关</div>` : ""}
      <div class="muted" style="font-size:12px;margin-top:8px">编号 #${x.id}${x.updatedAt && x.updatedAt !== x.createdAt ? " · 更新 " + U.fmtDate(x.updatedAt) : ""}${x.source === "local" ? " · 本机记录" : ""}</div>
    </div>`).join("") + `<button class="btn" id="fb-refresh">刷新状态</button>`;
    const rf = document.getElementById("fb-refresh");
    if (rf) rf.onclick = () => pageFeedback();
  }

  function loadReport() {
    return window.itiLoad ? `<details id="load-report" style="margin-top:12px">
      <summary>加载诊断</summary>
      <pre style="white-space:pre-wrap;overflow-wrap:anywhere;text-align:left;font-size:12px"></pre>
      <button class="btn btn-sm" id="copy-load-report">${U.icon("copy")} 复制诊断信息</button>
    </details>` : "";
  }
  function bindLoadReport() {
    const panel = $("#load-report");
    if (!panel) return;
    const refresh = () => {
      const nav=performance.getEntriesByType?.("navigation")?.[0];
      const fcp=performance.getEntriesByName?.("first-contentful-paint")?.[0]?.startTime;
      const ms=n=>n>0?Math.round(n)+" ms":"暂无";
      return panel.querySelector("pre").textContent=window.itiLoad.report()+"\n本次页面加载（仅本机查看） · 首字节 "+ms(nav?.responseStart)+" · 首次内容绘制 "+ms(fcp)+" · 文档就绪 "+ms(nav?.domContentLoadedEventEnd);
    };
    panel.ontoggle = refresh;
    $("#copy-load-report").onclick = async () => {
      const ok = await U.copyText(refresh());
      U.toast(ok ? "诊断信息已复制" : "复制失败，请手动选择诊断信息", ok ? "success" : "warn");
    };
  }
  function pageAbout() {
    document.title = "关于本站 · IT智汇";
    const qs = (Services.questions || []);
    const published = qs.filter(q => q.status === "published" || q.status == null);
    const qCount = published.length;
    const catCount = (Services.categories || []).length;
    const posCount = (Services.positions || []).length;
    const updatedAt = qs.reduce((m, q) => Math.max(m, q.updatedAt || q.createdAt || 0), 0);
    const updStr = updatedAt ? U.fmtDate(updatedAt).slice(0, 10) : "—";

    const stat = (icon, num, label, accent, sm) => `
      <div class="about-stat" style="--accent:${accent}">
        <span class="about-stat-ico">${U.icon(icon)}</span>
        <div class="about-stat-num${sm ? " about-stat-num-sm" : ""}">${num}</div>
        <div class="about-stat-label">${label}</div>
      </div>`;
    const tile = (icon, title, desc, accent) => `
      <div class="about-tile" style="--accent:${accent}">
        <span class="about-tile-ico">${U.icon(icon)}</span>
        <div class="about-tile-title">${title}</div>
        <div class="about-tile-desc">${desc}</div>
      </div>`;

    const html = `
      <div class="about-page">
        <div class="about-hero">
          <span class="about-hero-chip">${U.icon("sparkles")} ABOUT · 关于本站</span>
          <h1 class="about-hero-title">IT智汇</h1>
          <p class="about-hero-sub"><a href="/interview">IT 面试</a> 提供岗位题单、在线练习和模拟面试。<a href="/learn">IT 学习</a> 提供招聘导向的岗位路线及模拟练习。<a href="/tools">IT 工具</a> 收录开发、文本处理和电脑维护工具。</p>
        </div>

        <div class="about-stats">
          ${stat("layers", qCount, "题目", "#2563EB")}
          ${stat("grid", catCount, "技术分类", "#7C3AED")}
          ${stat("briefcase", posCount, "岗位", "#0EA5A5")}
          ${stat("clock", updStr, "最近更新", "#F59E0B", true)}
        </div>

        <section class="about-card">
          <div class="about-card-head">
            <span class="about-card-ico" style="--accent:#2563EB">${U.icon("database")}</span>
            <div>
              <div class="about-card-title">IT 面试</div>
              <div class="about-card-sub">持续更新的实战题库</div>
            </div>
          </div>
          <p class="about-prose">这里是一份持续更新的 IT 面试题库，覆盖 <b>运维、开发、AI</b> 等方向。题目整理自真实面试场景、公开资料与官方文档，持续抽检与修订，部分题目已人工复核。</p>
          <div class="about-lead">希望帮你做到三件事：</div>
          <div class="about-grid3">
            ${tile("grid", "系统梳理", "按技术体系归类高频考点，告别零散刷题", "#2563EB")}
            ${tile("search", "快速备战", "按岗位、按分类精准检索，面试前高效突击", "#0EA5A5")}
            ${tile("barChart", "查漏补缺", "从入门到进阶，清楚自己还差在哪一环", "#F59E0B")}
          </div>
          <div class="about-fit">
            <span class="about-fit-item">${U.icon("briefcase")} 准备跳槽的工程师</span>
            <span class="about-fit-item">${U.icon("star")} 即将毕业的应届生</span>
            <span class="about-fit-item">${U.icon("sparkles")} 想转岗进阶的 IT 人</span>
          </div>
          <!-- 本机访问统计（2026-09-24 评审 P2-11）：原先挂在顶栏、每次浏览都在右上角，
               但它是「这台设备打开过几次」的自家口径，不是全站 PV —— 放到关于页才解释得清楚。 -->
          <p class="about-prose" style="font-size:12.5px;margin-top:14px;color:var(--text-muted)">
            你在本机的访问：今日 <b id="vis-today" class="vis-num">–</b> 次 · 累计 <b id="vis-total" class="vis-num">–</b> 次
            <span class="muted">（只记录这台设备上的打开次数，不跨设备，也不是全站访问量）</span>
          </p>
          ${loadReport()}
        </section>

        <section class="about-card">
          <div class="about-card-head">
            <span class="about-card-ico" style="--accent:#7C3AED">${U.icon("user")}</span>
            <div>
              <div class="about-card-title">关于站长</div>
              <div class="about-card-sub">阅己书语 · 主理人</div>
            </div>
          </div>
          <div class="about-me">
            <div class="about-avatar">阅</div>
            <div class="about-me-info">
              <p class="about-prose">我是「<b>阅己书语</b>」公众号主理人，一名 IT 从业者 &amp; 远程工作者，多年深耕 <b>运维、开发与 AI</b> 领域。</p>
              <div class="about-tags">
                <span class="about-tag">运维</span><span class="about-tag">开发</span><span class="about-tag">AI</span><span class="about-tag">远程办公</span><span class="about-tag">数字游民</span>
              </div>
            </div>
          </div>
          <blockquote class="about-quote">${U.icon("sparkles")}<span>健康是基石，学习是阶梯，财富是结果。</span></blockquote>
          <div class="about-lead">公众号专注分享三件事：</div>
          <div class="about-grid3">
            ${tile("shield", "健康", "身体是长期主义的本钱", "#10B981")}
            ${tile("fileText", "阅读", "持续学习，认知升级", "#2563EB")}
            ${tile("barChart", "财富", "让能力转化为结果", "#F59E0B")}
          </div>
          <p class="about-prose muted">我同样关注 <b>远程办公 / 数字游民</b> 的生活方式，欢迎同路人一起交流。</p>
        </section>

        <section class="about-card about-card-contact" id="contact">
          <div class="about-card-head">
            <span class="about-card-ico" style="--accent:#0EA5A5">${U.icon("link")}</span>
            <div>
              <div class="about-card-title">联系我</div>
              <div class="about-card-sub">关注公众号或使用站内反馈，聊聊技术与远程生活</div>
            </div>
          </div>
          <div class="about-contact">
            <div class="about-contact-list">
              <div class="about-contact-row"><span class="about-contact-k">${U.icon("fileText")} 公众号</span><span class="about-contact-v">阅己书语</span></div>
              <div class="about-contact-row"><span class="about-contact-k">${U.icon("fileText")} 反馈</span><a href="/feedback">站内反馈</a></div>
              <div class="about-contact-row"><span class="about-contact-k">${U.icon("link")} 站点</span><a href="${location.origin}" target="_blank" rel="noopener">${location.host}</a></div>
            </div>
            <a class="about-qr" href="${location.origin}/assets/qrcode-yueji-shuyu.png" target="_blank" rel="noopener" title="点击查看大图">
              <img src="/assets/qrcode-yueji-shuyu.png" alt="阅己书语公众号二维码" loading="lazy" />
              <span class="about-qr-cap">微信搜一搜 · 阅己书语</span>
            </a>
          </div>
        </section>

        ${Hub.visitEntry()}<div class="about-slogan"><span>阅己，方能越己。</span></div>
      </div>`;
    setMain(html);
    Hub.bindVisitEntry();
    bindLoadReport();
    scrollToSection(["contact"]);
    /* 本机访问统计的节点在本页（2026-09-24 评审 P2-11：从顶栏搬来），进页面时刷新一次；
       否则只在 init 时算过一次、这里会一直显示占位符「–」。 */
    refreshVisitorStats();
  }

  /* 轻量刷新导航（20260919f）：顶栏/侧栏里带「待审条数」角标或角色标签，
     这些值在路由之外还会被异步接口改（登录后拉一次待审计数），
     给兄弟模块一个统一出口，避免它们各自去碰 renderTopbar/renderSidebar。 */
  function refreshNav() { try { renderTopbar(); renderSidebar(parseHash()); } catch (e) {} }

  /* ---- 暴露给 account.js 等兄弟模块的内部函数（app.js 是 IIFE，默认不外泄） ---- */
  function stopLearning() {
    stopSessionTimer?.(true);
    stopSessionTimer = null;
  }
  async function refreshLearning(redraw, kinds = [], changedKeys = new Set()) {
    const active = document.querySelector("[data-learning-key]");
    if (active && changedKeys.has(active.dataset.learningKey)) {
      stopLearning();
      App.go("/practice");
      U.toast("这场练习已在其他设备更新，请查看最新进度", "info");
      redraw = false;
    }
    if (kinds.some(k => ["favorites","histories","weakBank"].includes(k))) {
      await Cloud.applyRemovedQuestions(await Cloud.getRemovedMap());
    }
    await Roadmap.reload();
    Services.weakCount = await DB.db.weakBank.count();
    App.reviewDue = (await Services.weakList()).due.length;
    App.dailyList = await buildDailyList();
    const r = parseHash();
    renderSidebar(r);
    // 自动刷新列表，保留作答界面、输入焦点和弹窗。
    if (redraw && !stopSessionTimer && !$("#sa") && !$("#exp") && !$(".modal-body") && !$("#interview-summary") &&
        !document.activeElement?.matches("input, textarea, select") &&
        ["","home","history","favorites","review","roadmap","practice","quiz","mock"].includes(r.parts[0] || "") &&
        !r.q.run && !r.q.resume && !r.q.result) await route();
  }
  App._internals = { $, setMain, route, renderTopbar, renderSidebar, refreshNav, refreshVisitorStats,
    pendingWrites, learningValue, refreshLearning, stopLearning };
  window.App = App;
})();

;/* ===== << js/app.js ===== */
