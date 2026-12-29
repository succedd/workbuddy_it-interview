// Loaded only by the career tab. Editorial practice prompts, independent of the question bank.
window.ITICareer=(()=>{
'use strict';
const backgrounds={start:'零基础先体验',dev:'开发',ops:'运维 / 技术支持',biz:'产品 / 业务',data:'数据 / 测试',ml:'算法 / 研究'};
const tracks=[
 {id:'developer',name:'大模型应用开发',group:'dev',terms:'AI 应用开发 · RAG · 知识库',level:'会写接口',
  work:'把内部文档做成能标明出处、资料不全时会追问的问答系统。',
  skills:'先用 Python 调通接口，再练文档切分、向量检索和引用核对。',
  read:['ai-api','ai-rag'],lab:'local-rag',action:'练检索与拒答',q:86,
  task:'做一份问答对照表。用同一组问题比较两种检索阈值，分别记录命中文档、引用错误和无依据回答。',
  ask:'知识库里有答案，助手却答错，先改提示词吗？',answer:'先看正确段落有没有被检索到，再核对传给模型的上下文。固定证据重测，才能区分检索和生成错误。'},
 {id:'agent',name:'智能体开发',group:'dev',terms:'AI Agent · MCP · 工作流',level:'会写接口',
  work:'让助手按步骤查订单、核对权限，在关键操作前请人确认。',
  skills:'从结构化参数开始，补工具调用、状态管理、超时处理和权限校验。',
  read:['ai-agent','ai-mcp'],lab:'agent-mcp',action:'练工具调用',q:1270,
  task:'画一份查单流程图。给出正常、无权限、工具超时三条运行记录，标出停止条件和转人工的位置。',
  ask:'工具超时，怎么避免重复提交？',answer:'区分只读查询与写操作。写入前分配唯一请求号，超时先查状态，结果不明时交给人工复核。'},
 {id:'product',name:'AI 产品经理',group:'biz start',terms:'AI 产品经理 · 大模型产品 · AI PM',level:'先做需求分析',
  work:'判断哪些问题值得交给 AI，明确出错时谁接手、上线后看什么。',
  skills:'会梳理用户流程，再补模型边界、评测样本、成本和验收标准。',
  read:['ai-app-terms','ai-eval-safety'],lab:'eval-metrics',action:'比较误报与漏报',q:973,
  task:'为客服助手写一页需求。列出能答、必须追问和必须转人工的各两种情况，写清正确答复率和错误承诺率的分母。',
  ask:'自动回复比例提高了，算成功吗？',answer:'对比同类工单的解决率、重复咨询和错误承诺。先定风险上限，再看节省的时间能否覆盖复核成本。'},
 {id:'solution',name:'AI 解决方案与售前',group:'biz ops',terms:'AI 售前 · 解决方案工程师 · POC',level:'懂业务与系统',
  work:'把客户的模糊需求变成可验证的小规模试用方案，说明成本和边界。',
  skills:'练需求访谈、知识库架构、容量估算，以及如何与客户约定验收方法。',
  read:['ai-rag','rag-customer-acceptance'],lab:'local-rag',action:'验证知识库方案',q:1183,
  task:'为企业客服做一页试点方案，列出数据来源、授权范围、测试问题和验收人，再举一个现有方案无法处理的反例。',
  ask:'客户要求准确率 99%，如何回应？',answer:'先约定问题范围、样本来源和正确判定规则。将无资料问题单列，给出试点结果及误差，再讨论承诺。'},
 {id:'support',name:'大模型技术支持',group:'ops',terms:'云售后 · AI 技术支持 · 推理排障',level:'熟悉 Linux 和网络',
  work:'接到接口报错或首字变慢的工单，复现问题，跟进恢复并向客户解释。',
  skills:'从 HTTP、日志和容器入手，补限流、首字延迟、排队和 GPU 显存。',alias:'运维 Docker 客户服务',
  read:['api-ticket','inference-diagnosis'],lab:'support-diagnosis',action:'排查模拟工单',q:1181,
  task:'写一份脱敏故障单，包含时间线、影响范围、两条证据、未验证假设、恢复验证和一段客户回复。',
  ask:'客户说模型慢，第一轮要什么证据？',answer:'收集时间窗、请求编号、输入长度、并发和首字耗时。对照网关、排队与推理耗时，给出下次反馈时间，不索要密钥。'},
 {id:'fde',name:'AI 现场部署工程师',group:'ops dev',terms:'FDE · 前线部署 · 私有化交付',level:'能开发和交付',
  work:'到客户环境接数据、写集成代码，把演示原型变成可验收、可回退的服务。',
  skills:'补 Python、容器部署、接口联调、权限隔离和版本回退。确认岗位是否需要长期驻场。',alias:'实施 运维 Docker 现场交付',
  read:['ai-serving','rag-customer-acceptance'],lab:'deployment-queue',action:'模拟上线压力',q:1183,
  task:'提交一套交付清单。写清依赖版本、权限、验收样例、停止上线的条件和回退后怎样复测。',
  ask:'演示正常，到了客户内网就失败怎么办？',answer:'先核对依赖、网络可达性、证书与服务身份，再用脱敏样例逐段验证。保留旧版并明确回退责任人。'},
 {id:'infra',name:'GPU 集群运维',group:'ops',terms:'AI Infra · 智算运维 · K8s',level:'熟悉容器与集群',
  work:'维护训练和推理集群，排查任务排不上、显卡不可用或节点异常。',
  skills:'从 Linux、Docker 和 Kubernetes 调度入手，再补驱动、设备插件与显存监控。',alias:'算力 SRE GPU运维 训练平台',
  read:['ai-infra-terms','ai-gpu-lab'],lab:'support-diagnosis',action:'练故障定位',q:1181,
  task:'画出任务一直等待的排查树。用模拟事件区分资源不足、节点限制和设备未上报，每一支配一个验证方法。',
  ask:'有空闲显卡，为什么任务仍在等待？',answer:'先读调度事件，对照单节点可分配卡数、资源申请、配额、标签和污点。整机空闲率无法说明任务能否调度。'},
 {id:'serving',name:'模型部署与推理优化',group:'dev ops ml',terms:'推理加速 · vLLM · 模型部署',level:'有性能分析基础',
  work:'在显存和预算限制内，平衡首字速度、吞吐量和回答质量。',
  skills:'学会测量延迟分布，再补 GPU 显存、量化、批处理和 KV 缓存。',alias:'AI Infra 运维',
  read:['ai-serving','inference-diagnosis'],lab:'llm-kv',action:'估算缓存占用',q:1177,
  task:'交一份容量表。固定模型，比较两种上下文长度与并发组合，注明估算假设，区分模拟值与实测值。',
  ask:'吞吐量上去了，为什么用户感觉更慢？',answer:'大批次可能增加等待。固定输入输出长度和负载，分别比较排队、首字延迟的第 95 百分位和每秒生成量。'},
 {id:'platform',name:'AI 平台开发',group:'dev ops',terms:'MLOps · 模型平台 · AI 网关',level:'有后端基础',
  work:'为多支团队提供统一的模型接入、用量管理、版本发布和监控能力。',
  skills:'补多租户鉴权、配额、版本路由、指标监测和灰度发布。',alias:'AI Infra 框架开发 K8s',
  read:['ai-api','ai-release-lab'],lab:'deployment-queue',action:'模拟排队和限流',q:1183,
  task:'设计两个团队共用的模型网关，提交接口示例和配额表，演示一方突发流量时如何保护另一方。',
  ask:'怎么发现新版本只影响一个团队？',answer:'按团队和版本拆分成功率、延迟、费用与抽检结果，和同类对照流量比较，达到阈值就切回旧版本。'},
 {id:'annotation',name:'AI 训练师与数据标注',group:'start data biz',terms:'数据标注 · AI 训练师 · 质检',level:'先练规则判断',
  work:'给文本分类、核对答案、处理争议。专业领域可能要求行业经验。',
  skills:'从读规则、识别边界和隐私保护开始，再学抽检和一致率。部分训练师岗位还要求脚本或模型评测。',
  read:['annotation-guidelines','qa-sampling'],lab:'foundation-classification',action:'理解分类',q:793,
  task:'给 10 条模拟工单分类，导出结果。挑出两条容易误判的工单，为每条补一条规则和一个反例。',
  ask:'两人给同一条工单打了不同标签怎么办？',answer:'先记录各自依据，再找规则遗漏。交由复核人裁决，更新版本并重查受影响的同类样本。'},
 {id:'evaluation',name:'模型评测与 AI 测试',group:'data dev',terms:'大模型测试 · 模型评测 · QA',level:'有测试思维',
  work:'设计能暴露错误的题目，比较不同版本的回答，给出能否发布的依据。',
  skills:'从测试用例和评分标准入手，再补 Python 批量调用、人工复核与回归测试。',
  read:['rubric-review','ai-release-lab'],lab:'eval-metrics',action:'练评测指标',q:791,
  task:'做一份客服回归集，覆盖正确回答、缺资料、证据冲突和越权。对两版输出匿名评分，附一条分歧及裁决理由。',
  ask:'总体得分更高，能直接上线吗？',answer:'按风险类型拆分，核查严重错误和样本覆盖率。高风险用例失败时先修复，再跑同一套回归。'},
 {id:'analysis',name:'AI 数据分析',group:'data biz',terms:'数据科学 · 数据分析师 · 效果分析',level:'会用表格和 SQL',
  work:'分析哪些人遇到什么问题，判断新功能有没有减少重复咨询。',
  skills:'先补 SQL、去重、分组与统计基础，再学对照实验、抽样和指标口径。',
  read:['qa-sampling','ai-eval-safety'],lab:'eval-metrics',action:'比较分类指标',q:791,
  task:'用模拟表格按问题类型计算转人工率，保留分子分母。写出总体变好但某一类变差的例子，并解释原因。',
  ask:'上线后投诉率下降，能归功于 AI 吗？',answer:'先排除流量结构、节假日和口径变化，再比较同类人群的对照结果，说明样本量和不确定性。'},
 {id:'training',name:'大模型算法与微调',group:'ml',terms:'大模型训练 · NLP · SFT · LoRA',level:'有机器学习基础',
  work:'准备训练样本，选择模型适配方法，验证新能力和原有能力的变化。',
  skills:'需要 Python、概率和深度学习基础，继续补训练验证集划分、过拟合和参数高效微调。',
  read:['ai-llm-basics','ai-finetune'],lab:'llm-sft-lora',action:'理解微调',q:88,
  task:'写一份对比实验计划。固定未参与训练的测试集，比较提示词方案和微调方案，列出质量、成本和失败样例。',
  ask:'产品资料每天变，适合天天微调吗？',answer:'先验证检索更新能否满足时效和引用要求。若问题在固定格式或行为，再用独立测试集评估微调收益。'},
 {id:'vision',name:'视觉与多模态算法',group:'ml',terms:'计算机视觉 · CV · 多模态 · VLM',level:'有图像和算法基础',
  work:'让模型理解图片和文字，定位识别、检测或图文问答出错的原因。',
  skills:'先补图像表示、卷积和样本标注，再练目标检测指标、图文对齐和跨场景验证。',
  read:['ai-nn-terms','rubric-review'],lab:'cnn-filter',action:'观察卷积效果',q:792,
  task:'选取可公开使用的图片，按清晰、遮挡、弱光分组。整理图文问答错例，区分看错目标、读错文字和无依据推断。',
  ask:'平均准确率很高，为什么夜间还是漏检？',answer:'检查夜间样本占比和标注一致性。分场景比较召回与误报，再用独立夜间样本验证改进。'}
];
const signals=[
 ['智联招聘 · 2026 上半年','智能体开发人才需求同比增长 244%，AI 产品经理职位数同比增长 87.7%。增速不能说明哪个岗位数量更多。','中国金融信息网 · 7 月 18 日','https://www.cnfin.com/gs-lb/detail/20260718/4442499_1.html'],
 ['前程无忧 · 2027 届校招调研','岗位类型调研中，AI 应用开发占 53.9%，平台或框架开发占 37.5%，解决方案或售前占 31.1%。该调研仅反映校招样本。','新京报贝壳财经 · 8 月 25 日','https://k.sina.com.cn/article_1644114654_61ff32de020028sdy.html'],
 ['BOSS 直聘 · 2026 年 9 月开放日','大模型应用团队有不同分工。看职位描述时，找出它主要要求适配模型、接入业务，还是验证和改进效果。','深圳新闻网 · 9 月 17 日','https://www.sznews.com/news/content/2026-09/17/content_32174182.htm'],
 ['脉脉 · 2026 年 1 至 7 月','在平台新经济行业样本中，现场部署工程师在技术岗中扩招增速居前。看岗位时要核对现场开发、出差和交付责任。','凤凰网科技 · 9 月 16 日','https://finance.sina.com.cn/stock/relnews/hk/2026-09-16/doc-iniryvca3410090.shtml'],
 ['企业岗位实例 · 2026 年 12 月','中国银行的智能体平台研发岗位同时涉及模型管理、工具编排和评测。读招聘要求时，可以据此区分平台工程和单个助手开发。','中国银行 · 招聘岗位及人员需求表（PDF 第 4 页）','https://pic.bankofchina.com/bocappd/appform/202612/P020261222397216105321.pdf#page=4']
];
function mount(root,{get,link,esc,courses,roles,doc}){
 const chapters=new Map(courses.map(c=>[c.path.split('/').pop(),c]));
 const selected=tracks.find(t=>t.id===get('role'));
 const first=get('background');
 function card(t){
  const role=roles.find(r=>r.key===t.id);
  const readings=t.read.map(k=>chapters.get(k)).map(c=>doc(c.path,c.title.split('：')[0])).join('');
  const extra=role?link(role.href,role.action)+link('/ai?view=interview&set='+t.id+'#ai-review','练岗位题组'):t.id==='agent'?link('/position/111','智能体题单'):'';
  const project=['product','evaluation','annotation'].includes(t.id)?link('/ai?view=project','做 10 条客服工单'):'';
  return '<article class="aic-card" data-role="'+t.id+'"><div class="aic-meta"><span class="aic-chip">'+esc(t.level)+'</span></div>'+
   '<h2>'+esc(t.name)+'</h2><p>'+esc(t.work)+'</p><p class="job-terms">搜职位用　'+esc(t.terms)+'</p>'+
   '<details class="job-guide"'+(selected===t?' open':'')+'><summary>学习路线、作品与面试</summary>'+
   '<h3>先学什么</h3><p>'+esc(t.skills)+'</p><div class="aic-links">'+readings+'</div>'+
   '<h3>做一份能展示的作品</h3><p>'+esc(t.task)+'</p><div class="aic-actions">'+link('/ai?view=lab&experiment='+t.lab+'&fromRole='+t.id,t.action,'aic-primary')+project+'</div>'+
   '<h3>模拟面试</h3><p>'+esc(t.ask)+'</p><details><summary>参考思路</summary><p>'+esc(t.answer)+'</p></details>'+
   '<div class="aic-links">'+link('/question/'+t.q,'练相关原题')+extra+'</div></details></article>';
 }
 root.innerHTML='<section class="aic-section ai-career"><div class="aic-head"><h1>AI 职业发展</h1>'+
  '<p>想做应用，先看智能体和知识库。做过运维，可以从技术支持、现场部署或算力平台切入。还不会编程，可以先试工单标注。</p></div>'+
  '<details class="ai-fold job-sources"><summary>招聘趋势与来源 · 智能体开发、AI 产品和现场部署为什么值得看？</summary>'+
  '<p>整理于 2026 年 12 月 29 日。各平台统计范围不同，以下方向按工作内容整理，不代表全国实时排名。练习与面试建议由本站设计。</p>'+
  signals.map(([h,p,title,url])=>'<section><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+' ↗</a></section>').join('')+'</details>'+
  '<div class="job-filters" role="group" aria-label="按已有经验筛选">'+Object.entries({'':'全部方向',...backgrounds}).map(([key,value])=>'<button type="button" data-bg="'+key+'" aria-pressed="false">'+value+'</button>').join('')+'</div>'+
  '<div class="aic-filter"><label>搜岗位或技能<input id="job-query" type="search" maxlength="80" placeholder="例如 GPU、售前、RAG、AI 训练师"></label><button type="button" class="aic-button" id="job-reset">重置</button></div>'+
  '<p id="job-count" role="status"></p><div class="aic-grid aic-roles">'+tracks.map(card).join('')+'</div>'+
  '<div class="aic-actions">'+link('/ai?view=main#ai-prereq','查看基础要求')+link('/ai?view=interview','进入 AI 面试 →')+'</div></section>';
 const search=root.querySelector('#job-query'),status=root.querySelector('#job-count'),buttons=root.querySelectorAll('[data-bg]');
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·/]+/g,'');
 const rows=tracks.map(t=>({t,el:root.querySelector('[data-role="'+t.id+'"]'),index:normalize([t.name,t.terms,t.alias||'',t.skills,t.work,t.group.split(' ').map(k=>backgrounds[k]).join(' ')].join(' '))}));
 let group=!selected&&Object.hasOwn(backgrounds,first)?first:'',only=selected;
 function draw(){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(!only&&group===b.dataset.bg)));
  const keys=search.value.trim().toLowerCase().split(/\s+/).map(normalize);
  let count=0;
  for(const {t,el,index} of rows){
   el.hidden=only?t!==only:!!((group&&!t.group.split(' ').includes(group))||keys.some(k=>!index.includes(k)));
   if(!el.hidden)count++;
  }
  root.querySelector('.aic-roles').classList.toggle('job-single',count===1);
  status.textContent=only?'已定位到「'+only.name+'」，选全部方向可查看其他岗位。':count?'找到 '+count+' 个方向 · 展开查看学习顺序和作品要求':'没有匹配的岗位。试试简短的技能词，或重置筛选。';
 }
 function update(){
  only=null;
  if(get('role')||get('background')){
   const url=new URL(location.href);url.searchParams.delete('role');url.searchParams.delete('background');
   if(group)url.searchParams.set('background',group);
   history.replaceState(history.state,'',url);
  }
  draw();
 }
 buttons.forEach(b=>b.onclick=()=>{group=b.dataset.bg;search.value='';update();});
 search.oninput=update;
 root.querySelector('#job-reset').onclick=()=>{group='';search.value='';rows.forEach(({el})=>el.querySelectorAll('details').forEach(d=>d.open=false));update();search.focus();};
 draw();
}
return Object.freeze({mount});
})();
