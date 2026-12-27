/* IT智汇 原创协议与工程计算工作台。离线精选事实表；无运行时网络、外部脚本或数据存储。 */
(function(root){
'use strict';
const AS_OF='2026-12-27';
const sources=Object.freeze({
  iana:['IANA Service Name and Transport Protocol Port Number Registry（核对 2026-12-27，注册表更新 2026-12-24）','https://www.iana.org/assignments/service-names-port-numbers/'],
  http:['IANA HTTP Status Code Registry（核对 2026-12-27，注册表更新 2026-12-08）','https://www.iana.org/assignments/http-status-codes/'],
  semantics:['RFC 9110 · HTTP Semantics','https://www.rfc-editor.org/rfc/rfc9110'],
  k8s:['Kubernetes · Ports and Protocols','https://kubernetes.io/docs/reference/networking/ports-and-protocols/'],
  etcd:['etcd v3.5 · Configuration options','https://etcd.io/docs/v3.5/op-guide/configuration/'],
  kafka:['Apache Kafka 4.4 · Broker Configs / listeners','https://kafka.apache.org/44/configuration/broker-configs/'],
  docker:['Docker · CLI host / Protect the daemon socket','https://docs.docker.com/reference/cli/docker/'],
  rabbit:['RabbitMQ · Networking','https://www.rabbitmq.com/docs/networking'],
  elastic:['Elasticsearch · Networking settings','https://www.elastic.co/docs/reference/elasticsearch/configuration-reference/networking-settings'],
  tcp:['RFC 9293 · Transmission Control Protocol（MSS）','https://www.rfc-editor.org/rfc/rfc9293'],
  ipv6:['RFC 8200 · IPv6','https://www.rfc-editor.org/rfc/rfc8200'],
  udp:['RFC 768 · User Datagram Protocol','https://www.rfc-editor.org/rfc/rfc768'],
  proto:['IANA Protocol Numbers（IP 协议号，不是端口号）','https://www.iana.org/assignments/protocol-numbers/'],
  dns:['RFC 1035 · DNS 记录格式','https://www.rfc-editor.org/rfc/rfc1035'],
  aaaa:['RFC 3596 · DNS IPv6 扩展','https://www.rfc-editor.org/rfc/rfc3596'],
  url:['WHATWG · URL Standard','https://url.spec.whatwg.org/'],
  bdp:['RFC 7323 · TCP Extensions for High Performance','https://www.rfc-editor.org/rfc/rfc7323']
});
// Exact service+port+transport facts sampled from the official IANA CSV on AS_OF.
// Notes are independently authored operational guidance; transport registration does not imply actual use.
const ianaText=`20|ftp-data|TCP UDP SCTP|FTP 数据|文件传输|传统主动模式数据通道常用 TCP
21|ftp|TCP UDP SCTP|FTP 控制|文件传输|常用 TCP，数据连接另行协商
22|ssh|TCP UDP SCTP|SSH|远程管理|实际 SSH 通常使用 TCP，登记的其他传输不代表支持
23|telnet|TCP UDP|Telnet|远程管理|常用 TCP；明文协议，优先 SSH
25|smtp|TCP UDP|SMTP|邮件|服务器转发邮件一般使用 TCP
53|domain|TCP UDP|DNS 域名解析|基础网络|常规查询多用 UDP，TCP 也可用于查询及区传
67|bootps|TCP UDP|DHCPv4 服务端|基础网络|常规 DHCPv4 使用 UDP
68|bootpc|TCP UDP|DHCPv4 客户端|基础网络|常规 DHCPv4 使用 UDP
69|tftp|TCP UDP|TFTP|文件传输|常规 TFTP 通过 UDP 传输
79|finger|TCP UDP|Finger|基础网络|历史用户信息查询服务
80|http|TCP UDP SCTP|HTTP|Web|HTTP/1.1 通常经 TCP；实际传输依服务配置
88|kerberos|TCP UDP|Kerberos|身份认证|认证票据服务
110|pop3|TCP UDP|POP3|邮件|一般使用 TCP
111|sunrpc|TCP UDP|RPC 端口映射|基础网络|常见于 NFS/RPC 场景
119|nntp|TCP UDP|NNTP|邮件|新闻组传输
123|ntp|TCP UDP|NTP 时间同步|基础网络|常规 NTP 使用 UDP
143|imap|TCP|IMAP|邮件|邮件访问
161|snmp|TCP UDP|SNMP|网络管理|常规轮询多用 UDP
162|snmptrap|TCP UDP|SNMP Trap|网络管理|常规陷阱通知多用 UDP
179|bgp|TCP UDP SCTP|BGP|路由|BGP-4 邻居会话一般使用 TCP
322|rtsps|TCP UDP|RTSPS|流媒体|加密 RTSP 登记
389|ldap|TCP UDP|LDAP|身份认证|目录访问
443|https|TCP UDP SCTP|HTTPS|Web|TCP 常用于 HTTP/1.1、HTTP/2；UDP 可用于 HTTP/3
445|microsoft-ds|TCP UDP|SMB|文件传输|现代 SMB 一般经 TCP
464|kpasswd|TCP UDP|Kerberos 密码修改|身份认证|账户密码修改服务
465|submissions|TCP|SMTP 隐式 TLS|邮件|加密邮件提交
500|isakmp|TCP UDP|IKE / ISAKMP|隧道与安全|IKE 常用 UDP
514|syslog|UDP|Syslog|日志监控|传统 syslog UDP；TCP 514 不是此登记
546|dhcpv6-client|TCP UDP|DHCPv6 客户端|基础网络|常规 DHCPv6 使用 UDP
547|dhcpv6-server|TCP UDP|DHCPv6 服务端|基础网络|常规 DHCPv6 使用 UDP
554|rtsp|TCP UDP|RTSP|流媒体|媒体传输控制
563|nntps|TCP UDP|NNTPS|邮件|加密新闻组
587|submission|TCP UDP|SMTP Submission|邮件|客户端邮件提交通常使用 TCP
591|http-alt|TCP UDP|HTTP Alternate|Web|登记的 HTTP 替代服务
631|ipp|TCP UDP|IPP|基础网络|网络打印
636|ldaps|TCP UDP|LDAPS|身份认证|通常经 TCP/TLS
646|ldp|TCP UDP|LDP|路由|MPLS 标签分发相关
830|netconf-ssh|TCP UDP|NETCONF over SSH|网络管理|常规经 SSH/TCP
853|domain-s|TCP UDP|DNS 加密传输|基础网络|TCP 对应 DoT，UDP 可用于 DoQ
873|rsync|TCP UDP|rsync|文件传输|一般 TCP；SSH 模式另用 SSH
993|imaps|TCP|IMAPS|邮件|IMAP 隐式 TLS
995|pop3s|TCP UDP|POP3S|邮件|常用 TCP/TLS
1080|socks|TCP UDP|SOCKS|隧道与安全|代理服务，实际依配置
1194|openvpn|TCP UDP|OpenVPN|隧道与安全|依配置选择传输协议
1433|ms-sql-s|TCP UDP|Microsoft SQL Server|数据库|常见数据库监听 TCP
1434|ms-sql-m|TCP UDP|SQL Server Browser|数据库|SQL Browser 常用 UDP
1701|l2tp|TCP UDP|L2TP|隧道与安全|常规 L2TP 多经 UDP
1812|radius|TCP UDP|RADIUS 认证|身份认证|传统 RADIUS 常用 UDP
1813|radius-acct|TCP UDP|RADIUS 计费|身份认证|传统 RADIUS 常用 UDP
1883|mqtt|TCP UDP|MQTT|消息中间件|常规 MQTT 通常经 TCP
2049|nfs|TCP UDP SCTP|NFS|文件传输|NFSv4 的常规传输为 TCP
3260|iscsi-target|TCP UDP|iSCSI|文件传输|常规 iSCSI 通过 TCP
3306|mysql|TCP UDP|MySQL|数据库|普通 MySQL 服务常用 TCP
3389|ms-wbt-server|TCP UDP|RDP|远程管理|现代远程桌面支持 TCP/UDP
3478|stun|TCP UDP|STUN|基础网络|NAT 穿越相关
3478|turn|TCP UDP|TURN|基础网络|中继服务，同端口也有 STUN 登记
3784|bfd-control|TCP UDP|BFD 控制|路由|单跳 BFD 常见 UDP
3785|bfd-echo|TCP UDP|BFD Echo|路由|BFD Echo 通常使用 UDP
3799|radius-dynauth|TCP UDP|RADIUS 动态授权|身份认证|常规 CoA/Disconnect 多用 UDP
4189|pcep|TCP|PCEP|路由|路径计算单元通信
4500|ipsec-nat-t|TCP UDP|IPsec NAT-T|隧道与安全|传统 IPsec NAT 穿越常用 UDP
4739|ipfix|TCP UDP SCTP|IPFIX|日志监控|流量信息导出
4740|ipfixs|TCP UDP SCTP|IPFIX 安全传输|日志监控|加密的数据流导出
4784|bfd-multi-ctl|TCP UDP|多跳 BFD|路由|多跳 BFD 常规使用 UDP
4789|vxlan|UDP|VXLAN|隧道与安全|常见覆盖网络封装
5060|sip|TCP UDP SCTP|SIP|流媒体|会话发起协议
5061|sips|TCP UDP SCTP|SIPS|流媒体|SIP 安全传输登记
5222|xmpp-client|TCP|XMPP 客户端|消息中间件|即时消息客户端
5269|xmpp-server|TCP|XMPP 服务端|消息中间件|服务端会话
5280|xmpp-bosh|TCP|XMPP BOSH|消息中间件|HTTP 绑定
5349|stuns|TCP UDP|STUN 安全传输|基础网络|与 TURNS 同端口登记
5349|turns|TCP UDP|TURN 安全传输|基础网络|TURN 安全传输
5353|mdns|TCP UDP|mDNS|基础网络|常规组播 DNS 使用 UDP
5432|postgresql|TCP UDP|PostgreSQL|数据库|普通数据库连接通常 TCP
5671|amqps|TCP UDP|AMQPS|消息中间件|常规 TLS AMQP 通常 TCP
5672|amqp|TCP UDP SCTP|AMQP|消息中间件|常见 RabbitMQ AMQP 使用 TCP
6379|redis|TCP|Redis|数据库|Redis 常用 TCP
6514|syslog-tls|TCP UDP DCCP|Syslog TLS|日志监控|常规 RFC 5425 场景使用 TLS/TCP
8008|http-alt|TCP UDP|HTTP 替代端口|Web|也有其它进程使用该端口
8080|http-alt|TCP UDP|HTTP 替代端口|Web|常见开发或代理 Web 端口
8883|secure-mqtt|TCP UDP|MQTT 安全传输|消息中间件|常规 MQTT TLS 通常 TCP
9418|git|TCP UDP|Git 原生协议|文件传输|常规 git:// 使用 TCP`;
const prodText=`6443|kube-apiserver|TCP|Kubernetes API|云原生|默认 API 服务器；也可能由负载均衡器提供其它端口|k8s
10250|kubelet|TCP|Kubelet API|云原生|节点 API，按认证、授权和配置访问|k8s
10256|kube-proxy|TCP|Kube-proxy|云原生|工作节点，按组件配置核对|k8s
10257|kube-controller-manager|TCP|Kube controller|云原生|控制面组件|k8s
10259|kube-scheduler|TCP|Kube scheduler|云原生|控制面组件|k8s
30000-32767|nodeport|TCP UDP|Kubernetes NodePort|云原生|默认范围，不代表每个端口均已分配|k8s
2379|etcd-client|TCP|etcd 客户端|云原生|v3.5 默认监听配置；按实际 HTTP/gRPC/TLS 设置|etcd
2380|etcd-peer|TCP|etcd 成员通信|云原生|v3.5 默认 peer 端口；仅集群成员间访问|etcd
9092|kafka-listeners|TCP|Apache Kafka broker|消息中间件|4.4 listeners 默认使用；集群部署可能覆盖|kafka
2375|docker-api|TCP|Docker API（无 TLS）|云原生|惯例端口，不表示默认开放；避免暴露无认证 API|docker
2376|docker-api-tls|TCP|Docker API（TLS）|云原生|惯例安全连接端口，需实际认证配置|docker
5672|rabbitmq-amqp|TCP|RabbitMQ AMQP|消息中间件|通常为非 TLS 客户端监听；配置可改|rabbit
5671|rabbitmq-amqps|TCP|RabbitMQ AMQP TLS|消息中间件|TLS 监听需要启用和配置|rabbit
15672|rabbitmq-management|TCP|RabbitMQ 管理界面/API|消息中间件|仅启用管理插件时，通常 HTTP|rabbit
15671|rabbitmq-management-tls|TCP|RabbitMQ 管理 HTTPS|消息中间件|启用管理插件及 TLS 后才可能使用|rabbit
25672|rabbitmq-distribution|TCP|RabbitMQ 节点通信|消息中间件|默认按 AMQP 端口加 20000 推导，不应随意对外开放|rabbit
9200-9300|elasticsearch-http|TCP|Elasticsearch HTTP|数据库|http.port 默认候选范围，通常绑定第一个可用端口|elastic
9300-9400|elasticsearch-transport|TCP|Elasticsearch transport|数据库|transport.port 默认候选范围，不等于实际监听|elastic
9443|elasticsearch-remote-cluster|TCP|Elasticsearch 跨集群客户端|数据库|remote_cluster.port 默认值，是否启用需核实|elastic`;
function parsePorts(s,scope){return s.split('\n').map(line=>{
  const [p,name,protocols,label,category,note,source='iana']=line.split('|');
  const [start,end=start]=p.split('-').map(Number);
  return Object.freeze({port:p,start,end,name,protocols:Object.freeze(protocols.split(' ')),label,category,note,source,scope});
})}
const ports=Object.freeze([...parsePorts(ianaText,'iana'),...parsePorts(prodText,'product')].sort((a,b)=>a.start-b.start||a.name.localeCompare(b.name)));
const statusText=`100|Continue|继续|临时响应，不能当最终成功；看后续状态
101|Switching Protocols|切换协议|核对 Upgrade 和升级后的协议
102|Processing|处理中（WebDAV 历史定义）|不是最终响应；继续查看最终状态
103|Early Hints|早期提示|预加载提示，不是最终业务结果
104|Upload Resumption Supported|临时登记：支持续传上传|查询登记的当前有效期及协议草案，不建议依状态单独判定
200|OK|成功响应|还应核对正文、业务状态及实际内容
201|Created|已创建|核对创建结果和 Location（若有）
202|Accepted|已接受任务|处理未必已完成，查询最终任务状态
203|Non-Authoritative Information|响应信息可能经过中间处理|核对代理、缓存及响应正文
204|No Content|成功但无正文|不要按 JSON 正文解析空响应
205|Reset Content|成功并要求重置文档视图|客户端检查本地状态处理
206|Partial Content|部分内容|核对 Range、Content-Range 和续传边界
207|Multi-Status|多个操作结果（WebDAV）|检查正文每个资源的独立状态
208|Already Reported|已在多状态响应中报告|结合 WebDAV 多状态正文
226|IM Used|实例操作后的表示|检查响应的实例操作和缓存
300|Multiple Choices|多个可选表示|核对响应给出的候选
301|Moved Permanently|永久移动|检查 Location、缓存及后续链；方法可能被客户端改写
302|Found|临时移动|核对 Location 和跳转链；POST 可能被客户端改为 GET
303|See Other|另见|按 Location 进行检索请求，留意原操作和查询目的
304|Not Modified|条件请求对应的资源未修改|检查 ETag、Last-Modified、缓存与本地副本
305|Use Proxy|已弃用的代理指示|不要据此自动配置代理，核对系统版本
306|(Unused)|未使用，保留|不当作通用重定向；查询服务实现
307|Temporary Redirect|临时重定向|应保留请求方法；核对 Location
308|Permanent Redirect|永久重定向|应保留请求方法；核对缓存及 Location
400|Bad Request|请求不符合服务要求|核对 URL、方法、请求格式与网关日志
401|Unauthorized|认证凭据缺失或未获接受|查看 WWW-Authenticate、令牌有效期；勿分享凭据
402|Payment Required|保留用途，业务含义依实现|核对服务文档及业务响应
403|Forbidden|服务理解请求但拒绝处理|检查权限、访问策略与风控；不要尝试绕过
404|Not Found|目标资源未找到或未披露存在|核对路径、版本、路由与服务日志
405|Method Not Allowed|方法不受目标支持|查看 Allow 响应头及接口文档
406|Not Acceptable|表示与协商条件不符|检查 Accept 等内容协商条件
407|Proxy Authentication Required|代理要求认证|检查授权代理配置和认证方式
408|Request Timeout|请求未在服务允许时间内完成|核对服务超时、上传和客户端连接
409|Conflict|与当前资源状态冲突|检查版本、并发更新和业务冲突
410|Gone|资源已移除，通常长期有效|核对资源替代及生命周期
411|Length Required|需要指定内容长度|核对 Content-Length 和传输格式
412|Precondition Failed|请求前置条件不满足|检查 ETag、If-Match 等
413|Content Too Large|请求内容过大|核对客户端、代理、应用的大小限制
414|URI Too Long|请求 URI 超出支持长度|核对 URL 长度与代理限制
415|Unsupported Media Type|请求媒体类型不受支持|检查 Content-Type、编码与接口要求
416|Range Not Satisfiable|指定范围无法满足|检查 Range 和表示长度
417|Expectation Failed|无法满足请求期望|核查 Expect 相关设置
418|(Unused)|当前注册表保留；俗称茶壶梗|非通用错误含义，检查具体服务定义
421|Misdirected Request|请求未正确送达可服务的端点|核对 Host、SNI 和代理路由
422|Unprocessable Content|内容格式可识别但无法处理|检查字段校验及业务规则
423|Locked|目标被锁定（WebDAV）|检查资源锁及持有方
424|Failed Dependency|依赖操作失败（WebDAV）|查看引发失败的前置操作
425|Too Early|服务担心请求被重放|核对早期数据策略；避免盲目重试非幂等操作
426|Upgrade Required|需升级协议|核对 Upgrade 与服务支持版本
428|Precondition Required|必须携带前置条件|按文档提交版本或条件信息
429|Too Many Requests|请求达到速率限制|核对 Retry-After 和限流范围；按允许节奏退避
431|Request Header Fields Too Large|请求头过大|核对头部、Cookie 总大小；不上传 Cookie
451|Unavailable For Legal Reasons|因法律要求不可用|核对服务公开说明，不尝试绕过
500|Internal Server Error|服务器发生意外错误|检查应用日志和请求关联标识；勿泄露内部日志
501|Not Implemented|服务器不支持该功能|核对协议、方法和服务版本
502|Bad Gateway|网关从上游得到无效响应|检查网关至上游的连接及上游日志
503|Service Unavailable|服务暂无法处理请求|检查维护、容量、健康检查与 Retry-After
504|Gateway Timeout|网关等待上游超时|对照网关、应用、依赖的时延与超时设置
505|HTTP Version Not Supported|服务不支持请求的 HTTP 版本|核对客户端、代理支持的 HTTP 版本
506|Variant Also Negotiates|内容协商配置问题|检查协商的变体与循环
507|Insufficient Storage|存储空间不足（WebDAV）|检查存储、配额和具体服务限制
508|Loop Detected|检测到处理循环|检查 WebDAV 资源关系及服务日志
510|Not Extended (Obsoleted)|历史状态，已经废止|阅读实际服务文档，不作通用判因
511|Network Authentication Required|网络接入要求认证|核对门户和接入认证；不要提交敏感凭据至不可信页`;
const httpCodes=Object.freeze(statusText.split('\n').map(line=>{const [id,name,label,note]=line.split('|');return Object.freeze({code:+id,name,label,note,source:'http'})}));
function norm(s){s=String(s??'').normalize('NFKC').trim().toLowerCase();if(s.length>80)throw Error('搜索文字最多 80 个字符。');return s;}
function searchPorts(query='',scope='all',protocol='ALL'){
  const q=norm(query),proto=String(protocol).toUpperCase();
  if(!['all','iana','product'].includes(scope)||!['ALL','TCP','UDP','SCTP','DCCP'].includes(proto))throw Error('未知筛选条件。');
  const numeric=q.match(/^\d+$/);
  if(numeric&&(!Number.isSafeInteger(Number(q))||+q>65535))throw Error('端口编号必须在 0–65535 之间。');
  // Whole tokens with whitespace support e.g. "443 udp"; only exact numeric ports or ranges match.
  const terms=q.split(/\s+/).filter(Boolean);
  return ports.filter(r=>(scope==='all'||r.scope===scope)&&(proto==='ALL'||r.protocols.includes(proto))&&terms.every(t=>{
    if(/^\d+$/.test(t))return +t>=r.start&&+t<=r.end;
    if(/^\d+-\d+$/.test(t))return t===r.port;
    return (r.port+' '+r.name+' '+r.protocols.join(' ')+' '+r.label+' '+r.category+' '+r.note+' '+(r.scope==='iana'?'iana 注册 登记':'产品 默认 配置 常用')+' '+(r.source==='k8s'?'Kubernetes K8s 集群':r.source)).toLowerCase().includes(t);
  }));
}
function searchHTTP(query='',group='all'){
 const q=norm(query);
 if(!['all','1','2','3','4','5'].includes(group))throw Error('未知 HTTP 分组。');
 if(/^\d+$/.test(q)&&(+q<100||+q>599))throw Error('HTTP 状态码应在 100–599 之间；其它数字不是常规 HTTP 状态。');
 const terms=q.split(/\s+/).filter(Boolean);
 return httpCodes.filter(r=>(group==='all'||String(r.code)[0]===group)&&terms.every(t=>{
   if(/^[1-5]xx$/.test(t))return String(r.code)[0]===t[0];
   if(/^\d+$/.test(t))return r.code===+t;
   return ('http 状态码 '+r.code+' '+r.name+' '+r.label+' '+r.note).toLowerCase().includes(t);
 }));
}
function bounded(v,label,min,max,integer=true){
 const s=String(v??'').trim();
 if(!(integer?/^\d{1,10}$/.test(s):/^\d{1,12}(?:\.\d{1,6})?$/.test(s)))throw Error(label+'必须填写'+(integer?'整数。':'非负十进制数（最多6位小数）。'));
 const n=Number(s);
 if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))throw Error(label+'范围：'+min+'–'+max+'。');
 return n;
}
function calcPacket(v){
 const ver=String(v.ipVersion);
 if(ver!=='4'&&ver!=='6')throw Error('请选择 IPv4 或 IPv6。');
 const mtu=bounded(v.mtu,'外层 IP MTU',68,65535),tunnel=bounded(v.tunnel??0,'额外隧道开销',0,4096);
 const extra=bounded(v.ipExtra??0,'内层 IP 选项/扩展头',0,ver==='4'?40:4096),tcpOptions=bounded(v.tcpOptions??0,'TCP 选项',0,40);
 if(ver==='4'&&extra%4!==0)throw Error('IPv4 选项含填充应按 4 字节对齐。');
 if(tcpOptions%4!==0)throw Error('TCP 选项含填充应按 4 字节对齐。');
 const ipFixed=ver==='4'?20:40,effective=mtu-tunnel,ipHeader=ipFixed+extra;
 if(effective<ipHeader+20+tcpOptions)throw Error('给定 MTU 不足以容纳内层 IP 和 TCP 头。');
 const mss=effective-ipFixed-20,tcpPayload=effective-ipHeader-20-tcpOptions,udpPayload=effective-ipHeader-8;
 return {ipVersion:ver,mtu,tunnel,effective,ipFixed,ipHeader,tcpOptions,mss,tcpPayload,udpPayload,
  ipv6BelowMin:ver==='6'&&effective<1280};
}
const rateFactors=Object.freeze({'kbit/s':1000,'Mbit/s':1000000,'Gbit/s':1000000000,'Tbit/s':1000000000000});
function calcBdp(v){
 if(!Object.prototype.hasOwnProperty.call(rateFactors,String(v.unit)))throw Error('请选择明确的速率单位。');
 const rate=bounded(v.rate,'链路速率',0.000001,1000000000,false)*rateFactors[v.unit],
  rtt=bounded(v.rtt,'往返 RTT（ms）',0.001,60000,false);
 if(rate>10000000000000||rate<1)throw Error('换算后的链路速率必须在 1 bit/s–10 Tbit/s。');
 const bits=rate*rtt/1000,bytes=bits/8;
 if(!Number.isFinite(bytes)||bytes>Number.MAX_SAFE_INTEGER)throw Error('结果超过安全数值范围。');
 return {rate,rtt,bits,bytes,ceilBytes:Math.ceil(bytes),kib:bytes/1024,mib:bytes/1048576};
}
// Only local WHATWG URL parsing: do not navigate, fetch, resolve, or expose query values.
function parseURL(raw){
 const s=String(raw??'').trim();
 if(!s||s.length>4096||/[\u0000-\u001f\u007f\\]/.test(s)||!/^https?:\/\/|^wss?:\/\/|^ftp:\/\//i.test(s))throw Error('请输入带协议的 HTTP(S)、WS(S) 或 FTP 绝对 URL；最多 4096 字符，无控制字符或反斜线。');
 // Browser canonicalization may remove default ports, lower-case or punycode host names.
 let u;try{u=new URL(s);}catch(_){throw Error('URL 格式无效，请检查主机和端口。');}
 if(!u.hostname||!['http:','https:','ws:','wss:','ftp:'].includes(u.protocol))throw Error('不支持该 URL 协议或缺少主机。');
 let keys=[],count=0;
 for(const k of u.searchParams.keys()){if(keys.length<20)keys.push(k.slice(0,80));count++;}
 const scheme=u.protocol.slice(0,-1),defaultPort={http:80,https:443,ws:80,wss:443,ftp:21}[scheme];
 return {scheme,host:u.hostname,port:u.port||String(defaultPort),defaultPort:!u.port,path:u.pathname,keys,count,hasFragment:s.includes('#'),hasCredentials:!!(u.username||u.password)};
}
const ipProtocols=Object.freeze([
 [1,'ICMP','IPv4 控制报文，无 TCP/UDP 端口'],[2,'IGMP','IPv4 组播组管理'],[4,'IPv4','IPv4 封装'],
 [6,'TCP','面向连接传输，使用端口'],[17,'UDP','数据报传输，使用端口'],[41,'IPv6','IPv6 封装'],
 [47,'GRE','隧道封装（协议号并非端口号）'],[50,'ESP','IPsec 封装安全载荷（协议号，非 TCP/UDP 端口）'],
 [51,'AH','IPsec 认证头（协议号）'],[58,'IPv6-ICMP','IPv6 控制报文'],[89,'OSPFIGP','OSPF 路由协议（协议号）'],
 [132,'SCTP','传输协议，使用端口']
].map(Object.freeze));
const dnsRecords=Object.freeze([
 ['A','IPv4 地址','www.example.com. 300 IN A 192.0.2.10','地址不能由记录本身证明可访问'],
 ['AAAA','IPv6 地址','www.example.com. 300 IN AAAA 2001:db8::10','核对 IPv6 连通性和路由'],
 ['CNAME','别名指向另一个域名','www.example.com. 300 IN CNAME app.example.com.','不要在别名处混配普通 A/AAAA 等数据'],
 ['MX','邮件交换目标（偏好值 + 域名）','example.com. 3600 IN MX 10 mail.example.com.','偏好值越小通常越优先，检查目标地址'],
 ['TXT','文本类型','example.com. 300 IN TXT "v=spf1 -all"','常用于策略/验证；不要暴露私人验证值'],
 ['NS','域名服务器','example.com. 86400 IN NS ns1.example.com.','检查父域委派与权威记录是否匹配'],
 ['SOA','权威区元数据','example.com. 3600 IN SOA ns1.example.com. hostmaster.example.com. 1 3600 600 86400 300','字段依次是主服务器、责任邮箱表示、序列、刷新、重试、过期和最小值'],
 ['PTR','反向域名映射','10.2.0.192.in-addr.arpa. 300 IN PTR www.example.com.','IPv6 使用 ip6.arpa；正反解需独立核对']
].map(Object.freeze));
const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
function csvCell(v){let s=String(v??'');if(/^\s*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(rows){return '\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n';}
function table(headers,rows){
 return '<div class="ln-pro-table-wrap" tabindex="0" role="region" aria-label="结果表，可横向滚动"><table class="ln-pro-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function field(label,name,value,options){return '<label class="ln-field"><span>'+esc(label)+'</span>'+(options?'<select name="'+name+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'"'+(v===value?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>':'<input name="'+name+'" inputmode="decimal" maxlength="20" value="'+esc(value)+'" autocomplete="off">')+'</label>';}
const format=n=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:6}).format(n);
function mount(host,core){
 if(!host||typeof host.appendChild!=='function')throw Error('需要有效挂载节点。');
 const doc=host.ownerDocument, box=doc.createElement('section');
 box.className='ln-pro-ref';
 box.innerHTML=`<div class="ln-workhead"><small>PRO / REFERENCE &amp; ENGINEERING</small><h3>协议速查与工程计算</h3><p>官方登记与产品惯例分开查询；计算依据由你填写，不发起检测。</p></div>
 <div class="ln-pro-tabs" role="group" aria-label="协议和工程功能"><button type="button" data-ref-tab="ports" aria-pressed="true">端口与协议</button><button type="button" data-ref-tab="http" aria-pressed="false">HTTP 状态</button><button type="button" data-ref-tab="calc" aria-pressed="false">MTU / MSS / BDP</button><button type="button" data-ref-tab="url" aria-pressed="false">URL / DNS 格式</button></div>
 <section data-ref-panel="ports"><p class="ln-hint">精选 ${ports.filter(r=>r.scope==='iana').length} 项 IANA 服务登记、${ports.filter(r=>r.scope==='product').length} 项产品默认/惯例，非完整登记表。端口登记不证明服务正在运行；产品默认也不代表实际配置。UDP 无连接且丢包可能无通知：单次探测超时不能断定远端 UDP 端口关闭，应结合真实命令、应用响应及防火墙信息。</p>
 <div class="ln-fields"><label class="ln-field"><span>查端口、服务或协议</span><input type="search" name="port-query" maxlength="80" placeholder="如 443 UDP、BGP、Kubernetes、9092" autocomplete="off"></label>
 ${field('数据类别','port-scope','all',[['all','全部来源'],['iana','IANA 注册'],['product','产品默认/惯例']])}
 ${field('传输协议','port-proto','ALL',[['ALL','全部协议'],['TCP','TCP'],['UDP','UDP'],['SCTP','SCTP'],['DCCP','DCCP']])}</div>
 <div class="ln-actions"><button type="button" class="ln-example" data-ref-example="dns">DNS 53</button><button type="button" class="ln-example" data-ref-example="k8s">K8s</button><button type="button" class="ln-example" data-ref-example="rdp">远程桌面</button><button type="button" data-ref-copy="ports">复制筛选结果</button><button type="button" data-ref-export="ports">下载 CSV</button></div>
 <div data-ref-out="ports" class="ln-answer" aria-live="polite"></div></section>
 <section data-ref-panel="http" hidden><p class="ln-hint">依据 IANA 登记的 HTTP 状态与 RFC 9110；此处仅释义和排查建议，并未请求网站。</p>
 <div class="ln-fields"><label class="ln-field"><span>查状态码、含义或现象</span><input type="search" name="http-query" maxlength="80" placeholder="如 504、网关、redirect、4xx" autocomplete="off"></label>
 ${field('状态码分组','http-group','all',[['all','全部'],['1','1xx 信息'],['2','2xx 成功'],['3','3xx 跳转'],['4','4xx 请求侧'],['5','5xx 服务侧']])}</div>
 <div class="ln-actions"><button type="button" class="ln-example" data-ref-example="302">重定向 302</button><button type="button" class="ln-example" data-ref-example="429">限流 429</button><button type="button" class="ln-example" data-ref-example="504">上游超时 504</button><button type="button" data-ref-copy="http">复制筛选结果</button><button type="button" data-ref-export="http">下载 CSV</button></div><div data-ref-out="http" class="ln-answer" aria-live="polite"></div></section>
 <section data-ref-panel="calc" hidden><h4>封装、MTU 与有效负载</h4><p class="ln-hint">MTU 指 IP 包上限（不含以太帧头）。若填入的已是隧道内层 MTU，额外隧道开销应填 0；不能重复扣减。只估算无分片有效负载，不测量 PMTU。</p>
 <form data-ref-form="packet"><div class="ln-fields">${field('内层 IP 版本','ipVersion','4',[['4','IPv4'],['6','IPv6']])}${field('输入 IP MTU（字节）','mtu','1500')}${field('额外隧道封装（字节）','tunnel','0')}${field('内层 IP 选项/扩展头（字节）','ipExtra','0')}${field('TCP 选项含填充（字节）','tcpOptions','0')}</div>
 <div class="ln-actions"><button type="submit" class="ln-primary">计算 MTU / MSS</button><button type="button" class="ln-example" data-ref-example="mtu6">IPv6 示例</button><button type="button" class="ln-example" data-ref-example="tunnel">封装假设示例</button><button type="button" data-ref-copy="packet">复制结果</button></div></form><div data-ref-out="packet" class="ln-answer" aria-live="polite"></div>
 <h4 class="ln-subheading">带宽时延积（BDP）</h4><p class="ln-hint">采用 SI 十进制速率和往返 RTT；1 KiB = 1024 字节。结果是理想路径中在途数据量，不是网络测速或实际 TCP 窗口。</p><form data-ref-form="bdp"><div class="ln-fields">${field('链路速率','rate','100')}${field('速率单位','unit','Mbit/s',Object.keys(rateFactors).map(k=>[k,k]))}${field('往返 RTT（毫秒）','rtt','80')}</div>
 <div class="ln-actions"><button type="submit" class="ln-primary">计算 BDP</button><button type="button" class="ln-example" data-ref-example="bdp">百兆 / 80ms 示例</button><button type="button" data-ref-copy="bdp">复制结果</button></div></form><div data-ref-out="bdp" class="ln-answer" aria-live="polite"></div></section>
 <section data-ref-panel="url" hidden><h4>URL 本地结构拆解</h4><p class="ln-hint">绝不请求目标，仅使用浏览器 URL 语法解析。网址可能含敏感路径、凭据和查询参数；只显示查询键名，不显示参数值。复制时只含协议、主机、端口、参数数量和标记（省略路径、键名、值、片段和凭据）。</p>
 <form data-ref-form="url"><label class="ln-field"><span>完整 URL（不含真实敏感凭据）</span><textarea name="url-value" maxlength="4096" rows="3" spellcheck="false" autocomplete="off" placeholder="https://example.com:8443/api?lang=zh#top"></textarea></label><div class="ln-actions"><button type="submit" class="ln-primary">本地拆解</button><button type="button" class="ln-example" data-ref-example="url">合成示例</button><button type="button" data-ref-copy="url" disabled>复制脱敏摘要</button></div></form>
 <div data-ref-out="url" class="ln-answer" aria-live="polite">填写网址后点击本地拆解。</div><h4 class="ln-subheading">常见 DNS 记录格式</h4><p class="ln-hint">以下均为文档地址和合成记录，不是在线 DNS 查询；TTL 单位为秒。</p>
 ${table(['记录类型','用途','合成区域文件示例','排查提示'],dnsRecords)}<h4 class="ln-subheading">IP 协议号（与端口号不同）</h4><p class="ln-hint">例如 GRE 47 和 IPsec ESP 50 是 IP 协议号，不应误写成开放 TCP 47、50。表为 IANA 精选。</p>${table(['号码','名称','用途'],ipProtocols)}</section>
 <div class="ln-pro-status" role="status" data-ref-message></div><details class="ln-foot" data-ref-sources><summary>官方来源与计算口径（仅文本）</summary><ul class="ln-notes">${Object.values(sources).map(([name,url])=>'<li>'+esc(name)+'<br><small>'+esc(url)+'</small></li>').join('')}</ul><button type="button" data-ref-copy="sources">复制来源地址</button></details>`;
 host.appendChild(box);
 const q=s=>box.querySelector(s),input=n=>q('[name="'+n+'"]'),out=k=>q('[data-ref-out="'+k+'"]');
 let disposed=false, urls=new Set(), latest={};
 const msg=x=>{if(!disposed)q('[data-ref-message]').textContent=x;};
 const portHeaders=['端口','登记/产品标识','传输协议','服务','用途 / 核查重点','来源标签'];
 const httpHeaders=['状态码','英文名称','含义','下一步核对'];
 function cleanRows(kind,rows){
  const ns=kind==='ports'?portHeaders:httpHeaders;
  const data=kind==='ports'?rows.map(r=>[r.port,r.name,r.protocols.join('/'),r.label,r.category+'：'+r.note,(r.scope==='iana'?'IANA 登记':'产品默认/惯例')+' · '+sources[r.source][0]]):rows.map(r=>[r.code,r.name,r.label,r.note]);
  const refs=kind==='ports'?[...new Set(rows.map(r=>r.source))].map(k=>sources[k].join(' · ')):[sources.http.join(' · '),sources.semantics.join(' · ')];
  return {headers:ns,data,refs,text:[ns.join('\t'),...data.map(r=>r.join('\t')),'参考：'+refs.join('；')].join('\n')};
 }
 function renderRows(kind){
  try{
   const isPort=kind==='ports';
   const rows=isPort?searchPorts(input('port-query').value,input('port-scope').value,input('port-proto').value):searchHTTP(input('http-query').value,input('http-group').value);
   const r=cleanRows(kind,rows);latest[kind]=rows.length?r:null;
   const summary=rows.length?'匹配 '+rows.length+' 条本地参考记录。':'未在本地精选资料中匹配；不意味着端口未登记、未监听或状态无效。';
   out(kind).innerHTML='<p class="ln-hint">'+esc(summary)+'</p>'+(rows.length?table(r.headers,r.data):'');
   for(const b of box.querySelectorAll('[data-ref-copy="'+kind+'"],[data-ref-export="'+kind+'"]'))b.disabled=!rows.length;
  }catch(err){invalidate(kind,err.message);}
 }
 function invalidate(kind,message){
  latest[kind]=null;out(kind).textContent=message;
  for(const b of box.querySelectorAll('[data-ref-copy="'+kind+'"],[data-ref-export="'+kind+'"]'))b.disabled=true;
 }
 function renderURL(){
  try{
   const v=parseURL(input('url-value').value);
   const rows=[['协议',v.scheme],['规范化主机',v.host],['端口',v.port+(v.defaultPort?'（规范化后的默认值）':'')],['路径（仅显示，不复制）',v.path],['参数数量',v.count],['前 20 个参数键（不含值）',v.keys.join('、')||'无'],['片段',v.hasFragment?'有（不显示内容）':'无'],['凭据',v.hasCredentials?'含凭据（不显示内容）':'无']];
   latest.url={text:[rows[0],rows[1],rows[2],rows[4],rows[6],rows[7]].map(r=>r.join('：')).join('\n')+'\n已省略路径、查询键名与参数值、片段及凭据。主机仍可识别内网资源，请核对后分享。'};
   out('url').innerHTML='<dl class="ln-list">'+rows.map(r=>'<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>').join('')+'</dl>';
   q('[data-ref-copy="url"]').disabled=false;
  }catch(err){invalidate('url',err.message);}
 }
 function renderCalc(kind){
  try{
   const v=kind==='packet'?calcPacket(Object.fromEntries(new FormData(q('[data-ref-form="packet"]')))):calcBdp(Object.fromEntries(new FormData(q('[data-ref-form="bdp"]'))));
   const rows=kind==='packet'?
   [['有效内层 IP MTU',v.effective+' B'],['固定 IP / 实际估计 IP 首部',v.ipFixed+' / '+v.ipHeader+' B'],['理论 TCP MSS（固定 IP/TCP 头）',v.mss+' B'],['TCP 单段数据上限（已扣附加选项）',v.tcpPayload+' B'],['UDP 数据上限（不分片假设）',v.udpPayload+' B'],['假设',v.ipVersion==='4'?'IPv4，TCP 固定头 20 B，UDP 8 B':'IPv6，TCP 固定头 20 B，UDP 8 B'],...(v.ipv6BelowMin?[['注意','有效值低于 IPv6 最小链路 MTU 1280 B；隧道或底层适配需单独核实。']]:[])]:[['换算速率',format(v.rate)+' bit/s'],['RTT',format(v.rtt)+' ms'],['理想在途量',format(v.bits)+' bit'],['理想在途量',format(v.bytes)+' B'],['向上取整字节',format(v.ceilBytes)+' B'],['换算为 KiB / MiB',format(v.kib)+' KiB / '+format(v.mib)+' MiB']];
   const note=kind==='packet'?'理论值；实际对端通告 MSS、PMTU、TCP 选项及封装应独立核实。':'理论 BDP；拥塞窗口、接收窗口、协议开销、丢包及实际吞吐均未测量。';
   latest[kind]={text:rows.map(r=>r.join('：')).join('\n')+'\n'+note};
   out(kind).innerHTML='<dl class="ln-list">'+rows.map(r=>'<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>').join('')+'</dl><p class="ln-hint">'+esc(note)+'</p>';q('[data-ref-copy="'+kind+'"]').disabled=false;
  }catch(err){invalidate(kind,err.message);}
 }
 async function copy(value){
  if(!value)return;
  const clipboard=doc.defaultView?.navigator?.clipboard;
  try{if(!clipboard?.writeText)throw Error('unavailable');await clipboard.writeText(value);msg('已复制本地结果。');}
  catch(_){if(disposed)return;const f=doc.createElement('textarea');f.setAttribute('readonly','');f.setAttribute('aria-label','复制内容');f.value=value;box.appendChild(f);f.select();try{if(doc.execCommand?.('copy')){f.remove();msg('已复制本地结果。');return;}}catch(_e){}msg('浏览器拒绝自动复制，已选中文字，可手动复制。');f.addEventListener('blur',()=>f.remove(),{once:true});}
 }
 function download(kind){
  const r=latest[kind];if(!r?.data?.length)return;
  const win=doc.defaultView;if(!win?.URL?.createObjectURL){msg('当前浏览器暂不支持下载，请复制结果。');return;}
  const blob=new win.Blob([csv([r.headers,...r.data])],{type:'text/csv;charset=utf-8'}),url=win.URL.createObjectURL(blob),a=doc.createElement('a');urls.add(url);a.href=url;a.download='IT智汇-'+(kind==='ports'?'端口协议':'HTTP状态')+'.csv';a.hidden=true;box.appendChild(a);a.click();a.remove();win.setTimeout(()=>{try{win.URL.revokeObjectURL(url);}catch(_e){}urls.delete(url);},2000);msg('已生成本地 CSV。');
 }
 function setTab(k){for(const b of box.querySelectorAll('[data-ref-tab]'))b.setAttribute('aria-pressed',String(b.dataset.refTab===k));for(const p of box.querySelectorAll('[data-ref-panel]'))p.hidden=p.dataset.refPanel!==k;msg('');}
 function example(k){
  if(['dns','k8s','rdp'].includes(k)){input('port-query').value={dns:'53',k8s:'kubernetes',rdp:'rdp'}[k];input('port-scope').value='all';input('port-proto').value='ALL';renderRows('ports');}
  else if(['302','429','504'].includes(k)){input('http-query').value=k;input('http-group').value='all';renderRows('http');}
  else if(['mtu6','tunnel'].includes(k)){input('ipVersion').value=k==='mtu6'?'6':'4';input('mtu').value='1500';input('tunnel').value=k==='tunnel'?'50':'0';input('ipExtra').value='0';input('tcpOptions').value='0';renderCalc('packet');}
  else if(k==='url'){input('url-value').value='https://example.com:8443/api/v1?lang=zh&demo=sample#top';renderURL();}
  else if(k==='bdp'){input('rate').value='100';input('unit').value='Mbit/s';input('rtt').value='80';renderCalc('bdp');}
 }
 function onClick(e){
  const b=e.target.closest?.('button');if(!b||!box.contains(b))return;
  const d=b.dataset;
  if(d.refTab)setTab(d.refTab);
  if(d.refExample)example(d.refExample);
  if(d.refCopy)copy(d.refCopy==='sources'?Object.values(sources).map(r=>r.join(' · ')).join('\n'):latest[d.refCopy]?.text);
  if(d.refExport)download(d.refExport);
 }
 function onInput(e){
  const name=e.target.name||'';
  if(name.startsWith('port-'))renderRows('ports');else if(name.startsWith('http-'))renderRows('http');
  else if(e.target.closest?.('[data-ref-form]'))invalidate(e.target.closest('[data-ref-form]').dataset.refForm,'输入已修改，请重新计算。');
  msg('');
 }
 function onSubmit(e){const kind=e.target.dataset.refForm;if(kind){e.preventDefault();if(kind==='url')renderURL();else renderCalc(kind);}}
 box.addEventListener('click',onClick);box.addEventListener('input',onInput);box.addEventListener('change',onInput);box.addEventListener('submit',onSubmit);
 renderRows('ports');renderRows('http');renderCalc('packet');renderCalc('bdp');
 return function cleanup(){if(disposed)return;disposed=true;box.removeEventListener('click',onClick);box.removeEventListener('input',onInput);box.removeEventListener('change',onInput);box.removeEventListener('submit',onSubmit);for(const u of urls)doc.defaultView?.URL?.revokeObjectURL(u);urls.clear();latest={};box.remove();};
}
const api=Object.freeze({mount,ports,httpCodes,sources,AS_OF,searchPorts,searchHTTP,calcPacket,calcBdp,parseURL,dnsRecords,ipProtocols,csv,esc});
if(typeof module==='object'&&module.exports)module.exports=api;
if(root&&root.document)root.ITINetProRef=api;
})(typeof window==='object'?window:null);
