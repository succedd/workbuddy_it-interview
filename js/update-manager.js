/* Safe staged update. No automatic page reload, account storage writes or hot code replacement. */
(function(){
"use strict";
if(window.ITIUpdate)return;
const current=window.ITI_RELEASE,version=window.PAGE_VER;
const cacheName="iti-content-v1",pendingKey="iti_update_pending_v1",laterKey="iti_update_later_v1";
let target=null,busy=false,prepared=false,box=null,lastCheck=0,initOK=false,reg=null,checking=false;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isVersion=v=>typeof v==="string"&&/^\d{8}[a-z]$/.test(v);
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
function hide(){box?.remove();box=null;}
function el(tag,text,cls){let n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function btn(text,click,cls){const b=el("button",text,cls);b.type="button";b.onclick=click;return b;}
function panel(title,m,message,actions,progress){
 hide();box=el("section",null,"iti-update-panel");box.id="iti-update-panel";box.setAttribute("aria-label","网站更新");box.setAttribute("role","status");box.setAttribute("aria-live","polite");
 let top=el("div",null,"iti-update-top");top.append(el("strong",title),el("span",m?.version||version,"iti-update-version"));box.append(top);
 if(m?.title){box.append(el("b",m.title,"iti-update-summary"));const ul=el("ul");m.changes.slice(0,3).forEach(x=>ul.append(el("li",x)));box.append(ul);}
 if(message)box.append(el("p",message,"iti-update-message"));
 if(m?.version===version&&current?.homeUpdates&&document.body.dataset.page!=="updates"){
   const link=el("a","查看全部更新","iti-update-log-link");link.href="/updates";box.append(link);
 }
 if(progress){const bar=el("progress");bar.max=progress.total;bar.value=progress.done;bar.setAttribute("aria-label","已校验更新文件");box.append(bar);}
 if(actions?.length){const row=el("div",null,"iti-update-actions");actions.forEach(([label,fn,primary])=>row.append(btn(label,fn,primary?"btn btn-primary":"btn")));box.append(row);}
 document.body.append(box);
}
function defer(){
 if(target)try{localStorage.setItem(laterKey,JSON.stringify({version:target.version,until:Date.now()+24*60*60*1000}));}catch(_){}
 hide();
}
function deferred(m){try{const v=JSON.parse(localStorage.getItem(laterKey));return v?.version===m.version&&v.until>Date.now();}catch(_){return false;}}
function guarded(){
 // Conservative route gate: these screens may contain work only in memory. Do not
 // treat a closed/idle-looking form as equivalent to an explicit saved result.
 const p=location.hash.startsWith("#/")?location.hash.slice(1).split("?")[0]:location.pathname.replace(/\/$/,"")||"/";
 if(!["/","/index.html","/learn","/interview","/tools","/docs","/updates","/about","/help","/terms","/privacy"].includes(p)&&!p.startsWith("/docs/"))return true;
 if(p==="/learn"&&(location.search.includes("lab=")||location.search.includes("practice")))return true;
 if(["study","week-report"].some(s=>location.search.includes(s)))return true;
 if(document.querySelector(".modal:not([hidden]),#hr-grid,#vr-canvas,#mock-save-state,[contenteditable=true]:focus"))return true;
 if(window.ITIUpdateSyncBusy?.())return true;
 return false;
}
function offer(m,force=false){
 if(!force&&deferred(m))return;
 target=m;prepared=false;
 panel("发现新版本",m,"只准备需要的资源，不自动刷新或删除学习记录。",[["立即更新",prepare,true],["稍后",defer,false]]);
}
async function check(force=false){
 if(!current||busy||checking||(!force&&(document.hidden||guarded()||box?.dataset.success==="true"||Date.now()-lastCheck<120000))||navigator.onLine===false)return;
 checking=true;lastCheck=Date.now();
 try{
  const res=await fetch("/release-manifest.json",{cache:"no-store",credentials:"same-origin"});
  if(!res.ok)throw Error("发布信息不可用");
  const m=await res.json();
  if(!valid(m))throw Error("发布信息校验失败");
  if(m.version!==version){if(!target||target.version!==m.version||force||(!box&&!deferred(m)))offer(m,force);}
  else if(force)panel("已是最新版本",m,"当前页面："+version,[["关闭",hide,true]]);
 }catch(_){if(force)panel("暂时无法检查更新",null,"当前版本仍可使用。请联网后重试。",[["重试",()=>check(true),true],["关闭",hide,false]]);}
 finally{checking=false;}
}
async function checked(response,e,path){
 if(!response?.ok)return null;
 const type=response.headers.get("content-type")||"";
 if(path.endsWith(".js")&&!/(javascript|ecmascript)/i.test(type)||path.endsWith(".css")&&!type.includes("text/css")||path.endsWith(".html")&&!type.includes("text/html")||path.endsWith(".json")&&!type.includes("json"))return null;
 const b=await response.clone().arrayBuffer();
 return b.byteLength===e.bytes&&await sha(b)===e.sha256?response:null;
}
async function network(path,e,documentPath=false){
 const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),30000);
 try{
   const r=await fetch(path,{cache:documentPath?"no-store":"default",credentials:"same-origin",signal:ctrl.signal});
   const good=await checked(r,e,documentPath?"/index.html":path.split("?")[0]);
   if(!good)throw Error("更新资源未通过完整性校验："+path.split("?")[0]);
   return good;
 }finally{clearTimeout(t);}
}
async function prepare(){
 if(busy||!target)return;
 if(!("caches" in window)||!crypto?.subtle||!navigator.serviceWorker){
   panel("当前浏览器不支持后台准备",target,"建议使用 Chrome / Edge。未执行更新，当前版本不受影响。",[["关闭",hide,true]]);return;
 }
 const m=target;busy=true;prepared=false;
 let done=0,total=0,downloaded=0,reused=0;
 function progress(msg){panel("正在准备更新",m,msg+" · 已校验 "+done+"/"+total+" 项",{length:0},{done,total:Math.max(1,total)});}
 try {
  if(!reg)try{reg=await navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"});}catch(_){}
  const stable=await caches.open(cacheName);
  // Required boot assets + changed small tools + cached previously used large/tutorial assets.
  const paths=new Set(m.essentials);
  for(const [p,e] of Object.entries(m.assets)){
    const old=current.assets[p];
    if(old?.sha256===e.sha256)continue;
    const wasUsed=old&&(await caches.match(url(p,old)));
    if(wasUsed||(!p.startsWith("/js/docs/")&&e.bytes<=160000))paths.add(p);
  }
  total=paths.size+1;progress("检查本机已有资源");
  for(const p of paths){
    const e=m.assets[p],u=url(p,e);
    let cached=await stable.match(u)||await caches.match(u);
    if(!cached&&current.assets[p]?.sha256===e.sha256)cached=await caches.match(p+"?v="+version)||await caches.match(p);
    cached=await checked(cached,e,p);
    if(!cached){cached=await network(u,e);downloaded+=e.bytes;}else reused++;
    await stable.put(u,cached.clone());done++;progress("复用 "+reused+" 项 · 已取得新资源 "+Math.ceil(downloaded/1024)+" KB（原始大小）");
  }
  // Stage only after verifying the exact published HTML. Never alias an old document
  // to a new version. Keeping a staged shell separate preserves all prior versions.
  const doc=await network("/?iti_prepare="+encodeURIComponent(m.version),m.documents["/index.html"],true);
  const text=await doc.clone().text();if(!text.includes('window.PAGE_VER = "'+m.version+'"'))throw Error("页面版本不一致");
  const stage=await caches.open("iti-staged-"+m.version);
  await stage.put("/index.html",doc.clone());
  await stage.put("/release-manifest.json",new Response(JSON.stringify(m),{headers:{"content-type":"application/json"}}));
  done++;prepared=true;busy=false;
  panel("更新已校验，等待生效",m,"新资源 "+Math.ceil(downloaded/1024)+" KB（原始大小），复用 "+reused+" 项。"+(guarded()?"当前任务未结束，请完成或保存后返回首页/工具目录再更新。":"现在可安全更新当前页面。"),[["应用更新",apply,true],["稍后",defer,false]]);
 }catch(error){
  busy=false;prepared=false;
  panel("本次更新未完成",m,"未启用新版本，原页面与学习记录保持不变。请检查网络后重试。",[["重试",prepare,true],["稍后",defer,false]]);
 }
}
async function apply(){
 if(!prepared||!target)return;
 if(guarded()){panel("更新已准备，先完成当前任务",target,"为避免丢失正在录制、转换、编辑、作答或同步的内容，请完成或保存后回到首页/工具目录，再点应用。",[["应用更新",apply,true],["稍后",defer,false]]);return;}
 // Require a controlling worker to serve the verified staged document even if the
 // connection drops immediately after click. No speculative success.
 if(!navigator.serviceWorker.controller){
  panel("更新已准备，离线组件尚未就绪",target,"当前页面继续可用。请稍后点击应用更新。",[["应用更新",apply,true],["稍后",defer,false]]);return;
 }
 const u=new URL(location.href);u.searchParams.set("iti_update",target.version);
 if(!store(pendingKey,{version:target.version,from:version,scroll:window.scrollY,manifest:{version:target.version,title:target.title,changes:target.changes}})){
   panel("暂时无法安全切换",target,"浏览器存储不可用，已保留旧页面。",[["关闭",hide,true]]);return;
 }
 location.assign(u.href);
}
function finish(){
 if(!initOK)return;
 const pending=read(pendingKey);if(!pending)return;
 if(pending.version===version){
  const u=new URL(location.href);u.searchParams.delete("iti_update");history.replaceState(history.state,"",u.href);
  try{sessionStorage.removeItem(pendingKey);}catch(_){}
  requestAnimationFrame(()=>window.scrollTo(0,Number(pending.scroll)||0));
  panel("更新成功",pending.manifest,"当前页面已实际启用 "+version+"，学习记录与个人设置已保留。",[["完成",hide,true]]);box.dataset.success="true";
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
 if(!current||window.__itiVideoToolOnly)return;
 if("serviceWorker" in navigator){
  try{
   if(document.body.dataset.page==="updates")reg=await navigator.serviceWorker.getRegistration();
   else reg=await navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"});
   reg?.update().catch(()=>{});
  }catch(_){}
 }
 if(!read(pendingKey))check();
}
window.ITIUpdate={check,guarded,ready:()=>{initOK=true;mountVersion();finish();},prepare};
window.addEventListener("iti:app-ready",()=>{initOK=true;mountVersion();finish();});
window.addEventListener("iti:boot-loaded",start,{once:true});
window.addEventListener("load",()=>{if(document.readyState==="complete"&&window.__ITI_APP_NAV_READY__)start();},{once:true});
window.addEventListener("online",()=>{lastCheck=0;check();reg?.update().catch(()=>{});});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){check();reg?.update().catch(()=>{});}});
setInterval(()=>check(),300000);
})();
