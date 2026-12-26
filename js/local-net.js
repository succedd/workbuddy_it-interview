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
  function mount(el){
    if(!el || !el.addEventListener)throw new TypeError('需要有效的挂载节点');
    if(typeof el.__lnDispose==='function')el.__lnDispose();
    el.innerHTML='<div class="ln-box"><header class="ln-top"><div><div class="ln-kicker"><i aria-hidden="true"></i> 本地工具 · NETWORK</div><h2>网络工具箱</h2><p>算清网段、查端口、估传输时间。输入只在当前页面处理，不联网探测，不保存记录。</p></div></header>'+
      '<label class="ln-search"><span>找工具</span><input type="search" data-search placeholder="输入用途，如「掩码」「网速」" maxlength="70" autocomplete="off"></label>'+
      '<div class="ln-legend"><span class="ln-origin ln-origin-own"><span aria-hidden="true">〈/〉</span>自研</span><span>以下五类工具均由 IT智汇 开发，在浏览器内计算。</span></div><nav aria-label="网络工具分类" class="ln-nav">'+categories.map(([id,title,caption],i)=>'<button type="button" data-cat="'+id+'" aria-pressed="false"><small>0'+(i+1)+'</small><b>'+title+'</b><span>'+caption+'</span></button>').join('')+'</nav>'+
      '<p class="ln-nohits" role="status" hidden>没有匹配的工具，试试“网段”“端口”或“带宽”。</p><div class="ln-panels"></div>'+
      externalCard()+'<footer class="ln-foot">口径参考：IANA 服务端口及特殊地址登记表、RFC 3021 / 4291 / 5952。速率采用十进制 SI 或显式二进制单位。</footer></div>';
    const box=el.firstElementChild, find=(q,base=box)=>base.querySelector(q), all=(q,base=box)=>Array.from(base.querySelectorAll(q)), listeners=[];
    const listen=(name,fn)=>{box.addEventListener(name,fn);listeners.push([name,fn]);};
    let active='',pager=null,disposed=false;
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
    function show(id){
      const btn=find('[data-cat="'+id+'"]');if(!btn||btn.hidden)return;
      let section=find('[data-section="'+id+'"]');
      if(!section){section=document.createElement('section');section.className='ln-work';section.dataset.section=id;section.innerHTML=panel(id);find('.ln-panels').appendChild(section);
        all('form',section).forEach(f=>render(f.dataset.tool));}
      all('[data-section]').forEach(x=>x.hidden=x!==section); all('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));active=id;
    }
    function search(){
      const q=find('[data-search]').value.trim().toLowerCase(),words=q.split(/\s+/).filter(Boolean);let first='';
      for(const [id,t,sub,k] of categories){const hay=(t+' '+sub+' '+k).toLowerCase(),b=find('[data-cat="'+id+'"]');b.hidden=!words.every(x=>hay.includes(x));if(!b.hidden&&!first)first=id;}
      const ext=find('.ln-external'),extMatch=!!ext&&words.every(x=>'全国三网拨测 外部服务 itdog 多节点 线路测速 网站访问性能 电信 移动 联通'.includes(x));if(ext)ext.hidden=!extMatch;
      find('.ln-nohits').hidden=Boolean(first)||extMatch;find('.ln-panels').hidden=!first;
      if(first&&(!active||find('[data-cat="'+active+'"]').hidden))show(first);
    }
    function stale(f){
      const key=f.dataset.tool;
      if(key==='ports'){renderPort();return;}
      const out=find('[data-result="'+key+'"]');out.classList.remove('ln-error');out.classList.add('ln-pending');
      find('[data-body]',out).textContent='';find('[data-copy]',out).hidden=true;find('.ln-status',out).textContent='输入已更改，请重新计算。';if(key==='plan')pager=null;
    }
    listen('input',e=>{if(e.target.matches('[data-search]')){search();return;}const f=e.target.closest('form');if(f)stale(f);});
    listen('change',e=>{const f=e.target.closest('form');if(f&&e.target.matches('select'))stale(f);});
    listen('submit',e=>{const f=e.target.closest('form');if(!f)return;e.preventDefault();render(f.dataset.tool);});
    listen('click',async e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.dataset.cat){show(b.dataset.cat);return;}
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
    show('addr');
    function dispose(){disposed=true;listeners.forEach(([n,f])=>box.removeEventListener(n,f));if(box.parentNode===el)box.remove();if(el.__lnDispose===dispose)delete el.__lnDispose;}
    el.__lnDispose=dispose;return dispose;
  }
  if(typeof module==='object'&&module.exports)module.exports={network,fmt,fmt4,fmt6,hostInfo,plan,compare,convert,transfer,tag,lookup,duration,ports,mount};
  if(root)root.ITLocalNet=Object.freeze({mount});
})(typeof window==='object'?window:null);
