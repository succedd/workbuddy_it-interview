/* Local interview exercises. Only lab 1 runs SQL. No shell, cloud calls or persistent storage. */
(function(root){
"use strict";
const pick=(key,label,values)=>({key,label,values});
const range=(key,label,start,min,max,step=1)=>({key,label,start,min,max,step});
const text=(key,label,start,rows=1)=>({key,label,start,rows});
const switcher=(key,label)=>pick(key,label,["否","是"]);
const result=(ok,note,stages,output,config,summary)=>({ok,note,stages,output,config,summary});
const labs={
1:{
 title:"左连接与零工单统计",mode:"SQLite · 内存数据库",action:"执行查询",
 brief:"客户 1 有两张待办，客户 2 只有已关闭工单，客户 3 暂无工单。输出所有客户的待办数，包括零。可给客户 3 新增待办再验证。",
 fields:[pick("join","连接方式",["INNER JOIN","LEFT JOIN"]),pick("filter","状态条件放在",["WHERE","ON"]),pick("count","统计对象",["COUNT(*)","COUNT(t.id)"]),range("extra","客户 3 的新增待办",0,0,5)],
 hint:"先看哪些客户消失，再看谁多算了一张。左表需要全部保留，右表没有匹配时 t.id 为 NULL。",
 run(v,SQL){
   const db=new SQL.Database();
   try{
     db.run("CREATE TABLE customers(id INTEGER PRIMARY KEY); CREATE TABLE tickets(id INTEGER PRIMARY KEY,customer_id INTEGER,status TEXT); INSERT INTO customers VALUES(1),(2),(3); INSERT INTO tickets VALUES(1,1,'open'),(2,1,'open'),(3,2,'closed');");
     for(let i=0;i<v.extra;i++)db.run("INSERT INTO tickets(customer_id,status) VALUES(3,'open')");
     const query=`SELECT c.id, ${v.count?"COUNT(t.id)":"COUNT(*)"} AS pending
FROM customers c
${v.join?"LEFT":"INNER"} JOIN tickets t
  ON t.customer_id = c.id
${v.filter?" AND":"WHERE"} t.status = 'open'
GROUP BY c.id ORDER BY c.id;`;
     const rows=db.exec(query)[0].values;
     const ok=JSON.stringify(rows)===JSON.stringify([[1,2],[2,0],[3,v.extra]]);
     const note=ok?"客户 2 保留下来，且待办为 0。现在更改客户 3 的待办量，可以验证查询是否仍然成立。":!v.join?"内连接去掉了无匹配记录的客户。":!v.filter?"WHERE 在连接后才筛选，关闭的工单和补出的 NULL 行都被排除。":"COUNT(*) 把外连接补出的一行也算成工单了。";
     return result(ok,note,["3 位客户",`${3+v.extra} 张工单`,`${rows.length} 位入选`,`${rows.reduce((a,r)=>a+r[1],0)} 张待办`],
       "客户 ID    待办数\n"+rows.map(r=>`   ${r[0]}          ${r[1]}`).join("\n")+`\n\n期望值：2、0、${v.extra}`,query,rows.map(r=>r.join(":")).join("  "));
   }finally{db.close()}
 }
},
2:{
 title:"MySQL 报表账号授权",mode:"权限仿真",action:"验证访问",
 brief:"仅允许来自 10.0.2.15 的报表机通过 TLS 读取 support.tickets。不可写入，也不能查看客户资料表。假设网络、密码正常且没有继承角色。",
 fields:[pick("host","账号允许的来源",["10.0.2.16","10.0.2.15"]),switcher("tls","客户端启用 TLS"),pick("table","授权范围",["support.*","support.tickets"]),pick("access","授予权限",["无","SELECT","SELECT, UPDATE"])],
 hint:"认证成功不等于有表权限。核对来源、TLS，再分别测试能否读工单、能否更新、能否读取其他表。",
 run(v){
   const user=`'report_ro'@'10.0.2.${v.host?15:16}'`,who=v.host&&v.tls;
   const sql=v.access?`GRANT ${v.access===1?"SELECT":"SELECT, UPDATE"} ON support.${v.table?"tickets":"*"} TO ${user};`:"-- 尚未授予任何表权限";
   const ok=!!who&&v.access===1&&v.table===1;
   const tests=!who?"ERROR 1045 · 认证未通过\n未进入 SQL 权限检查。":`SELECT tickets    ${v.access?"允许":"拒绝 · 1142"}\nUPDATE tickets    ${v.access===2?"允许":"拒绝"}\nSELECT customers  ${!v.table&&v.access?"允许":"拒绝"}`;
   return result(ok,!v.host?"连接来自 .15，账号只匹配 .16。":!v.tls?"账号要求 SSL，当前客户端未启用 TLS。":!v.access?"已连接，但还没有 SELECT 权限。":!v.table?"可以读工单，也能读其他表，授权范围过宽。":v.access===2?"报表账号不需要 UPDATE。":"正向和反向验证都通过。到期回收本次直接授权，并用新连接复测。",
    ["10.0.2.15",v.host?"来源匹配":"来源不符",who?"认证通过":"认证失败",ok?"仅可读工单":!who?"未检查授权":v.access?"权限过宽":"无法读取"],tests,
    `-- 每轮基于独立的测试账号，已设置 REQUIRE SSL\n${sql}\nSHOW GRANTS FOR ${user};`,who?ok?"最小权限":v.access?"授权过宽":"无权访问":"认证失败");
 }
},
3:{
 title:"从云服务器上传日志",mode:"对象存储仿真",action:"上传并校验",
 brief:"把已脱敏的 case-42.log 上传到目标云的 support/42/ 前缀，并核对对象长度。上传和读取元数据是两项不同权限。文件和账号均为虚拟样本。",
 fields:[pick("cloud","目标桶",["腾讯云 COS · logs-bj","阿里云 OSS · example-bucket"]),pick("tool","命令行工具",["ossutil 2.x","COSCLI"]),pick("auth","临时身份",["令牌已过期","仅能写入","可写入并查看元数据"]),pick("key","目标前缀",["public/","support/42/"]),pick("net","网络链路",["HTTPS 可达","出口受阻"])],
 hint:"先核对目标云和工具，再定位请求能否到达、身份是否有效、对象键是否在授权范围内。stat 失败不等于文件未上传。",
 run(v){
   const uri=(v.cloud?"oss://example-bucket/":"cos://logs-bj/")+(v.key?"support/42/":"public/")+"case-42.log",cli=v.tool?"coscli":"ossutil";
   const issue=v.cloud===v.tool?"协议不符":v.net?"连接超时":!v.auth?"过期令牌":!v.key?"前缀拒绝":v.auth===1?"校验拒绝":"";
   const wrote=!issue||issue==="校验拒绝";
   const out={"协议不符":"工具不识别当前 URI，尚未发起请求。","连接超时":"连接 443 超时。没有收到云端 HTTP 响应。","过期令牌":"403 · 临时令牌已过期，更新目标云凭证。","前缀拒绝":"403 · 对象键不在可写前缀内。","校验拒绝":"PUT 成功，但查询元数据返回 403。应单独确认读取权限，不要重复上传。"};
   return result(!issue,out[issue]||"上传及长度验证成功。相同长度不保证内容一致，实际交付还需比对同算法校验值或回读。",
    ["64 KiB",cli,wrote?"写入成功":"未写入",issue||"长度一致"],
    `${wrote?"PUT 200 · 65536 bytes":issue}\n${!issue?"HEAD 200 · Content-Length: 65536":wrote?"HEAD 403 · AccessDenied":"未执行 stat"}\n${uri}`,
    `${cli} cp ./case-42.log ${uri}\n${cli} stat ${uri}`,issue||"上传与校验成功");
 }
},
4:{
 title:"从日志定位 5xx",mode:"本机文本计算 · 三列样本",action:"运行管道",
 brief:"按路径统计 5xx 请求，去掉查询参数。注意：URL 中也可能出现 502。可修改左侧的时间、状态和路径，每行三列，空白分隔。",
 fields:[text("data","模拟访问日志","10:01 502 /pay?id=7\n10:02 200 /docs/502\n10:03 504 /pay?id=8\n10:04 500 /login",5),pick("grep","grep 匹配范围",["整行出现 5xx","第二列为 5xx"]),switcher("strip","sed 移除查询参数")],
 hint:"仅按数字搜索会误收 /docs/502。按第二列筛选，去掉 ? 后的参数再交给 awk 汇总。",
 run(v){
   const lines=v.data.split(/\r?\n/).filter(s=>s.trim());
   const rows=lines.map(l=>l.trim().split(/\s+/));
   if(!rows.length||rows.some(x=>x.length!==3||!/^[1-5][0-9]{2}$/.test(x[1])||!x[2].startsWith("/")))throw Error("每行需要三列，例如 10:03 504 /pay?id=8。");
   const hits=rows.filter((r,i)=>v.grep?/^5\d\d$/.test(r[1]):/5\d\d/.test(lines[i]));
   const tally=new Map();
   for(const row of hits){
     const k=v.strip?row[2].split("?")[0]:row[2];
     tally.set(k,(tally.get(k)||0)+1);
   }
   const bad=hits.filter(r=>!r[1].startsWith("5")).length;
   const regex=v.grep?"^[[:space:]]*[^[:space:]]+[[:space:]]+5[0-9]{2}[[:space:]]":"5[0-9]{2}";
   const out=[...tally].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${n}  ${k}`).join("\n");
   return result(!!v.grep&&!!v.strip,!v.grep?`本次误收 ${bad} 行。整行搜索还可能命中时间或路径。`:!v.strip?"同一路径的不同参数被拆开统计。":"状态码和路径已分开处理。结果是错误次数，不是错误率。",
    [`${rows.length} 行`,`${hits.length} 命中`,`${tally.size} 个路径`,`误收 ${bad} 行`],out||"没有匹配请求",
    `grep -E '${regex}' access.sample | ${v.strip?"sed -E 's/[?].*$//' | ":""}awk '{n[$3]++} END{for(p in n) print n[p],p}' | sort -nr`,`${hits.length} 条 / ${tally.size} 组`);
 }
},
5:{
 title:"精确替换第二列",mode:"本机文本计算 · awk 字段仿真",action:"预览替换",
 brief:"保留第一行表头和缺列行，仅把数据行的第二列改为 active。样本可编辑，支持空白、制表符或简单逗号分隔，不解析带引号的 CSV。",
 fields:[text("data","hosts.txt","host state port\nweb01 old 80\nweb02 old 443\nskip",5),pick("sep","输入与输出分隔",["空白 → 单空格","Tab → Tab","逗号 → 逗号"]),range("col","目标列",1,1,3),text("val","新值","active"),switcher("head","保留表头")],
 hint:"awk 的列号从 1 开始。用 NR>1 保护首行，用 NF>=2 跳过单列和空行。比较更改前后的空格。",
 run(v){
   if(!/^[a-zA-Z0-9._-]{1,24}$/.test(v.val))throw Error("替换值限 1 至 24 个英文字母、数字、点、下划线或短横线。");
   if(v.sep===2&&v.data.includes('"'))throw Error("带引号的 CSV 需要专门的 CSV 解析器。");
   const lines=v.data.split(/\r?\n/),sep=[" ","\t",","][v.sep];
   const split=s=>v.sep?s.split(sep):s.trim().split(/[ \t]+/);
   let changes=0,eligible=0;
   const output=lines.map((s,i)=>{
     const f=split(s);
     if(i===0&&v.head||!s.trim()||f.length<v.col)return s;
     eligible++;f[v.col-1]=v.val;
     const next=f.join(sep);if(next!==s)changes++;
     return next;
   });
   const valid=split(lines[0]).length>=2&&lines.slice(1).some(l=>split(l).length>=2);
   const ok=valid&&v.head===1&&v.col===2&&v.val==="active";
   const init=v.sep?`BEGIN{FS=OFS="${v.sep===1?"\\t":","}"} `:"";
   return result(ok,!valid?"没有识别到表头和有效数据，请核对分隔符。":!v.head?"首行也进入了替换范围。":v.col!==2?"当前修改了错误的字段。":!ok?"工单要求状态为 active。":"只有符合条件的行被重建，原文件保持不变。生产变更前先检查 diff。",
    [`${lines.length} 行输入`,`第 ${v.col} 列`,`${eligible} 行入选`,`${changes} 行变化`],output.join("\n"),
    `awk -v v='${v.val}' '${init}${v.head?"NR>1 && ":""}NF>=${v.col} {$${v.col}=v} 1' hosts.txt > hosts.new\ndiff -u hosts.txt hosts.new`,`${changes} 行已变化`);
 }
},
6:{
 title:"打通 K8s 外部访问",mode:"Service 链路仿真",action:"探测链路",
 brief:"客户需要通过外部负载均衡的 80 端口访问 API。Pod 标签 app=api，监听 8080，已通过就绪探针。实验集群有云负载均衡控制器，无 Ingress。",
 fields:[pick("type","Service 类型",["ClusterIP","LoadBalancer"]),pick("app","selector.app",["web","api"]),pick("port","targetPort",["80","8080"]),pick("acl","入口允许来源",["仅内网","客户测试网段"])],
 hint:"从 Pod 到 Service 再到入口分段验证。先看是否选到就绪端点，再对照应用实际监听的端口。",
 run(v){
   const app=v.app?"api":"web",port=v.port?8080:80,inside=v.app&&v.port,ok=!!(inside&&v.type&&v.acl);
   const issue=!v.app?"标签不匹配":!v.port?"目标端口错误":!v.type?"缺少外部入口":!v.acl?"来源未放行":"外部访问成功";
   return result(ok,[issue,"Pod 直连正常。",!v.app?"EndpointSlice 没有可用地址。":!v.port?"端点指向 80，但容器监听 8080。":!v.type?"ClusterIP 仅用于集群内访问。":!v.acl?"只放行获批的客户测试网段，无需开放全部来源。":"外部 80 已正确转发至 Pod 8080。"].join(" "),
    ["Pod 200",v.app?"1 个端点":"0 个端点",inside?"Service 200":"内部失败",ok?"外部 200":"外部失败"],
    `Pod 10.20.0.7:8080     200 OK\nEndpointSlice         ${v.app?"10.20.0.7:"+port:"<empty>"}\napi.demo.svc:80       ${inside?"200 OK":v.app?"连接被拒绝":"无就绪端点"}\n客户 → LB:80           ${!v.type?"未创建入口":!v.acl?"超时":!inside?"无健康后端":"200 OK"}`,
    `spec:\n  type: ${v.type?"LoadBalancer":"ClusterIP"}\n  selector: {app: ${app}}\n  ports: [{port: 80, targetPort: ${port}}]\n\n# 只读检查\nkubectl -n demo get endpointslice -l kubernetes.io/service-name=api`,issue);
 }
},
7:{
 title:"副本为什么起不来？",mode:"控制器与调度仿真",action:"模拟调谐",
 brief:"无状态 API 需要三个就绪副本，每个请求 500m CPU。两个空节点各有 1000m 可分配，命名空间还受 CPU 配额限制。要求支持滚动发布，不改变单副本资源规格。",
 fields:[pick("controller","工作负载",["DaemonSet","Deployment","Job"]),range("replicas","期望副本数 / 并发数",3,1,6),range("quota","命名空间 requests.cpu 配额（m）",1000,500,3000,500),range("capacity","每节点空闲 CPU（m）",1000,0,1000,250),switcher("ready","就绪探针通过")],
 hint:"DaemonSet 按符合条件的节点数部署；手工指定副本数要选对工作负载。先看对象是否被准入，再看调度和就绪。",
 run(v){
   const kind=["DaemonSet","Deployment","Job"][v.controller],desired=v.controller?v.replicas:2;
   const created=Math.min(desired,Math.floor(v.quota/500)),bound=Math.min(created,2*Math.floor(v.capacity/500)),ready=v.ready?bound:0;
   const issue=v.controller!==1?"控制器不适合":desired!==3?"期望数不符":created<desired?"配额不足":bound<created?"调度失败":!v.ready?"未就绪":"滚动发布条件满足";
   const ok=v.controller===1&&ready===3&&desired===3;
   const event=created<desired?"FailedCreate: exceeded quota":bound<created?"FailedScheduling: Insufficient cpu":!v.ready?"Unhealthy: readiness probe failed":"Ready";
   return result(ok,v.controller===0?"两个符合条件的节点各有一个 DaemonSet 目标，副本滑块对它无效。":v.controller===2?"Job 按完成条件结束，不用来维持常驻 API。":issue+"。"+(ok?"Deployment 通过 ReplicaSet 维持副本数，三个 Pod 均已就绪。":"比较各阶段的数量，定位第一处缺口。"),
    [`期望 ${desired}`,`已创建 ${created}`,`已调度 ${bound}`,`就绪 ${ready}`],
    `${kind} / api\n未创建 ${desired-created} · Pending ${created-bound} · 未就绪 ${bound-ready}\n${event}\nCPU 请求：${created*500}m / ${v.quota}m`,
    `kubectl -n demo get deploy,rs,ds,job,pods\nkubectl -n demo describe quota\nkubectl -n demo get events --sort-by=.metadata.creationTimestamp`,`${kind} ${ready}/${desired} · ${event.split(":")[0]}`);
 }
},
8:{
 title:"top 读屏与定位",mode:"四核主机 · 模拟采样",action:"核对诊断",
 brief:"业务响应变慢。先用三段采样观察趋势，再判断主要瓶颈并选择下一条取证命令。诊断依据是当前样本，不代表真实主机。",
 fields:[pick("sample","故障样本",["甲 · 文件任务","乙 · 计算任务","丙 · 批量导入"]),range("tick","采样序号",1,1,3),pick("sort","进程排序",["P · CPU","M · 内存"]),pick("cause","优先怀疑",["待判断","CPU 饱和","I/O 阻塞","内存压力"]),pick("cmd","下一步取证",["top -H -p 1234","iostat -xz 1 5","vmstat 1 5"])],
 hint:"load average 不是 CPU 百分比。D 状态和 wa、CPU 忙与线程、可用内存和持续换页，各自需要不同证据。",
 run(v){
   const t=v.tick-1;
   const profiles=[
    {cpu:12+t*2,wa:25+t*6,avail:4300,load:7+t,si:0,state:"D",util:1,mem:8,process:"archive",target:2,why:"仍有空闲 CPU，却有大量 D 状态任务且 wa 升高。再核对设备 await、队列和云盘限额。"},
    {cpu:91+t*3,wa:1,avail:3600,load:5+t,si:0,state:"R",util:344+t*12,mem:12,process:"worker",target:1,why:"四核上进程可超过 100%。按线程定位持续消耗 CPU 的执行单元。"},
    {cpu:27+t*3,wa:6+t,avail:320-t*110,load:3+t,si:600+t*200,state:"S",util:45,mem:78+t*4,process:"import",target:3,why:"available 持续下降且有换入。用 vmstat 看 si/so，结合容器限制和 OOM 事件验证。"}
   ];
   const p=profiles[v.sample],correct=v.cause===p.target,ok=correct&&v.cmd===p.target-1;
   const procs=[[1234,p.state,p.util,p.mem,p.process],[2271,"S",14,5,"web"],[1591,"S",3,9,"cache"]];
   procs.sort((a,b)=>b[v.sort+2]-a[v.sort+2]);
   const proc=procs.map(row=>row.map((x,i)=>String(x).padEnd([7,4,7,7,0][i])).join("")).join("\n");
   return result(ok,ok?p.why:!v.cause?"先看空闲 CPU、等待、进程状态和可用内存。":correct?"方向正确，但当前命令不能直接验证这个判断。":"判断与当前关键证据不符。切换采样对照趋势。",
    [`负载 ${p.load}`,`CPU 忙 ${p.cpu}%`,`wa ${p.wa}%`,`${p.avail} MiB 可用`],
    `top  4 vCPU  load average: ${p.load}.0, 5.1, 3.8\nCPU: ${p.cpu-5} us, 5 sy, ${p.wa} wa, ${100-p.cpu-p.wa} id\nMem: 8192 MiB   available: ${p.avail} MiB\n\nPID    S   %CPU   %MEM   COMMAND\n${proc}\n\n辅助采样：vmstat si=${p.si} KiB/s`,
    ["top -H -p 1234","iostat -xz 1 5","vmstat 1 5"][v.cmd],`样本${"甲乙丙"[v.sample]} · ${ok?"诊断通过":"待核对"}`);
 }
},
9:{
 title:"ACK 网络插件与跨节点故障",mode:"简化的 CNI 网络模型",action:"创建并探测",
 brief:"新建 ACK 测试集群，要求 Pod 获得 VPC 地址，并以 NetworkPolicy 只允许 app=web 访问 API。对照同节点、跨节点和未授权来源。切换插件表示重建实验环境。",
 fields:[pick("plugin","新集群插件",["ACK Flannel","Terway · 已启用策略"]),range("ips","交换机剩余 Pod 地址",0,0,5),switcher("eni","ENI 有可用配额"),switcher("route","跨节点链路可达"),pick("policy","API 入站策略",["放行所有","仅允许 app=web","全部拒绝"])],
 hint:"本实验 Terway 需要 1 个新地址及网卡配额。先分清没拿到 IP、只有跨节点失败，还是策略错误。Flannel 按 ACK 适配版建模。",
 run(v){
   const pod=!v.plugin||!!(v.ips&&v.eni),allow=!v.plugin||v.policy!==2,local=pod&&allow,remote=local&&v.route;
   const deny=pod&&v.plugin&&v.policy!==0;
   const ok=!!(v.plugin&&remote&&deny);
   const issue=!v.plugin?"插件不满足隔离要求":!v.ips?"交换机地址不足":!v.eni?"网卡配额不足":!allow?"合法来源被拦截":!v.route?"跨节点链路异常":!deny?"非法来源也可访问":"正反探测通过";
   const status=b=>!pod?"未运行":b?"成功":"失败";
   return result(ok,issue+"。"+(!v.plugin?"本模型的 ACK Flannel 使用独立 Pod 网段与 VPC 路由，不执行 NetworkPolicy。":!pod?"先查沙箱创建事件，再核对交换机和实例资源。":ok?"仅 web 到 API 可达；未授权探测使用同节点来源，避免把路由故障误当策略生效。":"比较同节点结果、跨节点结果及反向权限测试。"),
    [v.plugin?"Terway":"Flannel",pod?"IP 已分配":"分配失败","同节点"+status(local),"跨节点"+status(remote)],
    `Pod: ${pod?v.plugin?"10.0.2.17 (VPC)":"172.18.1.7 (Pod CIDR)":"FailedCreatePodSandBox"}\nweb → API 同节点：${status(local)}\nweb → API 跨节点：${status(remote)}\nother → API 同节点：${status(!deny)}`,
    "kubectl -n kube-system get ds,pods -o wide\nkubectl -n demo get pods -o wide\nkubectl -n demo get networkpolicy",issue);
 }
},
11:{
 title:"物理机与云主机容量预算",mode:"假设报价 · 本机计算",action:"核算方案",
 brief:"每月按 720 小时计算。业务常态 2 台，促销 60 小时需要 6 台。任意时段需能损失 1 台仍满足需求，月预算 3,600 元。假设每台处理能力相同，流量可均分。",
 fields:[range("metal","常驻物理机（台）",2,0,8),range("base","常驻 ECS（台）",0,0,8),range("peak","峰时额外 ECS（台）",0,0,8),range("hours","每月峰时（小时）",60,30,720,30)],
 hint:"先为常态和峰值分别补上 1 台容错容量。物理机按整月折旧与维保计费，弹性实例只算实际小时。试试混合方案。",
 run(v){
   const normal=v.metal+v.base,peak=normal+v.peak;
   const metal=v.metal*900,cloud=v.base*720*1.5+v.peak*v.hours*1.5,total=metal+cloud;
   const gap=Math.max(0,3-normal,7-peak),ok=!gap&&total<=3600;
   return result(ok,normal<3?"常态损失一台后容量不够。":peak<7?"峰值时的冗余不足。":total>3600?"可用性达标但超出预算，试着让弹性容量只在峰时启用。":"容量与预算均达标。实际还要验证跨故障域分布、启动时间、库存和应用能否真正横向扩展。",
    [`常态 ${normal} 台`,`峰值 ${peak} 台`,gap?`缺 ${gap} 台`:"容错达标",`${total} 元/月`],
    `物理机  ${v.metal} × 900 = ${metal} 元\n常驻云  ${v.base} × 720 × 1.5 = ${v.base*1080} 元\n弹性云  ${v.peak} × ${v.hours} × 1.5 = ${v.peak*v.hours*1.5} 元\n预算余额：${3600-total} 元\n\n损失 1 台后：\n常态 ${Math.max(0,normal-1)} / 2　峰时 ${Math.max(0,peak-1)} / 6`,
    `物理机：900 元/台月（折旧与维护）\nECS：1.5 元/台时，按量\n峰时：${v.hours} 小时/月\n不含磁盘、带宽、迁移及备份费用，不是厂商报价。`,`${normal} → ${peak} 台 · ${total} 元`);
 }
},
12:{
 title:"Kafka 积压与下游反压",mode:"离散时间仿真",action:"推进 10 秒",
 brief:"Kafka 已积压 12,000 条，每秒新增 600 条。每个有效消费任务可处理 250 条/秒，但受分区和下游写入上限约束。不能减少输入或丢弃消息，目标是清空积压并有富余容量。",
 fields:[range("part","Kafka 分区数",3,1,8),range("workers","Flink 消费并行度",2,1,8),range("sink","下游写入上限（条/秒）",500,250,2000,250)],
 hint:"单消费组内，每个分区同一时刻只分给一个消费者。比较分区数、消费任务数和下游写入上限。吞吐量必须高于 600 才能消化存量。",
 run(v,SQL,state,advance){
   const n=Math.min(v.part,v.workers),capacity=Math.min(n*250,v.sink),delta=capacity-600;
   const old=state.lag??12000,lag=advance?Math.max(0,old-delta*10):old;
   if(advance){state.lag=lag;state.seconds=(state.seconds||0)+10}
   const ok=lag===0&&delta>0;
   return result(ok,ok?"积压已清零，仍有富余吞吐。生产还需核对分区热点、重复率与最新事件时间。":delta<=0?"消费能力不足，继续推进会积压。"+(v.sink<=n*250?"下游写入限制了吞吐。":"有效并行度有限。"):`按当前配置，还需约 ${Math.ceil(lag/delta)} 秒清空积压。`,
     ["输入 600/s",`有效任务 ${n}`,`上限 ${capacity}/s`,`积压 ${lag}`],
     `模拟时间：${state.seconds||0} 秒\n上次积压：${old}\n本轮新增：${advance?6000:0}\n本轮消费：${advance?old+6000-lag:0}\n剩余积压：${lag}\n\n富余吞吐：${delta} 条/秒`,
     `有效任务 = min(${v.part} 个分区, ${v.workers} 个任务)\n吞吐上限 = min(${n} × 250, ${v.sink})\n下轮积压 = max(0, 当前积压 + (600 − ${capacity}) × 10)\n\n简化假设：分区均衡、无重平衡开销。写入成功即提交位点。`,`${state.seconds||0}s · lag ${lag}`);
 }
},
13:{
 title:"存储接口与恢复演练",mode:"场景估算 · 非产品承诺",action:"模拟恢复",
 brief:"给业务匹配访问接口，并用隔离备份恢复 120 GiB。允许最多丢失 4 小时数据（RPO），故障后 60 分钟内恢复（RTO）。演练假设准备和校验用时共 10 分钟。",
 fields:[pick("work","业务需求",["数据库 · 块设备","多机共享 · NFS","图片分发 · 对象 API"]),pick("store","生产存储",["对象存储","块存储","文件存储"]),range("backup","独立备份间隔（小时）",8,1,12),pick("tier","隔离备份所在层",["归档 · 取回等待 180 分钟","在线 · 无额外等待"]),range("rate","有效恢复速度（MiB/s）",64,16,160,16)],
 hint:"先匹配块设备、共享文件或 API 接口。备份间隔影响能丢多少，取回等待、有效吞吐和校验影响恢复多久。",
 run(v){
   const type=[1,2,0][v.work],matches=type===v.store;
   const transfer=120*1024/v.rate/60,mins=Math.ceil(10+transfer+(v.tier?0:180));
   const ok=matches&&v.backup<=4&&mins<=60;
   const issue=!matches?"选定存储不能直接提供业务要求的接口。":v.backup>4?"备份间隔太长，最坏情况下数据丢失超过 4 小时。":mins>60?"恢复时间超标，检查取回等待与传输速率。":"接口、RPO、RTO 均满足本场景。真实演练还要在隔离环境检查一致性、权限和应用可用性。";
   return result(ok,issue,["120 GiB",matches?"接口匹配":"接口不符",`RPO ${v.backup} h`,`恢复 ${mins} 分钟`],
    `备份间隔：${v.backup} 小时 / 目标 ≤ 4 小时\n取回等待：${v.tier?0:180} 分钟\n数据传输：${transfer.toFixed(1)} 分钟\n准备校验：10 分钟\n预计总计：${mins} 分钟 / 目标 ≤ 60 分钟`,
    `传输分钟 = 120 × 1024 ÷ ${v.rate} ÷ 60\n最坏数据丢失窗口 ≈ 备份间隔\n假设快照按时成功，忽略备份提交延迟。\n多副本和 RAID 不替代独立备份。`,`RPO ${v.backup}h · ${mins} 分钟`);
 }
}
};
const css=`
.cw{--line:var(--border,#d4e0e8);--ink:var(--text,#192b40);--quiet:var(--text-secondary,#516477);--paper:var(--bg-elevated,#fff);--cta:#1c57cc;--accent:#076f60;--warn:#ac471b;max-width:1060px;margin:22px auto;color:var(--ink);line-height:1.6;font-size:15px;overflow-wrap:anywhere}
[data-theme=dark] .cw{--accent:#58d4b5;--warn:#ffab73}
.cw *{box-sizing:border-box}.cw :is(h1,h2,p,pre){margin:0}
.cw :is(button,input,select,textarea){font:inherit;color:inherit;max-width:100%}
.cw :is(button,select,summary,input[type=range]){cursor:pointer}
.cw :is(button,input,select,textarea,summary):focus-visible{outline:3px solid var(--c-primary,#175fe5);outline-offset:2px}
.cw button{display:inline-flex;align-items:center;justify-content:center;background:transparent;gap:7px;min-width:34px;height:34px;border:none;border-radius:5px;color:var(--quiet);padding:0}
.cw button:hover{background:color-mix(in srgb,var(--ink) 7%,transparent)}
.cw h1{font-size:24px;line-height:1.4}.cw h2{font-size:16px;line-height:1.5}
.cw .ic{width:17px;height:17px;flex:none}
.cw-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px}
.cw-head span{font-size:13px;color:var(--quiet)}
.cw .cw-brief{margin:12px 0 18px}
.cw-flow{margin:0 0 16px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-block:1px solid var(--line);padding:18px 0}
.cw-flow div{position:relative;display:flex;align-items:center;justify-content:center;gap:9px;padding:2px 14px;min-height:45px;font-weight:600;text-align:center}
.cw-flow div+div:before{position:absolute;content:"";left:0;height:27px;width:1px;background:var(--line)}
.cw-flow .ic{width:29px;height:29px;padding:5px;border-radius:6px;color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,transparent)}
.cw-flow div:last-child .ic{color:var(--state);background:color-mix(in srgb,var(--state) 10%,transparent)}
.cw-body{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);gap:30px}
.cw-fields{display:grid;gap:10px;align-content:start}.cw-fields label{display:grid;gap:4px;font-size:14px}
.cw-fields :is(select,textarea,input[type=text]){border:1px solid var(--line);border-radius:5px;background:var(--paper);width:100%;padding:7px 9px;min-height:38px}
.cw-fields textarea{resize:vertical;font:14px/1.5 Consolas,monospace}
.cw-fields input[type=range]{accent-color:var(--accent);padding:0;width:100%;height:24px;margin:0}
.cw-fields output{float:right;color:var(--accent);font:600 16px/1.5 Consolas,monospace}
.cw .cw-run{width:100%;height:42px;color:#fff;background:var(--cta);font-weight:600;margin-top:6px}
.cw .cw-run:hover{background:#1748a8}
.cw-result{min-width:0;display:grid;gap:10px;align-content:start}
.cw-status{color:var(--state);font-size:14px}.cw .cw-output,.cw .cw-config{font:14px/1.55 Consolas,"Microsoft YaHei",monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:290px;overflow:auto;border-radius:6px;padding:14px;user-select:text}
.cw .cw-output{background:#162735;color:#ddf9eb;min-height:118px}
.cw .cw-config{background:var(--paper);border:1px solid var(--line);font-size:13px}
.cw .cw-feedback{font-size:14px;border-left:3px solid var(--state);padding-left:12px}
.cw details{font-size:14px;color:var(--quiet)}.cw summary{color:var(--accent);padding:6px 0}
.cw-history{border-top:1px solid var(--line);margin-top:18px;padding-top:14px}
.cw-history ol{padding:0;margin:6px 0;list-style:none}
.cw-history li{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding:8px 0;font-size:14px;color:var(--quiet)}
.cw-history li b{color:var(--warn)}.cw-history li[data-ok=true] b{color:var(--accent)}
.cw-history li span{margin-left:auto;text-align:right;font-size:13px}
@media(prefers-reduced-motion:no-preference){.cw-step .cw-flow div{animation:cw-show .3s ease-out both}.cw-step .cw-flow div:nth-child(2){animation-delay:.08s}.cw-step .cw-flow div:nth-child(3){animation-delay:.16s}.cw-step .cw-flow div:nth-child(4){animation-delay:.24s}@keyframes cw-show{from{opacity:.3;transform:translateY(3px)}}}
@media(max-width:760px){.cw-body{grid-template-columns:minmax(0,1fr);gap:16px}.cw h1{font-size:21px}.cw-flow{grid-template-columns:1fr 1fr;gap:6px;padding:10px 0}.cw-flow div{font-size:13px;padding:0 4px;justify-content:start;gap:6px}.cw-flow div+div:before{display:none}.cw-flow .ic{width:24px;height:24px}.cw-history li{gap:5px}.cw-history li span{text-align:left;margin:0;width:100%}.cw .cw-run{margin:0}.cw .cw-output{min-height:0}}
`;
async function mount(host,id,custom){
 const lab=custom||labs[id],{icon,esc,copyText}=root.U;
 const SQL=id===1||lab.sql?await (await root.U.loadScript("initSqlJs","/vendor/sql-asm.js"))():null;
 if(!host.isConnected)return;
 const $=s=>host.querySelector(s);
 let state={},previous=null;
 function field(f){
   const name=`name="${f.key}" aria-label="${esc(f.label)}"`;
   let input;
   if(f.values)input=`<select ${name}>${f.values.map((x,j)=>`<option value="${j}">${esc(x)}</option>`).join("")}</select>`;
   else if(f.rows)input=f.rows===1?`<input type="text" ${name} maxlength="24" value="${esc(f.start)}">`:`<textarea ${name} rows="${f.rows}" maxlength="4096" spellcheck="false">${esc(f.start)}</textarea>`;
   else input=`<input type="range" ${name} min="${f.min}" max="${f.max}" step="${f.step}" value="${f.start}">`;
   return `<label><span>${esc(f.label)}${f.max?`<output>${f.start}</output>`:""}</span>${input}</label>`;
 }
 host.classList.add("cw");
 host.innerHTML=`<style>${css}</style>
   <div class="cw-head">${host.closest("#bank-workbench")?`<h2 style="font-size:21px">${esc(lab.title)}</h2>`:`<h1>${esc(lab.title)}</h1>`}<span>${esc(lab.mode)}</span></div>
   <p class="cw-brief">${esc(lab.brief)}</p>
   <div class="cw-flow"></div>
   <div class="cw-body">
    <form class="cw-fields"><div class="cw-head"><h2>实验条件</h2><button type="reset" title="重置实验" aria-label="重置实验">${icon("refresh")}</button></div>
     ${lab.fields.map(field).join("")}
     <button type="submit" class="cw-run">${icon("play")}${lab.action}</button>
    </form>
    <div class="cw-result">
     <div class="cw-head"><h2>运行结果</h2><b role="status" class="cw-status"></b></div>
     <pre class="cw-output"></pre><p class="cw-feedback"></p>
     <div class="cw-head"><h2>${id===1||lab.sql?"执行的 SQL":custom?"推演依据":id>=11?"计算依据":"参考命令与配置"}</h2>
       <button type="button" class="cw-copy" title="复制内容" aria-label="复制内容">${icon("copy")}</button></div>
     <pre class="cw-config"></pre>
     <details><summary>排查提示</summary>${esc(lab.hint)}</details>
    </div>
   </div>
   <div class="cw-history"><h2>实验记录</h2><ol></ol></div>`;
 const form=$("form");
 function run(initial){
   const v={},changes=[];
   for(const f of lab.fields){
     const el=form.elements.namedItem(f.key);
     v[f.key]=f.rows?el.value:Number(el.value);
     if(f.max)el.closest("label").querySelector("output").textContent=el.value;
     if(previous&&v[f.key]!==previous[f.key])changes.push(f.rows?f.label+"已修改":f.label+"："+(f.values?f.values[v[f.key]]:v[f.key]));
   }
   let r;
   try{r=lab.run(v,SQL,state,!initial)}
   catch(e){
     host.style.setProperty("--state","var(--warn)");
     $(".cw-status").textContent="检查输入";$(".cw-feedback").textContent=e.message;
     $(".cw-output").textContent="未运行";$(".cw-config").textContent="";$(".cw-flow").replaceChildren();
     return;
   }
   previous=v;
   if(!initial)host.dispatchEvent(new CustomEvent("iti-attempt",{detail:{ok:r.ok}}));
   host.style.setProperty("--state",r.ok?"var(--accent)":"var(--warn)");
   host.classList.toggle("cw-step",!initial);
   $(".cw-flow").innerHTML=r.stages.map((s,j)=>`<div>${icon(["layers","filter","barChart",r.ok?"check":"alert"][j])}<span>${esc(s)}</span></div>`).join("");
   $(".cw-status").textContent=r.ok?"目标达成":"尚未达标";
   $(".cw-output").textContent=r.output;$(".cw-config").textContent=r.config;$(".cw-feedback").textContent=r.note;
   $(".cw-copy").innerHTML=icon("copy");
   const history=$(".cw-history ol");
   const description=initial?"初始条件":changes.join(" · ")||(id===12?"推进 10 秒":"相同条件复测");
   history.insertAdjacentHTML("afterbegin",`<li data-ok="${r.ok}"><b>${r.ok?"通过":"待调整"}</b>${esc(r.summary)}<span>${esc(description)}</span></li>`);
   if(history.children.length>5)history.lastElementChild.remove();
 }
 form.oninput=e=>{
   if(e.target.type==="range")e.target.closest("label").querySelector("output").textContent=e.target.value;
   $(".cw-status").textContent="上次结果 · 待运行";
 };
 form.onsubmit=e=>{e.preventDefault();run(false)};
 form.onreset=e=>{
   e.preventDefault();
   for(const f of lab.fields)form.elements.namedItem(f.key).value=f.start??0;
   state={};previous=null;
   $(".cw-history ol").replaceChildren();$("details").open=false;
   run(true);
 };
 $(".cw-copy").onclick=async()=>{
   const ok=await copyText($(".cw-config").textContent);
   $(".cw-copy").innerHTML=icon(ok?"check":"alert");
   $(".cw-copy").title=ok?"已复制":"未能复制";
 };
 run(true);
}
if(typeof module!=="undefined")module.exports=labs;
else root.CloudWorkshop={mount};
})(globalThis);
