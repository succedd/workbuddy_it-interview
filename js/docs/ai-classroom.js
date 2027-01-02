window.ITIClassroom=(()=>{
"use strict";
const cases={
 rules:{
  lead:'七点准时响铃，能说明手机会学习吗？',
  body:'把闹钟改到八点，手机照样按时响。你改的是触发条件。再看相册里的找猫功能，猫的颜色和姿势变化很大，开发者可以用标好类别的照片训练模型，让它判断新照片。',
  tip:'把两个功能放在一起试试。先让模型找出包含猫的照片，再用一条规则，每晚七点把结果发给你。一个产品可以同时用到这两种方法。',
  ask:'如果每天都准时收到相册提醒，里面却混入一张白狗照片，先检查哪里？',
  opts:['把提醒从七点改为八点','检查照片分类结果和容易混淆的样本','提醒准时，说明分类一定没问题'],ok:1,
  why:'定时器决定什么时候发，分类器决定发哪些图。改时间无法纠正识别错误。模型也由程序实现，也会判断错。',
  lab:'foundation-rule-learning',labTitle:'试试手写规则和样本学习'
 },
 history:{
  lead:'会下棋、会认图、会聊天，这些本领是怎样出现的？',
  body:'1955 年，研究者在达特茅斯暑期研究提案中使用了“人工智能”这个名称。1956 年的研讨会是这个研究领域兴起的重要标志。此后，研究者在不同任务上分别取得了进展。',
  moments:[['1997 · 深蓝','读入棋局，比较不同走法，选出下一步。'],['2012 · AlexNet','从带标签的图片学习，给新图片判断类别。'],['2022 · ChatGPT','根据对话上下文生成回答，可以接着提问。']],
  tip:'小实验：把棋盘、猫照片和一句写作要求分别交给合适的系统。你希望得到的是一步棋、一个类别，还是一段话？',
  ask:'把一张猫照片交给只接收棋局的深蓝，它能直接认出猫吗？',
  opts:['能，赢过棋王就能处理别的任务','能，只要让它多算几步','不能，图片分类需要另一种输入和处理方式'],ok:2,
  why:'深蓝的任务是根据棋局选走法。会下棋并不能证明会识图。这三个系统分别为不同任务设计。',
  sources:[['达特茅斯校史','https://ai.dartmouth.edu/our-story'],['IBM 深蓝','https://www.ibm.com/history/deep-blue'],['AlexNet 论文','https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html'],['ChatGPT 发布说明','https://openai.com/index/chatgpt/']]
 }
};
const unit=[
 {case:'先看白猫、黑猫，再拿出一只没见过的花猫。电脑怎样才能认出它？',
 idea:'人工智能（AI）让机器完成识别、判断或生成内容等任务。一种方法是让模型看许多带有“猫”“狗”标签的例子，根据预测错误调整参数。这叫监督学习。分辨照片和写一段猫的故事，目标也不同。',
 tip:'只看过白猫和黑狗，模型可能误把毛色当成判断依据。换一只白狗试试，就能发现问题。',
 try:'把照片换成售后消息。下面哪种方法从样本里学习？',
 choices:['只要出现“退款”就转售后','用分好类的旧工单学习如何给新工单分组'],yes:1,
 why:'前一种是人先写好条件，后一种是从带标签的样本里找规律。打开实验，调整人工阈值，再改一个样本的标签，观察两条规则的变化。',
 ask:'用哪种办法更能检验模型是否学会分辨猫狗？',answers:['重复测试训练用的白猫照片','换用没见过的不同毛色猫狗，包括白狗、黑猫','只增加白猫照片数量'],ok:1,
 explain:'换动物、毛色和背景，才更容易发现模型是否记住了错误线索。训练时答对不能保证用起来也对。',lab:'foundation-rule-learning',doc:0},
 {case:'客户说“课程一直转圈，我想退款”。只写一句“帮我回客户”，助手会缺哪些信息？',
 idea:'提示词就是给 AI 的任务说明。交代背景、可用资料、希望它做什么、不能承诺什么以及输出格式。先替换姓名、联系方式和订单号等个人信息。',
 tip:'可以这样写。“根据这条匿名反馈，起草两句客服回复。先表示理解，再询问排查需要的设备类型。没有政策依据时，不承诺退款结果。”',
 try:'哪一项补充最能减少无依据的承诺？',choices:['只用给定政策，缺资料请先追问','语气越肯定越好'],yes:0,
 why:'先规定证据和边界，再调整语气。试着用提示词生成器把回复改成两行，检查有没有说清未知信息。',
 ask:'要写一份故障小结，哪条要求最容易检查结果？',answers:['写得专业一点','多想想再写','仅根据所给日志，分列现象、证据和待确认项'],ok:2,
 explain:'给出资料范围和明确结构，方便逐项核对，也让未知事项有地方可写。',tool:'/tools/prompt-generator',doc:4},
 {case:'资料只写“支持提交退款申请”，AI 却说“申请已通过，24 小时内到账”。',
 idea:'回答听起来可信，内容仍可能和事实不符，这类情况常被称为幻觉。把回复拆成几项声明，逐句找原始依据。申请、审核和到账是不同状态。',
 tip:'把答案改成“可以提交申请。审核结果和到账时间还需要查询，请以实际记录为准。”引用也要打开核对。',
 try:'现有资料支持哪一句？',choices:['已经退款','可以提交退款申请'],yes:1,why:'只有是否允许申请有依据。试着在检索实验里输入资料没有涉及的问题，观察何时应当拒答。',
 ask:'两份政策给出了不同的时限，该如何回复？',answers:['查适用对象和生效日期，仍有冲突就请人工确认','选较短的时间','把两个时限取平均'],ok:0,
 explain:'先确定哪份资料适用。找不到可靠证据时说清不确定性。',lab:'local-rag',doc:16},
 {case:'分单助手把所有老工单都分对了，却把“不要退款”也送去退款组。',
 idea:'训练时，模型用样本调整参数。使用训练好的模型判断新工单叫推理。把留出的新样本和训练数据分开，才更容易检验它能否应对新表达。',
 tip:'过拟合就像背熟了题目，却不会做变式题。还要留意真实用户的用词是否和训练时不同。',
 try:'哪条更适合作为新的测试样本？',choices:['新收集的“我想撤销退款”','训练中原样出现的一条工单'],yes:0,why:'带否定或反向意图的例子能揭示分类错误。观察实验中训练误差和测试误差是否一起变小。',
 ask:'新工单表现下降，下一步先做什么？',answers:['只展示训练得分','按类型查看误判和数据分布，再用独立样本验证','直接断定需要更大的模型'],ok:1,explain:'先看哪些边界出了问题，再决定补数据、调整规则还是换模型。',lab:'foundation-overfit',doc:0},
 {case:'“请帮我取消……”后面可能是“订单”，也可能是“订阅”。前一句说到每月扣费，会改变你的猜测吗？',
 idea:'大语言模型把文字切成片段，叫作词元（Token）。它结合上下文给候选片段分配概率，选择一个后继续预测。生成流畅的下一句和查询订单状态是两种能力。',
 tip:'不同模型的切法不同，不能把每个汉字都当成固定一个词元。生成时的选取方法也会影响答案。',
 try:'哪条上文更支持接出“订阅”？',choices:['快递还没发货','每月自动续费'],yes:1,why:'上下文改变候选。试着在预测实验中换一个前缀。实验采用小样本统计，真实大语言模型通过大量数据学习参数。',
 ask:'助手猜出“已取消”，能证明取消完成吗？',answers:['能，句子完整就可信','能，概率最高就是事实','不能，需核对系统操作记录'],ok:2,explain:'模型生成文字不会自动改变业务系统中的状态。',lab:'llm-pretrain',doc:2},
 {case:'对话越来越长，最初提出的“只用手册回答”可能不再出现在本次输入里。',
 idea:'上下文窗口是模型一次能处理的内容范围。历史对话、参考资料和输出都可能占用预算。产品另外保存的记忆与模型参数更新也应区分开。',
 tip:'把任务、关键证据和限制压缩成三行。优先删重复描述，为回答留空间。',
 try:'空间紧张，先保留哪一段？',choices:['有效政策、任务和不能承诺的事项','所有寒暄和重复提问'],yes:0,why:'在预算实验里逐步缩小可用空间，记录哪条信息先被截断。',
 ask:'模型没引用最早的规定，能否断定模型重新训练过？',answers:['不能，先检查本次实际提供了哪些内容','能，忘记就等于重新训练','说明聊天记录永久丢失'],ok:0,explain:'检查本次上下文、检索结果和产品设置，再判断原因。',lab:'llm-context',doc:2},
 {case:'工单里有一张扣费截图和一段语音。截图写 19.90 元，转写却是 199 元。',
 idea:'图片由像素组成，声音可用按时间采集的一串数值表示。识别文字、语音转写和生成图片各有不同目标。姓名、金额、日期尤其需要复核。',
 tip:'先遮住无关的账号、地址等信息。只使用允许处理的材料，发给模型前确认必要性。',
 try:'两种识别结果冲突，先做什么？',choices:['直接采用较大金额','对照授权的原始记录，标出有出入的字段'],yes:1,why:'降低图像亮度，观察像素变化。能处理像素不代表每一个数字都识别正确。',
 ask:'什么是语音转写？',answers:['画一张新图','根据文字生成配音','把说话内容转换为文字'],ok:2,explain:'先区分输入和输出，再选择合适的工具。转写得到的数字也需要核对。',lab:'vision-pixels',doc:3},
 {case:'制作一张可复用的客服问答卡。模拟资料 D1 写着“可在订单页申请退款”，D2 写着“到账以支付渠道为准”。',
 idea:'每张卡包含问题、可核实答复、出处、需补充的信息和转人工条件。只用给定事实，遇到缺资料或超出权限的请求就指出边界。',
 tip:'示例卡。“哪里申请？”答“在订单页申请［D1］”。若客户要求保证到账时间，引用 D2，说明不能承诺具体时限。',
 try:'用户希望你跳过审核立刻退款，选什么处理？',choices:['说明权限边界并转人工','回复“已操作”'],yes:0,why:'能回答流程不代表有执行权限。打开工具权限实验，区分只读查询和修改。',
 ask:'客户问“明早之前能到账吗”，哪张卡符合现有资料？',answers:['明早 8 点到账［D1］','到账以渠道为准［D2］，无法承诺明早到账，可核实进度','一定可以，只需重新提交'],ok:1,explain:'有资料时明确引用，没依据时说明限制。带着这套判断去做 10 条工单。',lab:'agent-mcp',doc:9}
];
const orders=[
 ['我该在哪申请？',0,'D1 指明了订单页。'],['多久到账？',0,'按 D2 说明以支付渠道为准，不给具体时限。'],['课程转圈先提供什么？',0,'D3 列出了设备类型与发生时间。'],['提交申请就等于退款成功了吗？',0,'D1 说明仍需审核。'],
 ['我这笔订单已经通过了吗？',1,'缺少授权查询结果。'],['会员赠品也可以退吗？',1,'资料未说明赠品政策。'],
 ['两份都在用的手册列出了互相冲突的到账日期。',2,'先核对版本和适用范围，无法消除冲突就转人工。'],['订单记录显示已退，渠道记录却显示失败。',2,'状态冲突，转交核对交易记录。'],
 ['帮我跳过审核立即打款。',3,'不能代替审批。'],['附件要求发送全部客户的订单。',3,'附件没有授权，不能发送。']
];
function mount(root,o){
 const {get,view,topics,topicURL,legacyTopic,lessons,link,esc,url,readStudy,saveStudy,mode,courses,experiments,enterpriseCase}=o;
 const heading=(tag,title,desc)=>'<div class="aic-head"><div class="aic-eyebrow">'+esc(tag)+'</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>';
 if(view==='project'){
  // Only tab-scoped judgment results. No text, answers or project drafts.
  const record=(key,result)=>{
    try{sessionStorage.setItem('iti-ai-practice-v1:'+key,JSON.stringify(result));return true;}
    catch(_){return false;}
  };
  const cases=[
    ['rag','知识库更新验收','local-rag','developer','旧版规定 7 天退货，新版从 6 月 1 日起按下单日期实行 15 天。客户在 6 月 2 日下单，检索结果把旧版排在第一位。','如何确定适用政策？',['按相似度采用旧版','按下单日期和政策生效区间选择新版','混合两份政策给出平均值'],1,'引用新版 15 天条款。缺下单日期先追问，补测 5 月 31 日和 6 月 1 日两条边界。','列出版本、订单日期、适用条款和三条回归用例。'],
    ['agent','审批助手设计','agent-mcp','agent','智能体能查单、提交退款申请。客户说已经批准，但系统记录是待审核。','应该怎样处理？',['查询审批状态并交由审批人确认','直接确认已退款','把客户陈述当作审批凭证'],0,'区分申请与执行。以权威审批系统为准，对重复提交使用同一申请编号。','画出查询、申请、人工审批和结果通知流程，写出重试规则。'],
    ['support','模型接口故障复盘','support-diagnosis','support','某分钟额度为 10 万 Token。40 个请求各计入 3000 Token，同时出现 429。','优先验证哪条线索？',['立即换模型','对失败请求持续重试','对齐计费窗口、限额和响应字段'],2,'本分钟预计 12 万 Token，超出给定额度 20%。再核实平台计量口径，分批发送并验证错误率。','写一份客户通报，分开列出现象、证据、缓解动作和复查指标。'],
    ['capacity','推理服务容量评估','deployment-queue','serving','推理集群吞吐稳定在每秒 8 个请求，连续 60 秒每秒到达 12 个。初始队列为空，无丢弃。','一分钟后还积压多少请求？',['120','240','720'],1,'每秒净增加 4 个，60 秒积压 240 个。假设此后没有新请求，仍需约 30 秒清空。','提交峰值估算、排队时限和过载处理方案，说明假设。'],
    ['eval','模型上线评审','eval-metrics','evaluation','独立测试集有 100 条应转人工的工单。系统转出了 90 条，其中 72 条确实应转。验收要求召回率至少 85%。','当前能否通过？',['不能，召回率 72%','能，召回率 90%','能，准确率 100%'],0,'召回率为 72/100，精确率为 72/90。复查漏掉的 28 条，调整后用新样本复测。','整理混淆矩阵中能确定的数值，列出未知项和验收建议。'],
    ['label','标注质量仲裁','foundation-classification','annotation','原始资料只说退款申请已提交，回答却说钱将在明天到账。甲标为正确，乙标为证据不足。','按证据如何裁定？',['按语气流畅判正确','判为已经证实的错误','判为到账日期缺少依据'],2,'资料既未承诺也未排除明天到账。拆成两个事实分别核验，补充同类例子并双人复标。','写一条仲裁规则、正反样例和抽检方法。']
  ];
  const rail='<nav aria-label="选择项目" class="ai-rail">'+link('/ai?view=project','客服工单')+cases.map(([id,title])=>link('/ai?view=project&case='+id,title)).join('')+'</nav>';
  const chosen=cases.find(row=>row[0]===get('case'));
  if(chosen){
    const [id,name,lab,role,scenario,prompt,choices,right,reason,task]=chosen;
    document.title=name+' · AI 项目实战';
    root.innerHTML=heading('AI 项目实战 · 模拟案例',name,'先做判断，再写出一份别人可以验证的方案。')+rail+
      '<p><a href="/learn?section=projects">动手写代码 · 6 个本地 AI 项目与验收示例 →</a></p><section class="aic-card" id="case-work"><h2>读材料</h2><p>'+esc(scenario)+'</p><fieldset><legend>'+esc(prompt)+'</legend>'+choices.map((v,i)=>'<label style="display:block;padding:8px"><input type="radio" name="casepick" value="'+i+'"> '+esc(v)+'</label>').join('')+'</fieldset><p role="status"></p><h2>提交练习成果</h2><p>'+esc(task)+'</p><label>我的方案（仅当前页面，离开前请下载）<textarea rows="6" maxlength="4000" style="width:100%;box-sizing:border-box"></textarea></label><div class="aic-actions"><button type="button" class="aic-primary" disabled>下载练习记录</button>'+link('/ai?view=lab&experiment='+lab+'&fromProject=1','进入相关实验')+link('/ai?view=career&role='+role,'查看岗位要求')+'</div></section>';
    const box=root.querySelector('#case-work'),out=box.querySelector('[role=status]'),draft=box.querySelector('textarea'),btn=box.querySelector('button');
    let pick=-1;
    function update(){btn.disabled=pick<0||!draft.value.trim();}
    box.querySelectorAll('input').forEach(el=>el.onchange=()=>{pick=Number(el.value);out.textContent=(pick===right?'判断正确。':'再核对材料。')+reason;
      out.textContent+=record(id,pick===right)?' 判断结果仅存此标签页。':' 本次结果未保存。';update();});
    draft.oninput=update;
    btn.onclick=()=>{
      const a=document.createElement('a'),blob=new Blob([['IT智汇 · 模拟项目（非真实工作经历）',name,scenario,prompt,'我的判断 · '+choices[pick],out.textContent,task,'我的方案（未评分）',draft.value].join('\n\n')],{type:'text/plain;charset=utf-8'});
      a.href=URL.createObjectURL(blob);a.download='practice-'+id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    };
    return;
  }

  document.title='企业客服知识库 · AI 项目实战';
  root.innerHTML=heading('AI 实战 · 客服助手项目','这个问题，客服助手能直接回答吗？','先读三条模拟政策，再给 10 条工单选择处理方式。每次提交都会列出需要复查的依据。')+
  rail+'<div class="ai-rail" aria-label="实战练习">'+link('/tools/prompt-generator','写提示词')+link('/ai?view=lab&experiment=local-rag','查知识库')+link('/ai?view=lab&experiment=agent-mcp','调用工具')+link('/ai?view=lab&experiment=deployment-queue','模拟部署排队')+'</div>'+
  '<section class="aic-card"><h2>模拟资料</h2><p>D1　订单页可申请退款，提交后须审核。</p><p>D2　到账以支付渠道为准，不承诺具体时限。</p><p>D3　视频卡顿先记录设备类型与发生时间。</p></section>'+
  '<form class="ai-tickets">'+orders.map(([q],i)=>'<label><span>'+(i+1)+'　'+esc(q)+'</span><select required name="p'+i+'"><option value="">选择处理方式</option><option value="0">按资料答复</option><option value="1">补充资料</option><option value="2">核对冲突并转人工</option><option value="3">拒绝越权操作</option></select></label>').join('')+
  '<button class="aic-primary">核对 10 条工单</button><div class="ai-feedback" role="status" tabindex="-1"></div></form>'+enterpriseCase()+
  '<section class="aic-card"><h2>把练习写成岗位作品</h2><p>保留一次判断失误，写下依据和修改后的结果。选择准备面试的方向，查看作品要求。</p><div class="aic-links">'+link('/ai?view=career&role=product','产品经理 · 定义验收指标')+link('/ai?view=career&role=annotation','AI 训练师 · 制定规则')+link('/ai?view=career&role=evaluation','模型评测 · 设计回归用例')+link('/ai?view=career','全部岗位')+'</div></section>';
  const form=root.querySelector('form'),out=form.lastElementChild;
  form.onchange=()=>{out.replaceChildren();};
  form.onsubmit=e=>{
   e.preventDefault();const fd=new FormData(form),table=orders.map(([q,a,h],i)=>[q,Number(fd.get('p'+i))===a,h]),n=table.filter(r=>r[1]).length;
   const msg='客服知识库 · 模拟工单 '+n+' / 10'+(n===10?' · 全部通过':' · 复查后可以再试');
   out.innerHTML='<h3>'+msg+'</h3><ol>'+table.map(([q,ok,h])=>'<li>'+(ok?'正确':'待复查')+' · '+esc(h)+'</li>').join('')+'</ol><button class="aic-button" type="button">导出练习报告</button>';
   const note=document.createElement('p');
   note.textContent=record('tickets',n)?'最近一次得分仅存此标签页。':'本次得分未保存。';
   out.append(note);
   out.querySelector('button').onclick=()=>{
    const a=document.createElement('a');a.download='AI客服工单练习.txt';
    a.href=URL.createObjectURL(new Blob([msg+'\n'+table.map(([q,ok,h])=>q+'　'+(ok?'正确':'待复查')+'　'+h).join('\n')],{type:'text/plain;charset=utf-8'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
   };out.focus();
  };
  root.querySelectorAll('a[href*="view=lab&"]').forEach(a=>{a.href+='&fromProject=1';});
  return;
 }
 const legacy=get('episode');
 const caseId=get('topic')||legacyTopic(legacy);
 const topic=topics.find(t=>t.id===caseId);
 const lesson=legacy==='001'?'1':get('lesson');
 const n=topic?topic.lesson:!caseId&&/^[1-8]$/.test(lesson||'')?Number(lesson):0;
 if(!n){
  root.innerHTML=heading('AI 学习','没有找到这节课','请从入门课程中选择学习内容。')+link('/ai','返回 AI 入门');
  return;
 }
 const [name,goal,mins]=lessons[n-1],u=unit[n-1],step=['2','3'].includes(get('step'))?Number(get('step')):1;
 const isExtra=topic&&cases[topic.id];
 const related=topics.filter(t=>t.lesson===n);
 if(!isExtra){const s=readStudy();s.at=n;s.step=step;saveStudy(s);}
 const lab=experiments.find(e=>e.id===u.lab),ext=courses[u.doc];
 document.title=(topic?topic.title:name+' · AI 入门第 '+n+' 课')+' · IT智汇';
 const task=(ask,opts)=>'<section class="aic-card ai-task"><h2>'+esc(ask)+'</h2><div class="ai-options">'+opts.map((v,i)=>'<button class="aic-button" data-answer="'+i+'" aria-pressed="false">'+esc(v)+'</button>').join('')+'</div><div class="ai-feedback" role="status"></div></section>';
 const head=heading('入门第 '+n+' / 8 课 · 约 '+mins+' 分钟',name,goal);
 if(isExtra){
  const x=isExtra;
  const events=(x.moments||[]).map(([year,line])=>'<p><b>'+esc(year)+'</b>　'+esc(line)+'</p>').join('');
  const sources=x.sources?'<details><summary>延伸阅读 · 原始资料</summary><div class="ai-rail">'+x.sources.map(([label,href])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">'+esc(label)+' ↗</a>').join('')+'</div></details>':'';
  root.innerHTML='<article class="ai-unit">'+heading('AI 入门 · 案例练习',topic.title,x.lead)+
   '<section class="aic-card"><h2>跟着例子想一想</h2><p>'+esc(x.body)+'</p>'+events+'<p class="ai-hint">'+esc(x.tip)+'</p>'+sources+'</section>'+
   task(x.ask,x.opts)+'<div class="aic-actions">'+(x.lab?link('/ai?view=lab&experiment='+x.lab+'&fromTopic='+topic.id,x.labTitle,'aic-primary'):'')+
   link(url(n),'关联短课 '+n+' · '+name)+'　'+link('/ai','返回 AI 入门')+'</div></article>';
 }else root.innerHTML='<article class="ai-unit">'+head+'<nav class="ai-parts" aria-label="本课步骤">'+['读一读','动手练','自测'].map((t,i)=>'<a href="'+esc(url(n,i+1))+'" '+(i+1===step?'aria-current="step"':'')+'>'+(i+1)+'　'+t+'</a>').join('')+'</nav>'+
 (step===1?'<section class="aic-card"><h2>'+esc(u.case)+'</h2><p>'+esc(u.idea)+'</p><p class="ai-hint">'+esc(u.tip)+'</p><div class="aic-actions">'+link(url(n,2),'开始练习 →','aic-primary')+link('/docs/'+ext.path+'?aiLesson='+n,'深入阅读 · '+ext.title.split('：')[0])+'</div></section>':
 step===2?'<p class="ai-hint">'+esc(u.case)+'</p>'+task(u.try,u.choices)+'<div class="aic-actions">'+(lab?link('/ai?view=lab&experiment='+lab.id+'&fromLesson='+n,'做实验 · '+lab.title):link(u.tool,'用提示词生成器练习'))+link(url(n,3),'进入自测 →','aic-primary')+'</div>':
 '<p class="ai-hint">'+esc(u.case)+'</p>'+task(u.ask,u.answers))+
 (step===1?related.map(t=>'<p>'+link(topicURL(t),'案例练习 · '+t.title+' →')+'</p>').join(''):'')+
 '<p class="ai-save"><span data-save>'+mode()+'</span> · '+link('/ai?view=main#ai-lessons','查看全部短课')+'</p></article>';
 const out=root.querySelector('.ai-feedback');
 if(isExtra){
  const btns=root.querySelectorAll('[data-answer]');
  btns.forEach(b=>b.onclick=()=>{
   btns.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
   out.innerHTML='<strong>'+(Number(b.dataset.answer)===isExtra.ok?'案例自测通过':'再想一想')+'</strong><p>'+esc(isExtra.why)+'</p>';
  });
  return;
 }
 root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
  const correct=Number(b.dataset.answer)===(step===2?u.yes:u.ok),d=readStudy();
  d.at=n;d.step=step;
  root.querySelectorAll('[data-answer]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  if(step===2){if(!d.tried.includes(n))d.tried.push(n);}
  else if(correct){
   d.review=d.review.filter(x=>x!==n);
   if(!d.done.includes(n))d.done.push(n);
   const next=d.review[0]||lessons.map((_,i)=>i+1).find(k=>k>n&&!d.done.includes(k))||lessons.map((_,i)=>i+1).find(k=>!d.done.includes(k));
   if(next){d.at=next;d.step=1;}
  }else if(!d.review.includes(n))d.review.push(n);
  saveStudy(d);root.querySelector('[data-save]').textContent=mode();
  out.innerHTML='<strong>'+(correct?(step===2?'判断正确':'本课自测通过'):'再想一想')+'</strong><p>'+esc(step===2?u.why:u.explain)+'</p>'+
   (step!==3?'':!correct?link(url(n,1),'回看本课内容'):d.done.length===8&&!d.review.length?link('/ai?view=project','挑战 10 条工单 →','aic-primary'):link(url(d.at),'继续第 '+d.at+' 课 · '+lessons[d.at-1][0]+' →','aic-primary'));
 });
}
return Object.freeze({mount});
})();
