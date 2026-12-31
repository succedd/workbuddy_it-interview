/* IT智汇 · 本地诊断证据工作台。只读命令参考；网页不会运行命令、发起探测或保存日志。 */
(function(root){
'use strict';
const MAX=64000, MAXLINES=1200, MAXITEMS=12;
const families={auto:'自动识别',dns:'DNS 查询',http:'HTTP / curl',tls:'TLS / 证书输出',ip:'本机 IP / 网卡',ping:'Ping 延迟与丢包',route:'逐跳路由 / MTR',port:'单目标端口',local:'本地路由 / UDP / 防火墙'};
const purposeNames={dns:'域名解析',http:'HTTP 状态、响应头与耗时',tls:'TLS 验证（curl）',ip:'本机地址 / 网卡',ping:'有限次数 Ping',route:'逐跳路由',port:'指定端口连通性',gateway:'默认路由 / VPN 路径线索',mtu:'网卡 MTU / 接口状态',udp:'本地 UDP 监听（非远端检测）',firewall:'本机防火墙状态只读',proxy:'代理 / HTTPS 连接日志（curl）'};
const records=['A','AAAA','CNAME','MX','TXT','NS','SOA','PTR'];
const osNames={win:'Windows PowerShell',linux:'Linux 终端',mac:'macOS 终端'};
const sources={
 curl:'https://curl.se/docs/manpage.html',
 tnc:'https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection',
 dns:'https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname',
 dig:'https://bind9.readthedocs.io/en/stable/manpages.html',
 pathping:'https://learn.microsoft.com/en-gb/windows-server/administration/windows-commands/pathping'
};
const need=(yes,message)=>{if(!yes)throw new Error(message);};
function v4(s){return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(s)&&s.split('.').every(x=>+x<=255&&String(+x)===x);}
function v6(s){
 if(!/^[\da-f:]+(?:\.\d+){0,3}$/i.test(s)||!s.includes(':')||s.includes(':::'))return false;
 if(s.includes('.')){const k=s.lastIndexOf(':');if(!v4(s.slice(k+1)))return false;s=s.slice(0,k+1)+'0:0';}
 const p=s.split('::');if(p.length>2)return false;
 const groups=p.flatMap(x=>x?x.split(':'):[]);
 return groups.every(x=>/^[\da-f]{1,4}$/i.test(x))&&(p.length===2?groups.length<8:groups.length===8);
}
function validateHost(raw){
 let h=String(raw??'').trim();
 need(h.length>0&&h.length<=253,'请输入合法域名或单个 IPv4/IPv6 地址，不含 URL、参数或端口。');
 if(h.startsWith('[')&&h.endsWith(']'))h=h.slice(1,-1);
 if(v4(h)||v6(h))return h;
 need(!/^[\d.]+$/.test(h),'IPv4 格式不正确。');
 const s=h.endsWith('.')?h.slice(0,-1):h;
 need(s.length>0&&s.split('.').every(l=>/^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(l)),'仅接受 ASCII 域名（国际域名用 Punycode）或合法 IP，不能含 shell 符号、URL、通配符。');
 return h.toLowerCase();
}
function validatePort(raw){
 const s=String(raw??'');need(/^[1-9]\d{0,4}$/.test(s)&&+s<=65535,'端口须为 1～65535 的单个整数。');return +s;
}
function command(os,purpose,host,port=443,type='A',scheme='https',path='/'){
 need(Object.hasOwn(osNames,os)&&Object.hasOwn(purposeNames,purpose),'请选择有效操作系统及排查用途。');
 if(purpose==='ip')return {text:os==='win'?'ipconfig /all':os==='linux'?'ip addr show':'ifconfig',hint:'只读网卡输出可能包含内部地址、设备名称和 MAC；粘贴前请先检查。核对 WiFi/网线、活动网卡及 DHCP 配置，不自动修改。'};
 if(purpose==='gateway')return {text:os==='win'?'route print -4':os==='linux'?'ip route show':'route -n get default',hint:'只读取路由；VPN/代理、虚拟网卡可能改变实际出口。Windows 此模板仅查看 IPv4；任何默认路由均不等同互联网可达。'};
 if(purpose==='mtu')return {text:os==='win'?'Get-NetIPInterface | Select-Object ifIndex,AddressFamily,NlMtu,ConnectionState':os==='linux'?'ip link show':'ifconfig',hint:'只读取本机接口 MTU，不发送分片测试；隧道/VPN 可能降低路径 MTU，接口 MTU 不代表路径 MTU。'};
 if(purpose==='udp')return {text:os==='win'?'Get-NetUDPEndpoint | Select-Object LocalAddress,LocalPort':os==='linux'?'ss -lun':'netstat -an -p udp',hint:'只读取本机 UDP 套接字，不检测远端 UDP、无扫描。UDP 无响应不能区分过滤、丢包与服务不回应。'};
 if(purpose==='firewall')return {text:os==='win'?'Get-NetFirewallProfile | Select-Object Name,Enabled,DefaultInboundAction,DefaultOutboundAction':os==='linux'?'nft list ruleset':'/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate',hint:'仅查看系统支持的防火墙信息；可能需要已有权限。请勿为排障禁用、防护绕过或修改规则。Linux 的 nft 不涵盖所有防火墙框架。'};
 const h=validateHost(host),q="'"+h+"'",ipv6=v6(h),urlHost=ipv6?'['+h+']':h;
 let text='',hint='';
 switch(purpose){
 case 'dns':
  need(records.includes(type),'请选择有效的 DNS 记录类型。');
  if(type==='PTR'){need(v4(h)||ipv6,'PTR 查询请输入单个 IP。');}
  else need(!v4(h)&&!ipv6,'非 PTR 查询请输入域名。');
  if(os==='win')text='Resolve-DnsName -Name '+q+' -Type '+type+' -DnsOnly -QuickTimeout';
  else text='dig +time=2 +tries=1 '+(type==='PTR'?'-x '+q:q+' '+type);
  hint='默认使用系统所配置解析器；命令结果不代表其他 DNS 服务器结果。Windows 的 NT 工具可能需要 PowerShell；dig 需系统已安装。';
  break;
 case 'http':case 'tls':case 'proxy':{
  const p=validatePort(port);
  need(scheme==='https'||scheme==='http','请选择 HTTP 或 HTTPS。');
  const protocol=purpose==='tls'||purpose==='proxy'?'https':scheme;
  const pathname=String(path??'/');need(pathname.length<=250&&/^\/[a-zA-Z0-9._~:/-]*$/.test(pathname),'访问路径需以 / 开头，仅允许安全的 ASCII 路径字符；不要填查询参数或凭据。');
  const url=protocol+'://'+urlHost+':'+p+pathname;
  // curl --disable as first option avoids user-local .curlrc options changing the probe.
  // No redirection following: redirects may leave the authorized target.
  const bin=os==='win'?'curl.exe':'curl',out=os==='win'?'NUL':'/dev/null';
  const fmt='NETDIAG_HTTP=%{http_code} NETDIAG_DNS=%{time_namelookup} NETDIAG_CONNECT=%{time_connect} NETDIAG_TLS=%{time_appconnect} NETDIAG_FIRST=%{time_starttransfer} NETDIAG_TOTAL=%{time_total} NETDIAG_BYTES=%{size_download} NETDIAG_SSLVERIFY=%{ssl_verify_result}\\n';
  text=bin+' --disable -sS '+((purpose==='tls'||purpose==='proxy')?'-v ':'')+'--connect-timeout 5 --max-time 15 -D - -o '+out+' -w '+ "'"+fmt+"' '"+url+"'";
  hint='仅请求所填站点指定路径，最多 15 秒；不自动跟踪重定向、不关闭证书校验。可能收到敏感响应头，粘贴前请检查。使用实际响应而非模拟测试。'+(purpose==='proxy'?'只反映 curl 自身的代理环境，不能代表浏览器系统代理或 VPN；删除代理认证相关行后再粘贴。':'');
  break;}
 case 'ping':
  text=os==='win'?'ping -n 4 -w 1000 '+q:'ping '+(ipv6?'-6 ':'')+'-c 4 -W '+(os==='linux'?'2':'1000')+' '+q;
  if(os==='mac'&&ipv6)text='ping6 -c 4 -W 1000 '+q;
  hint='仅四次 ICMP；目标可能过滤回显，不能据此判定应用服务状态。';
  break;
 case 'route':
  text=os==='win'?'tracert -d -h 15 -w 1000 '+q:'traceroute '+(ipv6&&os==='linux'?'-6 ':'')+'-n -m 15 -w 2 '+q;
  if(os==='mac'&&ipv6)text='traceroute6 -n -m 15 -w 2 '+q;
  hint='最多 15 跳，每跳等待有限；可能需安装 traceroute。中间节点不回应不等于转发失败。';
  break;
 case 'port':{
  const p=validatePort(port);
  text=os==='win'?'Test-NetConnection -ComputerName '+q+' -Port '+p+' -InformationLevel Detailed':'nc -zv '+(os==='mac'?'-G 5':'-w 5')+' '+q+' '+p;
  hint='只检查一个已获授权的目标与端口，不批量扫描；Windows 连接超时由系统控制。TCP 建连成功不等于应用协议正常。nc 需已安装。';break;}
 }
 return {text,hint};
}
function base(kind,confidence='已识别'){return {kind,label:families[kind],confidence,metrics:[],notes:[],next:''};}
const add=(r,k,v)=>r.metrics.push([k,String(v)]);
const rounded=n=>String(+Number(n).toFixed(3));
const nms=n=>Number.isFinite(+n)&&+n>=0&&+n<86400000;
const dnsStatus={
 NXDOMAIN:'NXDOMAIN（名称不存在）',SERVFAIL:'SERVFAIL（解析器处理失败）',REFUSED:'REFUSED（查询被拒）',NOERROR:'NOERROR（协议无错误）',FORMERR:'FORMERR（格式错误）',NOTIMP:'NOTIMP（未实现）',TIMEOUT:'查询超时'
};
function analyzeDNS(lines,raw){
 const r=base('dns');const stat=new Set(),rr=new Map(),ttls=[];let recogn=false,section='',source=false,answerCount=null,queryTime=null;
 let props={};
 function saveProps(){if(records.includes(props.type)&&/^answer$/i.test(props.section||'')){rr.set(props.type,(rr.get(props.type)||0)+1);if(/^\d+$/.test(props.ttl||'')&&+props.ttl<=4294967295)ttls.push(+props.ttl);recogn=true;}props={};}
 for(const line of lines){
  let m;
  if((m=/^;;\s*->>HEADER<<-.*\bstatus:\s*([A-Z]+),/i.exec(line))){recogn=true;let k=m[1].toUpperCase();if(Object.hasOwn(dnsStatus,k))stat.add(k);}
  if((m=/^;;\s*flags:.*\bANSWER:\s*(\d+)/i.exec(line))){answerCount=+m[1];recogn=true;}
  if(/^;;\s*[A-Z]+ SECTION:/i.test(line))section=/^;;\s*ANSWER SECTION:/i.test(line)?'answer':'other';
  if(section==='answer'&&(m=/^\S+\s+(\d+)\s+IN\s+(A|AAAA|CNAME|MX|TXT|NS|SOA|PTR)\s+/i.exec(line))){const t=m[2].toUpperCase();if(+m[1]<=4294967295)ttls.push(+m[1]);rr.set(t,(rr.get(t)||0)+1);recogn=true;}
  // Resolve-DnsName: default table with Name, Type, TTL, Section columns.
  if((m=/^\S+\s+(A|AAAA|CNAME|MX|TXT|NS|SOA|PTR)\s+(\d+)\s+Answer(?:\s|$)/i.exec(line))){const t=m[1].toUpperCase();rr.set(t,(rr.get(t)||0)+1);if(+m[2]<=4294967295)ttls.push(+m[2]);recogn=true;}
  if((m=/^(Name|Type|TTL|Section)\s*:\s*(.*)$/i.exec(line))){const k=m[1].toLowerCase();if(k==='name'&&props.name)saveProps();props[k]=k==='type'?m[2].toUpperCase():m[2];}
  if(/^;;\s*SERVER:|^(?:Server|服务器|伺服器)\s*[:：]/i.test(line)){source=true;recogn=true;}
  if((m=/^;;\s*Query time:\s*(\d+(?:\.\d+)?)\s*msec\b/i.exec(line))&&nms(m[1])){queryTime=+m[1];recogn=true;}
  if(/^(?:\*{2,3}\s*.*|Resolve-DnsName\s*:\s*.*|FullyQualifiedErrorId\s*:.*).*(?:NXDOMAIN|Non-existent domain|DNS_ERROR_RCODE_NAME_ERROR)/i.test(line)){stat.add('NXDOMAIN');recogn=true;}
  if(/^(?:\*{2,3}\s*.*|Resolve-DnsName\s*:\s*.*|FullyQualifiedErrorId\s*:.*).*(?:SERVFAIL|server failed|DNS_ERROR_RCODE_SERVER_FAILURE)/i.test(line)){stat.add('SERVFAIL');recogn=true;}
  if(/^(?:\*{2,3}\s*.*|Resolve-DnsName\s*:\s*.*|FullyQualifiedErrorId\s*:.*).*(?:REFUSED|query refused|DNS_ERROR_RCODE_REFUSED)/i.test(line)){stat.add('REFUSED');recogn=true;}
  if(/^(?:DNS request timed out\.?$|DNS 请求超时。?$|;;\s*communications error.*timed out|;;\s*no servers could be reached|\*{2,3}.*timed[- ]out)/i.test(line)){stat.add('TIMEOUT');recogn=true;}
 }
 saveProps();
 // nslookup addresses after the answer Name field only, distinct from resolver address.
 let named=false;
 for(const line of lines){
  if(/^(?:Server|服务器|伺服器)\s*[:：]/i.test(line))named=false;
  if(/^(?:Name|名称|名字)\s*[:：]\s*\S/i.test(line)){named=true;continue;}
  const m=/^(?:Address(?:es)?|地址)\s*[:：]\s*(\S+)\s*$/i.exec(line);
  if(named&&m&&(v4(m[1])||v6(m[1]))){const t=m[1].includes(':')?'AAAA':'A';rr.set(t,(rr.get(t)||0)+1);recogn=true;}
  if(named&&!m&&/^[\da-f:.]+$/i.test(line)&&(v4(line)||v6(line))){const t=line.includes(':')?'AAAA':'A';rr.set(t,(rr.get(t)||0)+1);}
  const x=/^\S+\s+(?:canonical name\s*=|mail exchanger\s*=|text\s*=|nameserver\s*=|name\s*=)/i.exec(line);
  if(x&&source){const a=x[0].toLowerCase();const t=a.includes('canonical')?'CNAME':a.includes('mail exchanger')?'MX':a.includes('text')?'TXT':a.includes('nameserver')?'NS':'PTR';rr.set(t,(rr.get(t)||0)+1);}
 }
 if(stat.size)add(r,'查询状态',[...stat].map(k=>dnsStatus[k]).join('；'));
 if(source)add(r,'解析器来源','日志含解析服务器字段（未展示地址）');
 if(answerCount!==null)add(r,'DNS 答案数（报文头）',answerCount);
 if(rr.size)add(r,'识别到的答案记录',[...rr].map(([t,c])=>t+' × '+c).join('；'));
 if(ttls.length)add(r,'答案 TTL 范围',Math.min(...ttls)+'～'+Math.max(...ttls)+' 秒');
 if(queryTime!==null)add(r,'本次 DNS 查询耗时',rounded(queryTime)+' ms');
 if(stat.has('NOERROR')&&answerCount===0)r.notes.push('NOERROR 且答案数为零：本次查询未返回所请求的答案，不等于 NXDOMAIN。应结合权威/附加区段与记录类型判断。');
 if(stat.size>1||([...stat].some(k=>k!=='NOERROR')&&rr.size))r.notes.push('日志包含不同状态或答案；可能来自重试/多次查询，不将其中一个状态当作最终结论。');
 if(!rr.size&&answerCount===null&&!stat.size){r.confidence='片段不足';r.notes.push('没有可靠识别答案或错误状态；仅有解析器地址不等于查询成功。');}
 if(!recogn){r.confidence='未识别';r.notes.push('请粘贴原始 dig、Resolve-DnsName 或 nslookup 的完整单次结果。');}
 r.next='核对查询记录类型与实际使用的解析器；DNS 得到答案不证明目标端口或 HTTP 应用可达。';
 return r;
}
const metricsKeys={DNS:'域名解析累计',CONNECT:'建连累计（TCP 或其他协议）',TLS:'TLS 等握手累计',FIRST:'首字节累计',TOTAL:'完成累计'};
function analyzeHTTP(lines,raw,forceTLS){
 const r=base(forceTLS?'tls':'http');let markers={},markerCount=0;const codes=[],errors=new Set(),tlsTokens=new Set(),ssl=new Set();let redirectHeaders=0,recognized=false,proxyEvidence=false;
 for(const line of lines){
  let m;
  const kv=[...line.matchAll(/\bNETDIAG_(HTTP|DNS|CONNECT|TLS|FIRST|TOTAL|BYTES|SSLVERIFY)=(\d+(?:\.\d+)?)\b/g)];
  if(kv.length){markerCount++;markers={};for(const x of kv)markers[x[1]]=x[2];recognized=true;}
  if((m=/^HTTP\/(?:\d(?:\.\d)?|2|3)\s+([1-5]\d{2})(?:\s|$)/i.exec(line))){codes.push(+m[1]);recognized=true;}
  if(/^location\s*:/i.test(line)){redirectHeaders++;recognized=true;}
  if(/(?:^\* Uses proxy env variable|^\* Establish HTTP proxy tunnel|^\* CONNECT tunnel)/i.test(line)){proxyEvidence=true;recognized=true;}
  if((m=/^curl:\s*\((\d{1,3})\)/i.exec(line))){errors.add(+m[1]);recognized=true;}
  if(/\bSSL certificate verify ok\b/i.test(line)){ssl.add('日志显示证书验证通过');recognized=true;}
  if(/(?:SSL certificate problem:|certificate verify failed|SSL: no alternative certificate subject name matches|SSL certificate verification failed|certificate has expired)/i.test(line)){ssl.add('日志显示 TLS 证书验证相关错误');recognized=true;}
  if((m=/\bTLSv?\s*(1\.[0-3])\b/i.exec(line))&&/(?:SSL connection using|Protocol\s*:|TLS version|SSL connection)/i.test(line)){tlsTokens.add('TLS '+m[1]);recognized=true;}
  if((m=/^Verify return code:\s*(\d+)/i.exec(line))){ssl.add(+m[1]===0?'OpenSSL 输出验证返回码为 0（需另核对主机名验证）':'OpenSSL 输出非零验证返回码');recognized=true;}
 }
 if(markerCount>1){r.notes.push('检测到多条 NETDIAG 记录：以下计时取最后一条，不代表整段日志。');}
 if(codes.length)add(r,'HTTP 响应头状态链',codes.slice(0,30).join(' → ')+(codes.length>30?'（后续省略）':''));
 if(redirectHeaders)add(r,'Location 头数量',redirectHeaders+'（隐藏目标地址）');
 if(proxyEvidence)add(r,'代理线索','curl 日志显示代理环境或 CONNECT 隧道（隐藏地址）');
 const http=markers.HTTP;
 if(/^\d{3}$/.test(http||'')){if(http==='000')add(r,'curl 最终状态','000（未取得 HTTP 状态）');else if(+http>=100&&+http<=599)add(r,'curl 最终 HTTP 状态',http);}
 if(Object.keys(markers).length){for(const k of Object.keys(metricsKeys))if(nms(markers[k])&&+markers[k]<86400)add(r,metricsKeys[k],rounded(+markers[k]*1000)+' ms');}
 const d=+markers.DNS,c=+markers.CONNECT,t=+markers.TLS,f=+markers.FIRST,z=+markers.TOTAL;
 if([d,c,t,f,z].every(Number.isFinite)&&d>=0&&d<=c&&c<=f&&f<=z&&(t===0||(t>=c&&t<=f))&&f>0){
  add(r,'建连阶段差值',rounded((c-d)*1000)+' ms');if(t>0)add(r,'TLS 阶段差值',rounded((t-c)*1000)+' ms');
  add(r,'握手后至首字节差值',rounded((f-Math.max(c,t))*1000)+' ms');
  add(r,'首字节至传输结束差值',rounded((z-f)*1000)+' ms');
  r.notes.push('差值由实际 curl 累计计时得出；代理、连接复用、重定向、协议和本地调度都可能影响分段，不能把等待首字节等同服务端执行速度。');
 }else if(Object.keys(markers).length)r.notes.push('累计字段不完整、顺序异常或没有首字节；不给出推断阶段差值。');
 if(/^\d{1,16}$/.test(markers.BYTES||'')&&+markers.BYTES<=Number.MAX_SAFE_INTEGER)add(r,'下载量',String(+markers.BYTES)+' B');
 if(/^\d+$/.test(markers.SSLVERIFY||'')&&+markers.SSLVERIFY<=999)add(r,'curl ssl_verify_result',markers.SSLVERIFY+'（0 不单独证明完成了 TLS 验证）');
 const explanations={5:'无法解析代理',6:'无法解析主机',7:'连接失败',18:'部分传输',22:'HTTP 错误（启用 fail 时）',28:'超时',35:'TLS 握手错误',51:'证书校验问题',52:'无响应',56:'接收失败',60:'证书信任或验证错误',77:'CA 证书文件问题',92:'HTTP/2 流错误'};
 if(errors.size)add(r,'curl 错误码',[...errors].map(n=>n+' '+(explanations[n]||'未归类')).join('；'));
 if(tlsTokens.size)add(r,'日志中的协议',[...tlsTokens].join('、'));
 if(ssl.size)add(r,'证书验证证据',[...ssl].join('；'));
 if(codes.length>1||redirectHeaders)r.notes.push('响应头可能包含代理 CONNECT、1xx、重定向或多次请求，状态链不一定是一次完整重定向路径。');
 if(/-----BEGIN (?:[A-Z ]*PRIVATE KEY|ENCRYPTED PRIVATE KEY)-----/.test(raw))return insufficient(forceTLS?'tls':'http','检测到疑似私钥文本。请删除私钥，仅贴公开响应头或命令诊断输出。');
 if(!recognized)return insufficient(forceTLS?'tls':'http','没识别到 HTTP 状态行、NETDIAG 计时、curl 错误或明确的 TLS 输出。');
 if(!r.metrics.length)r.confidence='片段不足';
 r.next=forceTLS?'结合实际主机名校验、信任链和系统时间；不要使用 -k 绕过证书校验。本地输出不能确认实时证书状态。':'区分 DNS、连接、TLS 与 HTTP 状态；若出现 3xx 检查授权目标及重定向配置，若 4xx/5xx 核对客户端请求和服务端日志。';
 return r;
}
function insufficient(kind,message){const r=base(kind,'未识别 / 证据不足');r.notes.push(message);r.next='检查日志类型并粘贴完整单次命令输出；不要根据空白或片段断言网络故障。';return r;}
function analyzePing(lines){
 const r=base('ping');let stats=null,lat=null,runs=0;
 for(const line of lines){
  let m,a,b,c;
  if((m=/^(?:Packets\s*[:：]\s*Sent|数据包\s*[:：]\s*已发送)\s*=\s*(\d+)[,，]\s*(?:Received|已接收)\s*=\s*(\d+)[,，]\s*(?:Lost|丢失)\s*=\s*(\d+)/i.exec(line))){[a,b,c]=m.slice(1).map(Number);}
  else if((m=/^(\d+)\s+packets transmitted,\s*(\d+)\s+(?:packets )?received\b/i.exec(line))){a=+m[1];b=+m[2];c=a-b;}
  if(a!==undefined&&[a,b,c].every(Number.isSafeInteger)&&a>0&&a<=100000000&&b>=0&&c>=0&&a===b+c){stats={sent:a,received:b,lost:c};runs++;}
  if((m=/^(?:rtt|round-trip)\s+min\/avg\/max\/(?:mdev|stddev)\s*=\s*([\d.]+)\/([\d.]+)\/([\d.]+)\/([\d.]+)\s*ms/i.exec(line))){const x=m.slice(1).map(Number);if(x.every(n=>Number.isFinite(n)&&n>=0)&&x[0]<=x[1]&&x[1]<=x[2])lat={min:x[0],avg:x[1],max:x[2],spread:x[3]};}
  if((m=/(?:Minimum|最短)\s*=\s*(\d+)ms[,，]\s*(?:Maximum|最长)\s*=\s*(\d+)ms[,，]\s*(?:Average|平均)\s*=\s*(\d+)ms/i.exec(line))){const x=m.slice(1).map(Number);if(x[0]<=x[2]&&x[2]<=x[1])lat={min:x[0],avg:x[2],max:x[1],spread:null};}
 }
 if(!stats&&!lat)return insufficient('ping','未识别标准 Ping 末尾统计或 RTT 汇总。');
 if(stats){add(r,'发送 / 收到 / 未收到',stats.sent+' / '+stats.received+' / '+stats.lost);add(r,'ICMP 未收到比例',(100*stats.lost/stats.sent).toFixed(1)+'%');if(stats.sent<20){r.notes.push('本次发送少于 20 次，仅为小样本；不可外推长期丢包率。');r.confidence='小样本';}}
 if(runs>1){r.notes.push('含多次 Ping 汇总，仅显示最后一次计数与最后一次 RTT；它们未必属于同一次测试。');r.confidence='多段记录';}
 if(lat){add(r,'RTT 最小 / 平均 / 最大',[lat.min,lat.avg,lat.max].map(rounded).join(' / ')+' ms');if(lat.spread!==null)add(r,'工具提供的 RTT 离散度',rounded(lat.spread)+' ms');}
 else {r.confidence='片段不足';r.notes.push('当前未识别 RTT 统计；不要根据丢包率推断延迟正常。');}
 r.notes.push('Ping 反映 ICMP 回显统计，不等同 TCP、HTTP、单向时延或带宽。');
 r.next='若为小样本可在已授权目标上按相同时间窗口重复有限次数测试，比较延迟与丢包；并使用目标应用的真实访问结果交叉验证。';
 return r;
}
function analyzeIP(lines){
 const r=base('ip');let n4=0,n6=0,link=0,gua=0,gateway=0,emptyGateway=0,interfaces=0,mtus=[];
 for(const line of lines){
  let m;
  if(/^\d+:\s+\S+:\s+<|^\S+:\s+flags=|^(?:Ethernet|Wireless LAN|Tunnel).*adapter|^(?:以太网|无线局域网|隧道).*适配器/i.test(line))interfaces++;
  if((m=/\bmtu\s+(\d{2,6})\b/i.exec(line))&&+m[1]>=68&&+m[1]<=65535)mtus.push(+m[1]);
  if((m=/^(?:IPv4\s*(?:Address|地址)[ .．…]*[:：]\s*|inet\s+(?:addr:)?)(\d{1,3}(?:\.\d{1,3}){3})(?:\/\d+|\s|\(|$)/i.exec(line))&&v4(m[1])){n4++;if(m[1].startsWith('169.254.'))link++;}
  if((m=/^(?:(?:Temporary |Link-local |临时 |本地链接 )?IPv6\s*(?:Address|地址)[ .．…]*[:：]\s*|inet6\s+(?:addr:\s*)?)([^\s/(%]+)/i.exec(line))&&v6(m[1])){n6++;if(/^fe[89ab]/i.test(m[1]))gua++;}
  if((m=/^(?:Default Gateway|默认网关|預設閘道)[ .．…]*[:：]\s*(.*)$/i.exec(line))){if(m[1].trim())gateway++;else emptyGateway++;}
 }
 if(!n4&&!n6&&!interfaces&&!gateway&&!emptyGateway&&!mtus.length)return insufficient('ip','未识别 ipconfig、ip addr 或 ifconfig 的有效地址/接口字段。');
 if(interfaces)add(r,'可识别的接口标题',interfaces);
 if(mtus.length)add(r,'接口 MTU 范围',Math.min(...mtus)+'～'+Math.max(...mtus)+' B（不是路径 MTU）');
 add(r,'IPv4 地址记录 / IPv6 地址记录',n4+' / '+n6);
 if(link)add(r,'IPv4 链路本地地址记录',link+'（169.254/16）');
 if(gua)add(r,'IPv6 链路本地地址记录',gua);
 if(gateway||emptyGateway)add(r,'网关字段（有值行 / 空白行）',gateway+' / '+emptyGateway);
 if(link)r.notes.push('IPv4 链路本地地址可能与 DHCP 分配或刻意的本地链路配置有关；未识别活动接口，不能断言 DHCP 故障。');
 if(emptyGateway)r.notes.push('网关字段可能续行显示或属于其他接口，空行不能证明无默认路由。');
 r.notes.push('地址记录不是设备数；隐藏地址、MAC、网卡名和域名。');
 r.next='核对 WiFi/网线、实际使用的接口、DHCP/静态地址和默认路由；若多设备同时异常可核查路由器或运营商。VPN/虚拟网卡应单独核对。';
 return r;
}
function analyzeRoute(lines){
 const r=base('route');let hops=[],mtr=[],seen=false;
 for(const line of lines){
  if(/\bLoss%\s+Snt\s+Last\s+Avg\s+Best\s+Wrst\s+StDev/i.test(line)){seen=true;continue;}
  const m=/^(\d{1,3})\.\|--\s+\S+\s+(\d+(?:\.\d+)?)%\s+(\d+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*$/.exec(line);
  if(m&&seen&&+m[1]>0&&+m[2]<=100&&+m[3]>0&&[4,5,6,7,8].every(i=>nms(m[i]))&&+m[6]<=+m[5]&&+m[5]<=+m[7]){mtr.push({hop:+m[1],loss:+m[2],sent:+m[3],avg:+m[5]});continue;}
  const h=/^(\d{1,3})\s+(.*)$/.exec(line);
  if(!h||+h[1]<1||+h[1]>255)continue;
  const body=h[2],samples=[...body.matchAll(/(?:<\s*)?(\d+(?:\.\d+)?)\s*ms\b/gi)];const stars=(body.match(/\*/g)||[]).length;
  if(!samples.length&&!stars)continue;
  const times=samples.map(a=>+a[1]).filter(x=>Number.isFinite(x)&&x>=0);hops.push({hop:+h[1],responses:times.length,stars,avg:times.length?times.reduce((a,b)=>a+b,0)/times.length:null});
 }
 if(!hops.length&&!mtr.length)return insufficient('route','仅支持标准 tracert/traceroute 跳号、响应时间或 MTR 列表报告；其余格式暂不判断。');
 if(mtr.length){add(r,'MTR 识别跳数',mtr.length);for(const q of mtr.slice(0,20))add(r,'第 '+q.hop+' 跳',q.loss+'% 未收到 / '+q.sent+' 次 / 平均 '+rounded(q.avg)+' ms');if(mtr.length>20)r.notes.push('仅展示前 20 条 MTR 记录。');}
 if(hops.length){add(r,'Traceroute 跳号行数',hops.length);for(const q of hops.slice(0,20))add(r,'第 '+q.hop+' 跳',q.responses+' 个 RTT 值 / '+q.stars+' 个星号'+(q.avg===null?'':' / 显示值平均 '+rounded(q.avg)+' ms'));if(hops.length>20)r.notes.push('仅展示前 20 条跳号记录。');r.notes.push('含 <1ms 等符号时仅按日志中的上界显示近似平均，而非精确 RTT。');}
 r.notes.push('中间节点可能不回应探测、限流或走不对称路径；单跳高丢包不等于实际转发丢包。未知最后一跳是否目标。');
 r.next='关注多个采样中持续出现在后续节点的异常，同时结合终点应用测试；不从单个星号或跳数确定故障归属。';
 return r;
}
function analyzePort(lines){
 const r=base('port');let results=[],ports=[];
 for(const l of lines){
  let m;
  if((m=/^TcpTestSucceeded\s*:\s*(True|False)\s*$/i.exec(l)))results.push(m[1].toLowerCase()==='true'?'日志显示 TCP 建连成功':'日志显示 TCP 建连未成功');
  if((m=/^RemotePort\s*:\s*(\d{1,5})\s*$/i.exec(l))&&+m[1]>=1&&+m[1]<=65535)ports.push(+m[1]);
  if(/^(?:Connection to .* port \d+ \[tcp\/[^\]]+\] succeeded!|Connection to .* \d+ port \[tcp\/[^\]]+\] succeeded!)\s*$/i.test(l))results.push('日志显示 TCP 建连成功');
  if(/^nc:\s*connect to .*failed:\s*Connection refused/i.test(l))results.push('连接被拒绝');
  if(/^nc:\s*connect to .*failed:\s*(?:Connection timed out|Operation timed out)/i.test(l))results.push('连接超时');
 }
 if(!results.length)return insufficient('port','未识别 Test-NetConnection 的 TcpTestSucceeded 或 nc 的明确结果。');
 add(r,'检测记录',[...new Set(results)].join('；'));if(ports.length)add(r,'日志目标端口',[...new Set(ports)].join('、'));
 if(new Set(results).size>1){r.confidence='多段结果';r.notes.push('结果有差异，可能为多次或不同目标，需在来源中核实。');}
 r.notes.push('连接被拒绝、超时和应用故障不是同义；开放 TCP 端口不证明具体服务、信任或业务可用。');
 r.next='检查实际服务监听地址、访问控制与目标应用自身的握手；不要据此推断所有端口的状态。';
 return r;
}
function analyzeLocal(lines){
 const r=base('local');let defaults=0,udp=0,mtus=[],firewall=[],udpHeader=false,mtuHeader=false,fwHeader=false,ssHeader=false,knownRoute=false,knownNft=false;
 for(const line of lines){
  let m;
  if(/^default(?: via| dev| proto| scope)|^0\.0\.0\.0\s+0\.0\.0\.0\s+|^gateway:\s+\S/i.test(line)){defaults++;knownRoute=true;}
  if(/^\s*IPv4 Route Table|^Active Routes:|^route to:\s*default|^Destination\s+Gateway|^Kernel IP routing table/i.test(line))knownRoute=true;
  if(/^LocalAddress\s+LocalPort/i.test(line)){udpHeader=true;continue;}
  if(/^State\s+Recv-Q\s+Send-Q\s+Local Address/i.test(line)){ssHeader=true;continue;}
  if(udpHeader&&/^\S+\s+\d{1,5}\s*$/.test(line)){const p=+line.split(/\s+/).at(-1);if(p<=65535)udp++;}
  if(ssHeader&&/^UNCONN\s+\d+\s+\d+\s+/i.test(line))udp++;
  if(/^udp\d?\s+\d+\s+\d+\s+/i.test(line))udp++;
  if(/^ifIndex\s+AddressFamily\s+NlMtu/i.test(line)){mtuHeader=true;continue;}
  if(mtuHeader&&(m=/^\d+\s+IPv[46]\s+(\d{2,6})\s+/i.exec(line))&&+m[1]>=68&&+m[1]<=65535)mtus.push(+m[1]);
  if(/^Name\s+Enabled\s+DefaultInboundAction/i.test(line)){fwHeader=true;continue;}
  if(fwHeader&&(m=/^(Domain|Private|Public)\s+(True|False)\s+(NotConfigured|Allow|Block)\s+(NotConfigured|Allow|Block)\s*$/i.exec(line)))firewall.push(m[1]+' '+m[2]+' / '+m[3]+' / '+m[4]);
  if(/^Firewall is (?:enabled|disabled)(?:\b|\.)/i.test(line))firewall.push(/enabled/i.test(line)?'应用防火墙启用':'应用防火墙未启用');
  if(/^table\s+(?:inet|ip|ip6|arp|bridge|netdev)\s+\S+\s*\{/i.test(line))knownNft=true;
 }
 if(knownRoute||defaults)add(r,'可识别默认路由条目',defaults+'（未展示网关）');
 if(udpHeader||ssHeader||udp)add(r,'可识别本地 UDP 套接字条目',udp);
 if(mtus.length)add(r,'可识别接口 MTU 范围',Math.min(...mtus)+'～'+Math.max(...mtus)+' B');
 if(firewall.length)add(r,'防火墙状态字段（启用 / 默认入站 / 默认出站）',firewall.slice(0,3).join('；'));
 if(knownNft)add(r,'nftables 文本','识别到表声明；未判断规则是否放行或生效');
 if(!r.metrics.length)return insufficient('local','未识别默认路由、UDP 套接字、接口 MTU 或防火墙状态；不据此判定配置异常。');
 r.notes.push('本地状态仅为命令执行时的片段，未检查目标远端、全部路由、运行中防火墙策略或 VPN；UDP 没有 TCP 式建连成功判据。');
 r.next='结合活动接口、路由器/DHCP、VPN 及代理路径确认实际出口。核对授权的具体应用日志和访问策略，不关闭防火墙或自动修改网络配置。';
 return r;
}
function recognize(lines,raw){
 const hits=[];
 if(/(?:;;\s*->>HEADER<<-|^;;\s*(?:ANSWER SECTION|communications error)|^Resolve-DnsName\s*:|^FullyQualifiedErrorId\s*:.*DNS_ERROR|^Name\s+Type\s+TTL\s+Section|^Type\s*:\s*(?:A|AAAA|CNAME|MX|TXT|NS|SOA|PTR)\s*$|^DNS request timed out)/im.test(raw))hits.push('dns');
 if(/(?:^HTTP\/\d|\bNETDIAG_HTTP=|^curl:\s*\(\d+\))/im.test(raw))hits.push('http');
 else if(/(?:SSL certificate verify ok|SSL certificate problem:|SSL connection using|^Verify return code:)/im.test(raw))hits.push('tls');
 const resolver=/^(?:Server|服务器|伺服器)\s*[:：]/im.test(raw),answerAddress=/^(?:Address(?:es)?|地址)\s*[:：]\s*[\da-f:.]+(?:#\d+)?\s*$/im.test(raw),answerName=/^(?:Name|名称|名字)\s*[:：]|^(?:Non-authoritative answer|非权威应答|非权威回答)\s*[:：]/im.test(raw);
 if(!hits.includes('dns')&&resolver&&answerAddress&&(!hits.some(k=>k==='http'||k==='tls')||answerName))hits.push('dns');
 if(/(?:^Windows IP Configuration|^Windows IP 配置|^\s*IPv4\s*(?:Address|地址)[ .．…]*[:：]|^\s*inet\s+(?:addr:)?\d+\.|^\s*inet6\s+)/im.test(raw))hits.push('ip');
 if(/(?:Packets\s*[:：]\s*Sent\s*=|数据包\s*[:：]\s*已发送\s*=|^\s*\d+\s+packets transmitted,|(?:rtt|round-trip)\s+min\/avg\/max)/im.test(raw))hits.push('ping');
 if(/(?:\bLoss%\s+Snt\s+Last\s+Avg\s+Best\s+Wrst\s+StDev|^traceroute to|^Tracing route to|^通过最多\s*\d+\s*个跃点|^\s*\d{1,3}\s+(?:<?\s*[\d.]+\s*ms\b|\*))/im.test(raw))hits.push('route');
 if(/(?:^default via\s+|^\s*0\.0\.0\.0\s+0\.0\.0\.0\s+|^\s*gateway:\s+|^\s*ifIndex\s+AddressFamily\s+NlMtu|^\s*LocalAddress\s+LocalPort|^State\s+Recv-Q\s+Send-Q\s+Local Address|^\s*udp\d?\s+\d+\s+\d+|^\s*Name\s+Enabled\s+DefaultInboundAction|^Firewall is enabled|^Firewall is disabled)/im.test(raw))hits.push('local');
 if(/(?:^TcpTestSucceeded\s*:\s*(?:True|False)|^nc:\s*connect to|^Connection to .*succeeded!)/im.test(raw))hits.push('port');
 return hits;
}
const parsedResults=new WeakSet();
function parseEvidence(raw,kind='auto'){
 raw=String(raw??'');
 if(raw.length>MAX)return insufficient(kind==='auto'?'http':kind,'输入超过 '+MAX.toLocaleString()+' 字符。');
 if(/-----BEGIN (?:[A-Z ]*PRIVATE KEY|ENCRYPTED PRIVATE KEY)-----/.test(raw))return insufficient(kind==='auto'?'tls':kind,'检测到疑似私钥，请删除后再分析。');
 const lines=raw.replace(/\r/g,'').split('\n').map(x=>x.trim());
 if(lines.length>MAXLINES)return insufficient(kind==='auto'?'http':kind,'日志超过 '+MAXLINES+' 行，请按单次命令拆分。');
 if(!raw.trim())return insufficient(kind==='auto'?'http':kind,'请先输入一项命令的实际输出。');
 if(kind==='auto'){const hits=recognize(lines,raw);if(hits.length!==1)return insufficient('http','无法可靠自动识别单一类型；请选择明确类型或拆分混合输出。');kind=hits[0];}
 if(kind==='dns')return analyzeDNS(lines,raw);
 if(kind==='http'||kind==='tls')return analyzeHTTP(lines,raw,kind==='tls');
 if(kind==='ping')return analyzePing(lines);
 if(kind==='ip')return analyzeIP(lines);
 if(kind==='route')return analyzeRoute(lines);
 if(kind==='port')return analyzePort(lines);
 if(kind==='local')return analyzeLocal(lines);
 return insufficient('http','不支持该证据类型。');
}
// Reports only use our parser output, not original inputs. No target, DNS answers,
// header values, raw lines, certificates, identifiers, or environment metadata.
function analyzeEvidence(raw,kind='auto'){
 const r=parseEvidence(raw,kind);
 if(Object.values(samples).includes(String(raw).trim())){r.notes.unshift('合成示例，不是真实测量。');r.confidence='合成示例 · '+r.confidence;}
 r.metrics.forEach(Object.freeze);Object.freeze(r.metrics);Object.freeze(r.notes);Object.freeze(r);
 parsedResults.add(r);return r;
}
function report(items,now=new Date()){
 const entries=(Array.isArray(items)?items:[]).filter(x=>parsedResults.has(x)).slice(0,MAXITEMS);
 const ts=now instanceof Date&&!Number.isNaN(+now)?now.toISOString():new Date().toISOString();
 const parts=['IT智汇 · 本地网络诊断报告（脱敏）','报告生成 UTC：'+ts,'数据来源：用户粘贴的命令文本（或明确标注的合成示例）；网页未进行联网检测。','报告只含规则识别的类别、计数、有限量值和建议；不含原始地址/域名/头部/命令。',''];
 for(let i=0;i<entries.length;i++){
  const r=entries[i];parts.push('【证据 '+(i+1)+'】'+r.label+' · '+r.confidence);
  for(const [a,b] of r.metrics)parts.push(a+'：'+b);
  for(const s of r.notes)parts.push('说明：'+s);
  if(r.next)parts.push('下一步：'+r.next);parts.push('');
 }
 parts.push('不能仅凭这些记录确定故障责任、持续性能或目标实时状态。');return parts.join('\n');
}
const samples={
 dns:';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 1234\n;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1\n;; ANSWER SECTION:\nexample.com. 180 IN CNAME docs.example.net.\ndocs.example.net. 300 IN A 192.0.2.45\n;; Query time: 27 msec\n;; SERVER: 192.0.2.53#53',
 http:'HTTP/2 302\nlocation: https://example.net/redirect?private=DEMO\ncontent-length: 0\nNETDIAG_HTTP=302 NETDIAG_DNS=0.021 NETDIAG_CONNECT=0.065 NETDIAG_TLS=0.135 NETDIAG_FIRST=0.202 NETDIAG_TOTAL=0.240 NETDIAG_BYTES=0 NETDIAG_SSLVERIFY=0',
 tls:'* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384\n* SSL certificate verify ok.\nNETDIAG_HTTP=200 NETDIAG_DNS=0.010 NETDIAG_CONNECT=0.040 NETDIAG_TLS=0.100 NETDIAG_FIRST=0.160 NETDIAG_TOTAL=0.180 NETDIAG_BYTES=54 NETDIAG_SSLVERIFY=0',
 ip:'2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 192.0.2.10/24 brd 192.0.2.255 scope global eth0\n    inet6 2001:db8::1/64 scope global',
 ping:'4 packets transmitted, 3 received, 25% packet loss, time 3000ms\nrtt min/avg/max/mdev = 7.2/105.4/303.0/55.1 ms',
 route:'HOST: demo.example Loss% Snt Last Avg Best Wrst StDev\n  1.|-- 192.0.2.1 0.0% 10 1.5 2.0 1.1 4.0 0.5\n  2.|-- 198.51.100.1 20.0% 10 25.0 30.1 15.0 55.0 5.2\n  3.|-- 203.0.113.1 0.0% 10 21.0 25.0 20.0 36.0 2.0',
 port:'ComputerName : example.com\nRemoteAddress : 192.0.2.10\nRemotePort : 443\nTcpTestSucceeded : False',
 local:'default via 192.0.2.1 dev eth0 proto dhcp metric 100\n192.0.2.0/24 dev eth0 proto kernel scope link'
};
function mount(host){
 if(!host||!host.ownerDocument)throw new TypeError('需要有效工作台节点');
 const doc=host.ownerDocument;
 host.replaceChildren();const listeners=[],items=[];
 let active=true;
 const el=(tag,txt,cls)=>{const n=doc.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
 const append=(parent,...nodes)=>{parent.append(...nodes);return parent;};
 const field=(label,node)=>{const l=el('label',null,'ln-field');append(l,el('span',label),node);return l;};
 const opt=(values,selected)=>{const s=el('select');for(const [v,t] of Object.entries(values)){const o=el('option',t);o.value=v;s.append(o);}s.value=selected;return s;};
 const input=(id,type,value)=>{const a=el('input');a.id=id;a.type=type;a.value=value;a.autocomplete='off';a.spellcheck=false;return a;};
 const button=(txt,cls='ln-primary')=>{const b=el('button',txt,cls);b.type='button';return b;};
 const listen=(n,type,fn)=>{n.addEventListener(type,fn);listeners.push([n,type,fn]);};
 const head=el('div',null,'ln-workhead');append(head,el('small','证据工作台 · LOCAL'),el('h3','专业网络诊断'),el('p','选择目标与用途 → 在自己有权限的终端运行只读命令 → 粘贴实际输出 → 形成脱敏证据报告。网页不联网、不执行命令。'));
 const fields=el('div',null,'ln-fields');
 const os=opt(osNames,'win'),purpose=opt(purposeNames,'dns'),target=input('ln-pro-diag-target','text','example.com'),port=input('ln-pro-diag-port','number','443'),rr=opt(Object.fromEntries(records.map(k=>[k,k])),'A'),scheme=opt({https:'HTTPS',http:'HTTP'},'https'),path=input('ln-pro-diag-path','text','/');
 target.maxLength=253;path.maxLength=250;port.min='1';port.max='65535';
 os.id='ln-pro-diag-os';purpose.id='ln-pro-diag-purpose';rr.id='ln-pro-diag-rr';scheme.id='ln-pro-diag-scheme';
 const targetField=field('单个目标（仅限获授权）',target),portField=field('端口',port),rrField=field('DNS 记录类型',rr),schemeField=field('HTTP 协议',scheme),pathField=field('HTTP / API 路径（不含参数或凭据）',path);
 append(fields,field('命令环境',os),field('排查用途',purpose),targetField,portField,rrField,schemeField,pathField);
 const cmdOut=el('section',null,'ln-answer'),cmdPre=el('pre',null,'ln-command'),cmdCode=el('code'),cmdHint=el('p',null,'ln-hint'),copyCmd=button('复制只读命令','ln-copy'),cmdStatus=el('p','','ln-status');
 cmdStatus.setAttribute('role','status');cmdPre.append(cmdCode);
 append(cmdOut,append(el('div',null,'ln-answer-head'),el('b','命令预览 · 不自动执行'),copyCmd),cmdPre,cmdHint,cmdStatus);
 function update(){
  targetField.hidden=['ip','gateway','mtu','udp','firewall'].includes(purpose.value);portField.hidden=!['port','http','tls','proxy'].includes(purpose.value);
  rrField.hidden=purpose.value!=='dns';schemeField.hidden=purpose.value!=='http';pathField.hidden=!['http','tls','proxy'].includes(purpose.value);
  cmdStatus.textContent='';try{const c=command(os.value,purpose.value,target.value,port.value,rr.value,scheme.value,path.value);cmdCode.textContent=c.text;cmdHint.textContent=c.hint;copyCmd.disabled=false;}
  catch(e){cmdCode.textContent='';cmdHint.textContent=e.message;copyCmd.disabled=true;}
 }
 for(const n of [os,purpose,target,port,rr,scheme,path])listen(n,'input',update);
 const evidenceHead=el('div',null,'ln-workhead');append(evidenceHead,el('h3','导入真实命令输出'),el('p','支持 DNS、curl/HTTP/TLS、IP 配置、Ping、Traceroute/MTR、单端口及有限本地路由/UDP/防火墙输出。不要粘贴私钥、登录信息或整份敏感日志；结果默认脱敏。'));
 const kind=opt(families,'auto');kind.id='ln-pro-diag-kind';
 const raw=el('textarea');raw.id='ln-pro-diag-log';raw.rows=8;raw.maxLength=MAX;raw.autocomplete='off';raw.spellcheck=false;raw.placeholder='粘贴实际的一次命令输出（仅本机内存，最多 64,000 字符 / 1,200 行）';
 const addBtn=button('分析并加入证据'),exampleBtn=button('载入合成示例','ln-example'),clearRaw=button('清空输入','ln-example');
 const logStatus=el('p','','ln-status');logStatus.setAttribute('role','status');
 const list=el('div',null,'ln-pro-evidence-list'),count=el('strong','0 / '+MAXITEMS+' 项'),toPrompt=button('生成排障提示词','ln-example'),copyReport=button('复制脱敏报告','ln-primary'),download=button('下载 TXT 报告','ln-example'),clearAll=button('清空全部证据','ln-example'),reportStatus=el('p','','ln-status');reportStatus.setAttribute('role','status');
 const results=el('section',null,'ln-answer');append(results,append(el('div',null,'ln-answer-head'),el('b','已收集证据（不保存原文）'),count),list,append(el('div',null,'ln-actions'),copyReport,toPrompt,download,clearAll),reportStatus);
 function draw(){
  list.replaceChildren();count.textContent=items.length+' / '+MAXITEMS+' 项';toPrompt.disabled=copyReport.disabled=download.disabled=clearAll.disabled=!items.length;
  if(!items.length){list.append(el('p','暂未添加证据。请先粘贴实际日志或试用标注示例。','ln-hint'));return;}
  items.forEach((r,i)=>{
   const section=el('section',null,'ln-pro-evidence-item'),del=button('移除 '+(i+1),'ln-example'),title=append(el('div',null,'ln-answer-head'),el('b','证据 '+(i+1)+' · '+r.label+' · '+r.confidence),del);
   del.dataset.evidenceIndex=String(i);
   const dl=el('dl',null,'ln-list');for(const pair of r.metrics)dl.append(append(el('div'),el('dt',pair[0]),el('dd',pair[1])));
   const ul=el('ul',null,'ln-notes');for(const note of r.notes)ul.append(el('li',note));
   append(section,title,dl,ul,el('p','下一步：'+r.next,'ln-hint'));list.append(section);
  });
 }
 async function copy(value,feedback){
  try{const nav=doc.defaultView.navigator;need(nav.clipboard&&typeof nav.clipboard.writeText==='function','clipboard');await nav.clipboard.writeText(value);if(active)feedback.textContent='已复制。';}
  catch(e){if(!active)return;feedback.textContent='浏览器未允许自动复制，请手动选中预览文本。';const w=doc.defaultView;if(feedback===cmdStatus&&w.getSelection){const s=w.getSelection(),range=doc.createRange();range.selectNodeContents(cmdCode);s.removeAllRanges();s.addRange(range);}else feedback.textContent='浏览器未允许自动复制，可使用下载 TXT 报告。';}
 }
 listen(list,'click',e=>{const b=e.target.closest('button[data-evidence-index]');if(!b||!list.contains(b))return;const i=+b.dataset.evidenceIndex;if(Number.isInteger(i)&&i>=0&&i<items.length){items.splice(i,1);draw();reportStatus.textContent='证据已移除。';}});
 listen(copyCmd,'click',()=>copy(cmdCode.textContent,cmdStatus));
 listen(addBtn,'click',()=>{
  if(items.length>=MAXITEMS){logStatus.textContent='证据已满，请移除旧记录。';return;}
  if(!raw.value.trim()){logStatus.textContent='先输入一项日志。';return;}
  const r=analyzeEvidence(raw.value,kind.value);items.push(r);raw.value='';draw();logStatus.textContent='已处理一项；原文已从输入框清除，报告仅保留脱敏结果。';
 });
 listen(exampleBtn,'click',()=>{const k=kind.value==='auto'?'dns':kind.value;kind.value=k;raw.value=samples[k]||samples.dns;logStatus.textContent='已载入合成示例，不是真实测量；示例记录不计入真实网络结论。';});
 listen(clearRaw,'click',()=>{raw.value='';logStatus.textContent='输入已清空。';raw.focus();});
 listen(toPrompt,'click',()=>{
  if(!items.length||!doc.defaultView.confirm('将脱敏报告带入本页的网络排障模板？只使用分析摘要，不带入日志原文。请在复制前复核内容。'))return;
  host.dispatchEvent(new doc.defaultView.CustomEvent('iti:network-prompt',{bubbles:true,detail:report(items)}));
 });
 listen(copyReport,'click',()=>copy(report(items),reportStatus));
 listen(download,'click',()=>{
  const w=doc.defaultView,u=w.URL.createObjectURL(new w.Blob([report(items)],{type:'text/plain;charset=utf-8'})),a=el('a');a.href=u;a.download='IT智汇-网络诊断-脱敏报告.txt';host.append(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(u),1000);reportStatus.textContent='已请求保存本地 TXT 文件。';
 });
 listen(clearAll,'click',()=>{items.splice(0);raw.value='';draw();reportStatus.textContent='证据与原始输入已清空。';});
 const sourceDetails=el('details',null,'ln-hint');sourceDetails.append(el('summary','官方文档与检测口径（可复制文本）'));
 const reference=el('pre',Object.values(sources).join('\n'),'ln-command');sourceDetails.append(reference);
 const copySources=button('复制官方文档地址','ln-copy');sourceDetails.append(copySources);listen(copySources,'click',()=>copy(reference.textContent,reportStatus));
 append(host,head,fields,cmdOut,evidenceHead,field('日志类型',kind),field('原始日志输入（仅本机）',raw),append(el('div',null,'ln-actions'),addBtn,exampleBtn,clearRaw),logStatus,results,sourceDetails);
 const q=new URLSearchParams(doc.defaultView.location.search),preset=q.get("kind");
 if(q.get("open")==="proDiag"&&["route","port","http","tls"].includes(preset)){
  purpose.value=preset;kind.value=preset;
  if(preset==="port"&&/^[1-9]\\d{0,4}$/.test(q.get("port"))&&+q.get("port")<65536)port.value=q.get("port");
 }
 const next=el('div',null,'tool-paths');
 for(const [href,title] of [['/tools/timeline','合并日志写复盘'],['/tools/log-redact','分享前脱敏'],['/learn?section=workshop&item=nginx','练习 Nginx 502 排障']]){
   const a=el('a',title);a.href=href;a.target='_blank';a.rel='noopener';next.append(a);
 }
 host.append(next);
 update();draw();return()=>{active=false;listeners.forEach(([n,t,f])=>n.removeEventListener(t,f));items.splice(0);raw.value='';host.replaceChildren();};
}
const api={mount,command,validateHost,validatePort,analyzeEvidence,report,samples,sources};
if(typeof module==='object'&&module.exports)module.exports=api;
if(root)root.ITINetProDiag=Object.freeze(api);
})(typeof window==='object'?window:null);
