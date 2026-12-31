/* Public local tools. No retained text or file content. */
(function(root){
"use strict";
function redact(value,custom=[]){
 let n=0;
 const mask=(s,pattern,replace)=>s.replace(pattern,(...args)=>{n++;return replace(...args)});
 let s=value.replace(/\r\n?/g,"\n");
 s=mask(s,/-----BEGIN [^\n-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^\n-]*PRIVATE KEY-----|$)/gi,()=>"[私钥已隐藏]");
 s=mask(s,/\b(?:authorization|proxy-authorization|set-cookie|cookie|x-api-key)\s*:[^\n]*/gi,()=>"[认证信息已隐藏]");
 s=mask(s,/((?:[\w.-]{0,60}(?:password|passwd|pwd|secret|token|api[-_]?key|access[-_]?key|sessionid|credential|private[-_]?key)|密码|密钥|口令)["']?\s*(?::|=|：)\s*)(?:"(?:[^"\\\n]|\\.)*"|'[^'\n]*'|[^\n,，;；&}]*)/gi,(v,a)=>a+(v.slice(a.length).startsWith('"')?'"[已隐藏]"':"[已隐藏]"));
 s=mask(s,/\b(?:Bearer|Basic)\s+\S+|\b(?:sk-|ghp_|github_pat_)[\w-]{8,}|\beyJ[\w-]+\.[\w-]+\.[\w-]*/gi,()=>"[令牌]");
 s=mask(s,/(?:https?|redis|mysql|mongodb(?:\+srv)?|postgres(?:ql)?):\/\/[^\s"'<>()]+/gi,()=>"[链接]");
 s=mask(s,/[a-z0-9._%+-]{1,70}@[a-z0-9.-]{1,255}\.[a-z]{2,}/gi,()=>"[邮箱]");
 s=mask(s,/\b(?:\d{1,3}\.){3}\d{1,3}\b|(?:[\da-f]{1,4}:){2,}[\da-f:]*|::[\da-f:]+/gi,m=>/^\d\d:\d\d:\d\d$/.test(m)?(n--,m):"[地址]");
 s=mask(s,/(?:\+?86[ -]?)?\b1[3-9]\d{9}\b|\b\d{17}[\dxX]\b/g,()=>"[号码]");
 s=mask(s,/((?:\b(?:user(?:name)?|login|account|real_?name|full_?name|name)\b|账号|帐号|姓名|用户名|用户|联系人|客户名|工号|收件人|负责人)["']?\s*[:=：]\s*)("(?:[^"\\\n]|\\.)*"|'[^'\n]*'|[^\s,，;；、|&}\]]+)/gi,(_,a,v)=>a+(v.startsWith('"')?'"[账号]"':v.startsWith("'")?"'[账号]'":"[账号]"));
 const words=[...new Set(custom.filter(Boolean).slice(0,30))].sort((a,b)=>b.length-a.length);
 if(words.length){
   const escaped=words.map(word=>word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
   s=mask(s,new RegExp(escaped.join("|"),"g"),()=>"[隐藏]");
 }
 return {s,n};
}
const common=/^(\d{4})[-/](\d\d)[-/](\d\d)[T ](\d\d):(\d\d):(\d\d)(?:[.,](\d{1,9}))?(Z|[+-]\d\d:?\d\d)?/i;
function timestamp(line,tz){
 let s=line.trim().replace(/^\[/,""),m=s.match(common);
 if(!m){
   const unix=s.match(/^(\d{10}|\d{13})(?=\s|\]|$)/);
   if(unix)return [+unix[1]*(unix[1].length===10?1000:1),s.slice(unix[0].length)];
   const web=line.match(/\[(\d\d)\/([A-Za-z]{3})\/(\d{4}):(\d\d:\d\d:\d\d) ([+-]\d{4})\]/);
   if(!web)return;
   const i="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(web[2]);
   if(i<0)return;
   return timestamp(web[3]+"-"+String(i+1).padStart(2,"0")+"-"+web[1]+"T"+web[4]+web[5]+" "+line.replace(web[0],""),tz);
 }
 const [,y,mo,d,h,mi,sec,ms="",zone=tz]=m;
 const day=y+"-"+mo+"-"+d;
 const t=Date.parse(day+"T"+h+":"+mi+":"+sec+"."+ms.padEnd(3,"0").slice(0,3)+zone);
 if(!Number.isFinite(t)||+h>=24||new Date(day).toISOString().slice(0,10)!==day)return;
 return [t,s.slice(m[0].length).replace(/^\]?\s*/,"")];
}
function timeline(sources){
 const rows=[];let skipped=0;
 for(const [i,x] of sources.entries()){
   let index=0;
   for(const line of x.text.split(/\r?\n/)){
     index++;if(!line.trim())continue;
     const parsed=timestamp(line,x.tz);
     if(!parsed){skipped++;continue}
     const [time,body]=parsed;
     const http=body.match(/"(?:[A-Z]+)\s+[^"\r\n]*?\s+HTTP\/[\d.]+"\s+(\d{3})\b/i);
     const warn=http?Number(http[1])>=500&&Number(http[1])<600:
       /\b(?:error|failed|fatal|panic|timeout|warn(?:ing)?|oom)\b|错误|失败|超时|告警/i.test(body)||
       /(?:\b(?:http(?:\/[\d.]+)?|(?:http_)?status(?:_code)?|code)\b["']?[\s:：="']+|^)5\d\d\b|\b5\d\d\s+(?:bad gateway|gateway timeout|internal server error)/i.test(body);
     rows.push({i,index,time,warn,body});
   }
 }
 rows.sort((a,b)=>a.time-b.time);return {rows,skipped};
}
function cron(expr,zone,from=Date.now()){
 const parts=expr.trim().split(/\s+/);
 if(parts.length!==5)throw Error("请填写五段，用空格隔开。这里不接受秒、年份、问号或英文月份。");
 const sets=parts.map((p,i)=>{
  const [min,max]=[[0,59],[0,23],[1,31],[1,12],[0,7]][i],values=new Set();
  for(const str of p.split(",")){
   const m=str.match(/^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/);
   if(!m)throw Error("第 "+(i+1)+" 段格式有误。");
   const [,a,b,k]=m,step=Number(k||1),lo=a==="*"?min:+a,hi=a==="*"?max:b?+b:+a;
   if(!step||lo<min||hi>max||hi<lo||a==="*"&&b||k&&!b&&a!=="*")throw Error("第 "+(i+1)+" 段超出范围或步长有误。");
   for(let j=lo;j<=hi;j+=step)values.add(i===4&&j===7?0:j);
  }
  return [...values].sort((a,b)=>a-b);
 });
 const [minutes,hours,days,months,weeks]=sets,offset=zone*3600000;
 const start=Math.floor((from+offset)/86400000)*86400000,dates=[];
 const either=![parts[2],parts[4]].some(t=>t.startsWith("*"));
 for(let i=0;i<366*36&&dates.length<5;i++){
  const d=new Date(start+86400000*i),day=days.includes(d.getUTCDate()),week=weeks.includes(d.getUTCDay());
  if(!months.includes(d.getUTCMonth()+1)||!(either?day||week:day&&week))continue;
  for(const h of hours)for(const m of minutes){
   const t=d.getTime()+3600000*h+60000*m;
   if(t>from+offset&&dates.length<5)dates.push(new Date(t).toISOString().slice(0,16).replace("T"," "));
  }
 }
 if(!dates.length)throw Error("未来 36 年未找到执行日期，请检查日期组合。");
 const labels=["分","时","日","月","星期"];
 return sets.map((s,i)=>labels[i]+" "+(parts[i]==="*"?"不限":s.map(n=>i===4?"日一二三四五六"[n]:n).join("、"))).join("  ·  ")+"\n"+(either?"日和星期满足任一项即可。":"日和星期须同时匹配。")+"\n\n接下来 5 次（UTC+"+zone+"）\n"+dates.join("\n");
}
function estimate(id,v){
 const fixed=n=>Number(n.toFixed(2));
 if(id==="capacity"){
  const [total,used,growth,reserve,size,hours]=v;
  if(used>total||reserve>=100)throw Error("已用容量不能超过总容量，预留比例须小于 100%。");
  const free=total-used,totalDays=Math.floor(free/growth);
  return "可用 "+fixed(free)+" GiB · 约 "+totalDays+" 天写满\n"+(free<=total*reserve/100?"已达到预留线":"约 "+Math.floor((free-total*reserve/100)/growth)+" 天触及预留线")+"\n\n备份最低平均带宽 "+(size*8589.934592/(3600*hours)).toFixed(2)+" Mbit/s\n按恒定增长、二进制 GiB 和十进制带宽估算，未计协议开销、压缩或重试。";
 }
 const [b,bits,ctx,n,layers,heads,dim,bytes,extra,cap]=v;
 if(![ctx,n,layers,heads,dim,bytes,bits].every(Number.isInteger))throw Error("位数、上下文、并发和模型结构请填写整数。");
 const weights=b*1e9*bits/8/2**30,kv=2*layers*heads*dim*ctx*n*bytes/2**30,need=(weights+kv)*(1+extra/100);
 return "预计显存 "+fixed(need)+" GiB · "+(cap<need?"还差约 "+fixed(need-cap):"账面余量 "+fixed(cap-need))+" GiB\n权重 "+fixed(weights)+" GiB　KV 缓存 "+fixed(kv)+" GiB\n\n权重 = 参数量 × 位宽 ÷ 8\nKV = 2 × 层数 × KV 头数 × 头维度 × 总上下文 × 并发 × 每元素字节\n合计再加所选余量。适用于常规全注意力推理，未建模训练、跨卡、滑动窗口和特殊压缩。实际以运行时测量为准。";
}
function mount(work,id){
 const $=s=>work.querySelector(s),all=s=>[...work.querySelectorAll(s)];
 const area=(label,tip)=>'<label>'+label+'<textarea rows="6" autocomplete="off" spellcheck="false" maxlength="250000" placeholder="'+tip+'"></textarea></label>';
 const data=id==="log-redact"||id==="timeline";
 const fields=id==="capacity"?[["磁盘总量 GiB",500],["已用 GiB",320,0],["每日净增长 GiB",5],["预留比例 %",15,0],["一次备份 GiB",100],["备份窗口（小时）",2]]:
 [["参数量（十亿 / B）",7],["权重位数 bit",4],["上下文 tokens",4096],["并发序列",1],["层数",32],["KV 头数",8],["头维度",128],["KV 每元素字节",2],["额外余量 %",20,0],["可用显存 GiB",8]];
 const zone='<select aria-label="时区"><option value="8">北京时间 UTC+8</option><option value="0">UTC</option></select>';
 const source=i=>'<fieldset><legend>来源 '+i+'</legend>'+zone+area("日志内容","2026-12-31 12:00:00 ERROR 请求超时")+'<input aria-label="导入来源 '+i+'" type="file" accept=".log,.txt,.csv,.json"></fieldset>';
 const content=id==="log-redact"?area("原文","粘贴需要处理的日志或配置，最多 25 万字符")+'<input type="file" aria-label="导入文本文件" accept=".log,.txt,.json,.yaml,.yml,.conf">'+area("额外隐藏词（选填）","每行一个，最多 30 个，可填客户名、内网域名等"):
 id==="timeline"?'<div class="wb-grid" id="wb-sources">'+source(1)+source(2)+'</div><button id="wb-more" type="button">＋ 添加来源</button> <label><input type="checkbox" id="wb-filter"> 仅看错误、警告与超时</label>':
 id==="cron"?'<label>五段式 Cron 表达式<input id="wb-cron" maxlength="120" value="0 2 * * 5"></label>'+zone+'<p>分、时、日、月、星期（0 或 7 为周日）。支持 *、列表、范围与步长。只预览，不执行任务。</p>':
 '<div class="wb-grid">'+fields.map(([k,d,min=0.001])=>'<label>'+k+'<input type="number" min="'+min+'" max="100000000" step="any" value="'+d+'"></label>').join("")+'</div><p>当前为示例参数，请根据实际环境修改。</p>';
 work.innerHTML='<section class="wb"><p>'+(id==="timeline"?"合并 2 至 6 份日志。支持 ISO 日期时间、常见 Nginx 访问日志和秒或毫秒时间戳。显式时区优先，无时区时按各来源选择。":id==="log-redact"?"识别常见认证字段、链接、邮箱、号码与地址。规则可能漏掉敏感内容，请在分享前逐行复核。":id==="vram"?"估算单卡大模型推理需求。请按模型配置填写 KV 头数和层数。":id==="capacity"?"按实际增长趋势安排扩容和备份窗口。":"查看定时任务在指定时区的触发时间。")+'</p><div id="wb-entry">'+content+'</div><div class="wb-actions"><button id="wb-do">'+({"timeline":"合并时间线","log-redact":"生成脱敏预览","cron":"预览执行时间","capacity":"开始估算","vram":"开始估算"})[id]+'</button>'+(data?'<button id="wb-demo">试用示例</button><button id="wb-clear">清空</button>':'')+'</div><p role="status" id="wb-note"></p><div id="wb-result" hidden><pre tabindex="0"></pre>'+(id==="timeline"?area("复盘补充（仅本机，选填）","影响范围、已确认原因、后续处理、恢复验证"):"")+'<button id="wb-copy">复制结果</button> <button id="wb-down">导出 TXT</button></div><small>'+(data?"每份 UTF-8 文件最多 250 KB，原文不上传、不保存。请复核脱敏结果。":"仅在当前页面计算。")+'</small></section>';
 const run=$("#wb-do"),box=$("#wb-result"),note=$("#wb-note"),out=$("pre"),entry=$("#wb-entry"),areas=()=>all("#wb-entry textarea");
 let pending=0,sequence=0;
 const reset=()=>{box.hidden=true;out.textContent=note.textContent=""};
 
 if(data){
  entry.onchange=async e=>{
   const f=e.target.files?.[0];if(!f)return;
   const field=e.target.closest("fieldset")||entry,ta=field.querySelector("textarea"),seq=sequence;
   e.target.value="";
   if(f.size>250000){note.textContent="文件过大，请先截取所需片段。";return}
   if(ta.value&&!confirm("用文件替换这一栏的文字？"))return;
   pending++;run.disabled=true;ta.disabled=true;e.target.disabled=true;
   try{const t=new TextDecoder("utf-8",{fatal:true}).decode(await f.arrayBuffer());if(seq===sequence){reset();ta.value=t}}
   catch{note.textContent="文件读取失败，请选择 UTF-8 文本。"}
   finally{ta.disabled=false;e.target.disabled=false;if(!--pending)run.disabled=false}
  };
  $("#wb-clear").onclick=()=>{sequence++;all("textarea").forEach(t=>t.value="");reset()};
  $("#wb-demo").onclick=()=>{
   if(pending||all("textarea").some(e=>e.value)&&!confirm("用合成示例替换当前输入？"))return;
   $("#wb-clear").click();
   if(id==="timeline"){
    all("select").forEach(s=>s.value="8");
    areas()[0].value="2026-12-31 10:01:12 ERROR HTTP 502\n2026-12-31 10:03:10 INFO HTTP 200";
    areas()[1].value="2026-12-31T02:01:08Z WARN 连接池等待超时";
   }else areas()[0].value="user=demo ip=192.0.2.15 email=demo@example.invalid\nAuthorization: Bearer DEMO_EXAMPLE";
   run.click();note.textContent="合成示例 · "+note.textContent;
  };
 }
 if(id==="timeline")$("#wb-more").onclick=()=>{const count=areas().length;$("#wb-sources").insertAdjacentHTML("beforeend",source(count+1));if(count>=5)$("#wb-more").disabled=true;reset()};
 entry.oninput=reset;
 if($("#wb-filter"))$("#wb-filter").onchange=()=>run.click();
 run.onclick=()=>{
  reset();
  try{
   if(id==="log-redact"){
     const [a,b]=areas();if(!a.value.trim())throw Error("请先输入原文。");
     const words=b.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
     if(words.length>30||words.some(w=>w.length>128))throw Error("请输入不超过 30 个隐藏词，每个最多 128 字。");
     const result=redact(a.value,words);out.textContent=result.s;note.textContent="已替换 "+result.n+" 处，分享前请检查剩余内容。";
   }else if(id==="timeline"){
     const src=areas().map((t,i)=>({text:t.value,tz:all("select")[i].value==="8"?"+08:00":"Z"}));
     if(!src.some(x=>x.text.trim()))throw Error("请粘贴日志或试用示例。");
     const {rows,skipped}=timeline(src);
     const shown=rows.filter(x=>!$("#wb-filter").checked||x.warn);
     note.textContent="识别 "+rows.length+" 行，未识别 "+skipped+" 行，显示 "+shown.length+" 行。时间相邻不代表因果关系。";
     if(!shown.length)return;
     out.textContent="事件时间线 · UTC+8（自动遮盖常见敏感字段）\n"+shown.map(x=>new Date(x.time+28800000).toISOString().slice(0,23).replace("T"," ")+" 来源"+(x.i+1)+" #"+x.index+" "+(x.warn?"⚠ ":"")+redact(x.body).s.slice(0,500)).join("\n")+"\n\n每行最多显示 500 字。请结合原始记录核实。";
   }else if(id==="cron")out.textContent=cron($("#wb-cron").value,+$("select").value);
   else{
    const ns=all("input");if(ns.some(e=>!e.value||!e.checkValidity()))throw Error("请按字段要求填写有效的正数或允许的零值。");
    out.textContent=estimate(id,ns.map(e=>+e.value));
   }
   box.hidden=false;
  }catch(e){note.textContent=e.message}
 };
 function report(){const extra=$("#wb-result textarea")?.value.trim();return out.textContent+(extra?"\n\n复盘补充\n"+redact(extra).s:"")}
 function approve(){
   return !data||confirm("请先核对结果中的姓名、账号、业务数据与自定义字段。自动遮盖可能有遗漏，确认继续？");
 }
 $("#wb-copy").onclick=async()=>{if(!approve())return;try{await navigator.clipboard.writeText(report());note.textContent="已复制，请再次复核。"}catch{note.textContent="无法写入剪贴板，请手动选择结果。"}};
 $("#wb-down").onclick=()=>{if(!approve())return;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([report()],{type:"text/plain;charset=utf-8"}));a.download=id+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 if(!data)run.click();
}
const api={mount,redact,timeline,cron,estimate};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ITWorkBench=api;
})(typeof window!=="undefined"?window:globalThis);
