/* IT智汇 · 离线网络工具箱。无需第三方脚本；输入仅存于当前页面。 */
(function (root) {
  'use strict';
  const fail = m => { throw new Error(m); };
  const clean = (s, max=180) => {
    s = String(s ?? '').trim();
    if (s.length > max) fail('输入太长，请检查是否多粘贴了内容。');
    return s;
  };
  const pow = n => 1n << BigInt(n);
  const full = n => pow(n) - 1n;
  function v4(s) {
    const p = s.split('.');
    if (p.length !== 4 || !p.every(x => /^(0|[1-9]\d{0,2})$/.test(x) && +x <= 255))
      fail('IPv4 请写成 4 组 0～255 的十进制数，不要加前导零。');
    return p.reduce((v,x) => (v << 8n) + BigInt(x), 0n);
  }
  function v6(s) {
    if (s.includes('%')) fail('请先去掉接口标识（如 %eth0），这里只计算地址本身。');
    if (s.includes('.')) {
      const idx = s.lastIndexOf(':');
      if (idx < 0) fail('IPv6 格式不正确。');
      const tail = v4(s.slice(idx + 1));
      s = s.slice(0, idx + 1) + (tail >> 16n).toString(16) + ':' + (tail & 65535n).toString(16);
    }
    const sides = s.toLowerCase().split('::'), groups = x => x ? x.split(':') : [];
    if (sides.length > 2) fail('IPv6 地址最多只能有一个双冒号 ::。');
    const a = groups(sides[0]), b = groups(sides[1]);
    const missing = 8 - a.length - b.length;
    if ((sides.length === 1 && missing !== 0) || (sides.length === 2 && missing < 1) ||
        !a.concat(b).every(x => /^[\da-f]{1,4}$/.test(x))) fail('IPv6 需由八组十六进制数组成；可用 :: 省略连续的零组。');
    return a.concat(Array(missing).fill('0'), b).reduce((v,x) => (v << 16n) + BigInt('0x' + x), 0n);
  }
  function fmt4(n) { return [24,16,8,0].map(s => String((n >> BigInt(s)) & 255n)).join('.'); }
  function fmt6(n, expand=false) {
    const all = n.toString(16).padStart(32,'0').match(/.{4}/g);
    if (expand) return all.join(':');
    if (n >> 32n === 65535n) return '::ffff:' + fmt4(n & full(32));
    const g = all.map(x => parseInt(x,16).toString(16));
    let start=-1, span=1;
    for (let i=0; i<8;) {
      if (g[i] !== '0') { i++; continue; }
      let j=i+1; while (g[j]==='0') j++;
      if (j-i>span) { start=i; span=j-i; } i=j;
    }
    return start<0 ? g.join(':') : g.slice(0,start).join(':')+'::'+g.slice(start+span).join(':');
  }
  const fmt = (n,w) => w === 32 ? fmt4(n) : fmt6(n);
  function prefix(s,w) {
    s = clean(s);
    if (s.includes('.') && w === 32) {
      const bits = v4(s).toString(2).padStart(32,'0');
      if (!/^1*0*$/.test(bits)) fail('子网掩码必须是连续的 1 后接连续的 0，例如 255.255.255.192。');
      return bits.indexOf('0') < 0 ? 32 : bits.indexOf('0');
    }
    if (!/^(0|[1-9]\d{0,2})$/.test(s) || +s>w) fail('前缀长度应是 0～' + w + ' 的整数。');
    return +s;
  }
  function network(s) {
    s = clean(s);
    if (!s) fail('请先输入一个 IPv4 或 IPv6 地址。');
    const items = s.includes('/') ? s.split('/').map(x=>x.trim()) : s.split(/\s+/);
    if (items.length>2 || (items.length===2 && !items[1])) fail('每个地址只能带一个前缀或掩码，例如 192.168.1.20/24。');
    const w = items[0].includes(':') ? 128 : 32, n = w===32 ? v4(items[0]) : v6(items[0]);
    const p = items.length===2 ? prefix(items[1],w) : w;
    const wild = full(w-p), mask=full(w)^wild, lo = n & mask;
    return {w,n,p,mask,wild,lo,hi:lo+wild,count:wild+1n};
  }
  const cidr = a => fmt(a.lo,a.w)+'/'+a.p;
  const specials = [
    ['0.0.0.0/32','未指定地址'],['255.255.255.255/32','受限广播地址'],['0.0.0.0/8','本网络特殊地址'],
    ['10.0.0.0/8','私有地址'],['172.16.0.0/12','私有地址'],['192.168.0.0/16','私有地址'],
    ['100.64.0.0/10','运营商共享地址（非 RFC 1918 私网）'],['127.0.0.0/8','环回地址'],
    ['169.254.0.0/16','链路本地地址'],['192.0.2.0/24','文档示例地址'],['198.51.100.0/24','文档示例地址'],
    ['203.0.113.0/24','文档示例地址'],['198.18.0.0/15','基准测试地址'],['224.0.0.0/4','组播地址'],['240.0.0.0/4','保留地址'],
    ['::/128','未指定地址'],['::1/128','环回地址'],['::ffff:0:0/96','IPv4 映射地址'],['fc00::/7','唯一本地地址（ULA）'],
    ['fe80::/10','链路本地地址'],['ff00::/8','组播地址'],['2001:db8::/32','文档示例地址'],['3fff::/20','文档示例地址']
  ].map(([s,tag])=>[network(s),tag]);
  function tag(a) { return specials.find(([k])=>a.w===k.w && a.n>=k.lo && a.n<=k.hi)?.[1] || '未命中内置特殊地址表（不代表公网可达）'; }
  const hostInfo = a => a.w!==32 ? null : a.p<31 ?
    {lo:a.lo+1n,hi:a.hi-1n,count:a.count-2n,note:'常规 IPv4 子网，已扣除网络与广播地址。'} :
    {lo:a.lo,hi:a.hi,count:a.count,note:a.p===31?'按 RFC 3021 点对点链路，两端地址都可使用。':'单地址前缀，常用于主机路由。'};
  function plan(a,target,page=0n) {
    const p=prefix(String(target).replace(/^\//,''),a.w);
    if (p<a.p) fail('子前缀不能短于父前缀 /'+a.p+'；数字越大，子网越小。');
    const count=pow(p-a.p), size=pow(a.w-p), pages=(count+7n)/8n;
    page=BigInt(page); if (page<0n) page=0n; if (page>=pages) page=pages-1n;
    const rows=[];
    for(let i=page*8n;i<count && rows.length<8;i++) { const lo=a.lo+i*size; rows.push({i:i+1n,lo,hi:lo+size-1n}); }
    return {p,count,size,pages,page,rows};
  }
  function compare(a,b) {
    if (a.w!==b.w) fail('请选择同一地址族比较，例如两个 IPv4 网段。');
    const left=a.lo<b.lo?a.lo:b.lo,right=a.hi>b.hi?a.hi:b.hi;
    const diff=left^right, zero=diff===0n?0:diff.toString(2).length, p=a.w-zero;
    const lo=(left>>BigInt(zero))<<BigInt(zero),intersectionLo=a.lo>b.lo?a.lo:b.lo, intersectionHi=a.hi<b.hi?a.hi:b.hi;
    const overlap=intersectionHi>=intersectionLo?intersectionHi-intersectionLo+1n:0n,union=a.count+b.count-overlap;
    return {relation:a.lo===b.lo&&a.hi===b.hi?'完全相同':a.lo<=b.lo&&a.hi>=b.hi?'A 包含 B':b.lo<=a.lo&&b.hi>=a.hi?'B 包含 A':'互不重叠',
      cover:fmt(lo,a.w)+'/'+p,extra:pow(zero)-union,overlap};
  }
  function convert(raw,mode) {
    let s=clean(raw),a;
    if(mode==='ip') { if (/[\/\s]/.test(s)) fail('这里仅转换单个地址，请去掉掩码或前缀。'); a=network(s); }
    else {
      let x;
      if(mode==='int') {if(!/^(0|[1-9]\d{0,9})$/.test(s)) fail('请输入无符号十进制整数（0～4294967295）。');x=BigInt(s);}
      else if(mode==='hex') {s=s.replace(/^0x/i,'');if(!/^[0-9a-f]{1,8}$/i.test(s)) fail('请输入 1～8 位十六进制数，可带 0x。');x=BigInt('0x'+s);}
      else if(mode==='bin') {s=s.replace(/^0b/i,'');if(s.includes('.')&&!/^[01]{8}(\.[01]{8}){3}$/.test(s)) fail('分组二进制应为 4 组，每组 8 位。');s=s.replace(/\./g,'');if(!/^[01]{1,32}$/.test(s)) fail('请输入最多 32 位的二进制数。');x=BigInt('0b'+s);}
      else fail('请选择有效的输入格式。');
      if(x>full(32)) fail('数值超过 IPv4 上限 4294967295。');a=network(fmt4(x));
    }
    return a.w===128?{short:fmt6(a.n),long:fmt6(a.n,true)}:{ip:fmt4(a.n),int:String(a.n),hex:'0x'+a.n.toString(16).padStart(8,'0').toUpperCase(),bin:a.n.toString(2).padStart(32,'0').match(/.{8}/g).join('.')};
  }
  // Units are factors in bits per second or bytes. Explicit b/B avoids guessing.
  const speeds={'bit/s':1,'Kbit/s':1e3,'Mbit/s':1e6,'Gbit/s':1e9,'B/s':8,'KB/s':8e3,'MB/s':8e6,'GB/s':8e9,'KiB/s':8192,'MiB/s':8388608,'GiB/s':8589934592};
  const sizes={'B':1,'KB':1e3,'MB':1e6,'GB':1e9,'TB':1e12,'KiB':1024,'MiB':1048576,'GiB':1073741824,'TiB':1099511627776};
  function quantity(s,label,allowZero) {
    s=clean(s,30);
    if (!/^\d{1,15}(\.\d{1,9})?$/.test(s)||(!allowZero&&Number(s)===0)) fail(label+'应是'+(allowZero?'非负数':'大于零的数')+'（最多 15 位整数、9 位小数）。');
    return Number(s);
  }
  function transfer(r,ru,z,zu) {
    if(!Object.hasOwn(speeds,ru)||!Object.hasOwn(sizes,zu)) fail('未知单位。');
    const bits=quantity(r,'带宽',false)*speeds[ru],bytes=quantity(z,'文件大小',true)*sizes[zu];
    return {bits,mb:bits/8e6,mib:bits/8388608,seconds:bytes*8/bits};
  }
  // Common deployments, a deliberately limited subset of the IANA registry.
  const ports=[
    [20,'TCP','FTP 数据','主动模式的数据通道'],[21,'TCP','FTP','文件传输控制连接'],[22,'TCP','SSH','安全远程登录'],
    [25,'TCP','SMTP','邮件服务器之间投递'],[53,'TCP/UDP','DNS','域名解析，支持两种传输协议'],
    [67,'UDP','DHCPv4 服务端','分配 IPv4 网络配置'],[68,'UDP','DHCPv4 客户端','接收 IPv4 网络配置'],
    [69,'UDP','TFTP','简单文件传输'],[80,'TCP','HTTP','网页与接口'],[110,'TCP','POP3','收取电子邮件'],
    [123,'UDP','NTP','网络时间同步'],[143,'TCP','IMAP','同步邮箱'],[161,'UDP','SNMP','设备状态管理'],
    [162,'UDP','SNMP Trap','接收设备通知'],[389,'TCP','LDAP','目录服务'],[443,'TCP/UDP','HTTPS','TCP 常用于 HTTP/1.1、HTTP/2；UDP 常用于 HTTP/3'],
    [445,'TCP','SMB','文件与打印共享'],[465,'TCP','邮件提交（隐式 TLS）','加密提交邮件 · submissions'],
    [514,'UDP','Syslog','发送日志（经典 UDP 方式）'],[587,'TCP','SMTP Submission','客户端提交邮件'],
    [636,'TCP','LDAPS','通过 TLS 访问目录'],[993,'TCP','IMAPS','通过 TLS 同步邮箱'],[995,'TCP','POP3S','通过 TLS 收信'],
    [1433,'TCP','SQL Server','关系型数据库'],[2049,'TCP/UDP','NFS','网络文件系统；NFSv4 常用 TCP'],
    [3306,'TCP','MySQL','数据库连接'],[3389,'TCP/UDP','RDP','远程桌面'],[5432,'TCP','PostgreSQL','数据库连接'],
    [6379,'TCP','Redis','键值数据库'],[8080,'TCP','HTTP 替代端口','常见 Web 服务']
  ];
  const lookup=(text,proto)=>{const q=clean(text,70).toLowerCase();return ports.filter(r=>(proto==='全部'||r[1].split('/').includes(proto))&&
    (/^\d+$/.test(q)?q===String(r[0]):r.join(' ').toLowerCase().includes(q)));};
  const metrics=n=>typeof n==='bigint'?n.toLocaleString('en-US'):String(n);
  const pretty=n=> n!==0&&(Math.abs(n)<0.000001||Math.abs(n)>=1e18)?n.toExponential(5):new Intl.NumberFormat('en-US',{maximumSignificantDigits:9}).format(n);
  function duration(sec) {
    if(sec<60) return pretty(sec)+' 秒';
    const n=Math.ceil(sec);if(n>86400*10000)return pretty(sec/86400)+' 天';
    return [[Math.floor(n/86400),'天'],[Math.floor(n/3600)%24,'小时'],[Math.floor(n/60)%60,'分'],[n%60,'秒']].filter(([v])=>v).map(([v,s])=>v+' '+s).join(' ');
  }
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const categories = [
    ['addr','网段计算','CIDR · 子网掩码','地址 IPv4 IPv6 CIDR 子网计算 IP 网络 广播 范围 二进制 掩码 可用主机 私网 通配符 network'],
    ['plan','子网规划','划分 · 包含关系','子网规划 分割 拆分 划分 地址规划 包含 重叠 范围比较 聚合 超网 CIDR subnet'],
    ['convert','地址转换','进制 · 压缩展开','IPv4 IPv6 地址转换 格式转换 二进制 十六进制 十进制 整数 压缩 展开 hex binary'],
    ['ports','常用端口','服务 · 传输协议','常用端口 速查 服务 协议 TCP UDP DNS HTTP HTTPS SSH RDP 端口号 port '+ports.map(x=>x[0]+' '+x[2]).join(' ')],
    ['speed','带宽换算','速率 · 传输时间','速度 带宽 网速 宽带 换算 下载 上传 耗时 传输时间 文件大小 bit byte MB MiB Mbps Gbps SI IEC speed']
  ];
  // Four diagnostic modes; all evaluation stays in this page. No network probes,
  // OS access, arbitrary command target, persistence, or user-supplied output HTML.
  const addCategories=[
    ['guide','故障排查向导','打不开 · 打开很慢','网站打不开 网页打不开 网站打开慢 断网 连不上 网络不通 网站 网页 网络 无法访问 无法上网 卡顿 转圈 掉线 故障 排查'],
    ['timing','本次网页耗时','本站实际访问 · 不发请求','页面 耗时 加载速度 打开慢 响应 下载 首字节 浏览器 TTFB'],
    ['commands','网络命令助手','Windows · Linux · macOS','网络 命令 系统 终端 DNS IP 查询 ping ipconfig nslookup route'],
    ['logs','网络日志解读','本地规则 · 默认脱敏','网络 日志 命令输出 结果 解析 ipconfig nslookup ping DNS']
  ];
  const addFeatures={
    guide:['先告诉我你遇到了什么','按情况给出下一步，不用懂专业术语。这个向导不自动检测网络。'],
    timing:['这次打开本站，时间花在哪里？','只读当前浏览器已有的文档加载记录，不发请求、不上传，不代表网络测速。'],
    commands:['不知道该用哪条命令？','选择操作系统和用途，复制到自己的终端。只显示命令，不在网页执行。'],
    logs:['读懂你自己电脑的命令结果','粘贴 ipconfig、nslookup 或 ping 的文本输出，按本地规则解读。摘要只含判断和计数，不回显地址、域名、主机名或原始日志。']
  };
  const symptomList=[['','请选择一种情况'],['open','网站打不开'],['slow','网页加载很慢、一直转圈'],['drop','网络时断时续']];
  const scopeList=[['unknown','还没确认'],['single','只影响一个网站'],['many','多个网站都受影响']];
  const otherList=[['unknown','还没试过'],['better','换到另一种网络后恢复 / 明显改善'],['same','两种网络表现相似']];
  function guideAdvice(symptom,scope,other){
    if(!symptomList.slice(1).some(x=>x[0]===symptom)||!scopeList.some(x=>x[0]===scope)||!otherList.some(x=>x[0]===other))return null;
    const steps=[];
    if(scope==='unknown')steps.push(['先分清范围','对比两个平时可访问的网站。只有一个异常与多个异常的排查方向不同。']);
    if(scope==='single')steps.push(['先看是否只有这个站点','用网站完整 HTTPS 地址打开；检查是否有登录、证书或错误页提示。证书报错不要继续访问或输入密码。']);
    if(scope==='many')steps.push(['先检查自己的连接','看系统的 Wi-Fi/网线是否已连接；在同一网络上用另一台设备试一个平时可访问的网站。']);
    if(other==='unknown')steps.push(['尝试另一种网络（可选）','如果方便，切换手机 Wi-Fi 与移动数据，访问同一公开网页作对比；注意流量费用。']);
    if(other==='better')steps.push(['网络路径可能有关','在另一网络明显改善是有用线索，但不能仅凭这一次断定路由器或运营商故障。记录时间、网络类型和错误现象。']);
    if(other==='same')steps.push(['继续缩小范围','不同网络表现相似不等于网站宕机；可比较另一台设备、浏览器，以及页面的明确错误提示。']);
    if(symptom==='open')steps.push(['看域名能否解析','可在命令助手查看 nslookup 用法，或将输出交给日志解读。查询成功也不保证网页可打开。']);
    if(symptom==='slow')steps.push(['区分等待与下载','如果本站已经打开，可查看「本次网页耗时」。如果其它公开站点在部分地区慢，可对比第三方三网拨测。']);
    if(symptom==='drop')steps.push(['记录复现条件','记录断开时段、是否换设备仍发生；可用系统有限次数的 ping 测试作辅助，但回应与否不能单独证明网页状态。']);
    steps.push(['仍未恢复？','不要为了测试关闭防火墙、忽略证书警告或修改路由配置。把现象、错误提示和已尝试方法告诉网站维护者或网络服务商。']);
    steps.push(["怎么确认恢复", "用原设备、原网络再试相同页面，记录时间和结果。仍失败时，向支持人员说明影响范围、换网对比和错误码。请隐去账号、令牌和内网地址。"]);
    return steps;
  }
  // Only use timestamps actually exposed by Navigation Timing. Zero/invalid
  // fields may be unavailable, cached, or connection-reused, not "0ms network".
  function timingStats(entry,origin,path){
    if(!entry||typeof entry.name!=='string')return null;
    let u;try{u=new URL(entry.name);}catch{return null;}
    if(u.origin!==origin)return null;
    const n=k=>typeof entry[k]==='number'&&Number.isFinite(entry[k])&&entry[k]>=0?entry[k]:null;
    const span=(a,b,zeroStart=false)=>{a=n(a);b=n(b);return a!==null&&b!==null&&b>a&&(zeroStart||a>0)?b-a:null;};
    const total=span('startTime','responseEnd',true), first=span('startTime','responseStart',true);
    if(total===null||first===null||first>total)return null;
    const transfer=n('transferSize'), encoded=n('encodedBodySize'), decoded=n('decodedBodySize');
    const cache=transfer===0&&((encoded??0)>0||(decoded??0)>0);
    const worker=(n('workerStart')??0)>0;
    return {samePath:u.pathname===path,back:entry.type==='back_forward',cache,worker,
      total,first,dns:span('domainLookupStart','domainLookupEnd'),connect:span('connectStart','connectEnd'),
      tls:span('secureConnectionStart','connectEnd'),waiting:span('requestStart','responseStart'),
      download:span('responseStart','responseEnd'),transfer,encoded,decoded,
      dom:span('startTime','domContentLoadedEventEnd',true)};
  }
  const sysNames={win:'Windows',linux:'Linux',mac:'macOS'};
  const commandLists={
    win:{config:['ipconfig','查看本机地址与网关；如需详细配置，使用 ipconfig /all（包含更多隐私信息）。'],route:['route print','查看系统路由表，只读取，不更改。'],dns:['nslookup example.com','查询系统默认解析服务器返回的域名结果。'],ping:['ping -n 4 example.com','尝试四次 ICMP 回应；不回应可能是过滤，不能证明网站故障。']},
    linux:{config:['ip addr show','查看网卡和地址。'],route:['ip route show','查看路由及默认网关。'],dns:['nslookup example.com','查询域名；某些发行版未预装此命令。'],ping:['ping -c 4 example.com','尝试四次 ICMP 回应；若系统权限限制或目标不回应，不能据此判定网站故障。']},
    mac:{config:['ifconfig','查看网卡和地址。'],route:['route -n get default','查看默认路由。'],dns:['nslookup example.com','查询域名。'],ping:['ping -c 4 example.com','尝试四次 ICMP 回应；无响应不代表网页访问失败。']}
  };
  const commandUses=[['config','查看本机 IP'],['route','查看路由 / 网关'],['dns','查询域名（DNS）'],['ping','有限次数 Ping']];
  const exampleLogs={
    ip:'Windows IP Configuration\n\nEthernet adapter Ethernet:\n   IPv4 Address. . . . . . . . . . . : 169.254.12.34\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :',
    dns:'Server: resolver.example\nAddress: 192.0.2.53\n\nDNS request timed out.\n    timeout was 2 seconds.\n*** Request to resolver.example timed-out',
    ping:'Ping statistics for 192.0.2.10:\n    Packets: Sent = 4, Received = 3, Lost = 1 (25% loss),'
  };
  function analyzeLog(raw,kind){
    raw=String(raw??'');
    if(raw.length>16000)return {label:'输入太长',notes:['限定 16,000 字符；只复制与问题有关的输出。'],ok:false};
    const lines=raw.replace(/\r/g,'').split('\n').map(x=>x.trim());
    if(lines.length>500)return {label:'输入太长',notes:['一次最多 500 行；可分段解读。'],ok:false};
    if(!raw.trim())return {label:'等待输入',notes:['粘贴一项命令的文字输出，或先试试示例。'],ok:false};
    if(kind==='auto'){
      const matches=[];
      if(lines.some(x=>/^(?:Windows IP (?:Configuration|配置)|Windows IP 配置|IPv4 (?:Address|地址)[ .．…]*[:：])/i.test(x)))matches.push('ip');
      if(lines.some(x=>/^(?:Server|服务器|伺服器)\s*[:：]|^(?:Non-authoritative answer|非权威应答|非权威回答)\s*[:：]|^DNS request timed out\./i.test(x)))matches.push('dns');
      if(lines.some(x=>/^(?:Packets\s*[:：]\s*Sent\s*=|数据包\s*[:：]\s*已发送\s*=|\d+\s+packets transmitted,)/i.test(x)))matches.push('ping');
      if(matches.length!==1)return {label:'暂不能可靠识别',notes:['请选择单项日志类型，并确认粘贴的是命令输出，不是命令本身或混合日志。'],ok:false};
      kind=matches[0];
    }
    if(kind==='ip'){
      const addresses=[];
      for(const line of lines){
        const m=/^(?:IPv4\s*(?:Address|地址))[ .．…]*[:：]\s*(\d{1,3}(?:\.\d{1,3}){3})(?:\s*\([^\r\n]{1,50}\))?\s*$/i.exec(line);
        if(m){try{v4(m[1]);addresses.push(m[1]);}catch{}}
      }
      if(!addresses.length)return {label:'未识别 IPv4 配置',notes:['这是有限的 ipconfig 规则，不代表没有网络或 IPv6。可试 Windows ipconfig 输出或查看命令助手。'],ok:false};
      const local=addresses.filter(x=>x.startsWith('169.254.')).length, notes=['识别到 '+addresses.length+' 条有效 IPv4 地址记录（不等于设备数或网卡数）。'];
      if(local)notes.push('其中 '+local+' 条属于 IPv4 链路本地地址（169.254/16）。可能是未获取到 DHCP 配置，也可能故意使用本地链路；先确认正在用的网卡。');
      if(lines.some(x=>/^(?:Default Gateway|默认网关|預設閘道)[ .．…]*[:：]\s*$/i.test(x)))notes.push('至少一行默认网关字段未在该行显示值；续行可能有值，其它接口也可能有网关，不能断定没有默认路由。');
      notes.push('建议：核对正在使用的网卡、连接状态和系统显示的默认网关；单凭贴出的配置不能判定互联网连通。');
      return {label:'Windows IPv4 配置',notes,ok:true};
    }
    if(kind==='dns'){
      const isHeader=lines.some(x=>/^(?:Server|服务器|伺服器)\s*[:：]|^(?:Non-authoritative answer|非权威应答|非权威回答)\s*[:：]|^DNS request timed out\./i.test(x));
      if(!isHeader)return {label:'未识别 nslookup',notes:['请粘贴完整的一次 nslookup 输出，包含解析服务器与查询结果。'],ok:false};
      let answer=false,server=false;
      let afterName=false, afterError=false;
      const statuses=new Set();
      for(const line of lines){
        if(/^(?:Server|服务器|伺服器)\s*[:：]/i.test(line)){server=true;afterName=false;}
        if(/^(?:Name|名称|名字)\s*[:：]/i.test(line)){afterName=true;afterError=false;}
        if(/^(?:\*{2,3}\s*.*(?:NXDOMAIN|Non-existent domain|找不到)|\*{2,3}\s*.*(?:SERVFAIL|server failed|服务器故障))/i.test(line)){afterError=true;afterName=false;}
        if(/(?:^DNS request timed out\.?$|^DNS 请求超时。?$|^\*{2,3} .* (?:timed-out|timed out|请求超时)\.?$)/i.test(line))statuses.add('超时');
        if(/^\*{2,3}.*(?:NXDOMAIN|Non-existent domain|不存在的域)/i.test(line))statuses.add('名称不存在（NXDOMAIN）');
        if(/^\*{2,3}.*(?:SERVFAIL|server failed|服务器故障)/i.test(line))statuses.add('服务器处理失败（SERVFAIL）');
        if(/^\*{2,3}.*(?:REFUSED|query refused|拒绝查询)/i.test(line))statuses.add('查询被拒绝（REFUSED）');
        const m=/^(?:Address(?:es)?|地址)\s*[:：]\s*([^\s]+)\s*$/i.exec(line);
        if(m&&afterName&&!afterError){try{if(!/[\/\s]/.test(m[1])){network(m[1]);answer=true;}}catch{}}
      }
      const notes=[];
      if(server)notes.push('输出含解析服务器字段；仅凭这个字段不能证明查询成功。');
      if(answer)notes.push('识别到答案段中的地址。本次查询可能得到解析结果，不保证网络服务可达。');
      if(statuses.size)notes.push('识别到查询状态：'+Array.from(statuses).join('、')+'。如果随后出现答案，可能是重试成功；请结合完整日志。');
      if(!answer&&!statuses.size)notes.push('未识别可信的答案或错误状态，不把未知当作失败。');
      notes.push('建议：对照域名拼写及网络状态。DNS 查询与 HTTP 网页是否可访问是两件事。');
      return {label:'DNS 查询记录',notes,ok:true};
    }
    if(kind==='ping'){
      for(const line of lines){
        const m=/^(?:Packets\s*[:：]\s*Sent\s*=|数据包\s*[:：]\s*已发送\s*=)\s*(\d{1,8})[,，]\s*(?:Received|已接收)\s*=\s*(\d{1,8})[,，]\s*(?:Lost|丢失)\s*=\s*(\d{1,8})\b/i.exec(line);
        const u=/^(\d{1,8})\s+packets transmitted,\s*(\d{1,8})\s+(?:packets )?received\b/i.exec(line);
        if(!m&&!u)continue;
        const a=m||u,sent=Number(a[1]),received=Number(a[2]),lost=m?Number(a[3]):sent-received;
        if(sent<=0||received>sent||lost<0||sent!==received+lost)continue;
        return {label:'ICMP 回应统计',ok:true,notes:['发送 '+sent+' 次，收到 '+received+' 次，未收到 '+lost+' 次（'+(100*lost/sent).toFixed(1)+'%）。','这是贴出的本次命令统计；目标也可能限制 ICMP 或丢弃迟来的回应。不能当作 HTTP 网站可用性或宽带测速结论。']};
      }
      return {label:'未识别 Ping 统计',notes:['请复制含发送、接收、丢失数量的末尾统计行。逐条回应、截图或其它格式暂不判断。'],ok:false};
    }
    return {label:'请选择有效类型',notes:['支持 Windows ipconfig、nslookup 和 ping 的部分中英文格式。'],ok:false};
  }
  const addonResult=key=>'<section class="ln-answer ln-addon-answer" data-addon-result="'+key+'" hidden><div class="ln-answer-head"><b>结果 / 说明</b><button type="button" class="ln-copy" data-addon-copy="'+key+'">复制摘要</button></div><div data-addon-body></div><span class="ln-status" role="status"></span></section>';
  function addonPanel(id){
    if(id==='guide')return '<form autocomplete="off" data-addon="guide"><div class="ln-actions"><button type="button" data-walk="open">试一试 · 单个网站打不开</button><button type="button" data-walk="slow">试一试 · 多个网页慢</button></div><p class="ln-hint" data-walk-note hidden>当前为示例，可修改下方选项重新判断。</p><div class="ln-fields ln-diagnostic-fields">'+select('symptom','遇到的问题',symptomList,'')+select('scope','影响范围',scopeList,'unknown')+select('other','换过网络了吗?',otherList,'unknown')+'</div>'+run('给我排查步骤','')+'</form>'+addonResult(id);
    if(id==='timing')return '<p class="ln-hint">显示本浏览器打开本站文档的已有记录。站内切换不重新请求文档；缓存、连接复用、服务工作线程（离线缓存）也会改变记录。</p><div class="ln-actions"><button class="ln-primary" type="button" data-timing>查看本次访问记录</button></div>'+addonResult(id);
    if(id==='commands')return '<div data-command-fields class="ln-fields">'+select('os','操作系统',Object.entries(sysNames),'win')+select('purpose','我想做什么',commandUses,'config')+'</div><p class="ln-hint">只复制、不自动执行。示例域名 example.com 可在你自己的终端改成自己有权测试的目标，不复制陌生命令。Windows 在终端/CMD 粘贴；Linux/macOS 打开终端。</p>'+addonResult(id);
    if(id==='logs')return '<form autocomplete="off" data-addon="logs">'+select('kind','日志类型',[['auto','自动识别'],['ip','Windows ipconfig'],['dns','nslookup'],['ping','ping']],'auto')+'<label class="ln-field ln-log-field"><span>网络命令文本（最多 16,000 字符，500 行）</span><textarea name="log" maxlength="16000" rows="7" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="这里只处理文本；请先移除不想暴露的内容"></textarea></label><p class="ln-hint">不上传、不保存；只显示静态判断与统计，不会复制原始日志。无法识别时明确提示，不猜测。离开工具页面会清空。</p>'+run('本地解读', '<button type="button" class="ln-example" data-log-example="ip">IP 示例</button><button type="button" class="ln-example" data-log-example="dns">DNS 示例</button><button type="button" class="ln-example" data-log-example="ping">Ping 示例</button><button type="button" class="ln-example" data-log-clear>清空</button>')+'</form>'+addonResult(id);
    return '';
  }
  function notesView(title,notes){return summary('本地结果',title)+'<ul class="ln-notes">'+notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';}
  function timingView(t){
    if(!t)return notesView('暂无足够记录',['当前浏览器没有完整、可读取的文档耗时，无法测出本次访问时间。没有请求新资源。']);
    const ms=x=>x===null?'未单独记录（可能缓存或复用）':Math.round(x)+' ms';
    const bytes=x=>x===null?'未提供':x===0?'0 / 未计入传输':Math.round(x).toLocaleString('en-US')+' B';
    const tips=['这是初始文档访问记录，而非整个页面功能就绪时间，更不是 Ping 或宽带实测速率。'];
    if(!t.samePath)tips.push('本工具由站内切换进入；显示的是之前打开本站文档的记录，不能代表本工具的打开时间。');
    if(t.back)tips.push('记录类型是浏览器前进/后退，可能使用既有缓存，不代表首次访问。');
    if(t.cache)tips.push('记录显示传输字节为 0 但正文有大小，可能来自缓存；不能从它计算公网速度。');
    if(t.worker)tips.push('服务工作线程参与了文档加载，可能是本机缓存或经它转发的网络请求。');
    if(t.dns===null||t.connect===null)tips.push('DNS / 建连缺少独立时段，可能由缓存或复用连接导致；不能断言 DNS 时间就是零。');
    if(t.waiting!==null&&t.download!==null&&t.waiting>t.download*2)tips.push('这次文档等待首字节阶段比下载正文长；包含往返、服务器或本地处理，不单指服务器慢。');
    if(t.waiting!==null&&t.download!==null&&t.download>t.waiting*2)tips.push('这次文档记录的正文下载阶段较长；可能涉及网络传输、大小、缓存或浏览器调度。');
    return summary('初始文档到接收结束',ms(t.total))+list([['到收到首字节（从导航开始）',ms(t.first)],['域名解析',ms(t.dns)],['建立连接（含 TLS）',ms(t.connect)],['TLS（已包含在建立连接中）',ms(t.tls)],['请求至收到首字节',ms(t.waiting)],['收到首字节至正文结束',ms(t.download)],['到 DOMContentLoaded',ms(t.dom)],['浏览器记录的传输大小',bytes(t.transfer)],['解码后正文大小',bytes(t.decoded)]])+'<ul class="ln-notes">'+tips.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  }
  const features={
    addr:['哪些地址在同一个网段？','输入主机地址和前缀，读出网络地址、掩码与首尾边界。'],
    plan:['把一个网段分成更小的网段','按相同大小划分，或比较两个网段是否相交。不会枚举全部地址。'],
    convert:['把地址换一种写法','IPv4 可在点分、整数、十六进制、二进制间转换；IPv6 可压缩或展开。'],
    ports:['查端口对应的常见服务','这是本地速查表，不检测端口是否开放，也不识别设备上实际运行的服务。'],
    speed:['这个文件要传多久？','将运营商标注的带宽换成下载速度，再估算传完一个文件所需的时间。']
  };
  function options(list,selected){return list.map(([v,t])=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>').join('');}
  function input(key,label,value,opts=''){return '<label class="ln-field"><span>'+label+'</span><input name="'+key+'" value="'+esc(value)+'" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="180" '+opts+'></label>';}
  function select(key,label,list,chosen){return '<label class="ln-field"><span>'+label+'</span><select name="'+key+'">'+options(list,chosen)+'</select></label>';}
  const example=(action,text)=>'<button type="button" class="ln-example" data-ex="'+action+'">'+text+'</button>';
  const run=(text,ex)=>'<div class="ln-actions"><button class="ln-primary" type="submit">'+text+'</button>'+ex+'</div>';
  const result = key => '<section class="ln-answer" data-result="'+key+'"><div class="ln-answer-head"><b>计算结果</b><button type="button" data-copy="'+key+'" class="ln-copy">复制结果</button></div><div data-body></div><span class="ln-status" role="status"></span></section>';
  const form=(id,inside)=>'<form autocomplete="off" novalidate data-tool="'+id+'">'+inside+'</form>'+result(id);
  function panel(id){
    if(addFeatures[id])return '<div class="ln-workhead"><small>'+esc(addCategories.find(x=>x[0]===id)[2])+'</small><h3>'+addFeatures[id][0]+'</h3><p>'+addFeatures[id][1]+'</p></div>'+addonPanel(id);
    let s='<div class="ln-workhead"><small>'+esc(categories.find(x=>x[0]===id)[2])+'</small><h3>'+features[id][0]+'</h3><p>'+features[id][1]+'</p></div>';
    if(id==='addr')s+=form('addr',input('cidr','IP 地址 / 前缀或掩码','192.168.1.35/27')+
      '<p class="ln-hint">也支持 192.168.1.35 255.255.255.224。不写前缀时按单个地址（/32 或 /128）计算。</p>'+
      run('计算网段',example('addr4','IPv4 示例')+example('addr6','IPv6 示例')));
    if(id==='plan')s+=form('plan','<div class="ln-fields">'+input('parent','父网段','192.168.10.0/24')+input('child','子网前缀长度','27','inputmode="numeric"')+'</div>'+
      run('划分子网',example('plan6','试试 IPv6 划分'))) + '<h4 class="ln-subheading">比较两个网段</h4>'+
      form('relation','<div class="ln-fields">'+input('a','网段或地址 A','192.168.10.0/24')+input('b','网段或地址 B','192.168.10.67')+'</div>'+
      run('比较范围',example('siblings','试试相邻网段')));
    if(id==='convert')s+=form('convert','<div class="ln-fields ln-convert">'+select('format','输入格式',[['ip','IPv4 / IPv6 地址'],['int','IPv4 无符号十进制整数'],['hex','IPv4 十六进制数'],['bin','IPv4 二进制数']],'ip')+
      input('value','要转换的值','192.168.1.1')+'</div>'+run('转换地址',example('conv6','IPv6 示例')+example('convbin','二进制示例')));
    if(id==='ports')s+='<form data-tool="ports" autocomplete="off" novalidate><div class="ln-fields">'+input('query','服务名、说明或完整端口号','','placeholder="例如：DNS、数据库、443"')+
      select('proto','常用传输协议',[['全部','全部协议'],['TCP','TCP'],['UDP','UDP']],'全部')+'</div>'+run('查找服务',example('dns','查 DNS')+example('allports','显示全部'))+
      '</form><div class="ln-ports" data-ports><div role="status" class="ln-portcount"></div><div class="ln-portrows"></div></div>';
    if(id==='speed')s+=form('speed','<div class="ln-fields ln-quantity">'+input('rate','线路带宽','100','inputmode="decimal"')+select('ru','带宽单位',Object.keys(speeds).map(k=>[k,k==='Mbit/s'?'Mbit/s（Mbps）':k]),'Mbit/s')+
      input('size','文件大小','1','inputmode="decimal"')+select('su','文件单位',Object.keys(sizes).map(k=>[k,k]),'GiB')+'</div>'+
      '<p class="ln-hint">小写 b 是比特，大写 B 是字节。1 B = 8 bit；1 MB = 1,000,000 B，1 MiB = 1,048,576 B。</p>'+
      run('换算速度与耗时',example('speed','千兆宽带示例')));
    return s;
  }
  function summary(label,value,note=''){return '<div class="ln-summary"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong>'+(note?'<span>'+esc(note)+'</span>':'')+'</div>';}
  function list(pairs){return '<dl class="ln-list">'+pairs.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';}
  function bitView(a){
    const len=a.w===32?8:16,b=a.mask.toString(2).padStart(a.w,'0');
    return '<details class="ln-bits"><summary>查看二进制掩码（网络位 / 主机位）</summary><p>1 为网络位，0 为主机位。共 '+a.p+' 个网络位、'+(a.w-a.p)+' 个主机位。</p><div>'+Array.from({length:a.w/len},(_,i)=>{
      const sub=b.slice(i*len,(i+1)*len);return '<code><b>'+sub.replace(/0/g,'')+'</b><span>'+sub.replace(/1/g,'')+'</span></code>';
    }).join(' ')+'</div></details>';
  }
  function addrView(a){
    const h=hostInfo(a);
    const rows=[['输入地址',fmt(a.n,a.w)],['地址数量',metrics(a.count)],['地址范围',fmt(a.lo,a.w)+' ～ '+fmt(a.hi,a.w)],['输入地址类型',tag(a)]];
    if(a.w===32){rows.push(['子网掩码',fmt4(a.mask)],['反掩码（通配符）',fmt4(a.wild)],['广播地址',a.p<31?fmt4(a.hi):'不适用'],['主机地址范围',fmt4(h.lo)+(h.lo===h.hi?'':' ～ '+fmt4(h.hi))],['可用主机数（按前缀计算）',metrics(h.count)]);}
    else rows.push(['前缀掩码（十六进制）',fmt6(a.mask)],['广播地址','不适用（IPv6 没有广播地址）']);
    return summary('网络地址 / 前缀',cidr(a),a.w===32?h.note:'IPv6 显示完整地址边界；不把首尾地址作为网络和广播地址扣除。')+list(rows)+
      '<p class="ln-hint">以上是地址空间的数学结果，不代表全部地址都可分配或可达。</p>'+bitView(a);
  }
  function planView(a,p){
    const next=(code,title,off)=>'<button type="button" data-page="'+code+'" aria-label="'+title+'"'+(off?' disabled':'')+'>'+title+'</button>';
    return summary('等长划分',metrics(p.count)+' 个 /'+p.p+' 子网','父网段 '+cidr(a)+'；每个子网含 '+metrics(p.size)+' 个地址。')+
      '<ol class="ln-subnets">'+p.rows.map(r=>'<li><span>#'+metrics(r.i)+'</span><div><b>'+esc(fmt(r.lo,a.w))+'/'+p.p+'</b><small>末地址 '+esc(fmt(r.hi,a.w))+'</small></div></li>').join('')+'</ol>'+
      '<div class="ln-pages"><small>第 '+metrics(p.page+1n)+' / '+metrics(p.pages)+' 页 · 每页最多 8 项</small><div>'+
      next('first','首页',p.page===0n)+next('prev','上一页',p.page===0n)+next('next','下一页',p.page+1n>=p.pages)+next('last','末页',p.page+1n>=p.pages)+'</div></div>';
  }
  const MULTINODE_WEB_TEST_URL='https://www.itdog.cn/http/';
  // Optional, fixed, approved performance-service homepage only. No iframe,
  // auto-requests, query/fragment, user URL, or referrer in the handoff.
  function externalCard(){
    if(!/^https:\/\/[^?#\s]+$/.test(MULTINODE_WEB_TEST_URL))return '';
    return '<aside class="ln-external"><span class="ln-origin ln-origin-external">第三方 <span aria-hidden="true">↗</span></span><h3>全国三网拨测（ITDOG 提供）</h3><p>想知道同一网站在电信、移动、联通访问快不快？打开第三方页面后，手动输入你要测试的网站。检测由 ITDOG 处理，免费次数以对方为准。请勿提交内网或敏感地址。本页不会传递任何输入。</p><a href="'+esc(MULTINODE_WEB_TEST_URL)+'" rel="noopener noreferrer" referrerpolicy="no-referrer" target="_blank">打开全国三网拨测 ↗</a></aside>';
  }
  const proCategories = [
    ['proDiag','诊断报告','命令 → 证据 → 报告','DNS HTTP HTTPS SSL TLS curl dig nslookup Resolve-DnsName ipconfig ip addr ifconfig ping delay 延迟 抖动 丢包 tracert traceroute MTR 路由 Test-NetConnection TCP 单端口 网络 不通 拒绝 超时 证书 日志 命令 网页 状态 重定向 诊断 排障 报告'],
    ['proPlan','批量 IP 规划','VLSM · 批量 · 精确汇总','IP IPv4 IPv6 CIDR VLSM 子网 网段 规划 主机数 变长 掩码 包含 冲突 重叠 聚合 汇总 范围 route 地址 range CSV'],
    ['proRef','协议与工程计算','端口 · HTTP · MTU/MSS/BDP','协议 端口 HTTP 状态码 IANA TCP UDP SCTP 服务 K8s Kubernetes etcd Kafka PostgreSQL MySQL SSH Redis 6443 9092 MTU MSS BDP 带宽 时延 RTT 传输 负载'],
    ['proHar','HTTP 访问记录','HAR · 瀑布 · 慢请求','HTTP HTTPS API HAR 浏览器 Network 瀑布图 请求 耗时 加载 慢 状态码 重定向 资源 分析 隐私 证据']
  ];
  const allCategories=addCategories.concat(categories);
  const fullCategories=proCategories.concat(allCategories);
  const toolById=Object.fromEntries(fullCategories.map(row=>[row[0],row]));
  const proModules={
    proDiag:['ITINetProDiag','/js/docs/local-net-pro-diag.js'],
    proPlan:['ITINetProPlan','/js/docs/local-net-pro-plan.js'],
    proRef:['ITINetProRef','/js/docs/local-net-pro-ref.js'],
    proHar:['ITINetProHar','/js/docs/local-net-pro-har.js']
  };
  const proLoads=new Map();
  // One optional public, exact-hash script per selected professional workspace.
  // No remote fallback, no speculative requests; a slow link has an explicit retry.
  function loadPro(id){
    const [name,path]=proModules[id];
    if(root[name]?.mount)return Promise.resolve(root[name]);
    if(proLoads.has(id))return proLoads.get(id);
    const p=new Promise((resolve,reject)=>{
      const document=root.document, script=document.createElement('script'), meta=root.ITI_RELEASE?.assets?.[path];
      if(root.ITI_RELEASE&&!meta){reject(Error('当前版本缺少工具模块'));return;}
      let finished=false;
      const done=(ok)=>{
        if(finished)return;finished=true;clearTimeout(timer);script.onload=script.onerror=null;
        if(ok&&root[name]?.mount){resolve(root[name]);}else{script.remove();reject(Error('工具模块暂未加载'));}
      };
      const timer=setTimeout(()=>done(false),12000);
      script.src=root.itiAsset?root.itiAsset(path):path;
      if(meta){script.integrity='sha256-'+btoa(String.fromCharCode(...meta.sha256.match(/../g).map(x=>parseInt(x,16))));script.crossOrigin='anonymous';}
      script.onload=()=>done(true);script.onerror=()=>done(false);script.async=true;script.fetchPriority='high';document.head.appendChild(script);
    });
    proLoads.set(id,p);p.catch(()=>{if(proLoads.get(id)===p)proLoads.delete(id);});
    return p;
  }
  const favoriteKey='iti_network_favorites_v1';
  function safeFavoriteIds(input){return Array.isArray(input)?[...new Set(input.filter(x=>typeof x==='string'&&Object.hasOwn(toolById,x)))].slice(0,fullCategories.length):[];}
  const sections=[
    ['排查网络故障','打不开、掉线、丢包',['guide','commands','logs','proDiag']],
    ['计算 IP 和子网','掩码、地址转换、VLSM',['addr','plan','convert','proPlan']],
    ['查端口和协议','服务、HTTP 状态码、带宽',['ports','proRef','speed']],
    ['分析网页速度','本站耗时、HAR 慢请求',['timing','proHar']]
  ];
  const displayNames={ports:'查端口对应的服务',guide:'排查向导',timing:'本站打开耗时',logs:'分析报错日志',commands:'命令助手',proDiag:'诊断报告',proPlan:'批量 IP 规划',proHar:'导入 HAR',proRef:'协议与工程计算'};
  const label=id=>displayNames[id]||toolById[id][1];
  const tabs=sections.map(([title,desc],i)=>'<button type="button" data-family="'+i+'" aria-pressed="false"><b>'+title+'</b><span>'+desc+'</span></button>').join('');
  const buttons=sections.flatMap(([, ,ids])=>ids).map(id=>'<button type="button" '+(proModules[id]?'data-pro-cat':'data-cat')+'="'+id+'" aria-pressed="false">'+label(id)+'</button>').join('');
  function mount(el){
    if(!el || !el.addEventListener)throw new TypeError('需要有效的挂载节点');
    if(typeof el.__lnDispose==='function')el.__lnDispose();
    el.innerHTML='<div class="ln-box ln-engineer ln-task-view">'+
      '<label class="ln-search"><span>找工具</span><input type="search" data-search placeholder="例如 网站打不开、子网掩码、443、HAR" maxlength="70" autocomplete="off"></label>'+
      '<div class="ln-favorites" hidden><b>我的收藏</b><div data-favorite-list></div></div>'+
      '<nav aria-label="按任务选择" class="ln-family">'+tabs+'</nav>'+
      '<div class="ln-current"><b data-section-title>常用工具</b><nav aria-label="可用工具" class="ln-choices">'+buttons+'<button type="button" data-connect hidden>端口连不上？看排查步骤</button></nav>'+
      '<button type="button" data-favorite-toggle aria-pressed="false" hidden>收藏当前工具</button></div>'+
      '<div class="ln-favorite-note" role="status" data-favorite-status></div>'+
      '<p class="ln-nohits" role="status" hidden>未找到工具，试试「打不开」「IP」「端口」或「带宽」。</p><div class="ln-panels"></div>'+
      '<p class="ln-hint ln-local-note">本页只做计算和日志解读，不上传日志，不自动执行命令或探测目标。收藏只记工具名称。</p>'+
      externalCard()+'<details class="ln-foot"><summary>计算依据与数据说明</summary>IANA 服务端口及特殊地址登记表、RFC 3021 / 4291 / 5952。输入和日志在离开页面后清除。</details></div>';
    const box=el.firstElementChild, find=(q,base=box)=>base.querySelector(q), all=(q,base=box)=>Array.from(base.querySelectorAll(q)), listeners=[];
    const listen=(name,fn)=>{box.addEventListener(name,fn);listeners.push([name,fn]);};
    let active='',pager=null,disposed=false,favorites=[],pendingPort=false,pendingNumber=0;
    const proDisposers=new Map();
    try{favorites=safeFavoriteIds(JSON.parse(root.localStorage.getItem(favoriteKey)||'[]'));}catch{}
    const getButton=id=>find('[data-cat="'+id+'"],[data-pro-cat="'+id+'"]');
    const refreshFavorites=()=>{
      try{favorites=safeFavoriteIds(JSON.parse(root.localStorage.getItem(favoriteKey)||'[]'));renderFavorites()}catch{}
    };
    const updatePins=e=>{if(e.key===favoriteKey)refreshFavorites()};
    root.addEventListener("iti:practice-merged",refreshFavorites);
    root.addEventListener("storage",updatePins);
    const favoriteStatus=message=>{find('[data-favorite-status]').textContent=message||'';};
    function renderFavorites(){
      const container=find('[data-favorite-list]');
      container.replaceChildren();
      container.parentElement.hidden=!favorites.length;
      favorites.forEach(id=>{const b=document.createElement('button');b.type='button';b.dataset.favoriteGo=id;b.textContent=label(id);container.appendChild(b);});
      const button=find('[data-favorite-toggle]'), saved=favorites.includes(active);
      button.hidden=!active||find('.ln-panels').hidden;button.disabled=!active;button.setAttribute('aria-pressed',String(saved));
      button.textContent=saved?'★ 已收藏':'☆ 收藏当前工具';
      button.setAttribute('aria-label',(saved?'取消收藏':'收藏')+(toolById[active]?.[1]||'当前工具'));
    }
    function toggleFavorite(){
      if(!toolById[active])return;
      const exists=favorites.includes(active);
      favorites=exists?favorites.filter(id=>id!==active):safeFavoriteIds(favorites.concat(active));
      let kept=true;try{root.localStorage.setItem(favoriteKey,JSON.stringify(favorites));}catch{kept=false;}
      if(kept)root.Account?.learningChanged?.();
      renderFavorites();favoriteStatus(exists?'已取消收藏':kept?(root.Account?.isLoggedIn?.()?'已收藏，随账号同步':'已收藏（本机）'):'浏览器存储受限，本次会话已收藏');
    }
    const familyOf=id=>sections.findIndex(x=>x[2].includes(id));
    function menu(ids,title,group=-1){
      find('[data-section-title]').textContent=title;
      all('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.family)===group)));
      all('[data-cat],[data-pro-cat]').forEach(b=>b.hidden=!ids.includes(b.dataset.cat||b.dataset.proCat));
      find('[data-connect]').hidden=!ids.includes('ports');
      find('.ln-nohits').hidden=true;
      find('.ln-current').hidden=!ids.length;
    }
    function openTool(id,asPort=false){
      if(!Object.hasOwn(toolById,id))return;
      const idx=familyOf(id);
      find('[data-search]').value='';
      find('.ln-external').hidden=idx!==3;
      menu(sections[idx][2],'选择工具',idx);
      pendingPort=asPort;
      show(id);applyPort();
    }
    function applyPort(){
      if(!pendingPort||active!=='proDiag')return;
      const purpose=find('#ln-pro-diag-purpose');
      if(purpose){if(pendingNumber){find('#ln-pro-diag-port').value=pendingNumber;pendingNumber=0}purpose.value='port';purpose.dispatchEvent(new Event('input',{bubbles:true}));pendingPort=false;}
    }
    function mountProfessional(id,section){
      if(disposed||!section.isConnected||section.dataset.proState==='loading'||section.dataset.proState==='ready')return;
      section.dataset.proState='loading';section.replaceChildren();
      const loading=document.createElement('p');loading.setAttribute('role','status');loading.textContent='正在打开工具模块…';section.append(loading);
      loadPro(id).then(mod=>{
        if(disposed||!section.isConnected)return;
        section.replaceChildren();
        const cleanup=mod.mount(section,core);
        if(typeof cleanup==='function')proDisposers.set(id,cleanup);
        section.dataset.proState='ready';applyPort();
        if(id==='proRef'&&!section.dataset.showPorts&&!find('[data-search]').value) find('[data-ref-tab="http"]',section)?.click();
      }).catch(()=>{
        if(disposed||!section.isConnected)return;
        section.dataset.proState='error';section.replaceChildren();
        const error=document.createElement('p');error.setAttribute('role','alert');error.textContent='此工具模块未能打开。可继续使用其他工具。';
        const retry=document.createElement('button');retry.type='button';retry.className='ln-primary';retry.dataset.proRetry=id;retry.textContent='重试打开';
        section.append(error,retry);
      });
    }
    function renderPort(){
      const formEl=find('form[data-tool="ports"]'), out=find('[data-ports]');const q=formEl.elements.query.value;
      let rows;try{rows=lookup(q,formEl.elements.proto.value);}catch(e){rows=[];}
      find('.ln-portcount',out).textContent=rows.length?'找到 '+rows.length+' 项常见服务':'没有匹配的常见服务；未收录并不等于不可用。';
      find('.ln-portrows',out).innerHTML=rows.map(([n,proto,t,d])=>'<article><strong>'+n+'</strong><div><b>'+esc(t)+'</b><p>'+esc(d)+'</p></div><span>'+proto+'</span></article>').join('');
    }
    function render(key,turn){
      if(key==='ports'){renderPort();return;}
      const f=find('form[data-tool="'+key+'"]'), out=find('[data-result="'+key+'"]'),body=find('[data-body]',out),status=find('.ln-status',out), copy=find('[data-copy]',out);
      const val=n=>f.elements[n].value;
      out.hidden=false;status.textContent='';copy.hidden=false;out.classList.remove('ln-error','ln-pending');
      try{
        let v;
        if(key==='addr')v=addrView(network(val('cidr')));
        if(key==='plan'){
          const a=network(val('parent')),p=plan(a,val('child'),turn??0n);pager=p;v=planView(a,p);
        }
        if(key==='relation'){const a=network(val('a')),b=network(val('b')),r=compare(a,b);
          v=summary('范围关系',r.relation)+list([['A（规范网段）',cidr(a)],['B（规范网段）',cidr(b)],['重叠地址数',metrics(r.overlap)],['最小单一覆盖网段',r.cover],['额外纳入的地址数',metrics(r.extra)]])+
            '<p class="ln-hint">'+(r.extra===0n?'单一覆盖网段恰好等于两段地址的并集。':'覆盖网段含原两段以外的地址，不等于无损合并。')+'</p>';}
        if(key==='convert'){const r=convert(val('value'),val('format'));
          v=r.ip?summary('IPv4 点分十进制',r.ip)+list([['无符号十进制整数',r.int],['十六进制',r.hex],['二进制（按字节分组）',r.bin]]):summary('IPv6 压缩表示',r.short)+list([['完整展开（8 组）',r.long]]);}
        if(key==='speed'){const r=transfer(val('rate'),val('ru'),val('size'),val('su'));
          v=summary('预计最快传输时间',duration(r.seconds),'以线路带宽持续满速传输，不计协议开销、丢包及限速。')+
            list([['带宽（Mbit/s）',pretty(r.bits/1e6)],['理论速度（MB/s）',pretty(r.mb)],['理论速度（MiB/s）',pretty(r.mib)],['理论用时（秒）',pretty(r.seconds)]]);}
        body.innerHTML=v;status.textContent=key==='plan'&&turn!=null?'已切换到第 '+metrics(pager.page+1n)+' 页。':'计算完成。';
      }catch(e){if(key==='plan')pager=null;out.classList.add('ln-error');body.textContent='';copy.hidden=true;status.textContent=e.message||'请检查输入。';}
    }
    function addonUpdate(key,content,canCopy=true){
      const out=find('[data-addon-result="'+key+'"]');
      if(!out)return;
      const b=find('[data-addon-body]',out), status=find('.ln-status',out);
      b.innerHTML=content;out.hidden=false;find('[data-addon-copy]',out).hidden=!canCopy;
      status.textContent='';
    }
    function addonClear(key){
      const out=find('[data-addon-result="'+key+'"]');
      if(out){find('[data-addon-body]',out).textContent='';find('.ln-status',out).textContent='';out.hidden=true;}
    }
    function renderAddon(key){
      if(key==='guide'){
        const f=find('[data-addon=guide]'), r=guideAdvice(f.elements.symptom.value,f.elements.scope.value,f.elements.other.value);
        addonUpdate(key,r?'<ol class="ln-steps">'+r.map(([t,d])=>'<li><b>'+esc(t)+'</b><p>'+esc(d)+'</p></li>').join('')+'</ol>':notesView('先选择问题',['选择一种你目前遇到的情况，可先保留其它项的默认选择。']),!!r);
      }else if(key==='timing'){
        let t=null;
        try{t=timingStats(root.performance.getEntriesByType('navigation')[0],root.location.origin,root.location.pathname);}catch{}
        addonUpdate(key,timingView(t),!!t);
      }else if(key==='commands'){
        const f=find('[data-command-fields]'), v=commandLists[find('[name=os]',f).value]?.[find('[name=purpose]',f).value];
        if(v){addonUpdate(key,'<pre class="ln-command"><code>'+esc(v[0])+'</code></pre><p class="ln-hint">'+esc(v[1])+'</p><p class="ln-hint">提示：只对自己有权测试的目标操作；不用在本网站填写真实域名。</p>');find('[data-addon-copy=commands]').textContent='复制命令';}
      }else if(key==='logs'){
        const f=find('[data-addon=logs]'),result=analyzeLog(f.elements.log.value,f.elements.kind.value);
        addonUpdate(key,notesView(result.label,result.notes),result.ok);
      }
    }
    function show(id){
      const btn=getButton(id);if(!btn||btn.hidden)return;
      let section=find('[data-section="'+id+'"]');
      if(!section){
        section=document.createElement('section');section.className='ln-work';section.dataset.section=id;find('.ln-panels').appendChild(section);
        if(proModules[id]){section.dataset.proPane='1';mountProfessional(id,section);}
        else{section.innerHTML=panel(id);all('form[data-tool]',section).forEach(f=>render(f.dataset.tool));if(id==='commands')renderAddon(id);}
      }
      if(id==='ports'&&!find('[data-more-ports]',section)){
        const a=document.createElement('button');a.type='button';a.dataset.morePorts='';a.textContent='查看登记来源与更多服务';section.append(a);
      }
      all('[data-section]').forEach(x=>x.hidden=x!==section);all('[data-cat],[data-pro-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));active=id;
      find('.ln-panels').hidden=false;
      renderFavorites();favoriteStatus('');
      if(id==='proRef'&&section.dataset.proState==='ready'&&!find('[data-search]').value)find('[data-ref-tab="http"]',section)?.click();
    }
    function search(){
      const q=find('[data-search]').value.normalize('NFKC').trim().toLowerCase();
      const words=q.split(/\s+/).filter(Boolean);
      const shortcuts=['commands','logs','addr','ports','speed'];
      if(!q){
        if(active){const i=familyOf(active);menu(sections[i][2],'选择工具',i);find('.ln-external').hidden=i!==3;find('.ln-panels').hidden=false;renderFavorites();return;}
        menu(shortcuts,'常用工具');find('.ln-panels').hidden=true;find('.ln-external').hidden=false;renderFavorites();return;
      }
      let ids=fullCategories.filter(([id,...row])=>words.every(w=>(row.join(' ')+' '+label(id)).toLowerCase().includes(w))).map(x=>x[0]);
      const ext=words.every(w=>'全国三网拨测 三网测速 外部服务 itdog 多节点 线路测速 网站访问性能 电信 移动 联通'.includes(w));
      if(/^(网站|网页)?(打不开|打开慢|打开很慢|访问慢)$|^网络慢$|^上不了网$|^断网$/.test(q))ids=['guide'];
      if(/^(端口|端口查询|查端口|端口号|查端口对应的服务|ports?)$/.test(q))ids=['ports'];
      if(/^(子网掩码|掩码|网段计算|ip计算|cidr)$/.test(q))ids=['addr'];
      if(/^(丢包|延迟|ping|dns)$/.test(q))ids=['commands','logs','proDiag'];
      if(/^\d{1,5}$/.test(q)&&Number(q)<=65535)ids=['ports'];
      if(/^(?:tcp)?\d{1,5}(?:端口)?(?:不通|没通|连不上|无法连接|连接失败|超时)$/.test(q)){
        const number=Number(q.match(/\d+/)[0]);
        if(number>0&&number<=65535){pendingNumber=number;openTool('proDiag',true);return;}
      }
      if(q==='端口连通性'||q==='端口连不上？看排查步骤'){openTool('proDiag',true);return;}
      menu(ids,'搜索结果');
      find('.ln-external').hidden=!ext;find('.ln-nohits').hidden=!!ids.length||ext;
      if(ids.length===1){
        show(ids[0]);
        if(ids[0]==='ports'&&/^\d+$/.test(q)){find('form[data-tool="ports"]').elements.query.value=q;renderPort();}
        if(ids[0]==='ports'&&!/^\d+$/.test(q)){find('form[data-tool="ports"]').elements.query.value='';renderPort();}
      }else{find('.ln-panels').hidden=true;find('[data-favorite-toggle]').hidden=true;}
    }
    function stale(f){
      const key=f.dataset.tool;
      if(key==='ports'){renderPort();return;}
      const out=find('[data-result="'+key+'"]');out.classList.remove('ln-error');out.classList.add('ln-pending');
      find('[data-body]',out).textContent='';find('[data-copy]',out).hidden=true;find('.ln-status',out).textContent='输入已更改，请重新计算。';if(key==='plan')pager=null;
    }
    listen('input',e=>{if(e.target.closest('[data-pro-pane]'))return;if(e.target.matches('[data-search]')){search();return;}const f=e.target.closest('form');if(f?.dataset.tool)stale(f);else if(f?.dataset.addon)addonClear(f.dataset.addon);});
    listen('change',e=>{if(e.target.closest('[data-pro-pane]'))return;const f=e.target.closest('form');if(f?.dataset.tool&&e.target.matches('select'))stale(f);else if(f?.dataset.addon)addonClear(f.dataset.addon);if(e.target.closest('[data-command-fields]'))renderAddon('commands');});
    listen('submit',e=>{if(e.target.closest('[data-pro-pane]'))return;const f=e.target.closest('form');if(!f)return;e.preventDefault();if(f.dataset.tool)render(f.dataset.tool);else if(f.dataset.addon)renderAddon(f.dataset.addon);});
    listen('click',async e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.dataset.walk){
        const form=b.closest("form"),single=b.dataset.walk==="open";
        form.elements.symptom.value=single?"open":"slow";
        form.elements.scope.value=single?"single":"many";
        form.elements.other.value=single?"same":"better";
        find("[data-walk-note]",form).hidden=false;
        renderAddon("guide");return;
      }
      if(b.dataset.proRetry){mountProfessional(b.dataset.proRetry,b.closest('[data-pro-pane]'));return;}
      if(b.closest('[data-pro-pane]'))return;
      if(b.hasAttribute('data-family')){openTool(sections[Number(b.dataset.family)][2][0]);return;}
      if(b.hasAttribute('data-more-ports')){openTool('proRef');const s=find('[data-section="proRef"]');s.dataset.showPorts='1';const but=find('[data-ref-tab="ports"]',s);if(but){but.click();delete s.dataset.showPorts;}return;}
      if(b.hasAttribute('data-connect')){openTool('proDiag',true);return;}
      if(b.hasAttribute('data-favorite-toggle')){toggleFavorite();return;}
      if(b.dataset.favoriteGo){openTool(b.dataset.favoriteGo);return;}
      if(b.dataset.proCat){openTool(b.dataset.proCat);return;}
      if(b.dataset.cat){openTool(b.dataset.cat);return;}
      if(b.hasAttribute('data-timing')){renderAddon('timing');return;}
      if(b.hasAttribute('data-log-clear')){const f=find('[data-addon=logs]');f.elements.log.value='';addonClear('logs');f.elements.log.focus();return;}
      if(b.dataset.logExample){const f=find('[data-addon=logs]');f.elements.kind.value=b.dataset.logExample;f.elements.log.value=exampleLogs[b.dataset.logExample]||'';renderAddon('logs');return;}
      if(b.dataset.addonCopy){
        const key=b.dataset.addonCopy;const out=find('[data-addon-result="'+key+'"]'),body=find('[data-addon-body]',out),status=find('.ln-status',out);
        const node=key==='commands'?find('code',body):body;
        if(!node)return;const text=node.innerText;
        try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);if(!disposed)status.textContent='已复制。';}
        catch{if(disposed)return;const sel=root.getSelection(),r=document.createRange();r.selectNodeContents(node);sel.removeAllRanges();sel.addRange(r);status.textContent='浏览器未允许自动复制，已选中，请手动复制。';}
        return;
      }
      if(b.dataset.page&&pager){const indexes={first:0n,prev:pager.page-1n,next:pager.page+1n,last:pager.pages-1n};
        const op=b.dataset.page;render('plan',indexes[op]);const nextButton=find('[data-page="'+op+'"]:not(:disabled)')||find('[data-page]:not(:disabled)');nextButton?.focus();return;}
      if(b.dataset.copy){
        const out=b.closest('[data-result]'),body=find('[data-body]',out),s=find('.ln-status',out);
        // Copy semantic text, not interactive controls or data outside this panel.
        const text=body.innerText.split('\n').filter(x=>!['首页','上一页','下一页','末页'].includes(x)).join('\n');
        try {if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);if(!disposed)s.textContent='已复制结果。';}
        catch{if(disposed)return;const sel=window.getSelection(),r=document.createRange();r.selectNodeContents(body);sel.removeAllRanges();sel.addRange(r);s.textContent='浏览器未允许自动复制，结果已选中，可手动复制。';}return;
      }
      if(b.dataset.ex){const f=b.closest('form'),ex={
        addr4:{cidr:'192.168.1.35/27'},addr6:{cidr:'2001:db8:1::42/64'},plan6:{parent:'2001:db8::/48',child:'64'},
        siblings:{a:'192.168.10.0/25',b:'192.168.10.128/25'},conv6:{format:'ip',value:'2001:0db8:0000:0000:0000:0000:0000:0001'},
        convbin:{format:'bin',value:'11000000.10101000.00000001.00000001'},dns:{query:'DNS',proto:'全部'},allports:{query:'',proto:'全部'},
        speed:{rate:'1',ru:'Gbit/s',size:'10',su:'GB'}}[b.dataset.ex];
        if(ex){Object.entries(ex).forEach(([k,v])=>f.elements[k].value=v);render(f.dataset.tool);}}
    });
    const target=new URLSearchParams(root.location?.search||'').get('open');
    if(target==='carrier'){find('[data-search]').value='三网测速';search()}else if(Object.hasOwn(toolById,target))openTool(target);else search();
    function dispose(){disposed=true;root.removeEventListener("iti:practice-merged",refreshFavorites);root.removeEventListener("storage",updatePins);proDisposers.forEach(fn=>{try{fn();}catch{}});proDisposers.clear();listeners.forEach(([n,f])=>box.removeEventListener(n,f));box.replaceChildren();if(box.parentNode===el)box.remove();if(el.__lnDispose===dispose)delete el.__lnDispose;}
    el.__lnDispose=dispose;return dispose;
  }
  const core=Object.freeze({network,fmt,fmt4,fmt6,hostInfo,plan,compare,convert,transfer,tag,lookup,duration,ports,guideAdvice,timingStats,analyzeLog,commandLists});
  if(typeof module==='object'&&module.exports)module.exports={...core,mount,safeFavoriteIds};
  if(root)root.ITLocalNet=Object.freeze({mount});
})(typeof window==='object'?window:null);
