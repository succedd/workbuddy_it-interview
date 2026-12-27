'use strict';
const assert=require('node:assert/strict'), {spawnSync}=require('node:child_process');
const t=require('../js/local-net.js');
let n=0;function ok(cond,label){assert.ok(cond,label);n++}function eq(a,b){assert.deepEqual(a,b);n++}function no(f){assert.throws(f);n++}
let a=t.network('192.168.1.35/27');eq(t.fmt4(a.lo),'192.168.1.32');eq(t.fmt4(a.hi),'192.168.1.63');eq(t.fmt4(a.mask),'255.255.255.224');eq(t.fmt4(a.wild),'0.0.0.31');eq(t.hostInfo(a).count,30n);
eq(t.network('192.168.1.35 255.255.255.224'),a);eq(t.network('192.168.1.35/255.255.255.224'),a);
for(const [s,c,lo,hi] of [['192.0.2.5/31',2n,'192.0.2.4','192.0.2.5'],['192.0.2.7/32',1n,'192.0.2.7','192.0.2.7'],['0.0.0.0/0',4294967294n,'0.0.0.1','255.255.255.254']]){
 const h=t.hostInfo(t.network(s));eq(h.count,c);eq(t.fmt4(h.lo),lo);eq(t.fmt4(h.hi),hi);
}
eq(t.network('::/0').count,1n<<128n);eq(t.network('2001:db8::1/127').count,2n);eq(t.hostInfo(t.network('::/128')),null);
for(const [s,expected] of [['0:0:0:0:0:0:0:0','::'],['0:0:0:0:0:0:0:1','::1'],['1:0:0:2:0:0:3:4','1::2:0:0:3:4'],['1:2:3:4:5:0:7:8','1:2:3:4:5:0:7:8'],['::ffff:c000:0201','::ffff:192.0.2.1'],['::192.0.2.1','::c000:201'],['FF02::','ff02::']])eq(t.convert(s,'ip').short,expected);
for(const bad of ['','-1','1.1.1','1.1.1.01','1.1.1.256','1.1.1.1/33','1.1.1.1/-1','1.1.1.1/255.0.255.0','1.1.1.1/0/24','1.1.1.1/','192.0.2.12 0.0.0.255','1:2:3:4:5:6:7:8:9','1:2:3:4:5:6:7::8',':::1','::1::2','1:2:3:',':1',':::/0','2001::12345','fe80::1%eth0','::ffff:999.1.1.1','::1/129','<script>'])no(()=>t.network(bad));
for(const [ip,want] of [['::ffff:192.168.1.1','IPv4 映射地址'],['255.255.255.255','受限广播地址'],['::1','环回地址'],['172.31.255.255','私有地址'],['172.32.0.0','未命中'],['100.127.255.255','运营商共享'],['192.0.2.3','文档'],['fe80::abcd','链路本地'],['ff02::1','组播'],['3fff:f00::1','文档'],['0.0.0.0','未指定']])ok(t.tag(t.network(ip)).includes(want),ip);
const p=t.plan(t.network('2001:db8:1::1/48'),'64');eq(p.count,65536n);eq(p.pages,8192n);eq(p.size,1n<<64n);
const full=t.network('::/0'),last=t.plan(full,128,1n<<128n);eq(last.rows.length,8);eq(last.rows.at(-1).hi,(1n<<128n)-1n);eq(last.rows.at(-1).i,1n<<128n);
const only=t.plan(t.network('10.1.2.3/32'),32,-9n);eq(only.page,0n);eq(only.rows.length,1);no(()=>t.plan(a,26));
for(const [x,y,rel,cover,extra] of [
 ['192.0.2.1','192.0.2.1','完全相同','192.0.2.1/32',0n],['192.0.2.0/24','192.0.2.1','A 包含 B','192.0.2.0/24',0n],
 ['::ab','::/64','B 包含 A','::/64',0n],['192.0.2.0/25','192.0.2.128/25','互不重叠','192.0.2.0/24',0n],
 ['192.0.2.0/30','192.0.2.8/30','互不重叠','192.0.2.0/28',8n],['::','ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff','互不重叠','::/0',(1n<<128n)-2n]]){
 const r=t.compare(t.network(x),t.network(y));eq(r.relation,rel);eq(r.cover,cover);eq(r.extra,extra);
}
no(()=>t.compare(t.network('::'),a));
eq(t.convert('::1','ip').long,'0000:0000:0000:0000:0000:0000:0000:0001');
for(const [mode,v] of [['ip','255.255.255.255'],['int','4294967295'],['hex','0xFFFFFFFF'],['bin','1'.repeat(32)],['bin','11111111.11111111.11111111.11111111']])eq(t.convert(v,mode).int,'4294967295');
eq(t.convert('0','int').ip,'0.0.0.0');eq(t.convert('1','bin').ip,'0.0.0.1');
for(const [m,v] of [['ip','::1/128'],['int','-1'],['int','4294967296'],['hex','foo'],['hex','100000000'],['bin','1.0.0.1'],['bin','9'],['bin',''],['oops','0']])no(()=>t.convert(v,m));
eq(t.transfer('100','Mbit/s','1','GiB').seconds,85.89934592);eq(t.transfer('1','Gbit/s','10','GB').seconds,80);
eq(t.transfer('1','MB/s','1','MiB').seconds,1.048576);eq(t.transfer('1','MiB/s','1','MB').seconds,1/1.048576);eq(t.transfer('1','bit/s','0','B').seconds,0);
eq(t.transfer('100','Mbit/s','0','B').mb,12.5);for(const bad of ['','0','Infinity','NaN','-1','1e18','1000000000000000'])no(()=>t.transfer(bad,'Mbit/s','1','MB'));no(()=>t.transfer('1','wat','1','MB'));no(()=>t.transfer('1','MB/s','1','constructor'));
eq(t.lookup('53','全部').map(r=>r[2]),['DNS']);eq(t.lookup('53','UDP').length,1);eq(t.lookup('53','TCP').length,1);eq(t.lookup('22','UDP').length,0);eq(t.lookup('REDIS','TCP').length,1);eq(t.lookup('65535','全部').length,0);
const py=spawnSync('python',['-c',[
 'import random,ipaddress,json','r=random.Random(9071);rows=[]',
 'for w,C in [(32,ipaddress.IPv4Address),(128,ipaddress.IPv6Address)]:',
 ' for i in range(230):','  n=r.getrandbits(w);p=r.randrange(w+1);a=C(n);b=ipaddress.ip_network(f"{a}/{p}",strict=False)',
 '  rows.append([f"{a}/{p}",str(int(b.network_address)),str(int(b.broadcast_address)),str(b.num_addresses),str(a),a.exploded])',
 'print(json.dumps(rows))'].join('\n')],{encoding:'utf8'});
assert.equal(py.status,0,py.stderr);
for(const [ip,lo,hi,count,short,long] of JSON.parse(py.stdout)){const a=t.network(ip);eq(String(a.lo),lo);eq(String(a.hi),hi);eq(String(a.count),count);eq(t.fmt(a.n,a.w),short);if(a.w===128)eq(t.fmt6(a.n,true),long);}
console.log('network pure-function assertions passed:',n,'(includes 460 reference vectors against Python ipaddress)');

// Diagnostic helpers: synthetic local records, no real network request.
for(const sym of ['open','slow','drop'])for(const scope of ['unknown','single','many'])for(const other of ['unknown','better','same']){
 const a=t.guideAdvice(sym,scope,other);ok(a.length>=2,sym+scope+other);ok(a.every(([x,y])=>x&&y),'structured steps');
}
eq(t.guideAdvice('invalid','single','same'),null);
const entry={name:'https://itinterview.example/tools/network-toolbox?secret=CANARY',type:'navigate',startTime:0,domainLookupStart:20,domainLookupEnd:35,connectStart:36,connectEnd:50,secureConnectionStart:42,requestStart:52,responseStart:182,responseEnd:254,domContentLoadedEventEnd:450,decodedBodySize:30000,encodedBodySize:13000,transferSize:14300,workerStart:0};
const r=t.timingStats(entry,'https://itinterview.example','/tools/network-toolbox');eq(r.total,254);eq(r.first,182);eq(r.waiting,130);eq(r.download,72);eq(r.dns,15);eq(r.tls,8);eq(r.connect,14);eq(r.samePath,true);ok(!JSON.stringify(r).includes('CANARY'),'never expose URL or query');
eq(t.timingStats({...entry,domainLookupEnd:20,connectEnd:36,secureConnectionStart:0,transferSize:0,workerStart:12,type:'back_forward'},'https://itinterview.example','/tools').samePath,false);
const cached=t.timingStats({...entry,transferSize:0,workerStart:12,type:'back_forward',domainLookupEnd:20,connectEnd:36,secureConnectionStart:0},'https://itinterview.example','/x');
eq(cached.cache,true);eq(cached.worker,true);eq(cached.back,true);eq(cached.dns,null);eq(cached.connect,null);eq(cached.tls,null);
eq(t.timingStats(null,'https://itinterview.example','/'),null);eq(t.timingStats(entry,'https://wrong.example','/'),null);eq(t.timingStats({...entry,responseEnd:0},'https://itinterview.example','/'),null);eq(t.timingStats({...entry,responseEnd:Infinity},'https://itinterview.example','/'),null);
const sample1='Windows IP 配置\n以太网适配器 TEST-SECRET:\nIPv4 地址 . . . . . . . . . . . : 169.254.12.55(首选)\n默认网关 . . . . . . . . . . . :\n   10.9.0.1';
const sample2='Server: secret.example\nAddress: 192.0.2.1\nName: hidden.example\nAddress: 198.51.100.137';
const sample3='Server: secret.example\nAddress: 192.0.2.1\nDNS request timed out.\n*** Request to secret.example timed-out';
const sample4='数据包: 已发送 = 4，已接收 = 3，丢失 = 1 (25% 丢失)';
for(const [str,label,word] of [[sample1,'Windows IPv4 配置','IPv4 链路本地'],[sample2,'DNS 查询记录','答案段'],[sample3,'DNS 查询记录','超时'],[sample4,'ICMP 回应统计','25.0%']]){
 const r=t.analyzeLog(str,'auto');eq(r.label,label);ok(r.ok,'sample supported');ok(r.notes.join(' ').includes(word),'correct finding');ok(!JSON.stringify(r).match(/169\.254\.12\.55|10\.9\.0\.1|secret\.example|hidden\.example|198\.51\.100\.137|TEST-SECRET/),'no raw identifiers');
}
const mixed=t.analyzeLog(sample2+'\nDNS request timed out.','dns');ok(mixed.notes.join(' ').includes('重试成功')&&mixed.notes.join(' ').includes('答案段'),'partial response is not no connectivity');
ok(t.analyzeLog('服务器: resolver.example\nAddress: 192.0.2.1\n*** resolver.example 找不到 secret.example: Non-existent domain','auto').notes.join(' ').includes('NXDOMAIN'),'CN NXDOMAIN');
ok(t.analyzeLog('4 packets transmitted, 4 received, 0% packet loss, time 10ms','auto').notes.join(' ').includes('0.0%'),'unix ping');
for(const [s,k] of [['','auto'],['<script>alert(0)</script>','auto'],['abc','ip'],['a'.repeat(16001),'auto'],['\n'.repeat(500),'dns'],[sample1+'\n'+sample2,'auto'],['Packets: Sent = 4, Received = 5, Lost = 0','ping']])ok(!t.analyzeLog(s,k).ok,'reject unsupported or oversized');
const malformed=t.analyzeLog('Windows IP Configuration\nIPv4 Address . . . : 999.0.0.1','auto');ok(!malformed.ok,'reject invalid address');
for(const sys of Object.values(t.commandLists))for(const [cmd,desc] of Object.values(sys)){
 ok(!/[;&|<>]/.test(cmd),'fixed non-chained command');ok(desc.length>0,'explanation');
}
eq(t.safeFavoriteIds(['proDiag','proPlan','proDiag','__proto__','198.51.100.137','proHar',null,{},'speed']),['proDiag','proPlan','proHar','speed']);
eq(t.safeFavoriteIds({proDiag:true}),[]);eq(t.safeFavoriteIds('proDiag'),[]);
console.log('network total assertions passed:',n,'including guide, Navigation Timing, fixed commands, log rules, favorites ID validation and privacy');
