/* Lightweight real navigation: render public routes and local tools without the question DB. */
(function () {
  "use strict";
  const initial = window.__itiFastHubRoute;
  if (!initial || window.__ITI_APP_BOOTED__ || window.__ITI_FAST_HUB__) return;
  const page=initial.page;
  if (!["portal","learn","ai","interview","tools","updates","docs"].includes(page)) return;
  const main=document.getElementById("main"),topbar=document.getElementById("topbar"),footer=document.getElementById("footer");
  if (!main||!topbar||!footer) return;
  const localTools=/^\/tools(?:\/(qingjian|cleanaway|software|lenomusic|html-runner|json|base64|url|timestamp|text|video-ratio|config-diff|network-toolbox|prompt-generator|ai-selector|log-redact|timeline|vram|capacity|cron))?\/?$/;
  const modules={cleanaway:["CleanAwayGuide","/js/cleanaway.js","净卸"],qingjian:["QingJianGuide","/js/qingjian.js","清鉴"],"html-runner":["HtmlRunner","/js/html-runner.js","HTML 在线运行"],"video-ratio":["VideoRatio","/js/video-ratio.js","视频比例转换"]};
  const standalone=page!=="interview";
  const isLight=r=>["portal","learn","ai","tools","docs"].includes(r.page);
  window.__ITI_LIGHT_OFFLINE_PATHS__=[];
  function remember(path){if(!window.__ITI_LIGHT_OFFLINE_PATHS__.includes(path))window.__ITI_LIGHT_OFFLINE_PATHS__.push(path);}
  function lightVisit(){ // Match local per-document visit only; the Pages Worker already records global visits.
    if(window.__itiLightVisit)return;window.__itiLightVisit=true;
    try{if(localStorage.getItem("acc_token"))return;const d=JSON.parse(localStorage.getItem("local_stats")||'{"total":0,"daily":{},"views":{}}');if(!d||typeof d!=="object"||!d.daily||typeof d.daily!=="object")return;const date=new Date(), day=date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");d.total=(Number(d.total)||0)+1;d.daily[day]=(Number(d.daily[day])||0)+1;localStorage.setItem("local_stats",JSON.stringify(d));}catch(_){}
  }
  let generation=0,mounted=null;
  const current=()=>location.pathname+location.search+location.hash;
  function read(raw){
    const u=new URL(raw,location.origin),src=u.hash!=="#/"&&u.hash.startsWith("#/")?u.hash.slice(1):u.pathname+u.search;
    const parts=src.split("?"),path=parts[0].replace(/\/+$/,"")||"/",query=Object.fromEntries(new URLSearchParams(parts.slice(1).join("?")));
    if(u.origin!==location.origin)return null;
    if((path==="/"||path==="/index.html")&&query.view!=="study"&&query.to!=="week-report")return {page:"portal",query};
    if(path==="/learn")return {page:"learn",query};
    if(path==="/ai")return {page:"ai",query};
    const d=/^\/docs(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+)\/([a-z0-9-]+))?)?$/.exec(path);if(d)return {page:"docs",query,dir:d[1],level:d[2],chapter:d[3]};
    if(path==="/interview")return {page:"interview",query};
    if(path==="/updates")return {page:"updates",query};
    const m=localTools.exec(path);return m?{page:"tools",query,tool:m[1]||""}:null;
  }
  function mayLeaveVideo(){
    const busy=main.querySelector("#vr-cancel:not([hidden]),#vr-ai-stop:not([hidden])");
    if(!busy)return true;
    if(!window.confirm("视频仍在分析或转换，离开将取消当前任务。确定离开？"))return false;
    busy.click();return true;
  }
  function chrome(r){
    document.body.classList.add("hub-site","public-site");
    document.body.dataset.page=r.page;topbar.dataset.hub="true";topbar.dataset.workspace="false";topbar.dataset.learning=String(r.page==="learn"||r.page==="docs");
    if(r.page==="portal"&&topbar.hasAttribute("data-iti-first")){topbar.removeAttribute("data-iti-first");}
    else {topbar.removeAttribute("data-iti-first");topbar.innerHTML=Hub.chromeMarkup();}
    document.getElementById("theme-btn")?.removeAttribute("disabled");
    topbar.querySelector('[data-nav="'+(r.page==="updates"?"portal":r.page==="docs"?"learn":r.page)+'"]')?.setAttribute("aria-current","page");window.ITITheme.bind();
    document.getElementById("learning-subnav")?.remove();document.getElementById("interview-subnav")?.remove();
    if(r.page==="learn"||r.page==="docs"){
      topbar.insertAdjacentHTML("afterend",'<div id="learning-subnav"><nav class="learning-subnav-inner" aria-label="学习功能导航"><a href="/learn" data-learn-nav="routes">岗位路线</a><a href="/docs" data-learn-nav="docs">技术教程</a><a href="/learn?section=practice" data-learn-nav="practice">实战练习</a><a href="/?view=study" data-learn-nav="study">我的学习</a><div class="interview-actions"></div></nav></div>');
      document.querySelector('#learning-subnav [data-learn-nav="'+(r.page==="docs"?"docs":r.query.lab||r.query.section==="practice"?"practice":"routes")+'"]')?.setAttribute("aria-current","page");
    }
    const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=location.origin+(r.page==="portal"?"/":r.page==="tools"?"/tools"+(r.tool?"/"+r.tool:""):r.page==="docs"?"/docs"+(r.dir?"/"+r.dir:"")+(r.chapter?"/"+r.level+"/"+r.chapter:""):"/"+r.page);
  }
  let cssWatch=0,cssAutoRetry=false;
  function docsStyle(r){
    clearTimeout(cssWatch);if(r.page!=="docs"||!document.documentElement.classList.contains("hc"))return;
    const link=document.getElementById("iti-main-css"),bar=document.querySelector("#learning-subnav .interview-actions");
    if(!link||!bar)return;
    const retry=()=>{if(!link.dataset.href)return;link.href=link.dataset.href+"&r="+Date.now();};
    const show=()=>{if(!bar.isConnected||!document.documentElement.classList.contains("hc"))return;let b=bar.querySelector("[data-style-retry]");if(!b){b=document.createElement("button");b.type="button";b.className="btn btn-sm";b.dataset.styleRetry="1";b.textContent="样式加载较慢 · 重试";b.onclick=retry;bar.append(b);}};
    link.addEventListener("load",()=>bar.querySelector("[data-style-retry]")?.remove(),{once:true});
    link.addEventListener("error",()=>{show();if(!cssAutoRetry&&navigator.onLine!==false){cssAutoRetry=true;setTimeout(()=>{if(bar.isConnected)retry();},500);}},{once:true});
    cssWatch=setTimeout(show,8000);
  }
  function notice(){if(!main.querySelector("#fast-bank-status")){const n=document.createElement("div");n.id="fast-bank-status";n.className="fast-bank-status";n.setAttribute("role","status");n.hidden=window.__ITI_FAST_HUB__?.page!=="interview";const label=document.createElement("span");label.dataset.bankStage="1";label.textContent=window.__ITI_FAST_HUB__?.page==="interview"?"面试入口已就绪，正在加载完整题库所需组件。":"核心页面已可使用，题库和扩展功能连接较慢。";n.append(label);main.firstElementChild?.prepend(n);if(!n.hidden)setTimeout(()=>{if(!n.isConnected||window.__ITI_FAST_HUB__?.page!=="interview"||n.querySelector("button")||document.querySelector("#fast-example [data-example-enter]:not([hidden])"))return;const a=document.createElement("button");a.type="button";a.dataset.bankWatchdog="1";a.className="btn btn-sm";a.textContent="等太久？重新加载";a.onclick=()=>location.reload();n.append(a);},16000);}}
  // A tiny exact-hash sample file is generated from three original seed
  // questions at build time. No full seed or DB transaction just to preview.
  let sampleRequest;
  function readSeedPreview(){
    const valid=p=>p&&p.releaseVersion===window.PAGE_VER&&Number.isSafeInteger(p.bankVersion)&&Number.isSafeInteger(p.publishedAt)&&p.publishedAt>0&&Array.isArray(p.examples)&&p.examples.length===3&&new Set(p.examples.map(q=>q.questionId)).size===3&&p.examples.every(q=>Number.isSafeInteger(q.questionId)&&q.questionId>0&&typeof q.title==="string"&&typeof q.answer==="string"&&q.answer.trim());
    if(valid(window.ITIInterviewPreview))return Promise.resolve(window.ITIInterviewPreview);
    if(sampleRequest)return sampleRequest;
    const promise=new Promise(resolve=>{
      let done=false;const script=document.createElement("script");
      const finish=data=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(!data)script.remove();resolve(data);};
      const timer=setTimeout(()=>finish(null),12000);
      const uri="/js/docs/lazy-interview-preview.js",e=window.ITI_RELEASE?.assets?.[uri];
      if(!e||!/^[a-f0-9]{64}$/.test(e.sha256)){finish(null);return;}
      script.integrity="sha256-"+btoa(String.fromCharCode(...e.sha256.match(/../g).map(x=>parseInt(x,16))));
      script.crossOrigin="anonymous";
      script.src=window.itiAsset?window.itiAsset(uri):uri;
      script.fetchPriority="high";script.onload=()=>finish(valid(window.ITIInterviewPreview)?window.ITIInterviewPreview:null);script.onerror=()=>finish(null);
      document.head.append(script);
    });
    sampleRequest=promise;promise.then(data=>{if(!data&&sampleRequest===promise)sampleRequest=null;});
    return promise;
  }
  function bindInterviewPreview(){
    const area=document.getElementById("fast-example"),open=document.getElementById("fast-example-open");
    if(!area||!open)return;
    const content=area.querySelector("[data-example-list]"),result=area.querySelector("[data-example-ready]"),enter=area.querySelector("[data-example-enter]");
    let busy=false;
    const hide=(node,hidden)=>{node.hidden=hidden;node.style.display=hidden?"none":"";};
    window.__itiInterviewPreviewActive=false;
    window.__itiPreviewBankAvailable=(count,incomplete)=>{
      if(!area.isConnected||!window.__itiInterviewPreviewActive)return;
      const status=document.querySelector("#fast-bank-status [data-bank-stage]");if(status)status.textContent=incomplete?"本机题库可用，未补齐的部分可联网重试。":"题库已准备好；示例阅读保持不变，主动点击可进入。";
      document.querySelector("#fast-bank-status [data-bank-watchdog]")?.remove();
      const subtitle=area.closest("#hub-content")?.querySelector(".hub-head>span");if(subtitle)subtitle.textContent=incomplete?"当前是本机可用题库，尚未全量补齐":"正式题库已准备好，示例可继续阅读";
      result.textContent=incomplete?"当前本机可用 "+count+" 道题，完整题库尚未补齐。":"正式题库当前可用 "+count+" 道题；你可以继续看示例或主动进入。";
      enter.textContent=incomplete?"进入当前可用题库":"进入正式题库";hide(enter,false);
    };
    open.onclick=async()=>{
      hide(area,false);window.__itiInterviewPreviewActive=true;hide(open,true);
      if(busy||content.querySelector("details"))return;
      busy=true;content.textContent="正在读取当前发布版的只读试题示例…";
      const seed=await readSeedPreview();
      busy=false;
      if(!area.isConnected||!window.__itiInterviewPreviewActive)return;
      const sample=(Array.isArray(seed?.examples)?seed.examples:[]).filter(q=>q&&typeof q.title==="string"&&typeof q.answer==="string"&&q.answer.trim()).slice(0,3);
      if(!sample.length){content.textContent="示例暂未加载成功或版本不匹配。可返回入口等待完整题库，或再试一次。";hide(open,false);return;}
      content.innerHTML='<p class="muted">'+(navigator.onLine?'当前发布版题库试读（仅预览）':'离线缓存试读（仅示例，联网后可获取更新）')+' · 题库 v'+U.esc(String(seed.bankVersion))+'</p>'+sample.map((q,i)=>'<details class="card" style="margin:8px 0"><summary><b>'+String(i+1)+'. '+U.esc(q.title)+'</b></summary>'+(q.body&&q.body!==q.title?'<p style="white-space:pre-wrap">'+U.esc(q.body)+'</p>':"")+'<h4>参考答案（只读试读）</h4><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+U.esc(q.answer)+'</p></details>').join("");
    };
    area.querySelector("[data-example-close]").onclick=()=>{
      window.__itiInterviewPreviewActive=false;hide(area,true);hide(open,false);
      if(!enter.hidden&&window.__ITI_APP_NAV_READY__&&window.App)window.App.go("/interview");
    };
    enter.onclick=()=>{if(window.__ITI_APP_NAV_READY__&&window.App){window.__itiInterviewPreviewActive=false;window.App.go("/interview");}};
  }
  function interview(){
    document.title="IT面试题库 · IT智汇";
    // Genuine direct entries, no fake question counts or disabled links. The full
    // question list takes over only after the metadata and local progress are ready.
    window.setMain(`<div id="hub-content"><div class="hub-head"><h1>IT 面试题库</h1><span>先使用下方入口，完整题库数据正在准备</span></div>
      <form class="hub-search" role="search" action="/questions"><label>搜索面试题 <input type="search" name="q" placeholder="搜索技术、岗位或题目" required maxlength="100"></label><button class="btn btn-primary" type="submit">搜索</button></form>
      <div class="hub-entries hub-three"><a class="hub-entry hub-interview" href="/questions"><h2>浏览题库</h2><p>按技术搜索、练习面试题</p><span>打开题库</span></a><a class="hub-entry hub-learn" href="/position"><h2>岗位题单</h2><p>按招聘岗位练习</p><span>选择岗位</span></a><a class="hub-entry hub-tools-entry" href="/mock"><h2>模拟面试</h2><p>独立作答与追问复盘</p><span>进入模拟面试</span></a></div>
      <section class="card" style="margin:12px 0"><p>网络较慢时可先查看少量只读示例，不用等待完整题库。</p><button type="button" class="btn btn-primary" id="fast-example-open">先看3道试题示例</button>
        <div id="fast-example" style="display:none" hidden><p><b>题库试读 · 非完整题库</b>（仅预览参考答案，不计入正式学习记录。）</p><div data-example-list></div><p role="status" data-example-ready>正在准备正式题库，你可继续阅读示例。</p><div class="pill-row"><button type="button" class="btn btn-primary" data-example-enter style="display:none" hidden>进入正式题库</button><button type="button" class="btn" data-example-close>收起示例</button></div></div>
      </section>
      <section class="card" aria-live="polite"><h2>今日题单</h2><p>真实题目及个人进度在加载完成后显示。</p><a class="btn" href="/questions?lab=1">动手实验</a> <a class="btn" href="/practice">自由练习</a> <a class="btn" href="/practice/interviews">面试实录</a> <a class="btn" href="/quiz">限时小测</a></section></div>`);
    bindInterviewPreview();
  }
  async function mount(r){
    const g=++generation; const url=current(); mounted=null;
    if(r.page!=="interview"){window.__itiColdManifest?.abort?.();window.__itiInterviewPreviewActive=false;}
    window.__ITI_FAST_HUB__={url,page:r.page,tool:r.tool||"",moduleReady:false};
    window.__itiVideoToolOnly=r.page==="tools"&&r.tool==="video-ratio";chrome(r);docsStyle(r);
    if(r.page!=="portal")document.documentElement.classList.remove("iti-shell-home"); // Critical styling remains until the verified full stylesheet actually loads.
    if(r.page==="portal"){
      document.title="IT智汇 · IT学习、面试与实用工具";Hub.home(()=>window.ITIHomeData?.roles||[]);
      async function enhanceHome(){
        try{await U.loadScript("ITIHomeData","/js/docs/lazy-home.js");remember("/js/docs/lazy-home.js");if(g!==generation||url!==current())return;Hub.refresh(()=>window.ITIHomeData.roles);}
        catch(_){if(g!==generation||url!==current())return;const node=document.getElementById("learn-daily");if(node&&!node.querySelector("[data-home-retry]")){const retry=document.createElement("button");retry.className="btn btn-sm";retry.dataset.homeRetry="1";retry.textContent="重试加载今日精选和岗位数";retry.onclick=()=>{retry.remove();enhanceHome();};node.appendChild(retry);}}
      }
      // The real home already contains published entry links and current notes.
      // Optional visitor-specific/day-specific additions do not hold app-ready.
      enhanceHome();
    }
    else if(r.page==="learn")LearningHub.mount(r.query);
    else if(r.page==="ai"){
      const ready=await Hub.ai(r.query);
      if(g!==generation||url!==current())return false;
      if(document.querySelector("#ai-center-root[data-ai-ready]")){remember("/js/docs/ai-center.js");remember("/css/ai-center.css");}
      if(!ready)return false;
    }
    else if(r.page==="docs"){
      if(r.dir==="paths"&&!r.chapter){history.replaceState(null,"",window.ITIUpdate?.holdURL?.("/learn")||"/learn");return mount({page:"learn",query:{}});}
      if(r.dir==="glossary"&&!r.chapter){history.replaceState(null,"",window.ITIUpdate?.holdURL?.("/docs")||"/docs");return mount({page:"docs",query:{}});}
      window.setMain('<div id="hub-content"><h1>技术教程</h1><p id="docs-stage" role="status">正在打开教程组件…</p><p><a href="/docs">返回教程目录</a> · <a href="/learn">IT 学习</a></p></div>');
      const timer=setTimeout(()=>{const n=document.getElementById("docs-stage");if(g===generation&&url===current()&&n)n.textContent="连接较慢，正在读取教程组件。已完成的资源无需重复下载，可继续使用导航。";},8000);
      const load=(name,path)=>window.itiPublicDocScript?window.itiPublicDocScript(path,()=>!!window[name]):U.loadScript(name,path).then(()=>!!window[name],()=>false);
      // Fetch only for the real docs route, concurrently with the renderer.
      window.itiPublicDocScript?.("/js/docs/lazy-catalog.js",()=>!!window.ITIDocsCatalog?.dirs?.length);
      let loaded=false;
      try{loaded=(await Promise.all([load("DocsLoader","/js/docs-loader.js"),load("pageDocs","/js/docs.js")])).every(Boolean);}
      finally{clearTimeout(timer);}
      if(!loaded){
        if(g!==generation||url!==current())return false;
        window.setMain('<div id="hub-content"><h1>技术教程</h1><p role="alert">教程组件暂未加载成功。请检查网络，已完成的资源及学习记录不会被清除。</p><button class="btn" id="docs-light-retry" type="button">重试打开</button> · <a href="/docs">教程目录</a></div>');document.getElementById("docs-light-retry").onclick=()=>open(r);return false;
      }
      remember("/js/docs-loader.js");remember("/js/docs.js");
      if(g!==generation||url!==current())return false;
      const fn=r.chapter?window.pageDocsChapter:r.dir?window.pageDocsDir:window.pageDocs;
      const result=await fn(r.dir,r.level,r.chapter);
      if(g!==generation||url!==current())return false;
      mounted=result===true?url:null;window.__ITI_FAST_HUB__.moduleReady=result===true;return result===true;
    }
    else if(r.page==="interview")interview();
    else if(r.page==="updates"){const ready=LearningHub.mountUpdates(r.query);window.__ITI_UPDATES_READY__=ready;return !!await ready;}
    else if(r.page==="tools"){
      const m=modules[r.tool];
      if(m&&!window[m[0]]){
        window.setMain(`<div id="hub-content"><div class="hub-head"><h1>${m[2]}</h1><p role="status">正在打开本地工具…</p></div></div>`);
        try{await U.loadScript(m[0],window.itiAsset?window.itiAsset(m[1]):m[1]);}
        catch(_){if(g!==generation)return false;window.setMain(`<div id="hub-content"><h1>${m[2]}</h1><p role="alert">本地工具加载失败，请重新尝试。</p><button class="btn" id="fast-tool-retry" type="button">重试打开</button></div>`);document.getElementById("fast-tool-retry").onclick=()=>{window.__ITI_LIGHT_READY__=mount(r);window.__ITI_LIGHT_READY__.then(ok=>{if(ok)window.dispatchEvent(new Event("iti:app-ready"));});};return false;}
      }
      if(g!==generation||url!==current())return false;
      if (!await Hub.tools(r.tool||undefined)) return false;
      if(r.tool==="prompt-generator"&&document.getElementById("pt-output")){remember("/js/local-prompt.js");remember("/css/local-prompt.css");}
      if(r.tool==="ai-selector"&&document.getElementById("ai-selector")){remember("/js/local-selector.js");remember("/css/local-selector.css");}
    }
    if(g!==generation||url!==current())return false;
    if(!main.querySelector("#hub-content"))return false;
    notice();mounted=url;window.__ITI_FAST_HUB__.moduleReady=true;
    return true;
  }
  function open(r){
    window.__ITI_LIGHT_READY__=mount(r);
    if(standalone)window.__ITI_LIGHT_READY__.then(ok=>{if(ok&&window.ITIUpdate)window.dispatchEvent(new Event("iti:app-ready"));});
  }
  try{
    footer.dataset.filled="1";footer.removeAttribute("data-iti-first");footer.innerHTML='<div class="f-bottom"><a href="/">IT智汇</a><a href="/learn">IT学习</a><a href="/ai">AI 学习</a><a href="/interview">IT面试</a><a href="/tools">IT工具</a><a href="/about">关于本站</a><a href="/help">使用指南</a><a href="/submit">投稿面试题</a><a href="/privacy">隐私政策</a><a href="/terms">用户协议</a><a href="https://github.com/succedd/workbuddy_it-interview" target="_blank" rel="noopener">开源仓库</a></div>';
    window.setMain=(html,after)=>{main.removeAttribute("data-iti-first");main.innerHTML='<div class="container">'+html+'</div>';if(after)after();if(main.querySelector(".doc-body")){U.highlightAll(main);if(main.querySelector(".doc-body pre code")&&!window.hljs){const body=main.querySelector(".doc-body");U.loadScript("hljs","/vendor/highlight.min.js").then(()=>{if(body.isConnected)U.highlightAll(body);}).catch(()=>{});}}};
    window.__ITI_LIGHT_TOOL_SHELL__=page==="tools";
    window.__ITI_PUBLIC_LIGHT_SHELL__=standalone&&page!=="updates";
    window.__ITI_LIGHT_READY__=mount({...initial,tool:initial.tool||""});
    if(!main.querySelector("#hub-content"))return;
    if(window.__ITI_PUBLIC_LIGHT_SHELL__)lightVisit();
    document.documentElement.classList.add("boot-skip");document.getElementById("boot-loader").style.display="none";
    try{performance.mark("boot:fast-hub-visible");}catch(_){}
    if(page==="updates")return; // Keep the independent history document in traditional navigation.
    function accept(r){return r&&r.page!=="updates"&&(standalone?isLight(r):["portal","learn","ai","interview","tools"].includes(r.page));}

    document.addEventListener("click",e=>{
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const a=e.target.closest?.('a[href^="/"]');if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
      if(window.__ITI_APP_NAV_READY__&&window.App)return;
      const raw=a.getAttribute("href"),r=read(raw);if(window.__ITI_HOME_CSS_PENDING__&&r?.page!=="portal")return;if(!accept(r)){if(!mayLeaveVideo())e.preventDefault();else if(window.ITIUpdate?.holdURL){const held=window.ITIUpdate.holdURL(raw);if(held!==raw){e.preventDefault();location.assign(held);}}return;}
      e.preventDefault();if(mounted===raw||!mayLeaveVideo())return;
      history.pushState(null,"",window.ITIUpdate?.holdURL?.(raw)||raw);open(r);window.scrollTo(0,0);
    });
    window.addEventListener("popstate",()=>{
      if(window.__ITI_APP_NAV_READY__&&window.App)return;
      const r=read(current());if(!accept(r)){
        // An address-bar legacy deep link can change only the fragment.
        // Load the full document when the light shell cannot serve that explicit route.
        if(location.hash.startsWith("#/")&&location.hash!=="#/"){if(mayLeaveVideo())location.reload();else history.pushState(null,"","/tools/video-ratio");}
        return;
      }
      if(mounted===current())return;
      if(!mayLeaveVideo()){history.pushState(null,"","/tools/video-ratio");return;}open(r);
    });
  }catch(e){console.warn("[fast-hub] fallback",e);document.getElementById("learning-subnav")?.remove();document.body.classList.remove("hub-site","public-site");topbar.replaceChildren();main.replaceChildren();footer.replaceChildren();delete footer.dataset.filled;window.__ITI_FAST_HUB__=null;window.__ITI_LIGHT_TOOL_SHELL__=false;window.__ITI_PUBLIC_LIGHT_SHELL__=false;}
})();
