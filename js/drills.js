/* Public learning exercises. No live requests, credentials, remote code or free-text persistence. */
window.ITIDrills=(()=>{
"use strict";
const esc=U.esc;
const groups={workshop:"故障演练",projects:"AI 项目实操",sprint:"面试冲刺",report:"练习报告"};
const key="iti_drills_v1",last="iti_drills_last_v1";
function read(k=key){
 try{const v=JSON.parse(localStorage.getItem(k)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch(_){return {}}
}
function save(k,d){
 try{localStorage.setItem(k,JSON.stringify(d));if(k===key)window.Account?.learningChanged();return true}
 catch(_){return false}
}
function update(k,value){
 const obj=read();obj[k]=value;return save(key,obj);
}
function remember(section,item,title){return save(last,{section,item,title,at:Date.now()})}
const href=(section,item)=>"/learn?section="+section+(item?"&item="+item:"");
const a=(url,title)=>'<a href="'+esc(url)+'">'+esc(title)+'</a>';
function download(file,text){
 const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
 const link=document.createElement("a");link.href=url;link.download=file+".txt";link.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function card(title,body){return '<section class="learn-card wj-card"><h2>'+esc(title)+'</h2>'+body+'</section>'}
function code(t){return '<pre><code>'+esc(t)+'</code></pre>'}
const button=(id,text)=>'<button type="button" class="btn" data-act="'+id+'">'+esc(text)+'</button>';
function state(root,t){const n=root.querySelector("[data-status]");if(n)n.textContent=t}
const status='<p data-status role="status"></p>';
// Symptom, evidence, first diagnosis, competing explanation, action, risky alternative,
// rejection reason, verification sample, recovered, acceptance criterion, follow-up.
const cases=[
["cpu","Linux","发布后订单接口变慢","14:02  灰度组 CPU 96% · 对照组 38%\nuser 91% · iowait 1% · 流量持平\n采样中 76% 在新版优惠计算循环",
"先核对灰度版本的计算热点","先处理磁盘吞吐瓶颈","暂停扩大灰度，将少量请求切回兼容旧版做对照","重启所有实例，让 CPU 归零","用户态占用和采样指向计算路径。全量重启会失去对照，还可能引发冷启动。",
"回切后连续 15 分钟 CPU 42%，P95 从 2.6 秒降到 160 毫秒，订单成功率 99.96%，无积压。",true,"同流量下连续 10 分钟 P95 < 200 毫秒且成功率 ≥ 99.9%。","如果 CPU 回落但延迟没变，下一步看哪段调用耗时？"],
["disk","Linux","删除日志后磁盘仍满","/data 使用率 99% · 可见文件合计 28%\ninode 使用率 11% · 采集进程持有 68 GB 已删除日志",
"核对进程持有的已删除文件","优先考虑小文件耗尽 inode","确认日志已归档，按采集器手册滚动重开日志句柄","继续清理最新业务文件","目录项消失后，打开的文件仍可能占用空间。继续删文件可能丢失数据且无法关闭句柄。",
"空间使用率降到 43%，但新增日志连续 12 分钟未进入检索平台。",false,"空间使用率低于 80%，样例日志能在两分钟内检索到。","如何在下次日志轮转自动核对写入与采集？"],
["memory","Linux","报表服务周期性重启","容器限额 2 GiB · 上次退出 OOMKilled\n同等请求量下，回收后堆 450 → 880 → 1590 MiB\n新缓存没有容量上限，键数持续增加",
"对比新增缓存的存活对象和内存曲线","认定宿主机磁盘空间不足","小流量关闭新增缓存，观察堆和下游压力","一次性将所有副本内存上限提高十倍","调大上限可能挤占其它服务容量。先区分缓存增长与泄漏，再确定限额。",
"连续两个报表周期没有重启，但下游查询 P95 升到 1.4 秒。",false,"至少两个报表周期无重启，回收后堆稳定，查询 P95 < 500 毫秒。","怎样设置缓存容量并避免集中失效？"],
["sql","MySQL","订单列表查询突然变慢","慢查询耗时 3.8 秒 · 返回 20 行 · 扫描 210 万行\n新版对时间列做日期函数运算，执行计划从 range 变为 ALL\n锁等待 0",
"对比过滤条件与执行计划","按行锁冲突处理","测试同一业务时区的左闭右开时间范围，比较计划和边界结果","直接在高峰为每列都建索引","读放大与计划变化吻合。盲目加索引有写入和变更成本，也未验证日期边界。",
"同一批参数，扫描 72 行，P95 95 毫秒，跨天和空结果用例与旧版一致。",true,"同等数据量 P95 < 150 毫秒，跨日与空结果正确。","如果不同租户的数据分布差别很大，怎样补测试？"],
["lock","MySQL","库存扣减超时","等待链中 43 个事务指向同一个阻塞事务\n阻塞事务持锁 90 秒，正在等待外部 HTTP 响应\nCPU 28% · 慢请求集中在同一商品",
"检查事务边界和阻塞者","优先扩充数据库 CPU","暂停相关批任务，协同业务确认阻塞事务的安全结束方式并核账","让所有客户端无限重试扣减","等待链直接关联长事务。重试会放大争用，还要防止重复扣减。",
"等待链已解除，但对账发现 3 笔库存重复扣减。",false,"阻塞链解除、请求延迟正常，库存与订单对账无差异。","把外部调用移出事务后怎样保证补偿和幂等？"],
["replica","MySQL","支付成功后仍显示未付款","主库订单状态已支付 · 从库仍待支付\n接收线程正常 · 回放积压 48 秒\n只读请求落在从库，支付回调已成功",
"核对同一订单在主从的可见时间","判断支付渠道必然扣款失败","容量允许时把支付后的短期关键读切到主库，并排查积压","通知用户再付一次","已经有支付成功证据。重复支付引入资金风险，先保证读到最新状态。",
"关键读已正确，回放积压连续 20 分钟低于 1 秒，抽样 100 笔订单一致。",true,"连续 15 分钟积压低于 2 秒且关键订单抽样一致。","怎样限制读主流量并安全恢复读分离？"],
["redis","Redis","整点缓存延迟飙升","12:00 命中率 97% → 23% · 过期键数量突增\n数据库 QPS 翻 6 倍 · 单次缓存命令耗时稳定",
"核对热点缓存同时过期的影响","把原因锁定为缓存命令执行过慢","限速预热少量热点，合并同键回源，后续分散过期时间","清空剩余缓存再统一重建","命令自身稳定，集中失效让回源激增。继续清理会扩大受影响范围。",
"命中率回到 96%，数据库 QPS 仍是基线的 3 倍，接口仍超时。",false,"命中率超过 90%，回源低于基线的 1.2 倍且接口无异常超时。","如何区分单个热点失效与大量键同时失效？"],
["nginx","网关","发布后部分请求返回 502","同一路由约一半返回 502\nupstream B · connection refused · port 8080\nB 新版应用已就绪，实际监听 8081，A 仍监听 8080",
"检查 B 的上游端口与应用监听是否一致","先按客户端 DNS 失效处理","确认剩余容量，暂时摘除 B，核对配置后小流量加回","直接调大所有请求的读取超时","网关已收到请求且与 B 建连被拒，延长读取时间无法修正监听端口。",
"B 加回 10% 流量后 15 分钟，A 与 B 成功率分别为 99.98% 和 99.96%，无拒绝连接。",true,"两个后端连续 10 分钟成功率均超过 99.9%，拒绝连接归零。","如果改为上游读取超时，需要哪些不同的证据？"],
["docker","容器","容器正常，页面却打不开","容器状态 running · 就绪探测失败\n应用日志 listening on 127.0.0.1:8080\n容器内回环请求成功，服务网络访问容器地址被拒",
"核对应用绑定范围和服务网络","优先排查浏览器缓存","在隔离测试网络调整应用监听范围，保留原访问边界并复测","把全部容器端口直接发布到公网","回环地址仅供容器内本地访问。扩大公网暴露没有解决应用监听范围问题。",
"服务网络健康检查通过，但原来受限的外部网络也能访问管理接口。",false,"授权服务能访问，未授权网络仍被隔离，业务探测正常。","应用监听、端口映射和访问策略分别在哪一层生效？"],
["pod","Kubernetes","新副本一直 Pending","Events · FailedScheduling · 0/3 nodes available\n2 Insufficient memory · 1 node affinity mismatch\n新副本 requests 8 GiB，匹配节点可分配余量最多 5 GiB",
"核对资源请求与节点匹配条件","优先排查镜像拉取凭据","保留稳定副本，为符合亲和规则的节点池补充可用容量","把所有工作负载的内存请求调成零","调度事件发生在拉取镜像之前。绕开资源预留会让后续运行更不稳定。",
"新增副本已 Running，但 Ready 只有 1/3，入口仍报错。",false,"所有预期副本就绪，服务端点齐全且请求成功。","调度恢复后怎样区分探针失败与服务路由错误？"],
["lb","云平台","负载均衡显示后端全异常","健康检查路径 /status 连续返回 404\n新版本仅保留 /ready，受控测试返回 200\n应用真实业务请求抽样正常",
"核对探测路径与当前版本契约","认定所有实例进程已崩溃","先在测试目标组验证 /ready 的依赖检查和失败语义，再分批调整","把所有响应码都算作检查通过","404 表明收到了响应。接受所有状态会让异常后端也被送入流量。",
"全部后端健康，模拟依赖失败时测试后端被正确摘除，业务错误率低于 0.1%。",true,"健康实例正常接流量，测试异常实例能被摘除，业务错误率 < 0.2%。","怎样让新旧版本共存时的探测路径向后兼容？"],
["gpu","AI 平台","长文本请求触发显存不足","24 GiB GPU · 空载占用 16 GiB\n8 路短文本正常 · 8 路长文本达到 23.9 GiB 并出现 OOM\n单路长文本正常，模型版本未改变",
"对照并发和上下文长度造成的峰值变化","断定模型权重本身无法载入","限制同时处理的长请求总量，按长度分组压测并保留余量","无条件接收更长输入并增加并发","空载模型能运行。请求长度、并发及缓存增长都要纳入预算，还需检查峰值和碎片。",
"长短混合测试 30 分钟无 OOM，显存峰值 21 GiB，首字 P95 1.7 秒。",true,"目标流量下半小时无 OOM，显存峰值 < 22 GiB，首字 P95 < 2 秒。","限并发后队列变长，如何给出合理的等待上限？"],
["training","AI 平台","多卡训练吞吐下降","8 个进程同步训练，7 个常在等待同步\n第 6 个进程读取批次耗时从 50 毫秒升到 2 秒\n只有该节点的挂载盘出现读延迟峰值",
"核实慢进程的数据加载和存储延迟","直接认定所有 GPU 计算能力不足","保留检查点，在隔离副本用同批本地样本做对照","立即增大所有进程的批次并覆盖检查点","同步等待可能源于单个慢进程。改批次会改变训练条件，丢弃检查点还有恢复风险。",
"本地样本吞吐恢复，但切回原数据源后批次读取仍需 2 秒。",false,"真实数据源同配置连续 100 步吞吐回到基线的 95% 以上，损失无异常。","怎样控制样本顺序和缓存预热对实验的影响？"],
["limit","AI 接口","调用模型频繁收到 429","请求数 40 / 分钟，上限 60\n输入与输出合计 12 万 token / 分钟，上限 10 万\n失败重试占请求量 35%，响应给出等待时间",
"核对令牌用量与并发重试","只检查每分钟请求次数","按令牌预算排队，遵循服务端等待提示，限定重试次数与总时长","立即并行重发全部失败请求","请求数仍有余量，令牌预算已超。持续重试会加重拥塞和成本。",
"15 分钟令牌峰值 9 万，429 比例 0.05%，等待 P95 1.5 秒，无重复业务写入。",true,"连续 10 分钟 429 比例 < 0.1%，等待 P95 < 2 秒，无重复写入。","交互请求和离线任务共用配额时如何排优先级？"],
["rag","AI 应用","知识库引用了旧版政策","查询要求使用 12 月规则\n前 3 条召回均为已停用的 10 月文档\n12 月文档已上传，索引任务仍在等待",
"先验证文档入库、版本过滤和实际召回","只调整模型回复的随机程度","证据不足时暂停自动答复，补建索引后做新旧规则对照测试","强制生成一个完整答案并隐藏引用","新规则没有进入候选证据，改变采样方式无法补出缺失的文档。",
"30 条对照题均引用有效版本，10 条无依据问题均转人工，旧版没有被引用。",true,"对照集不出现旧引用，无依据问题全部转人工。","若召回正确但引用错段，下一步怎样分层定位？"]
];

function workshop(root,row){
 const [id,group,name,evidence,yes,no,fix,bad,why,observed,healthy,criteria,follow]=row;
 const labels=["定位原因","选择处置","验证恢复"];
 const steps=[
 ["先验证哪个方向？",yes,no,why.split("。")[0]+"。"],
 ["哪种操作更合适？",fix,bad,why],
 ["达到恢复标准了吗？",healthy?"符合，可以进入观察期":"未达标，继续跟踪",healthy?"未达标，继续跟踪":"符合，可以进入观察期",observed+" 验收要求为"+criteria]
 ];
 const k="case-"+id;
 let attempt=read()[k]||{};
 let phase=Number.isInteger(attempt.step)&&attempt.step>=0&&attempt.step<=3?attempt.step:0;
 let misses=Array.isArray(attempt.misses)?attempt.misses.filter(n=>[0,1,2].includes(n)).slice(0,3):[];
 let complete=!!attempt.complete;
 const persist=()=>update(k,{step:phase,misses,complete,at:Date.now()})&&remember("workshop",id,name);
 const wrap=root.querySelector("[data-work]");
 wrap.innerHTML='<a href="'+href("workshop")+'">← 全部故障</a>'+card(name,'<p>'+esc(group)+' · 模拟现场</p>'+code(evidence))+'<div data-decision></div>';
 const host=wrap.querySelector("[data-decision]");
 function show(jump){
   const passed=phase===3;
   const where=misses.map(n=>labels[n]).join("、")||"三步均一次选对";
   const report=["模拟演练 · "+name,"现场证据\n"+evidence,"排查方向\n"+yes,"处置建议\n"+fix,"选择依据\n"+why,"验收标准\n"+criteria,"处置后\n"+observed,(healthy?"进入观察期":"未恢复，继续跟踪"),"需复盘的步骤\n"+where,"面试追问\n"+follow].join("\n\n");
   let view='<div class="wj-line">'+labels.map((s,i)=>'<span class="'+(i===phase?'now':'')+'">'+(i<phase?'✓ ':i+1+' ')+s+'</span>').join("")+'</div>';
   if(passed){
     const practice={nginx:[763,"网关错误"],disk:[375,"磁盘空间"],sql:[35,"慢 SQL"]}[id];
     const next=practice?'<div class="wj-short"><a target="_blank" rel="noopener noreferrer" href="/question/'+practice[0]+'">练一道'+practice[1]+'面试题 ↗</a><a target="_blank" rel="noopener noreferrer" href="/tools?kit=incident&amp;case='+id+'">写故障复盘报告 ↗</a></div><p>新标签页打开，保留本页内容。复盘文字不会带过去。</p>':"";
     view+=card("复盘 · "+(healthy?"进入观察期":"仍需跟踪"),'<p>'+esc(why)+'</p><p>'+esc(fix)+'</p>'+code(observed)+'<p>'+esc(criteria)+'</p><p>本轮记录 · '+esc(where)+'</p><h3>面试官追问</h3><p>'+esc(follow)+'</p><label>我的复盘（仅随文件导出）<textarea rows="3" maxlength="1600" placeholder="依据是什么？如果操作无效，如何回退？"></textarea></label><div class="wj-short">'+button("export","导出复盘")+button("retry","再练一次")+a(href("workshop",cases[(cases.indexOf(row)+1)%cases.length][0]),"下一题")+'</div>'+status+next);
   }else{
     const [ask,good,wrong]=steps[phase];
     const options=(id.charCodeAt(0)+id.length+phase)%2?[wrong,good]:[good,wrong];
     const before=phase===2?'<h3>验收标准</h3><p>'+esc(criteria)+'</p>'+code(observed):phase===1?'<p>当前方向 · '+esc(yes)+'</p>':"";
     view+=card(ask,before+options.map((v,i)=>'<button class="wj-option" type="button" data-pick="'+i+'">'+esc(v)+'</button>').join("")+status+'<div data-next></div>');
   }
   host.innerHTML=view;
   if(jump){const h=host.querySelector("h2");h.tabIndex=-1;h.focus();h.scrollIntoView({block:"nearest"})}
   if(passed){
     host.querySelector("[data-act=export]").onclick=()=>download("IT智汇-复盘-"+id,report+"\n\n我的复盘\n"+host.querySelector("textarea").value);
     host.querySelector("[data-act=retry]").onclick=()=>{phase=0;misses=[];show(true);if(!persist())state(host,"本次进度无法保存。")};
     return;
   }
   const buttons=host.querySelectorAll("[data-pick]");
   for(const b of buttons)b.onclick=()=>{
     const correct=b.textContent===steps[phase][1];
     if(!correct&&!misses.includes(phase))misses.push(phase);
     b.classList.add(correct?"wj-good":"wj-wrong");
     state(host,(correct?"判断正确。":"再想一想。")+steps[phase][3]);
     if(correct){
       buttons.forEach(btn=>btn.disabled=true);
       const next=host.querySelector("[data-next]");
       next.innerHTML=button("next",phase===2?"查看复盘":"下一步 · "+labels[phase+1]);
       next.firstChild.onclick=()=>{phase++;if(phase===3)complete=true;show(true);if(!persist())state(host,"本次进度无法保存。")};
       next.firstChild.focus({preventScroll:true});
     }else if(!persist())state(host,"本次进度无法保存。"+steps[phase][3]);
   };
 }
 show(false);
 if(!remember("workshop",id,name))state(host,"本浏览器无法保存进度，仍可完成本次演练。");
}
// Each example is the same pure function that is displayed and run. No evaluation of typed code.
const projects=[
 ["faq","问答助手","基础","把高频问题交给固定知识表，无匹配项交给人工。","提问 → 规范化 → 匹配词条 → 引用或转人工",
 [" 课程有效期 ","可以退款吗"],["自激活起 30 天〔规则 A〕","转人工"],
 function answer(q){const rules={"课程有效期":"自激活起 30 天〔规则 A〕"};return Object.hasOwn(rules,q.trim())?rules[q.trim()]:"转人工"},
 "只按完整短语匹配，改写问法会漏掉。补充经过核对的同义词，保留未知问题测试。","换一版政策时怎样防止旧答案继续出现？","/ai?view=project&case=rag"],
 ["logs","日志摘要","基础","从脱敏样本统计服务端错误，给排障助手提供可核对的计数。","状态码序列 → 筛选 5xx → 计数 → 交接摘要",
 [[200,502,503,404],[204,429,200]],["2 / 4","0 / 3"],
 function count(codes){return codes.filter(n=>n>=500&&n<600).length+" / "+codes.length},
 "把 429 算进 5xx 会夸大服务端故障。另列限流数量，按时间窗与总请求数比较。","相同的 2 次错误，10 次请求与 1 万次请求该怎样解释？","/ai?view=project&case=support"],
 ["ops","运维建议助手","进阶","让建议受证据约束，只产生待核实清单。","指标 → 检查缺失项 → 判断风险 → 人工确认",
 [{cpu:96,wait:1},{cpu:96}],["对比进程热点和发布记录","补充等待指标"],
 function advise(m){if(!Number.isFinite(m.wait))return "补充等待指标";if(m.wait>20)return "检查存储等待";return m.cpu>90?"对比进程热点和发布记录":"对比历史基线"},
 "把缺失指标当成 0 会制造错误结论。先校验字段与单位，阈值只用于这组样本。","如何让模型只解释证据，并把真实操作留给值班人员？","/ai?view=project&case=agent"],
 ["rag","知识库检索与引用","进阶","用关键词检索模拟 RAG 的证据选择，验证版本与拒答路径。","问题 → 有效版本过滤 → 检索 → 附来源的答复",
 ["开票","退款"],["订单页申请〔V2〕","缺少依据"],
 function cite(q){const docs=[["开票",false,"旧入口〔V1〕"],["开票",true,"订单页申请〔V2〕"]];return docs.find(d=>d[1]&&d[0]===q)?.[2]||"缺少依据"},
 "召回旧文档会让引用看似可信。检查版本、可见范围与候选段落，再检查生成结果。","如何分开测量召回质量与回答忠实度？","/ai?view=lab&experiment=local-rag"],
 ["ticket","客服工单分派","进阶","按影响范围将模拟工单交给合适的队列，保留人工兜底。","工单 → 提取字段 → 影响分级 → 分派",
 [{affected:120,kind:"中断"},{affected:1,kind:"未知"}],["升级值班","人工复核"],
 function route(t){if(t.kind==="中断"&&t.affected>=10)return "升级值班";return t.kind==="咨询"?"常规支持":"人工复核"},
 "示例阈值只用于练习。对高风险单增加人工复核，记录漏判，避免只看总体准确率。","如何防止多次重试造成重复派单？","/ai?view=project&case=support"],
 ["monitor","模型上线监控","进阶","对照灰度与基线，在质量或延迟退化时暂停放量。","灰度样本 → 运行指标 → 对照门槛 → 放量建议",
 [{p95:850,pass:98},{p95:1400,pass:99}],["继续观察","暂停放量"],
 function gate(m){return m.p95<=1000&&m.pass>=97?"继续观察":"暂停放量"},
 "p95 使用毫秒，通过率用百分数。样本不足或业务分布不一致时应补样本，不能据此全量发布。","监控达标但用户投诉增多，如何排除评测集偏差？","/ai?view=project&case=capacity"]
];
function project(root,row){
 const [id,title,level,goal,flow,inputs,outputs,fn,issue,question,more]=row;
 const k="project-"+id,wrap=root.querySelector("[data-work]");
 let tested=[0,1].filter(i=>read()[k]?.tested?.includes(i));
 const sample="const example = "+fn.toString()+"\n"+inputs.map(x=>"console.log(example("+JSON.stringify(x)+"))").join("\n");
 wrap.innerHTML=a(href("projects"),"← 全部项目")+card(title,"<p>"+esc(goal)+"</p><p class='wj-trace'>"+esc(flow)+"</p><p>使用内置模拟数据与 JavaScript 规则。可直接运行，也可把示例保存为 .js 文件在本地用 Node.js 运行。无需模型密钥。</p>"+code(sample)+button("copy","复制代码"))+
 card("用两组样本验收",'<p>预测结果后再运行。两个样本都通过，即可完成验收。</p><div class="wj-short">'+inputs.map((x,i)=>button("run"+i,"运行样本 "+(i+1))).join("")+'</div>'+status+'<div data-test></div><progress max="2" value="'+tested.length+'"></progress> <b data-count></b>')+
 card("项目复盘",'<p>'+esc(issue)+'</p><h3>面试追问</h3><p>'+esc(question)+'</p><label>我的方案（仅随文件导出）<textarea rows="4" maxlength="2000" placeholder="写下你改变的条件、观测结果、限制与下一步。"></textarea></label><div class="wj-short">'+button("export","导出项目记录")+a(more,"延伸练习")+'</div>');
 const find=s=>wrap.querySelector(s);
 function tally(){find("[data-count]").textContent=tested.length===2?"2 / 2 · 示例验收通过":tested.length+" / 2"}
 tally();
 if(!remember("projects",id,title))state(wrap,"本浏览器无法保存进度。");
 find("[data-act=copy]").onclick=async e=>{const b=e.currentTarget;try{b.textContent=await U.copyText(sample)?"已复制":"请长按代码复制"}catch(_){b.textContent="请手动复制"}};
 for(const i of [0,1])find("[data-act=run"+i+"]").onclick=()=>{
   const out=fn(inputs[i]),ok=out===outputs[i];
   tested=union(tested,read()[k]?.tested||[]);
   if(ok&&!tested.includes(i))tested.push(i);
   find("[data-test]").innerHTML=code("输入  "+JSON.stringify(inputs[i])+"\n预期  "+outputs[i]+"\n实测  "+out);
   const saved=update(k,{tested,at:Date.now()})&&remember("projects",id,title);
   state(wrap,"样本 "+(i+1)+(ok?" 通过":" 未通过")+(saved?"":" · 本次结果无法保存"));
   find("progress").value=tested.length;tally();
 };
 find("[data-act=export]").onclick=()=>download("IT智汇-项目-"+id,["模拟项目 · "+title,goal,flow,sample,...inputs.map((x,i)=>"样本 "+(i+1)+" 预期 "+outputs[i]+(tested.includes(i)?" · 已通过":" · 未运行")),issue,question,find("textarea").value].join("\n\n"));
}

const priorities={
 devops:["cpu","disk","memory","pod","docker","lb","nginx"],dba:["sql","lock","replica","redis"],java:["lock","redis","sql","memory"],
 "llm-support":["limit","gpu","training","rag","lb"],"bigdata-support":["disk","memory","replica","sql"],
 ai:["rag","limit","gpu","training"],testing:["lb","nginx","limit"],frontend:["nginx","lb"],"ai-annotation":["rag"]
};
function sprint(root,p){
 const panel=root.querySelector("[data-work]");
 const id=p?.id||"all",k="sprint-"+id;
 const days=[1,3,7,30];
 const pending=read()[k];
 let total=days.includes(pending?.total)?pending.total:3;
 const focus=priorities[id]||["cpu","sql","nginx","pod","limit"];
 let day=0;
 const lessons=p?.stages.flatMap(t=>t[2])||[];
 const mock=p?(p.related||!p.pos?"/learn?role="+p.id+"&section=audition":"/mock?pos="+p.pos):"/mock";
 function entries(i){
   const incident=cases.find(t=>t[0]===focus[i%focus.length]);
   const lesson=lessons[i%lessons.length];
   const doc=lesson?["回顾 · "+lesson[0],"/docs/"+lesson[1]]:["选岗位，梳理知识点","/learn"];
   const drill=i%3===2&&p?.pos&&!p.related?["岗位小测","/quiz?posid="+p.pos+"&n=20"]:
     (i%2===1&&p?.lab?["岗位情景题","/learn?lab="+p.lab]:["演练 · "+incident[2],href("workshop",incident[0])]);
   const practice=["今日题单","/interview?to=today-set"],review=["复盘错题","/review"],talk=["模拟面试",mock];
   return total===1?[practice,drill,talk,review]:i===total-1?[review,practice,talk]:[doc,practice,drill,i%3===2?talk:review];
 }
 function current(){const list=read()[k]?.["d"+total];return new Set(Array.isArray(list)?list.filter(x=>Number.isInteger(x)&&x>=0&&x<total*4):[])}
 function draw(auto){
   const done=current(),indexes=Array.from({length:total},(_,i)=>i),finished=i=>entries(i).every((_,j)=>done.has(i*4+j));
   const n=indexes.filter(finished).length;
   if(auto)day=indexes.find(i=>!finished(i))??total-1;
   const tools='<div class="wj-short">'+days.map(d=>'<button class="btn" type="button" data-duration="'+d+'" aria-pressed="'+(total===d)+'">'+d+' 天</button>').join("")+'</div>';
   const select='<label>查看每日安排 <select data-day>'+indexes.map(i=>'<option value="'+i+'" '+(i===day?"selected":"")+'>第 '+(i+1)+' 天 · '+(finished(i)?"已完成":"待练习")+'</option>').join("")+'</select></label>';
   const list=entries(day).map(([title,url],j)=>'<div class="wj-task"><label><input type="checkbox" data-task="'+j+'" '+(done.has(day*4+j)?"checked":"")+'>完成</label>'+a(url,title+" →")+'</div>').join("");
   panel.innerHTML=card(p?.name||"通用面试准备",'<p>按自己的节奏推进。每项练习后手动勾选，切换周期会保留各自的进度。'+a("/learn","更换岗位")+'</p>'+tools+'<p>已完成 '+n+' / '+total+' 天</p><progress value="'+n+'" max="'+total+'"></progress>'+select+list+status+(n===total?'<p>本轮已完成。'+a(href("report"),"查看复盘建议")+'</p>':button("continue","前往未完成日")));
   function persist(){
     remember("sprint",id,total+" 天面试冲刺");
     return update(k,{...read()[k],total,["d"+total]:Array.from(done)});
   }
   for(const b of panel.querySelectorAll("[data-duration]"))b.onclick=()=>{
     const d=Number(b.dataset.duration);
     if(!update(k,{...read()[k],total:d})){state(panel,"当前浏览器无法保存计划。");return}
     total=d;remember("sprint",id,total+" 天面试冲刺");draw(true);
   };
   panel.querySelector("[data-day]").onchange=e=>{day=Number(e.target.value);draw(false)};
   for(const c of panel.querySelectorAll("[data-task]"))c.onchange=()=>{
     const idx=day*4+Number(c.dataset.task);
     done.clear();for(const prior of current())done.add(prior);
     if(c.checked)done.add(idx);else done.delete(idx);
     if(!persist()){state(panel,"无法保存，请检查本机存储。");c.checked=!c.checked;return}
     draw(false);panel.querySelector('[data-task="'+c.dataset.task+'"]').focus({preventScroll:true});
   };
   const go=panel.querySelector("[data-act=continue]");if(go)go.onclick=()=>draw(true);
 }
 draw(true);
}
// A portable, explicitly selected progress file. Never accept arbitrary storage keys,
// titles, account identifiers, links, notes, prompts, draft answers or credentials.
const progressNames=[key,"iti_attempt_v1","iti_learn_hub_v1","iti_focus_v1"];
const family="itihub-progress",lengths=[1,3,7,30];
function ownerNow(){
 const u=read("acc_user");
 return Number.isSafeInteger(u.id)?String(u.id):"guest";
}
function check(test){if(!test)throw Error("invalid")}
const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const only=(obj,names)=>check(record(obj)&&Object.keys(obj).every(k=>names.includes(k)));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const stamp=v=>int(v,0,Date.now()+86400000);
const validId=t=>/^[1-9]\d{0,7}$/.test(t);
function setOf(arr,test,max){
 check(Array.isArray(arr)&&arr.length<=max&&arr.every(test));
 return [...new Set(arr)];
}
const union=(a=[],b=[])=>[...new Set([...a,...b])].sort((x,y)=>typeof x==="number"?x-y:String(x).localeCompare(String(y)));
function validateProgress(file){
 only(file,["format","version","at","goal","practice","attempts","routes"]);
 check(file.format===family&&file.version===1&&stamp(file.at));
 const roles=LearningHub.routes.map(p=>p.id),practice={},attempts={};
 check(file.goal===""||roles.includes(file.goal));
 check(record(file.practice)&&record(file.attempts));
 const entries=Object.entries(file.practice);
 check(entries.length<=10000&&Object.keys(file.attempts).length<=24000);
 for(const [k,r] of entries){
   check(record(r));
   if(k.startsWith("case-")&&cases.some(row=>k==="case-"+row[0])){
     only(r,["step","misses","complete","at"]);
     check(stamp(r.at)&&int(r.step,0,3)&&typeof r.complete==="boolean"&&(r.step!==3||r.complete));
     practice[k]={at:r.at,step:r.step,misses:setOf(r.misses,i=>int(i,0,2),3),complete:r.complete};
   }else if(k.startsWith("project-")&&projects.some(row=>k==="project-"+row[0])){
     only(r,["tested","at"]);check(stamp(r.at));
     practice[k]={at:r.at,tested:setOf(r.tested,i=>int(i,0,1),2)};
   }else if(k.startsWith("oral-")&&validId(k.slice(5))){
     only(r,["at","review"]);check(stamp(r.at)&&typeof r.review==="boolean");
     practice[k]={at:r.at,review:r.review};
   }else if(k.startsWith("sprint-")&&[...roles,"all"].includes(k.slice(7))){
     only(r,["total",...lengths.map(n=>"d"+n)]);
     check(lengths.includes(r.total));const item={total:r.total};
     for(const days of lengths)if(Object.hasOwn(r,"d"+days)){
       item["d"+days]=setOf(r["d"+days],i=>int(i,0,days*4-1)&&(days===1||i<days*4-1),days*4);
     }
     practice[k]=item;
   }else throw Error("invalid");
 }
 for(const [k,r] of Object.entries(file.attempts)){
   check(/^[1-9]\d{0,7}:(1|case|code)$/.test(k));only(r,["passed","at","count"]);
   check(typeof r.passed==="boolean"&&int(r.count,1,1e8)&&stamp(r.at));
   attempts[k]={passed:r.passed,at:r.at,count:r.count};
 }
 only(file.routes,["done","labs"]);
 const done=setOf(file.routes.done,s=>typeof s==="string"&&roles.some(id=>[0,1,2].some(i=>s===id+":"+i)),128);
 const labs=setOf(file.routes.labs,s=>LearningHub.labIds.includes(s),128);
 return {format:family,version:1,at:file.at,goal:file.goal,practice,attempts,routes:{done,labs}};
}
function snapshotProgress(){
 const get=(n,empty)=>JSON.parse(localStorage.getItem(n)||"null")??empty;
 return validateProgress({format:family,version:1,at:Date.now(),goal:LearningHub.focusRole()?.id||"",
   practice:get(key,{}),attempts:get(progressNames[1],{}),routes:get(progressNames[2],{done:[],labs:[]})});
}
function combineProgress(local,incoming){
 const practice={...local.practice},attempts={...local.attempts};
 for(const [k,row] of Object.entries(incoming.practice)){
   const old=practice[k];
   if(!old){practice[k]=row;continue}
   const recent=row.at>old.at?row:old;
   if(k.startsWith("sprint-")){
     const p={total:old.total};
     for(const days of lengths){const field="d"+days;if(old[field]||row[field])p[field]=union(old[field],row[field])}
     practice[k]=p;
   }else if(k.startsWith("project-"))practice[k]={...recent,tested:union(old.tested,row.tested)};
   else if(k.startsWith("case-"))practice[k]={...recent,complete:old.complete||row.complete};
   else practice[k]=recent;
 }
 for(const [k,row] of Object.entries(incoming.attempts)){
   const old=attempts[k];
   attempts[k]=old?{...(row.at>old.at?row:old),count:Math.max(old.count,row.count)}:row;
 }
 return {...local,practice,attempts,routes:{done:union(local.routes.done,incoming.routes.done),labs:union(local.routes.labs,incoming.routes.labs)}};
}
function storeProgress(merged,goal){
 const values=[merged.practice,merged.attempts,merged.routes];
 if(goal)values.push({id:goal,at:Date.now()});
 const old=progressNames.map(k=>localStorage.getItem(k));
 let i=0;
 try{for(;i<values.length;i++)localStorage.setItem(progressNames[i],JSON.stringify(values[i]))}
 catch(e){
   while(i>0){--i;const name=progressNames[i];if(old[i]===null)localStorage.removeItem(name);else localStorage.setItem(name,old[i])}
   throw e;
 }
}
function transfers(root,desk){
 const host=desk.querySelector("[data-progress-file]");
 const msg=text=>{host.querySelector("[data-notice]").textContent=text};
 const preview=host.querySelector("[data-preview]");
 const input=host.querySelector("input[type=file]");
 const sign=()=>JSON.stringify([ownerNow(),...progressNames.map(k=>localStorage.getItem(k)),localStorage.getItem("iti_profile")]);
 const visible=()=>host.isConnected&&host.dataset.who===ownerNow();
 host.dataset.who=ownerNow();
 const link=host.querySelector("[data-act=link-file]");
 if(!window.showOpenFilePicker)link.hidden=true;
 const downloadFile=data=>{
   const source=JSON.stringify(data),url=URL.createObjectURL(new Blob([source],{type:"application/json"}));
   const el=document.createElement("a");el.href=url;el.download="IT智汇-实战进度-"+new Date().toISOString().slice(0,10)+".json";el.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 };
 host.querySelector("[data-act=export-progress]").onclick=()=>{
   if(!visible()){msg("账号已改变，请刷新本页。");return}
   try{downloadFile(snapshotProgress());msg("已生成进度备份文件，请妥善保管。")}
   catch(_){msg("无法读取本机进度，未导出。请检查浏览器存储。")}
 };
 host.querySelector("[data-act=import-progress]").onclick=()=>input.click();
 async function load(file,handle=null){
   preview.replaceChildren();
   if(!file)return;
   if(file.size>2*1024*1024||!file.size){msg("文件为空或超过 2 MB，未更改记录。");return}
   try{
     const stamp=sign(),source=await file.text();
     const incoming=validateProgress(JSON.parse(source));
     const local=snapshotProgress(),merged=combineProgress(local,incoming);
     if(!visible()||sign()!==stamp){msg("当前进度已变化，请重新预览。");return}
     const goal=LearningHub.routes.find(p=>p.id===incoming.goal);
     const count=d=>Object.keys(d.practice).length+Object.keys(d.attempts).length+d.routes.done.length+d.routes.labs.length;
     const names=[["case-","故障"],["project-","项目"],["oral-","口述"],["sprint-","冲刺"]];
     const items=names.map(([prefix,label])=>label+" "+Object.keys(incoming.practice).filter(k=>k.startsWith(prefix)).length);
     preview.innerHTML='<h3>合并预览</h3><p>'+esc(items.join(" · "))+' · 题目练习 '+Object.keys(incoming.attempts).length+' · 路线与情景 '+(incoming.routes.done.length+incoming.routes.labs.length)+'</p><p>本机 '+count(local)+' 条，合并后 '+count(merged)+' 条。已完成项目样本、冲刺任务和路线取并集。口述与答题结果按较近时间保留，尝试次数取较大值。相同时间保留本机。</p>'+
       (goal&&goal.id!==local.goal?'<label><input type="checkbox" data-use-goal> 同时切换本机学习方向为 '+esc(goal.name)+'，保留原备考计划</label>':"")+
       (handle?'<p>确认后，所选文件将更新为合并后的记录。两台设备使用同一个云盘文件时，请等云盘同步完再从另一台设备打开。</p>':"")+
       '<div class="wj-short">'+button("apply",handle?"确认合并并更新文件":"确认合并到本机")+button("cancel","取消")+'</div>';
     msg("已读取文件，尚未写入。");
     preview.querySelector("[data-act=cancel]").onclick=()=>{preview.replaceChildren();msg("已取消，未更改进度。")};
     const apply=preview.querySelector("[data-act=apply]");
     apply.onclick=async()=>{
       let wrote=false;
       const choice=preview.querySelector("[data-use-goal]")?.checked?goal.id:"";
       const unchanged=()=>visible()&&apply.isConnected&&stamp===sign();
       if(!unchanged()){msg("本机进度已变化，请重新选择文件。");return}
       for(const field of preview.querySelectorAll("button,input"))field.disabled=true;
       try{
         if(handle){
           const file=await handle.getFile();
           if(file.size>2*1024*1024||await file.text()!==source||!unchanged())throw Error("changed");
           const stream=await handle.createWritable();
           try{
             if(!unchanged())throw Error("changed");
             await stream.write(JSON.stringify({...merged,goal:choice||incoming.goal,at:Date.now()}));
             if(!unchanged())throw Error("changed");
             await stream.close();wrote=true;
           }catch(e){await stream.abort().catch(()=>{});throw e}
         }
         if(!unchanged())throw Error("changed");
         storeProgress(merged,choice);window.Account?.learningChanged();
         report(root,LearningHub.focusRole());
         const target=root.querySelector("[data-notice]");
         target.textContent=wrote?"本机与所选文件已合并。":"进度已合并到本机。登录后将自动同步。";
         target.scrollIntoView({block:"center"});
       }catch(_){preview.replaceChildren();msg(wrote?"文件已更新，本机未完成合并。请重新导入该文件。":"进度、文件或权限发生变化，未完成合并。请重新选择文件。")}
     };
   }catch(_){msg("文件无效、版本不兼容或存储不可用。未更改记录。")}
 }
 input.onchange=()=>{const file=input.files?.[0];input.value="";load(file)};
 link.onclick=async()=>{
   try{
     const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:"IT 智汇实战进度",accept:{"application/json":[".json"]}}]});
     await load(await handle.getFile(),handle);
   }catch(e){if(e.name!=="AbortError")msg("无法打开该文件，请使用普通导入。")}
 };
}
function transferHtml(){
 return card("跨设备同步",'<div data-progress-file><p><b>自动同步</b>　登录同一账号即可接着练。离线时先保存在本机，恢复联网后自动合并。口述自评会同步，只有主动记入题库才改变掌握或错题状态。'+a("/account","查看账号同步状态")+'</p>'+
 '<p><b>文件备份（可选）</b>　未登录时可导出，在另一台设备上导入并预览。支持文件回写的浏览器还可手动合并同一份云盘文件。</p>'+
 '<p>包含学习方向、路线、情景、故障演练、项目、冲刺、自评和题目练习进度。文件未经加密，请自行保管。无账号信息、草稿或搜索原文。</p>'+
 '<div class="wj-short">'+button("export-progress","导出实战进度")+button("import-progress","导入并预览")+button("link-file","双向合并文件")+'</div><input type="file" hidden accept=".json,application/json"><p role="status" data-notice></p><div data-preview></div></div>');
}

function report(root,p){
 const data=read(),all=read("iti_attempt_v1");
 const passed=cases.filter(r=>data["case-"+r[0]]?.complete);
 const done=projects.filter(r=>[0,1].every(i=>data["project-"+r[0]]?.tested?.includes(i)));
 const misses=[0,1,2].map(n=>cases.filter(r=>data["case-"+r[0]]?.misses?.includes(n)));
 const tries=Object.entries(all).filter(([k,r])=>/^[1-9]\d*:(1|case|code)$/.test(k)&&typeof r?.passed==="boolean").sort((a,b)=>b[1].at-a[1].at);
 const weak=tries.filter(t=>!t[1].passed);
 const path=([k])=>{const [id,lab]=k.split(":");return a("/question/"+id+"?lab="+lab,"第 "+id+" 题 · "+({"1":"动手实验",case:"案例辨析",code:"片段还原"})[lab])};
 const worst=misses.reduce((best,a)=>a.length>best.length?a:best,[]);
 const next=worst[0]||cases.find(r=>priorities[p?.id]?.includes(r[0])&&!passed.includes(r))||cases.find(r=>!passed.includes(r));
 const completed=Object.keys(data).filter(k=>/^oral-\d+$/.test(k)&&data[k]?.at);
 const oral=completed.filter(k=>data[k].review);
 const desk=root.querySelector("[data-work]");
 desk.innerHTML=card("建议下一步",'<p>'+(weak.length?"先重做最近未通过的练习。":worst.length?"从本轮出现过误判的场景再练一次。":next?"按目标岗位试一题，留下判断依据。":"试一次完整模拟面试。")+'</p><div class="wj-short">'+(weak.length?weak.slice(0,3).map(path).join(""):next?a(href("workshop",next[0]),next[2]):a("/mock","模拟面试"))+'</div>')+
 card("实战记录",'<p>故障演练 '+passed.length+' / '+cases.length+' · 项目样本验收 '+done.length+' / '+projects.length+'</p><p>各步本轮出现过误判的场景数，同一场景每步最多计一次。</p>'+misses.map((v,i)=>'<p>'+["定位原因","选择处置","验证恢复"][i]+' · '+v.length+' 个</p><progress max="'+cases.length+'" value="'+v.length+'"></progress>').join("")+
 '<p>按题号和模式统计，最近通过 '+(tries.length-weak.length)+' 项，待重练 '+weak.length+' 项。</p><p>口述已自评 '+completed.length+' 题，待巩固 '+oral.length+' 题。</p><div class="wj-short">'+oral.slice(-4).map(k=>a("/question/"+k.slice(5),"再答第 "+k.slice(5)+" 题")).join("")+'</div><div class="wj-short">'+a("/?view=study","岗位薄弱点与周报")+a("/review","错题重练")+a(href("sprint"),"继续冲刺")+'</div>')+
 transferHtml()+card("数据范围","<p>多设备同时练习时合并完成项，口述自评按较新记录保留，尝试次数取较大值。实战草稿、代码和复盘文字不上传。清除本机记录不会清空云端。</p>"+button("clear","清除本机实战记录")+status);
 transfers(root,desk);
 const clear=desk.querySelector("[data-act=clear]");
 if(ownerNow()!=="guest"){clear.replaceWith(Object.assign(document.createElement("a"),{href:"/account",textContent:"在账号页管理数据"}));return}
 clear.onclick=()=>{
   if(!window.confirm("清除实战记录、口述自评和冲刺进度？"))return;
   try{for(const name of [key,last,"iti_attempt_v1"])localStorage.removeItem(name);report(root,p)}catch(_){state(desk,"当前无法清除浏览器记录。")}
 };
}
function oral(root,q,raw,hasCard,assess){
 const k="oral-"+q.id;
 root.innerHTML='<div class="wj-short">'+button("short","开始 30 秒")+button("long","开始 2 分钟")+button("stop","结束计时")+'<b data-clock></b></div><p>口述或写下要点，不录音，草稿离开后丢弃。</p><textarea rows="3" maxlength="2000" aria-label="口述草稿"></textarea><div class="wj-short">'+button("check","对照本题解析")+'</div><div data-points></div>'+status;
 const out=root.querySelector("[data-clock]"),find=s=>root.querySelector("[data-act="+s+"]");
 let timer;
 function start(sec){
   clearInterval(timer);const end=Date.now()+sec*1000;
   const tick=()=>{
     if(!root.isConnected){clearInterval(timer);return}
     const n=Math.max(0,Math.ceil((end-Date.now())/1000));
     out.textContent=n?"剩余 "+n+" 秒":"时间到，请对照解析";
     if(!n)clearInterval(timer);
   };
   timer=setInterval(tick,250);tick();
 }
 find("short").onclick=()=>start(30);find("long").onclick=()=>start(120);
 find("stop").onclick=()=>{clearInterval(timer);out.textContent="已停止"};
 find("check").onclick=async()=>{
   const answer=raw();
   if(!answer||q._qualityPending){state(root,"参考答案还在加载，请稍后再试。");return}
   clearInterval(timer);out.textContent="自查";
   const check=find("check");
   let model=null;
   if(hasCard){
     check.disabled=true;state(root,"正在匹配本版解析…");
     try{
       const coach=await U.loadScript("ITIAnswerCoach","/js/answer-coach.js");
       model=await coach.match(q,answer);
     }catch(_){}finally{check.disabled=false}
     if(!root.isConnected||raw()!==answer)return;
   }
   const view=document.createElement("div");view.innerHTML=U.md(answer);
   const lines=[...view.querySelectorAll("p,li")].filter(x=>!x.querySelector("li")).map(x=>x.textContent.trim()).filter(x=>x.length>=6&&!/题源说明|技术参考|来源说明/.test(x));
   const evidence=lines.find((t,i)=>i&&/例如|证据|日志|验证|对比|复杂度|示例|示范|举例|比如|测量|场景|指标/.test(t))||lines[1];
   const risk=lines.find((t,i)=>i&&t!==evidence&&/误区|代价|风险|限制|注意|避免|不能|不应|不要|边界|谨防|失效/.test(t));
   const excerpt=t=>{
     if(t.length<=260)return esc(t);
     const chunks=t.match(/[^。！？]+[。！？]/g)||[];
     let out="";
     for(const sentence of chunks){if((out+sentence).length>260)break;out+=sentence}
     return out?esc(out):"段落较长，请展开下方完整解析查看。";
   };
   const body=root.querySelector("[data-points]");
   const topic=(Array.isArray(q.tags)&&q.tags.find(t=>typeof t==="string"&&t.length>1))||q.title;
   const sample=model?'<div data-oral-card><h4>30 秒 · 口述示范</h4><p>'+esc(model[0])+'</p><h4>2 分钟 · 加上证据和验证</h4><p>'+esc(model[1])+'</p><p><b>易错点</b>　'+esc(model[2])+'</p><details class="wk-sec"><summary>面试官追问 · '+esc(model[3])+'</summary><p>'+esc(model[4])+'</p></details></div>':
     '<p>原解析摘录 · 请结合下方完整答案核对上下文</p>'+[[lines[0],"30 秒 · 结论与条件"],[evidence,"2 分钟 · 补充论据"],[risk,"容易遗漏的限制"]].filter(([v])=>v).map(([v,t])=>'<h4>'+t+'</h4><p>'+excerpt(v)+'</p>').join("")+
     '<p>追问 · 关于「'+esc(topic)+'」，举一个结论不适用的场景，怎样验证？</p>';
   body.innerHTML=sample+'<fieldset><legend>对照自己的回答</legend>'+["给出了明确结论","说清了证据或具体例子","指出了限制和验证办法"].map(t=>'<label style="display:block;padding:6px"><input type="checkbox"> '+t+'</label>').join("")+
   '<b data-covered>已覆盖 0 / 3 项</b></fieldset><div class="wj-short">'+button("again","需要巩固")+button("pass","已讲清楚")+a(href("report"),"查看报告")+'</div><div data-link></div>';
   body.onchange=()=>{body.querySelector("[data-covered]").textContent="已覆盖 "+body.querySelectorAll("input:checked").length+" / 3 项"};
   for(const id of ["again","pass"])find(id).onclick=()=>{
     const retry=id==="again";
     const wrote=update(k,{review:retry,at:Date.now()});
     state(root,wrote?"自评已保存，登录后自动同步。":"当前浏览器无法保存自评。");
     const sync=body.querySelector("[data-link]");
     sync.innerHTML='<p>可选 · 同时记入题库并打卡。登录并启用账号同步后，记录可在其他设备查看。口述草稿不会上传。</p>'+button("grade",retry?"加入错题重练":"标记题库已掌握");
     const b=find("grade");
     b.onclick=async()=>{
       b.disabled=true;
       const saved=await assess(retry?"unknown":"master").catch(()=>false);
       if(!b.isConnected)return;
       b.disabled=!!saved;
       if(saved)b.textContent="已记入题库";
       state(root,saved?"题库已保存，账号同步状态请在我的账号查看。":"题库尚未保存，请稍后重试。");
     };
   };
   state(root,hasCard&&!model?"未能匹配当前版本的示范，已显示原题解析。":"");
 };
}
function mount(root,query){
 const section=query.section,title=groups[section],p=LearningHub.focusRole();
 const rows=section==="workshop"?cases:projects;
 const item=rows.find(r=>r[0]===query.item);
 const header={workshop:"先看证据，再决定如何处置。每题三步，约 3 分钟，全部为本地模拟。",projects:"6 个可运行的小例子，练习 AI 应用中的判断逻辑。所有样本在浏览器里运行。",sprint:"从今天开始，选一个周期，把复习、实战和模拟面试排到每天。",report:"查看练习记录、复盘建议和跨设备同步。"};
 document.title=(item&&["projects","workshop"].includes(section)?item[section==="projects"?1:2]+" · ":"")+title+" · IT智汇";
 root.removeAttribute("aria-live");
 root.innerHTML='<nav class="hub-crumb" aria-label="当前位置">'+a("/","首页")+' / '+a("/learn","IT 学习")+'</nav><div class="wj-title"><h1>'+title+'</h1><p>'+header[section]+'</p><p class="muted">'+LearningHub.syncHint()+'</p><nav class="wj-short" aria-label="实战导航">'+Object.entries(groups).map(([v,t])=>'<a href="'+href(v)+'" '+(v===section?'aria-current="page"':'')+'>'+t+'</a>').join("")+'</nav></div><div data-work></div>';
 root.cloudRefresh=()=>{
   if(!root.isConnected)return;
   const blocked=root.querySelector("[data-act=apply],[data-act=next],.wj-wrong")||
     Array.from(root.querySelectorAll("textarea")).some(e=>e.value)||root.contains(document.activeElement)&&document.activeElement.matches("textarea,input[type=file]");
   if(blocked){
     const work=root.querySelector("[data-work]");
     if(!work.querySelector("[data-cloud-note]")){
       const note=document.createElement("p");note.dataset.cloudNote="1";
       note.textContent="已收到其他设备的进度。保留当前作答，重新打开可查看更新。";work.prepend(note);
     }
     return;
   }
   const old=root.querySelector("[data-day]")?.value;
   if(section==="report")report(root,LearningHub.focusRole());
   else if(section==="sprint"){
     sprint(root,LearningHub.focusRole());
     const sel=root.querySelector("[data-day]");
     if(old&&sel?.options[+old]){sel.value=old;sel.dispatchEvent(new Event("change"))}
   }else mount(root,query);
 };
 if(section==="report")return report(root,p);
 if(section==="sprint")return sprint(root,p);
 const isCase=section==="workshop";
 if(item)return isCase?workshop(root,item):project(root,item);
 const data=read();
 const tile=r=>{
   const id=r[0],rec=data[(isCase?"case-":"project-")+id],label=isCase?r[2]:r[1];
   const progress=isCase?rec?.step===3?"已复盘":rec?.step?"第 "+(rec.step+1)+" 步":"开始演练":rec?.tested?.length===2?"已验收":"运行示例";
   return '<a class="wj-tile" href="'+esc(href(section,id))+'"><small>'+esc(isCase?r[1]:r[2])+'</small><b>'+esc(label)+'</b><span>'+esc(progress)+' →</span></a>';
 };
 const ordered=rows.slice();
 if(isCase&&p)ordered.sort((a,b)=>Number(!!priorities[p.id]?.includes(b[0]))-Number(!!priorities[p.id]?.includes(a[0])));
 root.querySelector("[data-work]").innerHTML=(item===undefined&&query.item?"<p>此练习暂不可用，请重新选择。</p>":"")+(isCase&&p?"<p>优先显示与 "+esc(p.name)+" 相关的场景</p>":"")+'<div class="wj-grid">'+ordered.map(tile).join("")+'</div>';
}

// Existing authenticated /me/learning practice records, one per activity URL.
// Only validated task marks enter these rows. Never serialize the page URL,
// browser storage wholesale, review text, snippets, file contents or credentials.
const prefix="practices:";
const netPath="/tools/network-toolbox",starPath="/tools/prompt-generator",customPath=starPath+"?template=";
const owns=k=>k==="practices:/tools"||k===prefix+netPath||k===prefix+starPath||typeof k==="string"&&k.startsWith(prefix+customPath)||typeof k==="string"&&/^practices:\/(?:learn(?:\?|$)|question\/)/.test(k);
const routeURL="/learn?section=practice", goalURL="/learn";
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const live=key=>localStorage.getItem(key);
const fromPrivate=d=>name=>d?.[name]??null;
// Preference rows contain only catalog ids and an enumerated aspect ratio.
const syncNames=[...progressNames,"iti_tool_pins_v1","iti_video_default_ratio_v1","iti_network_favorites_v1","iti_pt_fav_v1","iti_pt_cloud_v1"];
const netIds="addr plan convert ports speed guide timing commands logs proDiag proPlan proRef proHar".split(" ");
const ptIds="linux-performance log-diagnosis release-check code-review feature-plan api-design test-cases api-test regression network-check tls-check security-triage slow-query backup-restore schema-change beginner-roadmap mock-interview explain-topic rag-grounded json-output agent-boundary incident-report project-plan technical-doc general compare plain rewrite summary translate reply ticket postmortem decision shopping travel week move event minutes email weekly monthly notice slides resume fit introduce star salary review short wechat xiaohongshu headline series voice poster product cover scene character illustration shots camera imagevideo drama subtitle editplan excel clean trend dashboard pivot feedback lesson quiz mistakes flashcard reading practice".split(" ");
function picks(a,options){
 check(Array.isArray(a)&&a.length<=options.length&&a.every(i=>options.includes(i)));return [...new Set(a)];
}
// Only the explicit account-save button writes to this separate collection.
function savedPrompt(x){
 check(record(x)&&typeof x.id==="string"&&/^[a-f0-9]{24}$/.test(x.id)&&stamp(x.at));
 if(x.gone===true){only(x,["id","gone","at"]);return {id:x.id,at:x.at,gone:true}}
 only(x,["id","title","at","v"]);
 check(typeof x.title==="string"&&x.title.trim()&&x.title.length<=36);
 const caps={role:300,background:1500,task:1500,data:6000,rules:1800,format:1500};
 only(x.v,Object.keys(caps));
 const v={};
 for(const [k,n] of Object.entries(caps)){check(typeof x.v[k]==="string"&&x.v[k].length<=n);v[k]=x.v[k]}
 check(v.task.trim()&&Object.values(v).join("").length<=3500);
 return {id:x.id,title:x.title,v,at:x.at}
}
const allowedTools=new Set("log-redact timeline vram capacity cron ai-selector prompt-generator config-diff network-toolbox screen-recorder video-ratio html-runner json text base64 url timestamp qingjian".split(" "));
const allowedRatios=new Set(["","9:16","16:9","16:10","3:4","4:5","1:1","6:7","4:3","21:9"]);
function prefs(pins,ratio){
 check(Array.isArray(pins)&&pins.length<=allowedTools.size&&pins.every(s=>allowedTools.has(s))&&allowedRatios.has(ratio));
 return {pins:[...new Set(pins)],ratio};
}
function capture(get=live){
 const readAt=(i,d)=>JSON.parse(get(progressNames[i])||"null")??d;
 const p=validateProgress({format:family,version:1,at:0,goal:"",practice:readAt(0,{}),attempts:readAt(1,{}),routes:readAt(2,{done:[],labs:[]})});
 const focus=readAt(3,null);
 if(focus!==null){
   only(focus,["id","at"]);check(stamp(focus.at)&&(focus.id===""||LearningHub.routes.some(t=>t.id===focus.id)));
   p.focus={id:focus.id,at:focus.at};
 }
 const pins=get(syncNames[4]),ratio=get(syncNames[5]);
 if(pins!=null||ratio!=null){
   try{p.tools=prefs(JSON.parse(pins??"[]"),ratio??"")}catch{/* Invalid local preferences cannot prevent study sync. */}
 }
 for(const [i,k,ids] of [[6,"net",netIds],[7,"star",ptIds],[8,"saved",null]]){
   const raw=get(syncNames[i]);if(raw==null)continue;
   try{const v=JSON.parse(raw);p[k]=ids?picks(v,ids):v.map(savedPrompt)}catch{/* Never enqueue malformed preferences. */}
 }
 return p;
}
function asRows(p){
 const rows=new Map();
 const add=(url,marks)=>rows.set(prefix+url,{url,marks});
 for(const [id,marks] of Object.entries(p.practice)){
   const i=id.indexOf("-"),kind=id.slice(0,i),name=id.slice(i+1);
   if(kind==="oral")add("/question/"+name+"?practice=oral",marks);
   if(kind==="case")add(href("workshop",name),marks);
   if(kind==="project")add(href("projects",name),marks);
   if(kind==="sprint")add(href("sprint")+"&role="+name,marks);
 }
 for(const [id,marks] of Object.entries(p.attempts)){
   const [q,mode]=id.split(":");add("/question/"+q+"?lab="+mode,marks);
 }
 if(p.routes.done.length||p.routes.labs.length||p.explicitRoutes)add(routeURL,p.routes);
 if(p.focus)add(goalURL,p.focus);
 if(p.tools)add("/tools",p.tools);
 if(p.net)add(netPath,{ids:p.net});
 if(p.star)add(starPath,{ids:p.star});
 for(const x of p.saved||[])add(customPath+x.id,x);
 return rows;
}
function fromRows(rows){
 const p={practice:{},attempts:{},routes:{done:[],labs:[]}};
 for(const [key,row] of rows){
   only(row,["url","marks"]);check(owns(key)&&prefix+row.url===key&&record(row.marks));
   const {url,marks}=row;
   let m;
   if(url==="/tools"){only(marks,["pins","ratio"]);p.tools=prefs(marks.pins,marks.ratio)}
   else if(url===netPath||url===starPath){
     only(marks,["ids"]);p[url===netPath?"net":"star"]=picks(marks.ids,url===netPath?netIds:ptIds);
   }
   else if(url.startsWith(customPath)){
     const x=savedPrompt(marks);check(url===customPath+x.id);(p.saved??=[]).push(x);
   }
   else if(url===routeURL)p.routes=marks;
   else if(url===goalURL)p.focus=marks;
   else if((m=/^\/question\/([1-9]\d{0,7})\?practice=oral$/.exec(url)))p.practice["oral-"+m[1]]=marks;
   else if((m=/^\/question\/([1-9]\d{0,7})\?lab=(1|case|code)$/.exec(url)))p.attempts[m[1]+":"+m[2]]=marks;
   else if((m=/^\/learn\?section=(workshop|projects)&item=([a-z0-9-]+)$/.exec(url)))p.practice[(m[1]==="projects"?"project-":"case-")+m[2]]=marks;
   else if((m=/^\/learn\?section=sprint&role=([a-z0-9-]+)$/.exec(url)))p.practice["sprint-"+m[1]]=marks;
   else throw Error("unknown practice");
 }
 const values=[p.practice,p.attempts,p.routes,p.focus];
 const clean=capture(n=>JSON.stringify(values[progressNames.indexOf(n)]));
 clean.explicitRoutes=rows.has(prefix+routeURL);if(p.tools)clean.tools=p.tools;for(const k of ["net","star","saved"])if(p[k])clean[k]=p[k];
 return clean;
}
function reconcileMarks(url,local,remote,was){
 if(!remote||!local||same(local,was)||same(local,remote))return remote;
 if(same(remote,was))return local;
 const a=local.marks,b=remote.marks,c=was?.marks;
 // Three-way set merge keeps independent ticks and intentional unticks.
 const changedSet=(x=[],y=[],z=[])=>union(x,y).filter(i=>!z.includes(i)||(x.includes(i)&&y.includes(i)));
 const latest=a.at>b.at?a:b;
 let marks=latest;
 if(url==="/tools")marks=prefs(changedSet(a.pins,b.pins,c?.pins),c&&a.ratio===c.ratio?b.ratio:(!c&&!a.ratio?b.ratio:a.ratio));
 else if(url===netPath||url===starPath)marks={ids:changedSet(a.ids,b.ids,c?.ids)};
 else if(url.startsWith(customPath))marks=a.gone?a:b.gone?b:latest;
 else if(url===routeURL)marks={done:changedSet(a.done,b.done,c?.done),labs:union(a.labs,b.labs)};
 else if(url.startsWith(href("sprint")+"&")){
   marks={total:!c||c.total===a.total?b.total:a.total};
   for(const key of ["d1","d3","d7","d30"])if(a[key]||b[key])marks[key]=changedSet(a[key],b[key],c?.[key]);
 }else if(url.startsWith(href("projects")+"&"))marks={...latest,tested:union(a.tested,b.tested)};
 else if(url.startsWith(href("workshop")+"&")){
   const ahead=a.step===b.step?latest:a.step>b.step?a:b;
   marks={...ahead,misses:union(a.misses,b.misses),complete:a.complete||b.complete};
 }else if(url.startsWith("/question/")&&url.includes("?lab="))marks={...latest,count:Math.max(a.count,b.count)};
 return {url,marks};
}
const snapshotKeys=get=>syncNames.map(get);
function updatesFor(dest,origin){
 const pairs=[dest.practice,dest.attempts,dest.routes,dest.focus];
 const edits=pairs.map((x,i)=>same(x,[origin.practice,origin.attempts,origin.routes,origin.focus][i])?undefined:x===undefined?null:JSON.stringify(x));
 if(!same(dest.tools,origin.tools))edits.push(dest.tools?JSON.stringify(dest.tools.pins):null,dest.tools?.ratio??null);
 for(const [i,k] of [[6,"net"],[7,"star"],[8,"saved"]])if(!same(dest[k],origin[k]))edits[i]=dest[k]?JSON.stringify(dest[k]):null;
 return edits;
}
function mergeGuest(guest,dest){
 const before=capture(fromPrivate(dest)),a=asRows(before),b=asRows(capture(fromPrivate(guest)));
 for(const [k,v] of b)a.set(k,reconcileMarks(v.url,a.get(k),v));
 const result={...dest};
 updatesFor(fromRows(a),before).forEach((v,i)=>{if(v!==undefined)result[syncNames[i]]=v});
 return result;
}
function changes(state){
 const p=capture(),base=state.activityBase||{},diff=[];
 p.explicitRoutes=Object.hasOwn(base,prefix+routeURL)&&live(progressNames[2])!==null;
 for(const [key,value] of asRows(p))if(JSON.stringify(value)!==base[key])diff.push({key,value});
 // Missing local data is not a request to erase the other devices' records.
 return diff;
}
function stage(state,incoming){
 const baseline={...state.activityBase},remote=new Map();
 for(const [k,v] of incoming)if(owns(k)){remote.set(k,v);incoming.delete(k)}
 if(!remote.size)return null;
 const raw=snapshotKeys(live),before=capture(),rows=asRows({...before,explicitRoutes:!!baseline[prefix+routeURL]&&raw[2]!==null});
 // Normalize the whole batch before touching storage or the acknowledged cursor.
 const checked=asRows(fromRows(new Map([...remote].filter(([,v])=>v!==null))));
 for(const [k,v] of remote){
   const r=checked.get(k),prev=baseline[k]&&JSON.parse(baseline[k]);
   check(v===null||!!r);
   const text=r?JSON.stringify(r):null;
   if(state.pending?.[k]!==text){
     const next=reconcileMarks(k.slice(prefix.length),rows.get(k),r,prev);
     if(next)rows.set(k,next);else rows.delete(k);
   }
   if(r)baseline[k]=text;else delete baseline[k];
 }
 const next=fromRows(rows),edits=updatesFor(next,before);
 state.activityBase=baseline;
 return {changed:edits.some(v=>v!==undefined),apply(write){
   check(same(raw,snapshotKeys(live)));
   edits.forEach((value,i)=>{if(value!==undefined)write(syncNames[i],value)});
 }};
}
const cloud={owns,changes,stage,mergeGuest};


return {mount,oral,cloud};
})();
