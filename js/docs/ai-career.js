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
// Local rules only. Free text never becomes markup, a URL, a search term or a storage key.
const skills=[
 ['Linux',/\b(?:linux|unix|ubuntu|centos|shell)\b/i,'ops/basic/fs-basics'],
 ['Docker',/\bdocker\b|容器化/i,'devops/basic/devops-basic-1'],
 ['Kubernetes',/\b(?:kubernetes|k8s|kubectl)\b|容器编排|集群调度/i,'ai-gpu-lab'],
 ['GPU',/\b(?:gpu[s]?|cuda|nvidia|nccl|显卡)\b|显卡|显存|智算/i,'ai-infra-terms'],
 ['网络排障',/网络排[障查]|网络故障|TCP\/IP|网络诊断/i,'devops/basic/devops-basic-4'],
 ['技术支持',/技术支持|售后|客户支持|服务工单|故障处理|工单|排障|故障排查/,'api-ticket'],
 ['API',/\b(?:apis?|https?|restful|json|grpc)\b|接口调用|接口联调/i,'ai-api'],
 ['Python',/\bpython(?:[23](?:\.\d+)?)?\b/i,'python/basic/py-syntax'],
 ['Git',/\b(?:git|github|gitlab)\b/i,'devops/basic/devops-basic-2'],
 ['RAG',/\brag\b|检索增强|知识库问答|文档检索/i,'ai-rag'],
 ['向量检索',/向量检索|向量数据库|向量化|\b(?:embedding[s]?|milvus|faiss)\b/i,'ai-embedding'],
 ['提示词',/提示词|提示工程|\bprompts?\b/i,'ai-prompt'],
 ['智能体',/智能体|工具调用|\b(?:agents?|langgraph|function calling)\b/i,'ai-agent'],
 ['MCP',/\bmcp\b|模型上下文协议/i,'ai-mcp'],
 ['产品设计',/产品经理|产品设计|产品规划|需求分析|用户调研|\bprd\b/i,'ai-app-terms'],
 ['售前方案',/解决方案|售前|概念验证|\bpoc\b/i,'rag-customer-acceptance'],
 ['现场交付',/现场部署|前线部署|驻场|项目交付|私有化交付|客户交付|\bfde\b/i,'rag-customer-acceptance'],
 ['模型部署',/模型部署|推理服务|推理部署|私有化部署|\b(?:vllm|ollama|triton)\b/i,'ai-serving'],
 ['推理优化',/推理优化|推理加速|量化|首字延迟|\b(?:ttft|kv[ -]?cache|tensorrt)\b/i,'inference-diagnosis'],
 ['模型平台',/模型平台|模型网关|灰度发布|训练平台|\bmlops\b/i,'ai-release-lab'],
 ['数据标注',/数据标注|语料标注|标注员|标注规则|训练师|数据清洗/,'annotation-guidelines'],
 ['质检',/质检|抽检|一致率|一致性检验|抽样/,'qa-sampling'],
 ['模型评测',/模型测试|效果评估|评测|模型评估|模型评审|回归测试|测试用例/,'rubric-review'],
 ['数据分析',/数据分析|数据科学|统计分析|指标分析|AB测试|A\/B\s*测试/i,'qa-sampling'],
 ['SQL',/\b(?:sql|mysql|postgresql|hive)\b/i,'dba/basic/sql-basics'],
 ['模型训练',/模型训练|大模型算法|深度学习|预训练|\b(?:nlp|pytorch|transformers?)\b/i,'ai-llm-basics'],
 ['微调',/微调|\b(?:sft|qlora|lora|rlhf|dpo)\b/i,'ai-finetune'],
 ['计算机视觉',/计算机视觉|多模态|目标检测|图像识别|\b(?:yolo|opencv|vlm|cnn)\b/i,'ai-nn-terms']
];
// First entries distinguish adjacent roles. Generic tools alone do not select a career.
const profiles={
 developer:['RAG','向量检索','提示词','API','Python'],agent:['智能体','MCP','API','提示词','Python'],
 product:['产品设计','提示词','模型评测','数据分析'],solution:['售前方案','产品设计','RAG','模型部署'],
 support:['技术支持','网络排障','Linux','API','Docker','GPU'],fde:['现场交付','模型部署','API','Docker','Python'],
 infra:['Kubernetes','GPU','Docker','Linux','网络排障'],serving:['推理优化','模型部署','GPU','Python'],
 platform:['模型平台','API','Kubernetes','Git','Python'],annotation:['数据标注','质检','模型评测'],
 evaluation:['模型评测','质检','Python','数据标注'],analysis:['数据分析','SQL','质检','Python'],
 training:['微调','模型训练','Python','GPU'],vision:['计算机视觉','模型训练','Python']
};
function extract(text){
 const parts=text.normalize('NFKC').split(/[\n。；;，,！？!?]+/).map(s=>s.trim()).filter(Boolean);
 return skills.flatMap(([name,pattern,course])=>{
  const found=parts.filter(s=>pattern.test(s));
  if(!found.length)return [];
  const priority=s=>/无需|不要求|不需要|不限|非必|不强制|可选|优先|加分|更佳|最好|不作要求|不做要求/.test(s)?2:/必[须备]|要求|熟练|精通|掌握|熟悉/.test(s)?0:1;
  const level=Math.min(...found.map(priority));
  return [{name,course,level}];
 }).sort((a,b)=>a.level-b.level);
}
function suggest(items){
 const names=new Set(items.filter(i=>i.level!==2).map(i=>i.name));
 return tracks.map(t=>{
  const group=profiles[t.id],hits=group.filter(k=>names.has(k));
  return {t,hits,score:hits.length+(names.has(group[0])?3:0)};
 }).filter(x=>x.score>=2).sort((a,b)=>b.score-a.score).slice(0,2);
}
function assist(root,{selected,link,esc,chapters,doc,get}){
 const panel=root.querySelector('.jd-tool'),$=s=>panel.querySelector(s);
 const opts=arr=>arr.map(v=>'<option>'+esc(v)+'</option>').join('');
 panel.innerHTML='<summary>求职助手 · 分析招聘要求（JD）</summary>'+
  '<section><h2>准备搜索条件</h2><div class="jd-fields">'+
  '<label>目标岗位<select id="jd-target">'+tracks.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('')+'</select></label>'+
  '<label>搜索词<select id="jd-key"></select></label>'+
  '<label>工作城市<select id="jd-city">'+opts(['全国','成都','北京','上海','深圳','广州','杭州','南京','武汉','西安','重庆','苏州','长沙','天津','合肥','郑州','青岛','厦门','其他城市'])+'</select></label>'+
  '<label>工作经验<select id="jd-years">'+opts(['经验不限','实习','应届生','1年以内','1-3年','3-5年','5-10年','10年以上'])+'</select></label></div>'+
  '<label hidden id="jd-other">其他城市<input type="text" autocomplete="off" maxlength="20" placeholder="输入城市名"></label>'+
  '<div class="jd-copy"><input readonly aria-label="可复制的搜索条件" id="jd-phrase"><button type="button" class="aic-button">复制搜索条件</button></div>'+
  '<p class="jd-note" role="status" id="jd-copied"></p><p class="jd-note">可在 BOSS 直聘、智联招聘、前程无忧等平台搜索。若平台单独筛选城市和经验，请只复制岗位词。本站不查询实时职位。</p>'+
  '<button type="button" class="jd-text" id="jd-word">只复制岗位词</button></section>'+
  '<section><h2>对照招聘要求，找出要补的技能</h2><label for="jd-content">粘贴职位描述（JD）</label>'+
  '<textarea id="jd-content" rows="5" maxlength="12000" autocomplete="off" spellcheck="false" placeholder="例如：熟悉 Linux、Docker，掌握 K8s 调度，能定位 GPU 集群故障。"></textarea>'+
  '<p class="jd-note">仅在当前页面按关键词分析，不上传、不保存。请去掉姓名、电话和内部信息。最多 12000 字。</p>'+
  '<div class="jd-buttons"><button type="button" class="aic-primary" id="jd-run">分析这份 JD</button><button type="button" class="aic-button" id="jd-demo">填入示例</button><button type="button" class="jd-text" id="jd-clear">清空内容</button></div>'+
  '<p role="status" id="jd-summary"></p><div id="jd-result"></div></section>';
 const target=$('#jd-target'),word=$('#jd-key'),city=$('#jd-city'),other=$('#jd-other input'),years=$('#jd-years'),phrase=$('#jd-phrase'),copied=$('#jd-copied');
 const input=$('#jd-content'),out=$('#jd-result'),message=$('#jd-summary'),demo=$('#jd-demo');
 function refresh(){
  const custom=city.value==='其他城市';
  $('#jd-other').hidden=!custom;
  phrase.value=[word.value,custom?other.value.trim():city.selectedIndex?city.value:'',years.selectedIndex?years.value:''].filter(Boolean).join(' ');
  copied.textContent='';
 }
 let refreshRoutes;
 function choose(t){
  target.value=t.id;
  word.innerHTML=opts([...new Set([t.name,...t.terms.split(' · ')])]);
  refresh();refreshRoutes?.();
 }
 choose(selected||tracks[0]);
 target.onchange=()=>choose(tracks[target.selectedIndex]);
 for(const el of [word,city,years,other])el.oninput=refresh;
 async function copy(only){
  const value=only?word.value:phrase.value;
  try{
   await navigator.clipboard.writeText(value);
   copied.textContent='已复制'+(only?'岗位词':'搜索条件')+'，可粘贴到招聘平台。';
  }catch(_){
   phrase.focus();phrase.setSelectionRange(0,value.length);
   copied.textContent='浏览器未允许自动复制。已选中文字，请长按或按 Ctrl/Cmd + C 复制。';
  }
 }
 $('.jd-copy button').onclick=()=>copy(false);
 $('#jd-word').onclick=()=>copy(true);
 root.querySelectorAll('[data-job-pick]').forEach(b=>b.onclick=()=>{
  choose(tracks.find(t=>t.id===b.dataset.jobPick));
  panel.open=true;target.focus({preventScroll:true});panel.scrollIntoView({block:'start'});
 });
 if(get('tool')==='jd')panel.open=true;
 function invalidate(){
  refreshRoutes=null;out.onchange=null;
  message.textContent='';out.replaceChildren();demo.hidden=!!input.value;
 }
 input.oninput=invalidate;
 $('#jd-clear').onclick=()=>{input.value='';invalidate();input.focus();};
 demo.onclick=()=>{
  input.value='负责 GPU 集群运维，熟悉 Linux 和 Docker，掌握 Kubernetes 调度。需要排查显存不足和网络故障，有 Python 经验优先。';
  invalidate();input.focus();
 };
 function pathOf(key){
  return key&&(chapters.get(key)?.path||key);
 }
 function route(t,hits){
  const c=chapters.get(t.read[0]);
  return '<div class="jd-route"><h3>'+esc(t.name)+'</h3><p class="jd-note">'+(hits?'相关技能　'+esc(hits.join('、')):'按所选目标岗位推荐')+'</p>'+
   '<div class="aic-links">'+doc(c.path,c.title.split('：')[0])+link('/ai?view=lab&experiment='+t.lab+'&fromRole='+t.id,t.action)+link('/question/'+t.q,'练一道面试题')+'</div></div>';
 }
 $('#jd-run').onclick=()=>{
  invalidate();
  if(!input.value.trim()){message.textContent='请先粘贴招聘要求，或填入示例试用。';input.focus();return;}
  const items=extract(input.value);
  if(!items.length){message.textContent='未识别出已收录的技能。请补充岗位职责、工具名或任职要求，例如 Python、模型评测。';return;}
  const core=items.filter(i=>i.level!==2),optional=items.filter(i=>i.level===2);
  message.textContent='识别到 '+items.length+' 项技能，含 '+optional.length+' 项优先、可选或否定表述。请对照原文确认。';
  const choices=list=>'<div class="jd-checks">'+list.map(i=>'<label><input type="checkbox" value="'+esc(i.name)+'">'+esc(i.name)+'</label>').join('')+'</div>';
  out.innerHTML=(core.length?'<h3>勾选你已掌握的技能</h3>'+choices(core):'')+
   (optional.length?'<h3>单独核对，不计入待补清单</h3><p>'+esc(optional.map(i=>i.name).join('、'))+'</p>':'')+
   (core.length?'<div class="jd-plan" aria-live="polite"></div><h3>对应学习路线</h3><div class="jd-routes"></div>':'')+
   '<p class="jd-note">关键词可能遗漏或误判。勾选只用于本次自查，不计算录用概率。</p>';
  if(!core.length)return;
  const routes=$('.jd-routes'),matches=suggest(items);
  function renderRoutes(){
   routes.innerHTML=matches.length?matches.map(m=>route(m.t,m.hits)).join(''):route(tracks[target.selectedIndex]);
  }
  renderRoutes();
  function plan(){
   const have=new Set([...out.querySelectorAll('input:checked')].map(b=>b.value)),todo=core.filter(i=>!have.has(i.name));
   const list=todo.map(i=>i.course?doc(pathOf(i.course),'学 '+i.name):'<span>'+esc(i.name)+' · 暂无直达课程</span>');
   $('.jd-plan').innerHTML='<strong>已掌握 '+have.size+' 项 · 待确认或补习 '+todo.length+' 项</strong>'+
    (todo.length?'<p>建议先核对「'+esc(todo[0].name)+'」，再按岗位要求安排学习。</p><div class="aic-links">'+list.join('')+'</div>':'<p>已勾选全部技能。试着用下面的实验和面试题验证一下。</p>');
  }
  out.onchange=plan;plan();
  refreshRoutes=renderRoutes;
 };
}
// Order follows the numeric schema in tools/ai-market/sync.py on the default branch.
const cityNames='北京 上海 深圳 广州 杭州 成都 南京 武汉 西安 苏州 重庆 合肥 长沙 天津 郑州 青岛 厦门 济南 大连 宁波 东莞 珠海 福州 无锡 沈阳 昆明 南昌 佛山 贵阳 哈尔滨 长春 石家庄 太原 南宁 海口 常州 南通 惠州 嘉兴'.split(' ');
const tagNames='大模型 智能体 多模态 机器学习 深度学习 自然语言 计算机视觉 数据标注 推理优化 强化学习 RAG 具身智能'.split(' ');
const tagLessons='ai-llm-basics ai-agent ai-llm-terms ai-concepts-map ai-nn-terms ai-llm-basics ai-nn-terms annotation-guidelines ai-serving ai-llm-terms ai-rag'.split(' ');
function market(root,{get,link,esc,chapters}){
 const panel=root.querySelector('.ai-market'),out=panel.querySelector('.market-content');
 const sum=a=>a.reduce((x,y)=>x+y,0),num=x=>x.toLocaleString('zh-CN');
 const source='<a href="https://github.com/lijiaqi-AI-Product-Manager/job_radar/releases/tag/data-latest" target="_blank" rel="noopener noreferrer">Job Radar 公开索引 ↗</a>';
 const date=ms=>new Date(ms+28800000).toISOString().slice(0,16).replace('T',' ');
 const label=ms=>date(ms).slice(5,10).replace('-','/');
 let busy=false,loaded=false;
 function rows(labels,values,n,role=false){
  const ranking=values.map((v,i)=>({i,v})).filter(r=>r.v>0).sort((a,b)=>b.v-a.v).slice(0,n);
  if(!ranking.length)return '<p>本期暂无匹配项</p>';
  return '<ol>'+ranking.map(({i,v})=>'<li><span>'+(role?link('/ai?view=career&role='+tracks[i].id,labels[i]):labels===tagNames&&chapters.has(tagLessons[i])?link('/docs/'+chapters.get(tagLessons[i]).path,labels[i]):esc(labels[i]))+
   '</span><b>'+num(v)+'</b><meter aria-hidden="true" min="0" max="'+ranking[0].v+'" value="'+v+'"></meter></li>').join('')+'</ol>';
 }
 function render(m){
  if(m.schema!==1||!Number.isSafeInteger(m.asOf)||!Number.isSafeInteger(m.count)||m.count<1||m.asOf<1700000000||m.asOf>4102444800||
   ![[m.cities,39],[m.tags,12],[m.series,14],[m.types,3],[m.roles,14]].every(([a,n])=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=2000000))||sum(m.types)!==m.count)throw Error('invalid');
  const time=m.asOf*1000,week=sum(m.series.slice(7)),prev=sum(m.series.slice(0,7)),delta=week-prev;
  const days=n=>label(time-n*86400000);
  const metric=(title,value,small)=>'<div><span>'+title+'</span><strong>'+num(value)+'</strong><small>'+small+'</small></div>';
  const changes=delta===0?'与前一周持平':(delta>0?'比前一周多 ':'比前一周少 ')+num(Math.abs(delta))+' 条';
  out.innerHTML='<p class="market-meta">数据截至 '+date(time)+'（北京时间） · '+source+'</p>'+
   (m.snapshot?'<p class="market-backup">暂时无法读取最新汇总，当前为已核验快照。 <a href="https://github.com/succedd/workbuddy_it-interview/blob/ai-market-data/market.json" target="_blank" rel="noopener noreferrer">核对汇总文件 ↗</a></p>':'')+
   (Date.now()-time>72*3600000?'<p class="market-old">数据已超过 72 小时，以下为历史样本。</p>':'')+
   '<div class="market-metrics">'+metric('近期样本',m.count,'去重后 · 39 城范围')+
   metric('近 7 天新收录',week,days(7)+' 至 '+days(1))+metric('前 7 天新收录',prev,days(14)+' 至 '+days(8))+'</div>'+
   '<p><b>'+changes+'。</b>新收录按索引首次发现时间统计，不能据此判断企业扩招或缩招。</p>'+
   '<p class="market-meta">近期样本中，社招 '+num(m.types[1])+' 条 · 校招 '+num(m.types[0])+' 条 · 实习 '+num(m.types[2])+' 条</p>'+
   '<p class="market-meta">按样本标题匹配次数排序，可重复归类。标题用词不等于岗位必备技能。</p>'+
   '<div class="market-grid"><section><h3>岗位方向排行 · 选学习路线</h3>'+rows(tracks.map(t=>t.name),m.roles,6,true)+'</section>'+
   '<section><h3>标题高频技术词 · 点词选课</h3>'+rows(tagNames,m.tags,6)+'</section>'+
   '<section><h3>涉及城市</h3>'+rows(cityNames,m.cities,6)+'</section></div>'+
   '<div class="market-lookup"><label>查看城市 <select aria-label="查看城市">'+cityNames.map((c,i)=>'<option value="'+i+'">'+c+'</option>').join('')+'</select></label><span role="status"></span></div>'+
   '<details class="market-method"><summary>逐日数据与统计方法</summary>'+
   '<table><thead><tr><th>前一周</th><th>新收录</th><th>近一周</th><th>新收录</th></tr></thead><tbody>'+
   m.series.slice(0,7).map((n,i)=>'<tr><th>'+days(14-i)+'</th><td>'+num(n)+'</td><th>'+days(7-i)+'</th><td>'+num(m.series[i+7])+'</td></tr>').join('')+
   '</tbody></table><p>每 6 小时检查一次公开索引。只统计地点明确命中上述城市、标题含 AI 相关关键词的记录。以企业编号、规范化标题、城市组合和招聘类型合并相近记录，可能合并同名岗位或漏掉别名。</p>'+
   '<p>近期样本取截至数据时间前 48 小时内在来源最近一次成功观测中出现、未标记关闭且清理时未过明确截止日的记录。城市、方向和技术词可重叠，各列按各自最高值绘制。新收录比较截至数据日期前的 14 个完整自然日，包含之后已失效的记录。</p>'+
   '<p>样本受来源覆盖和采集频率影响，不能代表全国岗位总量、招聘人数或实时在招状态。标题词仅供选课参考，技能要求请以原招聘说明为准。数据缺少统一薪资字段，暂不统计薪资。</p></details>';
  const select=out.querySelector('select'),status=out.querySelector('.market-lookup span');
  select.onchange=()=>{status.textContent='涉及'+cityNames[select.selectedIndex]+'的样本 '+num(m.cities[select.selectedIndex])+' 条';};
  select.onchange();
 }
 async function read(){
  if(!panel.open||busy||loaded)return;
  busy=true;out.innerHTML='<p role="status">正在读取汇总数据…</p>';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
  try{
   const r=await fetch('/api/ai-market',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error('response');
   const m=await r.json();
   if(out.isConnected){render(m);loaded=true;}
  }catch(_){
   if(out.isConnected){out.innerHTML='<p role="status">暂时无法读取样本，仍可使用岗位路线和求职助手。</p><button class="aic-button" type="button">重试</button> '+source;
   out.querySelector('button').onclick=read;}
  }finally{busy=false;clearTimeout(timer);}
 }
 panel.ontoggle=read;
 if(get('tool')==='market'){panel.open=true;read();}
}
// Recommendations are based on transferable tasks. Keep them independent of sample volume.
const bridges={
 start:[['annotation','先给工单分类、处理歧义，不用写代码就能体验数据工作。'],['product','从一次客服对话入手，练习判断什么时候该请人工接手。']],
 ops:[['support','日志分析和工单沟通可以直接用来定位接口报错、解释模型响应慢。'],['infra','如果维护过容器集群，可以接着练显卡分配、监控和调度排障。'],['solution','有客户沟通经验，可以从梳理需求、验证方案和约定验收标准开始。']],
 dev:[['developer','复用接口开发经验，先把一份文档做成有出处的问答服务。'],['agent','将已有接口接入助手，处理权限、重试和任务中断。'],['platform','如果做过网关或后端服务，可继续练模型配额、监控和灰度发布。']],
 biz:[['product','把业务流程转成模型能处理的任务，明确错误成本和人工接管条件。'],['solution','把客户访谈转成可以演示、可以验收的试点方案。'],['analysis','如果常看业务报表，可以用同一套指标比较引入 AI 前后的效果。']],
 data:[['evaluation','将测试用例设计用在模型回答上，练习评分、复核和回归。'],['analysis','用分组和对照分析判断模型在哪类问题上真正有效。'],['annotation','用数据质检经验编写标注规则，发现分歧并改进样本。']],
 ml:[['training','把已有建模经验用于微调实验，比较基线、泛化和成本。'],['vision','从图像分组和错例分析切入，检查模型是否读懂图文关系。'],['serving','把实验中的性能分析用到线上推理，权衡显存、吞吐和延迟。']]
};
// Observable checks, in prerequisite order per role. Course paths are reused from the JD tool.
const checks={
 Linux:'能查服务进程、文件权限和日志',Docker:'能启动容器并查看日志',Kubernetes:'能根据调度事件解释任务为什么等待',
 GPU:'能估算显存并辨认显存不足',网络排障:'能区分域名、端口和服务故障',技术支持:'能写清故障证据和恢复验证',
 API:'能调用接口并处理报错',Python:'能写脚本批量处理数据',Git:'能提交修改并检查差异',
 RAG:'能核对答案引用的原文',向量检索:'能判断正确段落有没有被召回',提示词:'能用示例约束输出格式',
 智能体:'能设计工具调用和停止条件',MCP:'能解释客户端怎样发现工具',产品设计:'能划定自动回复和转人工的边界',
 售前方案:'能和客户约定试点验收标准',现场交付:'能列出上线验证和回退步骤',模型部署:'能在本地启动推理服务',
 推理优化:'能区分排队慢与生成慢',模型平台:'能按版本对比错误率并判断回退',数据标注:'能按规则分类并标记疑难样本',
 质检:'能抽样检查并计算一致率',模型评测:'能用同一份评分表比较两版回答',数据分析:'能解释指标分母和样本偏差',
 SQL:'能按类别分组并去重统计',模型训练:'能解释训练与验证的区别',微调:'能设计微调前后的对照实验',计算机视觉:'能区分分类与目标检测'
};
const order={
 developer:'Python API 提示词 向量检索 RAG',agent:'Python API 提示词 智能体 MCP',product:'产品设计 提示词 模型评测 数据分析',
 solution:'产品设计 RAG 模型部署 售前方案',support:'Linux 网络排障 Docker API GPU 技术支持',fde:'Python API Docker 模型部署 现场交付',
 infra:'Linux 网络排障 Docker GPU Kubernetes',serving:'Python GPU 模型部署 推理优化',platform:'Python Git API Kubernetes 模型平台',
 annotation:'数据标注 质检 模型评测',evaluation:'数据标注 质检 模型评测 Python',analysis:'SQL 质检 数据分析 Python',
 training:'Python 模型训练 GPU 微调',vision:'Python 模型训练 计算机视觉'
};
function planner(root,{link,esc,chapters}){
 const box=root.querySelector('#career-plan'),key='iti-career-skills-v1';
 const course=new Map(skills.map(([name,,id])=>[name,chapters.get(id)?.path||id]));
 const path=name=>'/docs/'+course.get(name);
 const known=new Set();
 let persistent=true;
 try{
  const list=JSON.parse(sessionStorage.getItem(key)||'[]');
  if(Array.isArray(list))for(const name of list)if(course.has(name))known.add(name);
 }catch(_){persistent=false;}
 function save(){
  try{
   if(known.size)sessionStorage.setItem(key,JSON.stringify([...known]));
   else sessionStorage.removeItem(key);
   persistent=true;
  }catch(_){persistent=false;}
 }
 function show(group,id,focus=false){
  const picks=bridges[group]||[],t=tracks.find(v=>v.id===(id||picks[0]?.[0]));
  box.hidden=!t;
  if(!t){box.replaceChildren();return;}
  const reason=picks.find(([k])=>t.id===k)?.[1];
  const items=order[t.id].split(' ');
  const options=picks.length?[...new Set([...picks.map(([k])=>k),t.id])]:[t.id];
  box.innerHTML=(options.length>1?'<div class="path-choices" role="group" aria-label="推荐转型方向">'+options.map(k=>
   '<button type="button" data-goal="'+k+'" aria-pressed="'+(k===t.id)+'">'+esc(tracks.find(v=>v.id===k).name)+'</button>').join('')+'</div>':'')+
   '<div class="path-main"><div><h2 tabindex="-1">'+esc(t.name)+'</h2><p>'+esc(reason||t.work)+'</p>'+
   '<h3>哪些事你已经能独立完成？</h3><div class="path-list">'+items.map(name=>
   '<label><input type="checkbox" value="'+esc(name)+'"'+(known.has(name)?' checked':'')+'><span><b>'+esc(name)+'</b>　'+esc(checks[name])+'</span></label>').join('')+'</div>'+
   '<div class="path-note"><span></span> <button type="button" class="jd-text" data-clear>清空自测</button></div></div>'+
   '<div class="path-next"><div role="status" class="path-result"></div>'+
   '<h3>做一份作品</h3><p>'+esc(t.task)+'</p><div class="aic-actions">'+link('/ai?view=lab&experiment='+t.lab+'&fromRole='+t.id,t.action)+
   (['annotation','product','evaluation'].includes(t.id)?link('/ai?view=project','做客服工单项目'):'')+'</div>'+
   '<details class="job-guide"><summary>模拟面试 · 试答一题</summary><p>'+esc(t.ask)+'</p><p>先用一分钟说清判断依据和验证步骤。</p><textarea rows="3" aria-label="试答这道题" autocomplete="off" placeholder="可在这里试答，切换岗位后清空。"></textarea>'+
   '<details><summary>对照参考思路</summary><p>'+esc(t.answer)+'</p></details><div class="aic-links">'+link('/question/'+t.q,'继续练相关原题')+'</div></details></div></div>';
  function refresh(){
   const gaps=items.filter(name=>!known.has(name)),next=gaps[0];
   box.querySelector('.path-note span').textContent=persistent?'本标签页内共享勾选。':'勾选仅在当前页面有效。';
   box.querySelector('.path-result').innerHTML='<div class="path-progress">自测已掌握 '+(items.length-gaps.length)+' / '+items.length+' 项</div>'+
    (next?'<h3>下一步先学 '+esc(next)+'</h3><p>练习目标　'+esc(checks[next])+'。</p>'+
    link(path(next),'开始学习 '+next+' →','aic-primary')+
    (gaps.length>1?'<div class="aic-links">接着学 '+gaps.slice(1).map(name=>link(path(name),name)).join('')+'</div>':''):
    '<h3>已勾选全部技能</h3><p>用下面的作品检验掌握情况，再试答面试题。</p>');
  }
  box.querySelector('.path-list').onchange=e=>{
   const el=e.target;if(!items.includes(el.value))return;
   if(el.checked)known.add(el.value);else known.delete(el.value);
   save();refresh();
  };
  box.querySelector('[data-clear]').onclick=()=>{
   known.clear();save();box.querySelectorAll('input').forEach(el=>el.checked=false);refresh();
  };
  refresh();
  if(focus){box.querySelector('h2').focus({preventScroll:true});box.scrollIntoView({block:'start'});}
 }
 return show;
}

function mount(root,{get,link,esc,courses,roles,doc}){
 const chapters=new Map(courses.map(c=>[c.path.split('/').pop(),c]));
 const selected=tracks.find(t=>t.id===get('role'));
 const first=get('background');
 function card(t){
  const role=roles.find(r=>r.key===t.id);
  const readings=t.read.map(k=>chapters.get(k)).map(c=>doc(c.path,c.title.split('：')[0])).join('');
  const extra=role?link(role.href,role.action)+link('/ai?view=interview&set='+t.id+'#ai-review','练岗位题组'):t.id==='agent'?link('/position/111','智能体题单'):'';
  const sample={developer:'rag',agent:'agent',solution:'rag',support:'support',fde:'capacity',infra:'capacity',serving:'capacity',platform:'capacity',annotation:'label',evaluation:'eval',analysis:'eval',training:'eval',vision:'eval'}[t.id];
  const project=(sample?link('/ai?view=project&case='+sample,'做相关模拟项目'):'')+(['product','evaluation','annotation'].includes(t.id)?link('/ai?view=project','做 10 条客服工单'):'');
  return '<article class="aic-card" data-role="'+t.id+'"><div class="aic-meta"><span class="aic-chip">'+esc(t.level)+'</span></div>'+
   '<h2>'+esc(t.name)+'</h2><p>'+esc(t.work)+'</p><p class="job-terms">搜职位用　'+esc(t.terms)+'</p>'+
   '<button type="button" class="aic-button path-pick" data-plan="'+t.id+'">技能自测</button>'+
   '<button type="button" class="jd-text" data-job-pick="'+t.id+'" aria-label="'+esc(t.name)+' · 复制搜索词或分析 JD">复制搜索词或分析 JD</button>'+
   '<details class="job-guide"'+(selected===t?' open':'')+'><summary>学习路线、作品与面试</summary>'+
   '<h3>先学什么</h3><p>'+esc(t.skills)+'</p><div class="aic-links">'+readings+'</div>'+
   '<h3>做一份能展示的作品</h3><p>'+esc(t.task)+'</p><div class="aic-actions">'+link('/ai?view=lab&experiment='+t.lab+'&fromRole='+t.id,t.action,'aic-primary')+project+'</div>'+
   '<h3>模拟面试</h3><p>'+esc(t.ask)+'</p><details><summary>参考思路</summary><p>'+esc(t.answer)+'</p></details>'+
   '<div class="aic-links">'+link('/question/'+t.q,'练相关原题')+extra+'</div></details></article>';
 }
 const common=skills.map(([name,,id])=>({name,path:chapters.get(id)?.path||id,n:tracks.filter(t=>profiles[t.id].includes(name)).length})).filter(v=>v.n>=3).sort((a,b)=>b.n-a.n);
 root.innerHTML='<section class="aic-section ai-career"><div class="career-intro"><div class="path-direct"><h1>AI 就业指南</h1><select id="path-role" aria-label="直接选择目标岗位"><option value="">直接选择目标岗位</option>'+tracks.map(v=>'<option value="'+v.id+'">'+esc(v.name)+'</option>').join('')+'</select></div>'+
  '<p>选你熟悉的工作，看看能转到哪些岗位。已有目标也可以直接搜岗位，做技能自测。</p>'+
  '<div class="job-filters" role="group" aria-label="按已有经验筛选">'+Object.entries({'':'全部方向',...backgrounds}).map(([key,value])=>'<button type="button" data-bg="'+key+'" aria-pressed="false">'+value+'</button>').join('')+'</div>'+
  '</div><section id="career-plan" aria-label="岗位学习计划" hidden></section>'+
  '<div class="path-tools"><details class="ai-fold jd-tool"></details>'+
  '<details class="ai-fold ai-market"><summary>国内 AI 招聘趋势 · 岗位与技术词排行</summary><div class="market-content"></div></details>'+
  '<details class="ai-fold job-sources"><summary>招聘报告与数据来源</summary>'+
  '<p>整理于 2026 年 12 月 29 日。各平台统计范围不同，以下方向按工作内容整理，不代表全国实时排名。练习与面试建议由本站设计。</p>'+
  signals.map(([h,p,title,url])=>'<section><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+' ↗</a></section>').join('')+'</details>'+
  '<details class="ai-fold skill-rank"><summary>哪些技能可以跨岗位用？</summary><p class="jd-note">按本站 14 条学习路线中出现的次数排序，列出至少 3 个方向都会用到的技能。点击技能开始学。</p><div class="aic-links">'+common.map(v=>doc(v.path,v.name+' · '+v.n+' 个方向')).join('')+'</div></details>'+
  '</div><h2 class="path-catalog">岗位目录</h2>'+
  '<div class="aic-filter"><label>搜岗位或技能<input id="job-query" type="search" maxlength="80" placeholder="例如 GPU、售前、RAG、AI 训练师"></label><button type="button" class="aic-button" id="job-reset">重置</button></div>'+
  '<p id="job-count" role="status"></p><div class="aic-grid aic-roles">'+tracks.map(card).join('')+'</div>'+
  '<div class="aic-actions">'+link('/ai?view=main#ai-prereq','查看基础要求')+link('/ai?view=interview','进入 AI 面试 →')+'</div></section>';
 assist(root,{selected,link,esc,chapters,doc,get});
 market(root,{get,link,esc,chapters});
 const renderPlan=planner(root,{link,esc,chapters});
 const direct=root.querySelector('#path-role');
 function show(bg,id,focus){
  direct.value=id||bridges[bg]?.[0]?.[0]||'';
  renderPlan(bg,id,focus);
  const jd=root.querySelector('#jd-target');
  if(direct.value&&!root.querySelector('.jd-tool').open&&jd.value!==direct.value){
   jd.value=direct.value;jd.onchange();
  }
 }
 direct.onchange=()=>{
  const id=direct.value;
  group='';only=tracks.find(v=>v.id===id);goal=null;search.value='';
  syncURL();draw();
 };
 const search=root.querySelector('#job-query'),status=root.querySelector('#job-count'),buttons=root.querySelectorAll('[data-bg]');
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·/]+/g,'');
 const rows=tracks.map(t=>({t,el:root.querySelector('[data-role="'+t.id+'"]'),index:normalize([t.name,t.terms,t.alias||'',t.skills,t.work,...profiles[t.id],t.group.split(' ').map(k=>backgrounds[k]).join(' ')].join(' '))}));
 let group=!selected&&Object.hasOwn(backgrounds,first)?first:'',only=selected;
 let goal=tracks.find(t=>t.id===get('goal')&&(!group||t.group.split(' ').includes(group)))?.id;
 function draw(){
  if(search.value.trim())show('',null);else show(group,only?.id||goal);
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
 function syncURL(){
  const url=new URL(location.href);
  for(const name of ['role','background','goal'])url.searchParams.delete(name);
  if(group)url.searchParams.set('background',group);
  if(only)url.searchParams.set('role',only.id);
  else if(goal)url.searchParams.set('goal',goal);
  history.replaceState(history.state,'',url);
 }
 function update(){
  only=null;goal=null;syncURL();draw();
 }
 buttons.forEach(b=>b.onclick=()=>{group=b.dataset.bg;search.value='';update();});
 search.oninput=update;
 root.querySelector('#career-plan').onclick=e=>{
  const b=e.target.closest('[data-goal]');if(!b)return;
  goal=b.dataset.goal;syncURL();show(group,goal);
  root.querySelector('[data-goal="'+goal+'"]').focus({preventScroll:true});
 };
 root.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{
  goal=b.dataset.plan;syncURL();show(group,goal,true);
 });
 root.querySelector('#job-reset').onclick=()=>{group='';search.value='';rows.forEach(({el})=>el.querySelectorAll('details').forEach(d=>d.open=false));update();search.focus();};
 draw();
}
return Object.freeze({mount});
})();
