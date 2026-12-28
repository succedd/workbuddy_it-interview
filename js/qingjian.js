/* 网页与印刷手册共用同一份操作说明。编号与桌面端侧栏、演示图一致。 */
window.QingJianGuide = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon } = U;
  const modules = [
    {
      name: "电脑体检", title: "先看电脑为什么慢",
      steps: [
        ["建立基准", "打开后先「快速查看」容量和内存，或直接选一个问题。需要完整检查时点「完整只读体检」，不自动删文件。"],
        ["分清瓶颈", "卡顿时点「持续观察资源」，采样约 6 次，查看整机 CPU、内存、磁盘传输和可见进程；空间紧张则查看空间占用。"],
        ["先排安全风险", "查看防护状态、活动威胁和最近扫描时间。有活动告警先去「病毒查杀」，暂缓删除临时文件、日志和可疑样本。"],
        ["决定是否深查", "标准体检检查常见位置。占用来源还不清楚时再做「全盘深查」，等待完成；点「停止」后只能把已有结果当作部分线索。"]
      ],
      caution: "机器型号和电池数据取决于厂商是否提供。拔电就关机、鼓包或异常发热时，停止使用并送检，别反复拔电测试。"
    },
    {
      name: "空间清理", title: "只删除核对过的缓存",
      steps: [
        ["设置保留范围", "如有需要，先点「管理目录」添加要保留的目录，保存后重新体检。查看分类、路径和大小；应用运行中时先保存工作，自行退出再复查。"],
        ["缩小范围", "点「明细」，用「筛选路径」定位文件。「勾选筛选结果」和「取消筛选内勾选」只影响当前结果。清空筛选，再核对其余勾选。"],
        ["核准清单", "「应用选择」只是保存勾选。回到主界面再核对分类复选框、总数和预计大小。较高风险项目仅专业模式可见，临时文件可能含未恢复的工作，不确定就取消勾选。"],
        ["执行并复查", "点「预览并选择清理方式」。敏感类别先确认。选择备份后清理时，先校验副本再处理原文件；选择不备份须再次确认永久删除。完成后到「维护报告」核对结果。"]
      ],
      caution: "不备份的永久删除无法撤销。备份会占用磁盘空间，仅恢复主内容；选择其他磁盘才能释放源盘净空间。「停止」阻止后续操作，筛选不会自动取消隐藏行的勾选。"
    },
    {
      name: "磁盘分析", title: "找出 C 盘空间去了哪里",
      steps: [
        ["先找系统盘", "Windows 不一定装在 C 盘。找到标有「系统盘」的分区，先看目录占用，再看大文件。小文件数量多时，目录比单个文件更有用。"],
        ["查小文件", "启动「全盘深查」，完成后看「小文件排行」，分别按数量和大小核对目录。深查只读可访问的本地固定盘文件元数据，不读文件内容、不解压。"],
        ["辨认大文件", "每盘最多列出 40 个至少 500 MiB 的文件。桌面、下载中的旧安装包也可能是离线备份。先查来源与用途，虚拟磁盘和数据库文件不要直接删。"],
        ["核对回收站", "「核对回收站」打开系统界面。先还原认得的重要文档；遇到陌生程序不要运行或恢复。隐藏索引可能造成数量差异，不要强删系统目录。"]
      ],
      caution: "深查是空间分析，不是病毒扫描。网络盘、普通移动盘、其他账户及无权访问的位置可能未覆盖。未列出不等于不存在。"
    },
    {
      name: "病毒查杀", title: "确认威胁，也确认扫描是否结束",
      steps: [
        ["检查防护", "查看实时保护、病毒库时间、活动威胁及可见排除项。先在 Windows 安全中心更新病毒库。遇到企业策略或第三方防护接管，向管理员核实。"],
        ["选择扫描", "日常检查用「快速扫描」；已知目标用「更多扫描选项」里的「扫文件」或「扫目录」。怀疑反复感染时，接通电源、留足时间，选「完全扫描」并确认。"],
        ["核对完成状态", "点「刷新记录」读取进度，不会再启动扫描。按同一扫描 ID 核对开始和结束，定向扫描还要核对路径。关闭清鉴仅结束监测，不能据此判断扫描停止。"],
        ["核实处置", "到「保护历史记录」查看威胁、对象、时间及处置结果。仍有活动威胁时按安全中心建议处理，再扫描并复查可疑启动来源。持续告警时寻求专业帮助。"]
      ],
      caution: "清鉴调用 Microsoft Defender，不是独立杀毒引擎。确认扫描后，Defender 可能按策略自动隔离或删除，不会逐个弹出清鉴的删除确认。"
    },
    {
      name: "启动与应用", title: "软件不用了，哪些东西还在运行？",
      steps: [
        ["逐个搜索", "切换专业模式并完成体检后，按品牌、英文名或进程名分别搜索，如「小米」「Xiaomi」「MiPhone」。查看已登记应用、登录启动项、可见服务、计划任务和驱动。"],
        ["核对身份", "点「启动关联」，按完整路径比对启动来源和 Defender 历史检出。结合发布者与进程判断，同名或历史命中都不能证明当前有感染。"],
        ["按目标处理", "只想加快开机，用「启动设置」管理非必要自启。确定不用，备份后从「已安装应用」正规卸载。不要仅凭名字禁用驱动、服务或系统任务。"],
        ["卸载后复查", "重新体检，打开「软件残留专项」。有符合规则的缓存时，点「仅复核此项缓存」逐项检查。无法确认归属时保留，切勿直接删除整个目录。"]
      ],
      caution: "清鉴提供线索和系统入口，不自动卸载、强行结束进程、停服务、删驱动或清注册表。未登记应用、非标准路径等可能遗漏。"
    },
    {
      name: "维护报告", title: "核对真正删了什么",
      steps: [
        ["找到本次记录", "点「刷新」，按时间和任务类型找到本次报告，点「打开」。列表最多显示最近 60 个文件；「打开报告目录」可查看本机保留的历史文件。"],
        ["看结果而非估算", "HTML 用于浏览摘要，清理另有 TXT 逐文件明细。区分已成功、因占用或变化而跳过、尚未执行。中断后没有结束行，不能认定任务完成。"],
        ["用数字对账", "示例：选中 100 个，成功 86 个、跳过 10 个、未执行 4 个，只能说删了 86 个。不要把候选总量、外部卸载或 Defender 处置计入清鉴清理量。"],
        ["重新体检", "用相同模式和权限再次体检，点「空间变化与复查」→「选择两次体检」选择前后记录，核对同一分区。后台下载、系统写入和缓存重建都会改变空间净增量。"]
      ],
      caution: "原报告可能含机器名、路径和安全记录。求助时点「导出脱敏报告」，选择记录，核对预览后另存统计摘要。只分享必要的 TXT 摘要，不发原件。"
    }
  ];
  const cases = [
    {
      title: "小米投屏不用了，为什么还占着 5.47 GB？", module: 4,
      clue: "一次手工排查发现，小米投屏的 AppIcon 目录约有 144 万个小图标，合计约 5.47 GB，相关服务仍在运行。只按单个文件大小排序，很容易错过这种占用。",
      action: "机主确认不再使用投屏后，人工处理相关服务、驱动和缓存，再检查进程、服务和计划任务。这里的容量是当时目录的文件合计，不是清鉴自动释放的空间。",
      path: "在「磁盘分析」全盘深查后看「小文件排行」，再到「启动与应用」查看「软件残留专项」。AppIcon 只统计，不批量删除。正常软件残留不代表中毒。"
    },
    {
      title: "进程结束又出现，CPU 占用一度约 45%", module: 3,
      clue: "同一台电脑另有一个反复出现的高占用进程。Microsoft Defender 检出挖矿木马 CoinMiner。判断依据是检测记录，不是 CPU 百分比；没有证据把它和小米投屏关联起来。",
      action: "当时由 Defender 隔离威胁，管理员复核防护排除项，备份并移除两条相关计划任务。后来有一次完全扫描因关机中断，不能据此宣称已经彻底清除。",
      path: "先看「病毒查杀」的活动威胁与保护记录，再到「启动与应用」对照任务路径。对反复告警的电脑，应核实处置并完成复扫。清鉴不会代你删任务或改排除项。"
    },
    {
      title: "MySQL 服务已移除，程序目录还在，能全删吗？", module: 2,
      clue: "当时服务已不再运行，但程序文件仍占约 546 MB，数据库和配置也还在。服务消失只能说明这一项发生了变化，不能说明其余文件都是垃圾。",
      action: "此次排查先保留数据和配置，把可重装的程序与不可替代的业务数据分开。类似地，卸载 VMware 并不等于授权删除虚拟机里的资料。",
      path: "先查看应用登记和目录大小。让机主确认用途，完成数据库导出或虚拟机备份并验证可恢复，再通过正式卸载程序处理。清鉴不把数据库和虚拟机当缓存批删。"
    }
  ];

  const comparison = [
    ["日常腾空间", "Windows 存储感知能定期清临时文件；微软电脑管家提供深度清理和大文件管理。", "想自己把关时，可按路径核对、排除文件。清鉴只清符合规则的缓存等文件，临时文件和日志还要单独确认。"],
    ["C 盘反复变满", "WizTree 的树状图能直观展示大文件和成批小文件占了多少空间。", "找到大目录后，还想知道相关软件是否留有启动项？在同一次体检里查应用登记、可见服务和任务，再决定是否卸载。"],
    ["卸载后有残留", "360 清理加速提供软件卸载、残留清理和启动项管理。", "清鉴列出相关线索，只有指定软件的部分旧渲染缓存可单独复核，不按软件名整目录删除，也不自动卸载。"],
    ["反复出现告警", "Windows 安全中心可发起 Defender 扫描、查看威胁和保护历史。", "需要核实复扫是否中断时，清鉴按扫描编号配对事件，还能对照启动来源。查杀仍由 Defender 执行。"]
  ];
  const advantages = [
    ["shield", "刚勾选的文件变了，先跳过", "扫描后又打开了软件？删除前会再核对文件路径、大小、时间和占用状态。文件已变化或正在使用时跳过，事后能查明细。选择备份后清理可校验并恢复主文件内容。"],
    ["database", "清开发缓存，保留工作环境", "VS Code 只清部分渲染缓存，保留项目、扩展和设置。npm、pip 的下载缓存默认不选，离线开发时可以留着，不必重新下载依赖。"],
    ["search", "回收站的数量对不上，也有线索", "全盘深查会对照系统显示的项目数和含隐藏索引的文件数，单独提示发现的程序或脚本。数量不同不代表中毒，也不用强删隐藏文件。"],
    ["monitor", "拔电就关机，先排查供电", "设备支持时，体检会列出电池设计容量、满充容量和供电状态，方便送修时说明情况。拔电即关机应停止使用并送检，清缓存解决不了供电故障。"]
  ];
  const features = [
    ["快速查看", "电脑体检 → 快速查看", "只读取系统盘容量和内存，不扫描文件；按具体问题启动只读体检。"],
    ["持续资源观察", "电脑体检 → 电脑运行卡顿", "持续采样约6次，查看整机 CPU、内存、实际磁盘传输与可见进程。短时读数不代表长期故障。"],
    ["异常排查", "电脑体检 → 蓝屏、死机或突然关机", "核对指定 Windows 异常事件，提示备份与维修；不以事件直接判断根因。"],
    ["软件占用估算", "空间占用 → 软件占用估算", "按安装程序登记大小排行，未知项不按零计算，不自动卸载。"],
    ["维护周期提醒", "维护报告 → 体检周期提醒", "默认关闭；7天/30天可选，仅打开清鉴时提醒，无后台服务。"],
    ["智能诊断", "电脑体检 → 体检结论与建议", "按已读取的活动威胁、空间、内存、短时 CPU 等规则分级提示。数据缺失不等于安全，不触发自动操作。"],
    ["恢复中心", "维护报告 → 恢复中心", "选择批次或目录，分页勾选，重新校验副本并恢复到新建目录。不覆盖已有文件、不删除备份。"],
    ["空间历史趋势", "维护报告 → 空间变化与复查", "最近最多 10 次同分区、容量、模式与权限的可比记录，变化不直接归因于清理。"],
    ["一键升级", "维护报告 → 检查更新", "使用系统现代 TLS；官方网站短暂不可用时尝试固定 GitHub 官方发布仓库备用 HTTPS 路线。严格核验签名与文件，确认后下载，不绕过系统安全提示。旧版 TLS 失败时请先手动下载此修复版。"],
    ["小文件排行", "磁盘分析 → 全盘深查 → 小文件排行", "目录直接包含至少 1,000 个不超过 64 KiB 的文件才入榜。每盘按数量和总大小各取前 40，只统计不删除。"],
    ["对比两次体检", "维护报告 → 空间变化与复查 → 选择两次体检", "两次模式和权限须相同，只比较卷标识和容量一致的分区。每盘记录前 2,000 个目录分组，缺失项不按零计算。"],
    ["软件残留专项", "启动与应用 → 软件残留专项", "小米、ToDesk、AnyTXT 的部分旧缓存可单独复核。MySQL、VMware 等只列线索，不删除数据库或虚拟机。"],
    ["启动关联", "启动与应用 → 启动关联", "按完整路径比对自启、服务、驱动、任务和可见的 Defender 历史检出。间接启动可能遗漏，匹配并不等于中毒。"],
    ["长期保留清单", "空间清理 → 管理目录", "最多添加 256 个本地普通目录，保存后重新体检。保留目录及其子目录只约束清鉴的文件删除，不影响 Defender 或系统工具。"],
    ["脱敏分享", "维护报告 → 脱敏分享", "核对预览后另存只含统计信息的 TXT。原始报告仍在本机，不会被替换或自动上传。"]
  ];
  const scope = [
    ["可重建缓存", "至少 3 天", "Chrome、Edge、Firefox、Brave、Vivaldi 默认位置的部分网络和渲染缓存。应用仍运行时先跳过。"],
    ["开发与图形缓存", "至少 7 天", "VS Code、DirectX、NVIDIA、AMD 的部分缓存。前两类可预选，仍须最终确认；重建期间首次打开可能较慢。"],
    ["开发包缓存", "至少 7 天", "npm、pip 默认位置的部分下载缓存。需主动勾选，离线开发、网络受限或需要旧依赖时保留。"],
    ["临时文件", "用户 14 天 / 系统 30 天", "仅针对相应 Temp 目录中的 .tmp 和 .temp 文件。需主动勾选；有未保存文档、安装或恢复任务时先保留。"],
    ["日志与故障记录", "至少 30 天", "部分安装日志、工具日志、崩溃转储和 Windows 错误存档。需主动勾选，正在排障或调查安全事件时保留。"],
    ["软件专项缓存", "至少 30 天", "仅当前账户下小米、ToDesk、AnyTXT 指定渲染缓存目录第一层的特定文件名。默认不选，单独复核。"]
  ];
  const faq = [
    ["怎么确认这一次病毒扫描结束了？", "在「病毒查杀」点「刷新记录」。需要进一步核对时，打开事件查看器，依次进入「应用程序和服务日志」→ Microsoft → Windows → Windows Defender → Operational。找同一扫描 ID：1000 是开始，1001 是完成，1002 是中断。只有开始记录或无法匹配时，状态待核实，不能用另一次扫描的结束时间代替。"],
    ["出现过木马记录，说明还在感染吗？", "事件 1116 表示检测到威胁，1117 记录采取的操作。核对对象、时间、操作结果与当前活动威胁。历史记录不等于仍在感染；一次未检出也不能保证没有风险。请勿运行可疑样本、关闭防护或自行恢复隔离文件。"],
    ["查杀后反复告警怎么办？", "先保护重要账户，怀疑凭据泄露时断开网络，用可信设备更改密码并检查登录记录。联系管理员复核任务和防护策略。「扫描选项与脱机扫描」只打开系统入口；真正启动脱机扫描会重启，先保存工作并准备磁盘恢复密钥。"],
    ["为什么清完没有多出预计的空间？", "候选大小不是承诺。部分文件可能跳过，浏览器会重建缓存，Windows 也可能同时写入。先对照成功项，再比较同一系统盘的可用空间；不要为了追一个数值反复删除。"],
    ["以后还要卸载旧版吗？", "无需卸载。若旧版检查更新出现 SSL/TLS 错误，先从官网手动解压1.6.1；以后在维护报告中主动检查更新。新版自动尝试官方 HTTPS 与固定备用线路，签名、校验通过且用户确认后才升级，旧版和报告保留。不要关闭安全防护。"],
    ["报告在哪里？能把整个目录发给别人吗？", "在文件资源管理器地址栏输入 %LOCALAPPDATA%\\QingJian\\Reports。HTML 可离线打开。即使删除便携程序，历史报告仍需另行管理。不要打包发送个人报告；Defender 云保护和样本提交遵从这台电脑自己的策略。"]
  ];
  const sources = [
    ["微软电脑管家", "https://pcmanager.microsoft.com/zh-cn?channel=500000"],
    ["Windows 存储感知", "https://support.microsoft.com/zh-cn/windows/experience/storage-filemanagement/manage-drive-space-with-storage-sense"],
    ["WizTree", "https://diskanalyzer.com/about"],
    ["360 清理加速", "https://weishi.360.cn/clear/"],
    ["病毒和威胁防护", "https://support.microsoft.com/zh-cn/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app"],
    ["Defender 事件编号", "https://learn.microsoft.com/zh-cn/defender-endpoint/troubleshoot-microsoft-defender-antivirus"]
  ];

  function table(head, rows) {
    return `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map((text, i) => `<td data-label="${head[i + 1]}">${text}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function moduleText(m, i) {
    return `<h3><span>0${i + 1} / 06</span>${m.title}</h3>
      <ol>${m.steps.map(([title, detail]) => `<li><b>${title}。</b>${detail}</li>`).join("")}</ol>
      <p class="qj-warn">${icon("alert")}<span>${m.caution}</span></p>`;
  }
  const base = "/assets/hub/qingjian-1.6.1";
  const image = i => `${base}/demo${i}.png`;
  const alt = i => `清鉴 · ${modules[i].name}演示界面`;
  const sections = [
    ["why", "选择清鉴", "shield"], ["compare", "工具对比", "layers"], ["benefits", "更多优势", "shield"], ["roadmap", "新版功能", "map"],
    ["cases", "真实案例", "history"], ["start", "运行准备", "monitor"], ["guide", "操作手册", "bookOpen"],
    ["scope", "清理范围", "database"], ["faq", "常见问题", "info"], ["sources", "官方资料", "fileText"]
  ];
  return function render(work) {
    document.title = "清鉴 1.6.1 Windows 便携版下载与图文操作手册 · IT智汇";
    $(".hub-head", work.parentElement).insertAdjacentHTML("beforeend",
      `<a class="btn qj-download qj-web" href="${base}/manual.pdf" download="清鉴-1.6.1-图文操作手册.pdf" target="_blank" rel="noopener">${icon("download")}下载手册 PDF</a>`);
    work.innerHTML = `<div class="qj">
      <div class="qj-intro">
        <h2 class="qj-print">Windows 电脑体检与维护 · 图文操作手册</h2>
        <p class="qj-lead">清鉴｜看清问题，安心维护。</p>
        <p class="qj-summary">电脑慢、C 盘满、开机慢、不知道电脑是否安全？<b>只需选一个问题，清鉴先帮你找原因、告诉你下一步怎么做。</b> 快速查看、真实资源观察、安全处理、效果复查，不需要懂技术。</p>
        <div class="qj-web">
          <ul class="qj-trust">
            ${["测试版免费下载，解压即用", "不安装常驻服务", "清鉴不上传维护报告"].map(t => `<li>${icon("check")}${t}</li>`).join("")}
          </ul>
          <div class="qj-invite">
            <a class="btn qj-package" href="${base}/QingJian-1.6.1-Windows.zip" download="QingJian-1.6.1-Windows.zip">${icon("download")}免费下载清鉴 1.6.1 便携版</a>
            <span>ZIP · 1.10 MiB · Windows 10 / 11 · .NET Framework 4.8</span>
            <a class="qj-link" href="${base}/guide.html" target="_blank" rel="noopener">${icon("bookOpen")}新版图文指南</a>
            <button type="button" id="qj-copy-link" class="qj-link">复制下载页链接</button>
            <a class="qj-link" href="/about?to=contact">反馈问题${icon("chevronRight")}</a>
          </div>
          <p class="qj-notice"><b>公开测试版，程序未进行 Windows 商业代码签名。</b>请先校验文件，勿关闭安全防护。首次使用建议只读体检。清理可先核验备份副本，再删除原文件；不备份的删除无法撤销。仅主文件内容可恢复，同盘备份不释放净空间。</p>
          <details class="qj-hashes">
            <summary>查看 SHA-256 校验值和核对方法</summary>
            <p>在文件所在文件夹打开 PowerShell，分别核对下载包和解压后的程序。校验值不符、来源不明或出现安全告警时，请勿运行。校验值不能代替数字签名。</p>
            <code>Get-FileHash .\\QingJian-1.6.1-Windows.zip -Algorithm SHA256</code>
            <samp>D6B5DDE7BFEC8F07338CCE55D5C50B7A47267ABFAC8B2235C15B18ED6781D883</samp>
            <code>Get-FileHash .\\QingJian.exe -Algorithm SHA256</code>
            <samp>3F464D0272D6CD896A4BDFA5E0F07160A5626E5336A120EA7FCC76AC04D6ECBC</samp>
          </details>
          <section class="qj-first-screen"><h2>不用懂电脑，从问题开始</h2><img src="${base}/initial.png" width="1090" height="720" alt="新版普通用户首页四个问题入口（模拟数据）" loading="lazy"><p>新版普通模式 · 模拟数据。整张卡片可点击，主操作清晰，专业工具按需展开。</p></section><section class="qj-why" id="qj-why" tabindex="-1" aria-labelledby="qj-why-title">
            <div class="qj-why-head">
              <div>
                <span class="qj-why-kicker"><i></i> WHY QINGJIAN · 专业维护理念</span>
                <h2 id="qj-why-title">为什么选择清鉴？</h2>
                <p>不以删除量衡量效果。让每一次体检、清理和复查，都有依据。</p>
              </div>
              <span class="qj-why-pill">只读检查 → 核对 → 清理 → 复查</span>
            </div>
            <div class="qj-why-grid">
              ${[
                ["database","01 · 空间追踪","发现 C 盘反复变满的原因","不只找大文件，还能定位小文件密集目录，对比两次体检，追踪空间增长来源。"],
                ["layers","02 · 软件归因","卸了软件，残留从哪来？","结合安装登记、厂商目录、服务和计划任务，找出关联线索，不凭同名目录删除。"],
                ["shield","03 · 安全关联","看懂查杀与启动记录","按完整路径关联 Defender 历史告警与启动来源，核对扫描是否结束。查杀仍由 Defender 执行。"],
                ["fileText","04 · 透明清理","每次清理都有据可查","先看体检结论、按优先级处理，再逐项核对清理。执行前复验，变化或占用中的文件跳过，结果写进报告。"],
                ["history","05 · 保留与恢复","重要文件，先留住","长期保留目录；备份后清理，恢复中心按批次选文件、重新校验并还原到独立目录。不备份的删除不可撤销。"],
                ["monitor","06 · 轻量本地","不打扰，也不上传报告","约 1.10 MiB 便携包，无需安装、不常驻、不主动上传维护报告；普通和专业两种模式。"]
              ].map(([glyph,label,title,detail]) => `<article><div class="qj-why-meta"><span class="qj-why-icon">${icon(glyph)}</span><small>${label}</small></div><h3>${title}</h3><p>${detail}</p></article>`).join("")}
            </div>
            <div class="qj-why-foot"><span>清鉴从日常运维的实际问题出发：查清原因，再决定是否处理。不代替专业杀毒软件，也不承诺固定清理量。</span><button class="qj-link" data-jump="cases">查看真实排查案例${icon("chevronRight")}</button></div>
          </section>
          <div class="qj-release-note">
            <strong>1.6.1 更新连接修复 · 2026-12-24</strong>
            <p>修复旧程序缺少现代 TLS 目标框架声明导致的检查更新失败；使用 Windows 系统现代 TLS 与固定官方 GitHub HTTPS 备用线路，不修改系统代理或证书。102 项程序自检通过，实机验证官网、备用版本和真实签名包。1.6 的普通用户改版功能保留。若旧版检查更新失败，请手动下载修复版。Windows 10及其他机型尚未验证，程序未获商业代码签名。</p>
            <details><summary>历史版本与校验值</summary>
            <a class="qj-link" href="/assets/hub/qingjian-1.6/QingJian-1.6-Windows.zip" download="QingJian-1.6-Windows.zip">下载上一公开版本 1.6</a><details class="qj-hashes"><summary>1.6 ZIP SHA-256</summary><samp>068D0409B2A7FCA6211217F205327564C5D23F66311F6DEEC52662A890031FFD</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.4/QingJian-1.4-Windows.zip" download="QingJian-1.4-Windows.zip">下载历史版本 1.4</a><details class="qj-hashes"><summary>1.4 ZIP SHA-256</summary><samp>DBCFE7C04BF44393415A4F6F3CBE6ABED9343736AC822ED6CB45875446678C9E</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.3/QingJian-1.3-Windows.zip" download="QingJian-1.3-Windows.zip">下载历史版本 1.3</a><details class="qj-hashes"><summary>1.3 ZIP SHA-256</summary><samp>4D9BE0040A1902E8D870A54E674CD5C3C4E037E043CF80BE19794B2A9049C70E</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.2/QingJian-1.2-Windows.zip" download="QingJian-1.2-Windows.zip">下载历史版本 1.2</a><details class="qj-hashes"><summary>1.2 ZIP SHA-256</summary><samp>9920D7C6E269EE81C058A1C12159A277CDA73AC45DD9035BDF2BB19816FB50BC</samp></details><a class="qj-link" href="/assets/hub/qingjian-1.1/QingJian-1.1-Windows.zip" download="QingJian-1.1-Windows.zip">下载历史版本 1.1</a><details class="qj-hashes"><summary>1.1 ZIP SHA-256</summary><samp>A3C172AEF626F7847E7C086C8259C6BF537E325B2B5540A8D4D2D430EDA0707E</samp></details>
            </details>
          </div>
          <div class="qj-examples">
            <article>
              <div>${icon("database")}人工排查实例 · 小米投屏</div>
              <h3>没找到大文件，哪来的 5.47 GB？</h3>
              <p>约 144 万个小图标攒出了这个大小，投屏服务还在运行。用清鉴可以看目录总量，再按“小米”查相关服务和任务，判断是否还需要这款软件。</p>
              <button class="qj-link" data-jump="case-0">看当时如何处理${icon("chevronRight")}</button>
            </article>
            <article>
              <div>${icon("shield")}人工排查实例 · 挖矿木马</div>
              <h3>木马已隔离，复扫也完成了吗？</h3>
              <p>这台电脑后来的一次完全扫描因关机中断。清鉴按扫描编号核对开始和结束记录，让你分清“处理过威胁”和“这次扫完了”。</p>
              <button class="qj-link" data-jump="case-1">看为什么还要查启动项${icon("chevronRight")}</button>
            </article>
            <article>
              <div>${icon("fileText")}维护报告 · 模拟数据</div>
              <h3>选了 100 个文件，只删了 86 个？</h3>
              <p>Edge 仍在运行，10 个文件被跳过；任务停止，4 个还没处理。帮家人或同事清电脑时，打开报告就能解释差在哪里。</p>
              <a class="qj-link qj-sample" href="/assets/hub/qingjian-sample.html" target="_blank" rel="noopener">${icon("eye")}在线查看报告样本</a>
            </article>
          </div>
        </div>
        <nav class="qj-jump qj-web" aria-label="手册目录">${sections.map(([id, title, glyph]) => `<button data-jump="${id}">${icon(glyph)}${title}</button>`).join("")}</nav>
      </div>
      <section id="qj-compare" tabindex="-1">
        <h2>已经有电脑管家，还需要清鉴吗？</h2>
        <p><b>只想定期清临时文件，用 Windows 自带工具就够了。</b>如果清完问题又出现，清鉴能把目录占用、软件启动来源和 Defender 扫描记录放进同一份本地体检报告，方便一起核对。</p>
        ${table(["你的需求", "现有工具擅长什么", "什么时候值得用清鉴"], comparison)}
        <p class="qj-attribution qj-web">对比依据为各产品公开功能说明和清鉴 1.6.1 的现有功能，未做清理量或查杀率排名。<button class="qj-link" data-jump="sources">查看官方资料${icon("chevronRight")}</button></p>
        <h3 id="qj-start" tabindex="-1">首次运行前</h3>
        <ol>
          <li><b>确认环境。</b>面向装有 .NET Framework 4.8 和桌面组件的 Windows 10 / 11。已在 Windows 11 中文 64 位环境测试，其他机型和企业策略需单独验证。</li>
          <li><b>确认授权。</b>代人维护先征得机主同意，保存工作、备份重要资料、接通电源。内测包尚未商业签名，从可信渠道取得并独立核对 SHA-256。来源不明或校验不符时不要运行，也不要关闭安全保护。</li>
          <li><b>解压启动。</b>将可信便携包解压到本机非共享目录，普通权限运行 QingJian.exe。程序不安装常驻服务、不随登录启动。「管理员模式」会经 UAC 重新启动清鉴，使用其他账户时检查目录也会切换，请重新核对选择。</li>
        </ol>
        <p class="qj-route">推荐顺序：选择问题 → 只读检查 → 按建议处理 → 复查效果。普通模式隐藏较高风险项目，专业工具按需展开。</p>
        <button class="qj-link qj-web" data-jump="guide">查看六个模块的操作步骤${icon("chevronRight")}</button>
      </section>
      <section id="qj-benefits" class="qj-sheet" tabindex="-1">
        <h2>清鉴 1.6.1 还能帮你做哪些判断？</h2>
        <dl class="qj-benefits">${advantages.map(([glyph, title, text]) => `<div>
          <dt>${icon(glyph)}${title}</dt><dd>${text}</dd>
        </div>`).join("")}</dl>
        <h2 id="qj-roadmap" tabindex="-1">1.6 系列新增功能<span>公开测试版</span></h2>
        <p><b>1.6.1：</b>系统现代 TLS、官方备用线路及可取消检查。保持证书、发布签名和哈希校验，不强制升级。若旧版报 TLS 错误，请手动下载修复版。</p><p><b>1.6：</b>问题式首页与品牌升级，快速查看、连续资源采样、异常事件和软件占用、普通模式推荐清理及统一维护历史。<b>1.5（已合并进 1.6）：</b>针对性排查及真实清理效果、同模式复查。</p><p><b>1.4：</b>老用户首次从 1.3 手动解压 1.4，之后可使用一键升级。用户主动检查更新，核验签名与文件，确认后才下载；旧版和报告保留，新版启动失败时可继续旧版，不会强制升级。</p><p><b>1.3：</b>按优先程度展示体检结论、可解释的依据及处理建议；恢复中心可分批选择副本；系统盘趋势仅显示可比历史；主动检查更新不会自动安装。</p><p><b>1.2：</b>普通/专业模式、一次点击只读体检、清理风险分级、清理预览与授权、备份核验、恢复时不覆盖已有文件，以及官网版本、教程和反馈入口。</p><p>想知道清完之后哪里又在增长？在清理前后各完成一次全盘深查，再对比记录。对比和脱敏需要 1.1 生成的 .qjr 文件，旧版 HTML 仍可阅读。</p>
        ${table(["新增功能", "从哪里打开", "使用范围与限制"], features)}
        <button class="qj-link qj-web" data-jump="cases">看这些需求来自哪些真实案例${icon("chevronRight")}</button>
      </section>
      <section id="qj-cases" class="qj-sheet" tabindex="-1">
        <h2>真实案例：同一台电脑，三种不同的问题</h2>
        <p>以下是一次 Windows 电脑维护的匿名记录。数据来自当时的人工排查，不是清鉴的自动清理成绩，也不反映这台电脑今天的状态。</p>
        ${cases.map((c, i) => `<article id="qj-case-${i}" tabindex="-1" class="qj-case">
          <h3><span>案例 0${i + 1}</span>${c.title}</h3>
          <p><b>发现</b>${c.clue}</p><p><b>当时处理</b>${c.action}</p><p><b>用清鉴复查</b>${c.path}</p>
          <button class="qj-link qj-web" data-module="${c.module}">查看「${modules[c.module].name}」操作${icon("chevronRight")}</button>
        </article>`).join("")}
        <p class="qj-print qj-route">手册索引：${modules.map((m, i) => `第 ${i + 4} 页 ${m.name}`).join(" · ")} · 第 10 页 C 盘清理范围 · 第 11 页 常见问题</p>
      </section>
      <details id="qj-guide" class="qj-web" tabindex="-1"><summary>展开图文操作手册</summary>
        <div class="qj-heading"><h2>按功能查看</h2><button class="qj-link" data-jump="start">首次运行前${icon("chevronRight")}</button></div>
        <div class="hub-filters" role="group" aria-label="清鉴功能模块">${modules.map((m, i) => `<button data-index="${i}" aria-controls="qj-instructions">${m.name}</button>`).join("")}</div>
        <div class="qj-demo">
          <figure><button type="button" class="hub-screen" title="放大演示界面"><img width="1090" height="720" alt=""></button>
            <figcaption></figcaption></figure>
          <div id="qj-instructions" aria-live="polite"></div>
        </div>
      </details>
      ${modules.map((m, i) => `<section class="qj-sheet qj-print">
        <h2>${m.name}</h2><img src="${image(i)}" alt="${alt(i)}">
        <small>清鉴 1.6.1 公开测试版 · 界面为演示数据</small>${moduleText(m, i)}
      </section>`).join("")}
      <section id="qj-scope" class="qj-sheet" tabindex="-1">
        <h2>C 盘清理范围与确认规则</h2>
        <p>只处理符合规则的单个文件。下表是最低保留时间，创建时间和最后修改时间必须同时满足。目录、文件属性和应用状态也会影响结果，不能仅凭文件够旧就删除。</p>
        ${table(["清理类别", "最低时间条件", "处理前要确认什么"], scope)}
        <h3>实操：只清 Edge 缓存，保留登录和下载资料</h3>
        <p>保存网页中的工作，退出 Edge 并重新体检。在「空间清理」取消其他分类，只保留 Edge 缓存。打开「明细」核对路径，再应用选择。若仍提示运行中就先跳过；最终确认清单后，优先选择备份后清理，或明确选择不可撤销的永久删除。</p>
        <h3>哪些不会一键删除？</h3>
        <p>聊天记录、下载文件、桌面资料、浏览历史、Cookie、密码、数据库、虚拟机和安全隔离区不作为批量清理目标。清鉴不会强制清空回收站，也不会为了腾空间自动修改休眠设置。</p>
        <h3>系统占用过大怎么办？</h3>
        <ol>
          <li><b>旧系统与更新。</b>通过「磁盘清理」或「临时文件」进入 Windows 自己的界面，重新检查下载、回收站、更新和缩略图等选项。删除 Windows.old 可能失去系统回退能力。</li>
          <li><b>系统组件。</b>管理员先用「分析组件存储」查看 DISM 结果。确有需要才选「清理旧组件」，移除被取代的组件后无法撤销。不要手工删除 WinSxS。</li>
          <li><b>系统文件。</b>「校验系统文件」只运行 SFC 校验，不自动修复。组件维护与校验期间保持供电，等待系统工具返回。</li>
        </ol>
        <p class="qj-route">清单最多收录 15 万个候选。删除前再次核对路径、属性、时间、大小、链接和占用状态。文件变化、占用或权限不足时可能跳过，不要强行解锁。</p>
      </section>
      <section id="qj-faq" class="qj-sheet" tabindex="-1">
        <h2>常见问题与复查方法</h2>
        ${faq.map(([title, text]) => `<h3>${title}</h3><p>${text}</p>`).join("")}
        <h3 id="qj-sources" tabindex="-1">产品官方资料</h3>
        <div class="qj-sources">${sources.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join("")}</div>
        <button class="qj-link qj-web" data-jump="guide">返回操作手册${icon("chevronRight")}</button>
      </section>
    </div>`;
    $("#qj-copy-link",work).onclick=async()=>{
      const url=location.origin+"/tools/qingjian";
      if(await U.copyText(url))U.toast("已复制下载页链接，可在 Windows 电脑上打开","success");
      else window.prompt("请复制下载页链接",url);
    };
    const img = $(".hub-screen img", work), tabs = $$(".hub-filters button", work);
    function select(i) {
      tabs.forEach((tab, index) => tab.setAttribute("aria-pressed", String(i === index)));
      img.src = image(i);
      img.alt = alt(i);
      $("figcaption", work).textContent = `${modules[i].name} · 演示数据`;
      $("#qj-instructions", work).innerHTML = moduleText(modules[i], i);
    }
    function jump(id) {
      const section = $("#qj-" + id, work);
      if(section.tagName==="DETAILS")section.open=true;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    }
    tabs.forEach((b, i) => b.onclick = () => select(i));
    $$("[data-jump]", work).forEach(b => b.onclick = () => jump(b.dataset.jump));
    $$("[data-module]", work).forEach(b => b.onclick = () => {
      select(Number(b.dataset.module));
      jump("guide");
    });
    $(".hub-screen", work).onclick = () => U.openLightbox(img.src, img.alt);
    select(0);
  };
})();
