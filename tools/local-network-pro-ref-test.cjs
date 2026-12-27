'use strict';
const assert=require('node:assert/strict');
const m=require('../js/docs/local-net-pro-ref.js');
let n=0;
function same(a,b,message){assert.deepEqual(a,b,message);n++;}
function ok(v,message){assert.ok(v,message);n++;}
function bad(fn,pattern){assert.throws(fn,pattern);n++;}
same(m.ports.length,101);
same(m.ports.filter(x=>x.scope==='iana').length,82);
same(m.ports.filter(x=>x.scope==='product').length,19);
for(const r of m.ports){
 ok(r.start>=1&&r.end<=65535&&r.start<=r.end,'port bounds');
 ok(r.protocols.length>0&&r.protocols.every(x=>['TCP','UDP','SCTP','DCCP'].includes(x)),'proto');
 ok(m.sources[r.source][1].startsWith('https://'),'source');
 if(r.scope==='iana'){same(r.start,r.end);same(r.source,'iana');}else ok(r.source!=='iana','vendor distinction');
}
same(new Set(m.ports.map(x=>x.scope+'|'+x.port+'|'+x.name)).size,m.ports.length);
same(m.searchPorts('53','iana','UDP')[0].name,'domain');
same(m.searchPorts('53','iana','TCP')[0].name,'domain');
same(m.searchPorts('53','iana','SCTP').length,0);
same(m.searchPorts('4789','iana','UDP')[0].name,'vxlan');
same(m.searchPorts('4789','iana','TCP').length,0);
same(m.searchPorts('redis','iana','UDP').length,0);
same(m.searchPorts('514','iana','TCP').length,0);
same(m.searchPorts('514','iana','UDP')[0].name,'syslog');
same(m.searchPorts('443 UDP','iana')[0].name,'https');
same(m.searchPorts('４４３','iana').length,1);
same(m.searchPorts('9092','iana').length,0);
same(m.searchPorts('9092','product')[0].source,'kafka');
same(m.searchPorts('6443','product')[0].source,'k8s');
same(m.searchPorts('31234','product','UDP')[0].port,'30000-32767');
same(m.searchPorts('32768','product','TCP').length,0);
same(m.searchPorts('30000-32767','product','TCP')[0].name,'nodeport');
ok(m.searchPorts('K8s','product').length>=6);
ok(m.searchPorts('Kubernetes','product').length>=6);
ok(m.searchPorts('数据库').length>=4);
same(m.searchPorts('65535').length,0);
same(m.searchPorts('0').length,0);
same(m.searchPorts('<script>alert(1)</script>').length,0);
bad(()=>m.searchPorts('65536'),/65535/);
bad(()=>m.searchPorts('999999999999999999999'),/65535/);
bad(()=>m.searchPorts('a'.repeat(81)),/80/);
bad(()=>m.searchPorts('', 'oops'),/筛选/);
bad(()=>m.searchPorts('', 'all','ICMP'),/筛选/);
same(m.httpCodes.length,64);
same(new Set(m.httpCodes.map(x=>x.code)).size,64);
same(m.searchHTTP('504')[0].name,'Gateway Timeout');
ok(m.searchHTTP('429')[0].note.includes('Retry-After'));
same(m.searchHTTP('HTTP 418')[0].name,'(Unused)');
same(m.searchHTTP('4xx').every(x=>x.code>=400&&x.code<500),true);
same(m.searchHTTP('5xx','4').length,0);
same(m.searchHTTP('599').length,0);
same(m.searchHTTP('302')[0].note.includes('Location'),true);
same(m.searchHTTP('308')[0].label,'永久重定向');
for(const x of ['0','99','600','10000'])bad(()=>m.searchHTTP(x),/100–599/);
const packet=(params={})=>m.calcPacket(Object.assign({ipVersion:'4',mtu:'1500'},params));
same(packet().mss,1460);
same(packet().tcpPayload,1460);
same(packet().udpPayload,1472);
same(packet({ipVersion:'6'}).mss,1440);
same(packet({ipVersion:'6'}).udpPayload,1452);
same(packet({ipVersion:'4',tunnel:50}).effective,1450);
same(packet({ipVersion:'4',tunnel:50,ipExtra:4,tcpOptions:12}).mss,1410);
same(packet({ipVersion:'4',tunnel:50,ipExtra:4,tcpOptions:12}).tcpPayload,1394);
same(packet({ipVersion:'6',mtu:1280}).ipv6BelowMin,false);
same(packet({ipVersion:'6',mtu:1280,tunnel:60}).ipv6BelowMin,true);
same(packet({mtu:65535}).mss,65495);
for(const x of ['',null,'NaN','Infinity','1e3','1500.5','-1','0x5dc','abc'])bad(()=>packet({mtu:x}),/MTU/);
bad(()=>packet({mtu:65536}),/MTU/);
bad(()=>packet({ipVersion:'5'}),/IPv4/);
bad(()=>packet({tunnel:1499}),/不足/);
bad(()=>packet({tcpOptions:1}),/对齐/);
bad(()=>packet({tcpOptions:41}),/范围/);
bad(()=>packet({ipExtra:41}),/范围/);
bad(()=>packet({ipExtra:1}),/对齐/);
bad(()=>packet({tunnel:-1}),/开销/);
// deterministic boundary and arithmetic coverage without accessing the network
for(let mtu=576;mtu<=9036;mtu+=181){
 for(const version of ['4','6']){
  for(const tunnel of [0,20,50,100]){
   const ipExtra=version==='4'?12:16,tcpOptions=12,r=packet({ipVersion:version,mtu,tunnel,ipExtra,tcpOptions}),ip=version==='4'?20:40;
   same(r.effective,mtu-tunnel);
   same(r.mss,mtu-tunnel-ip-20);
   same(r.tcpPayload,r.mss-ipExtra-tcpOptions);
   same(r.udpPayload,mtu-tunnel-ip-ipExtra-8);
  }
 }
}
const bdp=(rate,unit,rtt)=>m.calcBdp({rate,unit,rtt});
same(bdp(100,'Mbit/s',80).bytes,1000000);
same(bdp(1,'Gbit/s',40).bytes,5000000);
same(bdp(.5,'Mbit/s',80).bytes,5000);
same(bdp(.001,'kbit/s',1).bits,.001);
same(bdp(10,'Tbit/s',60000).bytes,75000000000000);
same(bdp(1,'kbit/s',1).ceilBytes,1);
for(const v of ['',null,'abc','NaN','Infinity','-1','1e4','0x10','0'])bad(()=>bdp(v,'Mbit/s',80),/链路速率/);
bad(()=>bdp(100,'MB/s',80),/单位/);
bad(()=>bdp(1,'Gbit/s',0),/RTT/);
bad(()=>bdp(1,'Gbit/s',60001),/RTT/);
bad(()=>bdp(11,'Tbit/s',10),/10 Tbit/);
const u=m.parseURL('https://user:PRIVATE-PW@EXAMPLE.com:8443/api/secret?token=PRIVATE-KEY&token=other&%3Csvg%3E=x#PRIVATE-FRAGMENT');
same(u.scheme,'https');same(u.host,'example.com');same(u.port,'8443');
same(u.keys,['token','token','<svg>']);same(u.count,3);same(u.hasCredentials,true);same(u.hasFragment,true);
ok(!JSON.stringify(u).includes('PRIVATE-PW'));ok(!JSON.stringify(u).includes('PRIVATE-KEY'));ok(!JSON.stringify(u).includes('PRIVATE-FRAGMENT'));
same(m.parseURL('https://example.com:443/').defaultPort,true);
same(m.parseURL('wss://[2001:db8::1]/').host,'[2001:db8::1]');
same(m.parseURL('http://例子.测试/').host,'xn--fsqu00a.xn--0zwm56d');
same(m.parseURL('ftp://example.com/').port,'21');
for(const v of ['','example.com','javascript:alert(1)','data:text/html,<svg>','file:///etc/passwd','https://example.com:65536/','https://ex\\ample.com/','https://ex\nample.com/','https://'+'x'.repeat(4097)])bad(()=>m.parseURL(v),/URL/);
same(m.dnsRecords.length,8);ok(m.dnsRecords.some(x=>x[0]==='PTR'));
same(m.ipProtocols.find(r=>r[0]===50)[1],'ESP');
const csv=m.csv([['=CMD()', '+2','-33','@value',' text','a"b','line\nline','\tordinary']]);
ok(csv.startsWith('\uFEFF'));ok(csv.includes('"\'=CMD()"'));ok(csv.includes('"\'+2"'));ok(csv.includes('"\'-33"'));ok(csv.includes('"\'@value"'));ok(csv.includes('"a""b"'));ok(csv.includes('"line\nline"'));ok(csv.includes('"\'\tordinary"'));
same(m.esc('<script>&"\''),'&lt;script&gt;&amp;&quot;&#39;');
console.log('Protocol reference and engineering tests passed:',n,'assertions; ports',m.ports.length,'HTTP',m.httpCodes.length);
