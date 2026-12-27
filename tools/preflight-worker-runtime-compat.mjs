import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
// QA-only: both arguments are the already built exact public candidate/previous
// dist roots. No actual network, users, real provider requests or secrets.
assert.equal(process.argv.length,4,'expected two public dist directories');
const dirs={K:path.resolve(process.argv[2]),L:path.resolve(process.argv[3])};
assert.equal(path.basename(dirs.K),'dist');assert.equal(path.basename(dirs.L),'dist');
const actualWorker=path.join(path.dirname(dirs.L),'cloudflare/ai-revision-worker-v2.mjs');
assert.equal(createHash('sha256').update(fs.readFileSync(actualWorker)).digest('hex'),'135409a3c05ec456e553d1ebf49cb6825a38e564c8fd22d59f077c915aba1625');
const {createPublicationSource}=await import(pathToFileURL(actualWorker).href);
const sha=b=>createHash('sha256').update(b).digest('hex');
assert.equal(sha(fs.readFileSync(path.join(dirs.L,'release-manifest.json'))),'040bdbc89082c032fc5aa7b574c54f11582c2766ff78691d0a4e3a68d752b72c');
const read=(d,p)=>fs.readFileSync(path.join(d,p));
const json=(d,p)=>JSON.parse(read(d,p));
const loaders={};
for(const [name,d] of Object.entries(dirs)){
 const raw=read(d,'_worker.js');
 const pages=(await import('data:text/javascript;base64,'+raw.toString('base64'))).default;
 const env={ASSETS:{async fetch(request){
  const pathname=new URL(request.url).pathname,local=path.resolve(d,'.'+pathname);
  assert.ok(local.startsWith(d+'/'),'synthetic actual Pages asset traversal');
  if(!fs.existsSync(local)||!fs.statSync(local).isFile())return new Response('missing',{status:404});
  const contentType=local.endsWith('.json')?'application/json; charset=utf-8':'application/octet-stream';
  return new Response(read(d,pathname.slice(1)),{status:200,headers:{'content-type':contentType}});
 }}};
 loaders[name]=async(target,headers)=>pages.fetch(new Request(target,{method:'GET',headers}),env,{waitUntil(){}});
}
// No actual network permitted; the only fetcher below calls real compiled public Pages workers in memory.
globalThis.fetch=async()=>{throw new Error('NO EXTERNAL NETWORK IN COMPAT REVIEW')};
let current='K',fault='',calls=[];
const base='https://itinterview.com.cn';
const fetcher=async(target,opts)=>{
 assert.ok(target.startsWith(base+'/'));
 assert.equal(opts.method,'GET');
 assert.equal(opts.redirect,'manual');
 assert.equal(Object.hasOwn(opts,'cache'),false,'old runtime rejects Request.cache');
 assert.equal(opts.cf.cacheTtlByStatus['100-599'],-1);
 assert.equal(opts.cf.cacheEverything,false);
 assert.equal(opts.headers['cache-control'],'no-cache, no-store');
 assert.equal(opts.headers['pragma'],'no-cache');
 assert.equal(opts.headers['user-agent'],'IT-Zhihui-AIRevision/2.0');
 calls.push({release:current,path:new URL(target).pathname});
 const raw=await loaders[current](target,opts.headers);
 const headers=new Headers(raw.headers);
 let status=raw.status,url=target,redirected=false;
 if(fault==='cache')headers.delete('cache-control');
 if(fault==='url')url=base+'/another.json';
 if(fault==='redirected')redirected=true;
 if(fault==='location')headers.set('location',base+'/other');
 if(fault==='mime')headers.set('content-type','text/html');
 if(fault==='partial')status=206;
 // The standard network URL metadata is simulated explicitly. The headers,
 // status and bytes otherwise came from actual built public Pages worker code.
 const r=new Response(await raw.arrayBuffer(),{status,headers});
 Object.defineProperties(r,{url:{value:url},redirected:{value:redirected}});
 return r;
};
const stats=new Map(),env={STATS:{get:async k=>stats.get(k)??null,put:async(k,v)=>stats.set(k,v)}};
const source=createPublicationSource({fetcher});
const k=await source.current(env);
assert.equal(k.profile.release,'20261227k');assert.equal(k.profile.version,131);
assert.equal(sha(read(dirs.K,'release-manifest.json')),'ce6d2157e8ef2344e51e0b61ae92efa0f58fc87024b5510485ae677827239bfd');
assert.deepEqual(calls,[{release:'K',path:'/release-manifest.json'}]);assert.ok(await source.lookup(k,101));
console.log('PASS exact compiled K carrier, no-store headers, compatible fixed request, precise migration');
current='L';calls=[];
const l=await source.current(env);
assert.equal(l.profile.release,'20261227l');assert.equal(l.profile.version,132);
assert.equal(l.count,2290);assert.equal(l.profile.bankSha,sha(read(dirs.L,'data/published.json')));
assert.deepEqual(new Set(calls.map(x=>x.path)),new Set(['/release-manifest.json','/release-info.json','/ai-revision/version','/ai-revision/publication']));
const receipt=json(dirs.L,'release-manifest.json').aiRevision;
for(const [ref,p] of [['publication','data/ai-revision-publication.json'],['releaseInfo','release-info.json'],['dataVersion','data/version.json']]){
 const b=read(dirs.L,p);assert.equal(receipt[ref].sha256,sha(b));assert.equal(receipt[ref].bytes,b.length);
}
console.log('PASS compiled L exact three metadata and current formal carrier bindings');
const bank=json(dirs.L,'data/published.json');calls=[];
for(let bucket=0;bucket<9;bucket++){
 const q=bank.questions.find(q=>q.id%9===bucket);assert.ok(q);
 const split='data/ai-revision-index/'+l.profile.version+'-'+l.profile.at+'/'+bucket+'.json';
 const raw=read(dirs.L,split),meta=l.shards[bucket];
 assert.equal(meta.sha,sha(raw));assert.equal(meta.bytes,raw.length);
 assert.deepEqual(await source.lookup(l,q.id),JSON.parse(raw).rows[q.id]);
}
assert.equal(calls.length,9);assert.equal(new Set(calls.map(x=>x.path)).size,9);
console.log('PASS all nine actual compiled L public digest index routes and precise row proofs');
for(const generation of ['K','L'])for(const p of ['/data/version.json','/data/published.json']){
 const r=await loaders[generation](base+p,{'accept':'application/json','user-agent':'IT-Zhihui-AIRevision/2.0'});
 assert.equal(r.status,403,generation+' '+p);
}
console.log('PASS original /data routes remain protected in both actual compiled Pages workers');
for(const f of ['cache','url','redirected','location','mime','partial']){
 fault=f;await assert.rejects(createPublicationSource({fetcher}).current({}));fault='';
}
console.log('PASS strict response rejections against actual compiled metadata fixture (cache/url/redirect/Location/MIME/partial)');
current='K';await assert.rejects(source.current(env));
console.log('PASS monotonic current L proof refuses replayed exact K');
console.log(JSON.stringify({checks:6,actualPagesSource:true,actualWorkerSource:true,syntheticTransportMetadata:true,realNetwork:0,realKV:0,realD1:0,realAI:0}));

// The old production Worker hash was independently verified against the public
// K source. Test its real non-AI routes and the new exact dashboard candidate
// with in-memory KV and a D1 stub that must never be reached.
{
const oldBackend=fs.readFileSync(path.join(path.dirname(dirs.K),'cloudflare/worker.js'));
assert.equal(sha(oldBackend),'5e5f78a5ac00569b27135251bbccaf9f908e2ba7b78cdc53eca445b46a86a5ef');
const K=(await import('data:text/javascript;base64,'+oldBackend.toString('base64'))).default;
const newBackend=path.join(path.dirname(dirs.L),'cloudflare/worker-dashboard.mjs');
assert.equal(sha(fs.readFileSync(newBackend)),'b8e9182ab2c5b1b6e544b7435dc35e6ae9ec20c342e7b02cd7562249661d644c');
const N=(await import(pathToFileURL(newBackend).href)).default;
const env=()=>{const data=new Map(),db={prepare(){throw Error('must stop at missing user session before querying D1')}};return {data,e:{STATS:{get:async k=>data.get(k)??null,put:async(k,v)=>data.set(k,v),list:async({prefix})=>({keys:[...data.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name}))})},USERS:db}}};
const a=env(),b=env();const paths=[['POST','/visit'],['POST','/view?id=49'],['POST','/interviewed?id=101'],['GET','/interviewed?id=101'],['GET','/interviewed/top?limit=5'],['GET','/stats'],['POST','/view'],['GET','/interviewed'],['OPTIONS','/me/learning'],['GET','/auth/me'],['GET','/me/learning'],['PUT','/me/learning'],['GET','/me/data'],['PUT','/me/data'],['DELETE','/me/data'],['POST','/auth/password'],['POST','/auth/logout'],['POST','/auth/delete'],['GET','/me/reports'],['POST','/me/reports']];
function request(method,p,origin='https://itinterview.com.cn'){return new Request('https://synthetic-worker.invalid'+p,{method,headers:{origin}})}
async function answer(w,r,e){const x=await w.fetch(r,e,{waitUntil(){}}),t=await x.text();let body=t;try{body=JSON.parse(t);delete body.updatedAt;}catch(_){}return {status:x.status,headers:Object.fromEntries(x.headers),body};}
for(const [method,p] of paths){const x=await answer(K,request(method,p),a.e),y=await answer(N,request(method,p),b.e);assert.deepEqual(y,x,p);assert.deepEqual([...a.data],[...b.data]);if(p==='/auth/me'||p==='/me/learning'||p==='/me/data')if(method!=='OPTIONS')assert.equal(y.status,401);console.log('PASS',method,p,'status',y.status);}
const k=await answer(K,request('OPTIONS','/stats','https://outside.invalid'),a.e),n=await answer(N,request('OPTIONS','/stats','https://outside.invalid'),b.e);assert.deepEqual(k,n);assert.ok(!n.headers['access-control-allow-origin']);console.log('PASS pre-existing CORS denied origin unchanged');
console.log(JSON.stringify({nonAiRouteChecks:paths.length+1,externalRequests:0,realAccounts:0,realKV:0,realD1:0}));
console.log("WORKER_RUNTIME_COMPAT_PUBLIC_METADATA_PASS 6 groups + 21 non-AI route checks; external requests=0");

}
