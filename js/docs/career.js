/* Original structured learning modules: common concepts are linked, not copied. */
window.CAREER_DOCS = [];
window.CAREER_DOCS.push(...[
  {
    "id": "it-foundation",
    "name": "IT 零基础入门",
    "icon": "",
    "desc": "不用先会编程，认识电脑与操作系统，学会命令行、阅读数据和建立学习实验环境。",
    "levels": [
      {
        "id": "basic",
        "name": "初级",
        "desc": "从概念和安全操作开始",
        "chapters": [
          {
            "id": "computer-basics",
            "title": "电脑、系统、文件与进程：开始学 IT",
            "minutes": 20,
            "updated": "2026-12-24",
            "applies": "Windows 10/11；Linux 基础概念",
            "tags": [
              "计算机基础",
              "进程",
              "文件"
            ],
            "terms": [
              "计算机基础",
              "进程",
              "文件"
            ],
            "body": "## 学习目标与准备\n零基础；能打开文件资源管理器即可。目标：区分硬件、操作系统、应用和文件，解释为什么空间足够仍会卡顿。\n\n> 参考资料：[GNU Bash 参考手册](https://www.gnu.org/software/bash/manual/)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n硬盘像仓库，内存是工作的桌面，CPU 做运算，操作系统负责分配资源。进程是正在运行的程序实例；同一软件能存在多个进程。磁盘空间（GB）、CPU 使用率（%）、内存占用（GB）、网络速度（Mbps）是不同量，不能混为一谈。操作系统也维护权限与文件路径。\n\n## 二、动手实践\n打开任务管理器 → 性能，记下 CPU、内存、磁盘当前状态；打开普通文本文档，再观察进程变化。在个人 Windows PowerShell 运行只读检查：\n```powershell\nGet-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name,Id,CPU\nGet-PSDrive -PSProvider FileSystem\n```\n若在 Linux，使用 pwd、ls、free -h、df -h；先根据系统选择命令，不混用。\n\n## 三、预期结果与验收\n记录一张资源表（时间、指标、单位、进程名）。能说明 Get-Process 的 CPU 值是累计 CPU 时间，不等于瞬时 CPU 使用率。不要为了使数字正常而结束进程。\n\n## 小实验：累计值和瞬时值不能直接比较\n\n记录同一个进程在两个时间点的 CPU(s)。设相差 5 秒，累计 CPU 时间增加 2 秒，则平均消耗量为 2 / 5 = 0.4 个逻辑 CPU 的计算能力；这不是任务管理器整机百分比。若要换算整机占比，还需知道逻辑处理器数量及采样口径。不要为了得到指定结果人为占满 CPU。核验官方定义：[Microsoft Learn Get-Process（PowerShell 5.1）](https://learn.microsoft.com/en-us/powershell/module/Microsoft.PowerShell.Management/get-process?view=powershell-5.1)。\n\n## 四、典型问题与安全边界\n资源高不自动等于故障；应用慢可能是等待网络或存储。不要删除 Windows 系统目录或在不了解用途时结束进程。\n\n## 五、面试自测\n**问题：** 硬盘还有 100GB 空间，电脑仍然卡，为什么？\n\n**参考答案：** 空间只是容量；CPU 饱和、内存压力、磁盘延迟、应用阻塞、网络延迟都可能造成卡顿，需要观察证据。\n\n## 六、关联学习（共用教程，不重复维护）\n- [Linux 文件目录](/docs/ops/basic/fs-basics)\n- [进程与线程](/docs/network/basic/process-thread)"
          }
        ]
      },
      {
        "id": "mid",
        "name": "中级",
        "desc": "用证据解决具体工作问题",
        "chapters": [
          {
            "id": "terminal-files",
            "title": "命令行与文本处理：第一次动手巡检",
            "minutes": 30,
            "updated": "2026-12-24",
            "applies": "Bash 4+；PowerShell 5.1+",
            "tags": [
              "Shell",
              "命令行",
              "日志"
            ],
            "terms": [
              "Shell",
              "命令行",
              "日志"
            ],
            "body": "## 学习目标与准备\n理解文件与路径。目标：在自己创建的实验目录里使用命令、管道、筛选与输出，不接触生产机。\n\n> 参考资料：[GNU Bash 参考手册](https://www.gnu.org/software/bash/manual/)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n终端是人与程序交互界面，Shell 解释命令。绝对路径从根开始，相对路径从当前目录开始；管道将上一个结果送给下一个。Bash 的 $?(退出码) 是最近命令的状态，0 通常代表成功；PowerShell 管道传递对象，不是简单复制 Unix 命令。\n\n## 二、动手实践\n在 Linux/WSL 的个人实验目录运行：\n```bash\nlab=$(mktemp -d) || exit 1\ncd \"$lab\" || exit 1\nprintf 'INFO start\\nERROR timeout\\nINFO done\\n' > demo.log\npwd\nls -l demo.log\ngrep '^ERROR' demo.log\nwc -l demo.log\n```\nWindows 可在自己创建的目录写同样三行，用 Get-Content、Select-String、Measure-Object -Line 读取。\n\n## 三、预期结果与验收\nLinux grep 输出 ERROR timeout，wc 输出 3 行。写出一条检查结论：日志有 1 条错误，内容为 timeout；仅凭此行不能判断根因。\n\n## 失败对照：没有匹配与文件不存在不是一回事\n\n在刚创建的实验目录中运行：\n\n```bash\ngrep '^WARN' demo.log\nprintf 'exit=%s\\n' \"$?\"\ngrep '^WARN' missing.log\nprintf 'exit=%s\\n' \"$?\"\n```\n\n预期：前者无匹配，exit=1；后者文件不存在，GNU grep 给出错误与 exit=2。不要把“没有警告”当命令出错，也不要把文件不存在当作系统健康。先检查当前目录并记下实际 stderr。[GNU grep：退出状态](https://www.gnu.org/software/grep/manual/html_node/Exit-Status.html)。\n\n## 四、典型问题与安全边界\n重定向 > 会覆盖同名文件；只在新建目录写 demo.log。实际工作中先核对 pwd、权限与目标名称，避免全盘搜索或覆盖日志。\n\n## 五、面试自测\n**问题：** 为什么命令返回非零就不应该继续盲目执行后续操作？\n\n**参考答案：** 非零可能表示失败或特殊条件；检查命令文档和 stderr 后决定重试、退出或按预案处理。grep 未匹配与命令本身报错也要区分。\n\n## 六、关联学习（共用教程，不重复维护）\n- [Linux 文件目录](/docs/ops/basic/fs-basics)\n- [Python 数据结构](/docs/python/basic/py-datastruct)"
          }
        ]
      },
      {
        "id": "adv",
        "name": "高级",
        "desc": "完成可验收的项目交付与复盘",
        "chapters": [
          {
            "id": "first-support-lab",
            "title": "第一个 IT 项目：从问题到证据和交付",
            "minutes": 35,
            "updated": "2026-12-24",
            "applies": "本地虚拟实验环境；无需云账号",
            "tags": [
              "HTTP",
              "日志",
              "排障"
            ],
            "terms": [
              "HTTP",
              "日志",
              "排障"
            ],
            "body": "## 学习目标与准备\n已完成文件与命令行课程。目标：理解客户端、服务器、端口和请求；完成可复现的服务测试记录。\n\n> 参考资料：[RFC 9110：HTTP 语义](https://www.rfc-editor.org/rfc/rfc9110.html)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n客户端发请求，服务监听端口并返回响应。连接失败不等于 HTTP 报错；TCP 建连成功也不意味着应用返回正确内容。用本机隔离服务理解 URL、端口、状态码和日志，不需公网。\n\n## 二、动手实践\n若本机已安装 Python 3，在自己新建的空实验目录创建 index.html，内容为 hello IT。运行：\n```bash\npython3 -m http.server 8765 --bind 127.0.0.1\n```\nWindows 若只有 python 或 py -3 指令，可使用相应 Python 3 启动器替代 python3；不需要管理员权限。若端口 8765 被占用，换一个未占用的本机高位端口，并同步修改后续访问地址，不结束未知进程。[Python http.server 官方文档](https://docs.python.org/3/library/http.server.html)。\n\n浏览器访问 http://127.0.0.1:8765/ 和 /missing.txt，查看终端请求日志。另一终端可用 curl（Windows 用 curl.exe）请求。完成后在运行服务器的终端按 Ctrl+C 停止。\n\n## 三、预期结果与验收\n首页应返回 200，缺失资源预期 404；停止后访问应连接失败。提交三种结果、时间、请求地址和日志摘要。没有 Python 时只使用 [HTML 在线运行](/tools/html-runner) 预览 HTML（不能模拟 HTTP 状态）。\n\n## 四、典型问题与安全边界\n只监听本地回环地址；不要在含私人文件的目录启动 HTTP 服务。不要把 404 当网络故障，不要用关闭防火墙作为第一步。\n\n## 五、面试自测\n**问题：** 如果访问服务返回 404，最先检查什么？\n\n**参考答案：** 说明当次请求获得 HTTP 响应；核对请求路径、路由、资源是否存在和服务日志。\n\n## 六、关联学习（共用教程，不重复维护）\n- [HTTP 原理](/docs/network/basic/http-detail)\n- [技术支持工单](/docs/support/basic/ticket-triage)"
          }
        ]
      }
    ]
  },
  {
    "id": "windows",
    "name": "Windows 系统运维",
    "icon": "",
    "desc": "PowerShell 与事件日志、域和文件共享、系统排障与恢复。强调最小权限、先读后改。",
    "levels": [
      {
        "id": "basic",
        "name": "初级",
        "desc": "从概念和安全操作开始",
        "chapters": [
          {
            "id": "powershell-inspect",
            "title": "Windows PowerShell：只读系统巡检与事件日志",
            "minutes": 25,
            "updated": "2026-12-24",
            "applies": "受支持的 Windows 11、Server 2019/2022；PowerShell 5.1；旧 Windows 10 兼容性按版本确认",
            "tags": [
              "PowerShell",
              "Get-WinEvent",
              "Windows"
            ],
            "terms": [
              "PowerShell",
              "Get-WinEvent",
              "Windows"
            ],
            "body": "## 学习目标与准备\n能打开 PowerShell，使用普通账户优先。目标：获取服务、磁盘、近期错误日志并形成有据的巡检报告。\n\n> 参考资料：[Microsoft Learn：Get-WinEvent（Windows PowerShell 5.1）](https://learn.microsoft.com/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1)。普通 Windows 10 已于 2025-10-14 结束支持；ESU、LTSC 等按具体版本生命周期核对，建议使用受支持测试机。参见 [Microsoft 支持公告](https://support.microsoft.com/zh-cn/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\nPowerShell 的命令输出通常是对象，可以 Select-Object 选择字段、Where-Object 按属性筛选。服务状态只说明服务管理器当前所见，不代表业务健康；事件日志需要时间范围、日志名、事件 ID、来源及上下文。\n\n## 二、动手实践\n在自己的 Windows 测试机执行只读命令：\n```powershell\nGet-Service | Where-Object Status -eq Running | Select-Object -First 5 Name,Status\nGet-PSDrive -PSProvider FileSystem\nGet-WinEvent -FilterHashtable @{LogName='System';Level=2;StartTime=(Get-Date).AddDays(-1)} -MaxEvents 10 | Select-Object TimeCreated,Id,ProviderName\n```\n无符合条件事件时可能提示未找到；权限不足则记录并向管理员申请查看日志，不提升权限绕过。\n\n## 三、预期结果与验收\n保存五个运行服务的名称与状态；事件日志只保留脱敏时间、ID、来源。没有错误日志不证明系统没有问题。\n\n## 四、典型问题与安全边界\n不要在巡检阶段调用 Stop-Service、清除事件日志或更改注册表。比较问题发生时间附近的多条日志；事件 ID 需结合 ProviderName。\n\n## 五、面试自测\n**问题：** 为什么同一事件 ID 在不同来源里不一定意义相同？\n\n**参考答案：** 事件 ID 的含义依赖事件提供程序；需要来源、时间和消息，再结合业务行为。\n\n## 六、关联学习（共用教程，不重复维护）\n- [故障速查手册](/docs/ops/mid/troubleshoot-manual)"
          }
        ]
      },
      {
        "id": "mid",
        "name": "中级",
        "desc": "用证据解决具体工作问题",
        "chapters": [
          {
            "id": "ad-smb",
            "title": "域账号、组与 SMB 权限：访问失败怎样定位",
            "minutes": 35,
            "updated": "2026-12-24",
            "applies": "Windows Server 2019/2022；可使用隔离虚拟机",
            "tags": [
              "SMB",
              "Active Directory",
              "权限"
            ],
            "terms": [
              "SMB",
              "Active Directory",
              "权限"
            ],
            "body": "## 学习目标与准备\n知道本地账号和文件权限。目标：区分域认证、共享权限与 NTFS 权限，不凭猜测给 Everyone 完全控制。\n\n> 参考资料：[Microsoft Learn：Get-SmbShare](https://learn.microsoft.com/en-us/powershell/module/smbshare/get-smbshare?view=windowsserver2022-ps)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n域用于集中身份与组策略管理，工作组主要依赖本机账号。SMB 远程访问涉及名称解析、TCP 445、身份认证、共享权限与文件系统 ACL；有效访问通常受两层权限共同限制，并受拒绝规则及组成员关系影响。RDP 登录权与共享访问权也不是同一个概念。\n\n## 二、动手实践\n有授权的 Windows 测试文件服务器上只读执行：\n```powershell\nGet-SmbShare | Select-Object Name,Path,Description\n# 用自己的测试共享名替换 LabShare\n$share = Get-SmbShare -Name LabShare\nGet-SmbShareAccess -Name $share.Name\nGet-Acl -LiteralPath $share.Path | Select-Object -ExpandProperty Access\n```\n在测试客户端用 Test-NetConnection 测试自己的服务器 445，然后使用普通测试用户访问共享。没有域环境时，用两层权限模拟表：共享层 Read；NTFS 层 Modify；远程有效权限是什么？\n\n## 三、预期结果与验收\n模拟答案为远程读取（仍取决于实际身份和拒绝规则）。提交一张分层诊断表：名称/端口、账号、共享 ACL、NTFS ACL；指出失败层。引用错误信息而非泄露用户名或令牌。\n\n## 四、典型问题与安全边界\n不要对真实共享重置 ACL、禁用安全策略或打开互联网 445。不要复制真实账户密码到工单。域实验使用隔离虚拟机与自建账号。\n\n## 五、面试自测\n**问题：** 为什么某用户能登录 Windows Server，却无法访问某个共享？\n\n**参考答案：** 远程登录授权与 SMB/NTFS 对象权限不同。核查身份与组、共享及 NTFS 权限、访问路径。\n\n## 六、关联学习（共用教程，不重复维护）\n- [权限与身份](/docs/security/basic/security-basic-3)\n- [TCP/IP](/docs/network/basic/tcp-ip-model)\n\n> Microsoft [Get-SmbShareAccess](https://learn.microsoft.com/en-us/powershell/module/smbshare/get-smbshareaccess) 及 [远程有效权限评估](https://learn.microsoft.com/en-us/troubleshoot/windows-server/windows-security/access-checks-windows-apis-return-incorrect-results)：示例按实际共享路径查 ACL，不猜测试目录；复杂组成员、DENY、继承及远程用户令牌须在授权 Windows 域环境验证。\n"
          }
        ]
      },
      {
        "id": "adv",
        "name": "高级",
        "desc": "完成可验收的项目交付与复盘",
        "chapters": [
          {
            "id": "windows-incident",
            "title": "Windows 服务中断：事件、端口、资源与恢复验证",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "Windows Server；模拟事件与本地只读实验",
            "tags": [
              "Windows",
              "服务",
              "故障复盘"
            ],
            "terms": [
              "Windows",
              "服务",
              "故障复盘"
            ],
            "body": "## 学习目标与准备\n掌握巡检及权限分层。目标：建立时间线、最小变更和验收记录。\n\n> 参考资料：[Microsoft Learn：Get-WinEvent（Windows PowerShell 5.1）](https://learn.microsoft.com/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-5.1)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n服务异常可能来自进程、依赖服务、端口绑定、配置、权限、磁盘空间、TLS 或版本变更。恢复前记录异常和依赖；恢复后必须从用户视角验证。\n\n## 二、动手实践\n模拟：09:58 发布；10:00 客户访问失败；10:01 服务管理器显示 Stopped；10:02 System 日志 Service Control Manager 记录服务启动失败；磁盘可用 60GB。仅在测试环境执行：\n```powershell\nGet-Service | Where-Object Status -eq Stopped | Select-Object -First 10 Name,Status\nGet-NetTCPConnection -State Listen | Select-Object -First 10 LocalAddress,LocalPort,OwningProcess\nGet-WinEvent -FilterHashtable @{LogName='System';StartTime=(Get-Date).AddHours(-1)} -MaxEvents 20 | Select-Object TimeCreated,Id,ProviderName\n```\n将模拟证据和真实实验机器结果分开。讨论是否需要回滚、检查服务账号或依赖，写出验证步骤。\n\n## 三、预期结果与验收\n交付时间线、影响、版本差异、复现、临时措施、恢复判断、责任人和后续项。测试环境中的验证需检查服务状态、端口与实际请求；不能只说服务已启动。\n\n## 四、典型问题与安全边界\n未获得变更批准不要重启实际生产服务、关安全防护或恢复整个系统。不要未经验证宣称根因；复盘区分证据、假设、结论。\n\n## 五、面试自测\n**问题：** 服务启动后，如何证明业务恢复？\n\n**参考答案：** 从真实客户端或测试客户端检查连接、关键功能、响应码、日志和延迟；观察异常是否持续下降并确认用户影响解除。\n\n## 六、关联学习（共用教程，不重复维护）\n- [事故复盘](/docs/ops/adv/incident-review)\n- [工单交付](/docs/support/adv/delivery-acceptance)"
          }
        ]
      }
    ]
  }
]);

window.CAREER_DOCS.push(...[
  {
    "id": "support",
    "name": "企业技术支持与云交付",
    "icon": "",
    "desc": "适合售后、驻场、客户支持、云平台技术服务：工单、网络证据、培训与交付。",
    "levels": [
      {
        "id": "basic",
        "name": "初级",
        "desc": "从概念和安全操作开始",
        "chapters": [
          {
            "id": "ticket-triage",
            "title": "技术支持第一课：工单分级、复现与沟通",
            "minutes": 25,
            "updated": "2026-12-24",
            "applies": "模拟工单；不要求云账号",
            "tags": [
              "技术支持",
              "工单",
              "SLA"
            ],
            "terms": [
              "技术支持",
              "工单",
              "SLA"
            ],
            "body": "## 学习目标与准备\n会区分客户端和服务器。目标：把模糊反馈转换为可定位工单。\n\n> 参考资料：[RFC 9110：HTTP 语义](https://www.rfc-editor.org/rfc/rfc9110.html)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n工单要素：客户业务影响、时间及频率、版本/环境、最小复现、证据与已尝试措施。优先级根据实际影响与合同约定，不用情绪强度替代严重性。SLA 是约定，不能自己承诺具体恢复时间。状态分待排查、处理中、待客户确认、已恢复、待复盘。\n\n## 二、动手实践\n模拟客户说“系统打不开，昨天还正常”。写一份问题收集表：发生的时间、哪些用户/区域、URL 脱敏后、错误文本、是否新增变更、可否复现。补充证据：客户小部分账号获 403，其他账号 200；服务监控正常。写两句回复，先承认影响并说明要确认权限和请求证据。\n\n## 三、预期结果与验收\n回复示例：已收到访问失败反馈，目前已确认其他账号可正常访问，正在核对受影响账号权限和服务器请求记录。请提供脱敏报错及发生时间，勿发送密码。记录下一次更新时间依据实际 SLA。\n\n## 反例：相同主诉，先查的证据不一样\n\n- 模拟 1：相同 URL，A 账号 403，B 账号 200。先核对请求身份、资源授权、响应来源，不直接开放所有权限。\n- 模拟 2：所有账号在同一客户端均连不上，未收到 HTTP 响应。先查地址解析、路径、端口和网络策略，不先重置账号。\n- 模拟 3：两个地区均返回 503。按影响范围评估事件等级，联系授权服务负责人核实健康实例和近期变更。\n\n写下一条能证伪自己假设的证据，例如：拿同样授权的测试身份复现，而不是要求客户提交令牌。各案例为原创假设，非真实故障记录。\n\n## 四、典型问题与安全边界\n不把全部问题定为最高级；不索取密钥、密码、客户原始个人数据。不未经许可访问别人的账户。无法确定根因时写明确的待验证假设。\n\n## 五、面试自测\n**问题：** 客户催得急，应该直接承诺十分钟解决吗？\n\n**参考答案：** 不能无依据承诺；可以给出已知影响、当前行动、下一次反馈时点和升级路径。\n\n## 六、关联学习（共用教程，不重复维护）\n- [HTTP 语义](/docs/network/basic/http-detail)\n- [事故复盘](/docs/ops/adv/incident-review)"
          }
        ]
      },
      {
        "id": "mid",
        "name": "中级",
        "desc": "用证据解决具体工作问题",
        "chapters": [
          {
            "id": "cloud-network",
            "title": "云上访问失败：路由、安全组、负载均衡和 DNS",
            "minutes": 35,
            "updated": "2026-12-24",
            "applies": "云概念与本机模拟；实际云资源按厂商文档",
            "tags": [
              "VPC",
              "安全组",
              "负载均衡"
            ],
            "terms": [
              "VPC",
              "安全组",
              "负载均衡"
            ],
            "body": "## 学习目标与准备\n理解 TCP/IP 和端口。目标：沿访问路径找出阻断点，并区分网络和应用问题。\n\n> 参考资料：[AWS 官方：VPC 路由与可达性排查](https://docs.aws.amazon.com/vpc/latest/userguide/route-table-routes-troubleshoot.html)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\nVPC 是逻辑隔离的网络，子网负责划分地址空间，路由决定转发路径，安全组/网络 ACL 决定访问是否允许（各厂家语义不同），负载均衡将流量转发到后端，健康检查决定哪些后端可用。建议画出 客户端→DNS→LB→安全规则→实例→进程 的路径逐层核验。\n\n## 二、动手实践\n模拟配置：客户端位于 10.0.1.0/24；应用服务器 10.0.2.5:8080；同 VPC 路由存在，后端服务监听 8080；安全组允许 80，不允许 8080；测试输出为连接超时。按照层次画图、记录每一步证据。在自己的实验机可使用 Test-NetConnection localhost -Port 8765 或 curl 测试上一课自建回环服务。\n\n## 三、预期结果与验收\n应优先查验应用所需端口与规则的差异；在真实系统由授权管理员根据业务来源、端口最小范围及审批修改；修改后从实际客户端回测。模拟图标识往返流量的规则与验证点。\n\n## 四、典型问题与安全边界\n不得建议直接开放所有端口或 0.0.0.0/0；静态路由分析工具只能判断所建模配置，不证明应用进程健康。避免在没核对上下文时跨云厂商套用命令。\n\n## 五、面试自测\n**问题：** 配置路径可达但 HTTP 503，下一步是什么？\n\n**参考答案：** 检查 LB 后端健康、目标服务状态、应用日志和依赖；网络可达不代表业务可用。\n\n## 六、关联学习（共用教程，不重复维护）\n- [TCP/IP](/docs/network/basic/tcp-ip-model)\n- [HTTPS 握手](/docs/network/mid/https-tls)"
          }
        ]
      },
      {
        "id": "adv",
        "name": "高级",
        "desc": "完成可验收的项目交付与复盘",
        "chapters": [
          {
            "id": "delivery-acceptance",
            "title": "技术交付、变更回滚与客户验收",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "原创模拟项目；云与本地部署通用",
            "tags": [
              "技术支持",
              "交付",
              "验收"
            ],
            "terms": [
              "技术支持",
              "交付",
              "验收"
            ],
            "body": "## 学习目标与准备\n完成工单和网络章节。目标：把部署结果转化为可复用交付证据，具备风险意识。\n\n> 参考资料：[AWS 官方：VPC 路由与可达性排查](https://docs.aws.amazon.com/vpc/latest/userguide/route-table-routes-troubleshoot.html) · [RFC 9110：HTTP 语义](https://www.rfc-editor.org/rfc/rfc9110.html)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n交付过程包含需求确认、方案与边界、测试环境验证、变更审批、部署、验收、移交。验收必须事先定义可检查结果；回滚方案要写清触发条件、数据兼容、停机影响和负责人。技术支持不是替客户盲目改配置。\n\n## 二、动手实践\n任务：向模拟客户交付内部查询服务。验收项：两个接口正常响应；无权限账户拒绝；重启后服务恢复；日志脱敏；备份恢复测试成功。设计表格（测试用例、预期、实际、证据、负责人、是否通过）。模拟一项失败：无权限用户竟可访问。给出停止发布的决定，并列回滚前注意事项。\n\n## 三、预期结果与验收\n提交验收报告、部署与回滚手册、配置版本及差异记录、培训材料目录。任何关键安全用例失败，验收状态为不通过；不能为了日期填通过。\n\n## 失败时怎样验收回滚（原创模拟表）\n\n| 步骤 | 验收预期 | 实际/判断 |\n|---|---|---|\n| 旧版 V1，普通账号查询 | 200，授权数据 | 通过，留存基线 |\n| 新版 V2，无权限测试账号 | 拒绝，不返回业务记录 | 模拟实际 200，立即停止推广 |\n| 按已审批流程恢复 V1 | 版本、配置均匹配旧版 | 先确认数据兼容及旧版本可用 |\n| 恢复后同一组账号复测 | 授权通过；未授权拒绝 | 两项都通过才标记恢复 |\n\n保留版本、时间、脱敏响应以及谁批准回滚；已上线的数据变更可能不可逆，不能只切回旧程序就宣称恢复。这个模拟案例不执行实际部署。\n\n## 四、典型问题与安全边界\n避免将测试与生产凭证混用、未批准停机、误恢复陈旧数据库。变更必须记录真实证据；回滚存在数据兼容问题时先评估。\n\n## 五、面试自测\n**问题：** 客户说网页能打开就验收通过，是否足够？\n\n**参考答案：** 不足。用事先沟通的业务、安全、稳定性及恢复验收项，明确证据与未达成项。\n\n## 六、关联学习（共用教程，不重复维护）\n- [发布与回滚](/docs/devops/adv/devops-adv-3)\n- [数据一致性校验](/docs/dba/adv/consistency-check)"
          }
        ]
      }
    ]
  },
  {
    "id": "ai-support",
    "name": "大模型技术支持专题",
    "icon": "",
    "desc": "面向实际招聘方向：API 工单、GPU 推理排障、RAG 交付和服务稳定性。复用 AI 基础课程。",
    "levels": [
      {
        "id": "basic",
        "name": "初级",
        "desc": "从概念和安全操作开始",
        "chapters": [
          {
            "id": "api-ticket",
            "title": "大模型 API 支持：401、429、5xx 和超时",
            "minutes": 30,
            "updated": "2026-12-24",
            "applies": "HTTP；厂商 API 细节以实际文档为准",
            "tags": [
              "HTTP 429",
              "大模型 API",
              "工单"
            ],
            "terms": [
              "HTTP 429",
              "大模型 API",
              "工单"
            ],
            "body": "## 学习目标与准备\n先学模型 API 与基础工单；目标：按状态码、请求 ID、配额及环境复现，给出安全处理方案。\n\n> 参考资料：[RFC 9110：HTTP 语义](https://www.rfc-editor.org/rfc/rfc9110.html) · [RFC 6585：429 与 Retry-After](https://www.rfc-editor.org/rfc/rfc6585.html)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n400 类错误可能来自参数或服务规则；401 通常与认证有关，403 通常是服务器拒绝授权访问，429 表示请求受限，503 暂时无法提供服务。客户端超时可能根本没有拿到 HTTP 响应。不同平台也有业务错误码；保留 request_id、模型、时间、账户范围（脱敏）、版本及重试行为。\n\n## 二、动手实践\n模拟三条请求：A=401（令牌失效）；B=429，Retry-After: 20；C=超时未收到响应。为每条填原因候选、首个证据、允许的处理。B 场景估算：配额 60 请求/分钟，实际稳定 120 请求/分钟。修改客户端策略为队列限速、遵守 Retry-After、带抖动的退避和有限次数重试；非幂等请求先确认重复执行风险。\n\n## 三、预期结果与验收\nA：检查令牌有效期/账户，客户在自己的控制台重置，不索要密钥。B：速率至少降到允许范围，等待后验证错误率。C：检查 DNS/TLS/网络、服务日志和超时阈值，不能只看模型输出质量。参加[模拟 429 工单](/learn?lab=llm-support)。\n\n## 四、典型问题与安全边界\n不能保证 429 一定是 RPM 限制；也可能是 Token、并发或服务配额。不要无限重试、盲目购买资源，或上传完整客户数据。\n\n## 五、面试自测\n**问题：** 429 和 503 都能直接扩 GPU 解决吗？\n\n**参考答案：** 不能。区分配额/限流与服务不可用，核对平台响应头、用量、服务指标，在允许范围内退避和升级。\n\n## 六、关联学习（共用教程，不重复维护）\n- [模型 API](/docs/ai/basic/ai-api)\n- [客户工单](/docs/support/basic/ticket-triage)"
          }
        ]
      },
      {
        "id": "mid",
        "name": "中级",
        "desc": "用证据解决具体工作问题",
        "chapters": [
          {
            "id": "inference-diagnosis",
            "title": "推理部署排障：显存不足、排队与 TTFT",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "Linux；vLLM V1 指标（具体版本需核对）",
            "tags": [
              "GPU",
              "vLLM",
              "TTFT"
            ],
            "terms": [
              "GPU",
              "vLLM",
              "TTFT"
            ],
            "body": "## 学习目标与准备\n理解 GPU、Token 与模型推理。目标：用并发、显存、TTFT、TPOT、队列证据区分容量与业务问题。\n\n> 参考资料：[vLLM 官方：服务指标](https://docs.vllm.ai/en/stable/design/metrics/)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n模型权重、激活、KV Cache 占用显存；显存与 GPU 利用率不同。TTFT 表示从请求到首 token 的时间，TPOT/ITL 表示后续生成速度，具体统计口径以版本为准。并发升高时排队可能使 TTFT 变长，即使单请求的生成速度没明显变化。\n\n## 二、动手实践\n模拟对照：A 低并发，TTFT p95 0.6s、TPOT p95 40ms、队列 0；B 高并发，TTFT p95 5.2s、TPOT p95 42ms、等待请求 28、显存 92%；C 启动时 OOM、无正常请求。用三个指标画出请求入队→prefill→decode 时间线。在有授权的 NVIDIA 测试机只读查看 nvidia-smi 和部署日志；没有 GPU 就完成模拟表。\n\n## 三、预期结果与验收\nB 首先怀疑队列与容量压力，不凭显存百分比判定 OOM；C 核对模型大小、精度、上下文限制、实际显存和同机其他进程。每个假设至少一项证据。提出控制并发、分批、调整模型/上下文的测试方案并复测延迟、质量、吞吐。\n\n## 四、典型问题与安全边界\n不能直接把 gpu_memory_utilization 改大或清理其他 GPU 进程；不可仅凭一次平均值判断容量。实际加速器及参数受框架、版本影响。\n\n## 五、面试自测\n**问题：** 首 token 变慢但后续 token 速度基本稳定，优先查什么？\n\n**参考答案：** 查请求排队、输入长度与 prefill、入站限流、并发和调度。用延迟分位数、请求队列与资源指标验证。\n\n## 六、关联学习（共用教程，不重复维护）\n- [推理服务部署](/docs/ai/adv/ai-serving)\n- [GPU 调度实战](/docs/ai/adv/ai-gpu-lab)"
          }
        ]
      },
      {
        "id": "adv",
        "name": "高级",
        "desc": "完成可验收的项目交付与复盘",
        "chapters": [
          {
            "id": "rag-customer-acceptance",
            "title": "知识库与模型交付：定位答非所问、评测、回归",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "模拟企业知识库；无需 API 密钥",
            "tags": [
              "RAG",
              "模型评测",
              "技术支持"
            ],
            "terms": [
              "RAG",
              "模型评测",
              "技术支持"
            ],
            "body": "## 学习目标与准备\n熟悉 API 工单、推理排障；目标：区分数据、检索、上下文和模型生成问题；用金标问题和验收结果交付。\n\n> 参考资料：[NIST AI RMF 生成式 AI 风险管理指南](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) · [vLLM 官方：服务指标](https://docs.vllm.ai/en/stable/design/metrics/)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\nRAG 链路是文档→切块→向量/检索→重排→组装上下文→生成→引用。先问检索到了什么，再问生成用了什么。若正确资料未召回，先检查数据和检索；若召回但回答违背资料，检查 prompt、上下文截断及模型行为。\n\n## 二、动手实践\n模拟资料：A: 密码重置需提交工单；B: 周六维护 02:00–03:00。金标问题 1：怎么重置密码？预期“提交工单”，引用 A。问题 2：几点结束？预期 03:00，引用 B。问题 3：谁能批准？资料无说明，应回答无法确定。构造模拟检索一题返回 B 而答案无法回答；另一题返回 B 却答 04:00。填表：预期、检索片段、生成结果、引用、错误层、修复与复测。\n\n## 三、预期结果与验收\n分别定位问题 1 检索不相关、问题 2 生成事实错误、问题 3 缺少资料应保留拒答。提交一批回归题、版本、证据、通过阈值与不通过原因。真实客户验收使用其授权脱敏样本。\n\n## 四、典型问题与安全边界\n不能将外部资料夹的敏感内容发到第三方服务；不要捏造引用，不以流畅回答代替正确性。评估是否需要索引刷新，不直接删除整个知识库。\n\n## 五、面试自测\n**问题：** RAG 问答错误，应该首先微调模型吗？\n\n**参考答案：** 通常先定位文档、索引、召回、重排、提示与生成层；只有证据支持且评估方案明确才考虑微调。\n\n## 六、关联学习（共用教程，不重复维护）\n- [RAG 共用教程](/docs/ai/mid/ai-rag)\n- [发布回归](/docs/ai/adv/ai-release-lab)\n- [标注评测](/docs/annotation/mid/rubric-review)"
          }
        ]
      }
    ]
  }
]);

window.CAREER_DOCS.push(...[
  {
    "id": "bigdata-support",
    "name": "大数据技术支持专题",
    "icon": "",
    "desc": "面向数据平台运维交付：HDFS/YARN、Kafka/Flink 链路、数据正确性和验收。",
    "levels": [
      {
        "id": "basic",
        "name": "初级",
        "desc": "从概念和安全操作开始",
        "chapters": [
          {
            "id": "hdfs-yarn-inspection",
            "title": "HDFS、YARN 巡检：容量、节点、任务状态",
            "minutes": 35,
            "updated": "2026-12-24",
            "applies": "Hadoop 3.x；模拟环境或已授权实验集群",
            "tags": [
              "HDFS",
              "YARN",
              "Hadoop"
            ],
            "terms": [
              "HDFS",
              "YARN",
              "Hadoop"
            ],
            "body": "## 学习目标与准备\n先学 Hadoop 生态和 Linux。目标：区分存储层与资源调度层，以只读检查结果定位故障。\n\n> 参考资料：[Apache Hadoop：HDFS 命令参考](https://hadoop.apache.org/docs/current/hadoop-project-dist/hadoop-hdfs/HDFSCommands.html) · [Apache Hadoop：YARN 命令参考](https://hadoop.apache.org/docs/stable/hadoop-yarn/hadoop-yarn-site/YarnCommands.html)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\nHDFS NameNode 管理命名空间及块位置，DataNode 保存数据块；YARN ResourceManager 分配计算资源，NodeManager 管理节点容器。存储空间紧张、计算资源不足和业务代码报错是不同问题。\n\n## 二、动手实践\n在已安装并授权的测试集群执行只读命令：\n```bash\nhdfs dfs -ls /\nhdfs dfsadmin -report\nyarn application -list\nyarn application -status <application_id>\n```\n最后一条将占位符替换为测试任务实际 ID；没有集群直接分析模拟数据：HDFS 容量 80%，3 个 live DataNodes，0 个 dead；YARN 应用 ACCEPTED，队列资源接近上限。\n\n## 三、预期结果与验收\n可判断列出的存储节点当前在线；ACCEPTED 表示应用已被调度器接受、尚未 RUNNING，可能排队或启动 ApplicationMaster。结合模拟队列接近上限，优先查 AM 资源、队列容量、资源请求和调度事件，不把 ACCEPTED 当 Hadoop 数据损坏。提交巡检表含时间、节点、资源、应用 ID 和风险。\n\n## 四、典型问题与安全边界\n不要在生产执行 safemode leave、格式化 NameNode、删除 HDFS 文件或无批准取消任务。只读命令也可能要求权限；按授权范围查询。\n\n## 五、面试自测\n**问题：** HDFS 有空余磁盘，为什么 YARN 应用仍排队？\n\n**参考答案：** YARN 调度依赖队列、CPU/内存资源、资源申请和策略，与剩余磁盘容量不是同一个指标。\n\n## 六、关联学习（共用教程，不重复维护）\n- [Hadoop 全景](/docs/bigdata/basic/bd-overview)\n- [Hive SQL](/docs/bigdata/basic/bd-hive)\n\n> **版本口径**：[YARN ApplicationState 枚举](https://hadoop.apache.org/docs/current/hadoop-yarn/hadoop-yarn-api/apidocs/org/apache/hadoop/yarn/api/records/YarnApplicationState.html)。真实 ResourceManager/队列及应用诊断输出才能确认具体资源短缺；模拟数据不是实际集群巡检证明。\n"
          }
        ]
      },
      {
        "id": "mid",
        "name": "中级",
        "desc": "用证据解决具体工作问题",
        "chapters": [
          {
            "id": "stream-lag",
            "title": "实时链路：从 Kafka lag 到 Flink 下游写入",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "Kafka/Flink 概念；模拟数据；命令以版本为准",
            "tags": [
              "Kafka",
              "Flink",
              "消费积压"
            ],
            "terms": [
              "Kafka",
              "Flink",
              "消费积压"
            ],
            "body": "## 学习目标与准备\n理解 HDFS/YARN 与 Kafka 分区。目标：计算积压变化，区分上游、消费端及下游瓶颈。\n\n> 参考资料：[Apache Kafka：监控指标](https://kafka.apache.org/31/operations/monitoring/)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n消费者 lag 常用于已提交偏移与日志末端偏移之间的差值；具体客户端和指标口径需核对。若生产速率 p、消费速率 c，简化模型下积压增长约 p−c；增长并不能单独定位根因，需要查看分区负载、消费处理时间、Flink 背压与下游错误。\n\n## 二、动手实践\n模拟：生产 1000 msg/s，消费 350 msg/s，当前 lag 39000；下游数据库写入超时。计算 60 秒增加多少。若经验证恢复到消费 1500 msg/s、生产保持 1000 msg/s，预计多久消化原有 39000（假设不再增长、速率恒定）？测试集群可用厂商文档的 kafka-consumer-groups --describe 查看指定测试组，不能随意重置 offset。\n\n## 三、预期结果与验收\n增长为 650×60=39000 条；恢复后的净消化速度 500 条/秒，对 39000 条需约 78 秒（如果此前又积压 39000 条，应按 78000 计算约 156 秒）。先判断下游超时和背压，再评估并发；以实际趋势验证。参与[模拟积压处置](/learn?lab=bigdata-support)。\n\n## 四、典型问题与安全边界\n不擅自删除 topic、跳过数据或 reset offsets；消费者变快不代表下游已正确持久化。观察输出行数、时间窗、重复或丢失。\n\n## 五、面试自测\n**问题：** lag 一直增加，为什么不能直接加 Kafka Broker？\n\n**参考答案：** 因为瓶颈可能是消费者、分区并行度或下游存储；先找到限制环节再选方案。\n\n## 六、关联学习（共用教程，不重复维护）\n- [Kafka 共用教程](/docs/bigdata/mid/bd-kafka)\n- [Flink 共用教程](/docs/bigdata/mid/bd-flink)"
          }
        ]
      },
      {
        "id": "adv",
        "name": "高级",
        "desc": "完成可验收的项目交付与复盘",
        "chapters": [
          {
            "id": "data-delivery",
            "title": "数据平台交付验收：报表延迟、漏数、重数和复盘",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "SQL；模拟数据链路",
            "tags": [
              "大数据",
              "数据质量",
              "数据一致性"
            ],
            "terms": [
              "大数据",
              "数据质量",
              "数据一致性"
            ],
            "body": "## 学习目标与准备\n具备巡检和实时链路定位能力。目标：建立数据正确性、时效性及恢复验收体系。\n\n> 参考资料：[Apache Hadoop：HDFS 命令参考](https://hadoop.apache.org/docs/current/hadoop-project-dist/hadoop-hdfs/HDFSCommands.html) · [Apache Kafka：监控指标](https://kafka.apache.org/31/operations/monitoring/)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n数据平台不仅要“任务成功”，还要检查业务数据是否完整、正确、及时、可追溯。每个阶段记录输入、处理、输出；检查分区时间、延迟到达、主键去重、过滤规则和 Schema 变化。Exactly-once 的承诺需明确范围与源/汇支持，不能从一次任务 SUCCESS 得出。\n\n## 二、动手实践\n模拟昨日订单输入 1000 行，其中 8 条取消、2 条重复。预期规则：排除取消，再按订单 ID 去重且重复行不在取消记录中。输出应为 990 行；实际报表 980。用测试 SQL（表名以实验为准）：\n```sql\nSELECT COUNT(*) AS n, COUNT(DISTINCT order_id) AS distinct_n FROM test_orders;\nSELECT status, COUNT(*) AS n FROM test_orders GROUP BY status;\nSELECT order_id, COUNT(*) FROM test_orders GROUP BY order_id HAVING COUNT(*) > 1;\n```\n对比时间分区、过滤规则、晚到数据和失败重试日志，不能直接在真实数据中补写。\n\n## 三、预期结果与验收\n预期 990，实际 980，相差 10 条；尚不能断言是丢数。先取差集并追溯源、处理、目标，核对分区及重复数据。提交数据核对表、样例证据、回放/补数前检查和验收结论。\n\n## 四、典型问题与安全边界\n不未经审批重跑全量写入或删除历史分区；回填需要幂等策略及防重复验证。所有客户数据使用脱敏 ID 和最小必要字段。\n\n## 五、面试自测\n**问题：** 报表任务成功，是否可以保证没有漏数？\n\n**参考答案：** 不保证；必须核对输入、处理规则与目标数据，以及时间窗、迟到和重复。\n\n## 六、关联学习（共用教程，不重复维护）\n- [一致性校验](/docs/dba/adv/consistency-check)\n- [数仓分层](/docs/bigdata/basic/bd-warehouse)\n- [验收交付](/docs/support/adv/delivery-acceptance)"
          }
        ]
      }
    ]
  },
  {
    "id": "annotation",
    "name": "AI 数据标注与模型评测",
    "icon": "",
    "desc": "文本、视觉与多模态规则、模型答案评价、质量抽检和一致性。基础实践不要求 GPU 或付费 API。",
    "levels": [
      {
        "id": "basic",
        "name": "初级",
        "desc": "从概念和安全操作开始",
        "chapters": [
          {
            "id": "annotation-guidelines",
            "title": "标注入门：分类、边界、不确定与数据保护",
            "minutes": 30,
            "updated": "2026-12-24",
            "applies": "表格软件或纸笔；本章使用虚构样本",
            "tags": [
              "AI 标注",
              "标注规则",
              "数据质量"
            ],
            "terms": [
              "AI 标注",
              "标注规则",
              "数据质量"
            ],
            "body": "## 学习目标与准备\n零基础可做；目标：按规则稳定做标注，能处理歧义和数据保密。\n\n> 参考资料：[CVAT 官方：标注质量控制](https://docs.cvat.ai/docs/manual/basics/quality-control/) · [NIST AI RMF 生成式 AI 风险管理指南](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n分类是一条样本一个或多个标签；实体/框选需要定义精确边界；描述标注是基于可观察内容撰写文本。良好规范包含标签定义、正反例、冲突优先级、未知类和异常上报。不要猜测照片人物身份、健康、种族等敏感属性；项目数据不可随意外传。\n\n## 二、动手实践\n设计文本意图规范：故障（功能不能正常使用）、咨询（询问用法）、投诉（明确不满及反馈，若同时有故障以故障优先）、不确定（信息不足）。给以下虚构样本标注：① 登录时报错 ② 怎么修改昵称 ③ 你们服务太差，我要反馈 ④ 帮我看看 ⑤ 登录失败，我非常不满。用表格记录 ID、标签、依据、规则版本。\n\n## 三、预期结果与验收\n参考：①故障 ②咨询 ③投诉 ④不确定 ⑤故障。每条说明触发条件，复核另一遍；若规则冲突，不自行新建标签，提交问题等待统一。图像任务可画三种简单几何图形，在自建图像中框选，记录遮挡和边界规则。\n\n## 四、典型问题与安全边界\n不要把真实客户聊天记录上传未知标注工具；未经授权不采集个人肖像或隐私信息。清晰区分“没有证据”和“证据不一致”。\n\n## 五、面试自测\n**问题：** 当两名标注员对同一个样本判断不同，应该如何处理？\n\n**参考答案：** 对照同一规则版本与证据，记录争议和各自理由，交由规则负责人仲裁；更新规则后统一重新检查相关样本。\n\n## 六、关联学习（共用教程，不重复维护）\n- [AI 概念共用教程](/docs/ai/basic/ai-concepts-map)\n- [测试边界设计](/docs/testing/basic/ts-case-design)"
          }
        ]
      },
      {
        "id": "mid",
        "name": "中级",
        "desc": "用证据解决具体工作问题",
        "chapters": [
          {
            "id": "rubric-review",
            "title": "大模型回答评测：评分表、事实核查、A/B 盲评",
            "minutes": 35,
            "updated": "2026-12-24",
            "applies": "虚构问答；无需模型账号",
            "tags": [
              "模型评测",
              "事实核查",
              "错误归因"
            ],
            "terms": [
              "模型评测",
              "事实核查",
              "错误归因"
            ],
            "body": "## 学习目标与准备\n理解标注规则；目标：建立明确的独立评分维度，按证据评价而非文风。\n\n> 参考资料：[NIST AI RMF 生成式 AI 风险管理指南](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n评分规则必须使同类错误受到同样评价。示例：指令遵循、事实正确、证据充分、表达清晰各 0–2 分；安全问题另设严重标记，不用总分掩盖严重错误。盲评先隐藏模型名称、随机安排 A/B 顺序，记录具体错误及证据。\n\n## 二、动手实践\n给定资料：“维护周六 02:00–03:00，未说明影响范围”。问题：几点结束、有无影响？回答 A：“03:00 结束，资料没有说明是否有影响”；回答 B：“04:00 结束，但绝不影响业务”。按四维评分：2=完全满足、1=部分满足、0=不满足；记录事实错误（时间）和无证据断言（影响）。再将 A/B 调换复核。\n\n## 三、预期结果与验收\nA 指令2、事实2、证据2、表达2＝8；B 指令2（确有回答两问）、事实0、证据0、表达2＝4。B 有两个独立错误；即使表达清晰也不能成为优选。实际项目按正式 rubric 而非本站示例分数。完成[回答质量模拟](/learn?lab=ai-annotation)。\n\n## 四、典型问题与安全边界\n资料无法核实时标为待核实，不补造来源；避免模型名称、答复长度、位置和语言风格造成偏见。若任务涉及专业知识，需合格领域人员复核。\n\n## 五、面试自测\n**问题：** 一个模型给出了正确答案，但引用的资料并不支持它，应得满分吗？\n\n**参考答案：** 不应直接满分，事实与证据独立评分；记录无支持的引用，按规则扣对应分。\n\n## 六、关联学习（共用教程，不重复维护）\n- [大模型评测与安全](/docs/ai/adv/ai-eval-safety)\n- [模型应用测试](/docs/testing/adv/ts-llm)"
          }
        ]
      },
      {
        "id": "adv",
        "name": "高级",
        "desc": "完成可验收的项目交付与复盘",
        "chapters": [
          {
            "id": "qa-sampling",
            "title": "标注质检与交付：金标、抽检和一致率",
            "minutes": 40,
            "updated": "2026-12-24",
            "applies": "原创模拟批次；计算器或表格即可",
            "tags": [
              "标注质检",
              "一致率",
              "抽检"
            ],
            "terms": [
              "标注质检",
              "一致率",
              "抽检"
            ],
            "body": "## 学习目标与准备\n完成规则与盲评章节。目标：计算质量指标、区分抽样与全量、制定返工闭环。\n\n> 参考资料：[CVAT 官方：标注质量控制](https://docs.cvat.ai/docs/manual/basics/quality-control/) · [NIST AI RMF 生成式 AI 风险管理指南](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence)。本章案例与验收任务为原创教学设计；案例中的数据均为模拟，不涉及实际客户数据。\n\n## 一、核心原理\n金标是经规则认可的参考答案；双人一致率是两人标签相同的样本比例，不等于准确率。抽检时需记录抽样方法、分母、错误等级、批次、规则版本。面对类别不平衡可分层抽样；若需更精细分析，应使用混淆矩阵、各类精确率和召回率，区分多标签或框匹配问题。\n\n## 二、动手实践\n模拟批次 100 条，随机抽检 20 条，17 条符合金标，2 条一般错误、1 条严重错误；两标注员在另外双判的 10 条样本中一致 8 条。计算抽检符合率和双人一致率；拟定验收规则：严重错误不得出现，一般错误不超过 1 条；写出处理策略。\n\n## 三、预期结果与验收\n抽检符合率 17/20=85%，双人一致率 8/10=80%；不等于全批次 85% 或两人准确率均为 80%。本次规则下不通过，隔离问题样本、回溯同类规则、返工后再次抽检并记录新样本与规则版本。\n\n## 四、典型问题与安全边界\n不要用选择性抽样遮掩错误；返工与复检记录分开，不删掉不利样本。单个标签定义变化时检查全批受影响范围。数据及金标只能留在授权环境。\n\n## 五、面试自测\n**问题：** 两标注员 100% 一致，是否意味着标注 100% 正确？\n\n**参考答案：** 不意味着。两人可能共同误解规则；需要规范、金标复核和不同来源的质量检查。\n\n## 六、关联学习（共用教程，不重复维护）\n- [测试质量策略](/docs/testing/adv/ts-strategy)\n- [客户交付验收](/docs/support/adv/delivery-acceptance)"
          }
        ]
      }
    ]
  }
]);
