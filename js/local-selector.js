/* IT智汇 · 按具体工作方式选型，筛选依据仅来自本文件，不读取用户资料。 */
(function(root){
"use strict";
const checked="2026-12-30";
const modes={web:"网页 · 云端",client:"客户端 · 云端",offline:"本机 · 可离线",server:"服务器 · 自部署"};
const prices={quota:"有限免费额度",trial:"体验积分",paid:"付费权益",local:"本地软件免费",community:"社区版自部署"};
const products={
  qoder:{
    name:"Qoder CN", mark:"Q", tone:"green", mode:"client", cn:true, price:"quota",
    cost:"免费版的补全和体验额度有限，智能体任务按用量消耗积分。",
    limit:"需安装客户端。授权前先确认它能读取哪些项目文件。",
    url:"https://qoder.cn/", source:"https://help.aliyun.com/zh/lingma/billing-description"
  },
  copilot:{
    name:"GitHub Copilot", mark:"GH", tone:"ink", mode:"client", price:"quota",
    cost:"个人免费版每月最多 2,000 次代码补全，对话另有限额。",
    limit:"需要 GitHub 账号和兼容的编辑器。私有仓库先核对组织政策。",
    url:"https://github.com/features/copilot", source:"https://docs.github.com/en/copilot/get-started/plans"
  },
  chat:{
    name:"ChatGPT", mark:"G", tone:"teal", mode:"web", price:"quota",
    cost:"免费版有用量限制，文件上传和数据分析有独立限额。",
    limit:"需确认所在地区支持服务。网页对话看不到你未提供的项目上下文。",
    url:"https://chatgpt.com/", source:"https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq"
  },
  kimi:{
    name:"Kimi", mark:"K", tone:"blue", mode:"web", cn:true, price:"quota",
    cost:"有免费额度，复杂任务和文档处理受账号用量限制。",
    limit:"原始文档会提交到云端，合同、客户资料应先脱敏。",
    url:"https://www.kimi.com/", source:"https://www.kimi.com/help/membership/membership-overview"
  },
  gamma:{
    name:"Gamma", mark:"Ga", tone:"indigo", mode:"web", price:"quota",
    cost:"免费版每次最多生成 10 张卡片，可导出 PPTX。",
    limit:"去除 Gamma 品牌需要升级。导出后要复查字体和分页。",
    url:"https://gamma.app/", source:"https://gamma.app/pricing"
  },
  wps:{
    name:"WPS AI", mark:"W", tone:"red", mode:"client", cn:true, price:"paid",
    cost:"此处比较的是 WPS 文字输出为 PPT，需要相应会员权益。",
    limit:"依赖 WPS 版本和账号权益。原稿层级混乱时应先修正标题。",
    url:"https://ai.wps.cn/", source:"https://help.wps.cn/c/docs-ksrm/2104741990159208449"
  },
  jimeng:{
    name:"即梦 AI", mark:"即", tone:"teal", mode:"web", cn:true, price:"trial",
    cost:"有免费积分，具体数量及可用视频模型以账号页面为准。",
    limit:"不同模型、时长的消耗不同。免费积分不保证能生成目标规格。",
    url:"https://jimeng.jianying.com/", source:"https://jimeng.jianying.com/"
  },
  runway:{
    name:"Runway", mark:"R", tone:"ink", mode:"web", price:"trial",
    cost:"免费档一次性提供 125 积分，不会每月补发。",
    limit:"模型、分辨率和时长影响消耗，多次重做可能很快用完积分。",
    url:"https://runway.com/", source:"https://runway.com/pricing"
  },
  lm:{
    name:"LM Studio", mark:"LM", tone:"indigo", mode:"offline", price:"local",
    cost:"本机推理有免费方案。需自备内存、存储与计算资源。",
    limit:"先下载模型和运行环境，断网使用本地模型，关闭联网工具。",
    url:"https://lmstudio.ai/", source:"https://lmstudio.ai/docs/app/offline", pricing:"https://lmstudio.ai/pricing"
  },
  ollama:{
    name:"Ollama", mark:"O", tone:"ink", mode:"offline", price:"local",
    cost:"本地运行时开源，模型许可和硬件成本另算。",
    limit:"要预先拉取模型并禁用云功能。接入应用时还需检查它的外部请求。",
    url:"https://ollama.com/", source:"https://docs.ollama.com/faq", pricing:"https://github.com/ollama/ollama"
  },
  maxkb:{
    name:"MaxKB", mark:"M", tone:"blue", mode:"server", price:"community",
    cost:"开源版可自部署，另计服务器、模型推理和维护成本。",
    limit:"先验证跨部门权限与引用准确性。外接模型仍可能把数据发往云端。",
    url:"https://maxkb.cn/", source:"https://github.com/1Panel-dev/MaxKB"
  },
  dify:{
    name:"Dify", mark:"D", tone:"indigo", mode:"server", price:"community",
    cost:"社区版可自行部署。模型接口另计费，商业使用先核对许可。",
    limit:"需维护应用、向量库和插件，逐一检查外部连接与日志留存。",
    url:"https://www.dify.ai/", source:"https://github.com/langgenius/dify", pricing:"https://www.dify.ai/pricing"
  }
};

// The first use case is the default for a task. A preference changes order only
// after the hard constraints are applied. Each entry describes a specific workflow.
const tasks={
  code:{label:"写代码", icon:"monitor", tip:"用一个已有测试的小改动试用，比较修改范围、测试通过率和人工修正时间。", options:[
    ["qoder","跨文件修改","让智能体在同一个项目里修改多处代码，再逐项审查差异。"],
    ["copilot","编辑器补全","在现有 IDE 里边写边补，适合重复逻辑、样板代码和单元测试。"],
    ["chat","解释代码","粘贴一小段脱敏代码，追问报错原因和边界条件，不必安装插件。"],
    ["lm","本地读代码","用本地代码模型解释敏感片段。适合问答，不替代项目级自动补全。"]
  ]},
  logs:{label:"日志排障",icon:"search",tip:"先去掉密钥、账号和真实地址。用已知根因的故障回放，要求每条判断指向日志原行。", options:[
    ["lm","敏感日志","在本机打开日志片段，按时间梳理异常。仍需结合实际监控验证。"],
    ["chat","统计异常","把脱敏后的错误表按状态码、时段聚合，寻找异常集中的时间窗口。"],
    ["kimi","整理工单","从多段脱敏记录提取时间线，整理已验证事项和待排查问题。"]
  ]},
  docs:{label:"分析文档",icon:"fileText",tip:"抽三处数字和一条关键结论，要求定位到原文，再人工核对页码和单位。",options:[
    ["kimi","中文长文","把报告、会议纪要整理成摘要和待办，适合先出一份中文工作稿。"],
    ["chat","表格分析","分析文件中的结构化数据，按字段汇总并解释趋势，适合交叉追问。"],
    ["lm","私密文件","下载合适的本地模型，用桌面端对文档提问，无需上传原文件。"]
  ]},
  ppt:{label:"制作 PPT",icon:"barChart",tip:"先导出三页样稿，检查标题、图表和字体能否在交付电脑上继续编辑。",options:[
    ["kimi","沿用模板","导入已有材料和 PPT 模板，生成中文汇报初稿后再导出编辑。",{url:"https://www.kimi.com/zh-cn/features/slides",limit:"模板还原不是逐页复刻，复杂图表、引用和数字要单独核对。"}],
    ["gamma","快速排版","把提纲变成易分享的视觉卡片，适合短提案、产品介绍和线上演示。"],
    ["wps","文稿转演示","已在 WPS 文字里写好分级标题，可直接从文稿生成演示文档。"]
  ]},
  video:{label:"生成视频",icon:"play",tip:"先试一个短镜头，按实际可用秒数估算成本。发布前核实肖像、素材、商用权限与水印。",options:[
    ["jimeng","中文分镜","用中文描述镜头，从画面草图到短视频试拍，适合验证分镜构想。"],
    ["runway","图片转视频","用已有授权的静帧试镜头运动，先做单个片段再送入剪辑软件。"]
  ]},
  local:{label:"本地部署",icon:"database",tip:"用目标电脑断网测试，记录峰值内存、首字等待时间和长文速度。模型许可需单独核对。",options:[
    ["lm","图形界面","在桌面界面下载并切换模型，直接做对话和文件问答，适合第一次试跑。"],
    ["ollama","接口集成","用命令行管理模型，把本机推理接口接入脚本、编辑器或内部服务。"]
  ]},
  team:{label:"企业知识库",icon:"briefcase",tip:"用不同权限的测试账号检查越权检索、资料更新和无答案时的拒答。自部署不等于离线。",options:[
    ["maxkb","内部问答","导入公司制度和操作手册，先做一个带资料检索的内部答疑入口。"],
    ["dify","流程编排","将检索、条件判断和业务接口串成工作流，适合把问答接入工单系统。"]
  ]}
};
const filters={
  free:["有免费入口",p=>p.price!=="paid"],
  cn:["国内服务入口",p=>p.cn===true],
  web:["网页免安装",p=>p.mode==="web"],
  offline:["仅离线运行",p=>p.mode==="offline"]
};
function select(task,focus,active){
  return tasks[task].options.map(([id,goal,why,override])=>({id,goal,why,...products[id],...override}))
    .filter(p=>active.every(key=>filters[key][1](p)))
    .sort((a,b)=>Number(b.id===focus)-Number(a.id===focus));
}
function mismatch(focus,rows){
  return focus&&!rows.some(p=>p.id===focus)?"符合侧重的方案不满足全部筛选条件，以下仅为其他用途的备选。":"";
}
function describe(task,focus,active,rows){
  const t=tasks[task], goal=t.options.find(([id])=>id===focus)?.[1];
  return [`IT智汇 · ${t.label} | ${goal||"综合比较"} | ${active.map(k=>filters[k][0]).join("、")||"不限条件"}`,
    mismatch(focus,rows),
    ...rows.map(p=>`${p.name} · ${p.goal} · ${modes[p.mode]}\n${p.why}\n费用：${p.cost}\n注意：${p.limit}\n${[...new Set([p.url,p.source,p.pricing].filter(Boolean))].join("\n")}`),
    `试用建议：${t.tip}\n资料核对：${checked}，以官方当前权益和所在地区为准。`].filter(Boolean).join("\n\n");
}
function mount(work){
  const {icon,copyText}=root.U;
  const $=s=>work.querySelector(s);
  let task="code", focus="", report="";
  work.innerHTML=`<div id="ai-selector">
    <div class="ais-tasks" role="group" aria-label="任务">
      ${Object.entries(tasks).map(([id,t])=>`<button type="button" data-task="${id}">${icon(t.icon)}${t.label}</button>`).join("")}
    </div>
    <div class="ais-filters">
      <label>侧重<select aria-label="更看重什么"></select></label>
      ${Object.entries(filters).map(([id,[label]])=>`<label><input type="checkbox" value="${id}">${label}</label>`).join("")}
      <button type="button" class="ais-reset" title="重置当前任务的筛选条件">${icon("refresh")}重置</button>
    </div>
    <div class="ais-top"><h2 aria-live="polite"></h2>
      <button type="button" class="ais-copy">${icon("copy")}复制对比</button>
    </div>
    <div id="ais-results"></div>
    <div class="ais-tip">${icon("check")}<div><b>试用建议</b> <span></span></div></div>
    <details><summary>筛选依据与费用说明 · ${checked} 核对</summary>
      <p>仅比较已收录的工作方式。先同时满足所有勾选条件，再优先展示符合侧重的工具。其余按场景预设顺序展示，不是性能排名。</p>
      <p>免费入口包括有限额度、一次性体验和免费软件，不代表所有功能免费。国内服务入口指提供面向中国大陆的服务版本，不保证账号可用或数据存储位置。其他服务请先确认所在地区支持情况。</p>
      <p>仅离线运行指提前准备好运行环境和模型后，任务可断网完成。自部署平台如未验证整条链路，均不计入。费用与可用性以官方最新说明为准。</p>
    </details>
    <span class="hub-sr" role="status"></span>
  </div>`;
  const boxes=[...work.querySelectorAll("input")], preference=$("select"), copy=$(".ais-copy");
  const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  function card(p,first){
    return `<article>
      <header><span class="ais-mark ${p.tone}" aria-hidden="true">${p.mark}</span>
        <div><h3>${p.name}</h3><small>${modes[p.mode]}</small></div>
        ${first?`<strong>${icon("check")}符合侧重</strong>`:""}</header>
      <div><b>${p.goal}</b><p>${p.why}</p></div>
      <div><b>${prices[p.price]}</b><p>${p.cost}</p></div>
      <div><b>注意事项</b><p>${p.limit}</p></div>
      <footer>${link(p.url,"访问官网"+icon("chevronRight"))}${p.source!==p.url?link(p.source,"官方依据"):""}${p.pricing?link(p.pricing,"费用"):""}</footer>
    </article>`;
  }
  function render(){
    const active=boxes.filter(b=>b.checked).map(b=>b.value);
    const rows=select(task,focus,active), t=tasks[task], notice=mismatch(focus,rows);
    $(".ais-top h2").textContent=`${t.label} · ${rows.length} 个方案`;
    $(".ais-tip span").textContent=t.tip;
    copy.disabled=!rows.length;
    copy.innerHTML=icon("copy")+"复制对比";
    report=describe(task,focus,active,rows);
    if(rows.length){
      $("#ais-results").innerHTML=`${notice?`<p class="ais-notice">${notice}</p>`:""}<div class="ais-grid">${rows.map(p=>card(p,p.id===focus)).join("")}</div>`;
    }else{
      const alternatives=active.filter(k=>select(task,focus,active.filter(a=>a!==k)).length);
      $("#ais-results").innerHTML=`<div class="ais-empty"><h3>暂未收录同时满足这些条件的方案</h3>
        <p>${active.map(k=>filters[k][0]).join(" + ")} · 未自动放宽条件</p>
        ${alternatives.map(k=>`<button type="button" data-drop="${k}">取消“${filters[k][0]}”</button>`).join("")}</div>`;
    }
  }
  function choose(id){
    task=id;focus="";
    work.querySelectorAll("[data-task]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.task===id)));
    preference.innerHTML='<option value="">综合比较</option>'+tasks[id].options.map(([key,label])=>`<option value="${key}">${label}</option>`).join("");
    render();
  }
  $(".ais-tasks").onclick=e=>{
    const id=e.target.closest("[data-task]")?.dataset.task;
    if(id&&task!==id)choose(id);
  };
  $(".ais-filters").onchange=()=>{focus=preference.value;render();};
  $(".ais-reset").onclick=()=>{boxes.forEach(b=>b.checked=false);choose(task);};
  $("#ais-results").onclick=e=>{
    const box=boxes.find(b=>b.value===e.target.dataset.drop);
    if(box){box.checked=false;box.focus();render();}
  };
  copy.onclick=async()=>{
    const text=report, ok=await copyText(text);
    if(report!==text)return;
    const label=ok?"已复制":"复制失败";
    copy.innerHTML=icon(ok?"check":"alert")+label;
    $('[role="status"]').textContent=label;
  };
  choose(task);
}
if(typeof module!=="undefined"&&module.exports)module.exports={tasks,products,filters,select,describe};
else root.ITLocalSelector={mount};
})(globalThis);
