"use strict";
/* Pure browser module verification; Python stdlib ipaddress is independent oracle. No network. */
const assert=require("node:assert/strict");
const {spawnSync}=require("node:child_process");
const plan=require("../js/docs/local-net-pro-plan.js");
const core=require("../js/local-net.js");
const {allocateVLSM,conflicts,aggregate,rangeToCIDRs,intervalBlocks,makeCSV,makeTSV,calculate}=plan;
let checks=0;
function eq(a,b,msg){assert.deepEqual(a,b,msg);checks++;}
function ok(a,msg){assert.ok(a,msg);checks++;}
function rejects(fn,expr){assert.throws(fn,expr);checks++;}
const pow=i=>1n<<BigInt(i);
const checkPlan=p=>{
  const sorted=[...p.rows].sort((a,b)=>a.lo<b.lo?-1:a.lo>b.lo?1:0);
  sorted.forEach((n,i)=>{
    ok(n.lo>=p.base.lo && n.hi<=p.base.hi,"allocated inside parent");
    eq(n.lo%n.count,0n,"aligned");
    eq(n.hi-n.lo+1n,n.count);
    ok(n.capacity>=n.demand);
    eq(n.capacity-n.demand,n.unusedCapacity);
    if(i)ok(sorted[i-1].hi<n.lo,"no overlap");
  });
  eq(p.rows.reduce((x,n)=>x+n.count,0n),p.used);
  eq(p.free+p.used,p.base.count);
  eq(p.freeBlocks.reduce((x,n)=>x+n.count,0n),p.free);
};
let x=allocateVLSM("192.0.2.3/24","管理网,10\n办公网,60\n访客,30");
eq(x.parent,"192.0.2.0/24");ok(x.normalized);
eq(x.rows.map(r=>r.cidr),["192.0.2.96/28","192.0.2.0/26","192.0.2.64/27"]);
eq(x.rows.map(r=>r.allocIndex),[3,1,2]);eq(x.rows.map(r=>r.capacity),[14n,62n,30n]);
eq(x.rows.map(r=>r.first),[core.network("192.0.2.97").n,core.network("192.0.2.1").n,core.network("192.0.2.65").n]);
eq(x.used,112n);eq(x.free,144n);checkPlan(x);
x=allocateVLSM("198.51.100.0/24","whole,254");eq(x.rows[0].cidr,"198.51.100.0/24");eq(x.free,0n);checkPlan(x);
x=allocateVLSM("198.51.100.0/29","first,2\nsecond,2","point");eq(x.rows.map(r=>r.cidr),["198.51.100.0/31","198.51.100.2/31"]);eq(x.rows.map(r=>r.capacity),[2n,2n]);checkPlan(x);
x=allocateVLSM("198.51.100.0/30","lone,1");eq(x.rows[0].cidr,"198.51.100.0/30");eq(x.rows[0].unusedCapacity,1n);checkPlan(x);
rejects(()=>allocateVLSM("198.51.100.0/31","local,2"),/超出/);
rejects(()=>allocateVLSM("198.51.100.0/24","A,200\nB,100"),/未分配任何/);
rejects(()=>allocateVLSM("198.51.100.0","A,1"),/父网段必须/);
rejects(()=>allocateVLSM("2001:db8::/48","A,1"),/IPv6/);
rejects(()=>allocateVLSM("192.0.2.0/24","A,1","slaac"),/IPv4/);
rejects(()=>allocateVLSM("2001:db8::/65","A,1","slaac"),/完整 \/64/);
for(const s of ["a,0","a,01","a,1e3","a,-2","a,1.5","a,1,2","a","a\t","a,340282366920938463463374607431768211457"])rejects(()=>allocateVLSM("::/0",s,"addresses"),/第 1 行/);
x=allocateVLSM("::/0","universe,"+pow(128),"addresses");eq(x.rows[0].cidr,"::/0");eq(x.rows[0].capacity,pow(128));eq(x.free,0n);checkPlan(x);
x=allocateVLSM("::/0","entire,"+pow(64),"slaac");eq(x.rows[0].capacity,pow(64));eq(x.rows[0].cidr,"::/0");checkPlan(x);
x=allocateVLSM("2001:db8:100::/56","small,3\nlarge,8\nsolo,1","slaac");
eq(x.rows.map(r=>r.cidr),["2001:db8:100:8::/62","2001:db8:100::/61","2001:db8:100:c::/64"]);
eq(x.rows.map(r=>r.capacity),[4n,8n,1n]);checkPlan(x);
rejects(()=>allocateVLSM("2001:db8::/126","sm,1\nbig,3","addresses"),/未分配任何/);
x=allocateVLSM("2001:db8::/125","sm,1\nbig,3","addresses");eq(x.rows.map(r=>r.cidr),["2001:db8::4/128","2001:db8::/126"]);checkPlan(x);
const batch="A,192.0.2.0/25\nB,192.0.2.64/26\nC,192.0.2.70/26\n192.0.2.128/26\n2001:db8::/64\n2001:db8::/65";
let result=conflicts(batch);
eq(result.pairs.map(p=>[p.a.line,p.b.line,p.relation,p.count]),[
  [1,2,"A 包含 B",64n],[1,3,"A 包含 B",64n],[2,3,"重复（规范化后相同）",64n],[5,6,"A 包含 B",pow(63)]
]);
ok(result.networks[2].normalized);
eq(conflicts("192.0.2.1\n192.0.2.2\n::ffff:192.0.2.1").pairs.length,0);
result=conflicts(Array(100).fill("::/0").join("\n"));eq(result.pairs.length,4950);
rejects(()=>conflicts(Array(101).fill("::/0").join("\n")),/最多处理/);
rejects(()=>conflicts("192.0.2.0/24\n"+"x".repeat(24000)),/超过/);
rejects(()=>conflicts("nope"),/第 1 行/);
rejects(()=>conflicts("192.0.2.0/24\nlabel,192.0.2.100/35"),/第 2 行/);
result=aggregate("192.0.2.0/26\n192.0.2.64/26\n192.0.2.192/26\n2001:db8::/65\n2001:db8:0:0:8000::/65");
eq(result.rows.map(r=>r.cidr),["192.0.2.0/25","192.0.2.192/26","2001:db8::/64"]);
eq(result.totals,{32:192n,128:pow(64)});
result=aggregate("::/0\n8000::1/128\n255.255.255.255\n0.0.0.0/0");
eq(result.rows.map(r=>r.cidr),["0.0.0.0/0","::/0"]);
eq(result.totals,{32:pow(32),128:pow(128)});
result=rangeToCIDRs("::","ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff");
eq(result.rows.map(r=>r.cidr),["::/0"]);eq(result.count,pow(128));
result=rangeToCIDRs("0.0.0.0","255.255.255.255");eq(result.rows.map(r=>r.cidr),["0.0.0.0/0"]);
result=rangeToCIDRs("255.255.255.255","255.255.255.255");eq(result.rows.map(r=>r.cidr),["255.255.255.255/32"]);
rejects(()=>rangeToCIDRs("::1","192.0.2.1"),/地址族/);
rejects(()=>rangeToCIDRs("::2","::1"),/起始地址/);
rejects(()=>rangeToCIDRs("::/128","::1"),/单个 IP/);
rejects(()=>intervalBlocks(0n,pow(128),128),/不合法/);
rejects(()=>intervalBlocks(-1n,0n,128),/不合法/);
rejects(()=>intervalBlocks(0n,1n,64),/不合法/);
// PTR names and modified EUI-64, no lookup. Python ipaddress is independent for PTR.
eq(plan.ptrName("192.0.2.1").ptr,"1.2.0.192.in-addr.arpa.");
eq(plan.ptrName("::").ptr,Array(32).fill("0").join(".")+".ip6.arpa.");
eq(plan.ptrName("2001:db8::1").ptr,"1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa.");
eq(plan.ptrName("::ffff:192.0.2.1").w,128);
rejects(()=>plan.ptrName("192.0.2.1/24"),/单个/);
const mac=plan.macFormats("00:11:22:33:44:55");
eq(mac.compact,"001122334455");eq(mac.dotted,"0011.2233.4455");eq(mac.eui64,"02:11:22:ff:fe:33:44:55");eq(mac.iid,"0211:22ff:fe33:4455");ok(!mac.group&&!mac.local);
eq(plan.macFormats("02-11-22-33-44-55").iid,"0011:22ff:fe33:4455");
ok(plan.macFormats("03ab.cdef.1234").local);ok(plan.macFormats("03abcdef1234").group);
for(const bad of ["00:11-22:33:44:55","11:22:33:44:55","00112233445566","aa.bb.cc.dd.ee.ff","xyz","\r","00 11 22 33 44 55"])rejects(()=>plan.macFormats(bad),/48 位/);
// Clipboard CSV formula injection, quote escaping, BOM, and complete row count.
const malicious=["=2+2"," +HYPERLINK(1)","-1","@SUM(3)","\tHARM","<script>alert(1)</script>",'名称"含,引号'];
const csv=makeCSV([malicious]);ok(csv.startsWith("\uFEFF"));ok(csv.includes("\"'=2+2\""));ok(csv.includes("\"' +HYPERLINK(1)\""));ok(csv.includes("\"'-1\""));ok(csv.includes("\"'@SUM(3)\""));ok(csv.includes("\"'\tHARM\""));ok(csv.includes('"名称""含,引号"'));ok(csv.endsWith("\r\n"));
ok(makeTSV([malicious]).includes("'=2+2\t' +HYPERLINK"));
const injected=calculate("vlsm",{parent:"192.0.2.0/24",mode:"hosts",demands:"<img src=x onerror=1>,5\n=2+2,5"});
eq(injected.rows[0][1],"<img src=x onerror=1>");
ok(makeCSV([injected.headers,...injected.rows]).includes("\"'=2+2\""));
// Independent differential oracle. Python produces deterministic random interval
// and mixed prefix cases with decimal boundaries, handles min/max /0 and all widths.
const py=spawnSync("python",["-c",`
import ipaddress as ip, json, random
r=random.Random(58391); vs=[]
for width in (32,128):
    A=ip.IPv4Address if width==32 else ip.IPv6Address
    for n in range(160):
        if n<10:
            a,b=0,(1<<width)-1
            if n: a,b=n,b-n
        elif n<50:
            a=r.getrandbits(width); b=min((1<<width)-1,a+r.randint(0,65535))
        else: a,b=sorted([r.getrandbits(width),r.getrandbits(width)])
        ref=ip.summarize_address_range(A(a),A(b))
        vs.append([str(A(a)),str(A(b)),[[str(int(x.network_address)),x.prefixlen] for x in ref]])
ags=[]
for width in (32,128):
    A=ip.IPv4Address if width==32 else ip.IPv6Address
    for n in range(100):
        base=r.getrandbits(width)&~((1<<min(width,14))-1)
        nets=[]
        for i in range(r.randint(1,20)):
            p=r.randint(max(0,width-14),width); k=min((1<<width)-1,base+r.randint(0,16383))
            nets.append(ip.ip_network((A(k),p),strict=False))
        ref=ip.collapse_addresses(nets)
        ags.append([[str(x) for x in nets],[[str(int(x.network_address)),x.prefixlen] for x in ref]])
print(json.dumps([vs,ags]))
`],{encoding:"utf8",maxBuffer:16*1024*1024});
ok(py.status===0,py.stderr);
const [vs,ags]=JSON.parse(py.stdout);
for(const [a,b,ref]of vs){
 const actual=rangeToCIDRs(a,b);
 eq(actual.rows.map(r=>[String(r.lo),r.p]),ref);
 let count=0n,last=actual.start-1n;
 for(const row of actual.rows){eq(row.lo,last+1n);eq(row.lo%row.count,0n);count+=row.count;last=row.hi;}
 eq(last,actual.end);eq(count,actual.count);
}
for(const [list,ref]of ags){
 const actual=aggregate(list.join("\n"));
 eq(actual.rows.map(r=>[String(r.lo),r.p]),ref);
 let count=0n;for(const row of actual.rows)count+=row.count;
 eq(count,actual.totals[32]+actual.totals[128]);
}
// Check VLSM randomized demand capacity, deterministic allocation, no collisions.
let seed=51772;
function rand(max){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%max;}
for(let t=0;t<120;t++){
 const counts=Array.from({length:1+rand(16)},()=>1+rand(500));
 const raw=counts.map((n,i)=>"net"+i+","+n).join("\n");
 const p=allocateVLSM("10.0.0.0/8",raw,"hosts");checkPlan(p);eq(p.rows.map(r=>Number(r.demand)),counts);
 const allocated=[...p.rows].sort((a,b)=>a.allocIndex-b.allocIndex);
 for(let i=1;i<allocated.length;i++)ok(allocated[i-1].size>=allocated[i].size,"largest block first");
}
console.log("network professional planning: "+checks+" assertions; 320 ranges + 200 aggregates checked against Python ipaddress; 120 randomized VLSM cases.");
