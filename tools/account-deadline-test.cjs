// Offline, no real endpoints or credentials. The same source is tested with synthetic Fetch streams.
// Usage: node tools/account-deadline-test.cjs [path/to/js/account.js]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(process.argv[2] || path.resolve(__dirname, '../js/account.js'), 'utf8');
const bridge = 'https://iti-api.netlify.app', worker = 'https://it-interview-stats.iti-interview.workers.dev';
const user = {id:7,email:'fixture@example.invalid',role:'user'};
const ok = {uid:7,epoch:0,cursor:0,changes:[],more:false};
const response = (body, status=200) => new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let total=0;
function stall(signal, status=200, header=true) {
  if (!header) return new Promise((_,rej)=>signal?.addEventListener('abort',()=>rej(new Error('aborted')),{once:true}));
  const stream = new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('{"uid":'));signal?.addEventListener('abort',()=>c.error(new Error('aborted')),{once:true});}});
  return new Response(stream,{status,headers:{'content-type':'application/json'}});
}
function fixture(opts={}) {
  const mem = new Map(Object.entries(opts.storage||{})), calls=[], events=[];
  const localStorage = {getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
  const context = {window:null, console, URL, Response, ReadableStream, TextEncoder, AbortController,
    navigator:{onLine:opts.online!==false}, U:{qs:()=>null}, localStorage, performance, Date,
    setTimeout:(fn,ms)=>setTimeout(fn,ms>=4000?Math.ceil(ms/400):ms===300?1:ms),clearTimeout,
    createLearningSync:()=>({sync:()=>Promise.resolve(false),switchTo:()=>Promise.resolve(),schedule:()=>{}}),
    App:{onAccountRefreshed:()=>events.push('refresh')},
    fetch:async (url,settings={})=>{
      const u=new URL(url,'https://site.invalid');
      const req={url:u,method:settings.method||'GET',signal:settings.signal,auth:settings.headers?.Authorization||null};
      calls.push(req);
      if(u.pathname==='/api-endpoints.json')return opts.config?opts.config(req):response({endpoints:[bridge,worker]});
      return opts.onRequest?opts.onRequest(req):response(ok);
    }
  };
  context.App._internals={renderTopbar:()=>{},setMain:()=>{},route:()=>{}};
  context.window=context;
  vm.runInNewContext(source,context);
  function login(){mem.set('acc_user',JSON.stringify(user));mem.set('acc_token','synthetic-only');}
  return {A:context.Account,mem,calls,events,login};
}
const countApi=f=>f.calls.filter(x=>x.url.pathname!=='/api-endpoints.json');
async function test(name,fn){await fn();total++;console.log('PASS',name);}
(async()=>{
 await test('匿名启动无配置下载、无探测；同步端点仍有官方双兜底',async()=>{
  const f=fixture();await pause(40);assert.equal(f.calls.length,0);assert.deepEqual(Array.from(f.A.endpoints()),[bridge,worker]);
 });
 await test('真正需要配置时并发只请求一次，缓存有效期间不重复请求',async()=>{
  const f=fixture();await Promise.all([f.A.ensureEndpoints(),f.A.ensureEndpoints()]);await f.A.ensureEndpoints();
  assert.equal(f.calls.length,1);assert.equal(f.calls[0].url.pathname,'/api-endpoints.json');assert.equal(f.calls[0].auth,null);
 });
 await test('配置正文停住也能退出，后续调用走内置兜底，不连续刷配置',async()=>{
  const f=fixture({config:r=>stall(r.signal)});f.login();
  const j=await f.A.call('GET','/me/learning');assert.equal(j.uid,7);assert.equal(f.calls[0].signal.aborted,true);
  await f.A.call('GET','/me/learning');assert.equal(f.calls.filter(x=>x.url.pathname==='/api-endpoints.json').length,1);
 });
 await test('正文200停住：GET 截止后仅切到第二个正式入口',async()=>{
  const f=fixture({onRequest:r=>r.url.origin===bridge?stall(r.signal):response(ok)});f.login();
  assert.equal((await f.A.call('GET','/me/learning')).uid,7);
  const c=countApi(f);assert.equal(c.length,2);assert.equal(c[0].url.origin,bridge);assert.equal(c[1].url.origin,worker);assert.equal(c[0].signal.aborted,true);assert.equal(f.mem.get('stats_api_pick'),worker);
 });
 await test('PUT正文200停住：WRITE-TIMEOUT，不切入口、不重放',async()=>{
  const f=fixture({onRequest:r=>stall(r.signal)});f.login();
  await assert.rejects(f.A.call('PUT','/me/learning',{uid:7}),e=>e.syncCode==='WRITE-TIMEOUT');assert.equal(countApi(f).length,1);assert.equal(countApi(f)[0].signal.aborted,true);assert.equal(f.mem.has('stats_api_pick'),false);
 });
 await test('PUT响应头也未收到：同样不重放，不声称成功',async()=>{
  const f=fixture({onRequest:r=>stall(r.signal,200,false)});f.login();
  await assert.rejects(f.A.call('PUT','/me/learning',{uid:7}),e=>e.syncCode==='WRITE-TIMEOUT');assert.equal(countApi(f).length,1);
 });
 await test('401正文超时：保留真实HTTP错误且不向第二入口重发认证',async()=>{
  const f=fixture({onRequest:r=>stall(r.signal,401)});f.login();
  await assert.rejects(f.A.call('GET','/me/learning'),e=>e.status===401);assert.equal(countApi(f).length,1);
 });
 await test('GET 503只读官方回退；PUT 503保持单次请求',async()=>{
  for(const m of ['GET','PUT']){
   const f=fixture({onRequest:r=>r.url.origin===bridge?response({},503):response(ok)});f.login();
   if(m==='GET'){assert.equal((await f.A.call(m,'/me/learning')).uid,7);assert.equal(countApi(f).length,2);}
   else {await assert.rejects(f.A.call(m,'/me/learning',{}),e=>e.status===503);assert.equal(countApi(f).length,1);}
  }
 });
 await test('完整错误回执保持形状校验：GET官方回退/PUT单次拒绝',async()=>{
  for(const m of ['GET','PUT']){
   const f=fixture({onRequest:r=>r.url.origin===bridge?new Response('<html>fixture</html>',{status:200}):response(ok)});f.login();
   if(m==='GET'){assert.equal((await f.A.call(m,'/me/learning')).uid,7);assert.equal(countApi(f).length,2);}
   else {await assert.rejects(f.A.call(m,'/me/learning',{}),e=>e.syncCode==='WRITE-SHAPE');assert.equal(countApi(f).length,1);}
  }
 });
 await test('等待中切换账号不继续携带旧凭据请求，不登记旧入口成功',async()=>{
  const f=fixture({onRequest:r=>{r.signal?.addEventListener('abort',()=>{});f.mem.set('acc_user',JSON.stringify({...user,id:8}));f.mem.set('acc_token','different-synthetic-only');return stall(r.signal);}});f.login();
  await assert.rejects(f.A.call('GET','/me/learning'),e=>String(e).includes('账号已切换'));assert.equal(countApi(f).length,1);assert.equal(f.mem.has('stats_api_pick'),false);
 });
 await test('实际登陆 GET 身份校验仍刷新自己的角色，同源配置不带凭据',async()=>{
  const f=fixture({storage:{acc_user:JSON.stringify(user),acc_token:'synthetic-only'},onRequest:r=>response({user:{...user,role:'expert'}})});
  await pause(40);assert.equal(f.A.getUser().role,'expert');assert.deepEqual(f.events,['refresh']);assert.equal(f.calls[0].auth,null);
 });
 await test('真实用户手动选入口：有界配置与实际探测，无额外认证信息',async()=>{
  const f=fixture();const r=await f.A.probeEndpoints();assert.equal(r[0].ok,true);assert.equal(f.calls.length,2);assert.equal(f.calls[1].url.pathname,'/stats');assert.equal(f.calls[1].auth,null);
 });
 console.log('TOTAL',total);
})().catch(e=>{console.error(e);process.exitCode=1;});
