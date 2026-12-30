/* Standalone interview notes, also rendered by the print edition. */
(function(root){
const questions=[
{
 topic:"数据库", title:"数据库连表用哪些关键字？怎样查出没有工单的客户？",
 say:"我先确定结果要保留哪边的数据。只要双方都匹配的行用 INNER JOIN；所有客户都要保留，就以客户为左表做 LEFT JOIN，用 ON 指定关联条件。想找没有匹配工单的客户，再判断右表非空主键是否为 NULL。",
 flow:["客户表 c|1、2、3","左连接工单 t|按 customer_id 匹配","仅匹配待办|条件放在 ON","统计 t.id|2、0、0"],
 text:`### JOIN 决定保留哪些行
| 关键字 | 返回什么 | 售后例子 |
|---|---|---|
| INNER JOIN | 两边匹配的组合 | 有归属客户的工单 |
| LEFT / RIGHT JOIN | 保留左 / 右侧全部行，无匹配处补 NULL | 列出所有客户及其工单 |
| FULL OUTER JOIN | 两边均保留，未匹配的一端补 NULL | 两套账单双向对账 |
| CROSS JOIN | 笛卡尔积，m 行乘 n 行 | 生成地域和规格的全部组合 |

ON 可写多列或范围条件；USING(id) 适用于两边同名列。自连接是同一张表起两个别名。UNION ALL 纵向追加结果，不是横向连接。MySQL 8.4 不直接支持 FULL OUTER JOIN，可用左连接 UNION ALL 右侧未匹配行。

### 实例：统计每位客户的待办数，零也要显示
客户 1 有两张 open 工单，客户 2 只有 closed，客户 3 没工单。tickets.id 是非空主键。

~~~sql
SELECT c.id, COUNT(t.id) AS pending
FROM customers AS c
LEFT JOIN tickets AS t
  ON t.customer_id = c.id AND t.status = 'open'
GROUP BY c.id ORDER BY c.id;
~~~

**为什么不用 COUNT(*)？** 左连接会为未匹配客户留一行，COUNT(*) 把这行也计入，COUNT(t.id) 只数非空值。把状态条件移到 WHERE 会筛掉补 NULL 的行，还会漏掉只有已关闭工单的客户。

**只找从没提过工单的客户**：去掉状态条件，用下面的反连接。若保留状态条件，问的是“目前没有待办”，不是“从未提单”。

~~~sql
SELECT c.id FROM customers c
LEFT JOIN tickets t ON t.customer_id = c.id
WHERE t.id IS NULL;
~~~

**追问：连表后数量翻倍？** 先核对关联键是否唯一。两张工单各有三条回复时再连回复表会得到六行；按工单先聚合回复，再回连。慢查询用 EXPLAIN 看扫描量和访问方式，再评估 tickets(customer_id, status) 组合索引。`,
 shot:["join","本地实测 · SQLite 执行上述通用 SQL，非 MySQL 控制台。待办为零的有两位，从未提单的只有 3。"],
 refs:[["MySQL 8.4 · JOIN","https://dev.mysql.com/doc/refman/8.4/en/join.html"],["聚合函数","https://dev.mysql.com/doc/refman/8.4/en/aggregate-functions.html"]]
},
{
 topic:"数据库", title:"怎么给数据库用户授权？授权后仍然访问不了怎么办？",
 say:"我会先确认是数据库权限、云资源权限，还是主机文件权限。以 MySQL 8 为例，先确定账号、来源主机、目标库表和操作范围，建账号与授予权限分开做。只读需求只给 SELECT，用实际业务账号做正反验证，到期回收。",
 flow:["网络|白名单与端口","认证|账号、来源、TLS","授权|库、表、动作","验收|能读、不能越权"],
 text:`### 例：仅允许报表机读取一张表
以下供 DBA 在获批的测试库执行。假定来源地址为 10.0.2.15，表已存在。随机密码语法适用于 MySQL 8.0.18+；新密码只交付至受控的密钥保管渠道，不能截入工单。

~~~sql
CREATE USER 'report_ro'@'10.0.2.15'
  IDENTIFIED BY RANDOM PASSWORD REQUIRE SSL;
GRANT SELECT ON support.tickets TO 'report_ro'@'10.0.2.15';
SHOW GRANTS FOR 'report_ro'@'10.0.2.15';
~~~

已有账号不重复建。账号名和 Host 共同标识 MySQL 账号，经过代理或 NAT 后，数据库看到的可能不是原主机地址。不要为省事放开任意来源、全库权限或 WITH GRANT OPTION。

### 换到业务连接验证
~~~sql
SELECT USER(), CURRENT_USER(), CURRENT_ROLE();
SHOW GRANTS;
SELECT id FROM support.tickets LIMIT 1;
~~~

USER() 看客户端身份，CURRENT_USER() 在直接查询时看实际匹配的授权账号。核查当前角色和继承权限；在测试库用一个未授权的测试表验证拒绝访问，不拿生产表试删改。回收本次直接授权：

~~~sql
REVOKE SELECT ON support.tickets FROM 'report_ro'@'10.0.2.15';
~~~

**排查顺序**：连接超时查 DNS、路由、实例白名单、安全组和监听；1045 查认证、来源匹配及 TLS；1142 查具体表和命令权限。新建连接复测，避免旧连接或连接池干扰。正常 GRANT / REVOKE 不需要再执行 FLUSH PRIVILEGES。

**如果问的是云授权**：阿里云用 RAM 角色与策略，腾讯云用 CAM；授予控制台查看权限不等于获得数据库 SELECT。RDS 要按引擎和账号能力走控制台或获准的 SQL。若问 Linux 文件授权，先看 id、ls -l 和父目录执行权限，再按属主、组、ACL 分配，不能一律 chmod 777。`,
 refs:[["GRANT","https://dev.mysql.com/doc/refman/8.4/en/grant.html"],["CREATE USER","https://dev.mysql.com/doc/refman/8.4/en/create-user.html"],["阿里云 RAM","https://help.aliyun.com/zh/ram/"]]
},
{
 topic:"对象存储",title:"云服务器怎么上传文件到 COS？换成阿里云 OSS 呢？",
 say:"我会先确认目标桶属于哪家云。COS 通常指腾讯云对象存储，阿里云叫 OSS。源主机即使是阿里云 ECS，也可以按腾讯云 COS 的接口上传。关键是目标桶、地域、网络路径和目标云的授权，而不是服务器的品牌。",
 flow:["源服务器|文件可读、已脱敏","目标云身份|短期令牌、前缀","HTTPS 上传|地域与对象键","校验交付|大小、校验值、回读"],
 text:`### 上传前先问四件事
1. **文件**：确定源路径、大小、是否仍在写入、是否含密钥和客户隐私。日志先轮转或复制成稳定快照，确认允许跨云传输。
2. **桶**：确认所属账号、地域和对象键。腾讯云完整桶名通常是 BucketName-APPID。建议用工单编号和唯一批次前缀，避免覆盖同名对象。
3. **身份**：用角色或短期凭证，包含会话令牌。只给目标前缀所需的写入权限；分块、查询元数据、回读和清理未完成分块分别确认权限。ECS 的 RAM 角色不能直接充当腾讯云 CAM 身份。
4. **网络**：按桶地域配置 Endpoint。符合条件时用同云同地域内网；跨云先核对 DNS、HTTPS 443、出口、费用和合规，不能默认私网互通。

### 腾讯云 COSCLI：已将目标桶配置为别名 logs-bj
~~~bash
coscli cp --help
coscli cp ./case-42.log cos://logs-bj/support/42/run-01/case-42.log
coscli stat cos://logs-bj/support/42/run-01/case-42.log
~~~

### 阿里云 ossutil 2.x：另一个目标，二选一
~~~bash
ossutil cp ./case-42.log oss://example-bucket/support/42/run-01/case-42.log
ossutil stat oss://example-bucket/support/42/run-01/case-42.log
~~~

**验收**：检查退出状态、实际对象键、长度和可用的同算法校验值。有回读权限时下载到新路径，用 cmp 比较。分块上传的 ETag 不一定是完整文件 MD5。大文件先确认分块和断点续传配置，保留检查点，不要盲目重复上传。

**追问：上传成功，为什么 stat 仍报 403？** 写入和查询是不同动作。核查请求 ID、错误码、令牌时效、系统时间、桶策略显式拒绝及加密密钥权限。超时查网络，找不到对象查地域、大小写和前缀。不要改为公有读写来验证。以上是命令示例，未连接客户云环境。`,
 refs:[["腾讯云 COSCLI · cp","https://cloud.tencent.com/document/product/436/63669"],["COSCLI 命令","https://cloud.tencent.com/document/product/436/63666"],["阿里云 ossutil · cp","https://help.aliyun.com/zh/oss/developer-reference/cp-upload-file"]]
},
{
 topic:"Linux",title:"Linux 文本处理三剑客是什么？如何用它们查 5xx？",
 say:"grep 负责找符合条件的行，sed 按规则编辑文本流，awk 按记录和字段计算。实际排障我先看日志格式和时间范围，再精确匹配状态码，最后统计故障集中在哪条路径，避免把 URL 里的数字误认为状态码。",
 flow:["先看字段|时间 状态 路径","grep|筛出异常行","sed|清理查询参数","awk|按路径分组计数"],
 text:`### 用一份小日志解释分工
这里只用自定义三列日志：第一列是时间，第二列是 HTTP 状态码，第三列是请求路径。文件为 access.sample。

~~~text
10:01 502 /pay?id=7
10:02 200 /docs/502
10:03 504 /pay?id=8
10:04 500 /login
~~~

~~~bash
grep -E '^[^ ]+ +5[0-9]{2} ' access.sample
sed -E 's/[?].*$//' access.sample
awk '$2 ~ /^5[0-9][0-9]$/ {sub(/[?].*/, "", $3); n[$3]++}
     END {for (p in n) print n[p], p}' access.sample | sort -nr
~~~

**读结果**：grep 使用扩展正则锁定第二列，不能只搜 502。sed 默认写到标准输出，不会修改原文件。awk 的 $2、$3 是字段，$0 是整行；sub 只替换首次匹配，n[p] 是关联数组，END 在输入结束后汇总。

**常用参数**：grep -F 按字面查请求 ID，-n 显示行号，-C 2 带上下文，-c 统计匹配行数。sed -n '1,5p' 抽样，s/旧/新/g 替换单行所有匹配。awk -F 指定输入分隔符，OFS 控制输出。

**追问：线上 Nginx 日志也用第二列吗？** 不一定。先查实际 log_format；典型 combined 格式通常按空白拆时第 9 列才是状态，仍要抽样核对。JSON 日志用结构化解析器。统一时区和比较窗口，用异常数除以总请求数，再按 request_id 查网关和上游，不能仅凭两条 5xx 判定根因。`,
 shot:["grep","本地实测 · Git Bash。/docs/502 是一次成功请求，不应算入故障。"],
 refs:[["GNU grep","https://www.gnu.org/software/grep/manual/grep.html"],["GNU sed","https://www.gnu.org/software/sed/manual/sed.html"],["GNU awk","https://www.gnu.org/software/gawk/manual/"]]
},
{
 topic:"Linux",title:"如何用命令替换文件第二列，保留表头和其他列？",
 say:"按列改我会用 awk，按字符串改才考虑 sed。先确认分隔符、是否有表头、是否只修改部分行。给 $2 赋值后输出整行，先写到新文件并检查差异，绝不把输出重定向回输入文件。",
 flow:["识别格式|空白 / Tab / 逗号","保护表头|NR > 1","检查列数|NF >= 2","只改第二列|$2 = 新值"],
 text:`### 最短答案与生产写法
~~~bash
awk '{$2="new"; print}' input.txt
awk -v v='active' 'NR>1 && NF>=2 {$2=v} {print}' hosts.txt > hosts.new
diff -u hosts.txt hosts.new
~~~

第一条适用于无表头且至少两列的空白分隔文件。第二条中 NR 是记录号，NF 是字段数，条件只控制赋值；后面的 {print} 对所有行执行，所以表头、空行、缺列行不会被丢弃。diff 退出码 1 代表存在差异，超过 1 才是执行错误。

### 三个常见变体
~~~bash
# 只改第一列是 web01 且第二列是 old 的行
awk '$1=="web01" && $2=="old" {$2="active"} 1' hosts.txt
# 制表符输入和输出
awk 'BEGIN{FS=OFS="\\t"} NR>1 && NF>=2 {$2="active"} 1' hosts.tsv
# 简单逗号分隔，不含引号转义、字段内逗号或换行
awk 'BEGIN{FS=OFS=","} NR>1 && NF>=2 {$2="active"} 1' hosts.csv
~~~

**为什么末尾有个 1？** 它是恒真的模式，省略动作时默认打印当前记录。给字段赋值会用 OFS 重建该行，连续空格可能被压成一个。若必须保留原始空白，可在固定格式下用扩展正则捕获前缀：

~~~bash
sed -E '2,$s/^([[:blank:]]*[^[:blank:]]+[[:blank:]]+)[^[:blank:]]+/\\1active/' hosts.txt
~~~

**追问：能不能直接覆盖？** shell 会在读取前截断同名文件。应使用权限受控的新文件，核对行数、抽样和差异，确认权限、属主、ACL 与回滚副本后按变更流程替换。复杂 CSV 用 CSV 解析器。`,
 shot:["awk","本地实测 · 输入与结果并列展示。只有两条数据行变化，表头和单列行不变。"],
 refs:[["GNU awk · 修改字段","https://www.gnu.org/software/gawk/manual/html_node/Changing-Fields.html"],["输出分隔符","https://www.gnu.org/software/gawk/manual/html_node/Output-Separators.html"]]
},
{
 topic:"Kubernetes",title:"K8s 中的服务怎样对外访问？公网打不开怎么排查？",
 say:"先问清是集群外的内网访问，还是互联网访问，再看协议。四层 TCP 或 UDP 可用支持该协议的 LoadBalancer；按域名、路径、证书转发 HTTP(S)，可用 Ingress 或 Gateway API 加对应控制器。NodePort 也能从可达节点地址访问，但不等于已有公网入口。",
 flow:["域名与证书|解析到入口地址","负载均衡|监听、健康检查","服务与端点|80 → 8080","应用|就绪且监听 8080"],
 text:`### 先把几个对象讲清楚
| 方式 | 使用条件与边界 |
|---|---|
| ClusterIP | 默认集群内虚拟地址，常作为七层路由后端，本身不提供公网入口。 |
| NodePort | 节点可达 IP 加分配端口，默认范围 30000–32767，可配置。仍受路由、安全组等限制。 |
| LoadBalancer | 需要云控制器或其他实现。公网或私网、是否直达 Pod，取决于实现与参数。 |
| Ingress / Gateway | 前者配置 HTTP(S) 规则，后者可用 Gateway 和 HTTPRoute 等。只有资源没有实现，流量不会自动转发。 |

### 示例：为现有 app=api 的 Pod 配置云负载均衡
~~~yaml
apiVersion: v1
kind: Service
metadata: {name: api, namespace: demo}
spec:
  type: LoadBalancer
  selector: {app: api}
  ports:
    - {name: http, protocol: TCP, port: 80, targetPort: 8080}
~~~

创建可能产生费用。此处只示范端口映射，未指定公网属性。生产需按 ACK 负载均衡类型和版本显式确认网络、访问控制、TLS 与健康检查。图示为逻辑关系，并非所有实现都逐跳经过 ClusterIP 或 NodePort。

~~~bash
kubectl -n demo get svc api -o wide
kubectl -n demo describe svc api
kubectl -n demo get endpointslice -l kubernetes.io/service-name=api -o yaml
kubectl -n demo get pods -l app=api -o wide
~~~

**有地址仍不通**：先从授权的集群内诊断环境测 Pod IP:8080，再测 api.demo.svc:80。Pod 不通查进程监听、就绪探针和网络策略；Pod 通而 Service 不通查标签、端点 ready、端口和转发。内部通外部不通查 LB 后端健康、监听、路由和来源限制；域名失败再核 Host、证书及路径。地址 Pending 先看事件、配额和控制器权限。port-forward 只用于临时验证，成功也不能证明公网链路正常。`,
 refs:[["Service","https://kubernetes.io/zh-cn/docs/concepts/services-networking/service/"],["Ingress","https://kubernetes.io/zh-cn/docs/concepts/services-networking/ingress/"],["Gateway API","https://gateway-api.sigs.k8s.io/"]]
},
{
 topic:"Kubernetes",title:"K8s 资源管理控制器有哪些？配额、调度和扩缩容怎么区分？",
 say:"我会先确认面试官问的是管理 Pod 生命周期的控制器，还是管理 CPU、内存和配额的机制。控制器持续比较期望和实际状态。拿无状态服务举例，Deployment 管版本和发布，ReplicaSet 维持副本数，调度器再为新 Pod 选择合适节点。",
 flow:["Deployment|声明 3 副本","ReplicaSet|实有 2，补 1","Scheduler|匹配节点资源","kubelet|运行并报告状态"],
 text:`### 第一层：工作负载控制器
| 名称 | 职责与使用场景 |
|---|---|
| Deployment / ReplicaSet | 前者管理滚动升级和回滚，后者维持副本数。无状态 API 通常创建前者，不手改其下属 RS。 |
| StatefulSet | 为副本提供稳定序号、网络身份及按模板申请的独立存储。数据库主从复制仍由应用或 Operator 管理。 |
| DaemonSet | 每个符合条件的节点部署一个副本，例如日志代理、网络组件。并非一定覆盖所有节点。 |
| Job / CronJob | 前者让任务运行到完成，后者按计划创建 Job。定时备份需考虑并发、重试和幂等。 |
| ReplicationController | 传统副本控制器。新项目通常采用 Deployment 管理 ReplicaSet。 |

### 第二层：资源治理不是同一个概念
**requests / limits** 是资源声明。调度主要参考请求与节点可分配量；CPU 超限可能被节流，内存超过限制可能触发 OOM。**LimitRange** 为命名空间内对象提供默认值、上下限等约束；**ResourceQuota** 限制命名空间资源或对象总量。二者不是工作负载控制器。

**HPA** 根据指标调整副本数，基于 CPU 利用率的目标通常以 request 为分母；**VPA** 需要另装组件，提供或调整资源请求；节点伸缩组件增加或回收节点。kube-controller-manager 承载多类控制循环，scheduler 负责选节点，二者分工不同。

~~~bash
kubectl -n demo get deploy,rs,sts,ds,job,cronjob,hpa
kubectl -n demo describe quota
kubectl -n demo get limitrange
kubectl -n demo get events --sort-by=.metadata.creationTimestamp
~~~

**追问：期望 3 副本只有 2 个？** 如果第三个 Pod 没创建，查 RS 的 FailedCreate 和配额、准入拒绝；已经 Pending，查 FailedScheduling、资源请求、亲和性、污点及 PVC；已运行但不可用，看 readiness、重启原因及依赖。先分清卡在哪一步，再决定是否扩容。`,
 refs:[["工作负载","https://kubernetes.io/zh-cn/docs/concepts/workloads/controllers/"],["ResourceQuota","https://kubernetes.io/zh-cn/docs/concepts/policy/resource-quotas/"],["HPA","https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"]]
},
{
 topic:"Linux",title:"top 命令适合什么场景？负载很高就是 CPU 忙吗？",
 say:"客户反馈服务器慢，我先用 top 连续观察几个采样周期，分清 CPU 忙、内存压力还是任务阻塞，再定位进程和线程。Linux 的负载均值包括可运行和不可中断睡眠的任务，不是 CPU 使用率，所以负载高也可能是 I/O 等待。",
 flow:["看趋势|1、5、15 分钟","看 CPU|us / sy / wa / st","找进程|状态、CPU、RES","交叉验证|线程、磁盘、云监控"],
 text:`### 从上到下读一屏
| 观察位置 | 如何解释 |
|---|---|
| load average | 依次为 1、5、15 分钟。结合可用核数、容器配额和正常基线，短期数字较大可能在恶化。 |
| Tasks | R 运行或就绪，S 可中断睡眠，D 不可中断睡眠，Z 僵尸。D 多要追等待点，Z 多查父进程回收。 |
| CPU | us 用户态、sy 内核态、id 空闲、wa 等待 I/O 时的空闲计时、st 虚机被挪用的 CPU 时间；还要留意软中断 si。 |
| Memory | 优先看 available。缓存可被部分回收；Swap 已用不代表正在频繁换页。 |
| 进程行 | PID、USER、S、%CPU、%MEM、TIME+、COMMAND。VIRT 是虚拟地址空间，RES 是驻留内存，共享页不能直接累加。 |

~~~bash
top -b -d 2 -n 5
top -H -p 1234
ps -eo state,pid,comm,wchan:28 | awk '$1=="D"'
vmstat 1 5
iostat -xz 1 5
~~~

1234 替换为目标进程号。交互按 1 看各核，P 按 CPU，M 按内存，H 切换线程，c 切命令行，q 退出。多线程进程在常见计数模式下可超过 100%。iostat 来自 sysstat。关注后续采样，首屏可能包含自启动以来的统计。

**案例研判**：下图空闲仍有 57%，先查 D 状态、vmstat 的 b、设备 await 和队列，再对照云盘 IOPS、吞吐上限及网络文件系统。wa 高本身不能证明云盘坏了。若 us 高看热点线程；st 持续偏高则带实例规格、时间段与云监控升级排查。内存紧张再看换入换出和 OOM 记录，不能仅凭 free 很少就清缓存。`,
 shot:["top","教学样例 · 4 vCPU，数值为演示，非客户机器截图。负载高同时有空闲 CPU，需继续查阻塞。"],
 refs:[["procps top(1)","https://man7.org/linux/man-pages/man1/top.1.html"],["负载定义","https://man7.org/linux/man-pages/man5/proc_loadavg.5.html"],["iostat","https://man7.org/linux/man-pages/man1/iostat.1.html"]]
},
{
 topic:"Kubernetes",title:"K8s 常用网络插件有哪些？阿里云 ACK 为什么会选 Terway？",
 say:"常见的有 Flannel、Calico、Cilium，在阿里云 ACK 还要重点讲 Terway。CNI 是容器网络接口规范，不是某一款插件。我会根据 IP 地址容量、跨节点转发、策略隔离、云网络集成和可维护性选方案，不只比较性能。",
 flow:["Pod 创建|容器运行时调用 CNI","分配 IP|IPAM、网卡、地址池","跨节点|路由或隧道转发","访问控制|策略、安全组"],
 text:`### 把项目名称和工作模式分开
| 方案 | 主要机制 | 一线支持关注点 |
|---|---|---|
| Flannel | 社区常见 VXLAN、host-gw 等后端。ACK 的适配版使用 VPC 路由转发。 | 检查 Pod 网段、路由表和规模配额。单独 Flannel 通常不负责执行 NetworkPolicy。 |
| Calico | 可通过 BGP 分发路由，也可使用 IP-in-IP、VXLAN 等模式，支持网络策略。 | 核对实际后端、路由邻居、策略命中和 MTU，不能默认都走 BGP。 |
| Cilium | 以 eBPF 实现数据面，可提供网络策略和可观测性，特定模式能替代 kube-proxy。 | 先确认内核、运行模式及 Service 转发组件；Hubble 需要相应配置。 |
| Terway | 借助阿里云 ENI 和 VPC 地址为 Pod 联网，部分模式支持 Pod 安全组、NetworkPolicy 和 eBPF 加速。 | 核对交换机可用 IP、实例 ENI 与辅助地址上限，以及实际启用的特性。 |

### 现场怎样确认
~~~bash
kubectl -n kube-system get ds,pods -o wide
kubectl -n demo get pods -o wide
kubectl -n demo get networkpolicy
kubectl -n demo describe pod api-0
~~~

api-0 换成实际 Pod。结合 ACK 控制台组件清单、版本和事件，不只凭 Pod 名判断。CoreDNS 负责解析，kube-proxy 常用于 Service 转发，Ingress Controller 处理入口路由，都不是上述 CNI 的同义词。

**追问：同节点通、跨节点不通？** 用已授权的相同源、目标、协议和端口做对照，先直连 Pod IP 排除 DNS 和 Service。小包通大包失败查 MTU 与封装；按节点分布查路由、安全组和插件状态；按命名空间分布查双方 ingress / egress 策略。若根本没有分到 IP，优先检查 FailedCreatePodSandBox、地址池和网卡配额，而不是重启整个集群。`,
 refs:[["ACK · Terway 与 Flannel","https://help.aliyun.com/zh/ack/ack-managed-and-ack-dedicated/user-guide/comparison-between-terway-and-flannel"],["CNI 规范","https://www.cni.dev/docs/spec/"],["Calico","https://docs.tigera.io/calico/latest/networking/"],["Cilium","https://docs.cilium.io/en/stable/overview/intro/"]]
},
{
 topic:"Web 网关",title:"Nginx 反向代理怎么配置？proxy_pass 末尾的斜杠有何影响？",
 say:"反向代理是客户端访问 Nginx，由它选择后端并转发请求。先确认监听地址、域名、路径是否保留、上游端口和超时。改完先做语法检查，再受控重载，并对照入口与后端日志确认实际收到的 URI。",
 flow:["客户端|/api/orders?id=7","Nginx|匹配 /api/","proxy_pass|地址后带 /","上游|/orders?id=7"],
 text:`### 最小可验证示例
以下放在已有的 http 块中。为避免实验端口对公网开放，入口与测试后端都只监听回环地址。生产入口另配受控监听、TLS、访问控制和健康检查。

~~~nginx
upstream order_api {
    server 127.0.0.1:18081;
}
server {
    listen 127.0.0.1:18080;
    server_name support.example.test;
    location /api/ {
        proxy_pass http://order_api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 3s;
        proxy_read_timeout 30s;
    }
}
~~~

**区别**：本例为普通前缀 location，没有 rewrite 或变量。带 / 是指定 URI，以 / 替换匹配的 /api/；改成 proxy_pass http://order_api; 通常保留原路径 /api/orders。查询参数仍在。正则 location、变量、重写要另看规则。

~~~bash
nginx -t
nginx -s reload
curl -i -H 'Host: support.example.test' 'http://127.0.0.1:18080/api/orders?id=7'
~~~

**排障**：先直测上游，再用正确 Host 测代理。404 确认域名和路径是否被改写；502 看连接拒绝、协议和无效响应；504 看连接或读取哪一段超时。proxy_read_timeout 约束两次读取之间的等待，不是总时长。结合 upstream_status、upstream_addr、upstream_response_time 及错误日志判断。只信任受控代理链传来的地址头。变更前留存原配置，异常时恢复、复检、重载、复测。`,
 shot:["proxy","本地实测 · Windows 版 Nginx 与回环测试服务。上游回显实际请求路径，证明 /api/ 被替换。"],
 refs:[["NGINX · proxy_pass","https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass"],["命令行参数","https://nginx.org/en/docs/switches.html"]]
},
{
 topic:"云计算",title:"物理服务器与云服务器有什么区别？云服务器一定是虚拟机吗？",
 say:"两者不是完全对立的分类。物理服务器说的是硬件形态，云服务器强调按服务交付。常见 ECS 是虚拟化实例，云上也有弹性裸金属。选择时我会比较资源隔离、交付周期、故障责任、扩展方式和总成本。",
 flow:["自管机房|采购与上架","物理主机|CPU、内存、磁盘","云服务交付|虚机或裸金属","业务保障|多副本与备份"],
 text:`### 以自购物理机和普通 ECS 为例
| 维度 | 自购物理机 | 普通 ECS |
|---|---|---|
| 开通与扩容 | 采购、上架、布线、装机，扩容受机位与硬件约束 | 镜像和 API 快速交付；受库存、配额和可用区限制，部分变配要停机 |
| 隔离与性能 | 硬件可控，可定制网卡、磁盘和 RAID | 性能取决于实例规格、共享或独享模式、磁盘及网络上限 |
| 网络 | 交换机、VLAN、物理防火墙及出口 | VPC、交换机、路由、安全组、负载均衡和公网地址 |
| 存储 | 本地盘、阵列、SAN 或 NAS，自己规划冗余 | 云盘可独立管理并支持快照；本地盘与云盘的故障和释放行为不同 |
| 故障责任 | 硬件、带外管理、备件和系统由自有团队或维保处理 | 厂商维护底层设施，用户仍负责系统补丁、账号、应用和业务恢复 |
| 成本 | 前期投入大，另计折旧、托管、电力、备件及运维 | 按量或包年包月，另算存储、公网流量、快照和闲置资源 |

### 追问：同样 8 核，迁云为什么变慢？
1. 对齐业务流量、版本、数据量、缓存状态和采样时间。vCPU 数不直接等于相同数量的物理核心。
2. 对照单核性能、CPU 使用与节流、内存和换页；查实例及云盘两层 IOPS / 吞吐上限、队列与延迟。
3. 核查跨可用区往返、带宽和每秒包数。用相同测试与 P95 / P99 延迟验收，保留回退路径。

**给客户的建议**：流量有峰谷、需要快速上线，优先验证弹性实例；长期稳定且要求专用硬件、许可绑定或极低抖动，同时评估专用宿主机或裸金属。单台 ECS 不自动具备应用高可用。跨故障域部署、数据复制、备份与恢复演练分别解决不同风险。`,
 refs:[["阿里云 ECS","https://help.aliyun.com/zh/ecs/"],["ECS 实例规格族","https://help.aliyun.com/zh/ecs/user-guide/overview-of-instance-families"]]
},
{
 topic:"大数据",title:"常用的大数据技术有哪些？怎么把它们串成一条业务链路？",
 say:"我会按采集、传输、存储、计算、查询和调度来回答。比如做售后实时错误看板，先把日志送入 Kafka，用 Flink 做时间窗口聚合，写到 ClickHouse 供看板查询。原始日志另存到对象存储，离线任务再核对、补算。",
 flow:["采集|日志 / CDC","缓冲|Kafka 分区","计算|Flink 窗口聚合","查询|ClickHouse 看板"],
 text:`### 组件放在哪一层
| 任务 | 常见技术 | 具体解决什么问题 |
|---|---|---|
| 采集与同步 | Filebeat、Flume、DataX、Flink CDC | 日志采集、批量搬迁或捕获数据库增量变更 |
| 消息与缓冲 | Kafka、RocketMQ | 解耦生产与消费、削峰和回放。Kafka 分区内有序，不天然全局有序 |
| 分布式存储 | HDFS、OSS、COS | 保存大规模文件；Parquet / ORC 是列式文件格式，不是计算引擎 |
| 批计算与数仓 | MapReduce、Spark、Hive、MaxCompute | 历史数据清洗、SQL 分析、分层建模。Hive 与 HDFS 职责不同 |
| 流计算 | Flink、Spark Structured Streaming | 实时聚合、状态管理、事件时间和乱序处理 |
| 查询与服务 | ClickHouse、Doris、Trino、HBase | 前两者偏分析，Trino 做分布式 SQL 查询，HBase 适合按行键访问 |
| 资源与调度 | YARN、Kubernetes、Airflow、DataWorks | 前两者管理计算资源；后两者可编排任务依赖、重试和补数 |

### 追问：看板比真实业务慢 20 分钟，怎么定位？
**先定口径**：核对事件时间、采集时间、时区和看板刷新周期。选一条脱敏事件，逐站记录进入时间和最后成功位点。不要一上来就重启消费组。

1. 源端产量是否突然下跌？查采集进程、磁盘缓冲和日志轮转。Kafka 看各分区 lag、增长速度与消费再平衡，单分区异常优先查热点键。
2. Flink 看反压、繁忙度、checkpoint 时长和失败记录。没有积压但窗口迟迟不出结果，查水位线和空闲分区。
3. 下游核对写入耗时、失败重试、分区和缓存。恢复后看 lag 是否持续收敛、源与目标记录数、重复率及最新事件时间。重放前确认幂等，不能凭 checkpoint 就承诺端到端不重复。`,
 refs:[["Apache Kafka","https://kafka.apache.org/documentation/"],["Apache Flink","https://nightlies.apache.org/flink/flink-docs-stable/"],["Apache Spark","https://spark.apache.org/docs/latest/"],["阿里云 MaxCompute","https://help.aliyun.com/zh/maxcompute/"]]
},
{
 topic:"云存储",title:"常见存储有哪些？数据库、共享目录、图片和备份分别用什么？",
 say:"先问应用需要什么接口。像磁盘一样按块读写，优先考虑块存储；多台主机共享目录，考虑文件存储；通过 API 按对象键上传、下载图片或备份，考虑对象存储。再用时延、并发、容量、恢复目标和成本筛选。",
 flow:["写数据库|块设备、低时延","共享目录|文件系统、锁","图片与日志|对象键、API","长期留存|归档、恢复时限"],
 text:`### 从访问方式判断
| 类型 | 接口与例子 | 合适场景与限制 |
|---|---|---|
| 块存储 | 云盘 ESSD、SAN LUN、iSCSI | 系统盘、数据库数据盘。一般由主机建文件系统或直接读写块。多机同时写普通文件系统可能损坏数据。 |
| 文件存储 | NAS，NFS 或 SMB | 多台应用服务器共享附件、家目录。核对网络、权限、锁语义、元数据和小文件性能。 |
| 对象存储 | OSS、COS，HTTP(S) API 或 SDK | 图片、视频、日志、备份。桶内按键访问，斜杠常是前缀；挂载网关不代表具备本地盘的全部语义。 |

**另一套分类**：DAS 是直连存储，NAS 经网络提供文件，SAN 经存储网络提供块；HDD / SSD 是介质，RAID 是磁盘组织方式。Ceph 是分布式存储系统，可用 RBD、CephFS、RGW 分别提供块、文件和对象接口。不能把这些维度混成同一级。

### 现场例子：客户说“存储满了”，先确认是哪一种
~~~bash
findmnt -T /data
df -hT /data
df -i /data
lsblk -f
~~~

**块与文件**：先定位挂载源和文件系统。容量有余但不能建文件，查 inode、配额和只读挂载。df 显示满而 du 明显偏小，查已删除但仍打开的文件、挂载遮挡和权限。云盘扩容后还可能要扩分区、逻辑卷和文件系统，先备份并确认层次，不能直接格式化。

**对象与备份**：原生桶看用量、版本、未完成分块和生命周期，不用主机 df 判断。频繁小随机 I/O 看 IOPS 和尾延迟，大顺序读写看吞吐。归档看取回时间和费用。明确可接受的数据丢失窗口 RPO 与恢复时限 RTO，做隔离备份及恢复抽检。多副本或 RAID 不能替代备份。`,
 refs:[["阿里云块存储","https://help.aliyun.com/zh/ecs/user-guide/block-storage/"],["NAS","https://help.aliyun.com/zh/nas/"],["OSS","https://help.aliyun.com/zh/oss/"],["Ceph 架构","https://docs.ceph.com/en/latest/architecture/"]]
}
];
const intro="题目按候选人面试回忆整理，非逐字记录或官方题库。参考答案、案例和延伸追问为复习补充，环境与权限以现场为准。";
const base="/practice/interviews?set=aliyun-support";
const num=i=>String(i+1).padStart(2,"0");
const style=`
.cs-notes{--cs-green:#087363;--cs-line:#d5e1e8;--cs-shade:#eef6f6;--cs-muted:#4c6075;max-width:940px;margin:auto;overflow-wrap:anywhere}
html[data-theme=dark] .cs-notes{--cs-green:#67dfc0;--cs-line:#425264;--cs-shade:#183b3e;--cs-muted:#bdcada}
.cs-notes h1{font-size:25px;margin:14px 0}.cs-notes .cs-intro,.cs-notes figcaption,.cs-notes .cs-ref{color:var(--cs-muted);font-size:14px;line-height:1.7}
.cs-notes .cs-link{display:grid;grid-template-columns:36px 100px minmax(0,1fr);gap:8px;align-items:center;padding:15px 4px;border-bottom:1px solid var(--cs-line);color:inherit;text-decoration:none}
.cs-notes .cs-link:hover{background:var(--cs-shade)}.cs-notes .cs-link b,.cs-notes .cs-topic,.cs-notes .cs-ref a{color:var(--cs-green)}
.cs-notes .cs-link small{font-size:13px;color:var(--cs-muted)}
.cs-notes .cs-say{line-height:1.8;border-left:4px solid var(--cs-green);padding:12px 16px;background:var(--cs-shade);margin:16px 0}
.cs-notes .cs-say b{margin-right:12px;color:var(--cs-green)}
.cs-path{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;margin:18px 0}
.cs-path div{position:relative;background:var(--cs-shade);padding:12px 6px;text-align:center;border-radius:5px;font-size:15px}
.cs-path small{display:block;font-size:13px;color:var(--cs-muted);line-height:1.5}
.cs-path div:not(:last-child)::after{content:"→";position:absolute;right:-21px;top:calc(50% - 13px);font:18px/26px Arial;color:var(--cs-green)}
.cs-path.cs-compare div::after{display:none}
.cs-notes figure{margin:20px 0 12px}.cs-notes figure img{display:block;width:100%;height:auto;border-radius:5px}
.cs-notes .cs-ref{padding-top:12px;border-top:1px solid var(--cs-line)}.cs-notes .cs-ref a{margin-right:14px}
.cs-notes nav{display:flex;justify-content:space-between;gap:10px;margin:20px 0;align-items:center;font-size:15px}
.cs-notes .md pre{max-width:100%;overflow:auto}.cs-notes .md-table-wrap{overflow:auto}
@media screen and (max-width:640px){.cs-notes h1{font-size:21px}.cs-notes .cs-link{grid-template-columns:26px minmax(0,1fr)}.cs-notes .cs-link small{display:none}.cs-path{grid-template-columns:1fr;gap:18px}.cs-path div{padding:6px}.cs-path div:not(:last-child)::after{content:"↓";top:100%;right:calc(50% - 8px);line-height:18px}.cs-notes .md table{min-width:520px}}
`;
function contents(link){
 return `<h1>阿里云一线售后技术支持</h1><p class="cs-intro">${intro}</p>`+
 questions.map((q,i)=>`<a class="cs-link" href="${link(i)}"><b>${num(i)}</b><small>${q.topic}</small><span>${q.title}</span></a>`).join("");
}
function article(i,md,image){
 const q=questions[i],src=q.shot&&image(q.shot[0]);
 return `<div class="cs-topic">${num(i)} / ${questions.length}　${q.topic}</div><h1>${q.title}</h1>
 <div class="cs-say"><b>面试口述</b>${q.say}</div>
 <div class="cs-path${[10,12].includes(i)?" cs-compare":""}">${q.flow.map(s=>{const [label,note]=s.split("|");return `<div><b>${label}</b><small>${note}</small></div>`;}).join("")}</div>
 <div class="md">${md(q.text)}</div>
 ${src?`<figure><a href="${src}" target="_blank" rel="noopener"><img alt="${q.shot[1]}" src="${src}"></a><figcaption>${q.shot[1]}</figcaption></figure>`:""}
 <div class="cs-ref">查阅依据　${q.refs.map(([name,url])=>`<a href="${url}" rel="noopener noreferrer" target="_blank">${name}</a>`).join("")}</div>`;
}
function mount(el,n,params=new URLSearchParams(location.search)){
 const i=Number(n)-1,link=j=>base+"&n="+(j+1);
 const valid=Number.isInteger(i)&&!!questions[i];
 const url=j=>link(j)+"&lab=1";
 const lab=`<a class="btn btn-primary" href="${url(valid?i:0)}">${root.U.icon("play")} ${valid?"动手实验":"进入实验室 · 13 题"}</a>`;
 if(valid&&params.has("lab")){
   el.innerHTML=`<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
     <a href="${link(i)}">返回第 ${i+1} 题</a><a href="${base}">实录目录</a>
     <select aria-label="切换实验" style="max-width:100%;width:auto;flex:1;min-width:180px">
     ${questions.map((q,j)=>`<option value="${j}" ${i===j?"selected":""}>${num(j)} · ${q.title}</option>`).join("")}</select>
     ${i<questions.length-1?`<a href="${url(i+1)}">下一实验</a>`:""}</div><div class="cs-lab-slot">正在打开实验…</div>`;
   el.querySelector("select").onchange=e=>root.App.go(url(Number(e.target.value)));
   const slot=el.querySelector(".cs-lab-slot");
   const loader=i===9?root.U.loadScript("CloudProxyLab","/js/cloud-proxy-lab.js"):root.U.loadScript("CloudWorkshop","/js/cloud-workshop.js");
   loader.then(api=>{
     if(slot.isConnected)return api.mount(slot,i+1);
   }).catch(()=>{
     slot.innerHTML='<button type="button" class="btn">重新加载实验</button>';
     slot.firstChild.onclick=()=>mount(el,n,params);
   });
   return;
 }
 const nav=`<nav>${i>0?`<a href="${link(i-1)}">上一题</a>`:"<span></span>"}<a href="${base}">全部 13 题</a>${i<questions.length-1?`<a href="${link(i+1)}">下一题</a>`:"<span></span>"}</nav>`;
 el.classList.add("cs-notes");
 el.innerHTML=`<style>${style}</style>`+(valid?nav+lab+article(i,root.U.md,id=>`/assets/diagrams/cloud-support/${id}.png`)+nav:lab+contents(link));
 if(!valid)el.querySelectorAll(".cs-link").forEach((a,j)=>{
   const row=document.createElement("div");
   row.style.cssText="display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px";
   a.replaceWith(row);row.append(a);
   row.insertAdjacentHTML("beforeend",`<a class="btn btn-sm" aria-label="第 ${j+1} 题实验" href="${url(j)}">${root.U.icon("play")} 实验</a>`);
 });
 root.U.highlightAll(el);
}
if(typeof module!=="undefined")module.exports={questions,style,article,contents};
else root.CloudSupportNotes={mount};
})(globalThis);
