/* Topic-specific experiments. IDs are reviewed against the published bank, never inferred at runtime. */
(function(root){
"use strict";
const byId=new Map(), labs=[];
function register(ids,lab){
 for(const id of ids){
   if(byId.has(id))throw Error("Duplicate lab: "+id);
   byId.set(id,lab);
 }
 labs.push(lab);
}
const R=(label,start,min,max,step=1)=>({label,start,min,max,step});
const P=(label,...values)=>({label,values});
const T=(label,start)=>({label,start,rows:2});
const bits=(n,w)=>(n>>>0).toString(2).padStart(w,"0").slice(-w);
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function add(ids,title,brief,fields,hint,compute,mode="参数仿真"){
 register(ids,{title,brief,fields:fields.map((f,i)=>({...f,key:"x"+i})),hint,mode,sql:mode.startsWith("SQLite"),
   action:mode.startsWith("SQLite")?"执行查询":"运行实验",
   run(v,SQL){
     const [ok,stages,output,note,config=hint]=compute(...fields.map((_,i)=>v["x"+i]),SQL);
     return {ok:!!ok,stages,output,note,config,summary:stages.at(-1)};
   }});
}
for(const [id,title,ids] of [
 [1,"左连接与零工单统计",[134,528]],[3,"对象上传与临时授权",[991,1107]],
 [4,"从日志定位 5xx",[50,371,2027]],[6,"打通 K8s 外部访问",[154,824]],
 [7,"副本调度与就绪",[54,55,56,153,158,214,226,882]],
 [8,"top 读屏与定位",[47,150,200,343,413,416,837,940,990]],
 [11,"弹性容量预算",[236,730]],[12,"Kafka 积压与反压",[80,83,246,475,590,944,1153,1481,1931]],
 [13,"存储类型与恢复预算",[207,420,1108,1109,1113]]
])register(ids,{cloud:id,title});

// Numerical questions: expose intermediate values, not just a pass/fail comparison.
add([407,408,410,2048,2211],"两行注意力权重","Q=K=单位阵，V=[[1,2],[3,4]]。还原 dk=2、不带掩码时的输出。",[
 P("缩放因子","1","1 / sqrt(2)","1 / 2"),P("注意力范围","全部","因果掩码")],
 "先算 QK^T，再缩放并逐行 softmax。掩码会把第一行的未来权重置零。",(s,m)=>{
 const z=[1,Math.SQRT1_2,.5][s],a=1/(1+Math.exp(-z)), w=m?1:a;
 const row=(x,y)=>`[${x.toFixed(6)}, ${y.toFixed(6)}]`;
 return [s===1&&!m,["QK^T = I",`对角 ${z.toFixed(3)}`,"逐行归一",`输出首项 ${(3-2*w).toFixed(4)}`],
 `权重矩阵 2x2\n${row(w,1-w)}\n${row(1-a,a)}\n输出矩阵 2x2\n${row(3-2*w,4-2*w)}\n${row(1+2*a,2+2*a)}`,"权重和均为 1。第一行的第一项是 1 和 3 的加权平均。"];
});
add([1383,1388],"流水线时空图","找出恰好用 8 拍执行 5 条指令、无停顿的流水线。",[
 R("流水段数",3,2,6),R("指令数",5,2,10),R("每次发射额外间隔（拍）",1,0,3)],
 "各段等长，一拍为 Δt。总拍数 = 段数 + (指令数 − 1) × 发射间隔。",(k,n,g)=>{
 const t=k+(n-1)*(1+g);
 return [n===5&&t===8&&!g,[`${k} 段`,`${n} 条`,`${t} 拍`,`效率 ${(100*n/t).toFixed(1)}%`],
 list(n,i=>`I${i+1}  `+"· ".repeat(i*(1+g))+list(k,j=>j+1).join(" ")).join("\n")+`\n吞吐 ${(n/t).toFixed(3)} 条/Δt\n加速比 ${(n*k/t).toFixed(3)}`,"数字为段号，点为等待。首条指令仍需走完所有段。"];
});
add([1389,1390],"Cache 地址拆分","32 位地址 0x1234，设 64 行、每块 16 B、直接映射。观察改用组相联的变化。",[
 R("总行数的 log2",5,4,10),R("块字节数的 log2",4,2,7),R("路数的 log2",1,0,3)],
 "组数 = 总行数 / 路数。偏移占低位，中间是组索引，其余是标记。",(l,b,w)=>{
 const i=l-w,x=0x1234,a=bits(x,32);
 return [l===6&&b===4&&!w,[`${2**w} 路`,`${2**i} 组`,`${2**b} B`,`标记 ${32-b-i} 位`],
 `${a.slice(0,32-b-i)} | ${a.slice(32-b-i,32-b)} | ${a.slice(-b)}\nTag = ${x>>(b+i)}\nIndex = ${(x>>b)%2**i}\nOffset = ${x%2**b}`,"总行数不变时，提高相联度会减少组索引位数。"];
});
add([1391],"Booth 有符号乘法","用 4 位补码复现 7 × (−3)，检查四次移位。",[R("被乘数 M",7,-8,7),R("乘数 Q",3,-8,7)],
 "检查 Q0 和 Q−1：10 减 M，01 加 M；随后算术右移。A 使用额外一位以容纳 −(−8)。",(m,q)=>{
 let reg=(q&15)<<1;
 const rows=list(4,i=>{
   const p=reg&3,op=p===1?1:p===2?-1:0;
   reg=(reg+op*m*32)>>1;
   return `${i+1}   ${bits(p,2)}   ${["−M","不变","+M"][op+1]}   ${bits(reg>>5,5)} ${bits(reg>>1,4)} ${reg&1}`;
 });
 return [m===7&&q===-3,[`M ${bits(m,4)}`,`Q ${bits(q,4)}`,"4 轮",`积 ${reg>>1}`],
 "轮  判据  操作   移位后 A Q Q−1\n"+rows.join("\n")+`\n结果 ${bits(reg>>1,8)} = ${reg>>1}`,"最高扩展位和末尾附加位不计入 8 位积。"];
});
add([1371,1392],"IEEE 754 位级编码","用八分之一为单位调出 −6.625，查看单精度存储。",[R("数值的八倍",-50,-128,128)],
 "非零规格化数 = (−1)^S × 2^(E−127) × (1 + 尾数小数部分)。",n=>{
 const d=new DataView(new ArrayBuffer(4));d.setFloat32(0,n/8);
 const x=d.getUint32(0),a=bits(x,32),e=(x>>>23)&255;
 return [n===-53,[`${n/8}`,`符号 ${a[0]}`,`阶码 ${e}`,`0x${x.toString(16).padStart(8,"0")}`],
 `${a[0]} | ${a.slice(1,9)} | ${a.slice(9)}\n`+(n?`${n<0?"−":""}1.${a.slice(9)}₂ × 2^${e-127}`:"正零，指数与尾数均为零"),"字段依次为 1 位符号、8 位偏置阶码和 23 位尾数。"];
});
add([1393],"海明码单错定位","用数据 1011 编码，在第 6 位注入单错并校正。",[R("四位数据（十进制）",11,0,15),R("翻转位（0 为无错）",0,0,7)],
 "从左到右编号 1 至 7；偶校验位在 1、2、4，综合征是失败校验位号之和。",(n,b)=>{
 const a=[0,0,0,n>>3,0,(n>>2)&1,(n>>1)&1,n&1],parity=k=>a.reduce((s,x,i)=>s^((i&k)?x:0),0),str=()=>a.slice(1).join("");
 for(const k of [1,2,4])a[k]=parity(k);
 const sent=str();if(b)a[b]^=1;
 const got=str(),s=parity(1)+2*parity(2)+4*parity(4);if(s)a[s]^=1;
 return [n===11&&b===6,[bits(n,4),sent,`综合征 ${bits(s,3)}`,s?`纠正位 ${s}`:"无单错"],`发送 ${sent}\n收到 ${got}\n校正 ${str()}`,"仅假设至多一位出错；此模型不能可靠地识别双错。"];
});
add([1394],"磁盘几何与线性地址","按 10000 柱面、2 个磁头、每道 500 扇区、512 B/扇区复现 5.12 GB 容量。",[
 R("磁头数",4,1,8),R("每道扇区数",500,100,1000,100),R("逻辑块号 LBA",501,0,2000)],
 "LBA = (柱面 × 磁头数 + 磁头号) × 每道扇区数 + 扇区号 − 1。",(h,s,l)=>{
 const size=h*s*512*10000;
 return [h===2&&s===500,[`${h} 磁头`,`${s} 扇区/道`,`LBA ${l}`,`${size/1e9} GB`],
 `C = ${Math.floor(l/(s*h))}\nH = ${Math.floor(l/s)%h}\nS = ${1+l%s}\n容量 ${size} B = ${(size/2**30).toFixed(3)} GiB`,"柱面和磁头从 0 起，扇区号从 1 起。现代磁盘未必公开真实几何。"];
});
add([219,418,464,624,1064,1182,1404,1455,1544,1759,2114,2116],"并发与吞吐预算","稳态下至少完成 1000 请求/秒，平均在途请求不超过 100。",[
 R("完成速率（次/秒）",1000,100,3000,100),R("平均响应时间（ms）",200,10,500,10)],
 "Little 定律：L = λ × W。使用同一边界下的平均完成速率与平均停留时间，不能拿 P99 代替。",(q,t)=>{
 const n=q*t/1000;
 return [q>=1000&&n<=100,[`${q} QPS`,`${t} ms`,"稳态",`平均在途 ${n}`],`L = ${q} × ${t/1000} = ${n}\n当前速率下的平均 RT 上限 ${(100000/q).toFixed(1)} ms`,"在途请求也包括等待，不能直接当作线程数或连接池大小。"];
});
add([1180,1410],"KV Cache 显存预算","32 层、每头 128 维、FP16。在 4 GiB 内为至少两条序列各保留 8192 个 token。",[
 R("序列数",2,1,8),R("每条 token",8192,1024,16384,1024),P("KV 头数","32","8","1")],
 "字节数 = 2 (K 和 V) × 层数 × KV 头数 × 头维度 × 每元素字节 × token × 序列数。",(n,t,h)=>{
 const heads=[32,8,1][h],size=2*32*heads*128*2*t/2**30;
 return [n>=2&&t>=8192&&size*n<=4,[`${n} 条`,`${heads} 头`,`${t} token`,`${size*n} GiB`],`单条 ${size} GiB\n总量 ${n*size} GiB\n预算余量 ${4-n*size} GiB`,"这里只算满长 KV，不含权重、激活或分配碎片。KV 头数由模型结构决定。"];
});
add([2325],"I²C 上拉选型","3.3 V、400 kHz，灌电流 3 mA 时 VOL 至多 0.4 V。为 150 pF 总线选一个上升时间不超过 300 ns 的上拉。",[
 R("电阻（Ω）",4700,500,5600,100),R("电容（pF）",150,50,450,10)],
 "Rmin = (3.3 − 0.4) / 0.003；Rmax = 300 ns / (0.8473 × C)。",(r,c)=>{
 const tr=.0008473*r*c,i=2900/r;
 return [c===150&&tr<=300&&i<=3,[`${r} Ω`,`${c} pF`,`${i.toFixed(2)} mA`,`${tr.toFixed(1)} ns`],
 `理论下限 966.67 Ω\n理论上限 ${(300/.0008473/c).toFixed(2)} Ω\n上升时间 ${tr.toFixed(2)} ns`,i>3?"电流过大，低电平无保证。":tr>300?"上升沿过慢，减小电阻或电容。":"还需计入公差并用示波器验证 30% 至 70% 上升时间。"];
});
function query(SQL,ddl,sql){
 const db=new SQL.Database();
 try{
   db.run(ddl);
   const rows=q=>db.exec(q)[0].values;
   const plan=rows("EXPLAIN QUERY PLAN "+sql).map(row=>row.at(-1)).join("\n");
   const data=rows(sql);
   return {plan,data,output:data.map(r=>r.join("  |  ")).join("\n")+"\n\n"+plan};
 }finally{db.close()}
}
const orders="CREATE TABLE orders(id INTEGER PRIMARY KEY, uid INT, ts INT, amount INT); INSERT INTO orders VALUES (1,1,1,50),(2,2,1,35),(3,2,2,30),(4,1,3,40),(5,1,3,45),(6,2,4,60),(7,2,4,35),(8,1,4,90);";
add([31,276,723,773,1106,1790,2100,2161],
 "联合索引与回表","按用户和时间筛选订单金额。让计划既有 SEARCH 又有 COVERING，不需读原表。",[
 P("索引列","无索引","uid, ts","uid, ts, amount","ts, uid"),P("用户条件","uid + 0 = 1","uid = 1")],
 "先看能否按首列定位，再看索引是否包含查询所需的列。这里只执行 SQLite，不等同于其他数据库的优化器。",(i,f,SQL)=>{
 const idx=i?`CREATE INDEX ix ON orders(${["","uid,ts","uid,ts,amount","ts,uid"][i]});`:"";
 const sql=`SELECT amount FROM orders WHERE uid${f?"":" + 0"} = 1 AND ts >= 3 ORDER BY ts;`;
 const {plan,output,data}=query(SQL,orders+idx,sql),search=plan.includes("SEARCH"),cover=plan.includes("COVERING");
 return [cover&&search,["8 条订单",search?"定位":"扫描",`${data.length} 行`,cover?"覆盖":"访问原表"],output,
 "SCAN 也可能扫的是索引；覆盖和选择性是两个独立问题。","\n"+idx+"\nEXPLAIN QUERY PLAN "+sql];
},"SQLite · 内存数据库");
add([529,1612],"每个用户最近三单","两名用户各有四笔订单，时间相同时订单号较大者更新。每人保留最近三笔。",[
 P("窗口","全表","按 uid 分区"),P("排名","RANK 按时间","ROW_NUMBER 按时间和订单号"),R("排名上限",3,1,4)],
 "RANK 在并列处可能产生空档。每人固定三条，需要分区和唯一的排序规则。",(p,r,n,SQL)=>{
 const sql=`WITH ranked AS (SELECT uid,id,ts, ${r?"ROW_NUMBER":"RANK"}() OVER (${p?"PARTITION BY uid ":""}ORDER BY ts DESC${r?",id DESC":""}) AS rn FROM orders)\nSELECT uid,id,ts,rn FROM ranked WHERE rn <= ${n} ORDER BY uid,rn,id DESC;`;
 const {data}=query(SQL,orders,sql);
 return [p&&r&&n===3,["8 笔订单",p?"分区":"全表",r?"独立序号":"允许并列",`返回 ${data.length} 行`],"用户 | 订单 | 时间 | 排名\n"+data.map(row=>row.join("    |    ")).join("\n"),"对照用户 1 的 4、5 号订单和用户 2 的 6、7 号订单。",sql];
},"SQLite · 内存数据库");
add([132,247,524,645,896,897,1118,1344,1345,1609,2098],"事务快照时间线","事务 A 连读两次。期间 B 修改余额并提交。保留 B 的写入，让 A 第二次正常读到旧值。",[
 P("A 普通读","每语句新快照（RC）","复用快照（RR）"),R("B 增加金额",20,10,100,10),P("B 结束方式","提交","回滚")],
 "采用 InnoDB 普通一致性读模型；不涉及锁定读、自己的写入或 DDL。",(rr,x,abort)=>{
 const end=abort?100:100+x,second=rr?100:end;
 return [rr&&!abort,["A 读 100",`B 写 ${100+x}`,abort?"回滚":"提交",`A 再读 ${second}`],`t1 A: SELECT → 100\nt2 B: UPDATE → ${100+x}\nt3 B: ${abort?"ROLLBACK":"COMMIT"}\nt4 A: SELECT → ${second}\nt5 新事务 → ${end}`,"快照决定可见性，A 读到旧值不代表 B 的更新丢失。"];
});
add([143,670,671,1224,1225,1226,1227,1228,1289,1613],"主从延迟与读后写","刚刚提交订单，新页面必须读到它。主库读耗时 25 ms，从库读耗时 5 ms，总耗时不能超过 60 ms。",[
 R("复制延迟（ms）",150,10,300,10),P("读策略","立即读副本","等待副本追平","直接读主库")],
 "本例副本在一次性回放后可见，等待位点可以保证读到刚才的写，但要算入等待成本。",(d,s)=>{
 const t=[5,d+5,25][s],fresh=s!==0;
 return [fresh&&t<=60,["提交 v2",`延迟 ${d} ms`,fresh?"读到 v2":"读到 v1",`耗时 ${t} ms`],`t=0 主库 v2，副本 v1\nt=${d} ms 副本 v2\n取快照时刻 ${s===1?d:0} ms`,fresh?"读主会增加主库压力；等待需设置超时与降级。":"副本取快照时尚未追平。"];
});
add([383,388,446,725,1402,1403,1435,1793,2022],"副本与多数派","五节点中两个不可达。让读写都能完成，并保证任意读集合和写集合有交集、两个写集合也有交集。",[
 R("写确认 W",2,1,5),R("读确认 R",2,1,5)],
 "N=5。最小读写交集为 max(0,R+W−N)，写写交集同理。这是集合模型，不是完整的共识协议。",(w,r)=>{
 const rw=Math.max(0,r+w-5),ww=Math.max(0,2*w-5),ok=Math.max(w,r)<=3;
 return [ok&&rw&&ww,["在线 3/5",`W=${w}`,`R=${r}`,ok?"可响应":"等待超时"],`最小读写交集 ${rw}\n最小写写交集 ${ww}\n可容忍不可达 ${5-Math.max(w,r)} 个`,"有交集本身不保证线性一致性，仍要处理版本、冲突及协议时序。"];
});
add([36,370,926,1614,2146],"锁等待图","两个线程都要更新两条记录。避免死锁，且不能超时退出。",[P("线程 A","先锁 1","先锁 2"),P("线程 B","先锁 2","先锁 1")],
 "资源按统一顺序获取，可以破坏环路等待条件。假设两个线程交替取得第一把锁。",(a,b)=>{
 const x=a+1,y=2-b;
 return [x===y,[`A 请求 ${x}`,`B 请求 ${y}`,x===y?"单向等待":"形成环",x===y?"完成":"死锁"],
 x===y?`B 等 A 释放 ${x}\nA 取得 ${3-x}，提交\nB 取得 ${x} 和 ${3-x}，提交`:`A 占 ${x} 等 ${y} → B\nB 占 ${y} 等 ${x} → A`,"统一顺序能解决这个双锁案例，不能代替生产环境的超时与回滚。"];
});
add([141,527,582,583,584,585,586,895,908],"租约过期与迟到写","A 暂停后恢复，B 已在租约到期时接手并写入。阻止 A 覆盖 B 的新值。",[
 R("A 暂停时长（秒）",9,1,15),R("租约（秒）",5,2,10),P("资源端约束","直接写入","仅解锁时验持有者","拒绝旧代次写入")],
 "所有权检查能防误删他人的锁。要拦截过期持有者的写入，资源端还要校验单调递增的 fencing token。",(pause,ttl,guard)=>{
 const late=pause>ttl,block=late&&guard===2;
 const events=[`t=${ttl} B 获锁并写 v2`,`t=${pause} A 恢复`];
 if(!late)events.reverse();
 return [block,["A 代次 1",`租约 ${ttl}s`,`恢复 ${pause}s`,block?"拒绝旧写":late?"发生覆盖":"未复现"],
 `t=0 A 获锁\n${events.join("\n")}\n最终 ${late&&!block?"v1":"v2"}`,late?"按时间排序观察写入，不能只看解锁结果。":"让暂停严格超过租约以复现迟到写入。"];
});
add([44,579,910,1202,1203,1350],"缓存双写竞争","数据库由 v1 更新为 v2，让并发读者无法在更新后留下旧缓存。",[
 P("写路径","先删缓存，再写库","先写库，再删缓存"),P("旧请求回填时刻","更新前","写库与删缓存都完成后"),P("回填保护","无","对比最新版本再原子回填")],
 "旧读者已取到 v1。假定版本栅栏与数据库提交同步推进；现实中需要可靠的版本来源。",(dbFirst,late,guard)=>{
 const ops=["读者持有 v1"],steps=dbFirst?["写库","删缓存"]:["删缓存","写库"];
 let db=1,c=1;
 steps.splice(late?2:1,0,"尝试回填");
 for(const step of steps){
   if(step==="写库")db=2;else if(step==="删缓存")c=0;else if(!guard||db===1)c=1;
   ops.push(`${step} → 库 v${db}，缓存 ${c?"v"+c:"空"}`);
 }
 return [late&&!c,["v1",steps[0],steps[1],c?"残留旧值":"下次回源"],ops.join("\n"),"目标包含迟到回填。仅调整两次写操作的顺序无法排除所有并发时序。"];
});
add([578,907,1197,1198,1199,1200,1201],"缓存失效洪峰","100 个热点键各有 20 个并发读，另有 50 个重复无效请求。将单秒回源峰值压到 20 次以内。",[
 R("失效均匀摊开（秒）",1,1,10),P("同键回源","全部查询","合并为一次"),P("无效键","每次回源","预先过滤已知无效键")],
 "每秒到期的键数上界为 ceil(100 / 秒数)。假设无效请求都在第一秒到达、合并按键生效。",(s,m,f)=>{
 const series=list(s,i=>(Math.floor(100/s)+(i<100%s?1:0))*(m?1:20)+(!i&&!f?50:0)),peak=Math.max(...series);
 return [peak<=20,["100 键",`${s}s 窗口`,m?"合并":"并发",`峰值 ${peak}/s`],"每秒回源\n"+series.join(" → "),"错峰针对雪崩，同键合并针对击穿，过滤不存在的键针对穿透。"];
});
add([580,767,1351,1364],"页面置换轨迹","不改变访问序列 A B A C A B，使用两个槽位实现至少两次命中。",[
 T("访问序列（空格分隔）","A B A C A B"),P("淘汰策略","FIFO","LRU"),R("槽位",2,1,6)],
 "左侧为下一次淘汰对象。FIFO 命中不改变次序，LRU 命中会移到最右端。",(s,lru,n)=>{
 const seq=s.trim().split(/\s+/);if(!s.trim()||seq.length>30||seq.some(x=>x.length>8))throw Error("输入 1 至 30 个键，每个最多 8 个字符。");
 let hits=0;const a=[];
 const trace=seq.map(x=>{
   const i=a.indexOf(x);
   if(i>=0){hits++;if(lru)a.push(...a.splice(i,1))}
   else{if(a.length===n)a.shift();a.push(x)}
   return `${x}  ${i>=0?"命中":"缺失"}   [ ${a.join(" ")} ]`;
 });
 return [seq.join("")==="ABACAB"&&seq.length===6&&n===2&&hits>=2,[`${seq.length} 次`,`${n} 槽`,`${hits} 命中`,`${(hits*100/seq.length).toFixed(1)}%`],trace.join("\n"),"换一组序列可反查：LRU 并不保证对每种访问模式都优于 FIFO。"];
});
add([46,627,890,1062,1230,1232,1233,1234,2017,2085],"令牌桶限流","请求按秒到达 8、2、4、9、2。累计放行至少 20 次，任一秒不得放行超过 6 次。",[
 R("桶容量",10,1,12),R("每秒补充",2,1,8)],"初始满桶。每秒先补充至容量上限，再扣除获准请求的令牌。",(cap,rate)=>{
 let tokens=cap,total=0,max=0;
 const rows=[8,2,4,9,2].map((x,i)=>{
   const avail=Math.min(tokens+rate,cap),n=Math.min(x,avail);
   total+=n;tokens=avail-n;max=Math.max(max,n);
   return `${i+1}    ${x}    ${avail}    ${n}    ${tokens}`;
 });
 return [total>=20&&max<=6,[`容量 ${cap}`,`补充 ${rate}`,`峰值 ${max}`,`放行 ${total}/25`],"秒  请求  可用  通过  剩余\n"+rows.join("\n"),"桶容量约束瞬时突发，补充速率约束长期均值。此处按整秒、批量到达模拟。"];
});
add([81,448,893,997,1149,1262,1281,1906],"消费中断与重投","同一订单遭遇一次进程崩溃。切换两个故障点，保证最终只入账一次。",[
 P("位点提交","先提交再入账","先入账再提交"),P("入账事务","直接累加","订单唯一键与入账原子提交"),P("本次崩溃点","第一步之后","执行前")],
 "订单金额 100 元。位点未提交时重启会重投；假设唯一键和副作用在同一事务中。",(after,dedupe,early)=>{
 const committed=!early&&!after,paid=!early&&after;
 const count=Number(paid)+Number(!committed&&!(dedupe&&paid));
 return [after&&dedupe,[early?"执行前中断":"一步后中断",committed?"已提交":"待提交",committed?"不重投":"重投",`入账 ${100*count} 元`],
 `中断前入账 ${paid?100:0} 元\n重启后入账 ${(count-Number(paid))*100} 元\n若在第一步后崩溃：${!after?"漏账":dedupe?"正确":"重复入账"}`,"当前路径碰巧正确不等于策略正确。还要验证第一步完成后中断的情况。"];
});
add([106,643,934,1019,1307,1354,1634,2007,2123,2308],"工作池与有界队列","20 个任务同时到达，每个耗时 100 ms。下游最多支持 5 并发，要求零拒绝且 400 ms 内完成。",[
 R("固定工作线程",3,1,10),R("等待队列容量",10,0,20)],"无额外开销时，完成时间 = ceil(接收任务数 / 线程数) × 100 ms。队列不包含正在运行的任务。",(w,q)=>{
 const n=Math.min(20,w+q),waves=Math.ceil(n/w);
 return [n===20&&waves<=4&&w<=5,[`${w} 并发`,`排队 ${n-w}`,`拒绝 ${20-n}`,`耗时 ${waves*100} ms`],list(waves,i=>`${(i+1)*100} ms  完成 ${Math.min(n,(i+1)*w)}/${n}`).join("\n"),w>5?"下游已超限，理论耗时不再可靠。":"加长队列能降低拒绝，但不能提高稳态吞吐。"];
});
add([450,1065,1072,1229,1231,1282,1557,1642,2086,2309],"故障重试放大","100 个请求经过两层服务，末端持续失败。保留一次重试，末端总尝试不超过 200 次，单请求等待不超过 250 ms。",[
 R("入口额外重试",2,0,3),R("中间层额外重试",2,0,3),P("故障策略","全部尝试","首次失败后直接熔断")],
 "最坏尝试数为各层 (1 + 重试次数) 的乘积。假设每次失败耗时 100 ms，无退避；熔断模型只允许首个探测请求。",(a,b,open)=>{
 const n=(a+1)*(b+1),calls=open?1:100*n;
 return [!open&&n===2,["入口 100",`放大 ${n} 倍`,open?"已熔断":"未熔断",`${calls} 次`],`末端总尝试 ${calls}\n最慢请求 ${open?100:n*100} ms\n成功 0`,"重试不能修复持续故障。真实服务还应考虑幂等性、总截止时间和抖动退避。"];
});
add([341,342,346,438,439,1080,1207,1208,1209,2030],"持续告警时间线","CPU 每分钟采样一次，阈值 80%。忽略开头短峰，在第 8 分钟首次告警。",[
 R("严格大于（%）",80,70,95),R("持续时间（分钟）",0,0,6)],
 "条件首次满足时进入 pending，经过 for 指定的完整时间后 firing。一旦条件不成立就清零。",(limit,hold)=>{
 let start=null,first=null;
 const rows=[90,91,55,81,82,86,88,89,90,70].map((x,i)=>{
   start=x>limit?(start??i):null;
   const fire=start!==null&&i-start>=hold;
   if(fire)first??=i;
   return `t=${i}   ${x}%   ${fire?"firing":start===null?"inactive":"pending"}`;
 });
 return [limit===80&&first===8,[`${limit}%`,`for ${hold}m`,"10 个采样",first===null?"未触发":`首报 t=${first}`],rows.join("\n"),"连续六个采样点之间才有五个完整的分钟间隔。",`expr: cpu_usage_percent > ${limit}\nfor: ${hold}m\n# 假定已有按实例聚合的百分数指标`];
});
add([48,374],"文件权限与八进制","让所有用户都能读取和执行脚本，只有所有者能写。",["所有者","所属组","其他用户"].map(x=>R(x,6,0,7)),
 "r=4、w=2、x=1，三类权限分别相加。仅模拟普通文件的传统模式位。",(...args)=>{
 const d=args.slice(0,3),oct=d.join(""),perm=d.map(n=>[4,2,1].map((b,i)=>n&b?"rwx"[i]:"-").join(""));
 return [oct==="755",[...perm,`模式 ${oct}`],`-`+perm.join("")+`  ops  team  run.sh\nchmod ${oct} run.sh`,"不考虑 ACL、特权、挂载选项与父目录权限。"];
});
add([202,230,344,375,376,748,1139,1628,2129,2130,2131],"明明有空间却写不进去","三组文件系统快照中，选出 inode 耗尽的现场并缓解故障。",[
 P("快照","A","B","C"),P("处置","扩展数据块容量","归档已确认可合并的小文件","让服务重新打开已轮转日志")],
 "df -h 看块空间，df -i 看 inode，du 统计可遍历的文件。已删除但仍被打开的文件也占空间。",(i,s)=>{
 const blk=[100,45,100][i],ino=[30,100,40][i],fixed=i===s;
 return [i===1&&fixed,[`快照 ${"ABC"[i]}`,`块 ${blk}%`,`inode ${ino}%`,fixed?"恢复写入":"仍失败"],
 `处置前 /data\ndf -h   ${blk} / 100 GiB\ndf -i   ${ino} / 100 万\ndu -s   ${[100,45,34][i]} GiB\n打开的已删文件 ${[0,0,66][i]} GiB`,
 ["普通块耗尽。","大量小文件消耗了 inode，单纯加数据块无效。","进程仍持有日志文件描述符。"][i]+"本例扩容只增加数据块。"];
});
add([2331],"K8s 节点碎片","一个 Pod 申请 4 核，三个节点共剩 6 核。不能减少申请，也不能增加总容量。",[
 R("从节点 B 迁出至 A 的负载（核）",0,0,2),R("从节点 B 迁出至 C 的负载（核）",0,0,2),P("节点 B","可调度","禁止调度")],
 "节点空闲量按 allocatable 减去已分配 requests 计算。一个 Pod 不会拼接多个节点的 CPU。假定迁移对象可拆分。",(a,c,off)=>{
 const b=2+a+c,ok=b>=4&&!off;
 return [ok,[`A 余 ${2-a}`,`B 余 ${b}`,`C 余 ${2-c}`,ok?"已绑定 B":"Pending"],`A ${2-a} 核\nB ${b} 核 ${off?"SchedulingDisabled":""}\nC ${2-c} 核\n${ok?"Scheduled → B":"FailedScheduling：没有可用节点能满足 4 核请求"}`,"还需要独立核对内存、污点、亲和性和卷的约束。"];
});
add([57,208,381,883,887],"启动探针与重启循环","应用启动需 45 秒，每 5 秒探测一次，从第 0 秒开始。不能过早接流量，也不能在启动完成前重启。",[
 R("启动探针连续失败上限",3,1,15),P("就绪条件","仅进程存活","依赖就绪后才通过")],
 "startupProbe 成功前，readinessProbe 和 livenessProbe 都不运行。此处进程在 45 s 可响应，依赖在 55 s 才就绪。",(n,r)=>{
 const ready=n>9;
 return [ready&&r,["启动",`容忍 ${n-1} 次`,ready?"45s 启动":"提前重启",ready?`接流 ${r?55:45}s`:"未接流"],
 list(Math.min(n,9),i=>`t=${i*5}s  startup 失败 ${i+1}`).join("\n")+(ready?`\nt=45s  startup 成功\nt=${r?55:45}s  Ready`:"\n达到阈值，重启容器"),"重启与摘流不是同一件事。此处只模拟首轮启动，不含退避时间。"];
});
add([59,156,307,731,822,1063,1067,1145,1148,1283,1559,1752,1826,1979,1982,2139],"灰度发布与止损","旧版错误率 0.2%，新版 8%。在总错误率不超过 1% 的前提下，用至少 500 次新请求发现异常并停止扩量。",[
 R("一万次请求的灰度百分比",30,1,50),P("停止条件","全站错误率 > 1%","新版错误率 > 1%","不检查")],
 "按流量加权计算整体错误率。小流量的新版本故障容易被旧版本的成功请求稀释。",(p,gate)=>{
 const rate=.2+.078*p,stop=gate===1||(!gate&&rate>1);
 return [p>=5&&rate<=1&&stop,[`灰度 ${p}%`,`新请求 ${100*p}`,`错误 ${rate.toFixed(2)}%`,stop?"暂停":"继续"],
 `新版预期错误 ${8*p}\n旧版预期错误 ${(20-p*.2).toFixed(1)}\n整体错误率 ${rate.toFixed(3)}%`,"使用期望值，未模拟随机抽样误差。生产需按版本、地域、核心路径分别观察。"];
});
add([163,652,653,915,1337],"DNS 切换与 TTL","递归解析器在切换前 30 秒缓存旧 A 记录。要求切换后 5 秒内看到新地址，且 TTL 不低于 30 秒。",[
 R("切换前记录的 TTL（秒）",120,10,180,10),P("调整时机","切换时才修改","旧缓存建立前")],
 "缓存建立于 t=−30，原 TTL 为 120 秒。假设到期才重查，权威记录在 t=0 切换，不考虑预取或过期服务。",(t,early)=>{
 const ttl=early?t:120,delay=Math.max(0,ttl-30);
 return [t>=30&&delay<=5,["缓存旧地址",`TTL ${ttl}s`,"切换",`等待 ${delay}s`],`t=0 权威地址 192.0.2.2\nt=5 解析器返回 192.0.2.${delay<=5?2:1}\n旧值剩余 ${delay}s`,"改短权威 TTL 不会立即刷新已经存在的缓存。"];
});
add([655,656,768,951,1052,1061,1130,1131,1133,1160,1240,1306,1314],"HTTP 缓存与 304","本地有 60 秒前的 v1。让未变的资源发起验证，并使响应正文为 0 字节。",[
 R("max-age（秒）",120,0,180,10),P("验证器","没有","If-None-Match: \"v1\""),P("服务器版本","v1","v2")],
 "假设仅有 max-age 和 ETag；Age 小于 max-age 才是新鲜。缓存过期后可发条件请求。",(ttl,tag,v)=>{
 const local=ttl>60,hit=!local&&tag&&!v,status=local?"本地复用":hit?"304":"200";
 return [hit,["缓存 v1",local?"新鲜":"陈旧",`源站 v${v+1}`,status],`${local?"不发请求":`GET /app.js\n${tag?'If-None-Match: "v1"':"普通 GET"}\nHTTP ${status}`}\n传输正文 ${local||hit?0:20480} B\n使用 v${local?1:v+1}`,"本地命中没有网络往返；304 仍有往返和响应头。"];
});
add([24,64,562,1159,1303],"跨域预检","从 https://app.example 发起携带凭据的跨源 JSON POST，让页面可读取响应。",[
 P("允许来源","*","https://app.example","https://other.example"),P("允许凭据","未声明","true"),P("预检允许的请求头","无","Content-Type")],
 "假设 POST 已允许，预检和实际响应返回相同的来源及凭据声明。携带凭据时不能用通配来源。",(o,c,h)=>{
 const pass=o===1&&c&&h;
 return [pass,["跨源","OPTIONS",pass?"POST":"预检失败",pass?"可读取":"浏览器拦截"],`Access-Control-Allow-Origin: ${["*","https://app.example","https://other.example"][o]}\nAllow-Credentials: ${c?"true":"未声明"}\nAllow-Headers: ${h?"Content-Type":"未声明"}`,o!==1?"需精确匹配请求来源。":!c?"缺少允许凭据的声明。":!h?"JSON 的 Content-Type 需要预检放行。":"CORS 不是身份鉴别，也不会替代服务端授权。"];
});
add([160,362,363,488,489,820,918,1134,1334],"TCP 在途窗口","100 Mbps 路径，RTT 80 ms。让理论上限达到 90 Mbps，观察较小窗口的约束。",[
 R("接收窗口（KiB）",256,64,2048,64),R("拥塞窗口（KiB）",512,64,2048,64)],
 "在途上限取 min(rwnd,cwnd)，速率估计为窗口字节数 × 8 / RTT，并受链路速率限制。",(a,b)=>{
 const w=Math.min(a,b),rate=Math.min(100,w*1024*8/.08/1e6);
 return [rate>=90,[`rwnd ${a}`,`cwnd ${b}`,`${w} KiB`,`${rate.toFixed(2)} Mbps`],`带宽时延积 1000000 B\n可在途 ${w*1024} B\n理论利用率 ${rate.toFixed(1)}%`,"忽略协议开销、丢包、慢启动和应用供给，不能将这个上限当作实测速率。"];
});
add([60,217,282,359,360,486,916,1333],"TCP 握手状态","客户端初始序号 100，服务端 800。让双方都确认对方的初始序号并进入 ESTABLISHED。",[
 P("最后一个 ACK","不发送","确认号 800","确认号 801"),R("SYN+ACK 的确认号",100,100,102)],
 "SYN 消耗一个序号，确认号是期望的下一个序号。只观察首次握手，不模拟丢包重传和异常复位。",(last,ack)=>{
 const recv=ack===101,ok=recv&&last===2;
 return [ok,["SYN","SYN+ACK",recv&&last?"ACK":"未完成",ok?"双端建立":"未双端建立"],`C → S  SYN seq=100\nS → C  SYN ACK seq=800 ack=${ack}\n${recv&&last?`C → S  ACK seq=101 ack=${799+last}`:"缺少有效的最终确认"}`,!recv?"客户端未收到期望的确认号。":!ok?"服务端仍未获得对自己序号的有效确认。":"双方初始序号均已被对端确认。"];
});
add([21,1365,1419,1420],"CSS 盒模型","父内容区 320 px。子元素需要左右各 16 px 内边距、2 px 边框，外宽恰好等于父内容区。",[
 P("box-sizing","content-box","border-box"),R("width（px）",320,260,360,4),R("每侧 padding（px）",16,0,32,4)],
 "content-box 的外宽要加两侧 padding 和 border；border-box 的声明宽度已包含它们。",(box,w,p)=>{
 const out=box?w:w+2*(p+2);
 return [p===16&&out===320,[`${w}px`,box?"含边框":"内容宽",`外宽 ${out}`,`剩余 ${320-out}px`],`内容区 ${out-2*(p+2)}px\n内边距共 ${2*p}px\n边框共 4px\n占用 ${out}px`,"忽略外边距及最小宽度限制。两种模型都可以做到不溢出。"];
});
add([116,394,559,872,874,946,1059,1366],"事件循环队列","浏览器同步输出 A 和 D，在两者间先注册 B 再注册 C。让输出顺序变为 A D C B。",[
 P("回调 B","queueMicrotask","setTimeout 0"),P("回调 C","setTimeout 0","Promise.then")],
 "假定 Promise 已兑现且无其他任务。同一任务结束后先清空微任务队列，再处理计时器任务。",(b,c)=>{
 const micro=[...(!b?["B"]:[]),...(c?["C"]:[])],tasks=[...(b?["B"]:[]),...(!c?["C"]:[])],out=["A","D",...micro,...tasks];
 return [out[2]==="C",out,`同步 A D\n微任务 ${micro.join(" ")||"空"}\n计时器 ${tasks.join(" ")||"空"}\n输出 ${out.join(" ")}`,"两个回调处于同类队列时，本例依注册顺序执行。"];
});
add([20],"防抖与节流","输入事件在 0、80、130、310 ms 到达。只在最后一次输入后 200 ms 提交一次。",[P("策略","首触发节流","尾触发防抖"),R("间隔（ms）",200,50,400,10)],
 "防抖重置倒计时；首触发节流在窗口内忽略后续输入。恰好到期时先处理计时器。",(d,w)=>{
 const ev=[0,80,130,310],calls=[];
 ev.forEach((t,i)=>{if(d){if(!(ev[i+1]-t<w))calls.push(t+w)}else if(!calls.length||t-calls.at(-1)>=w)calls.push(t)});
 return [calls.join()==="510",["4 次输入",`${w} ms`,d?"防抖":"节流",`触发 ${calls.length} 次`],`输入 ${ev.join(", ")}\n提交 ${calls.join(", ")} ms`,"快速连续输入适合尾触发；持续滚动期间要周期采样时可以节流。"];
});
add([258,1219,1500,1508,1682],"帧时间预算","至少 90 Hz，把串行处理总时间压到单帧预算内。",[
 P("刷新率","60","90","120"),R("主线程（ms）",10,1,20),R("布局与绘制（ms）",6,1,15),R("合成（ms）",3,1,8)],
 "单帧预算 = 1000 / 刷新率。例中三段串行，实际 CPU、GPU 与合成可能并行。",(r,a,b,c)=>{
 const hz=[60,90,120][r],t=a+b+c,f=1000/hz;
 return [hz>=90&&t<=f,[`${hz} Hz`,`${f.toFixed(2)} ms`,`合计 ${t} ms`,t<=f?"按时":"错过刷新"],`主线程 ${"=".repeat(a)} ${a}\n布局绘制 ${"=".repeat(b)} ${b}\n合成 ${"=".repeat(c)} ${c}\n余量 ${(f-t).toFixed(2)} ms`,"关注最长的关键路径，并在真实设备上用帧时间分布验证。"];
});
add([1370,1372,1373,1398],"补码加减与溢出","让两个正数相加，得到一个 4 位补码下的负值。",[
 R("A",3,-8,7),R("B",2,-8,7),P("操作","加法","减法")],
 "四位有符号数范围是 −8 到 7。结果保留低四位，符号位为 1 就用无符号值减 16。",(a,b,sub)=>{
 const n=a+(sub?-b:b),v=((n+8)&15)-8;
 return [a>0&&b>0&&!sub&&v<0,[bits(a,4),bits(b,4),bits(n,4),v!==n?"溢出":"未溢出"],`数学结果 ${n}\n低四位 ${bits(n,4)}\n补码解释 ${v}`,"有符号溢出不能仅凭最高位的进位判定。"];
});
add([427,641,1356],"CAS 与 ABA","线程一读取 A，线程二完成 A → B → A，阻止线程一用旧快照更新。",[P("比较内容","只比较值","比较值及版本号"),P("线程二","写 B 再写 A","只写 B")],
 "版本号每次写都递增，比较与写入作为同一次原子操作。",(stamp,single)=>{
 const pass=!single&&!stamp;
 return [stamp&&!single,["读 A:0","写 B:1",single?"保持 B:1":"写 A:2",pass?"旧写成功":"拒绝旧写"],`期望 A:0\n实际 ${single?"B:1":"A:2"}\nCAS ${pass?"成功 → C":"失败"}`,"值再次相等并不能证明中间没人修改。这里忽略版本号回绕。"];
});
add([1,1432],"值相等与集合去重","两个不同实例的业务编号都为 42，要求引用不相等但 HashSet 稳定去重。",[P("equals","按引用","按编号"),P("hashCode","实例各用 7 和 9","都按编号返回 42")],
 "相等对象必须具有相同的 hashCode。先按哈希值分组，再在组内比较相等性。",(eq,h)=>{
 const unique=eq&&h;
 return [unique,["两个实例",eq?"值相等":"引用不同",h?"哈希相同":"哈希不同",`集合 ${unique?1:2} 项`],`a == b → false\na.equals(b) → ${!!eq}\nhashCode → ${h?"42,42":"7,9"}\nsize → ${unique?1:2}`,eq&&!h?"违反相等对象的哈希契约，示例中无法去重。":"只比较相等性依赖的稳定字段，入集合后不要改键。"];
});
add([101,417,522,665,807,947,1305,2171],"回收后的内存基线","重复进入页面十次，每次分配 12 MiB。每轮退出后都做一次可达性回收，让最终基线不超过 50 MiB。",[
 R("单轮被长期引用的 MiB",5,1,12),P("页面退出","保留监听器","解绑并清除唯一外部引用")],
 "初始常驻 48 MiB。只统计模拟对象的可达大小，不代表操作系统 RSS 会立刻下降。",(keep,clean)=>{
 const delta=clean?0:keep,end=48+10*delta;
 return [end<=50,["基线 48",`新增 12`,`残留 ${delta}`,`最终 ${end} MiB`],list(10,i=>`第 ${i+1} 轮  ${48+i*delta+12} → ${48+(i+1)*delta} MiB`).join("\n"),"判断泄漏应比较相同负载下多次回收后的基线，并查找保留路径。"];
});
add([465,1144,1442,1443,1547,1548,1640,2043,2226],"自动化等待时序","按钮第 300 ms 出现，900 ms 才可点击。要求最早可点击后 100 ms 内成功，不能写死 sleep。",[
 P("等待方式","元素出现","固定等待","可见、启用且无遮挡"),R("超时或固定时长（ms）",600,300,1600,100),R("检查周期（ms）",200,100,400,100)],
 "从 0 ms 开始定时轮询，在超时前（含边界）满足条件才执行。简化模型不对应某个框架的内部轮询间隔。",(m,t,p)=>{
 const at=m===1?t:Math.ceil((m?900:300)/p)*p,ok=at<=t&&at>=900;
 return [m===2&&ok&&at<=1000,["300ms 出现","900ms 可点",`${t}ms 上限`,ok?`点击 ${at}ms`:at>t?"超时":"点击失败"],`页面可交互：900ms\n${m===1?"固定等待":`检查时刻：${list(Math.floor(Math.min(at,t)/p)+1,i=>i*p).join(", ")}`}\n${at>t?"未满足条件":`尝试点击：${at}ms`}`,"元素出现在 DOM 中不等于可点击。固定等待即使本次成功，也缺乏对环境波动的适应性。"];
});
add([821,1082,1235,1238,1549,1556,2115],"尾延迟与平均值","请求样本 1000 条，正常耗时 40 ms。构造平均值小于 100 ms、P99 大于 500 ms 的现场。",[
 R("慢请求条数",5,1,100),R("慢请求耗时（ms）",800,100,1800,50)],
 "按从小到大排列，使用最近秩定义，P99 取第 990 个值。不同监控系统的插值规则可能不同。",(n,t)=>{
 const avg=40+(t-40)*n/1000,p99=n>10?t:40;
 return [avg<100&&p99>500,["1000 条",`${n} 慢请求`,`均值 ${avg.toFixed(1)}`,`P99 ${p99} ms`],`40 ms × ${1000-n}\n${t} ms × ${n}\nP50  40 ms\nP95  ${n>50?t:40} ms\nP99  ${p99} ms`,"平均值容易掩盖尾部；不要对多个实例的 P99 直接取平均。"];
});
add([333,335,336,683,685,688,1454,1663,1665,1699,1705,1707,1708,1710,1712],"弱网与播放缓冲","链路 2 Mbps，片段时长 2 秒。码率至少 1.5 Mbps，起播缓冲最多 2 秒，连续播放五段不能卡顿。",[
 R("音视频总码率（kbps）",2800,800,4000,100),R("每段额外等待（ms）",200,0,600,50),R("起播缓冲（秒）",1,1,5)],
 "顺序下载，每段耗时 = 时长 × 码率 / 带宽 + 等待时间；下载时消耗缓冲，完成后新增 2 秒。",(rate,ms,start)=>{
 const cost=rate/1000+ms/1000;let buf=start,stall=0;
 const rows=list(5,i=>{stall+=Math.max(0,cost-buf);buf=Math.max(0,buf-cost)+2;return `片段 ${i+1}  剩余 ${buf.toFixed(2)} s`});
 return [rate>=1500&&start<=2&&stall<1e-8,["2 Mbps",`${rate} kbps`,`${cost.toFixed(2)}s/段`,`卡顿 ${stall.toFixed(2)}s`],rows.join("\n"),"按 1.5 Mbps 下载 2 秒片段至少要 1.5 秒。增加起播缓冲也会提高首帧延迟。"];
});
add([705,706,1407,1438,1465,1477,1579,1933,2002,2003,2240],"分区倾斜与拆分","4 个分区各有 100 条普通数据，另有 800 条热点数据。让最大分区负载不超过平均值的 1.2 倍。",[
 R("热点拆分数",1,1,4),P("分配策略","同一键始终进分区 0","分片分散到不同分区")],
 "热点按整数均分，余数优先分给前面的分区。假设各分片落在不同分区，聚合结果还需按原键合并。",(n,spread)=>{
 const k=spread?n:1,a=list(4,i=>100+(i<k?Math.floor(800/k)+(i<800%k?1:0):0)),ratio=Math.max(...a)/300;
 return [ratio<=1.2,["1200 条",`${k} 个目标`,"均值 300",`最大 ${ratio.toFixed(2)} 倍`],a.map((v,i)=>`P${i} ${"=".repeat(Math.round(v/40))} ${v}`).join("\n"),"多分区并不自动拆散同一个热键。拆分 JOIN 时还要考虑另一侧的复制代价。"];
});
add([791,622,1278,1607],"阈值与混淆矩阵","八条样本中四条为正。找出精确率至少 75%、召回率至少 75% 的判定阈值。",[
 R("判正阈值（百分制）",85,10,95,5)],"分数达到阈值即判正。精确率 = TP/(TP+FP)，召回率 = TP/(TP+FN)。",t=>{
 const pos=[95,82,63,30],neg=[78,48,24,12],tp=pos.filter(x=>x>=t).length,fp=neg.filter(x=>x>=t).length,p=tp/(tp+fp),r=tp/4;
 return [p>=.75&&r>=.75,[`阈值 ${t}`,`TP ${tp}`,`FP ${fp}`,`F1 ${(2*tp/(4+tp+fp)).toFixed(2)}`],`正样本 ${pos}\n负样本 ${neg}\nTP ${tp}  FN ${4-tp}\nFP ${fp}  TN ${4-fp}\n精确率 ${(100*p).toFixed(1)}%\n召回率 ${100*r}%`,"本例按二分类统计，不把线上业务收益或生成质量直接等同于 F1。"];
});
add([86,186,617,952,1832,2295],"检索候选与版本过滤","查询生产环境支付超时配置。取回两条同时有效的生产文档，不能混入旧版或测试配置。",[
 R("候选数量 K",2,1,5),P("过滤时机","不限制","取前 K 条之后","取前 K 条之前")],
 "以下为固定相关度样本，不调用模型。生产且现行的两份文档是标准集合。先截断可能让有效候选掉出结果。",(k,f)=>{
 const docs=["0.98 支付 · 测试","0.96 支付 · 旧版","0.93 支付 · 生产现行","0.91 网关 · 生产现行","0.78 演示 · 测试"],valid=s=>s.endsWith("生产现行");
 const rows=f===2?docs.filter(valid).slice(0,k):docs.slice(0,k).filter(s=>!f||valid(s)),hits=rows.filter(valid).length;
 return [hits===2&&rows.length===2,["5 份文档",`K=${k}`,`返回 ${rows.length}`,`召回 ${hits*50}%`],`相关度降序\n${docs.join("\n")}\n\n进入上下文\n${rows.join("\n")||"空"}`,"相似度高不代表版本和环境正确。授权范围应在检索边界强制执行，不由模型决定。"];
});
add([88,1409,1542],"LoRA 参数量","原线性层 4096 × 4096，旁路秩至少为 8，新增参数小于原层的 1%。",[
 R("秩 r",32,1,64)],"低秩矩阵分别为 4096 × r 和 r × 4096；冻结原层。忽略偏置和其他层。",r=>{
 const n=8192*r,ratio=n/4096**2*100;
 return [r>=8&&ratio<1,["原层 16M",`秩 ${r}`,`${n} 个`,`${ratio.toFixed(2)}%`],`A  ${r} × 4096\nB  4096 × ${r}\nFP16 参数 ${n*2/1024} KiB`,"这是可训练参数量，不是训练显存总量，也不能仅凭秩推断准确度。"];
});
add([741,1672,1686,1774,1777,1843,1848],"转化率与 A/B 检验","对照组转化率 10%，实验组 11%。等量分组，使双侧检验达到 5% 显著性且护栏不恶化超过 0.2 个百分点。",[
 R("每组独立用户",1000,1000,20000,1000),R("错误率增加（基点）",30,0,50)],
 "在独立分组、固定样本量且不反复偷看的假设下，用合并转化率 0.105 算标准误，双侧临界值取 1.96。",(n,g)=>{
 const z=.01/Math.sqrt(2*.105*.895/n);
 return [z>=1.96&&g<=20,[`${n} 人/组`,"提升 1pp",`z=${z.toFixed(2)}`,g>20?"护栏越界":"护栏正常"],`A ${n/10} / ${n}\nB ${n*11/100} / ${n}\n相对提升 10%\n${z>=1.96?"达到":"未达"}显著性\n护栏 +${(g/100).toFixed(2)} 个百分点`,"这是给定观测结果的检验，不是实验前功效分析；流量分配异常时先排查数据。"];
});
add([2270],"挣值与完工预测","总预算 100 万，计划价值 50 万。复现实际花费 55 万、只完成 40 万预算工作量的现场。",[
 R("挣值 EV（万元）",50,10,90,5),R("实际成本 AC（万元）",50,10,90,5)],
 "CPI=EV/AC，SPI=EV/PV，CV=EV−AC，SV=EV−PV。假设后续成本绩效不变，EAC=BAC/CPI。",(e,a)=>{
 const c=e/a;
 return [e===40&&a===55,["PV 50",`EV ${e}`,`AC ${a}`,`EAC ${(100/c).toFixed(2)}`],`CPI ${c.toFixed(3)}   SPI ${(e/50).toFixed(3)}\nCV ${e-a} 万   SV ${e-50} 万\n预计完工成本 ${(100/c).toFixed(2)} 万`,`${c<1?"成本超支":"成本未超支"}，${e<50?"进度落后":"进度未落后"}。SV 是预算价值差，不是月份。`];
});
function numbers(s,min=-999){
 const a=s.trim().split(/[\s,，]+/);
 if(a.length>24||a.some(x=>!/^[-+]?\d{1,3}$/.test(x)||Number(x)<min))throw Error(`请输入 1 至 24 个 ${min} 至 999 之间的整数，用空格或逗号分隔。`);
 return a.map(Number);
}
function algo(ids,title,brief,example,hint,fn){
 add(ids,title,brief,[T("样例输入",example),T("预测结果","")],hint,(s,guess)=>{
   const [result,rows]=fn(s),answer=String(result);
   const pred=guess.trim().replace(/[\s,，]+/g," ");
   return [pred===answer,["读取输入","逐步计算",`${rows.length} 步`,pred===answer?"预测正确":pred?"预测有误":"待预测"],
    rows.join("\n")+(pred?"\n结果："+answer:""),pred?"比较中间状态，修改输入可再试。":"先填写预测，再运行核对。"];
 },"算法推演");
}
algo([1362],"两数之和","目标值为 9。按从左到右首次匹配，预测两个下标（从 0 起，空格分隔）；无解填 -1。","2 7 11 15","先查找 9−x，再登记当前下标，避免重复使用同一位置。",s=>{
 const a=numbers(s),seen=new Map(),rows=[];
 for(const [i,x] of a.entries()){
   rows.push(`i=${i}  查 ${9-x}  ${seen.has(9-x)?"命中":"未命中"}`);
   if(seen.has(9-x))return [`${seen.get(9-x)} ${i}`,rows];
   if(!seen.has(x))seen.set(x,i);
 }
 return [-1,rows];
});
algo([67,167],"快排分区","首元素为基准，依次分成小于、等于和大于三组。预测第一轮小于基准的元素个数。","5 2 7 4 1 5","首元素遇到有序数组时可能产生极度不均衡的分区，比较两种输入。",s=>{
 const a=numbers(s),p=a[0],b=[[],[],[]];
 for(const x of a)b[1+Math.sign(x-p)].push(x);
 return [b[0].length,b.map((part,i)=>`${["<","=",">"][i]} ${p} : ${part.join(" ")}`)];
});
algo([68,168,353,1353],"哈希冲突","按非负整数对 4 取余放入四个桶，重复值忽略。预测最长链长度。","1 2 5 7 9 13","示例采用链地址法，桶号相同并不代表键相同。这不是 JDK 实际散列函数。",s=>{
 const buckets=[[],[],[],[]];
 for(const x of new Set(numbers(s,0)))buckets[x%4].push(x);
 return [Math.max(...buckets.map(b=>b.length)),buckets.map((b,i)=>`桶 ${i} : ${b.join(" → ")}`)];
});
algo([70],"阶乘与调用栈","输入 0 至 20 的整数，预测阶乘。","5","0! = 1；每一层返回 n × (n−1)!。使用整数精确计算。",s=>{
 if(!/^\d{1,2}$/.test(s.trim())||+s>20)throw Error("请输入 0 至 20");
 let v=1n;const rows=["0! = 1"];
 for(let i=1;i<=+s;i++){v*=BigInt(i);rows.push(`${i}! = ${v}`)}
 return [v,rows];
});
algo([72,1797],"Top K 小根堆","取最大的三个数，预测最终堆顶（第 3 大，允许重复）。","3 5 1 6 2 4","第三个元素加入后，堆顶始终是保留的三个数中的最小值。",s=>{
 const a=numbers(s),h=[],rows=[];
 if(a.length<3)throw Error("至少三个整数");
 for(const x of a){
   if(h.length<3){h.push(x);if(x<h[0])[h[0],h[h.length-1]]=[x,h[0]]}
   else if(x>h[0]){
     h[0]=x;const i=h[1]<h[2]?1:2;
     if(h[i]<x)[h[i],h[0]]=[x,h[i]];
   }
   rows.push(`加入 ${x} → [${h.join(" ")}]`);
 }
 return [h[0],rows];
});
algo([396,400],"无重复最长窗口","预测不含重复字符的最长连续子串长度。","abcabcbb","左边界只能向右移，不能退回已经离开窗口的重复字符位置。",s=>{
 const a=Array.from(s),seen=new Map(),rows=[];let l=0,best=0;
 if(!a.length||a.length>40)throw Error("输入 1 至 40 个字符");
 a.forEach((c,i)=>{l=Math.max(l,(seen.get(c)??-1)+1);seen.set(c,i);best=Math.max(best,i-l+1);rows.push(`[${l},${i}] ${a.slice(l,i+1).join("")}`)});
 return [best,rows];
});
algo([397],"最短连续子数组","输入正整数，预测和至少为 7 的最短连续子数组长度。无解填 0。","2 3 1 2 4 3","右端扩大到达标后，反复收缩左端。遇到负数时该策略不再适用。",s=>{
 const a=numbers(s,1),rows=[];let sum=0,l=0,best=Infinity;
 a.forEach((x,i)=>{sum+=x;while(sum>=7){best=Math.min(best,i-l+1);sum-=a[l++]}
   rows.push(`右端 ${i}  收缩后左端 ${l}  当前最短 ${best===Infinity?"无":best}`)});
 return [best===Infinity?0:best,rows];
});
algo([399],"前缀和与计数","预测和为 3 的连续子数组有多少个。","1 2 1 -1 3","查找此前出现过几次 当前前缀和−3，空前缀记作一次 0。",s=>{
 const seen=new Map([[0,1]]),rows=[];let count=0,sum=0;
 for(const n of numbers(s)){sum+=n;const hits=seen.get(sum-3)||0;count+=hits;rows.push(`前缀 ${sum}  新增 ${hits}`);seen.set(sum,1+(seen.get(sum)||0))}
 return [count,rows];
});
algo([171,863],"括号匹配栈","输入由 () [] {} 组成的序列，匹配成功填 1，失败填 0。","([]){}","右括号只与当前栈顶匹配；结束时栈也必须为空。",s=>{
 if(!/^[()[\]{}]{1,40}$/.test(s))throw Error("仅允许 1 至 40 个括号");
 const stack=[],rows=[];
 for(const ch of s){
   const i=")]}".indexOf(ch);
   if(i<0)stack.push(ch);
   else if(stack.pop()!=="([{"[i])return [0,[...rows,"遇到 "+ch+" 不匹配"]];
   rows.push(`${ch}  栈 ${stack.join("")||"空"}`);
 }
 return [Number(!stack.length),rows];
});
algo([865],"单调栈与每日气温","预测每天还需等几天才能升温，末尾无更高温填 0，空格分隔。","73 74 75 71 69 72 76 73","栈中保存仍在等待更高温的日期下标。相等时不弹出。",s=>{
 const a=numbers(s),stack=[],res=a.map(()=>0),rows=[];
 a.forEach((v,i)=>{while(stack.length&&a[stack.at(-1)]<v){const j=stack.pop();res[j]=i-j}stack.push(i);rows.push(`第 ${i+1} 天  等待下标 ${stack.join(" ")}`)});
 return [res.join(" "),rows];
});
algo([170,1163],"爬楼梯递推","输入 1 至 40 的台阶数。每次可走 1 或 2 阶，预测总走法数。","6","到达 i 的最后一步来自 i−1 或 i−2，空路径计为 1。",s=>{
 if(!/^\d{1,2}$/.test(s.trim())||+s<1||+s>40)throw Error("请输入 1 至 40");
 const dp=[1,1];for(let i=2;i<=+s;i++)dp.push(dp[i-1]+dp[i-2]);
 return [dp.at(-1),dp.map((x,i)=>`dp[${i}] = ${x}`)];
});
algo([1164],"非相邻元素最大和","从非负数组中选不相邻的数，预测最大和。","2 7 9 3 1","取当前值加上前两步的最优，或者跳过并继承上一步的最优。",s=>{
 let prev=0,curr=0;const rows=[];
 for(const x of numbers(s,0)){rows.push(`取 ${x} → ${prev+x}，跳过 → ${curr}`);[prev,curr]=[curr,Math.max(prev+x,curr)]}
 return [curr,rows];
});
algo([1166,1168],"可重复硬币的最优解","零钱目标 11，每种硬币可无限取。预测最少硬币数，无解填 -1。","1 2 5","按金额从小到大更新，后续状态可以继续用同一枚面值。",s=>{
 const dp=Array(12).fill(Infinity),rows=[];dp[0]=0;
 for(const x of numbers(s,1)){for(let j=x;j<=11;j++)dp[j]=Math.min(dp[j],dp[j-x]+1);rows.push(`面值 ${x}: `+dp.map(v=>isFinite(v)?v:"-").join(" "))}
 return [isFinite(dp[11])?dp[11]:-1,rows];
});
algo([1167],"最长严格递增子序列","预测最长严格递增子序列的长度，不要求连续。","10 9 2 5 3 7 101 18","维护各长度的最小末尾，替换第一个不小于当前值的位置。维护的数组不一定是原数组的子序列。",s=>{
 const tails=[],rows=[];for(const x of numbers(s)){const i=tails.findIndex(v=>v>=x);tails[i<0?tails.length:i]=x;rows.push(`${x} → ${tails.join(" ")}`)}
 return [tails.length,rows];
});
algo([1795],"接雨水","输入非负柱高，预测总蓄水量。","0 1 0 2 1 0 1 3 2 1 2 1","每处水深 = 左右最高边界的较小值 − 本列高度。",s=>{
 const a=numbers(s,0),d=a.map((x,i)=>Math.min(Math.max(...a.slice(0,i+1)),Math.max(...a.slice(i)))-x);
 return [d.reduce((a,b)=>a+b),d.map((v,i)=>`列 ${i}  高 ${a[i]}  水深 ${v}`)];
});
algo([66,1796],"二分查找左边界","输入非降序整数，预测第一个不小于 7 的下标；若不存在填数组长度。","1 3 5 7 7 9","初始区间 [0,n)，中点小于目标时收缩为 [mid+1,r)，否则保留 mid 作为候选边界。",s=>{
 const a=numbers(s),rows=[];if(a.some((x,i)=>x<a[i-1]))throw Error("请按非降序输入");
 let l=0,r=a.length;while(l<r){const m=(l+r)>>1;rows.push(`[${l},${r}) mid=${m} 值=${a[m]}`);if(a[m]<7)l=m+1;else r=m}
 return [l,rows];
});
add([166,961,962,963,964,965,967],"二叉树遍历","层序数组构造完全二叉树，左孩子为 2i+1。选择一种遍历使默认样例输出有序序列 1 至 7。",[
 T("层序数组","4 2 6 1 3 5 7"),P("顺序","前序","中序","后序","层序"),P("翻转","保持原树","交换所有左右子树")],
 "前、中、后序分别在左右子树之前、之间、之后访问根；层序按深度访问。",(s,mode,flip)=>{
 const a=numbers(s),levels=[],order=[];
 function visit(i,d){
   if(i>=a.length)return;
   (levels[d]??=[]).push(a[i]);
   if(!mode)order.push(a[i]);visit(2*i+1+flip,d+1);
   if(mode===1)order.push(a[i]);visit(2*i+2-flip,d+1);
   if(mode===2)order.push(a[i]);
 }
 visit(0,0);const out=(mode===3?levels.flat():order).join(" ");
 return [out==="1 2 3 4 5 6 7"&&s.trim()==="4 2 6 1 3 5 7",[`${a.length} 节点`,`${levels.length} 层`,flip?"已翻转":"原树",`首项 ${out.split(" ")[0]}`],levels.map((x,i)=>`层 ${i+1}  ${x.join(" ")}`).join("\n")+"\n遍历 "+out,"只有二叉搜索树的中序遍历才保证键有序。"];
});
add([849,1652,1690,1691,1836,1911],"只读工单访问决策","一线人员只可在合规设备上读取自己负责的工单。拦截跨组读取和修改，同时保留合法查询。",[
 P("人员范围","所有内部用户","当班且负责该工单","全部拒绝"),P("设备条件","不检查","受管且合规"),P("动作范围","读写","只读")],
 "访问决策是身份、资源归属、设备状态和动作范围的交集；默认拒绝不是无条件拒绝所有请求。",(role,device,read)=>{
 const cases=[["本人读取",1,1,1],["跨组读取",0,1,1],["非受管设备",1,0,1],["本人修改",1,1,0]];
 const decisions=cases.map(([,r,d,a])=>role!==2&&(!role||r)&&(!device||d)&&(!read||a));
 return [decisions.every((v,i)=>!!v===(i===0)),["4 个样本",`允许 ${decisions.filter(Boolean).length}`,read?"只读":"读写",`误放 ${decisions.slice(1).filter(Boolean).length}`],cases.map(([t],i)=>`${t} → ${decisions[i]?"允许":"拒绝"}`).join("\n"),"既要做拒绝测试，也要确认合法用户仍可完成工作。"];
});
add([1716,1725],"链重组与确认窗口","交易收录于高度 100，当前高度 103。先模拟回退两块，选择足以覆盖两块回退的最小确认阈值。",[
 R("确认阈值",1,1,6),R("回退深度",2,0,5)],
 "收录块计作第 1 次确认。回退 d 块时，仅靠深度，至少需 d+1 次确认才能保留收录块。",(n,d)=>{
 const left=Math.max(0,4-d);
 return [n===3&&d===2,["高度 100","4 次确认",`回退 ${d}`,`剩余 ${left}`],`回退前 ${n<=4?"达到阈值":"仍在等待"}\n回退后 ${left?left>=n?"仍达阈值":"退回等待":"收录块已移除"}\n阈值处可容忍 ${n-1} 块回退`,"仅模拟区块计数，不代表任意网络的最终性保证。事件应用还需可回滚。"];
});
add([12,808],"GIL 与任务并行度","四核、8 个独立任务，每个消耗 100 ms 纯 Python CPU 时间。传统带 GIL 的 CPython 中让总耗时不超过 200 ms。",[
 R("工作单元",4,1,8),P("执行方式","单进程多线程","多进程"),P("任务","纯 Python 计算","可并行等待的 I/O")],
 "此模型假设每个进程有独立解释器，计算不释放 GIL；I/O 等待可重叠。忽略进程启动与传输开销。",(n,p,io)=>{
 const parallel=io?n:p?Math.min(n,4):1,t=100*Math.ceil(8/parallel);
 return [!io&&t<=200,["8 任务",`${n} 个执行者`,`并行 ${parallel}`,`${t} ms`],`总工作量 800 ms\n批次 ${t/100}\n理想加速比 ${(800/t).toFixed(2)}`,"原生扩展释放 GIL 或使用自由线程构建时，结论可能不同。"];
});
add([512],"Go 调度与任务搬移","四核上有四个 M 可用，8 个等长的纯计算 G 起初都在 P0 的队列。让工作在两个时间片完成。",[
 R("GOMAXPROCS",2,1,4),P("空闲 P 的行为","不取其他队列","理想均衡取任务")],
 "一个 M 要持有 P 才能运行 Go 代码。假设任务不阻塞，每个任务耗时一片，忽略调度成本。",(p,balance)=>{
 const a=list(p,i=>balance?Math.floor(8/p)+(i<8%p?1:0):i?0:8),t=Math.max(...a);
 return [t===2,["8 G","4 M",`${p} P`,`${t} 时间片`],a.map((n,i)=>`P${i}  ${"G ".repeat(n)||"空闲"}`).join("\n"),"这是理想负载均衡对照，实际 runtime 的取任务顺序并不固定。"];
});
add([564,856,866,871],"Git 三区状态","工作区有新修改 C，暂存区是 B，当前提交为 A。仅撤销暂存，保留工作区修改。",[
 P("本地操作","git add demo.txt","git restore --staged demo.txt","git restore demo.txt","git commit -m demo")],
 "add 从工作区复制到暂存区；restore 默认从暂存区恢复工作区；带 --staged 时默认从 HEAD 恢复暂存区。",i=>{
 const [head,idx,tree]=["ACC","AAC","ABB","BBC"][i];
 return [i===1,["执行前 ABC",`HEAD ${head}`,`暂存 ${idx}`,`工作区 ${tree}`],`git diff --cached : ${head===idx?"无差异":head+" → "+idx}\ngit diff          : ${idx===tree?"无差异":idx+" → "+tree}`,"仅推演单个已跟踪文件的内容，不在本机执行命令。"];
});
add([1830,2073],"方案回本时间","前期投入 12 万元，要求月净收益为正且不超过 8 个月回本。",[
 R("每月节省（千元）",18,5,40),R("每月新增成本（千元）",10,5,30)],
 "静态回收期 = 前期投入 / 每月净节省。以下忽略贴现、折旧和季节波动。",(s,c)=>{
 const n=s-c;
 return [n>=15,["投入 120 千元",`净节省 ${n}`,`首年净额 ${12*n-120}`,n>0?`回本 ${(120/n).toFixed(1)} 月`:"不能回本"],list(4,i=>`${(i+1)*3} 个月后  ${n*3*(i+1)-120} 千元`).join("\n"),"首年净收益需扣除初始投入；回本时间与年度 ROI 是不同指标。"];
});
add([2263,2265],"固定时间步与插值","渲染帧耗时依次 12、28、8、32 ms。物理步长取 16 ms，要求模拟时钟不丢时间且没有积压。",[
 R("物理步长（ms）",16,8,24),R("每帧最多更新次数",1,1,5)],
 "累加帧耗时，每次物理更新减去一个固定步长；剩余时间除以步长得到插值因子。不能把仍未消化的整步拿去插值。",(dt,cap)=>{
 let acc=0,steps=0;
 const rows=[12,28,8,32].map(ms=>{
   acc+=ms;const n=Math.min(cap,Math.floor(acc/dt));steps+=n;acc-=dt*n;
   return `${ms} ms  更新 ${n} 次  ${acc<dt?"α="+(acc/dt).toFixed(2):"积压 "+acc+" ms"}`;
 });
 return [dt===16&&!acc,["80 ms",`步长 ${dt}`,`${steps} 步`,`余 ${acc} ms`],rows.join("\n"),"长帧需要追赶多个物理步；限制更新次数可以控制单帧工作量，但可能暂时落后。"];
});
add([1584],"AABB 矩形相交","正方形 A 中心在原点，B 的中心可以移动。两者半宽半高均为 2，要求重叠面积恰好为 2。",[
 R("B 中心 x",5,-6,6),R("B 中心 y",1,-6,6)],
 "对每个轴计算投影交集。本例两正方形等大，投影长度为 max(0,4−中心距离)。",(x,y)=>{
 const a=Math.max(0,4-Math.abs(x)),b=Math.max(0,4-Math.abs(y));
 return [a*b===2,[`x=${x}`,`y=${y}`,`${a} × ${b}`,`面积 ${a*b}`],`X 方向交叠 ${a}\nY 方向交叠 ${b}\n${a*b?"内部相交":"没有正面积交集"}`,"边界刚好接触是否算碰撞需要事先定义。这里要求正面积。"];
});
add([71,165,864,867,1363],"链表指针追踪","链表 1 → 2 → 3 → 4 → 5。检查是否有环，再每两个节点翻转一次，尾组不足时保留。",[
 R("尾指针指向节点（0 为 null）",2,0,5),R("每组翻转节点数",3,1,5)],
 "先用快慢指针判环，再翻转完整的 K 个节点。环形输入禁止进入翻转阶段。",(tail,k)=>{
 const next=[0,2,3,4,5,tail],rows=[];let slow=1,fast=1;
 while(fast&&next[fast]){
   slow=next[slow];fast=next[next[fast]];rows.push(`慢 ${slow}  快 ${fast||"null"}`);
   if(slow===fast)return [false,["5 个节点",`尾接 ${tail}`,"指针相遇","停止翻转"],rows.join("\n"),"有环，先将尾指针改为 null。"];
 }
 let prev=0,cur=1;
 while(cur&&cur+k<=6){
   const first=cur;let head=0;
   for(let i=0;i<k;i++){const after=next[cur];next[cur]=head;head=cur;cur=after}
   next[prev]=head;next[first]=cur;prev=first;
 }
 const seq=[];for(let i=next[0];i;i=next[i])seq.push(i);
 return [k===2,["无环",`K=${k}`,`${Math.floor(5/k)} 组`,seq.join("→")],rows.join("\n")+"\n结果 "+seq.join(" → "),"头结点也会改变。令 K=5 可对照整条链表反转的效果。"];
});
// Focused simulations. The numbers below are exercise inputs, never measurements.
add([530,771,2163],"等值前缀和范围扫描","在 100 万行订单中筛选指定用户、状态和最近时段。在相同时间窗口下，把扫描量压到 100 行以内。",[
 P("联合索引顺序","时间、用户、状态","用户、时间、状态","用户、状态、时间"),
 R("时间窗口占比（%）",20,10,50,10)],
 "1000 个用户与 5 个状态均匀独立。简化为一次连续区间扫描，时间为范围，其余为等值，不模拟跳跃扫描。",(ix,pct)=>{
 const hits=2*pct,scan=[10000*pct,10*pct,hits][ix];
 return [scan<=100,["100 万行",["时间","用户＋时间","用户＋状态＋时间"][ix],"扫 "+scan+" 行","命中 "+hits+" 行"],
 "区间扫描 "+scan+" 行\n额外过滤 "+(scan-hits)+" 行\n返回 "+hits+" 行","范围列之后的条件仍可用于过滤。扫描量与结果行数要分开看。"];
});
add([32,135,778,780,1343,2162],"查一页订单要读多少行","列表只显示金额和订单号。要求保留这两个字段、避免额外读取原表，并把单条索引记录控制在 40 字节内。",[
 P("索引包含列","订单号","订单号、金额","订单号、金额、备注"),P("查询列","含备注的完整行","仅订单号和金额"),R("页大小",20,10,100,10)],
 "本题按每条命中记录最多回表一次计数。示意索引记录宽度取 24、32、160 字节，假设其它过滤字段已覆盖。",(i,p,n)=>{
 const width=[24,32,160][i],reads=i>=(p?1:2)?0:n;
 return [p&&!reads&&width<=40,["取 "+n+" 条",width+" B/项","回表 "+reads+" 次","索引 "+n*width+" B"],"本页索引数据量 "+n*width+" B\n需额外读取 "+reads+" 行原始数据","字段越多，维护索引的成本越高。这里的行数不等于物理磁盘读取次数。"];
});
add([765,531,898,1347],"慢查询时间花在哪","对比月报查询的两个执行计划。在相同月份、同一组结果下，把总耗时压到 100 ms 以内。",[
 P("日期条件","对时间列逐行取月份","用当月起止时间限定范围"),P("覆盖字段","回表取摘要","索引包含摘要"),R("锁等待（ms）",140,0,200,10)],
 "模拟器固定命中 800 行。扫描每行 0.003 ms，回表每行 0.15 ms，另含 8 ms 的固定开销。",(range,cover,wait)=>{
 const n=range?800:80000,read=n*.003+(cover?0:120),ms=8+read+wait;
 return [ms<100,["扫描 "+n,"命中 800","等待 "+wait+" ms",ms.toFixed(1)+" ms"],"估算访问成本 "+read.toFixed(1)+" ms\n锁等待 "+wait+" ms\n固定开销 8 ms\n总耗时 "+ms.toFixed(1)+" ms","先区分等待与扫描，再检查范围条件和回表代价。执行计划只解释其中一部分。"];
});
add([130,241,525,777,902,1342],"索引页与树高","估算一千万条索引记录的最少页层数。叶页至少七成满，通过缩短索引项将树高控制在三层。",[
 R("单项占用（字节）",64,16,96,8),R("每页填充率（%）",70,50,100,10)],
 "页可用空间取 14000 字节。为了看清趋势，假设分支项与叶子项一样宽，所有层使用同一填充率。",(bytes,p)=>{
 const fan=Math.floor(14000*p/100/bytes),levels=[];let total=1e7;
 do{total=Math.ceil(total/fan);levels.push(total)}while(total>1);
 return [p>=70&&levels.length<=3,["1000 万项","每页 "+fan,"叶页 "+levels[0],"共 "+levels.length+" 层"],
 "从叶页到根页\n"+levels.map((n,i)=>"第 "+(i+1)+" 层   "+n+" 页").join("\n"),"真实引擎中分支项、叶子项、页开销和缓存命中率不同。树高不能直接换算为物理读次数。"];
});
add([560,1060,1157,1299,1367],"动画中重复布局的成本","60 Hz 动画每帧更新 40 个元素。保持更新数量不变，将本例的每帧耗时降到 10 ms 以内。",[
 P("更新属性","位置影响布局","仅改变合成位移"),P("几何测量","每次写入后立即读取","集中读取再批量写入")],
 "本例假设位移已满足独立合成条件。基础工作 6 ms，读取批次开销 0.2 ms，布局每次 4 ms。",(composite,batch)=>{
 const reads=batch?1:40,n=composite?0:reads,ms=6+reads*.2+n*4;
 return [ms<=10,["40 个元素",reads+" 批测量",n+" 次布局",ms.toFixed(1)+" ms"],
 "读取 "+(reads*.2).toFixed(1)+" ms\n布局 "+(n*4)+" ms\n基础 6 ms\n预计占用 "+Math.ceil(ms*60/1000)+" 个刷新周期","先看性能轨迹里是否反复触发布局。位移不会永久消除所有绘制或合成开销。"];
});
add([1041,1046,1237,1653,1677,1827,1938,2035,2063],"长列表的渲染窗口","每屏 12 行，快速滑动可能跨过 5 行。保持上下两端都不露白，并让本例每帧低于 16 ms。",[
 P("渲染方式","更新全部 800 行","只更新可视区和预留行"),R("每侧预留",2,0,15)],
 "每行更新 0.4 ms，固定成本 5 ms。滑动方向未知，两端需分别留足空间。",(win,p)=>{
 const n=win?12+2*p:800,blank=win?Math.max(0,5-p):0,t=5+.4*n;
 return [!blank&&t<16,["可见 12","更新 "+n,"露白 "+blank+" 行",t.toFixed(1)+" ms"],"更新行数 "+n+"\n滑动后缺口 "+blank+" 行\n渲染估算 "+t.toFixed(1)+" ms","预留太少会留白，太多会浪费渲染预算。实际行高、解码开销也会改变结果。"];
});
add([691,1581,1585,1871,2284,2286],"批处理与 GPU 瓶颈","相同网格与材质的 100 个物体。减少提交次数，同时将 CPU 和 GPU 两阶段都压到 12 ms 以内。",[
 R("每批实例",1,1,25),P("片元工作","重复采样","复用相同采样结果")],
 "假设 CPU 和 GPU 流水重叠，稳态帧间隔由较慢一段决定。每次提交 0.4 ms，CPU 固定开销 6 ms。",(batch,reuse)=>{
 const calls=Math.ceil(100/batch),cpu=6+.4*calls,gpu=reuse?10:19;
 return [Math.max(cpu,gpu)<=12,["100 个实例",calls+" 次提交","CPU "+cpu.toFixed(1)+" ms","GPU "+gpu+" ms"],"稳态帧间隔 "+Math.max(cpu,gpu).toFixed(1)+" ms\n当前限制 "+(cpu===gpu?"两端相同":cpu>gpu?"CPU":"GPU"),"合批解决提交开销。片元处理已占主导时，继续合批的收益有限。"];
});
add([414,415,644,800,1220,1635,1678],"堆稳定为何仍然退出","进程受 768 MiB 容器限制。使用下面的模拟趋势，定位主导增长项并验证治理后五轮都保留 100 MiB 余量。",[
 P("对照操作","只降低堆上限","为外部缓冲池设上限","只清理日志"),R("缓冲区上限（MiB）",320,80,400,40)],
 "每轮堆回收后维持在 320 MiB 左右。非缓冲区的其它常驻开销为 120 MiB。此例不计共享页，超限后续为趋势推算。",(m,cap)=>{
 const ext=list(5,i=>m===1?Math.min(cap,100+80*i):100+80*i),peak=440+ext[4];
 return [peak<=668,["限额 768","堆 320","缓冲 "+ext[4],"峰值 "+peak],
 "轮次  堆  外部缓冲  总计（MiB）\n"+ext.map((b,i)=>(i+1)+"    320   "+b+"    "+(440+b)).join("\n")+"\n剩余 "+(768-peak)+" MiB","对齐堆、进程与容器的统计范围。堆稳定时仍应核对直接内存、线程栈、缓存与容器退出记录。"];
});
add([664,667,936,938,1315,1504,1562,2206],"对象可达性与引用链","页面已关闭。找出两个独立的外部引用并解除它们，让 24 MiB 的页面对象图可以回收。",[
 P("全局回调","继续订阅","取消订阅"),P("长寿命任务","仍持有页面","清除任务上下文"),P("页面与子视图","互相引用","断开子视图反向引用")],
 "仅模拟追踪式回收。没有其它外部引用时，页面与子视图内部的循环本身不会成为根。",(off,done,cut)=>{
 const roots=[!off&&"全局回调",!done&&"任务上下文"].filter(Boolean);
 return [!roots.length,["2 个候选根",roots.length+" 条外部路径",cut?"单向":"内部环",roots.length?"仍可达":"可以回收"],(roots.map(s=>s+" → 页面 → 子视图").join("\n")||"未发现来自根的强引用")+"\n可回收 "+(roots.length?0:24)+" MiB","可以回收不等于已归还系统。应检查实际引用路径，不能只看对象彼此引用。"];
});
add([89,1276,1527,1528],"近似检索的召回和延迟","固定 5 个相关候选，目标召回率至少 80%，单次延迟不超过 25 ms，最后返回至多 5 条。",[
 R("探查分区数",1,1,6),R("返回数量 K",3,1,5)],
 "模拟分区依次包含 1、2、0、1、1、0 个相关项。假设已取到的相关项排在无关项之前。",(n,k)=>{
 const hits=Math.min(k,[0,1,3,3,4,5,5][n]),t=3+5*n;
 return [hits>=4&&t<=25,[n+" 个分区","命中 "+hits,"召回 "+20*hits+"%",t+" ms"],"漏掉的相关项 "+(5-hits)+" 个\n召回率 "+(hits*20)+"%\n耗时 "+t+" ms","扩大候选搜索范围和增加最终的 K 是两个不同动作。用有标准答案的查询集对比。"];
});
add([618,623,1267,1269,1541,1647],"上下文预算与证据完整性","必须同时提供配置段和适用条件。给回答预留至少 300 个单位，整个请求上限 1200 个单位。",[
 P("取回内容","仅配置片段","片段与父级说明","全文"),R("其它检索段数",3,0,5)],
 "提示词占 180，配置段 180，父级说明 260，全文 1100，其它每段 120。以虚构长度单位演算。",(i,n)=>{
 const used=180+[180,440,1100][i]+120*n,remain=1200-used;
 return [i>0&&remain>=300,[i?"条件齐全":"缺条件","附加 "+n+" 段","输入 "+used,"余量 "+remain],"上下文上限 1200\n已占用 "+used+"\n可用于回答 "+Math.max(0,remain)+"\n超出预算 "+Math.max(0,-remain),"只返回短片段可能丢掉限定条件。整篇塞入又可能挤占输出预算，实际需使用目标模型的分词器。"];
});
add([620,972,2332],"引用正确，取值却错了","同一手册同时包含测试和生产阈值。请给出生产阈值，并在检索缺少生产行时停止作答。",[
 P("候选范围","只有测试行","含测试与生产两行"),P("取值逻辑","取第一项","按环境精确匹配"),P("证据缺失","沿用测试值","拒答待核实")],
 "手册第 4 行为测试 30 秒，第 7 行为生产 15 秒。验收同时检查完整与缺行两组输入。",(both,match,refuse)=>{
 const ask=present=>match?(present?"15 秒｜第 7 行":refuse?"拒答":"30 秒｜借用测试"):"30 秒｜第 4 行";
 return [both&&match&&refuse,["同一份手册",both?"两行":"一行",match?"核对环境":"首项",refuse?"允许拒答":"强行推断"],"本次结果 "+ask(both)+"\n缺行测试 "+ask(false)+"\n目标  15 秒｜第 7 行，缺行时拒答","手册地址正确并不能证明答案正确。把环境、版本、行号和数值作为一个整体验证。"];
});
add([621,1529],"关键词与向量双路融合","精确型号只在关键词召回靠前。合并两个排序并按文档编号去重，让两路都命中的 B 进入第一位。",[
 P("合并方式","只用关键词","只用向量","倒数排名融合"),R("平滑常数",20,1,60)],
 "关键词排序 A、B、D，向量排序 C、B、E。每路命中贡献 1/(常数+名次)，名次从 1 开始。",(method,k)=>{
 const docs=new Map();
 for(const [i,rank] of [["A","B","D"],["C","B","E"]].entries())if(method===2||method===i)rank.forEach((x,j)=>docs.set(x,(docs.get(x)||0)+1/(k+j+1)));
 const out=[...docs].sort((a,b)=>b[1]-a[1]);
 return [out[0][0]==="B",["两路排序","K="+k,docs.size+" 份文档","首位 "+out[0][0]],out.map(([s,n])=>s+"   "+n.toFixed(5)).join("\n"),"融合可以扩大候选范围，重排只能重排已经进入候选的内容。"];
});
add([589,591,1151,1152,1154,1155,1247],"位点和业务结果的提交顺序","分区内依次收到 40、41、42，只处理完 40 与 42。让重启后既不漏掉 41，也不重复生效 42。",[
 R("提交的下一条位点",43,40,43),P("重复请求","重复写入","按业务键去重")],
 "本例是外部结果表。下次从已提交的位点开始，已生效的 40 与 42 均有唯一业务键。",(offset,guard)=>{
 const replay=[40,41,42].filter(i=>i>=offset),repeat=guard?0:replay.filter(i=>i!==41).length;
 return [offset===41&&!repeat,["完成 40、42","位点 "+offset,"重放 "+replay.length,"重复 "+repeat],
 "重启后读取 "+(replay.join("、")||"无")+"\n遗漏 41 "+(replay.includes(41)?"否":"是")+"\n重复生效 "+repeat+" 条","以连续完成的边界提交，尽量减少重放。仅提交消费位点无法让外部数据库自动获得事务保证。"];
});
add([1250,2322],"失败消息的重试预算","每次处理需 1 秒，故障在第 4 秒恢复。用有限重试让消息成功，并使永久失败样本在 12 秒内进入隔离队列。",[
 R("最多重试次数",0,0,6),R("每次重试前等待（秒）",1,1,5),P("超限后","留在原队列立即再试","记录原因后隔离")],
 "首次执行不算重试。每次从处理开始时判断是否恢复，等待从上一次处理结束算起。",(n,w,stop)=>{
 const ts=list(n+1,i=>i*(1+w)),ok=ts.find(x=>x>=4),end=ts.at(-1)+1;
 return [ok!=null&&stop&&end<=12,["最多 "+(n+1)+" 次","间隔 "+w+" 秒",ok==null?"未恢复":"成功",stop?"隔离":"仍在重试"],"计划开始时刻 "+ts.join("、")+" 秒\n瞬时故障 "+(ok==null?"未成功":(ok+1)+" 秒完成")+"\n永久故障 "+(stop?end+" 秒后隔离":"循环阻塞"),"重试次数取决于具体库与配置。隔离后还需要告警、可追溯的回放和幂等保护。"];
});
add([619],"向量归一化与排名","查询向量为 (1,0)。让方向最接近的 A 排第一，并同时返回两个不同的候选。",[
 P("打分","原始内积","归一化后内积"),R("K",1,1,3)],
 "样本 A=(1,0)，B=(4,3)，C=(0,2)。手算二维向量对照，不下载模型，不连接向量数据库。",(norm,k)=>{
 const docs=[["A",1,0],["B",4,3],["C",0,2]].map(([name,x,y])=>[name,norm?x/Math.hypot(x,y):x]).sort((a,b)=>b[1]-a[1]);
 return [norm&&k===2,["二维向量",norm?"单位长度":"原始长度","K="+k,"首位 "+docs[0][0]],docs.map(([name,x])=>name+"   "+x.toFixed(3)).join("\n")+"\n入选 "+docs.slice(0,k).map(x=>x[0]).join("、"),"向量长度会影响原始内积。选择相似度时要与编码模型、索引和业务目标一致。"];
});
add([199,2081],"单机 GPU 与 CPU 联合调度","训练总计需要 4 张卡和至少 12 核 CPU。选出可一次满足全部副本的布局。",[
 P("训练方式","单 Pod 4 卡","双 Pod 各 2 卡"),R("每个 Pod 请求的 CPU 核数",12,2,80,2),P("程序能力","仅支持单机","已验证多机通信")],
 "节点 A 剩 2 卡、26 核，节点 B 剩 2 卡、6 核。内存满足且配额充足。模型按整组准入，单 Pod 不跨节点。",(split,cpu,dist)=>{
 const count=1+split,cards=4/count,fits=[26,6].map(n=>cards<=2&&cpu<=n),n=fits.filter(Boolean).length,valid=n>=count&&cpu*count>=12&&(!split||dist);
 return [valid,[count+" 个副本","单副本 "+cards+" 卡",n+" 台可用",valid?"可运行":"未满足"],fits.map((ok,i)=>"节点 "+(i?"B":"A")+"    "+(ok?"资源满足":cards>2?"单节点 GPU 不足":"CPU 不足")).join("\n")+"\n总 CPU 请求 "+count*cpu+"\n运行方式 "+(split&&!dist?"程序不支持多机":"匹配"),"资源整组满足后还要验证程序、网络、存储和队列约束。仅把一个任务拆成两份不会自动得到分布式能力。"];
});
add([2137],"显存峰值与有效批量","单卡 24 GiB，至少预留 2 GiB。保持每次参数更新使用 32 个样本，调节微批量和累积次数。",[
 R("微批量",16,1,32),R("梯度累积次数",1,1,32),P("激活策略","全部保留","分段重算")],
 "示意固定占用 14 GiB，激活每样本 1 GiB，重算后按 0.5 GiB 算。忽略临时工作区和额外通信。",(batch,steps,recompute)=>{
 const peak=14+batch*(recompute ? 0.5 : 1),size=batch*steps;
 return [peak<=22&&size===32,["固定 14 GiB","激活 "+(peak-14),"峰值 "+peak,"有效批量 "+size],"每次更新 "+size+" 个样本\n预估余量 "+(24-peak)+" GiB\n"+(recompute?"重算会增加计算量":"保留激活"),"即使有效批量相等，仍要核对损失缩放、归一化与学习率设置。"];
});
add([760,826],"可用内存与持续回收压力","两台主机空闲内存都很低。找出发生持续换页的那台，并保留至少 7 个并发任务且不超过预算。",[
 P("选择主机","A · 大量文件缓存","B · 持续换入换出"),R("保留的并发任务",12,4,12)],
 "A 可用 6 GiB，换入换出近零。B 可用 0.2 GiB，持续换入换出且延迟上升。B 可供任务使用 8 GiB，每任务需 1 GiB。",(node,n)=>{
 const delta=n-8;
 return [node&&delta<=0&&n>=7,["空闲均偏低",node?"B 有压力":"A 可回收",n+" 个任务",delta>0?"超预算":"未超预算"],"目标主机 B · 至少保留 7 个任务\n需求 "+n+" GiB\n超出 "+Math.max(0,delta)+" GiB\n"+(node?"已选持续换页的主机":"需结合可用量和换页趋势"),"降低并发只是演练中的止损方案。验收需要比较延迟、换页速率与吞吐量。"];
});
add([825,2296],"采样窗口里的 CPU 热点","一台四核主机有两个长驻进程。找出最近 3 秒持续占用最高的进程，不能拿生命周期均值代替当前值。",[
 P("查看窗口","启动以来","最近 3 秒"),P("调查对象","PID 101","PID 202")],
 "启动以来平均值 101 为 80%，202 为 20%。短窗口分别消耗 0.3 和 4.5 个 CPU 秒，一个核心满载记作 100%。",(recent,pid)=>{
 const vals=recent?[10,150]:[80,20];
 return [recent&&pid===1,[recent?"3 秒":"全生命周期","101 · "+vals[0]+"%","202 · "+vals[1]+"%","选中 "+[101,202][pid]],"PID 101  "+vals[0]+"%\nPID 202  "+vals[1]+"%\n短窗口 202 占整机算力 37.5%","同一时段内对比多轮样本、线程热点与业务负载。确认进程身份后再考虑处置。"];
});
add([817,884],"服务路由、端点与端口","网关收到请求，后端 Pod 已就绪且监听 8080。逐层对齐主机名、服务标签和目标端口。",[
 P("请求的 Host","其它站点","目标站点"),P("服务选择器","app=old","app=orders"),P("目标端口","80","8080")],
 "只模拟一条路径。目标站点对应订单服务，实际标签 app=orders，外层服务端口 80。",(host,label,port)=>{
 const state=!host?"路由未命中":!label?"没有可用端点":!port?"上游连接被拒":"收到响应";
 return [host&&label&&port,["入口",host?"已匹配":"未匹配",label?"1 个端点":"0 个端点",state],"路由 "+(host?"匹配":"不匹配")+"\n选择器 "+(label?"匹配":"不匹配")+"\n转发端口 "+(port?"8080":"80")+"\n首个失败点 "+state,"先找首个不满足的条件，再向下一层验证。不同网关可能将问题映射成不同的状态码。"];
});
add([2127,2128],"日志高峰与回写积压","日志持续写入 10 秒。积压不能超过 300 MiB，高峰结束后需在 3 秒内消化完。",[
 R("高峰写入量（MiB/s）",160,100,200,10),R("持续回写量（MiB/s）",90,50,150,10)],
 "初始积压为零，忽略其它写入。每秒积压增量为写入量减回写量，积压不低于零。",(write,flush)=>{
 const q=Math.max(0,write-flush),drain=10*q/flush;
 return [10*q<=300&&drain<=3,["持续 10 秒","净增 "+q,"积压 "+10*q,"排空 "+drain.toFixed(1)+" 秒"],[2,4,6,8,10].map(t=>t+" 秒   "+t*q+" MiB").join("\n")+"\n排空耗时 "+drain.toFixed(2)+" 秒","积压趋势需与设备队列、写延迟和应用等待对齐。不能单凭 iowait 定位进程。"];
});

const api={byId,labs};
if(typeof module!=="undefined")module.exports=api;
else root.BankLabs=api;
})(globalThis);
