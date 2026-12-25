/* Lightweight, real hub routes: keep the user's first screen interactive while
   the interview database and the rest of the app load independently. */
(function () {
  "use strict";
  const initial = window.__itiFastHubRoute;
  if (!initial || window.__ITI_APP_BOOTED__ || window.__ITI_FAST_HUB__) return;
  const page = initial.page, query = initial.query;
  if (!["portal","learn","tools"].includes(page)) return;
  const main=document.getElementById("main"),topbar=document.getElementById("topbar"),footer=document.getElementById("footer");
  if (!main || !topbar || !footer) return;
  const selected = page === "learn" ? "learn" : page;
  const mode = () => { try { return localStorage.getItem("it_hub_theme") || "light"; } catch (_) { return "light"; } };
  const themeOrder=["light","dark","system"];
  function applyTheme() {
    let theme=mode();if(!themeOrder.includes(theme))theme="light";
    const dark=theme==="dark"||(theme==="system"&&window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme=dark?"dark":"light";
    const light=document.getElementById("hljs-light"),d=document.getElementById("hljs-dark");
    if(light)light.disabled=dark;if(d)d.disabled=!dark;
    const button=document.getElementById("theme-btn");
    if(button){
      const label=theme==="system"?"跟随系统":theme==="dark"?"暗色":"亮色";
      button.innerHTML=U.icon(theme==="system"?"monitor":theme==="dark"?"sun":"moon");
      button.title=label;button.setAttribute("aria-label","切换主题（当前"+label+"）");
    }
  }
  try {
    document.body.classList.add("hub-site","public-site");
    document.body.dataset.page=page;
    topbar.dataset.hub="true";topbar.dataset.workspace="false";topbar.dataset.learning=String(page==="learn");
    topbar.innerHTML='<button class="icon-btn menu-toggle" id="menu-toggle" aria-label="打开菜单" aria-controls="sidebar" hidden></button><a class="brand" href="/" aria-label="IT智汇首页"><span class="logo" aria-hidden="true">IT</span> IT智汇</a>'+Hub.nav()+'<div class="topbar-actions"><button class="icon-btn" id="theme-btn" type="button"></button></div>';
    topbar.querySelector('[data-nav="'+selected+'"]')?.setAttribute("aria-current","page");
    document.getElementById("theme-btn").onclick=()=>{try{const i=themeOrder.indexOf(mode());localStorage.setItem("it_hub_theme",themeOrder[(i+1)%themeOrder.length]);}catch(_){}applyTheme();};
    applyTheme();
    if(page==="learn"){
      topbar.insertAdjacentHTML("afterend",'<div id="learning-subnav"><nav class="learning-subnav-inner" aria-label="学习功能导航"><a href="/learn" data-learn-nav="routes">岗位路线</a><a href="/docs" data-learn-nav="docs">技术教程</a><a href="/learn?section=practice" data-learn-nav="practice">实战练习</a><a href="/?view=study" data-learn-nav="study">我的学习</a><div class="interview-actions"></div></nav></div>');
      document.querySelector('#learning-subnav [data-learn-nav="'+(query.lab||query.section==="practice"?"practice":"routes")+'"]')?.setAttribute("aria-current","page");
    }
    footer.dataset.filled="1";
    footer.innerHTML='<div class="f-bottom"><a href="/">IT智汇</a><a href="/learn">IT学习</a><a href="/interview">IT面试</a><a href="/tools">IT工具</a><a href="/about">关于本站</a><a href="/help">使用指南</a><a href="/submit">投稿面试题</a><a href="/privacy">隐私政策</a><a href="/terms">用户协议</a><a href="https://github.com/succedd/workbuddy_it-interview" target="_blank" rel="noopener">开源仓库</a><a href="/admin/dashboard">管理后台</a></div>';
    window.setMain = (html,after) => {main.innerHTML='<div class="container">'+html+'</div>';if(after)after();};
    if(page==="portal") {document.title="IT智汇 · IT学习、面试与实用工具";Hub.home(()=>[]);}
    else if(page==="learn") LearningHub.mount(query);
    else Hub.tools();
    const canonical=document.querySelector('link[rel="canonical"]');
    if(canonical)canonical.href=location.origin+(page==="portal"?"/":"/"+page);
    const notice=document.createElement("div");
    notice.id="fast-bank-status";notice.className="fast-bank-status";notice.setAttribute("role","status");notice.hidden=true;
    notice.innerHTML='<span>核心页面已可使用，题库与扩展功能连接较慢。</span>';
    main.firstElementChild?.prepend(notice);
    // Only declare success and hide the full-screen loader after real hub content is available.
    if(!main.querySelector("#hub-content"))return;
    const initialURL=location.pathname+location.search+location.hash;
    window.__ITI_FAST_HUB__={url:initialURL,page};
    // The directory is already usable while large application bundles are downloading.
    // Open the independent video workbench within this document instead of restarting them.
    const videoPath="/tools/video-ratio", current=()=>location.pathname+location.search+location.hash;
    const atVideo=()=>/^\/tools\/video-ratio\/?$/.test(location.pathname);
    let videoRequest=null, fastVideoUsed=false;
    const initialLearningSubnav=document.getElementById("learning-subnav")?.outerHTML||"";
    function keepFastNotice(text){
      if(window.__ITI_APP_NAV_READY__||document.getElementById("fast-bank-status"))return;
      const n=document.createElement("div");n.id="fast-bank-status";n.className="fast-bank-status";n.setAttribute("role","status");n.hidden=true;n.textContent=text;
      main.firstElementChild?.prepend(n);
    }
    function mayLeaveVideo(){
      const busy=main.querySelector("#vr-cancel:not([hidden]), #vr-ai-stop:not([hidden])");
      if(!busy)return true;
      if(!window.confirm("视频仍在分析或转换，离开将取消当前任务。确定离开？"))return false;
      busy.click();return true;
    }
    function restoreOriginal(){
      window.__itiVideoToolOnly=false;window.__ITI_FAST_HUB__={url:initialURL,page};
      document.body.dataset.page=page;topbar.dataset.learning=String(page==="learn");
      topbar.querySelectorAll("[data-nav]").forEach(a=>a.removeAttribute("aria-current"));topbar.querySelector('[data-nav="'+selected+'"]')?.setAttribute("aria-current","page");
      if(canonical)canonical.href=location.origin+(page==="portal"?"/":"/"+page);
      if(page==="learn"&&initialLearningSubnav&&!document.getElementById("learning-subnav"))topbar.insertAdjacentHTML("afterend",initialLearningSubnav);
      if(page==="portal"){document.title="IT智汇 · IT学习、面试与实用工具";Hub.home(()=>[]);}
      else if(page==="learn")LearningHub.mount(query);else Hub.tools();
      keepFastNotice("核心页面已可使用，题库与扩展功能连接较慢。");
    }
    function mountDirectory(){
      document.getElementById("learning-subnav")?.remove();
      document.body.dataset.page="tools";topbar.dataset.learning="false";
      topbar.querySelectorAll("[data-nav]").forEach(a=>a.removeAttribute("aria-current"));topbar.querySelector('[data-nav="tools"]')?.setAttribute("aria-current","page");
      window.__itiVideoToolOnly=false;Hub.tools();if(canonical)canonical.href=location.origin+"/tools";
      window.__ITI_FAST_HUB__={url:current(),page:"tools"};
      keepFastNotice("工具目录已可使用，其他栏目连接较慢。");
    }
    async function openVideo(){
      fastVideoUsed=true;window.__itiVideoToolOnly=true;
      document.getElementById("learning-subnav")?.remove();
      document.body.dataset.page="tools";topbar.dataset.learning="false";
      topbar.querySelectorAll("[data-nav]").forEach(a=>a.removeAttribute("aria-current"));topbar.querySelector('[data-nav="tools"]')?.setAttribute("aria-current","page");
      document.title="视频比例转换 · IT工具 · IT智汇";
      if(canonical)canonical.href=location.origin+videoPath;
      window.__ITI_FAST_HUB__={url:current(),page:"video"};
      if(main.querySelector("#vr-canvas"))return;
      window.setMain('<div id="hub-content"><h1>视频比例转换</h1><p id="fast-bank-status" role="status">正在打开本地视频工具，不需要刷新页面。</p></div>');
      try {
        if(!window.VideoRatio){
          if(!videoRequest){
            videoRequest=U.loadScript("VideoRatio","/js/video-ratio.js?v="+encodeURIComponent(window.PAGE_VER||"1")).catch(e=>{videoRequest=null;throw e;});
          }
          await videoRequest;
        }
        if(!atVideo()||main.querySelector("#vr-canvas"))return;
        // If the full application has arrived, use its own route so navigation state is coherent.
        if(window.App?._internals?.route) window.App._internals.route();
        else Hub.tools("video-ratio");
        keepFastNotice("视频工具已可使用，其他栏目连接较慢。");
      }catch(e){
        if(!atVideo()||main.querySelector("#vr-canvas"))return;
        const notice=main.querySelector("#fast-bank-status");
        if(notice){notice.textContent="视频工具连接较慢，请重试。";const btn=document.createElement("button");btn.type="button";btn.className="btn";btn.textContent="重试打开";btn.onclick=openVideo;notice.append(btn);}
      }
    }
    document.addEventListener("click",e=>{
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const a=e.target.closest?.('a[href^="/"]'),path=a?.getAttribute("href");
      if(!a||a.target==="_blank"||a.hasAttribute("download")||!(path===videoPath||(fastVideoUsed&&atVideo()&&path==="/tools")))return;
      e.preventDefault();
      if(path===videoPath)fastVideoUsed=true;
      if(window.App?.go){window.App.go(path);return;}
      if(path===videoPath){if(!atVideo())history.pushState(null,"",videoPath);openVideo();}
      else if(mayLeaveVideo()){history.pushState(null,"","/tools");mountDirectory();}
    });
    window.addEventListener("popstate",()=>{
      if(!fastVideoUsed||window.__ITI_APP_NAV_READY__)return;
      // App code may be present while IndexedDB/network initialization still owns the
      // remaining startup awaits. Handle Back until its regular history listeners exist.
      if(window.App?._internals?.route){window.App._internals.route();return;}
      if(atVideo()){openVideo();return;}
      if(!mayLeaveVideo()){history.pushState(null,"",videoPath);return;}
      if(current()===initialURL){restoreOriginal();return;}
      if(/^\/tools\/?$/.test(location.pathname)){mountDirectory();return;}
    });
    document.documentElement.classList.add("boot-skip");
    document.getElementById("boot-loader").style.display="none";
    try{performance.mark("boot:fast-hub-visible");}catch(_){}
  } catch(e) {
    // A failed optional fast route is never fatal: the existing full loader remains the fallback.
    console.warn("[fast-hub] fallback",e);
    document.getElementById("learning-subnav")?.remove();document.body.classList.remove("hub-site","public-site");
    topbar.replaceChildren();main.replaceChildren();footer.replaceChildren();delete footer.dataset.filled;
  }
})();
