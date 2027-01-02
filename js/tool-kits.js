/* Task pages are loaded only after a visitor chooses one. No draft storage. */
window.ITKits=(()=>{
"use strict";
const prompt=id=>"/tools/prompt-generator?open="+id;
const workshop=id=>"/learn?section=workshop&item="+id;
const paths={
 career:["求职准备","对照岗位要求，梳理亲自做过的事。用项目证据准备追问。",[
  ["/mock","开始模拟面试"],[prompt("resume"),"简历优化提示词"],[prompt("introduce"),"自我介绍提示词"],[prompt("review"),"面试复盘提示词"],["/ai?view=career&tool=jd","AI 岗位要求分析"]]],
 incident:["排查故障","先排查，再用时间和证据说明判断。需要练习时可直接进入演练。",[
  ["/tools/network-toolbox","网络诊断"],["/tools/log-redact","日志脱敏"],["/tools/timeline","多日志时间线"],["/tools/config-diff","配置对比"],[prompt("postmortem"),"复盘提示词"]]],
 dev:["开发测试","在本机格式化 SQL、试验正则表达式或转换数据。",[
  ["/tools/json","JSON 格式化"],["/tools/html-runner","HTML 运行"],["/tools/config-diff","配置对比"],["/tools/timestamp","时间戳"],["/tools/base64","Base64"],["/tools/url","URL 编解码"]]],
 media:["录制演示","先列出要展示的步骤，再用短片段检查画面、声音和隐私。",[
  ["/tools/screen-recorder","在线录屏"],["/tools/video-ratio","视频比例转换"],[prompt("voice"),"口播稿提示词"],[prompt("subtitle"),"字幕断句提示词"]]]
};
const fields={
 career:[
 ["目标岗位","例如 运维工程师","运维工程师"],
 ["招聘要求","每行一项，或粘贴已脱敏的岗位描述","Linux、Nginx、监控告警、MySQL、Docker"],
 ["简历或项目经历","写明背景、你负责的范围和约束","负责 Linux 上 Nginx 网关的监控告警，值班时发现错误率上升。"],
 ["你做了什么","个人决策、具体动作、为何这样做","比对变更前后的配置和日志，定位上游地址异常，协同回滚。"],
 ["结果与验证","用什么证据证明有效？没有数据就留空。","对比回滚前后的错误率，复查告警和请求日志。"],
 ["面试后复盘","记录没答好的问题或还要核对的事实","如何排除后端容量不足？"]],
 incident:[
 ["事件与影响","影响范围、开始时间，勿粘贴原始敏感日志","测试环境升级后出现少量 502。"],
 ["关键时间线","每行写时间、现象和证据来源","10:00 发布配置\n10:03 网关出现 502\n10:08 回滚配置"],
 ["判断与证据","哪些已证实，哪些仍是假设？","配置对比发现上游地址变更，连接日志提示失败。"],
 ["处理与回退","记录采取的措施、理由和回退条件","恢复上一版配置并复查服务状态。"],
 ["恢复验证","验证窗口、指标、业务回访","持续观察 15 分钟，测试请求恢复正常。"],
 ["后续改进","负责人、截止时间和验收方式","发布前加入上游可用性检查，下一次发布前验收。"]],
 media:[
 ["演示目标","观众看完能完成什么？","看懂一次接口故障排查。"],
 ["操作步骤","每行一个画面或关键动作","展示报错\n对比配置\n解释判断依据"],
 ["最终效果","用什么展示成功？","复查接口响应和告警记录。"]]
};
const cases=[
 ["502 网关错误","nginx",763,"/tools/network-toolbox?open=proDiag&kind=http","HTTP 诊断"],
 ["磁盘空间不足","disk",375,"/tools/capacity","估算余量"],
 ["慢 SQL","sql",35,prompt("slow-query"),"分析提示词"]
];
const links=rows=>rows.map(([path,title])=>'<a href="'+path+'">'+title+'</a>').join("");
const titleMap={career:"面试准备单",incident:"故障复盘报告",media:"演示提纲",dev:"处理结果"};
function career([job,requirements,bio,action,proof,review]){
 const facts=[bio,action,proof].join(" ").toLowerCase(),yes=[],no=[];
 const skills=["Linux","Windows","Shell","Python","Java","JavaScript","TypeScript","Spring Boot","Go","C++","C#","SQL","MySQL","Redis","Oracle","PostgreSQL","Docker","Kubernetes","K8s","Nginx","Git","Vue","React","Prometheus","Grafana","Jenkins","Kafka","TCP/IP","HTTP","DNS","RAG","大模型","自动化测试","监控告警","性能优化","故障排查","网络运维","技术支持","需求分析"];
 const terms=new Set(requirements.split(/[，,、；;。\n]+/).map(s=>s.trim()).filter(s=>s&&s.length<=12&&s.length>1&&!/熟悉|掌握|了解|具备|精通|经验|要求/.test(s)));
 function has(s,t){
   if(!/^[a-z0-9+#/ ]+$/i.test(t))return s.toLowerCase().includes(t.toLowerCase());
   const key=t.replace(/[+]/g,"\\+");
   return new RegExp("(^|[^a-z0-9])"+key+"($|[^a-z0-9])","i").test(s);
 }
 for(const word of skills)if(has(requirements,word)&&![...terms].some(t=>t.toLowerCase()===word.toLowerCase()))terms.add(word);
 for(const t of [...terms].slice(0,50))(has(facts,t)?yes:no).push(t);
 const needs=[!job&&"确认目标岗位",!requirements&&"补充岗位要求",!bio&&"补充项目背景",!action&&"写明你本人的贡献",!proof&&"补充验证方法或可核对的结果"].filter(Boolean);
 return ["目标岗位　"+(job||"待确认"),"岗位对照（仅按文字匹配，最多 50 项）","经历提到　"+(yes.join("、")||"暂无明确命中"),"待核对　"+(no.join("、")||"请对照原文检查"),"没写到不代表不会，提到也不代表熟练。","", "项目口述提纲",bio||"背景待补充",action||"个人行动待补充",proof||"结果待核实","","模拟追问","1. "+(yes[0]?"在该项目中，"+yes[0]+" 具体用在哪里？":"你独立负责哪一部分？"),"2. 为什么选这种做法？还比较过哪些方案？","3. "+(proof?"怎样用数据或记录验证结果？如何排除其他因素？":"如果现在重新验证，你会看哪些指标？"),"","接下来",...needs.map(s=>"□ "+s),...(no.length?["□ 核实“"+no[0]+"”是否有真实案例，没有就安排练习。"]:[]),review?"□ 复盘　"+review:"□ 用 60 秒讲一遍项目，再练一次追问。"].join("\n");
}
function compose(id,v){
 if(id==="career")return career(v);
 const rows=fields[id].map(([label],i)=>label+"\n"+(v[i]||"待补充"));
 rows.push(id==="incident"?"面试追问\n最先确认的证据是什么？如何排除其他原因？如何证明恢复？":"录制前检查\n□ 隐藏通知及敏感资料\n□ 试录 10 秒并回放声音\n□ 确认字幕与界面没有被裁掉\n□ 检查导出文件，保留原片");
 return rows.join("\n\n");
}
const modes={
 sql:["SQL 格式化","只调整排版，不连接数据库或执行语句。","select name, count(*) as total from orders where status = 'paid' group by name order by total desc;"],
 regex:["正则测试","使用 JavaScript 正则，位置从 0 开始。最多显示 200 个匹配。","订单 A1024 已出库，订单 B2048 处理中。"],
 yaml:["YAML → JSON","单文档，使用 JSON 类型规则。请核对数字和键名，注释不会保留。","service: demo\nports:\n  - 8080\n  - 8443"],
 json:["JSON → YAML","输入合法 JSON。长整数请用引号包住。",'{ "service": "demo", "enabled": true }']
};
function mount(box,id){
 const [name,sub,nav]=paths[id],dev=id==="dev";
 const $=s=>box.querySelector(s);
 box.innerHTML='<header><h1>'+name+'</h1><p>'+sub+'</p></header><nav aria-label="相关工具">'+links(nav)+'</nav>'+
 (id==="incident"?'<div class="kit-cases">'+cases.map(([label,key,n,path,t])=>'<section><b>'+label+'</b><nav>'+links([[path,t],[workshop(key),"演练"],["/question/"+n,"练题"]])+'</nav></section>').join("")+'</div>':"")+
 '<div class="kit-pair"><section><h2>'+(dev?"输入":id==="career"?"整理项目经历":id==="incident"?"记录事件":"准备讲解")+'</h2><p>仅在本机处理，离开页面不保存。请先脱敏。</p><form autocomplete="off">'+
 (dev?'<label>工具<select id="kit-mode">'+Object.entries(modes).map(([k,[t]])=>'<option value="'+k+'">'+t+'</option>').join("")+'</select></label><p id="kit-info"></p><label id="kit-sql">SQL 方言<select id="kit-dialect"><option value="sql">通用 SQL</option><option value="mysql">MySQL</option><option value="postgresql">PostgreSQL</option><option value="tsql">SQL Server</option></select></label><div id="kit-regex" hidden><label>表达式（不含两侧斜杠）<input maxlength="500" id="kit-pattern" value="[A-Z][0-9]+"></label><label><input type="checkbox" value="i">忽略大小写</label><label><input type="checkbox" value="m">多行模式</label></div><label>待处理文本<textarea rows="9" maxlength="50000" spellcheck="false"></textarea></label>':
 fields[id].map(([k,h],i)=>'<label>'+k+'<textarea rows="'+(i===0?1:3)+'" maxlength="6000" placeholder="'+h+'"></textarea></label>').join(""))+
 '<div class="kit-row"><button type="submit">'+(dev?"开始处理":"生成"+titleMap[id])+'</button><button type="button" id="kit-try">试用示例</button><button type="button" id="kit-clear">清空</button></div><p role="status" id="kit-note"></p></form></section>'+
 '<section><h2>'+titleMap[id]+'</h2><p>可直接编辑，复制或下载前请核对内容。</p><textarea aria-label="结果" id="kit-output" rows="17" placeholder="填写内容后生成，或先试用示例"></textarea><div class="kit-row"><button id="kit-copy" disabled>复制结果</button><button id="kit-down" disabled>下载 TXT</button></div><p role="status" id="kit-status"></p>'+
 (id==="career"?'<nav>'+links([["/mock","练习模拟面试"],[prompt("star"),"项目梳理提示词"],[prompt("fit"),"岗位匹配提示词"]])+'</nav>':"")+'</section></div>';
 let exampleValues;
 if(id==="incident"){
  const caseId=new URLSearchParams(location.search).get("case");
  const selected=cases.find(row=>row[1]===caseId);
  const related=document.createElement("nav");
  related.id="kit-practice";related.setAttribute("aria-label","复盘后练题");related.hidden=true;
  related.innerHTML=links((selected?[selected]:cases).map(([label,key,n])=>["/question/"+n,"练题 · "+label+" ↗"]));
  const tip=document.createElement("p");
  tip.textContent="在新标签页练习，报告留在本页。";related.prepend(tip);
  $("#kit-status").after(related);
  for(const a of box.querySelectorAll(".kit-cases a,#kit-practice a")){
   a.target="_blank";a.rel="noopener noreferrer";
  }
  if(selected){
   exampleValues={
    disk:["演练环境删除日志后磁盘仍满。","10:00 磁盘使用率 99%\n10:08 重开日志句柄","可见文件仅占 28%，采集进程仍持有已删除日志。","核实归档后滚动重开日志句柄。","使用率降至 43%，但新日志仍不可检索，继续跟踪。","日志轮转后检查空间和样例日志的可检索性。"],
    sql:["演练环境订单列表查询变慢。","10:00 新版上线\n10:05 慢查询耗时升至 3.8 秒","执行计划由范围扫描变成全表扫描，锁等待为零。","在测试环境对比等价的时间范围过滤条件。","扫描行数降至 72，核对跨日和空结果用例。","为不同数据量增加性能回归用例。"]
   }[caseId];
   const label=$(".kit-pair h2");label.textContent="记录事件 · "+selected[0];
   const active=$(".kit-cases").children[cases.indexOf(selected)];
   $(".kit-cases").prepend(active);
  }
 }
 const form=$("form"),ins=[...form.querySelectorAll("textarea")],out=$("#kit-output"),note=$("#kit-note"),status=$("#kit-status"),mode=$("#kit-mode");
 let worker,timer,edited=false,busy=false;
 out.autocomplete="off";
 const buttons=()=>{
  const empty=!out.value.trim();
  $("#kit-copy").disabled=$("#kit-down").disabled=empty;
  if(id==="incident")$("#kit-practice").hidden=empty;
 };
 out.oninput=()=>{edited=true;buttons();status.textContent=""};
 function cancel(){out.readOnly=false;clearTimeout(timer);worker?.terminate();worker=null;busy=false;form.querySelector("[type=submit]").disabled=false}
 function changed(){cancel();note.textContent="";if(out.value)status.textContent="输入已变更，当前结果尚未更新。"}
 form.oninput=changed;
 function setMode(){const k=mode.value;$("#kit-info").textContent=modes[k][1];$("#kit-sql").hidden=k!=="sql";$("#kit-regex").hidden=k!=="regex";changed()}
 if(dev){const key=new URLSearchParams(location.search).get("mode");if(Object.hasOwn(modes,key))mode.value=key;mode.onchange=setMode;setMode()}
 function show(value){
   cancel();out.value=value;buttons();edited=false;note.textContent="";status.textContent="已生成，请核对后使用。";
   if(innerWidth<800)out.scrollIntoView({block:"center"});
 }
 function reset(example){
   if((out.value||ins.some(e=>e.value))&&!confirm("将替换已填写的资料和结果，是否继续？"))return;
   cancel();out.value="";buttons();note.textContent=status.textContent="";edited=false;
   ins.forEach((e,i)=>e.value=example?(dev?modes[mode.value][2]:(exampleValues?.[i]??fields[id][i][2])):"");
   if(dev)$("#kit-pattern").value=example?"[A-Z][0-9]+":"";
   if(example)form.requestSubmit();else ins[0].focus();
 }
 $("#kit-try").onclick=()=>reset(true);$("#kit-clear").onclick=()=>reset(false);
 form.onsubmit=e=>{
  e.preventDefault();const data=ins.map(t=>t.value.trim());
  if(busy)return;
  if(!data.some(Boolean)){note.textContent="请先填写资料或选择示例。";return}
  if(edited&&out.value&&!confirm("结果已手动修改，重新生成会覆盖修改。继续吗？"))return;
  if(!dev){show(compose(id,data));return}
  const key=mode.value;
  function fail(msg){cancel();note.textContent=msg}
  try{
   busy=true;out.readOnly=true;form.querySelector("[type=submit]").disabled=true;note.textContent="正在本机处理…";
   const url=p=>window.itiAsset?window.itiAsset(p):p;
   worker=new Worker(url("/js/tool-kit-worker.js"));
   worker.onmessage=e=>e.data.error?fail(e.data.error):show(e.data.out);
   worker.onerror=()=>fail("组件未能加载，请重试。");
   timer=setTimeout(()=>fail("处理超时，已停止。请简化表达式或缩小输入。"),8000);
   worker.postMessage({mode:key,text:ins[0].value,dialect:$("#kit-dialect").value,pattern:$("#kit-pattern").value,flags:[...form.querySelectorAll(":checked")].filter(x=>x.type==="checkbox").map(x=>x.value).join(""),lib:url(key==="sql"?"/vendor/sql-formatter.min.js":"/vendor/js-yaml.min.js")});
  }catch{fail("当前环境无法使用后台处理，请更换浏览器后重试。")}
 };
 $("#kit-copy").onclick=async()=>{try{await navigator.clipboard.writeText(out.value);status.textContent="已复制。"}catch{out.select();status.textContent="已全选，请手动复制。"}};
 $("#kit-down").onclick=()=>{
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([out.value],{type:"text/plain;charset=utf-8"}));a.download=titleMap[id]+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 };
}
return {mount};
})();

