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
