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
