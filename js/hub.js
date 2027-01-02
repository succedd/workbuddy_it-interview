/* IT智汇：总入口和本地工具。只读已发布的面试数据，不保存工具输入。 */
window.Hub = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon, esc } = U;
  const extraTools=["log-redact","timeline","vram","capacity","cron"];
  const catalog = [
    {id:"log-redact",title:"日志脱敏",description:"遮盖账号、地址、令牌和自定义内容",group:"文本处理",icon:"shield",keys:"日志脱敏 隐私 打码 掩码 打星 敏感信息 数据脱敏 密码隐藏 过滤密钥"},
    {id:"timeline",title:"多日志时间线",description:"合并多份日志，按时间查异常、写复盘",group:"日志分析",icon:"clock",keys:"故障复盘 工单 事故报告 日志合并 日志分析 排查日志 Linux 日志时间线"},
    {id:"vram",title:"大模型显存估算",description:"估算模型权重、KV 缓存与推理余量",group:"AI",icon:"layers",keys:"推理 部署模型 量化 GPU 显存计算 显存估算 显存不足 显存占用 参数量 大模型部署 显存需求"},
    {id:"capacity",title:"容量与带宽规划",description:"算磁盘还能用多久，估算备份带宽",group:"运维",icon:"layers",keys:"容量规划 磁盘空间 服务器容量 日志增长 备份多久 带宽计算 硬盘"},
    {id:"cron",title:"Cron 表达式",description:"解释五段式定时任务，预览执行时间",group:"开发",icon:"clock",keys:"定时任务 计划任务 cron表达式 crontab 调度"},
    { id: "ai-selector", title: "AI 工具选型助手", description: "按任务、费用和隐私筛选 AI 工具", group: "AI 工具", icon: "filter", keys: "AI选型 AI工具推荐 选AI 大模型对比 写代码 PPT 视频生成 本地部署 知识库 Copilot Qoder Kimi ChatGPT 即梦 Ollama Dify" },
    {id:"software",title:"软件收藏",description:"按用途浏览软件，查看版本和下载来源",group:"软件分类",icon:"bookmark",keys:"软件库",collection:"按用途浏览"},
    {id:"lenomusic",title:"LenoMusic",description:"导入歌单、查看歌词，整理音乐库",group:"音乐与音频",icon:"play",keys:"听歌 歌曲 音乐播放器 音乐下载 歌词 音频 cheng8214",collection:"音乐与音频 · 第三方"},
    {id:"cleanaway",win:"0.5.0 预览",title:"净卸",description:"卸载 Windows 软件，核对并清理残留",group:"电脑维护",icon:"download",keys:"jingxie"},
    { id: "qingjian", win:"1.6.1 公测", title: "清鉴", description: "Windows 便携版 · 查占用、卡顿与启动项", group: "电脑维护", icon: "shield", keys: "Windows 磁盘 C盘 木马 病毒 安全 空间清理 电脑清理 电脑体检 清理优化 小米 挖矿 Defender 启动项 维护报告 图文手册" },
    { id: "html-runner", title: "HTML 在线运行", description: "HTML / CSS / JS 编辑与安全预览，支持控制台与导出", group: "开发工具", icon: "&lt;/&gt;", keys: "HTML 在线运行 HTML在线运行 HTML编辑器 网页在线运行 编辑器 代码预览 网页前端 CSS JavaScript CodePen JSFiddle playground" },
    { id: "screen-recorder", title: "在线录屏", description: "电脑录屏、试录声音、裁剪片段", group: "创作者工具", icon: "monitor", keys: "录屏 在线录屏 屏幕录制 录制电脑 录屏软件 录像 屏幕 窗口 标签页 系统声音 麦克风 教程 WebM MP4 screen recorder" },
    { id: "video-ratio", title: "视频比例转换", description: "横屏改竖屏，预览补边和字幕位置", group: "创作者工具", icon: "monitor", keys: "视频比例转换 视频尺寸 横屏 竖屏 9:16 16:9 抖音 视频号 快手 小红书 B站 YouTube 裁切 补边 安全区域" },
    { id: "prompt-generator", title: "AI 提示词生成器", description: "选择模板，填写资料，复制到常用 AI", group: "AI 工具", icon: "sparkles", keys: "AI Prompt 提示词 提示语 生成器 模板 角色 大模型 prompt generator 企业级 RAG" },
    { id: "config-diff", title: "配置文件对比", description: "对照变更、检查风险、导出差异", group: "开发工具", icon: "layers", keys: "配置比较 文本对比 代码差异 文件 diff 比较 YAML nginx conf JSON INI patch" },
    { id: "network-toolbox", title: "网络工具箱", description: "定位网络异常、解析 HAR、出诊断报告", group: "网络运维", icon: "link", keys: "IP IPv4 IPv6 CIDR 子网划分 规划 掩码 广播 范围 地址转换 进制 TCP UDP 常用端口 网络单位 Mbps MiB/s 网速 运维 带宽 打不开 网络慢 加载耗时 故障 日志 命令 Ping nslookup DNS ipconfig HTTP TLS VLSM MTR MTU MSS BDP curl 证书 路由 工作台" },
    { id: "json", title: "JSON 格式化", description: "格式化、压缩与语法校验", group: "开发工具", icon: "{}", keys: "校验 美化" },
    { id: "timestamp", title: "时间戳转换", description: "Unix 时间戳与日期互转", group: "开发工具", icon: "clock", keys: "timestamp 时间 秒 毫秒" },
    { id: "base64", title: "Base64 编解码", description: "UTF-8 文本与 Base64 互转", group: "开发工具", icon: "layers", keys: "编码 解码" },
    { id: "url", title: "URL 编解码", description: "网址参数编码与解码", group: "开发工具", icon: "link", keys: "链接 百分号" },
    { id: "text", title: "字数统计", description: "字符、汉字、行数与字节数", group: "文本处理", icon: "fileText", keys: "文本 长度 统计" }
  ];

  const groups=[
    ["网络与诊断","network-toolbox"],
    ["AI 与办公","prompt-generator","ai-selector","vram","text"],
    ["录屏与视频","screen-recorder","video-ratio"],
    ["开发与数据","html-runner","json","timestamp","base64","url"],
    ["运维与日志","config-diff","timeline","log-redact","capacity","cron"],
    ["电脑与系统","qingjian","cleanaway"],
    ["软件收藏","software","lenomusic"]
  ];
  for(const item of catalog){
    item.keys+=" "+item.group;
    item.group=groups.find(([, ...ids])=>ids.includes(item.id))[0];
  }
  const featured = [
    ["prompt-generator","AI 提示词生成器","写作、办公、面试与排障"],
    ["network-toolbox","网络工具箱","排查故障、算网段、查端口"],
    ["config-diff","配置文件对比","定位两份配置的差异"],
    ["html-runner","HTML 在线运行","粘贴代码，预览网页"]
  ].map(([id,title,description])=>({...catalog.find(t=>t.id===id),title,description}));
  function updateFeaturedBadges() {
    const nodes=document.querySelectorAll(".featured-tools [data-tool-debut]");
    clearTimeout(updateFeaturedBadges.timer);
    if(!nodes.length)return;
    let next=Infinity;
    const now=Date.now(), day=86400000;
    for(const el of nodes){
      const first=Date.parse(el.dataset.toolDebut+"T00:00:00+08:00"),end=first+7*day;
      el.hidden=!(now>=first && now<end);
      if(now<first)next=Math.min(next,first);else if(now<end)next=Math.min(next,end);
    }
    if(next<Infinity)updateFeaturedBadges.timer=setTimeout(updateFeaturedBadges,Math.min(next-now+50,2147483647));
  }
  // Dedicated capture never runs in the hub. Warm at most three small public
  // resources without evaluating them. Only the tools directory may warm on
  // card visibility, never the homepage / learning / interview or a hidden tab.
  if (!window.__itiRecorderIntentBound) {
    window.__itiRecorderIntentBound = true;
    let warmedVersion = "", observer, idleTimer;
    const recorderLink = e => {
      const a=e.target.closest?.('a[href^="/tools/screen-recorder"]');
      return a && /^\/tools\/screen-recorder\/?(?:[?#]|$)/.test(a.getAttribute("href")) ? a : null;
    };
    function warmRecorder(automatic) {
      const conn=navigator.connection;
      if (!navigator.onLine || conn?.saveData || document.hidden ||
        (automatic && /^(slow-2g|2g)$/.test(conn?.effectiveType||""))) return;
      const v=String(window.PAGE_VER||"");
      if (!/^\d{8}[a-z]$/.test(v)||warmedVersion===v) return;
      warmedVersion=v;const query="?v="+encodeURIComponent(v);
      Promise.allSettled(["/tools/screen-recorder","/css/recorder-runtime.css","/js/recorder-runtime.js"].map(async p=>{
        const result=await fetch(p==="/tools/screen-recorder"?p+query:(window.itiAsset?window.itiAsset(p):p+query),{credentials:"same-origin", cache:"default", priority:automatic?"low":"auto"});
        if(!result.ok)throw Error("unavailable");
        await result.arrayBuffer();
      })).then(results=>{if(results.some(r=>r.status==="rejected") && warmedVersion===v)warmedVersion="";});
    }
    const isInDirectory=a=>a?.isConnected && location.pathname.replace(/\/$/,"")==="/tools" &&
      a.closest("#hub-content")?.querySelector(".hub-find") && !document.hidden;
    window.__itiObserveRecorderCard = function(a) {
      observer?.disconnect();clearTimeout(idleTimer);
      if (!isInDirectory(a)||!window.IntersectionObserver||navigator.connection?.saveData) return;
      observer=new IntersectionObserver(entries=>{
        const visible=entries.some(item=>item.target===a&&item.isIntersecting);
        clearTimeout(idleTimer);
        if(visible)idleTimer=setTimeout(()=>{
          const run=()=>{
            const box=a.getBoundingClientRect();
            if(isInDirectory(a) && box.height>0 && box.bottom>0 && box.top<innerHeight)warmRecorder(true);
          };
          if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1100});else run();
        },350);
      });
      observer.observe(a);
    };
    for (const name of ["pointerover","focusin","touchstart"]) document.addEventListener(name,e=>{
      if(e.isTrusted && recorderLink(e))warmRecorder(false);
    },{passive:true});
    document.addEventListener("click", e=>{
      const a=recorderLink(e);
      if (!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download"))return;
      const v=String(window.PAGE_VER||"");
      if (!/^\d{8}[a-z]$/.test(v))return;
      e.preventDefault();
      const url="/tools/screen-recorder?v="+encodeURIComponent(v);
      if(window.App?.go)window.App.go(url);else location.assign(url);
    });
  }

  function nav() {
    return `<nav class="hub-nav" aria-label="主导航">
      <a href="/" data-nav="portal">首页</a>
      <a href="/learn" data-nav="learn">IT 学习</a>
      <a href="/ai" data-nav="ai">AI 学习</a>
      <a href="/interview" data-nav="interview">IT 面试</a>
      <a href="/tools" data-nav="tools">IT 工具</a>
      <a href="/?view=study" data-nav="study">我的学习</a>
    </nav>`;
  }

  const badge = (t,staticMode=false) => `<span aria-hidden="true" class="hub-icon hub-${t.id}">${t.id === "qingjian" && !staticMode ? '<img class="qj-brand" src="/assets/hub/qingjian-1.6.1/brand.png" width="44" height="44" alt="">' : (icon(t.icon) || t.icon)}</span>`;
  const isLocalDetail = id => extraTools.includes(id)||["config-diff","network-toolbox","prompt-generator","ai-selector"].includes(id);
  const ownLabel = t => isLocalDetail(t.id) ? '<small class="iti-origin-self"><i aria-hidden="true">‹/›</i>自研</small>' : "";
  const newLabel = t => {
    const d=window.ITI_RELEASE?.homeToolDebuts?.[t.id];
    return /^\d{4}-\d{2}-\d{2}$/.test(d||"") ? `<small class="tool-new" data-tool-debut="${d}" aria-label="最近七天新增" hidden>NEW</small>` : "";
  };
  const toolLinks = (tools,staticMode=false,isFeatured=false) => tools.map(t =>
    `<a class="hub-tool" href="/tools/${t.id}">${badge(t,staticMode)}
      <span><b>${t.title}${isFeatured ? newLabel(t) : ""}${ownLabel(t)}${t.collection ? `<small>${t.collection}</small>` : ""}${t.win ? `<small>${t.win}下载</small>` : ""}</b>
      <span>${t.description}</span></span>${icon("chevronRight")}</a>`).join("");
  const heading = (title, more, path) => `<div class="hub-heading"><h2>${title}</h2>
    <a href="${path}">${more}${icon("chevronRight")}</a></div>`;
  // Names and task synonyms are small, public metadata. No tool module or bank is loaded here.
  const synonyms={
    "network-toolbox":"网站打不开 网页打不开 网站打开慢 上不了网 断网 连不上 网络卡顿 网络不通 网页很慢 访问慢 子网掩码 网段计算 IP地址 子网规划 端口查询 查端口 端口连通性 443 日志解读 丢包 HAR 网络诊断 三网测速",
    "prompt-generator":"面试 模拟面试 面试练习 技术面试 学习计划 故障分析 排障提示词 写提示词",
    "screen-recorder":"区域录制 屏幕录像 录制视频 录制屏幕 电脑录屏 录声音",
    "video-ratio":"改成竖屏 横屏转竖屏 横转竖 视频裁剪 视频改比例 16:10",
    "text":"文字 字数 统计字数 多少字 计算字数 字节数",
    "timestamp":"时间转换 时间戳转日期 日期转时间戳", "json":"json格式化 json校验 json压缩",
    "config-diff":"配置对比 对比文件 对比文本 比较文件 差异对比", "qingjian":"电脑慢 清理C盘 C盘满 清理磁盘"
  };
  const norm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
  const netIssue=q=>/^(网站|网页|页面|站点|网址|网络|服务).*(进不去|访问不了|无法访问|不能访问|打不开|连不上|不通|很慢|太慢|加载慢|超时|一直转圈)$|^(?:tcp)?(?:端口)?\d{0,5}(?:端口)?(?:不通|没通|连不上|无法连接|连接失败|连接超时)$|^(?:dns|域名)(?:解析)?(?:异常|失败|不通|超时|错误|不了)$|^(?:nginx)?(?:502|504)(?:错误)?$/.test(q);
  // Only allow fixed routes. Never pass user text, hosts or pasted logs into a URL.
  // Index public titles only. Keep the template bodies out of the startup bundles.
  const promptTitles=new Map(([["服务器性能故障分析","linux-performance"],["应用日志故障定位","log-diagnosis"],["上线前检查与回滚预案","release-check"],["代码审查与改进","code-review"],["功能拆解与实现方案","feature-plan"],["API 接口设计","api-design"],["功能测试用例设计","test-cases"],["API 测试与边界","api-test"],["版本回归验收","regression"],["网络连通性分层分析","network-check"],["HTTPS 证书与配置核查","tls-check"],["安全告警初步研判","security-triage"],["慢 SQL 分析","slow-query"],["备份恢复演练方案","backup-restore"],["数据库变更风险评审","schema-change"],["零基础技术学习计划","beginner-roadmap"],["结构化模拟面试","mock-interview"],["技术概念通俗讲解","explain-topic"],["RAG 证据式问答","rag-grounded"],["结构化 JSON 提取","json-output"],["Agent 工具权限与方案评审","agent-boundary"],["事件复盘与技术报告","incident-report"],["项目实施计划","project-plan"],["技术文档与操作手册","technical-doc"],["通用问答","general"],["方案比较","compare"],["通俗讲解","plain"],["改写与润色","rewrite"],["摘要与行动清单","summary"],["翻译与校对","translate"],["客户回复","reply"],["工单整理与交接","ticket"],["故障复盘","postmortem"],["两难选择","decision"],["商品对比","shopping"],["短途行程","travel"],["一周安排","week"],["搬家清单","move"],["活动策划","event"],["会议纪要","minutes"],["写邮件","email"],["工作周报","weekly"],["工作月报","monthly"],["通知公告","notice"],["PPT 大纲","slides"],["简历优化","resume"],["岗位匹配分析","fit"],["面试自我介绍","introduce"],["项目经历梳理","star"],["薪资沟通","salary"],["面试复盘","review"],["短视频脚本","short"],["公众号文章","wechat"],["小红书笔记","xiaohongshu"],["标题与封面文案","headline"],["系列选题规划","series"],["口播稿改写","voice"],["活动海报","poster"],["商品展示图","product"],["视频封面","cover"],["环境场景设计","scene"],["原创角色设定","character"],["知识配图","illustration"],["分镜表","shots"],["运镜设计","camera"],["图片转视频","imagevideo"],["微短剧情节","drama"],["字幕断句","subtitle"],["剪辑方案","editplan"],["Excel 公式","excel"],["数据清洗","clean"],["趋势分析","trend"],["报表设计","dashboard"],["数据透视表","pivot"],["反馈归类","feedback"],["零基础第一课","lesson"],["模拟考试","quiz"],["错题分析","mistakes"],["记忆卡片","flashcard"],["阅读笔记","reading"],["动手实操","practice"]]).map(([title,id])=>[norm(title),[null,"prompt-generator",id,title]]));
  const tasks=[
    [/卸载|卸不干净|卸不掉|软件残留|残留清理|清理残留/,"cleanaway","","净卸 · 软件卸载与残留检查"],
    [/^(写|改|修改|个人|求职)?简历(怎么写|诊断|检查)?$/,"prompt-generator","resume","简历优化"],
    [/^(岗位匹配|jd|招聘要求|职位匹配|人岗匹配)$/,"prompt-generator","fit","岗位匹配分析"],
    [/^(项目经历|项目复盘|项目经验|项目介绍|根据简历提问)$/,"prompt-generator","star","项目经历梳理"],
    [/^(薪资|谈薪|谈工资|薪酬|薪资谈判)$/,"prompt-generator","salary","薪资沟通"],
    [/^excel$/,"prompt-generator","excel","Excel 公式"],
    [/^(磁盘满了?|磁盘空间满了?|磁盘100%|磁盘空间100%|磁盘空间不足|diskfull)$/,"capacity","","估算磁盘剩余时间"],
    [/^(网关超时|网关错误|gatewaytimeout)$/,"network-toolbox","proDiag&kind=http","HTTP 网关故障分析"],
    [/慢sql|sql.*慢|慢查询/,"prompt-generator","slow-query","慢 SQL 分析"],
    [/服务器.*磁盘.*满|磁盘.*快满|日志.*存几天|磁盘告警|磁盘已满/,"capacity","","估算磁盘剩余时间"],
    [/合并.*日志|日志.*排序|按时间.*日志/,"timeline","","合并日志并按时间排序"],
    [/隐藏.*手机|手机.*打码/,"log-redact","","日志脱敏"],
    [/对比.*文件|比较.*文件/,"config-diff","","对比文本文件"],
    [/显卡.*模型|显存.*模型/,"vram","","大模型显存估算"],
    [/每天凌晨|每天早上|定时执行/,"cron","","Cron 表达式"],
    [/工单整理|整理工单|工单交接|交接工单|工单交班/,"prompt-generator","ticket","工单整理与交接"],
    [/客户回复|回复客户/,"prompt-generator","reply","客户回复"],
    [/故障复盘|事故复盘/,"prompt-generator","postmortem","故障复盘","/tools/timeline","合并多份日志"],
    [/周报/,"prompt-generator","weekly","写周报"],
    [/月报/,"prompt-generator","monthly","写月报"],
    [/会议纪要|会议记录|会议总结|huiyijiyao/,"prompt-generator","minutes","会议纪要"],
    [/邮件|写信/,"prompt-generator","email","撰写邮件"],
    [/学习计划|学习安排/,"prompt-generator","beginner-roadmap","制定学习计划"],
    [/简历.*(优化|修改)|优化简历/,"prompt-generator","resume","简历优化"],
    [/自我介绍/,"prompt-generator","introduce","面试自我介绍"],
    [/短视频脚本|视频号脚本/,"prompt-generator","short","短视频脚本"],
    [/比较方案|对比方案|方案对比/,"prompt-generator","compare","方案比较"],
    [/写.*总结|生成.*总结|总结.*故障/,"prompt-generator","summary","摘要与行动清单"],
    [/网页.*打不开|网站.*打不开|上不了网|无法上网|wangzhandabukai/,"network-toolbox","guide","网站打不开"],
    [/^(视频转竖屏|竖屏视频|视频改竖屏|转竖屏|横屏转竖屏|横转竖)$/,"video-ratio","9:16","转为 9:16 竖屏"],
    [/^(视频转横屏|转横屏|竖屏转横屏|竖转横)$/,"video-ratio","16:9","转为 16:9 横屏"],
    [/电脑空间不够|磁盘空间不足|空间不够|系统盘满/,"qingjian","","清鉴 · Windows 维护"],
    [/^录屏$|录(制)?(电脑)?屏幕(视频)?$/,"screen-recorder","","在线录屏"],
    [/三网|多地测速|全国拨测|itdog/,"network-toolbox","carrier","全国三网拨测 · 第三方 ITDOG"],
    [/证书|ssl|tls/,"network-toolbox","proDiag&kind=tls","TLS 证书排查"],
    [/mtr|路由追踪|tracert|traceroute/,"network-toolbox","proDiag&kind=route","路由与 MTR 分析"],
    [/(?:端口|tcp|:\d{1,5}|^(?!50[24])\d{2,5}).*(不通|没通|失败|拒绝|连不上|超时|无法连接|连通性)/,"network-toolbox","proDiag&kind=port","端口连通性排查"],
    [/502|504|网关错误/,"network-toolbox","proDiag&kind=http","HTTP 网关故障分析","/learn?section=workshop&item=nginx","进入 Nginx 502 故障演练"],
    [/^har$|har分析|慢请求|请求瀑布/,"network-toolbox","proHar","HAR 慢请求分析"],
    [/dns解析失败|域名解析失败/,"network-toolbox","logs","DNS 日志解读"],
    [/网页慢|网站慢|网页很慢|访问慢/,"network-toolbox","guide","网页访问慢"],
    [/脱敏|隐藏密钥|去除敏感/,"log-redact","","日志脱敏"],
    [/配置.*(对比|比较|变更|差异|检查)|(对比|比较|检查).*配置|yaml检查/,"config-diff","","配置文件对比"],
    [/时间戳|北京时间|时区转换|unix时间/,"timestamp","","时间戳与北京时间"],
    [/^(?:b站|哔哩哔哩|bilibili)$/,"video-ratio","bili","B站横屏 · 16:9"],
    [/16:10|9:16|16:9|3:4|1:1/,"video-ratio","ratio","视频比例转换"],
    [/录.*(声音|音频|系统声|屏幕)|录屏.*(声|音|麦克风)|试录/,"screen-recorder","","在线录屏 · 录制声音"],
    [/c盘.*(红|满|清理|不足)|电脑.*卡|开机.*慢/,"qingjian","","清鉴 · Windows 维护"],
    [/模拟面试|^面试$|^面试模拟$/,"prompt-generator","mock-interview","模拟面试提示词","/mock","开始模拟面试"],
    [/通用|润色|改写|总结|翻译|方案比较|写作|客户回复|工单整理/,"prompt-generator","general","通用与工作提示词"]
  ];
  const alias={luping:"录屏",pingmuluzhi:"录屏",tishici:"提示词",aitishici:"提示词",rizhituomin:"日志脱敏",shijianchuo:"时间戳",shipinbili:"视频比例",shipinzhuanshuping:"视频转竖屏",peizhiduibi:"配置对比",wangluo:"网络",dingshirenwu:"定时任务",duankou:"端口",jianli:"简历优化",gongdan:"工单整理",wangluogongju:"网络工具",zishu:"字数",rizhi:"日志",tuomin:"脱敏",wangye:"网页",shipin:"视频",zhoubao:"周报",xieyoujian:"写邮件"};
  // Both search boxes use the same fixed destinations. Keep server storage
  // distinct from Windows cleanup, and preserve exact prompt titles.
  const phrases=[
    [/^(写|改|修改|优化)(一下|下)?(我的|个人)?简历$|^简历(要|应该)?(怎么|如何)(写|改|优化)$/,"简历"],
    [/^(岗位|职位|招聘)(要求|描述)(怎么|如何)?(对照|匹配|分析)$|^(对照|匹配)(岗位|职位|招聘)要求$/,"岗位匹配"],
    [/^(项目经验|项目经历)(怎么|如何)(写|说|讲|介绍|整理)$|^(写|整理|梳理)(项目经历|项目经验)$/,"项目经历"],
    [/^面试(后|没过|失败|结束后)?(怎么|如何)?复盘$|^复盘(一下)?面试$/,"面试复盘"],
    [/^面试(官)?(会|可能)?(怎么|如何)?追问(项目|简历)?$|^(项目|简历)(会)?(怎么|如何)被追问$/,"项目追问"],
    [/^(服务器|主机|linux)(的)?(磁盘|硬盘|存储)?(空间|容量)?(不够用?|不足|快满|满|已满)了?(怎么办)?$/,"服务器磁盘满"],
    [/^日志(中|里)?(含有?|有|出现|包含|带有?)?(手机(号|号码)?|电话号码|邮箱|个人信息|敏感信息)(怎么办|怎么处理)?$/,"日志脱敏"],
    [/^((美化|排版|格式化)(一下)?sql|sql(语句)?(美化|排版|格式化))$/,"sql格式化"],
    [/^(测试|验证)?(正则(表达式)?|regex)(匹配|测试|调试|验证)?$/,"正则"],
    [/^(yml|yaml)(转(换成|成|为)?json)?$/,"yaml转json"],
    [/^json转(换成|成|为)?ya?ml$/,"json转yaml"],
    [/^录(制)?(一?个|一?段)?(操作|演示|教学|教程|屏幕)视频$/,"录屏"],
    [/^(项目|产品|操作)?演示(视频)?(提纲|大纲|计划|步骤|脚本)$/,"录制演示"]
  ];
  const lookup=term=>{
    const q=norm(term);
    if(Object.hasOwn(alias,q))return alias[q];
    if(promptTitles.has(q))return q;
    const short=q.replace(/^(请问|请帮我|帮我|我想|我要|如何|怎么)/,"").replace(/[?。!]+$/,"");
    return phrases.find(([re])=>re.test(short))?.[1]||q;
  };
  const intent=term=>{
    const q=lookup(term);
    if(!q)return;
    const title=promptTitles.get(q);
    if(title)return title[2]==="postmortem"?[...title,"/tools/timeline","合并多份日志"]:title;
    return tasks.find(r=>r[0].test(q));
  };
  function portOf(raw){
    const q=String(raw).normalize("NFKC").toLowerCase();
    const stripped=q.replace(/\[[\da-f:.]+\]/g," ").replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g," ").replace(/\bipv[46]\b/g," ");
    if(/::|(?:[\da-f]+:){2}/.test(stripped))return 0;
    const hits=[...stripped.matchAll(/(?:^|[^\d.])(\d+)(?![\d.])/g)].map(m=>Number(m[1]));
    return hits.length===1&&hits[0]>0&&hits[0]<65536?hits[0]:0;
  }
  // Shared, public destinations only. Never append tool input to a link.
  const kits=[
    ["career","求职准备","简历、项目与面试追问","fileText"],
    ["incident","排查故障","分析、演练与复盘","link"],
    ["dev","开发测试","SQL、正则与数据转换","layers"],
    ["media","录制演示","试录、剪辑与发布","monitor"]
  ];
  function routes(term){
    const q=lookup(term),hit=intent(q),result=[];
    if(!q)return result;
    const add=(path,label)=>result.push([path,label]);
    const kit=i=>add("/tools?kit="+kits[i][0],kits[i][1]);
    const lab=(id,label)=>add("/learn?section=workshop&item="+id,label);
    if(/^(模拟面试|面试模拟|面试|mock)$/.test(q))add("/mock","开始模拟面试");
    else if(/^(面试题|题库|刷题)$/.test(q))add("/questions","浏览面试题库");
    else if(/^(jd|招聘要求)$/.test(q))add("/ai?view=career&tool=jd","分析 AI 岗位招聘要求");
    else if(/^(redis|redis超时|redis慢)$/.test(q))lab("redis","缓存延迟演练");
    else if(q==="mysql")lab("sql","慢 SQL 演练");
    else if(/^cpu.*(高|满|100%|飙升)/.test(q))lab("cpu","CPU 使用率突增演练");
    else if(/^(求职准备|简历诊断|根据简历提问|项目追问|求职|项目复盘)$/.test(q))kit(0);
    else if(/^(排查故障|排障|故障报告|故障复盘报告)$/.test(q))kit(1);
    else if(/^(sql格式化|格式化sql|sql|正则表达式|正则|regex|yaml|yaml转json|json转yaml|开发测试)$/.test(q)){
      const mode=/正则|regex/.test(q)?"regex":q==="json转yaml"?"json":q.includes("yaml")?"yaml":"sql";
      add("/tools?kit=dev&mode="+mode,({regex:"正则测试",yaml:"YAML 转 JSON",json:"JSON 转 YAML",sql:"SQL 格式化"})[mode]);
    }
    else if(/^(录制演示|项目演示)$/.test(q))kit(3);
    else if(/^视频压缩$/.test(q))add("/tools/video-ratio","仅支持调整比例，暂不支持指定压缩大小");
    else if(["resume","star","fit","review","introduce","salary"].includes(hit?.[2]))kit(0);
    const related=[
      [/502|504|网关错误|网关超时/,"nginx",763,"网关故障"],
      [/磁盘.*(满|100%|不足|告警)|diskfull/,"disk",375,"磁盘空间"],
      [/慢sql|sql.*慢|慢查询/,"sql",35,"慢 SQL"]
    ].find(([re])=>re.test(q));
    if(related&&["network-toolbox","capacity","qingjian","prompt-generator"].includes(hit?.[1])){
      const [,id,n,label]=related;
      lab(id,label+"演练");
      add("/tools?kit=incident&case="+id,"写故障复盘");
      add("/question/"+n,"练一道面试题");
      if(id==="disk"&&!/服务器|日志/.test(q))add("/tools/qingjian","Windows 电脑清理");
    }else if(!result.length&&hit?.[4])add(hit[4],hit[5]);
    return result;
  }
  const taskName=(t,q)=>intent(q)?.[1]===t.id?intent(q)[3]:t.title;
  const matches=(t,term)=>{
    const q=lookup(term),hit=intent(q);
    if(hit)return hit[1]===t.id;
    const parts=[t.id,t.title,t.description,t.keys,t.group,synonyms[t.id]].map(norm);
    return (t.id==="network-toolbox"&&netIssue(q))||parts.some(v=>v.includes(q))||
      (/\s/.test(term.trim())&&term.trim().split(/\s+/).every(k=>parts.some(v=>v.includes(norm(k)))));
  };
  const toolURL=(t,q)=>{
    const term=lookup(q),hit=intent(q);
    let pane=hit?.[1]===t.id?hit[2]:"";
    if(pane==="ratio")pane=term.match(/16:10|9:16|16:9|3:4|1:1/)[0];
    if(pane==="general"&&!promptTitles.has(term))pane=/客户|工单/.test(term)?"reply":/翻译/.test(term)?"translate":/润色|改写/.test(term)?"rewrite":/总结/.test(term)?"summary":/比较/.test(term)?"compare":"general";
    if(pane.endsWith("kind=port")){
      const n=portOf(q);if(n>0&&n<65536)pane+="&port="+n;
    }
    if(t.id==="network-toolbox"&&!pane){
      if(/掩码|网段计算|^cidr$/.test(term))pane="addr";
      else if(netIssue(term)||/打不开|上不了网|断网|网站打开慢|不通|连不上/.test(term))pane="guide";
      else if(/端口|^443$/.test(term))pane="ports";
      else if(term==="vlsm")pane="proPlan";
    }
    if(!pane&&t.id==="prompt-generator"&&term.includes("面试"))pane="mock-interview";
    return "/tools/"+t.id+(pane?"?open="+pane:"");
  };

  function chromeMarkup(){return '<button class="icon-btn menu-toggle" id="menu-toggle" aria-label="打开菜单" aria-controls="sidebar" hidden></button><a class="brand" href="/" aria-label="IT智汇首页"><span class="logo" aria-hidden="true">IT</span> IT智汇</a>'+nav()+'<div class="topbar-actions"><button class="icon-btn" id="theme-btn" type="button" aria-label="外观主题"></button></div>';}
  function rolesMarkup(roles){return roles.map(({label,pos,count,icon:ic})=>`<a href="/position/${pos.id}">${icon(ic)}<b>${esc(label)}</b><span>${count} 题</span></a>`).join("");}
  function homeMarkup(roles=[],staticMode=false) {
    return `<div id="hub-content"${staticMode?' data-iti-first="1"':''}>
      <header class="hub-home-title"><h1>学会一项技术，胜任一个岗位</h1><p>选岗位，跟着路线练实战，再用模拟面试检验所学。</p></header>
      <form id="hub-search" role="search" action="/questions">
        ${icon("search")}
        <input type="search" name="q" aria-label="搜岗位、教程、实验、面试题或工具" placeholder="搜岗位、教程、实验、面试题或工具" autocomplete="off" maxlength="100" required>
        <button type="submit">搜索</button>
        <div id="hub-results" hidden></div>
      </form>
      <div class="hub-entries hub-three">
        <a class="hub-entry hub-learn" href="/learn"><h2>IT 学习</h2>
          <p>招聘导向的岗位路线与实战练习</p><span>按岗位学习${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-aistudy" data-ai-home-entry href="/ai"><h2>AI 学习</h2>
          <p>入门短课、互动实验与实战</p><span>从零学 AI${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-interview" href="/interview"><h2>IT 面试</h2>
          <p>岗位题单、刷题练习与模拟面试</p><span>准备面试${icon("chevronRight")}</span></a>
        <a class="hub-entry hub-tools-entry" href="/tools"><h2>IT 工具</h2>
          <p>网络排查、代码预览与录屏</p><span>打开工具箱${icon("chevronRight")}</span></a>
      </div>
      ${staticMode?'<!-- ITI_STATIC_REST_STYLE -->':''}${LearningHub.homePanels(staticMode)}
      <section>${heading("岗位学习路线", "全部学习路线", "/learn")}
        <div class="learn-home-paths">${[
          ["devops","layers","运维 / DevOps"],["java","database","Java 后端"],["frontend","monitor","Web 前端"],
          ["ai","sparkles","AI 大模型应用"],["dba","database","数据库 / DBA"],["testing","check","测试开发"],
          ["llm-support","sparkles","大模型技术支持"],["bigdata-support","layers","大数据技术支持"],["ai-annotation","check","AI 数据标注"]
        ].map(([id,ic,label])=>'<a href="/learn?role='+id+'">'+icon(ic)+label+icon("chevronRight")+'</a>').join("")}</div>
      </section>
      <details id="hub-positions"${roles.length?"":" hidden"}><summary>按岗位直接练题</summary><a href="/position">全部岗位题单 →</a>
        <div class="hub-roles">${rolesMarkup(roles)}</div>
      </details>
      <section>${heading("特色工具", "全部工具", "/tools")}
        <div class="hub-tools featured-tools">${toolLinks(featured,staticMode,true)}</div>
      </section>
      ${LearningHub.updates()}
    </div>`;
  }
  function home(getRoles) {
    const first=$("#hub-content[data-iti-first]");
    if(first&&document.documentElement.classList.contains("iti-shell-home")){first.removeAttribute("data-iti-first");for(const node of first.querySelectorAll("[data-iti-icon]")){const mark=icon(node.dataset.itiIcon);if(mark)node.outerHTML=mark;}const image=$(".hub-qingjian",first);if(image)image.innerHTML='<img class="qj-brand" src="/assets/hub/qingjian-1.6.1/brand.png" width="44" height="44" loading="lazy" alt="">';}
    else setMain(homeMarkup((window.Services?.fuse||window.ITIHomeData)?getRoles():[]));
    updateFeaturedBadges();
    LearningHub.bindUpdateTheme();
    bindSearch();
    const lead=$("#hub-content .hub-home-title p");
    if(lead)lead.innerHTML='<span class="wj-short"><a href="/learn">选岗位</a><a href="/learn?section=sprint">面试冲刺</a><a href="/ai">从零学 AI</a><a href="/learn?section=workshop">排查故障</a></span>';

    refresh(getRoles);
  }

  // Only a user's explicit expansion may load the optional region module and its API.
  function visitEntry() {
    return `<details id="site-visits" class="card" style="margin-top:16px;padding:12px 16px;scroll-margin-top:calc(var(--topbar-h) + 12px)">
      <summary style="cursor:pointer;padding-block:8px;color:var(--text);line-height:1.6">
        <b>全站访问分布</b> <span data-map-action style="color:var(--sub)">· 查看地图</span>
      </summary>
      <div data-visit-body><p role="status" style="color:var(--sub)">地图仅在展开时加载。</p></div>
    </details>`;
  }

  function visitModule() {
    if (window.VisitRegions) return Promise.resolve(window.VisitRegions);
    if (!window.__itiVisitRegionRequest) {
      window.__itiVisitRegionRequest = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = window.itiAsset?window.itiAsset("/js/visit-regions.js"):"/js/visit-regions.js?v=" + encodeURIComponent(window.PAGE_VER || "1");
        script.async = true;
        const finish = err => {
          clearTimeout(timer);
          script.remove();
          if (!err && window.VisitRegions) resolve(window.VisitRegions);
          else reject(err || new Error("地图模块未就绪"));
        };
        const timer = setTimeout(() => finish(new Error("地图模块加载超时")), 15000);
        script.onload = () => finish();
        script.onerror = () => finish(new Error("地图模块加载失败"));
        document.head.append(script);
      }).finally(() => { window.__itiVisitRegionRequest = null; });
    }
    return window.__itiVisitRegionRequest;
  }

  function bindVisitEntry() {
    const details = $("#site-visits");
    if (!details) return;
    const summary = $("summary", details), body = $("[data-visit-body]", details);
    const action = $("[data-map-action]", details);
    let loading = false;
    async function openMap() {
      if (!details.open || body.querySelector(".visit-regions") || loading) return;
      loading = true;
      body.innerHTML = '<p role="status" style="color:var(--sub)">正在加载全站访问地图…</p>';
      try {
        const module = await visitModule();
        if (details.isConnected && details.open) module.mount(body);
      } catch (_) {
        if (!details.isConnected) return;
        body.innerHTML = '<p role="status" style="color:var(--sub)">地图暂时无法加载。<button type="button" class="btn btn-sm" data-visit-retry>重试</button></p>';
        $("[data-visit-retry]", body).onclick = openMap;
      } finally { loading = false; }
    }
    details.addEventListener("toggle", () => {
      action.textContent = details.open ? "· 收起地图" : "· 查看地图";
      if (details.open) openMap();
    });
    // A click in recent updates explicitly requests the same map, without route reload or hash changes.
    $('a[href="#site-visits"]')?.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      details.open = true;
      summary.focus({ preventScroll: true });
      details.scrollIntoView({ block: "start" });
      openMap();
    });
  }

  function refresh(getRoles) {
    LearningHub.refresh();
    const section = $("#hub-positions");
    if (!section || (!window.Services?.fuse&&!window.ITIHomeData)) return;
    const roles = getRoles();
    section.hidden = !roles.length;
    const grid=$(".hub-roles",section),markup=rolesMarkup(roles);if(grid.innerHTML!==markup)grid.innerHTML=markup;
    const input = $("#hub-search input");
    if (input === document.activeElement) input.oninput();
  }

  function bindSearch() {
    const form = $("#hub-search"), input = $("input", form), box = $("#hub-results");
    let timer;
    const close = () => { clearTimeout(timer); box.hidden = true; };
    const row = (kind, href, label) => `<a href="${href}"><small>${kind}</small><span>${esc(label)}</span></a>`;
    let suggestionIndex=null,suggestionRequest=null;
    const actions=[
      ['动手实验 实验题 实操题','动手实验','/questions?lab=1'],
      ['片段还原 代码填空','片段还原','/questions?lab=code'],
      ['案例辨析 案例对比','案例辨析','/questions?lab=case'],
      ['面试实录 云运维面试实录 运维实录','云运维面试实录','/practice/interviews'],
      ['故障演练 企业故障 排查故障','故障演练','/learn?section=workshop'],
      ['冲刺 面试冲刺 明天面试 临时抱佛脚','面试冲刺','/learn?section=sprint'],
      ['项目实操 AI项目实战','AI 项目实操','/learn?section=projects'],
      ['能力报告 练习报告','练习报告','/learn?section=report'],
      ['AI选型 AI工具选型 AI工具推荐 选AI 大模型对比','AI 工具选型助手','/tools/ai-selector'],
      ['模拟面试 面试模拟 mock','模拟面试','/mock'],['刷题计划 备考计划','岗位刷题计划','/roadmap'],
      ['错题 复习','错题重练','/review'],['面试题库 题库','面试题库','/questions'],
      ['我的学习 进度','我的学习','/?view=study'],['学习 学习路线 岗位路线 IT学习','岗位学习路线','/learn'],
      ['教程 技术教程','技术教程','/docs'],['实战练习','实战练习','/learn?section=practice'],
      ['AI学习 AI入门 零基础AI','AI 入门','/ai'],['AI面试','AI 面试','/ai?view=interview'],
      ['AI就业指南 就业指南 职业发展 转行 转型','AI 就业指南','/ai?view=career'],
      ['招聘趋势 招聘数据','国内 AI 招聘趋势','/ai?view=career&tool=market'],
      ['JD 求职助手','分析招聘要求','/ai?view=career&tool=jd'],['AI实战','AI 项目实战','/ai?view=project'],
      ['实验室 AI实验室','AI 实验室','/ai?view=labs'],['工具 IT工具 工具箱','全部工具','/tools']
    ];
    const labs=[
      ['RAG 知识库 检索 文档问答','知识库检索与拒答','local-rag'],
      ['Agent 智能体 MCP 工具调用','智能体与工具调用','agent-mcp'],
      ['GPU 模型部署 显存 KV缓存','显存与缓存估算','llm-kv'],
      ['工单 大模型技术支持 API 429 排障','接口故障排查','support-diagnosis'],
      ['模型评测 准确率 召回率','评测指标','eval-metrics'],
      ['Docker 容器','新容器启动后无法访问应用','/learn?lab=docker'],
      ['Linux 磁盘','删除文件后磁盘仍满','/learn?lab=linux'],
      ['Kubernetes K8s Pod','Pod 一直等待','/learn?lab=k8s'],['SQL MySQL','订单查询突然变慢','/learn?lab=sql']
    ];
    const quick=[['rag','ai/mid/ai-rag','RAG 知识库问答'],['docker','devops/basic/devops-basic-1','容器与 Docker 基础'],['大模型技术支持','ai-support/basic/api-ticket','大模型 API 支持']];
    const exactAction=q=>actions.find(([aliases])=>aliases.split(' ').some(x=>norm(x)===norm(q)));
    let reading;
    const incidents=[
      [/nginx.*(502|报错)|^502$|网关错误/,'nginx','网关返回 502'],
      [/pod.*(pending|等待|调度失败)|k8s调度/,'pod','Pod 一直 Pending'],
      [/磁盘.*(满|空间不足)|磁盘告警|diskfull/,'disk','磁盘空间耗尽'],
      [/显存.*(不足|满|溢出)|gpuoom|cudaoutofmemory/,'gpu','显存不足'],
      [/cpu.*(高|满|飙升)/,'cpu','CPU 使用率突增'],
      [/内存.*(高|不足|泄漏|满)/,'memory','服务内存持续增长'],
      [/慢sql|sql.*慢|慢查询/,'sql','慢查询'],
      [/redis.*(慢|超时)/,'redis','缓存延迟'],
      [/接口.*限流|(?:api)?429/,'limit','API 限流'],
      [/rag.*(幻觉|答错|引用)/,'rag','知识库引用错误']
    ];
    const recentKey="iti_chosen_topics_v1";
    const topics=new Map([...actions.map(([,t,p])=>[p,t]),...incidents.map(([,id,t])=>["/learn?section=workshop&item="+id,t]),...LearningHub.routes.map(p=>["/learn?role="+p.id,p.name]),...catalog.map(t=>["/tools/"+t.id,t.title])]);
    function recent(){try{return JSON.parse(localStorage.getItem(recentKey)||"[]").filter(k=>topics.has(k)).slice(0,4)}catch(_){return []}}
    box.addEventListener("click",e=>{
      if(e.target.closest("[data-forget]")){try{localStorage.removeItem(recentKey)}catch(_){}close();input.focus();return}
      const url=e.target.closest("a")?.getAttribute("href");
      if(!url)return;
      const key=topics.has(url)?url:url.split("?")[0];
      if(topics.has(key))try{localStorage.setItem(recentKey,JSON.stringify([key,...recent().filter(x=>x!==key)].slice(0,4)))}catch(_){}
    });
    const directUtility=hit=>hit&&["capacity","log-redact","screen-recorder"].includes(hit[1]);
    function discovery(value){
      const q=norm(value),results=[],seen=new Set();
      function add(type,path,label){
        if(!seen.has(path)){results.push(row(type,path,label));seen.add(path);}
      }
      const direct=exactAction(value);
      const hit=intent(q),related=routes(value);
      if(directUtility(hit))add("工具",toolURL({id:hit[1]},value),hit[3]);
      const lead=hit?.[1]==="prompt-generator"&&hit[2]&&!/^(模拟面试|面试|面试模拟|jd|招聘要求|简历诊断|项目复盘|根据简历提问)$/.test(q);
      const template=()=>add("提示词",toolURL({id:"prompt-generator"},value),hit[3]);
      if(lead)template();
      for(const [path,label] of related)add("相关",path,label);
      if(!lead&&hit?.[1]==="prompt-generator"&&hit[2])template();
      for(const [pattern,id,label] of incidents)if(pattern.test(q))add("演练","/learn?section=workshop&item="+id,label);
      if(netIssue(q)){
        const logs=/dns|域名/.test(q);
        add("工具",toolURL({id:"network-toolbox"},value),logs?"解读域名解析结果":intent(q)?.[3]||"按现象排查网络故障");
      }
      if(direct)add('功能',direct[2],direct[1]);
      for(const p of LearningHub.routes.filter(p=>norm(p.name).includes(q)||norm(p.id)===q||p.skills.some(x=>norm(x)===q)).slice(0,2))
        add('路线','/learn?role='+p.id,p.name);
      const docs=window.ITIDocsCatalog?.dirs||window.DOCS?.dirs;
      for(const [tag,slug,title] of quick)if(tag===q)add('教程','/docs/'+slug,title);
      if(docs){
        const hits=[];
        for(const d of docs)for(const l of d.levels)for(const c of l.chapters){
          const title=norm(c.title);
          const score=title===q?4:title.startsWith(q)?3:title.includes(q)?2:c.terms?.some(x=>norm(x)===q)?1:0;
          if(score&&(c.hasBody||c.body))hits.push({score,path:'/docs/'+d.id+'/'+l.id+'/'+c.id,title:c.title});
        }
        for(const c of hits.sort((a,b)=>b.score-a.score).slice(0,3))add('教程',c.path,c.title);
      }
      for(const [keys,title,id] of labs.filter(([s])=>norm(s).includes(q)).slice(0,2))
        add('实战',id.startsWith('/')?id:'/ai?view=lab&experiment='+id,title);
      for(const [keys,title,url] of actions.filter(([s])=>norm(s).includes(q)).slice(0,2))add('功能',url,title);
      return results;
    }
    function suggestionsData(){
      if(suggestionIndex)return Promise.resolve(suggestionIndex);
      if(!suggestionRequest)suggestionRequest=Promise.all([U.loadScript("Fuse","/vendor/fuse.min.js"),U.loadScript("Search","/js/search.js"),U.loadScript("ITISuggestData","/js/docs/lazy-suggest.js")]).then(()=>{
        const data=window.ITISuggestData;suggestionIndex={positions:data.positions,questions:new Map(data.questions.map(q=>[q.id,q])),fuse:Search.lazy?Search.lazy(data.questions):Search.build(data.questions)};return suggestionIndex;
      }).finally(()=>{suggestionRequest=null;});
      return suggestionRequest;
    }
    function suggest(allowLoad=true) {
      const value = input.value.trim(), term = value.toLowerCase();
      if (!term) return close();
      const hit=intent(term);
      const list = discovery(value).concat(catalog.filter(t=>matches(t,term)&&!directUtility(hit)&&!(t.id==="prompt-generator"&&hit?.[2])&&!(t.id==="network-toolbox"&&netIssue(norm(term)))).sort((a,b)=>Number(b.id===term)-Number(a.id===term)).slice(0, 5)
        .map(t => row("工具", toolURL(t,term), taskName(t,term))));
      if(allowLoad&&!window.ITIDocsCatalog&&!window.DOCS?.dirs&&!reading){
        reading=U.loadScript("ITIDocsCatalog","/js/docs/lazy-catalog.js").then(()=>{
          if(input.isConnected&&input.value.trim()&&document.activeElement===input)suggest(false);
        }).catch(()=>{reading=null;});
      }
      if (window.Services?.fuse) {
        const positions = Services.positions.filter(p => !Services.isHiddenPosition(p) &&
          Services.posFullName(p).toLowerCase().includes(term)).slice(0, 2);
        for (const p of positions) list.push(row("岗位", "/position/" + p.id, Services.posFullName(p)));
        const published = new Map(Services.published().map(q => [q.id, q]));
        let count = 0;
        for (const [id] of Search.run(Services.fuse, value)) {
          const q = published.get(id);
          if (!q) continue;
          list.push(row("面试题", "/question/" + q.id, q.title));
          if (++count === 4) break;
        }
      }
      else if(suggestionIndex){
        for(const p of suggestionIndex.positions.filter(p=>p.name.toLowerCase().includes(term)).slice(0,2))list.push(row("岗位","/position/"+p.id,p.name));
        let count=0;for(const [id] of Search.run(suggestionIndex.fuse,value)){const q=suggestionIndex.questions.get(id);if(q)list.push(row("面试题","/question/"+q.id,q.title));if(q&&++count===4)break;}
      }else if(allowLoad&&window.__ITI_PUBLIC_LIGHT_SHELL__){
        list.push('<div role="status" class="muted" style="font-size:12px;padding:8px">正在准备公开题目与岗位建议；可直接进入完整搜索。</div>');
        suggestionsData().then(()=>{if(input.isConnected&&input.value.trim()===value&&document.activeElement===input)suggest(false);}).catch(()=>{if(input.isConnected&&input.value.trim()===value)suggest(false);});
      }
      list.push(row("题库", "/questions?q=" + encodeURIComponent(value), `搜索“${value}”的全部面试题`));
      box.innerHTML = list.join("");
      box.hidden = false;
    }
    input.oninput = input.onfocus = () => {
      close();
      if (input.value.trim()) timer = setTimeout(suggest, 150);
      else if(recent().length){
        box.innerHTML=recent().map(k=>row("最近",k,topics.get(k))).join("")+'<button type="button" class="btn btn-sm" data-forget>清除本机最近选择</button>';
        box.hidden=false;
      }
    };
    form.onfocusout = e => { if (!form.contains(e.relatedTarget)) close(); };
    form.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === "Escape") { input.focus(); close(); e.preventDefault(); }
      if (box.hidden || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const items = [input, ...$$("a,button", box)];
      items[(items.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      suggest(true);
      const results = $$("a", box);
      clearTimeout(timer);
      const value=input.value.trim(),q=norm(value);
      const direct=exactAction(value),tool=catalog.find(t=>norm(t.title)===q||t.id===q);
      const first=routes(q)[0];
      const hit=intent(q);
      if(directUtility(hit)&&results[0]?.getAttribute("href")===toolURL({id:hit[1]},value)){results[0].click();return;}
      if(first&&!promptTitles.has(q)&&!tool&&(!intent(q)?.[2]||/^(根据简历提问|简历诊断|项目复盘)$/.test(q))&&!direct&&results[0]?.getAttribute("href")===first[0]){results[0].click();return;}
      if(promptTitles.has(q)||intent(q)?.[1]==="prompt-generator"&&!direct&&results[0]?.getAttribute("href")===toolURL({id:"prompt-generator"},value)){
        const next=toolURL({id:"prompt-generator"},value);
        if(window.App?.go)App.go(next);else location.assign(next);
        return;
      }
      if(direct||tool){
        const next=direct?direct[2]:toolURL(tool,value);
        if(window.App?.go)App.go(next);else location.assign(next);
        return;
      }
      if(results.length>1){box.hidden=false;box.scrollTop=0;return;}
      if(!window.ITIDocsCatalog&&!window.DOCS?.dirs||(!window.Services?.fuse&&!suggestionIndex)){suggest();return;}
      results[0]?.click();
    };
  }

  let lastDirectory=null;
    const pinKey="iti_tool_pins_v1",recentKey="iti_tools_recent_v1";
  const validIds=(items)=>Array.isArray(items)?[...new Set(items.filter(id=>catalog.some(t=>t.id===id)))]:[];
  function readIds(k){try{return validIds(JSON.parse(localStorage.getItem(k)))}catch{return []}}
  function saveIds(k,a){try{localStorage.setItem(k,JSON.stringify(validIds(a)));if(k===pinKey)window.Account?.learningChanged();return true}catch{return false}}
  function bindPin(id,work){
    const b=document.createElement("button");b.className="tool-pin";b.type="button";work.previousElementSibling.append(b);
    function paint(){const yes=readIds(pinKey).includes(id);b.setAttribute("aria-pressed",String(yes));b.textContent=yes?"★ 已收藏":"☆ 收藏工具"}
    b.onclick=()=>{const ids=readIds(pinKey);if(saveIds(pinKey,ids.includes(id)?ids.filter(i=>i!==id):[id,...ids]))paint();else b.textContent="未能保存收藏"};
    paint();b.redraw=paint;
    try{if(localStorage.getItem("iti_tools_history_off")!=="1")saveIds(recentKey,validIds([id,...readIds(recentKey)]).slice(0,4))}catch{}
  }
  function bindShelf(){
    const shelf=$("#tool-shelf");
    const row=(title,ids)=>ids.length?'<div><b>'+title+'</b>'+ids.map(i=>'<a href="/tools/'+i+'">'+catalog.find(t=>t.id===i).title+'</a>').join("")+'</div>':"";
    function paint(){
      let off=false;try{off=localStorage.getItem("iti_tools_history_off")==="1"}catch{}
      const recent=readIds(recentKey),pins=readIds(pinKey);
      shelf.innerHTML=row("我的收藏",pins)+(!off?row("最近打开",recent):"")+
         '<details class="ts-hint"><summary>管理使用记录</summary>收藏登录后同步。最近打开仅在本机记录工具名。<button type="button">'+(off?"开启记录":"清除并关闭最近记录")+'</button></details>';
      $("button",shelf).onclick=()=>{try{localStorage.removeItem(recentKey);localStorage.setItem("iti_tools_history_off",off?"0":"1");paint()}catch{$("button",shelf).textContent="本机不允许保存"}};
    }
    shelf.redraw=paint;paint();
  }
  if(window.addEventListener)for(const ev of ["iti:practice-merged","storage","pageshow"])window.addEventListener(ev,()=>{
    $("#tool-shelf")?.redraw?.();$(".tool-pin")?.redraw?.();
  });

  function directory() {
    const kit=kits.find(k=>k[0]===new URLSearchParams(location.search).get("kit"));
    if(kit){
      document.title=kit[1]+" · IT工具 · IT智汇";
      setMain(`<div id="hub-content"><nav class="hub-crumb"><a href="/tools">全部工具</a> / ${kit[1]}</nav><div id="kit-box" role="region" aria-label="${kit[1]}">正在打开…</div></div>`);
      const box=$("#kit-box");
      async function open(){
        try{await Promise.all([toolStyle("/css/tool-kits.css"),U.loadScript("ITKits","/js/tool-kits.js")]);
          if(box.isConnected)window.ITKits.mount(box,kit[0]);
        }catch{box.innerHTML='<button class="btn" type="button">未能打开，重新加载</button>';box.firstChild.onclick=open}
      }
      open();return;
    }
    setMain(`<div id="hub-content">
      <div class="hub-head"><h1>IT 工具</h1>
        <label class="hub-find">${icon("search")}<input type="search" placeholder="搜工具或问题，如简历、磁盘满、JSON" maxlength="100" aria-label="搜索工具"></label>
      </div>
      <nav class="tool-start" aria-label="按任务进入">${kits.map(([key,name,sub,ic])=>`<a href="/tools?kit=${key}">${icon(ic)}<span><b>${name}</b><small>${sub}</small></span></a>`).join("")}</nav>
      <div class="hub-filters" role="group" aria-label="工具分类">
        ${["全部", ...groups.map(t=>t[0])].map(name =>
          `<button type="button" aria-pressed="${name === "全部"}">${name}</button>`).join("")}
      </div>
      <div class="ti-quick" aria-label="常用搜索"></div><div id="tool-shelf"></div><p class="tool-feedback" role="status" hidden></p><div class="tools-by-task" aria-live="polite"></div>
    </div>`);
    const input = $(".hub-find input"), list = $(".tools-by-task"), filters = $$(".hub-filters button");
    const status=$(".tool-feedback");
    bindShelf();
    const quick=$(".ti-quick");
    function hints(term,found){
      quick.replaceChildren();
      const list=term&&found?[]:term?["日志脱敏","视频转竖屏","网站打不开","通用提示词"]:["简历","模拟面试","端口不通","日志脱敏"];
      quick.hidden=!list.length||(!term&&filters[0].getAttribute("aria-pressed")!=="true");
      if(quick.hidden)return;
      quick.append(term?"试试":"常用");
      for(const q of list){
        const b=document.createElement("button");b.type="button";b.textContent=q;
        b.onclick=()=>{input.value=q;choose(filters[0]);input.focus()};quick.append(b);
      }
    }
    function draw() {
      const active=filters.find(b=>b.getAttribute("aria-pressed")==="true"), term=input.value.trim();
      const found=catalog.filter(t=>matches(t,term)).sort((a,b)=>Number(b.id===norm(term))-Number(a.id===norm(term)));
      const related=routes(term);
      $(".tool-start").hidden=!!term||active!==filters[0];
      hints(term,found.length+related.length);
      const subset=found.filter(t=>active===filters[0]||t.group===active.textContent);
      const visible=subset.length?subset:found;
      status.textContent=term&&found.length&&!subset.length?"本分类没有匹配，已显示其他分类的结果。":"";
      status.hidden=!status.textContent;
      const renderLink=t=>toolLinks([{...t,title:t.id==="software"?"全部分类":taskName(t,term),description:t.id==="prompt-generator"&&intent(term)?"填写资料，复制提示词到常用 AI":t.description}]).replace('href="/tools/'+t.id+'"','href="'+toolURL(t,term)+'"');
      const available=new Map(visible.map(t=>[t.id,t]));
      list.innerHTML=groups.map(([name,...ids])=>{
        const rows=ids.filter(id=>available.has(id));
        if(!rows.length)return "";
        const items=rows.map(id=>{
          if(available.has("url")&&available.has("base64")){
            if(id==="url")return "";
            if(id==="base64")return '<div class="tool-codecs"><b>文本与网址编解码</b><div><a href="/tools/base64">Base64 编解码</a><a href="/tools/url">URL 编解码</a></div></div>';
          }
          return renderLink(available.get(id));
        });
        return '<section class="tool-group"><h2>'+name+'</h2><div class="hub-tools">'+items.join("")+'</div></section>';
      }).join("")||'<p>没有匹配的工具。换个关键词，或<button type="button" class="btn btn-sm">重置筛选</button></p>';
      if(!visible.length){
        if(related.length)list.replaceChildren();
        else $("button",list).onclick=()=>{input.value="";filters[0].click();input.focus();};
      }
      if(related.length){
        const primary=related[0][0].startsWith("/tools?kit=dev")||/^(模拟面试|面试|面试模拟|jd|招聘要求|根据简历提问|简历诊断|项目复盘)$/.test(norm(term));
        list.insertAdjacentHTML(primary?"afterbegin":"beforeend",'<div class="tool-other">'+related.map(([url,label])=>'<a href="'+esc(url)+'">'+esc(label)+' →</a>').join("")+'</div>');
      }
      $("#tool-shelf").hidden=!!term||active!==filters[0];
      window.__itiObserveRecorderCard?.(list.querySelector('a[href="/tools/screen-recorder"]'));
    }
    function choose(b){filters.forEach(item=>item.setAttribute("aria-pressed",String(item===b)));draw();}
    input.oninput=draw;
    input.onkeydown=e=>{
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==="Escape"){input.value="";choose(filters[0]);return}
      if(e.key==="Enter"&&input.value.trim()){
        const first=$("a",list);
        if(first){e.preventDefault();first.click()}
      }
    };
    filters.forEach(b=>b.onclick=()=>choose(b));
    // Use only this tab's history entry for a search, never log data or tool content.
    list.addEventListener("click",e=>{
      const link=e.target.closest('a[href]');if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      lastDirectory={group:filters.findIndex(b=>b.getAttribute("aria-pressed")==="true"),term:input.value,top:scrollY,path:link.pathname+link.search};
      try{history.replaceState({...history.state,itiToolList:lastDirectory},"");}catch{}
    },true);
    const saved=history.state?.itiToolList||lastDirectory;
    lastDirectory=null;
    if(saved&&typeof saved.term==="string"&&filters[saved.group]){
      input.value=saved.term.slice(0,100);choose(filters[saved.group]);
      // Restore keyboard focus now. A delayed focus can steal the first
      // keystroke from someone already editing the restored search field.
      const previousLink=$$("a",list).find(a=>a.pathname+a.search===saved.path);
      previousLink?.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(list.isConnected&&document.activeElement===previousLink)
          window.scrollTo(0,Math.max(0,Number(saved.top)||0));
      });
    }else draw();
  }

  // Only the selected tool requests its own first-party resources. Never prefetch
  // configuration text, subnet inputs or the tool itself in the directory.
  const detailStyles=new Map();
  function toolStyle(path) {
    const url=window.itiAsset ? window.itiAsset(path) : path;
    if(!detailStyles.has(url)){
      detailStyles.set(url,new Promise((resolve,reject)=>{
        const link=document.createElement("link");link.rel="stylesheet";link.href=url;
        const sha=window.ITI_RELEASE?.assets?.[path]?.sha256;
        if(sha){link.integrity="sha256-"+btoa(String.fromCharCode(...sha.match(/../g).map(x=>parseInt(x,16))));link.crossOrigin="anonymous";}
        const finish=ok=>{clearTimeout(timer);link.onload=link.onerror=null;if(ok){resolve();return;}link.remove();detailStyles.delete(url);reject(Error("工具样式未就绪"));};
        const timer=setTimeout(()=>finish(false),15000);link.onload=()=>finish(true);link.onerror=()=>finish(false);document.head.append(link);
      }));
    }
    return detailStyles.get(url);
  }
  function promptDialog(work,summary){
    if(typeof summary!=="string"||!summary||work.querySelector("dialog[open]"))return;
    const box=document.createElement("dialog"),body=document.createElement("div");
    box.className="tool-prompt-dialog";
    box.setAttribute("aria-label","编辑排障提示词");
    box.innerHTML='<header><strong>编辑排障提示词</strong><button type="button" class="btn">关闭</button></header>';
    box.querySelector("button").onclick=()=>box.close();
    box.addEventListener("close",()=>box.remove(),{once:true});
    box.append(body);work.append(box);box.showModal();
    localDetail(body,"prompt-generator",summary);
  }
  async function localDetail(work,id,summary) {
    const [file,globalName]=(id==="software"||id==="lenomusic")?["software","ITSoftware"]:extraTools.includes(id)?["local-workbench","ITWorkBench"]:{
      "ai-selector":["local-selector","ITLocalSelector"],
      "prompt-generator":["local-prompt","ITLocalPrompt"],
      "config-diff":["local-diff","ITLocalDiff"],
      "network-toolbox":["local-net","ITLocalNet"]
    }[id];
    const status=document.createElement("p");status.setAttribute("role","status");status.textContent="正在打开本地工具…";work.replaceChildren(status);
    try{
      const uri="/js/"+file+".js";
      const load=(id==="prompt-generator"||id==="ai-selector")&&window.itiPublicDocScript?window.itiPublicDocScript(uri,()=>!!window[globalName]).then(ok=>{if(!ok)throw Error("工具脚本未就绪");}):U.loadScript(globalName,uri);
      const lib=id==="prompt-generator"?U.loadScript("ITPromptLibrary","/js/prompt-library.js"):null;
      await Promise.all([toolStyle("/css/"+file+".css"),load,lib]);
      if(!work.isConnected)return false;
      const cleanup=window[globalName].mount(work,extraTools.includes(id)?id:summary);
      if(id==="network-toolbox")work.addEventListener("iti:network-prompt",e=>promptDialog(work,e.detail));
      if(typeof cleanup==="function"){
        const observer=new MutationObserver(()=>{if(!work.isConnected){observer.disconnect();cleanup();}});
        observer.observe(document.getElementById("main"),{childList:true,subtree:true});
      }
      return true;
    }catch(e){
      if(!work.isConnected)return false;
      status.textContent="本地工具暂时没能打开。请检查网络后重试。";
      const retry=document.createElement("button");retry.type="button";retry.className="btn";retry.textContent="重新打开";
      retry.onclick=()=>localDetail(work,id,summary);work.replaceChildren(status,retry);return true;
    }
  }

  // Keep separate drafts only during a direct switch between the two codec tabs.
  let codecDraft=Object.create(null);
  function tools(id) {
    if(!["base64","url"].includes(id)||!document.querySelector(".codec-switch"))codecDraft=Object.create(null);
    else{
      const prev=document.querySelector(".codec-switch [aria-current]");
      if(prev)codecDraft[prev.pathname.split("/").pop()]=document.querySelector("#tool-input")?.value||"";
    }
    setTimeout(()=>window.LearningHub?.startSync?.(),0);
    if (!id) {
      document.title = "IT工具 · IT智汇";
      directory();
      return true;
    }
    const tool = catalog.find(t => t.id === id);
    if (!tool) return false;
    document.title = tool.title + " · IT工具 · IT智汇";
    setMain(`<div id="hub-content" class="hub-detail">
      <nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>${icon("chevronRight")}
        <a href="/tools">IT 工具</a>${icon("chevronRight")}${tool.title}</nav>
      <div class="hub-head">${badge(tool)}<h1>${tool.title}</h1>${ownLabel(tool)}
        <span>${tool.collection || (tool.win ? "Windows · "+tool.win+"版" : id==="ai-selector" ? "筛选在本机完成" : "浏览器本地处理")}</span>
      </div>
      <div id="hub-work"></div>
    </div>`);
    const work = $("#hub-work");
    bindPin(id,work);
    const next={"network-toolbox":1,timeline:1,"log-redact":1,capacity:1,"config-diff":1,json:2,base64:2,url:2,"html-runner":2,"video-ratio":3}[id];
    if(next!=null)work.insertAdjacentHTML("afterend",'<nav class="tool-other kit-next"><a href="/tools?kit='+kits[next][0]+'">'+kits[next][1]+' · '+kits[next][2]+' →</a></nav>');
    if(id==="url"||id==="base64"){
      const mode=document.createElement("nav");mode.className="codec-switch";mode.setAttribute("aria-label","编解码方式");
      mode.innerHTML=["base64","url"].map(key=>'<a '+(key===id?'aria-current="page" ':'')+'href="/tools/'+key+'">'+(key==="url"?"URL 参数":"Base64 文本")+'</a>').join("");
      work.before(mode);
    }
    if(tool.collection)return localDetail(work,id,tool);
    if (isLocalDetail(id)) return localDetail(work,id);
    if(id==="cleanaway") window.CleanAwayGuide(work);
    else if (id === "qingjian") window.QingJianGuide(work);
    else if (id === "html-runner") window.HtmlRunner.mount(work);
    else if (id === "video-ratio") window.VideoRatio.mount(work);
    else if (id === "timestamp") timestamp(work);
    else editor(work, id);
    return true;
  }

  function duplicateField(text) {
    // Already validated JSON. Match names within the same object, including escaped keys.
    const stack=[];
    for(const m of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)){
      const piece=m[0];
      if(piece==="{")stack.push(new Set());
      else if(piece==="}")stack.pop();
      else if(piece.endsWith(":")){
        const key=JSON.parse(piece.slice(0,-1)),keys=stack.at(-1);
        if(keys.has(key))return true;
        keys.add(key);
      }
    }
    return false;
  }
  function jsonError(text,e){
    if(e.message.includes("嵌套超过"))return e.message;
    const match=/position (\d+)/.exec(e.message),end=/end of JSON/i.test(e.message);
    const pos=match?Number(match[1]):end?text.length:-1;
    if(pos<0)return "JSON 格式错误，请检查双引号、逗号和括号。";
    const before=text.slice(0,pos),rows=before.split("\n");
    const tip=/,\s*$/.test(before)&&/[}\]]/.test(text[pos]||"")?"删除结束括号前多余的逗号。":end?"内容不完整，请检查引号和右括号。":"请检查附近的双引号、逗号和括号。";
    return "JSON 格式错误，第 "+rows.length+" 行第 "+(rows.at(-1).length+1)+" 列。"+tip;
  }
  function formatJson(text, compact) {
    // 用原生解析器校验，仅调整字符串外的空白，避免损失长整型 ID、精度和重复键。
    JSON.parse(text);
    let depth = 0, previous = "";
    const line = () => compact ? "" : "\n" + "  ".repeat(depth);
    return text.replace(/"(?:\\.|[^"\\])*"|\s+|[{}[\],:]|[^"{}\s[\],:]+/g, token => {
      if (!token.trim()) return "";
      const open = previous === "{" || previous === "[";
      const closing = token === "}" || token === "]";
      if (closing) depth--;
      let prefix = "";
      if ((closing && !open) || (!closing && open) || previous === ",") prefix = line();
      else if (previous === ":" && !compact) prefix = " ";
      if (token === "{" || token === "[") depth++;
      if (depth > 128) throw new Error("JSON 嵌套超过 128 层。");
      previous = token;
      return prefix + token;
    });
  }

  function convert(id, value, reverse) {
    if (id === "json") return formatJson(value, reverse);
    if (id === "url") return reverse ? decodeURIComponent(value) : encodeURIComponent(value);
    if (reverse) {
      const bytes = Uint8Array.from(atob(value), ch => ch.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    }
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }

  function copyButton(button, read) {
    button.onclick = async () => {
      const ok = await U.copyText(read());
      U.toast(ok ? "已复制" : "复制失败，请手动选择内容", ok ? "success" : "warn");
    };
  }

  function editor(work, id) {
    const count = id === "text", json = id === "json";
    const actions = json ? ["格式化", "压缩"] : ["编码", "解码"];
    const sample = { json: '{"name":"IT智汇","topics":["开发","面试"],"id":1234567890123456789}',
      base64: "IT智汇", url: "Java & Python / 面试题", text: "IT智汇\n面试与工具" }[id];
    work.innerHTML = `<div class="hub-controls">
      ${count ? "" : `<button class="btn btn-primary" id="convert">${actions[0]}</button>
        <button class="btn" id="reverse">${actions[1]}</button>`}
      <button class="btn" id="example">填入示例</button>
      <button class="icon-btn" title="清空内容" aria-label="清空内容" id="clear-text">${icon("trash")}</button>
      <span role="status" id="tool-status"></span>
    </div>
    <div class="hub-editor">
      <label><b>输入</b><textarea id="tool-input" autocomplete="off" spellcheck="false"
        placeholder="${json ? "粘贴 JSON" : "输入或粘贴文本"}" maxlength="1000000"></textarea></label>
      ${count ? `<dl class="hub-counts"></dl>` : `<div>
        <div class="hub-output"><label for="tool-output">结果</label>
          <button class="icon-btn" id="use-result" title="将结果移到输入区" aria-label="将结果移到输入区" disabled>${icon("refresh")}</button>
          <button class="icon-btn" id="copy-result" title="复制结果" aria-label="复制结果" disabled>${icon("copy")}</button>
        </div><textarea id="tool-output" readonly spellcheck="false"></textarea>
      </div>`}
    </div>`;
    const input = $("#tool-input"), output = $("#tool-output"), status = $("#tool-status");
    if(id==="url"||id==="base64"){
      input.value=codecDraft[id]||"";
      const draftObserver=new MutationObserver(()=>{
        if(work.isConnected)return;
        draftObserver.disconnect();
        if(!document.querySelector(".codec-switch"))codecDraft=Object.create(null);
      });
      draftObserver.observe(document.getElementById("main"),{childList:true,subtree:true});
      const help=document.createElement("p"); help.className="tool-tip";
      help.textContent=id==="url"?"按单个参数值编码。例如 q=成都 旅游，只粘贴「成都 旅游」。整条网址的冒号和斜杠也会被编码。":"按 UTF-8 文本进行 Base64 编解码。请勿输入密码或密钥。";
      work.prepend(help);
    }
    if(count){const help=document.createElement("p");help.className="tool-tip";help.textContent="字符按 Unicode 码点统计，含换行和空格。组合表情可能计作多个字符。";work.prepend(help);}
    function result(value) {
      output.value = value;
      $("#copy-result").disabled = $("#use-result").disabled = !value;
    }
    function update() { const hits=$(".hub-lookup pre",work);if(hits)hits.textContent="";
      status.textContent = "";
      status.className = "";
      if (!count) return result("");
      const text = input.value;
      let chars = 0, han = 0, solid = 0;
      for (const ch of text) {
        chars++;
        if (/\p{Script=Han}/u.test(ch)) han++;
        if (/\S/u.test(ch)) solid++;
      }
      const counts = [["汉字", han], ["非空白字符", solid], ["字符（含空白）", chars],
        ["行数", text ? text.split("\n").length : 0], ["UTF-8 字节", new TextEncoder().encode(text).length]];
      $(".hub-counts").innerHTML = counts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.toLocaleString()}</dd></div>`).join("");
    }
    function run(reverse) {
      update();
      if (!input.value) { input.focus(); status.textContent = "请输入内容"; return; }
      try {
        result(convert(id, input.value, reverse));
        status.textContent = json ? (duplicateField(input.value)?"语法正确，发现同一对象内有重复字段。已原样保留，请检查。":"JSON 语法正确") :
          id==="url"&&!reverse&&/^https?:\/\//i.test(input.value)?"已按参数值编码整条网址，请核对范围。":actions[+reverse] + "完成";
      } catch (e) {
        status.className = "hub-error";
        status.textContent = json ? jsonError(input.value,e) :
          id === "url" ? "URL 百分号编码无效" : "无效的 Base64 编码或非 UTF-8 文本";
      }
    }
    if(json){
      work.insertAdjacentHTML("beforeend",'<details class="hub-lookup"><summary>查找字段 · 显示 JSON 路径</summary><input placeholder="输入字段名，如 id" maxlength="90" aria-label="字段名"><button type="button" class="btn">查找路径</button><pre></pre></details>');
      const box=$(".hub-lookup",work),out=$("pre",box);
      $("button",box).onclick=()=>{
        const key=$("input",box).value.trim();
        if(!key){out.textContent="请填写字段名。";return}
        try{
          if(input.value.length>500000){out.textContent="请将查找范围缩小到 50 万字符。";return}
          const obj=JSON.parse(input.value),queue=[[obj,"$"]],hits=[];
          if(duplicateField(input.value)){out.textContent="存在重复字段，请先确认后再查找路径。";return}
          while(queue.length&&hits.length<50){
            const [v,p]=queue.pop();
            if(p.length>1500)throw Error();
            if(v&&typeof v==="object")for(const k of Object.keys(v)){
              const path=p+"["+(Array.isArray(v)?k:JSON.stringify(k))+"]";
              if(k===key)hits.push(path);
              if(v[k]&&typeof v[k]==="object")queue.push([v[k],path]);
            }
          }
          out.textContent=hits.length?hits.slice(0,50).join("\n")+(hits.length>=50?"\n最多显示 50 条":""):"未找到该字段。";
        }catch{out.textContent="请检查 JSON 格式和嵌套深度。"}
      };
      box.oninput=()=>out.textContent="";
    }
    input.oninput = update;
    $("#clear-text").onclick = () => { input.value = ""; update(); input.focus(); };
    $("#example").onclick = () => { input.value = sample; count ? update() : run(false); };
    if (count) return update();
    $("#convert").onclick = () => run(false);
    $("#reverse").onclick = () => run(true);
    $("#use-result").onclick = () => { input.value = output.value; update(); input.focus(); };
    copyButton($("#copy-result"), () => output.value);
  }

  function timestamp(work) {
    work.innerHTML = `<div class="hub-time">
      <div><label for="epoch">Unix 时间戳</label>
        <div class="hub-controls"><input id="epoch" inputmode="numeric" autocomplete="off" maxlength="18">
          <select id="epoch-unit" aria-label="时间戳单位"><option value="auto">自动识别</option><option value="1000">秒</option><option value="1">毫秒</option></select>
          <button class="btn" id="time-now">当前时间</button>
          <button class="icon-btn" id="copy-epoch" title="复制时间戳" aria-label="复制时间戳">${icon("copy")}</button></div>
      </div>
      <div><label for="local-date">本地日期与时间 · ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</label>
        <div class="hub-controls"><input type="datetime-local" id="local-date" step="0.001"><button class="icon-btn" id="copy-local" aria-label="复制本地时间" title="复制本地时间">${icon("copy")}</button></div>
      </div>
      <div><b>UTC</b><div class="hub-controls"><output id="utc-date"></output>
        <button class="icon-btn" id="copy-utc" title="复制 UTC 时间" aria-label="复制 UTC 时间">${icon("copy")}</button></div></div>
      <span role="status" id="unit-note"></span><span role="status" class="hub-error"></span>
    </div>`;
    const autoScale=v=>/^-?\d{11,15}$/.test(v)?1:1000;
    const fmt=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
    const bj=d=>fmt.format(d)+"."+String(d.getUTCMilliseconds()).padStart(3,"0");
    $(".hub-time",work).insertAdjacentHTML("beforeend",'<div><b>北京时间 · Asia/Shanghai</b><div class="hub-controls"><output id="bj-time"></output><button class="btn" id="copy-bj">复制北京时间</button></div></div><small id="time-alt"></small><details><summary>批量换算 · 每行一个时间戳</summary><textarea aria-label="批量时间戳" rows="5" maxlength="30000"></textarea><button type="button" class="btn" id="times-run">按所选单位转换</button><textarea readonly aria-label="批量北京时间" rows="6" hidden></textarea></details>');
    copyButton($("#copy-bj"),()=>$("#bj-time").textContent);
    $("#times-run").onclick=()=>{
      const [src,dst]=$$(".hub-time textarea",work);dst.hidden=false;
      dst.value=src.value.trim().split(/\r?\n/).map(s=>{
        const t=s.trim(),k=unit.value==="auto"?autoScale(t):Number(unit.value),d=new Date(Math.round(Number(t)*k));
        return t+"  "+((k===1?/^-?\d+$/:/^-?\d+(\.\d{1,3})?$/).test(t)&&d.getUTCFullYear()>0&&d.getUTCFullYear()<10000?(k===1?"毫秒":"秒")+"  "+bj(d):"请检查时间戳");
      }).join("\n");
    };

    const epoch = $("#epoch"), unit = $("#epoch-unit"), local = $("#local-date"), utc = $("#utc-date");
    let instant,automatic=1000;
    const scale=()=>unit.value==="auto"?automatic:Number(unit.value);
    function display(ms, source) {
      const date = new Date(ms);
      const valid = Number.isFinite(date.getTime()) && date.getFullYear() > 0 && date.getFullYear() < 10000;
      instant = valid ? ms : NaN;
      $(".hub-error", work).textContent = valid ? "" : "时间无效，请检查输入和单位。";
      $("#copy-local").disabled = $("#copy-epoch").disabled = $("#copy-utc").disabled = !valid;
      $("#unit-note").textContent=unit.value==="auto"&&valid?"已按"+(automatic===1?"毫秒":"秒")+"换算，可手动选择单位。":"";
      if (source !== epoch) epoch.value = valid ? String(ms / scale()) : "";
      if (source !== local) local.value = valid ? new Date(ms - date.getTimezoneOffset() * 60000).toISOString().slice(0, -1) : "";
      utc.textContent = valid ? date.toISOString() : "";
      $("#bj-time").textContent=valid?bj(date):"";
      $("#time-alt").textContent="";
      if(valid&&unit.value==="auto"&&source===epoch&&/^-?\d{9,13}$/.test(epoch.value.trim())){
        const d=new Date(Number(epoch.value)*(automatic===1?1000:1));
        if(d.getUTCFullYear()>0&&d.getUTCFullYear()<10000)$("#time-alt").textContent="若按"+(automatic===1?"秒":"毫秒")+"理解，北京时间为 "+bj(d)+"。可切换单位。";
      }
    }
    epoch.oninput = () => {
      const value = epoch.value.trim();
      if(unit.value==="auto")automatic=autoScale(value);
      const valid = scale() === 1000 ? /^-?\d+(\.\d{1,3})?$/.test(value) : /^-?\d+$/.test(value);
      display(valid ? Math.round(Number(value) * scale()) : NaN, epoch);
    };
    local.oninput = () => display(Date.parse(local.value), local);
    unit.onchange = () => epoch.oninput();
    copyButton($("#copy-local"),()=>local.value.replace("T"," "));
    $("#time-now").onclick = () => {automatic=1000;display(Date.now());};
    copyButton($("#copy-epoch"), () => epoch.value);
    copyButton($("#copy-utc"), () => utc.textContent);
    display(Math.floor(Date.now() / 1000) * 1000);
  }

  // The AI centre is not a home/learning/interview dependency. Load only its
  // two verified release resources when the user opens /ai; modules and any
  // heavier experiments are delegated to AICenter after it mounts.
  const aiJS="/js/docs/ai-center.js",aiCSS="/css/ai-center.css";
  let aiRequest=null;
  function aiScript(){
    if(window.AICenter?.mount)return Promise.resolve(window.AICenter);
    if(aiRequest)return aiRequest;
    const sha=window.ITI_RELEASE?.assets?.[aiJS]?.sha256;
    if(!/^[a-f0-9]{64}$/.test(sha||"")||!window.itiAsset)return Promise.reject(Error("AI 学习发布资源未登记"));
    aiRequest=new Promise((resolve,reject)=>{
      const script=document.createElement("script");let done=false;
      const finish=ok=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(ok&&window.AICenter?.mount){resolve(window.AICenter);return;}script.remove();reject(Error("AI 学习脚本未就绪"));};
      const timer=setTimeout(()=>finish(false),12000);
      script.src=window.itiAsset(aiJS);script.integrity="sha256-"+btoa(String.fromCharCode(...sha.match(/../g).map(h=>parseInt(h,16))));
      script.crossOrigin="anonymous";script.async=true;script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.append(script);
    });
    aiRequest.catch(()=>{aiRequest=null;});
    return aiRequest;
  }
  async function ai(query={}){
    document.title="AI 学习 · IT智汇";
    setMain('<div id="hub-content"><div id="ai-center-root" aria-busy="true"><div class="hub-head"><h1>AI 学习</h1></div><p role="status">正在打开课程与实验…</p><a href="/">返回首页</a> · <a href="/learn">IT 学习</a></div></div>');
    const work=document.getElementById("ai-center-root");let attempt=0;
    if(!work)return false;
    const open=async()=>{
      if(!work.isConnected)return false;
      const g=++attempt,active=()=>work.isConnected&&g===attempt;
      work.setAttribute("aria-busy","true");
      const h=document.createElement("h1");h.textContent="AI 学习";
      const status=document.createElement("p");status.setAttribute("role","status");status.textContent="正在打开课程与实验…";
      const home=document.createElement("a");home.href="/";home.textContent="返回首页";
      work.replaceChildren(h,status,home);
      try{
        if(!/^[a-f0-9]{64}$/.test(window.ITI_RELEASE?.assets?.[aiCSS]?.sha256||""))throw Error("AI 学习样式未登记");
        const [module]=await Promise.all([aiScript(),toolStyle(aiCSS)]);
        if(!active())return false;
        work.replaceChildren();const cleanup=await module.mount(work,{...query});
        if(!active()){if(typeof cleanup==="function")cleanup();return false;}
        if(typeof cleanup==="function"){
          const observer=new MutationObserver(()=>{if(!work.isConnected){observer.disconnect();cleanup();}});
          observer.observe(document.getElementById("main"),{childList:true,subtree:true});
        }
        work.dataset.aiReady="1";work.removeAttribute("aria-busy");return true;
      }catch(_){
        if(!active())return false;
        work.removeAttribute("aria-busy");status.setAttribute("role","alert");status.dataset.aiLoadError="1";status.textContent="AI 学习暂时未能打开，请检查网络后重试。";
        const retry=document.createElement("button");retry.type="button";retry.className="btn btn-primary";retry.dataset.aiRetry="1";retry.textContent="重试打开";
        retry.onclick=()=>{open().then(ok=>{if(ok&&work.dataset.aiReady)window.dispatchEvent(new Event("iti:app-ready"));});};
        work.replaceChildren(h,status,retry,home);
        // A visible bounded failure is a usable shell, not a trigger for the
        // heavyweight interview app or a permanent loading spinner.
        return true;
      }
    };
    return open();
  }

  return { visitEntry, bindVisitEntry, nav, chromeMarkup, homeMarkup, home, refresh, tools, ai };
})();
