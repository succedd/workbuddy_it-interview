/* IT智汇学习中心：公开招聘样本归纳、教程深链、模拟情景与本机进度。 */
window.LearningHub = (() => {
  "use strict";
  const { qs: $, qsa: $$, icon, esc } = U;
  const KEY = "iti_learn_hub_v1";
  const date = "2026-12-24";
  // 招聘样本来自公开搜索索引；不抓取登录后资料、不保留招聘者信息、不宣称实时在招。
  const paths = [
    { id:"devops", name:"运维 / DevOps 工程师", pos:86, ic:"layers", color:"teal", desc:"部署服务、监控告警、故障排查与自动化交付",
      skills:["Linux","Shell / Python","Docker","Kubernetes","CI/CD","监控与排障"],
      sources:[["高级运维开发工程师招聘样本","https://m.zhipin.com/zhaopin/bf0aface0dfa680d0nB53d-8Fg~~/"],["运维开发与容器平台岗位样本","https://m.zhipin.com/zhaopin/e43c8b9bc08432411Hd50965FA~~/"]],
      stages:[
        ["基础 · 系统与网络","理解 Linux、进程权限、网络、Git，用 Shell 完成巡检。",[["Linux 文件与目录","ops/basic/fs-basics"],["进程资源","ops/basic/process-basics"],["Linux 与网络排障","devops/basic/devops-basic-4"],["Git 协作","devops/basic/devops-basic-2"]],"交付一份服务巡检记录，解释 CPU、内存、磁盘及端口状态。"],
        ["实战 · 容器与交付","把服务装进容器，搭建 CI/CD，学会 K8s 发布和回滚。",[["Docker 基础","devops/basic/devops-basic-1"],["镜像制作","devops/mid/devops-mid-1"],["CI/CD","devops/mid/devops-mid-2"],["K8s 生产实战","devops/mid/devops-mid-6"]],"部署一个测试应用，配置健康检查，演示一次可验证的回滚。"],
        ["进阶 · 稳定性与面试","学习可观测性、日志、容量、应急与复盘，按证据解释故障。",[["日志排障","ops/mid/log-system"],["SRE 与可观测性","devops/adv/devops-adv-4"],["发布策略","devops/adv/devops-adv-3"],["复盘与变更","ops/adv/incident-review"]],"复盘一个模拟 502 事件，提交时间线、定位证据和恢复验证。"]
      ]},
    { id:"java", name:"Java 后端开发工程师", pos:42, ic:"database", color:"blue", desc:"业务接口、数据库、中间件与服务稳定性",
      skills:["Java","Spring Boot","MySQL","Redis","消息队列","性能与并发"],
      sources:[["Java 后端开发招聘样本","https://www.zhipin.com/zhaopin/2fbd05cf715be1d51H17290~/"],["Java 开发工程师招聘样本","https://m.zhipin.com/zhaopin/84bfbd65404448b80nx40965/"]],
      stages:[
        ["基础 · 编程与接口","Java、集合、异常、SQL、Git 与 Spring Boot。",[["Java 与集合","java/basic/syntax-collection"],["SQL","java/basic/mysql-basic"],["Spring Boot","java/basic/springboot-first"],["Git","java/basic/git-flow"]],"开发带参数校验、分页和异常处理的订单查询接口。"],
        ["实战 · 业务服务","事务、索引、Redis、消息队列、幂等。",[["Spring 事务","java/mid/spring-principle"],["索引","java/mid/mysql-index"],["Redis","java/mid/redis-cache"],["幂等","java/mid/distributed-lock-idempotent"]],"实现订单创建与重复请求防护，写出数据库索引验证和测试用例。"],
        ["进阶 · 高并发与稳定性","线程池、JVM、微服务治理与性能优化。",[["并发","java/mid/concurrency"],["JVM 排障","java/adv/jvm-troubleshoot"],["高并发设计","java/adv/high-concurrency"],["微服务治理","java/adv/microservice-governance"]],"用压测数据分析瓶颈，说明限流、回滚与监控方案。"]
      ]},
    { id:"frontend", name:"Web 前端开发工程师", pos:37, ic:"monitor", color:"purple", desc:"交互界面、组件化、接口联调与多端适配",
      skills:["HTML / CSS","JavaScript","Vue / React","TypeScript","Git / 构建","性能"],
      sources:[["前端研发工程师岗位样本","https://www.zhipin.com/zhaopin/5139c710b4894e510nR_3Ny-EQ~~/"],["前端开发工程师岗位样本","https://m.zhipin.com/zhaopin/1a6188fd9a3e20c203Ry2N2_FA~~/"]],
      stages:[
        ["基础 · 网页与交互","HTML、CSS、JavaScript、DOM、HTTP 和响应式。",[["HTML 与布局","frontend/basic/html-css-layout"],["JS 核心","frontend/basic/js-core"],["DOM 事件","frontend/basic/dom-event"],["移动端适配","frontend/basic/responsive"]],"使用 HTML 运行器制作适配手机的表单页面。"],
        ["实战 · 组件与工程化","选 Vue 或 React 深入学习，配合 TypeScript 和构建工具。",[["框架原理","frontend/mid/framework-principle"],["组件与状态","frontend/mid/component-state"],["TypeScript","frontend/mid/typescript"],["工程化","frontend/mid/build-tooling"]],"制作带加载、空态和错误态的后台数据列表，完成接口联调。"],
        ["进阶 · 体验与稳定性","性能、异常监控、安全、可维护性。",[["渲染性能","frontend/adv/render-perf"],["前端监控","frontend/adv/fe-monitor"],["安全","frontend/adv/fe-security"]],"检查移动端布局与性能，提交优化前后的证据。"]
      ]},
    { id:"ai", name:"AI 大模型应用开发工程师", pos:108, ic:"sparkles", color:"blue", desc:"大模型 API、知识库、Agent 与评测上线",
      skills:["Python","LLM API","Prompt","RAG","Agent","评测与部署"],
      sources:[["AI 应用研发工程师招聘样本","https://www.zhipin.com/zhaopin/412851ba074609580nBy29m1Fg~~/"],["企业知识库研发岗位样本","https://m.zhipin.com/zhaopin/807b5bd2cf2ee72b1HV53Ni-/"],["RAG / Agent 招聘样本","https://www.zhipin.com/gongsi/job/31902674e23d967a1HN_2Ni_GVM~.html"]],
      stages:[
        ["基础 · 编程与模型调用","掌握 Python 基础、Token、Prompt、API 与 JSON。",[["Python 教程","python"],["大模型原理","ai/basic/ai-llm-basics"],["提示词工程","ai/basic/ai-prompt"],["模型 API","ai/basic/ai-api"]],"编写一个结构化输出助手，处理超时、失败和输入边界。"],
        ["实战 · RAG 与 Agent","Embedding、切块、检索、引用、工具调用和工作流。",[["向量检索","ai/mid/ai-embedding"],["RAG","ai/mid/ai-rag"],["Agent","ai/mid/ai-agent"],["MCP 与框架","ai/mid/ai-mcp"]],"建立小型知识库，能给出引用；无证据时拒答，验证工具授权。"],
        ["进阶 · 评估与部署","设计回归样本，测延迟与成本，理解推理部署和安全。",[["评测与安全","ai/adv/ai-eval-safety"],["推理部署","ai/adv/ai-serving"],["发布实战","ai/adv/ai-release-lab"],["进阶面试","ai/adv/ai-interview-advanced"]],"维护一套可复现的评测集和发布门槛，说明失败样本改进过程。"]
      ]},
    { id:"dba", name:"数据库工程师 / DBA", pos:24, ic:"database", color:"amber", desc:"数据库管理、备份恢复、性能调优与高可用",
      skills:["SQL","MySQL / PostgreSQL","备份恢复","索引与锁","复制","高可用"],
      sources:[["数据库运维岗位样本","https://www.zhipin.com/zhaopin/a0745ed5c2e1f7931nV-09q0Eg~~/"],["数据库工程师招聘样本","https://m.zhipin.com/zhaopin/6b104c3a10097bba1HB929W1Eg~~/"]],
      stages:[
        ["基础 · 数据管理","SQL、库表设计、权限、备份与恢复。",[["SQL","dba/basic/sql-basics"],["库表设计","dba/basic/schema-normalization"],["权限","dba/basic/user-privilege"],["备份恢复","dba/basic/backup-restore"]],"在测试库完成备份和恢复并验证行数及样本数据。"],
        ["实战 · 性能与复制","执行计划、慢 SQL、锁、连接和主从复制。",[["执行计划","dba/mid/index-execplan"],["锁与隔离","dba/mid/tx-isolation-lock"],["慢查询","dba/mid/slow-query"],["复制","dba/mid/replication"]],"对慢查询完成定位、改进和前后对比，不直接操作生产库。"],
        ["进阶 · 容灾与变更","高可用、容量规划、迁移和一致性校验。",[["高可用容灾","dba/adv/ha-dr"],["容量压测","dba/adv/capacity-bench"],["迁移","dba/adv/migration-doublewrite"],["一致性","dba/adv/consistency-check"]],"设计演练方案，明确 RPO/RTO、回滚条件与数据校验。"]
      ]},
    { id:"testing", name:"软件测试 / 测试开发工程师", pos:27, ic:"check", color:"teal", desc:"需求评审、用例、接口与自动化质量保障",
      skills:["测试设计","HTTP / SQL","Python / Java","接口测试","自动化","CI/CD"],
      sources:[["接口自动化测试招聘样本","https://m.zhipin.com/zhaopin/d8456c289929678403J43966FQ~~/"],["自动化测试岗位样本","https://m.zhipin.com/zhaopin/8969ddecf24787180nR83Nm4Ew~~/"],["软件测试开发样本","https://m.zhipin.com/zhaopin/f86eed69cc7ebeae0nB509m4Fg~~/"]],
      stages:[
        ["基础 · 测试思维","需求、测试用例、边界值、缺陷管理、HTTP 与 SQL。",[["测试基础","testing/basic/ts-basics"],["用例设计","testing/basic/ts-case-design"],["缺陷管理","testing/basic/ts-defect"],["接口测试","testing/basic/ts-api"]],"为登录或订单功能设计正常、异常、边界用例，写一份缺陷报告。"],
        ["实战 · 自动化","选择 Python 或 Java，编写接口和 UI 自动化，接入 CI。",[["Python 教程","python"],["单元测试","testing/mid/ts-unit"],["UI 自动化","testing/mid/ts-ui-auto"],["持续集成","testing/mid/ts-pyramid-ci"]],"在模拟项目中实现接口及浏览器回归，提交报告和失败截图。"],
        ["进阶 · 质量与性能","性能、契约测试、风险策略、质量指标。",[["性能测试","testing/mid/ts-perf"],["订单验收实战","testing/mid/ts-orders-lab"],["质量策略","testing/adv/ts-strategy"],["契约测试","testing/adv/ts-contract"]],"从业务风险选取自动化覆盖对象，演示一次版本验收与发布判断。"]
      ]}
,
    { id:"llm-support", name:"大模型技术支持工程师", pos:117, related:true, lab:"llm-support", ic:"sparkles", color:"teal", desc:"客户答疑、模型平台交付、API / GPU 故障排查与闭环",
      skills:["大模型 API","Linux / Python","GPU / 显存","vLLM / RAG","监控 / 日志","工单与验收"],
      sources:[["北京大模型技术支持招聘样本","https://www.zhipin.com/zhaopin/8203979283858eec1X183t69GA~~/"],["腾讯云训推平台技术支持招聘样本","https://www.zhipin.com/zhaopin/fd2b0ecd658e65411nVz3Nq5Eg~~/"],["企业 AI 应用交付与售后岗位样本","https://m.zhipin.com/zhaopin/f1ca9d9000142e321H1z39-8EA~~/"]],
      stages:[
        ["入门 · 大模型与客户问题","理解 Token、上下文、API 鉴权、HTTP 状态码、Linux 日志。学习工单五要素：影响范围、时间、环境、复现步骤与脱敏证据。区分 401、429、5xx，避免客户上传密钥。",[["专项 API 工单","ai-support/basic/api-ticket"],["大模型基础","ai/basic/ai-llm-basics"],["API 调用与重试","ai/basic/ai-api"],["Linux 网络排障","devops/basic/devops-basic-4"],["日志排障","ops/mid/log-system"]],"制作一份包含 401、429、超时和 5xx 的模拟工单；逐一列出定位证据、止损、客户回复和升级边界。"],
        ["实战 · 私有模型交付","理解 GPU 显存、推理吞吐、容器、模型文件、服务健康检查、RAG 检索与引用。先在测试机复现，再对照版本、资源、配置与请求日志。",[["推理排障实验","ai-support/mid/inference-diagnosis"],["GPU 与推理术语","ai/adv/ai-infra-terms"],["推理服务部署","ai/adv/ai-serving"],["RAG 知识库","ai/mid/ai-rag"],["Docker 基础","devops/basic/devops-basic-1"]],"设计小型模型服务验收：记录模型版本、API 成功请求、失败请求、延迟、资源情况和回滚步骤，使用脱敏示例。"],
        ["进阶 · 平台稳定性与二线支持","掌握 GPU / K8s 资源调度、首字延迟、并发容量、模型回归评测、定级升级及客户复盘。出具可追溯的故障记录与改进建议。",[["知识库交付与验收","ai-support/adv/rag-customer-acceptance"],["GPU 平台故障实战","ai/adv/ai-gpu-lab"],["稳定性指标","ops/adv/slo-sli"],["大模型发布验收","ai/adv/ai-release-lab"],["事故复盘","ops/adv/incident-review"]],"用模拟工单分析推理延迟上升，区分配额限制、GPU 资源、服务排队和应用侧故障；提交恢复验证与后续预防方案。"]
      ]},
    { id:"bigdata-support", name:"大数据技术支持工程师", pos:72, related:true, lab:"bigdata-support", ic:"layers", color:"purple", desc:"数据平台交付、离线与实时链路、集群稳定性和客户排障",
      skills:["Linux / SQL","HDFS / YARN","Hive","Kafka / Spark","Flink","监控 / 工单"],
      sources:[["大数据项目交付与技术支持招聘样本","https://www.zhipin.com/zhaopin/b8fc3357efd186321nZ80tu0/"],["大数据平台部署运维招聘样本","https://www.zhipin.com/zhaopin/992ad636ff7153cb1HN_3Ni8GQ~~/"],["大数据平台集群技术支持招聘样本","https://www.zhipin.com/zhaopin/d07402e7f8145a491nx60tq5Fw~~/"]],
      stages:[
        ["入门 · 数据平台基础","掌握 Linux、SQL、权限、日志、分布式存储与计算。分清 HDFS 保存文件、YARN 分配计算资源、Hive 提供 SQL 查询；理解离线与实时处理。",[["HDFS / YARN 巡检实验","bigdata-support/basic/hdfs-yarn-inspection"],["Linux 文件","ops/basic/fs-basics"],["SQL 查询","dba/basic/sql-basics"],["Hadoop / HDFS / YARN","bigdata/basic/bd-overview"],["Hive SQL","bigdata/basic/bd-hive"]],"用测试数据说明从原始文件写入到查询的流程，记录文件权限、分区与结果行数。"],
        ["实战 · 作业和实时链路","掌握 Spark、Kafka、Flink 作业的关键指标，识别数据倾斜、消费积压、检查点失败；区分平台、应用与上游数据问题。",[["实时积压排障实验","bigdata-support/mid/stream-lag"],["Spark 作业","bigdata/mid/bd-spark"],["Kafka 可靠性","bigdata/mid/bd-kafka"],["Flink 状态与窗口","bigdata/mid/bd-flink"],["性能分析","ops/mid/perf-four"]],"建立一个小规模日志分析或模拟数据流，按输入、处理、输出记录数量和延时；构造一次消费积压，先定位后验证恢复。"],
        ["进阶 · 企业平台交付","理解 OLAP 与湖仓、容量、权限、备份恢复、告警和变更；编制巡检、升级、验收、回滚与工单升级文档。",[["数据平台交付验收","bigdata-support/adv/data-delivery"],["OLAP 与 Doris / ClickHouse","bigdata/adv/bd-olap"],["湖仓架构","bigdata/adv/bd-lakehouse"],["数据迁移与校验","dba/adv/consistency-check"],["事故复盘","ops/adv/incident-review"]],"以日报延迟为故障场景完成时间线、各阶段作业证据、资源判断及数据完整性验证，提交客户可理解的复盘报告。"]
      ]},
    { id:"ai-annotation", name:"AI 数据标注 / 模型评测", lab:"ai-annotation", ic:"check", color:"amber", desc:"从规则学习到文本图像标注、回答评测、质量抽检与交付",
      skills:["标注规则","文本 / 图像","模型评测","错误归因","质检 / 一致性","数据安全"],
      sources:[["文本大模型数据标注与评估招聘样本","https://www.zhipin.com/zhaopin/5ece9bfa9bc4f044031_2N64/"],["多模态标注与质检招聘样本","https://m.zhipin.com/zhaopin/9d9f6b889b14b2bc1HZ929-4Fg~~/"],["数据标注与质量审核招聘样本","https://www.zhipin.com/zhaopin/8d238bed7cf59b650nV739y_Fw~~/"]],
      stages:[
        ["入门 · 规则与样本","基础岗位通常重视阅读、细心和规范意识；部分方向要求专业知识或学历，不把零基础等同于保证录用。理解分类、实体标注、图像框选、音视频描述、标签边界、未知/无法判断；使用虚构样本，保护个人信息。",[["标注规则与样本实战","annotation/basic/annotation-guidelines"],["AI 概念入门","ai/basic/ai-concepts-map"],["大模型基础","ai/basic/ai-llm-basics"],["Prompt 与要求","ai/basic/ai-prompt"],["边界值与测试设计","testing/basic/ts-case-design"]],"制定 3 类文本意图（咨询、故障、投诉）加“不确定”规则，标注 20 条自拟样本，为歧义样本保留理由；按规则复核，不凭感觉打标。"],
        ["实战 · 模型回答评测","按指令遵循、事实正确性、证据充分性、可读性和安全性拆分评分；对 A/B 回答盲评，记录理由、错误类别、严重程度，无法核实单独标记。多模态关注可见内容而非推测。",[["模型问答盲评实践","annotation/mid/rubric-review"],["评测与安全","ai/adv/ai-eval-safety"],["大模型测试方法","testing/adv/ts-llm"],["检索引用与事实","ai/mid/ai-rag"],["缺陷记录","testing/basic/ts-defect"]],"对 10 组虚构问答逐项打分、记录证据和错误标签，复核评分分歧。不要把通顺当作正确，不把含个人信息的样本上传外部工具。"],
        ["进阶 · 质检、规则迭代与交付","学习试标、金标、分层抽检、双人一致性、返工管理、争议仲裁及规则版本。基础标注无强制编程，自动化方向可选 Python 与 JSON。",[["质检抽样与交付","annotation/adv/qa-sampling"],["质量策略与指标","testing/adv/ts-strategy"],["模型发布回归样本","ai/adv/ai-release-lab"],["数据结构（选学）","python/basic/py-datastruct"],["测试数据与契约","testing/adv/ts-contract"]],"模拟批次验收：从 100 条虚构样本抽检 20 条，区分严重、一般、可接受问题；报告样本数、错误数、准确率口径、分歧处理与返工方案，不把抽检结果等同全量质量。"]
      ]}
  ];
  const labs = [
    { id:"linux", tag:"Linux / 运维", name:"磁盘满但文件删不掉空间", prompt:"模拟环境中根目录使用率 99%，删除应用日志后使用率仍未下降。以下是只读检查结果。", evidence:"df -h /  →  99%\nlsof +L1  →  java  PID 3124  /var/log/app.log (deleted)  SIZE 9.4G", options:["继续随意删除其他目录","确认进程仍占用已删除文件，评估服务影响并按变更流程释放文件描述符","直接重启整台生产服务器"], answer:1, explain:"删除目录项不代表释放被打开文件的磁盘块。先确认服务和文件描述符，采用经批准的日志重开或受控重启，再用 df/lsof 验证。", href:"/docs/ops/mid/log-system"},
    { id:"sql", tag:"SQL / DBA", name:"订单查询突然变慢", prompt:"模拟订单表有 200 万行，查询指定 user_id，执行计划出现以下信息。", evidence:"SELECT * FROM orders WHERE user_id = 42;\nEXPLAIN: type = ALL, key = NULL, rows ≈ 2000000", options:["按已知查询模式评估 user_id 索引，在测试库验证执行计划与写入代价","直接删除历史订单","无条件增加数据库连接数"], answer:0, explain:"证据指向全表扫描，索引是待验证方案；应比较选择性、现有索引、执行计划和性能，写入也有成本。", href:"/docs/dba/mid/index-execplan"},
    { id:"docker", tag:"Docker / 发布", name:"新容器启动后无法访问应用", prompt:"模拟服务日志显示应用已监听容器 8080，宿主机访问 localhost:8080 失败。", evidence:"docker ps  →  PORTS: 8080/tcp\n容器内 curl 127.0.0.1:8080  →  200 OK\n宿主机 curl 127.0.0.1:8080  →  Connection refused", options:["给应用增加 CPU","检查容器端口映射和目标访问方式，再按部署方案在测试环境验证","先禁用所有防火墙"], answer:1, explain:"容器内可访问、宿主机不可访问，且 PORTS 只有 8080/tcp，首先核对宿主端口发布和绑定方式；不应直接关闭防火墙。", href:"/docs/devops/basic/devops-basic-1"},
    { id:"k8s", tag:"Kubernetes", name:"Pod 一直处于 Pending", prompt:"模拟集群事件如下。这时应优先核对什么？", evidence:"kubectl get pods  →  api-7b8  Pending\nEvents: FailedScheduling\n0/3 nodes are available: 3 Insufficient cpu", options:["增加副本数","删除命名空间","核对 Pod CPU requests、节点可分配 CPU 和已申请资源，再评估容量或申请量"], answer:2, explain:"调度根据请求量与节点可分配资源判断，而不是仅看实时 CPU 使用率；先用描述与资源数据验证，再经过审批调整。", href:"/docs/devops/mid/devops-mid-6"}
,
    { id:"llm-support", tag:"大模型技术支持", name:"客户 API 突然频繁 429", prompt:"模拟模型平台客户反馈失败率突然上升；以下响应和监控来自测试环境。", evidence:"HTTP 429 Too Many Requests\nRetry-After: 20\n请求量: 120/min（账户配额 60/min）\nGPU 与服务健康: 正常", options:["判断模型损坏并重装","核对账户速率配额与请求日志，按 Retry-After 退避限速，验证成功率；必要时提交配额需求","要求客户直接发真实 API 密钥"], answer:1, explain:"429 和配额证据指向限流。按文档退避、限速、确认影响范围与复测，勿索要明文密钥或擅自扩容。", href:"/docs/ai/basic/ai-api"},
    { id:"bigdata-support", tag:"大数据技术支持", name:"Kafka 积压导致报表延迟", prompt:"模拟实时链路延迟，客户报表更新变慢。", evidence:"生产速率: 1000 msg/s\n消费速率: 350 msg/s\nConsumer lag: 持续增长\nBroker 磁盘: 35%\n消费者日志: 下游写入超时", options:["删除主题并重建","先检查消费端及下游写入超时、积压增长率与分区负载，评估经批准的缓解措施，再验证数据完整性","只增加 Broker 磁盘"], answer:1, explain:"消费慢于生产且下游写入超时，应沿链路核对瓶颈。删除主题会造成数据损失；扩磁盘也不解决当前证据指向的问题。", href:"/docs/bigdata/mid/bd-kafka"},
    { id:"ai-annotation", tag:"AI 数据标注", name:"模型回答流畅但事实有误", prompt:"假设标注任务要求回答仅依据提供的资料，不能推断资料以外的信息。", evidence:"给定资料：系统维护窗口为周六 02:00 至 03:00。\n问题：维护几点结束？\n模型回答：周六凌晨 4 点结束，期间不会影响任何业务。", options:["语言流畅，给满分","事实错误（结束时间错误）且无证据承诺（无影响）；按规范扣分并记录原文依据","回答风格友好所以忽略事实"], answer:1, explain:"结束时间应为 03:00；资料没有说业务不受影响。评分以规则和证据为准，分开记录事实错误与无依据断言。", href:"/docs/testing/adv/ts-llm"}
  ];
  function read() {
    try { const d=JSON.parse(localStorage.getItem(KEY)||"{}"); return { done:Array.isArray(d?.done)?d.done.filter(x=>paths.some(p=>[0,1,2].some(i=>x===p.id+":"+i))):[], labs:Array.isArray(d?.labs)?d.labs.filter(x=>labs.some(l=>l.id===x)):[] }; }
    catch (_) { return {done:[],labs:[]}; }
  }
  function save(d) {
    try { localStorage.setItem(KEY,JSON.stringify(d)); window.Account?.learningChanged(); return true; }
    catch (_) { return false; }
  }
  const link=(href,text,cls="")=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+href+'">'+text+'</a>';
  const section=(title,more,href)=>'<div class="hub-heading"><h2>'+title+'</h2>'+link(href,more+icon("chevronRight"))+'</div>';
  const listLinks=()=>'<div class="learn-quick">'+[["/roadmap","map","岗位刷题计划","按周掌握岗位题目"],["/docs","bookOpen","技术教程","系统阅读与动手项目"],["/practice","refresh","题库练习","自由选题、错题复习"],["/mock","play","模拟面试","练习回答与追问"]].map(([href,ic,title,sub])=>link(href,icon(ic)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+icon("chevronRight"),"learn-quick-link")).join("")+'</div>';
  function dailyHtml(staticMode=false) {
    const role=!staticMode&&focusRole();if(role)return daily(role);
    // Build-time fallback stays deterministic and labels its publication day; actual visitor day is resolved only in browser.
    const day = staticMode?new Date(window.ITI_RELEASE.date+"T12:00:00Z"):new Date();
    const month=String(day.getMonth()+1).padStart(2,"0"), dayNum=String(day.getDate()).padStart(2,"0");
    const pool = window.Services?.fuse && window.MockDepth ? Services.published().filter(q=>MockDepth.rubric(q)).sort((a,b)=>a.id-b.id):(window.ITIHomeData?.curated||[]);
    const n=Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000);
    const q=pool.length?pool[n%pool.length]:null;
    return '<div class="learn-card-top"><span class="learn-chip">'+icon("sparkles")+' 每日精选</span><small>'+month+' 月 '+dayNum+' 日 · '+(staticMode?'发布精选':'每日轮换')+'</small></div>'+
      (q?'<h3>'+esc(q.title)+'</h3><p>'+esc(q.difficulty||"实战")+' · '+esc(q.type||"面试题")+' · 独立思考后查看解析与专用追问</p>'+link('/question/'+Number(q.id),'开始今日一题 '+icon("chevronRight"),"learn-action"): '<h3>今天，积累一个实战知识点</h3><p>精选实战题随每日公开题单加载后显示，含专用追问。</p>'+link("/questions?quality=curated","查看精选实战题 "+icon("chevronRight"),"learn-action"));
  }
  const focusKey="iti_focus_v1";
  const areas={ai:"developer","llm-support":"support","ai-annotation":"annotation"};
  const scene={devops:"/learn?lab=docker",frontend:"/tools/html-runner",dba:"/learn?lab=sql",testing:"/question/573",java:"/question/1",ai:"/ai?view=lab&experiment=local-rag"};
  function focusRole(){
    const choice=docLocal(focusKey,null),profile=docLocal("iti_profile",{});
    if(choice&&Number(choice.at)>=Number(profile?.savedAt||0))return paths.find(p=>p.id===choice.id);
    return paths.find(p=>!p.related&&p.pos&&p.pos===Number(profile?.posid));
  }
  function startAt(p){
    const done=read().done;
    return p.stages.findIndex((_,i)=>!done.includes(p.id+":"+i));
  }
  function trial(p){
    return p.related||!p.pos?"/learn?role="+p.id+"&section=audition":"/mock?pos="+p.pos;
  }
  function daily(p){
    const i=startAt(p),stage=p.stages[i<0?2:i],slot=Math.floor((Date.now()+28800000)/86400000)%stage[2].length;
    const [name,slug]=stage[2][slot];
    const items=[
      ["/docs/"+slug,(i<0?"温习":"学")+" · "+name,"10 分钟"],
      [p.lab?"/learn?lab="+p.lab:scene[p.id],"练 · "+(p.lab?labs.find(l=>l.id===p.lab).name:{java:"比较对象引用",frontend:"练习页面布局",devops:"排查容器访问",testing:"对比黑盒与白盒测试",dba:"定位慢查询",ai:"验证知识库引用"}[p.id]),"10 分钟"],
      [trial(p),"答 · 岗位面试","10 分钟"],
      ["/review","复盘 · 错题重练","5 分钟"]
    ];
    return '<div class="learn-card-top"><span class="learn-chip">今日任务 · 约 35 分钟</span>'+link('/learn','换目标')+'</div><h3>'+esc(p.name)+'</h3><div class="it-tasks">'+items.map(([href,title,time])=>link(href,'<span>'+esc(title)+'</span><small>'+time+'</small>')).join('')+'</div>';
  }
  function resumePath(last) {
    const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
    const args=new URLSearchParams();
    if(last.daily===today)args.set("daily",today);
    else if(Number.isSafeInteger(last.roadmap)&&last.roadmap>0)args.set("roadmap",last.roadmap);
    if(last.interview===true&&!args.size)args.set("interview","1");
    if(["1","case","code"].includes(last.lab))args.set("lab",last.lab);
    return "/question/"+Number(last.id)+(args.toString()?"?"+args:"");
  }
  // Read only progress markers. No course catalog or classroom request on startup.
  function aiCourse(){
    let a,session=false,readable=true;
    try{
      session=sessionStorage.getItem("iti-ai-session-mode")==="1";
      const raw=(session?sessionStorage:localStorage).getItem("iti-ai-study-v1");
      if(raw && raw.length>8192)throw Error("invalid course record");
      a=JSON.parse(raw||"null");
    }catch(_){readable=false;}
    const valid=n=>Number.isInteger(n)&&n>0&&n<=8;
    const ids=xs=>Array.isArray(xs)?[...new Set(xs.filter(valid))]:[];
    const started=valid(a?.at)&&[1,2,3].includes(a?.step), done=started?ids(a.done):[];
    const href=done.length===8?"/ai?view=project":started?"/ai?lesson="+a.at+"&step="+a.step:"/ai";
    return {started,done,href,session,readable,review:started?ids(a.review):[],at:a?.at,step:a?.step,visited:a?.visited};
  }
  function nextStudy(scope="all"){
    const p=focusRole(),seen=docLocal("iti_doc_last_v1",null),last=docLocal("last_question",null);
    const options=[],add=(at,title,href,action)=>options.push({at:Number(at)||0,title,href,action});
    if(p){
      const i=startAt(p);
      add(docLocal(focusKey,{})?.at,i<0?p.name:p.stages[i][0],i<0?trial(p):"/learn?role="+p.id+"&stage="+i,i<0?"进入岗位面试":"继续岗位路线");
    }
    if(docPath(seen?.href)&&typeof seen.title==="string")add(seen.at,seen.title,seen.href,"继续阅读");
    if(scope!=="it"){
      const a=aiCourse();
      if(a.started)add(a.visited,a.done.length===8?"AI 入门已完成":"AI 入门 · 第 "+a.at+" 课",a.href,a.done.length===8?"开始项目实战":"继续短课");
    }
    if(Number.isSafeInteger(last?.id)&&typeof last.title==="string"&&(window.Services?.fuse?Services.published().some(q=>q.id===last.id):window.ITIHomeData?.publishedIds?.includes(last.id)))
      add(last.at,last.title,resumePath(last),"继续上次练习");
    const recent=docLocal("iti_drills_last_v1",null);
    if(["workshop","projects","sprint"].includes(recent?.section)&&/^[a-z-]{1,24}$/.test(recent.item)&&typeof recent.title==="string")
      add(recent.at,recent.title,"/learn?section="+recent.section+"&item="+recent.item,"继续实战与冲刺");
    return options.sort((a,b)=>b.at-a.at)[0];
  }
  function progressHtml(staticMode=false,it=false){
    const next=!staticMode&&nextStudy(it?"it":"all"),p=!staticMode&&focusRole();
    const count=p?p.stages.filter((x,i)=>read().done.includes(p.id+":"+i)).length:0;
    const note=p?p.name+" · "+count+" / 3 阶段":next?"继续学习，或选择新岗位。":"从感兴趣的岗位开始。";
    return '<div class="learn-card-top"><span class="learn-chip learn-green">'+icon("history")+(it?" IT 学习进度":" 最近学习")+'</span><small>路线进度仅存本机</small></div><h3 id="learn-recent-title">'+esc(next?.title||"选择岗位路线")+'</h3><p id="learn-recent-caption">'+esc(note)+'</p><div class="learn-actions"><a class="learn-action" id="learn-resume" href="'+esc(next?.href||"/learn")+'">'+esc(next?(it?"继续上次学习":next.action):"选择学习目标")+'</a>'+link(it?"/?view=study&amp;tab=it":"/?view=study","查看学习记录")+link("/favorites","收藏")+link("/review","错题")+'</div>';
  }
  function docLocal(key, fallback) {
    try { const v=JSON.parse(localStorage.getItem(key)||"null"); return v ?? fallback; } catch (_) { return fallback; }
  }
  const docPath = x => typeof x==="string" && /^\/docs\/[a-z0-9-]+\/(basic|mid|adv)\/[a-z0-9-]+$/.test(x);
  function studyPanel() {
    const last=docLocal("iti_doc_last_v1",null);
    const saved=docLocal("iti_doc_saved_v1",{});
    const progress=docLocal("docs_progress",{}), notes=docLocal("iti_doc_notes_v1",{});
    const rows=Object.entries(saved && typeof saved==="object" ? saved : {}).filter(([href,title])=>docPath(href)&&typeof title==="string").slice(-12).reverse();
    const noteRows=Object.entries(notes && typeof notes==="object" ? notes : {}).filter(([href,value])=>docPath(href)&&typeof value==="string"&&value.trim()).slice(-12).reverse();
    const total=Object.keys(progress && typeof progress==="object" ? progress : {}).filter(k=>docPath("/docs/"+k)&&progress[k]).length;
    const p=focusRole();
    return (p?'<section class="learn-card">'+daily(p)+'</section>':'')+'<section class="learn-card study-desk"><h2>技术学习档案</h2><div class="wj-short"><a href="/learn?section=report">实战练习报告</a><a href="/learn?section=sprint">面试冲刺</a></div><p>已标记学完 '+total+' 章 · 教程阅读、收藏和笔记保存在本浏览器，登录后实战进度自动同步。</p><div class="learn-actions">'+(last&&docPath(last.href)&&typeof last.title==="string"?link(last.href,"继续阅读："+esc(last.title),"learn-action"):link("/docs","开始阅读教程","learn-action"))+link("/learn","岗位路线")+link("/docs","全部教程")+'</div><h3>收藏的教程</h3>'+(rows.length?'<div class="learn-quick">'+rows.map(([href,title])=>link(href,icon("bookOpen")+esc(title),"learn-quick-link")).join("")+'</div>':'<p>阅读页点击「收藏教程」后会出现在这里。</p>')+'<h3>我的笔记</h3>'+(noteRows.length?'<div class="learn-quick">'+noteRows.map(([href,value])=>link(href,'<span><b>'+esc(saved?.[href]||(last?.href===href?last.title:href.split("/").pop()))+'</b><small>'+esc(value.slice(0,90))+'</small></span>',"learn-quick-link")).join("")+'</div>':'<p>教程中记录的笔记会在这里显示。</p>')+'</section>';
  }
  function homePanels(staticMode=false) {
    const flag=staticMode?' data-iti-start="1"':'';
    return '<section class="learn-home-panel"><div class="learn-card" id="learn-daily"'+flag+'>'+dailyHtml(staticMode)+'</div><div class="learn-card" id="learn-progress"'+flag+'>'+progressHtml(staticMode)+'</div></section>';
  }
  async function refresh() {
    const daily=$("#learn-daily"), progress=$("#learn-progress");
    if(daily&&(!daily.dataset.itiStart||window.ITIHomeData||window.Services?.fuse)){const html=dailyHtml();if(daily.innerHTML!==html)daily.innerHTML=html;delete daily.dataset.itiStart;}
    if(!progress)return;
    const html=progressHtml(false,!!progress.closest(".learn-center"));
    if(!progress.contains(document.activeElement)&&progress.innerHTML!==html)progress.innerHTML=html;
    delete progress.dataset.itiStart;
  }
  const updateTypes={feature:"新功能",improve:"体验优化",fix:"问题修复"};
  const updateCategories={all:"全部",learn:"学习",interview:"面试",tools:"工具",site:"全站"};
  const updateDate=r=>r.date.slice(5).replace("-", ".");
  function updateBadge(r){return '<span class="update-badge update-'+esc(r.type)+'">'+esc(updateTypes[r.type]||"更新")+'</span>';}
  function updateAction(r,home){
    if(r.action==="theme")return '<button type="button" class="update-action" data-update-theme>立即体验 '+icon("chevronRight")+'</button>';
    if(!r.href)return home?'<a class="update-action update-detail" href="/updates#'+esc(r.id)+'">详情 '+icon("chevronRight")+'</a>':"";
    const label=r.href==="/updates"?"查看日志":"立即体验";
    if(!home&&r.href==="/updates")return "";
    return '<a class="update-action" href="'+esc(r.href)+'">'+label+' '+icon("chevronRight")+'</a>';
  }
  function bindUpdateTheme(root=document){
    root.querySelectorAll("[data-update-theme]").forEach(btn=>btn.onclick=()=>{
      const theme=document.querySelector("#theme-btn");
      if(theme){if(theme.getAttribute("aria-expanded")!=="true")theme.click();}
    });
  }
  function updates(beforeFooter = "") {
    const records=window.ITI_RELEASE?.homeUpdates||[];
    return '<section class="learn-updates">'+section("最近更新","查看全部更新","/updates")+
      '<div class="learn-updates-list">'+records.map((r,i)=>'<article class="update-row"><time datetime="'+esc(r.date)+'">'+updateDate(r)+'</time><div class="update-row-main"><div class="update-title"><b>'+esc(r.title)+'</b>'+updateBadge(r)+(i===0?'<span class="update-new">NEW</span>':"")+'</div></div>'+updateAction(r,true)+'</article>').join("")+'</div>'+beforeFooter+'<div class="learn-footer"><span>IT智汇 · 让学习、面试与实践连接起来</span>'+link("/about","联系与建议")+link("/feedback","我的题目反馈")+link("/privacy","隐私政策")+'</div></section>';
  }
  async function mountUpdates(query={}){
    document.title="更新日志 · IT智汇";
    setMain('<div id="hub-content" class="updates-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>'+icon("chevronRight")+'<span>更新日志</span></nav><header class="updates-hero"><div><h1>更新日志</h1><p>每次改进，都让学习、面试和工具更顺手。</p></div><div class="updates-version">当前版本 <b>'+esc(window.PAGE_VER||"")+'</b></div></header><div class="update-filters" aria-label="按栏目筛选" role="group">'+Object.entries(updateCategories).map(([id,label])=>'<button type="button" data-update-category="'+id+'" aria-pressed="false">'+label+'</button>').join("")+'</div><p class="updates-status" id="updates-status" role="status">正在读取更新记录…</p><div id="updates-results"></div></div>');
    const target=document.querySelector("#updates-results"),status=document.querySelector("#updates-status");
    const active=()=>target.isConnected;
    let selected=Object.prototype.hasOwnProperty.call(updateCategories,query.category)?query.category:"all";
    try{
      const data=window.ITIUpdateHistory||await U.loadScript("ITIUpdateHistory",window.itiAsset("/js/docs/update-history-data.js"));
      if(!active())return false;
      if(data.version!==window.PAGE_VER||!Array.isArray(data.records))throw Error("更新记录版本不一致");
      function render(){
        const items=data.records.filter(r=>selected==="all"||r.category===selected);
        target.innerHTML="";
        status.textContent="共 "+items.length+" 条更新";
        document.querySelectorAll("[data-update-category]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.updateCategory===selected)));
        const groups=new Map();
        for(const r of items){const key=r.date+"|"+(r.version||"");if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
        target.innerHTML=[...groups.values()].map(rows=>{
          const r=rows[0],current=r.version===data.version;
          return '<section class="updates-group"><h2><time datetime="'+esc(r.date)+'">'+esc(r.date)+'</time><span>'+esc(r.version||"历史记录")+'</span>'+(current?'<span class="update-new">NEW</span>':"")+'</h2><div class="updates-group-list">'+rows.map(x=>'<article class="updates-entry" id="'+esc(x.id)+'"><div class="update-title"><h3>'+esc(x.title)+'</h3>'+updateBadge(x)+'<span class="update-category">'+esc(updateCategories[x.category])+'</span></div><p>'+esc(x.summary)+'</p><ul>'+x.changes.map(c=>'<li>'+esc(c)+'</li>').join("")+'</ul>'+updateAction(x,false)+'</article>').join("")+'</div></section>';
        }).join("")||'<p class="updates-empty">这个栏目暂时没有更新记录。</p>';
        bindUpdateTheme(target);
      }
      document.querySelectorAll("[data-update-category]").forEach(b=>b.onclick=()=>{
        selected=b.dataset.updateCategory;const u=new URL(location.href);if(selected==="all")u.searchParams.delete("category");else u.searchParams.set("category",selected);u.hash="";history.replaceState(history.state,"",u.href);render();
      });
      render();
      const id=location.hash.slice(1);if(/^[a-z0-9-]+$/.test(id))requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"}));
      window.ITIUpdate?.ready();return true;
    }catch(_){
      if(active()){status.textContent="更新记录暂时未加载，请检查网络后重试。";const button=document.createElement("button");button.className="btn";button.type="button";button.textContent="重试";button.onclick=()=>mountUpdates(query);target.append(button);}
      return false;
    }
  }
  function routeCards() {
    return '<div class="learn-path-grid">'+paths.map(p=>'<a class="learn-path" href="/learn?role='+p.id+'"><span class="learn-path-icon learn-'+p.color+'">'+icon(p.ic)+'</span><h3>'+p.name+'</h3><p>'+p.desc+'</p><div class="learn-skills">'+p.skills.slice(0,4).map(s=>'<span>'+s+'</span>').join("")+'</div><div class="learn-path-foot"><span>'+new Set(read().done.filter(x=>x.startsWith(p.id+":"))).size+' / 3 阶段完成</span><b>查看路线 '+icon("chevronRight")+'</b></div></a>').join("")+'</div>';
  }
  function audition(p,query){
    const cases={
      devops:["发布后部分请求返回 502","健康检查通过还会在哪一层失败","只有一个可用区异常，怎么验证","按区域比较上游超时、版本和流量，先隔离异常副本，再核对错误率与延迟。"],
      java:["用户双击支付后收到两次扣款通知","订单号怎样约束并发写入","回调先于接口返回怎么办","区分通知重复和实际扣款，核对流水，使用唯一业务键和条件状态变更，异常进入对账。"],
      frontend:["切换筛选条件后列表偶尔退回旧结果","异步请求如何影响渲染顺序","取消请求后旧回调仍执行怎么办","记录请求序号和筛选快照，用最新序号约束状态写入，模拟逆序返回并检查加载状态。"],
      ai:["客服助手引用过期政策","如何区分召回错误和生成错误","新旧两版都召回时怎么办","检查生效日期、文档版本和引用段落，在检索前筛选有效版本，冲突时暂停作答并回归测试。"],
      dba:["大客户查历史订单耗时翻倍","索引顺序如何影响范围查询","小客户查询反而更快，说明什么","对比相同参数下的执行计划、扫描行数和数据分布，灰度验证读延迟与写入开销。"],
      testing:["优惠叠加后退款少了一分钱","哪个环节需要约定舍入精度","拆成两次退款怎么测","明确分摊和尾差规则，覆盖多次部分退款、重复请求与边界值，核对累计退款和原始实付。"],
      "llm-support":["客户批量调用模型时出现 429","如何区分请求数限制和 Token 限制","请求数减半后仍报错怎么办","按时间窗口核对响应提示、配额和实际用量，控制并发与重试上限，向客户反馈成功率和下一次更新时间。"],
      "bigdata-support":["报表延迟但上游仍在写入","分区积压与端到端延迟有什么区别","只有单个分区积压，扩容有用吗","比较分区流量、消费速度和下游写入耗时，验证热点键，恢复后检查数据完整性。"],
      "ai-annotation":["两位标注员对同一答案判断相反","如何区分证据不足与事实矛盾","一半答案有依据怎么办","按原子事实对齐证据，区分未提及和明确冲突，记录仲裁样例，用独立样本复检一致性。"]
    };
    const [scene,tech,follow,guide]=cases[p.id];
    const modes=[["技术面",tech+"？","请举一个能推翻你判断的例子。"],["项目面","如何设计一个项目来减少这类问题？","你负责哪一步，用什么指标验收？"],["场景面","你先确认什么，如何降低影响？","怎样确认问题已经恢复？"],["综合面",tech+"？请再说明应对方案。","如何向非技术同事解释影响和后续计划？"]];
    $(".learn-role-head").insertAdjacentHTML("afterend",'<details class="learn-card" id="try-role" '+(query.section==="audition"?"open":"")+'><summary>岗位面试练习 · '+scene+'</summary><label>练习类型 <select id="try-type">'+modes.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join("")+'</select></label><p id="try-ask"></p><label>先用自己的话回答，草稿仅在当前页面保留<textarea rows="4" maxlength="3000" id="try-draft"></textarea></label><button class="learn-action" id="try-next" type="button">查看追问</button><div id="try-result" aria-live="polite"></div></details>');
    const mode=$("#try-type"),out=$("#try-result"),draft=$("#try-draft"),answers=[];
    let i=0;
    mode.onchange=()=>{
      answers[i]=draft.value;i=Number(mode.value);draft.value=answers[i]||"";
      $("#try-ask").textContent=scene+"。"+modes[i][1];out.innerHTML="";
    };
    $("#try-next").onclick=()=>{out.innerHTML="<p>追问一 · "+follow+"？</p><p>追问二 · "+modes[i][2]+"</p><details><summary>对照回答要点</summary><p>"+guide+"</p><p>自查有没有说清判断依据、处理顺序和验证方法。练习经历请注明模拟。</p></details>";};
    mode.onchange();
  }
  function roleView(p) {
    const d=read();
    const active=focusRole()?.id===p.id;
    const action='<button type="button" id="set-focus" class="learn-action" aria-pressed="'+active+'">'+(active?'取消学习目标':'设为学习目标')+'</button><span role="status" id="focus-msg">'+(active?'已设为本机目标':'在本机生成今日任务')+'</span>';
    return '<div class="learn-role-head"><a href="/learn">‹ 全部岗位路线</a><h2>'+p.name+'</h2><p>'+p.desc+'</p><div class="learn-skills">'+p.skills.map(s=>'<span>'+s+'</span>').join("")+'</div><div class="learn-actions">'+action+link(trial(p),p.related||!p.pos?'岗位情景面试':'模拟面试')+(areas[p.id]?link('/ai?view=career&role='+areas[p.id],'能力自测'):'')+(p.pos?link('/position/'+p.pos,p.related?(p.id==='llm-support'?'拓展题 · 模型部署':'拓展题 · 大数据工程师'):'岗位题单')+link('/roadmap/'+p.pos,p.related?'拓展刷题计划':'岗位刷题计划'):'')+(p.lab?link("/learn?lab="+p.lab,"岗位专属模拟练习","learn-action"):'')+'</div>'+(p.related?'<p class="learn-intro">现有题库关联相近技术方向，尚非独立岗位题库。</p>':!p.pos?'<p class="learn-intro">该岗位专用题库待建设，先通过岗位模拟练习和关联教程掌握方法。</p>':'')+'</div>'+
      '<div class="learn-sources"><b>招聘样本依据</b><p>检索日期：'+date+'。根据 BOSS 直聘公开索引的岗位描述归纳技能，不是实时招聘列表或全市场统计；学习顺序及项目为本站原创建议。职业要求因公司与资历而异。</p><div>'+p.sources.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>').join("")+'</div></div>'+
      '<div class="learn-stages">'+p.stages.map(([name,desc,lessons,task],i)=>'<article class="learn-stage"><div class="learn-stage-number">0'+(i+1)+'</div><div class="learn-stage-main"><h3>'+name+'</h3><p>'+desc+'</p><div class="learn-lesson-links">'+lessons.map(([label,slug])=>link("/docs/"+slug,label+" "+icon("chevronRight"))).join("")+'</div><div class="learn-outcome"><b>验收项目</b><p>'+task+'</p><label><input type="checkbox" data-learn-stage="'+p.id+':'+i+'" '+(d.done.includes(p.id+":"+i)?"checked":"")+'/> 我已完成本阶段（自我记录）</label></div></div></article>').join("")+'</div><p class="learn-status" role="status" id="learn-stage-status"></p>';
  }
  function labCards() {
    const done=read().labs;
    return '<div class="learn-lab-grid">'+labs.map(l=>'<a class="learn-lab-link" href="/learn?lab='+l.id+'"><span class="learn-chip">'+l.tag+'</span><b>'+l.name+'</b><small>'+ (done.includes(l.id)?"已完成 · 可重练":"模拟情景 · 证据判断")+'</small>'+icon("chevronRight")+'</a>').join("")+'</div>';
  }
  function labView(l) {
    return '<article class="learn-lab"><div class="learn-card-top"><span class="learn-chip">'+l.tag+' · 模拟</span><a href="/learn?section=practice">全部情景</a></div><h3>'+l.name+'</h3><p>'+l.prompt+'</p><pre>'+esc(l.evidence)+'</pre><fieldset><legend>你会怎样处理？</legend>'+l.options.map((opt,i)=>'<button class="learn-choice" type="button" data-answer="'+i+'">'+(i+1)+'. '+opt+'</button>').join("")+'</fieldset><p class="learn-lab-result" id="learn-lab-result" role="status">请选择一个判断。此练习仅使用模拟数据，不执行任何命令。</p><div class="learn-actions">'+link(l.href,"阅读关联教程")+link("/questions?quality=curated","更多实战题")+'</div></article>';
  }
  // The public learning shell stays light for guests. Signed-in visits load
  // the existing authenticated sync stack after render, without seeding the bank.
  let loading,again;
  function signed(){
    try{return !!(localStorage.getItem("acc_token")&&JSON.parse(localStorage.getItem("acc_user"))?.id)}
    catch(_){return false}
  }
  function syncHint(){
    if(!signed())return '<a href="/account">登录后自动同步</a>';
    const msg=window.Account?.learningStatus()||(navigator.onLine?"准备同步…":"离线，联网后自动同步");
    return '<a href="/account">账号同步</a> · <span data-learning-status role="status">'+esc(msg)+'</span>';
  }
  async function startSync(){
    if(!signed()||!window.__ITI_PUBLIC_LIGHT_SHELL__||window.App||loading)return;
    if(window.Account){Account.autoSyncIfDue();return}
    clearTimeout(again);
    const load=(n,p)=>U.loadScript(n,p);
    loading=true;
    try{
      await Promise.all([
        load("Dexie","/vendor/dexie.min.js").then(()=>load("DB","/js/db.js")).then(()=>load("LearningData","/js/learning-data.js")),
        load("Roadmap","/js/roadmap.js"),load("createLearningSync","/js/learning-sync.js")
      ]);
      if(!signed()||window.App)return;
      const account=await load("Account","/js/account.js");
      await account.autoSyncIfDue();
    }catch(_){
      for(const n of document.querySelectorAll("[data-learning-status]"))
        n.textContent=navigator.onLine?"暂未同步，稍后自动重试":"离线，联网后自动同步";
      again=setTimeout(startSync,15000);
    }finally{loading=false}
  }
  if(typeof window.addEventListener==="function"){
    window.addEventListener("online",()=>{if(!window.Account&&document.querySelector("#journey,#learn-routes,#learn-daily,#hub-work,#tool-shelf"))startSync()});
    window.addEventListener("storage",e=>{
      if(!window.Account&&(e.key==="acc_token"||e.key===null)&&document.querySelector("#journey,#learn-routes,#learn-daily,#hub-work,#tool-shelf"))location.reload();
    });
    // A returning learner may only visit the homepage. Fetch after the first
    // paint so pending offline edits are also delivered on that visit.
    if(window.__itiFastHubRoute?.page==="portal"&&signed()){
      const resume=()=>{if(document.getElementById("learn-daily")&&!window.Account)startSync()};
      if(window.requestIdleCallback)window.requestIdleCallback(resume,{timeout:2500});
      else setTimeout(resume,1200);
    }
    window.addEventListener("iti:practice-merged",()=>{
      refresh();
      const d=read(),goal=focusRole();
      for(const box of $$("[data-learn-stage]"))box.checked=d.done.includes(box.dataset.learnStage);
      const btn=$("#set-focus"),role=btn?.dataset.focus;
      if(btn&&role){
        const on=goal?.id===role;
        btn.setAttribute("aria-pressed",String(on));
        btn.textContent=on?"取消学习目标":"设为学习目标";
      }
      const root=$("#journey");
      if(root?.isConnected&&root.cloudRefresh)root.cloudRefresh();
    });
  }

  function mount(query={}) {
    if(signed())setTimeout(startSync,0);
    if(["workshop","projects","sprint","report"].includes(query.section)){
      document.title="实战与冲刺 · IT智汇";
      setMain('<div id="hub-content" class="learn-center"><div id="journey" aria-live="polite">正在载入练习…</div></div>');
      const node=$("#journey");
      async function start(){
        try{
          const api=await U.loadScript("ITIDrills","/js/drills.js");
          if(node.isConnected)api.mount(node,query);
        }catch(_){
          if(node.isConnected){node.innerHTML='<p>暂时打不开练习，请检查网络。</p><button class="btn">重新加载</button> <a href="/learn">回到岗位路线</a>';node.querySelector("button").onclick=start}
        }
      }
      start();return;
    }
    const p=paths.find(x=>x.id===query.role), l=labs.find(x=>x.id===query.lab);
    document.title=(p?p.name+" · 学习路线":l?l.name+" · 模拟练习":"IT学习 · 岗位成长路线")+" · IT智汇";
    setMain('<div id="hub-content" class="learn-center"><nav class="hub-crumb" aria-label="当前位置"><a href="/">首页</a>'+icon("chevronRight")+'<a href="/learn">IT 学习</a></nav><header class="learn-hero"><span class="learn-chip">岗位能力路线 · 从学到会</span><h1>从真实岗位要求出发，学会实际工作</h1><p>'+syncHint()+'</p><p>选择目标岗位，循序渐进学习知识、完成项目、练习面试。</p><div class="learn-actions">'+link("/learn","选择岗位","learn-action")+link("/docs/it-foundation","零基础入门")+link("/docs","全部技术教程")+'</div><div class="wj-short"><a href="/learn?section=workshop">故障演练</a><a href="/learn?section=projects">AI 项目实操</a><a href="/learn?section=sprint">面试冲刺</a><a href="/learn?section=report">练习报告</a></div></header>'+
      '<div class="learn-card learn-compact" id="learn-progress">'+progressHtml(false,true)+'</div><section id="learn-routes">'+section("岗位学习路线","岗位题库","/position")+(p?roleView(p):'<p class="learn-intro">九大岗位方向。技能来自招聘样本，路线和验收任务由本站整理；不是对学历或录用结果的承诺。</p>'+routeCards())+'</section>'+
      '<section id="learn-practice">'+section("实战情景练习","精选实战题","/questions?quality=curated")+'<p class="learn-intro">根据模拟现场证据选择合理操作，得到解释与关联教程。真实系统实践须在自己的测试环境进行。</p>'+(l?labView(l):labCards())+'</section>'+
      '<section>'+section("更多学习资源","全部技术教程","/docs")+listLinks()+'</section></div>');
    if(p){
      const btn=$("#set-focus");btn.dataset.focus=p.id;
      btn.onclick=()=>{
        const on=btn.getAttribute("aria-pressed")==="true";
        try{
          localStorage.setItem(focusKey,JSON.stringify({id:on?"":p.id,at:Date.now()}));window.Account?.learningChanged();
          btn.textContent=on?"设为学习目标":"取消学习目标";btn.setAttribute("aria-pressed",String(!on));
          $("#focus-msg").textContent=on?"已取消学习目标":"首页任务和今日题单已按岗位调整，原计划保留";
          refresh();
        }catch(_){$("#focus-msg").textContent="本机无法保存，仍可继续学习。";}
      };
      audition(p,query);
    }
    $$("[data-learn-stage]").forEach(box=>box.onchange=()=>{
      const d=read(), key=box.dataset.learnStage;
      d.done=d.done.filter(x=>x!==key); if(box.checked)d.done.push(key);
      const ok=save(d); if(!ok)box.checked=!box.checked;
      if(ok&&focusRole()?.id===p.id)try{localStorage.setItem(focusKey,JSON.stringify({id:p.id,at:Date.now()}));}catch(_){}
      $("#learn-stage-status").textContent=ok?"进度已保存":"本机存储不可用，进度未保存。";
      $("#learn-progress").innerHTML=progressHtml(false,true); refresh();
    });
    $$("[data-answer]").forEach(btn=>btn.onclick=()=>{
      const correct=Number(btn.dataset.answer)===l.answer;
      $$("[data-answer]").forEach(b=>b.classList.remove("learn-wrong","learn-right"));
      btn.classList.add(correct?"learn-right":"learn-wrong");
      const out=$("#learn-lab-result"); out.className="learn-lab-result "+(correct?"learn-right":"learn-wrong");
      if(correct) {const d=read(); if(!d.labs.includes(l.id))d.labs.push(l.id); const ok=save(d); out.textContent="判断合理。"+l.explain+(ok?" 已记录本机完成进度。":" 本机记录保存失败。"); $("#learn-progress").innerHTML=progressHtml(false,true);refresh();}
      else {out.textContent="这个操作缺少证据或可能带来风险。再看一下模拟检查结果，重新判断。";}
    });
    refresh();
    if(l || query.section==="practice") requestAnimationFrame(()=>$("#learn-practice")?.scrollIntoView({block:"start"}));
    else if(p) requestAnimationFrame(()=>{
      const target=query.section==="audition"?$("#try-role"):/^[012]$/.test(query.stage)?document.querySelectorAll(".learn-stage")[Number(query.stage)]:null;
      (target||$("#learn-routes"))?.scrollIntoView({block:"start"});
    });
  }
  return { aiCourse, nextStudy, startSync, syncHint, routes:paths, labIds:labs.map(l=>l.id), focusRole, resumePath, daily, homePanels, updates, mountUpdates, bindUpdateTheme, refresh, mount, studyPanel };
})();
