'use strict';
const assert=require('node:assert/strict');
const har=require('../js/docs/local-net-pro-har.js');
let n=0;
function eq(a,b,m){assert.deepEqual(a,b,m);n++;}
function ok(x,m){assert.ok(x,m);n++;}
function throws(s,re){assert.throws(()=>har.parseHAR(s),re);n++;}
const make=entries=>JSON.stringify({log:{version:'1.2',entries}});
const row=(url='https://example.invalid/api',override={})=>({
  startedDateTime:'2026-01-01T00:00:00.000Z',
  request:{method:'GET',url,headers:[]}, response:{status:200},time:100,
  timings:{blocked:5,dns:10,connect:40,ssl:25,send:5,wait:35,receive:5},...override
});

let r=har.parseHAR(har.exampleText());
eq(r.total,5);eq(r.hostCount,3);eq(r.counts,{'1xx':0,'2xx':1,'3xx':2,'4xx':0,'5xx':1,'无HTTP状态':1});
eq(r.redirection,1);eq(r.notModified,1);eq(r.noStatus,1);
eq(r.measuredCount,4);eq(r.unknownDuration,1);eq(r.unknownStart,0);
eq(r.sum,2607);eq(r.windowMs,1980);eq(r.windowPartial,true);eq(r.inconsistent,0);
eq(r.top[0].status,503);eq(r.top[0].duration,1900);
eq(r.top[1].phases.ssl,30);eq(r.top[1].phases.connect,50);
eq(r.top.at(-1).duration,null);
ok(har.report(r).includes('并行'));ok(har.report(r).includes('TLS 包含在 connect'));
ok(!har.report(r).includes('2026-01-01'));ok(!har.report(r).includes('example.invalid'));

// The ssl figure is part of connect. Adding it would falsely create 125ms vs 100ms.
r=har.parseHAR(make([row()]));
eq(r.inconsistent,0);eq(r.top[0].knownPhases,6);eq(r.top[0].phases.ssl,25);
r=har.parseHAR(make([row('https://example.invalid',{timings:{blocked:5,dns:10,connect:40,ssl:60,send:5,wait:45,receive:5}})]));
eq(r.inconsistent,1);eq(r.top[0].phases.ssl,null);eq(r.top[0].mismatch,true);
r=har.parseHAR(make([row('https://example.invalid',{time:0,timings:{blocked:0,dns:-1,connect:-1,ssl:-1,send:0,wait:0,receive:0}})]));
eq(r.sum,0);eq(r.top[0].phases.dns,null);eq(r.top[0].phases.blocked,0);
r=har.parseHAR(make([row('https://example.invalid',{time:'100',startedDateTime:'2026-02-31T00:00:00Z',
  response:{status:'200'},timings:{blocked:'0',dns:-1,connect:null,ssl:0,send:0,wait:0,receive:-2}})]));
eq(r.unknownDuration,1);eq(r.noStatus,1);eq(r.unknownStart,1);eq(r.top[0].phases.blocked,null);eq(r.top[0].phases.receive,null);
eq(r.sum,null);eq(r.windowMs,null);
r=har.parseHAR(make([row('https://example.invalid',{startedDateTime:'2026-01-01T08:00:00+08:00'}),row('https://EXAMPLE.invalid:443/x',{startedDateTime:'2026-01-01T00:00:00.100Z'})]));
eq(r.hostCount,1);eq(r.top[0].host,r.top[1].host);eq(r.top[1].start,100);
eq(r.windowMs,200);eq(r.windowPartial,false);

const canaries=['private-domain-canary.test','user-name-canary','password-canary','query-canary','cookie-canary','auth-canary','body-canary','response-body-canary','method-xss-canary','header-xss-canary','timestamp-canary','unexpected-property-canary'];
const dirty=make([row('https://user-name-canary:password-canary@private-domain-canary.test/path?access_token=query-canary#<img>',
  {startedDateTime:'2026-01-01T00:00:00Z',request:{url:'https://user-name-canary:password-canary@private-domain-canary.test/path?access_token=query-canary',
  method:'<img src=x onerror=method-xss-canary>',headers:[{name:'Authorization',value:'auth-canary'},{name:'Cookie',value:'cookie-canary'},{name:'header-xss-canary',value:'<script>'}],
  postData:{text:'body-canary'},queryString:[{name:'token',value:'query-canary'}]},
  response:{status:401,content:{text:'response-body-canary'},headers:[{name:'Set-Cookie',value:'cookie-canary'}]},
  comment:'unexpected-property-canary',_time:'timestamp-canary',
  timings:{blocked:0,dns:0,connect:20,ssl:10,send:0,wait:80,receive:0}}),
  row('javascript:alert(1)',{request:{method:'GET',url:'javascript:alert(1)'},response:{status:0}})]);
r=har.parseHAR(dirty);const serialized=JSON.stringify(r)+har.report(r);
for(const c of canaries)ok(!serialized.includes(c),'Privacy leak: '+c);
ok(!serialized.includes('<img'));ok(!serialized.includes('javascript:'));ok(!serialized.includes('2026-01-01'));
eq(r.top[0].method,'未知');eq(r.top[1].scheme,'未知');eq(r.top[1].host,'未知主机');
eq(r.counts['4xx'],1);
ok(har.report(r).includes('不是页面'));ok(har.report(r).includes('不等于 0'));

const pathological='{"log":{"entries":[{"__proto__":{"polluted":true},"request":{"url":"https://example.invalid","method":"GET","__proto__":{"password":"BAD"}},"response":{"status":200},"timings":{"__proto__":{"wait":5}}}]}}';
r=har.parseHAR(pathological);ok(!Object.prototype.polluted);eq(r.top[0].phases.wait,null);ok(!JSON.stringify(r).includes('BAD'));
throws('',/粘贴/);throws('bad json has secret',/无法解析 HAR JSON/);throws('{"log":{}}',/log.entries/);
throws(make([]),/没有请求/);throws(make([null]),/无效请求/);
throws('x'.repeat(har.MAX_BYTES+1),/3 MiB/);throws('你'.repeat(Math.floor(har.MAX_BYTES/3)+1),/3 MiB/);
throws(make(Array.from({length:har.MAX_ENTRIES+1},()=>row())),/1000/);
r=har.parseHAR(make(Array.from({length:har.MAX_ENTRIES},(_,i)=>row('https://example.invalid/'+i))));
eq(r.total,1000);eq(r.top.length,12);eq(r.hostCount,1);eq(r.counts['2xx'],1000);
r=har.parseHAR(make([row('https://example.invalid',{time:999999999999, timings:{wait:999999999999}})]));
eq(r.unknownDuration,1);eq(r.top[0].phases.wait,null);
r=har.parseHAR(make([row('https://example.invalid',{time:1,timings:{wait:8,ssl:-1}})]));
eq(r.inconsistent,1);
console.log('HAR local evidence assertions passed: '+n+'; bounds, strict timing, SSL containment, privacy canaries, status, malformed input, prototype safety.');
