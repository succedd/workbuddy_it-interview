/* The workshop models a fixed prefix location, one upstream and a GET without rewrites. */
(function(root){
"use strict";
const tickets=[
 {code:404,label:"订单找不到",case:"网关迁移后，订单查询返回 404。后端只接受 /orders，订单编号不能丢失。",config:["",18081,3]},
 {code:502,label:"网关错误",case:"迁移后订单服务已在 18081 端口正常监听，但网关仍然返回 502。",config:["/",18082,3]},
 {code:504,label:"查询超时",case:"历史订单的首字节需等 2 秒。读取超时配置上限为 3 秒，不能靠无限等待解决问题。",config:["/",18081,1]}
];
const solutions={
 404:["路径不匹配","上游只接受 /orders。对比两端路径，看 /api/ 是否仍在。","普通前缀 location 中，proxy_pass 指定 URI / 时，匹配的 /api/ 被 / 替换，查询参数保留。"],
 502:["连接被拒绝","先核对上游的监听端口，再看转发目标。连接失败时还没有发出 HTTP 请求。","连接到无监听的端口会被拒绝。本例不能通过增大读取超时来修复。"],
 504:["等待响应头超时","连接已经建立，响应头尚未到达。比较首字节等待时间与代理读取超时。","proxy_read_timeout 约束相邻两次读取间的等待，不是总请求时长。本例调整前已确认后端耗时与业务预算。"]
};
function evaluate(index,uri,port,timeout){
 const path=uri===""?"/api/orders?id=7":uri+"orders?id=7";
 const wait=index===2?2000:80;
 const status=port!==18081?502:wait>timeout*1000?504:path!=="/orders?id=7"?404:200;
 const ms=status===502?1:status===504?timeout*1000:wait;
 const error={404:"upstream returned 404",502:"connect() failed: Connection refused",504:"upstream timed out reading response header"};
 return {path,status,port,uri,timeout,ms,wait,ok:status===200&&timeout<=3,
   log:`GET /api/orders?id=7  HTTP ${status}\nupstream=127.0.0.1:${port}  time=${(ms/1000).toFixed(3)}s\n${error[status]||"upstream returned 200 OK"}`};
}
const css=`
.px-lab{--ink:var(--text,#182635);--mute:var(--text-secondary,#536677);--line:var(--border,#d8e2e8);--paper:var(--bg-elevated,#fff);--good:#067764;--bad:#b33c20;--blue:var(--c-primary,#205acf);font-size:15px;line-height:1.55;max-width:1080px;color:var(--ink);margin:20px auto}
[data-theme=dark] .px-lab{--good:#51daba;--bad:#ff9c78;--blue:#90bdff}
.px-lab *{box-sizing:border-box}
.px-lab :is(p,h1,h2,pre){margin:0}
.px-lab :is(button,select){font:inherit;color:inherit;cursor:pointer}
.px-lab button{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:0;background:none;padding:0;line-height:1.4}
.px-lab :is(button,select,summary):focus-visible{outline:3px solid var(--blue);outline-offset:3px}
.px-lab .ic{width:17px;height:17px;flex:none}
.px-lab .px-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.px-lab h1{font-size:25px;line-height:1.3}.px-lab h2{font-size:16px;font-weight:650;line-height:1.6}
.px-label{font-size:13px;color:var(--mute)}
.px-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:20px 0 15px;border-bottom:1px solid var(--line)}
.px-tabs button{min-height:50px;color:var(--mute);border-bottom:3px solid transparent;font-weight:600}
.px-tabs button:hover{color:var(--blue)}
.px-tabs button[aria-pressed=true]{color:var(--blue);border-color:currentColor;background:color-mix(in srgb,var(--blue) 7%,transparent)}
.px-tabs small{font:bold 14px Consolas,monospace}
.px-tabs .ic{color:var(--good)}
.px-case{min-height:48px}
.px-map{display:grid;grid-template-columns:1fr 54px 1fr 54px 1fr;align-items:center;padding:24px 0;border-block:1px solid var(--line);margin:6px 0 20px}
.px-node{display:flex;align-items:center;flex-direction:column;min-width:0;text-align:center;gap:5px}
.px-node .ic{width:38px;height:38px;padding:8px;border-radius:8px;background:color-mix(in srgb,var(--blue) 10%,transparent);color:var(--blue)}
.px-node b{font-size:15px}.px-node code{color:var(--mute);font:14px/1.5 Consolas,monospace;overflow-wrap:anywhere}
.px-node:last-child .ic{color:var(--status);background:color-mix(in srgb,var(--status) 10%,transparent)}
.px-edge{position:relative;border-top:2px dashed var(--line);height:2px}
.px-edge:before{content:"";position:absolute;right:0;top:-5px;width:6px;height:6px;border:solid var(--mute);border-width:2px 2px 0 0;transform:rotate(45deg)}
.px-map.px-run .px-edge:after{content:"";position:absolute;left:0;top:-5px;width:11px;height:8px;background:var(--blue);animation:px-travel .4s ease-in both}
.px-map.px-run .px-edge:nth-child(4):after{animation-delay:.4s;background:var(--status)}
@keyframes px-travel{0%{opacity:0;left:0}20%,80%{opacity:1}100%{opacity:0;left:90%}}
@media(prefers-reduced-motion:reduce){.px-map.px-run .px-edge:after{display:none}}
.px-desk{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.px-desk>div{min-width:0}
.px-lab .px-reset{width:32px;height:32px;color:var(--mute)}
.px-lab .px-reset:hover{color:var(--blue)}
.px-editor,.px-result{min-height:220px;padding:16px;background:var(--paper);border:1px solid var(--line);border-radius:7px;margin-top:9px}
.px-editor{font:14px/1.55 Consolas,monospace;display:flex;flex-direction:column;justify-content:space-between;gap:10px}
.px-editor label{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.px-editor select{width:auto;max-width:100%;padding:4px 8px;min-height:34px;color:var(--blue);background:var(--paper);border:1px solid var(--line);border-radius:4px}
.px-editor label:first-of-type select{min-width:122px}
.px-editor .px-pass{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
.px-lab .px-send,.px-lab .px-next{background:#205bd4;color:#fff;min-height:42px;padding:8px 16px;border-radius:6px;font-size:15px;font-family:inherit;font-weight:600}
.px-lab .px-send:hover,.px-lab .px-next:hover{background:#1747aa}
.px-head{min-height:32px}
.px-head strong{color:var(--status);font:700 18px Consolas,monospace}
.px-result{display:flex;flex-direction:column;gap:12px}
.px-lab .px-log{white-space:pre-wrap;overflow-wrap:anywhere;padding:13px;border-radius:5px;background:#162633;color:#d8f4e9;font:14px/1.65 Consolas,monospace}
.px-result details{margin-top:auto}.px-result summary{color:var(--blue);cursor:pointer;font-size:14px}
.px-result p{font-size:14px;line-height:1.65}
.px-lab .px-actions{margin:16px 0;min-height:36px}
.px-lab .px-next[hidden]{display:none}
.px-lab .px-history{border-top:1px solid var(--line);margin:14px 0;padding:12px 0}
.px-history div{display:grid;grid-template-columns:52px 1fr auto;gap:10px;font-size:14px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
.px-history code{font:14px/1.5 Consolas,monospace;overflow-wrap:anywhere}
.px-history b{color:var(--bad)}.px-history b[data-ok=true]{color:var(--good)}
@media(max-width:820px){
 .px-desk{grid-template-columns:1fr;gap:14px}.px-tabs button{gap:4px;font-size:13px;flex-wrap:wrap;padding:6px 2px}
 .px-editor,.px-result{min-height:0;padding:12px}.px-case{font-size:14px}
 .px-map{grid-template-columns:1fr 18px 1fr 18px 1fr;padding:16px 0;margin:10px 0;align-items:start}
 .px-edge{margin-top:20px}.px-node code{font-size:12px}.px-node b{font-size:13px}
 .px-lab h1{font-size:21px}.px-lab .px-row{gap:6px}.px-history div{grid-template-columns:32px 1fr auto;gap:6px;font-size:12px}
 .px-history code{font-size:12px}
}
@media(max-width:490px){.px-tabs button{flex-direction:column;min-height:66px;position:relative}.px-tabs .ic{position:absolute;right:3px;top:8px;width:14px;height:14px}.px-lab .px-editor{font-size:13px}}
`;
function mount(host){
 const {icon}=root.U;
 const $=s=>host.querySelector(s);
 const solved=new Set();
 const history=[];
 let current=0;
 host.classList.add("px-lab");
 host.innerHTML=`<style>${css}</style>
 <div class="px-row"><h1>Nginx 反向代理排障</h1><span class="px-label">离线仿真 · 日志与耗时为模拟值</span></div>
 <div class="px-tabs" role="group" aria-label="故障工单">${tickets.map((t,i)=>`<button type="button" data-index="${i}"><small>${t.code}</small>${t.label}<span></span></button>`).join("")}</div>
 <p class="px-case"></p>
 <div class="px-map">
   <div class="px-node">${icon("monitor")}<b>客户请求</b><code>/api/orders?id=7</code></div><div class="px-edge"></div>
   <div class="px-node">${icon("layers")}<b>Nginx</b><code>location /api/</code></div><div class="px-edge"></div>
   <div class="px-node">${icon("database")}<b>订单服务</b><code class="px-path"></code></div>
 </div>
 <div class="px-desk"><div>
   <div class="px-row px-head"><h2>代理配置</h2><button type="button" class="px-reset" title="恢复本题初始配置" aria-label="恢复本题初始配置">${icon("refresh")}</button></div>
   <form class="px-editor">
     <label>proxy_pass<select aria-label="proxy_pass 地址"><option value="">http://order_api</option><option value="/">http://order_api/</option><option value="/v2/">http://order_api/v2/</option></select>;</label>
     <label>server 127.0.0.1:<select aria-label="上游端口"><option>18081</option><option>18082</option></select>;</label>
     <label>proxy_read_timeout<select aria-label="读取超时"><option value="1">1s</option><option value="3">3s</option><option value="30">30s</option></select>;</label>
     <button class="px-send" type="submit">${icon("play")}发送请求</button>
   </form>
 </div><div>
   <div class="px-row px-head"><h2>最近一次响应</h2><strong role="status"></strong></div>
   <div class="px-result"><pre class="px-log"></pre><p class="px-note"></p><details><summary>排查提示</summary><p></p></details></div>
 </div></div>
 <div class="px-row px-actions"><span class="px-label" aria-live="polite"></span><button type="button" class="px-next"></button></div>
 <div class="px-history"><h2>请求对比</h2><section></section></div>`;
 const [route,upstream,timeout]=host.querySelectorAll("select");
 const buttons=[...host.querySelectorAll(".px-tabs button")];
 function send(initial=false){
   const r=evaluate(current,route.value,Number(upstream.value),Number(timeout.value));
   const ticket=tickets[current];
   if(r.ok)solved.add(current);
   history.unshift(r);history.length=Math.min(history.length,5);
   host.style.setProperty("--status",r.ok?"var(--good)":"var(--bad)");
   const map=$(".px-map");
   map.classList.remove("px-run");
   if(!initial){void map.offsetWidth;map.classList.add("px-run");}
   $(".px-path").textContent=r.status===502?"连接被拒绝":r.path;
   $(".px-head strong").textContent="HTTP "+r.status;
   $(".px-log").textContent=r.log;
   const slow=r.status===200&&!r.ok;
   $(".px-note").textContent=r.ok?"已恢复。"+solutions[ticket.code][2]:slow?"接口已响应，但 30 秒超过本实验的 3 秒读取超时上限。":solutions[r.status][0]+"。"+(r.status===502?"未收到上游 HTTP 响应。":`上游收到 ${r.path}，首字节预计 ${r.wait} ms。`);
   $("details").open=false;
   $("details").hidden=r.ok;
   $("details p").textContent=slow?"保留合理余量，同时遵守网关的超时预算。":solutions[r.status]?.[1]||"";
   buttons.forEach((b,i)=>{
     b.setAttribute("aria-pressed",String(current===i));
     b.querySelector("span").innerHTML=solved.has(i)?icon("check"):"";
     b.setAttribute("aria-label",`${tickets[i].code} ${tickets[i].label}${solved.has(i)?" 已完成":""}`);
   });
   $(".px-actions span").textContent=`已解决 ${solved.size} / 3 个工单`+(solved.size===3?" · 全部通过":"");
   $(".px-next").hidden=!r.ok;
   $(".px-next").innerHTML=solved.size===3?icon("refresh")+"重新挑战":"下一工单"+icon("chevronRight");
   $(".px-history section").innerHTML=history.map(h=>`<div><b data-ok="${h.ok}">${h.status}</b><code>${h.port} · ${h.status===502?"未连接":h.path}</code><span>超时 ${h.timeout}s · ${h.ms} ms</span></div>`).join("");
 }
 function choose(i){
   current=i;history.length=0;
   const t=tickets[i];
   $(".px-case").textContent=t.case;
   [route.value,upstream.value,timeout.value]=t.config;
   send(true);
 }
 buttons.forEach((b,i)=>b.onclick=()=>{if(i!==current)choose(i);});
 $(".px-reset").onclick=()=>choose(current);
 $("form").onchange=()=>{$(".px-actions span").textContent="配置已更改，等待复测";$(".px-next").hidden=true;};
 $("form").onsubmit=e=>{e.preventDefault();send();};
 $(".px-next").onclick=()=>{
   if(solved.size===3)solved.clear();
   choose(tickets.findIndex((_,i)=>!solved.has(i)));
   buttons[current].focus();
 };
 choose(0);
}
if(typeof module!=="undefined")module.exports={evaluate,tickets};
else root.CloudProxyLab={mount};
})(globalThis);
