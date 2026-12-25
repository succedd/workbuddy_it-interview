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
    window.__ITI_FAST_HUB__={url:location.pathname+location.search+location.hash,page};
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
