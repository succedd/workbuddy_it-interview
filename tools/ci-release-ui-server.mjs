/* Loopback-only CI replay. All historical J bytes below are synthetic; the
 * modern predecessor consists only of SHA-verified public archived assets. */
import {gunzipSync} from "node:zlib";
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import http from 'node:http';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';
import {allowed} from './release-assets.mjs';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.resolve(process.env.ITI_CI_DIST||path.join(repo,'dist')),port=Number(process.env.ITI_CI_PORT||4541);
const sha=b=>createHash('sha256').update(b).digest('hex'),read=(d,p)=>fs.readFileSync(path.join(d,p.replace(/^\//,''))),json=(d,p)=>JSON.parse(read(d,p));
const put=(d,p,b)=>{let f=path.join(d,p.replace(/^\//,''));fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
const valid=(b,e)=>e&&b.length===e.bytes&&sha(b)===e.sha256;
const current=json(dist,'release-manifest.json');let tmp=null;
const originalReviewedTarget=Number(process.env.ITI_QA_ORIGINAL_TARGET_ID||49),additionalReviewedTarget=Number(process.env.ITI_QA_REVIEWED_TARGET_ID||101);
if(!Number.isSafeInteger(originalReviewedTarget)||originalReviewedTarget<=0||!Number.isSafeInteger(additionalReviewedTarget)||additionalReviewedTarget<=0)throw Error('invalid QA reviewed target');
function predecessor(){
 if(process.env.ITI_CI_PREVIOUS_DIST){const d=path.resolve(process.env.ITI_CI_PREVIOUS_DIST);if(json(d,'release-manifest.json').version!==current.previous)throw Error('wrong previous fixture');return d;}
 const archive=path.join(repo,'release-history',current.previous),m=json(archive,'metadata.json');
 if(m.version!==current.previous||!m.qa)throw Error('previous release lacks CI-only exact replay metadata');
 const d=tmp=fs.mkdtempSync(path.join(os.tmpdir(),'iti-ci-previous-'));
 for(const [p,e] of Object.entries(m.assets)){
  if(!allowed(p))throw Error('unsafe archived path');
  const b=current.assets[p]?.sha256===e.sha256?read(dist,p):read(archive,'public'+p);
  if(!valid(b,e))throw Error('predecessor asset SHA '+p);
  put(d,p,b);put(d,'/__iti_release/'+e.sha256+p,b);
 }
 for(const [p,e] of Object.entries(m.documents)){
  if(!['/index.html','/screen-recorder.html'].includes(p))throw Error('unsafe archived document');
  const b=read(archive,'public'+p);if(!valid(b,e))throw Error('predecessor document SHA '+p);put(d,p,b);put(d,'/__iti_release/'+e.sha256+p,b);
 }
 for(const p of ['/sw.js','/_worker.js','/release-manifest.json']){const b=read(archive,'qa'+p);if(!valid(b,m.qa[p]))throw Error('predecessor QA SHA '+p);put(d,p,b);}
 return d;
}
const prior=predecessor(),old=json(prior,'release-manifest.json');
const dirs={current:dist,previous:prior};const workers={};for(const [k,d] of Object.entries(dirs))workers[k]=(await import('data:text/javascript;base64,'+read(d,'_worker.js').toString('base64'))).default;
// Known-safe simulation of the legacy 25j HTML/recent heading and its worker
// timeout/cache-first bug. No old application source, user data or contact detail.
const J='20261225j';
const Jhtml=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>QA synthetic legacy J</title><body><h1>合成旧版 J</h1><section class="learn-updates"><h2>最近更新</h2><a href="/tools">全部工具</a><p>在线录屏</p><p>AI 构图下载与安全补边优化</p><p>全站访问分布</p><p>首屏加载与弱网体验优化</p><p>HTML 在线运行体验修复</p></section><textarea id="legacy-draft"></textarea><script>window.PAGE_VER = "${J}";window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js?v='+PAGE_VER).catch(()=>{}));</script></body></html>`;
const Jworker=`const VERSION = "${J}";const CACHE='iti-pwa-v'+VERSION;
 self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(['/','/index.html','/sw.js']);await self.skipWaiting()})()));
 self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
 self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin||e.request.method!=='GET')return;
 if(e.request.mode==='navigate'&&['/','/index.html'].includes(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE),network=fetch(e.request,{cache:'reload'}).catch(()=>null);const slow=new Promise(r=>setTimeout(async()=>r(await c.match('/index.html')),2500));return (await Promise.race([network,slow]))||await c.match('/index.html')||Response.error()})());return;}
 if(u.pathname==='/sw.js'){e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match('/sw.js')||await fetch(e.request)})());return;} });`;
const types={'.zip':'application/zip','.msi':'application/octet-stream','.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.txt':'text/plain','.wasm':'application/wasm'};
function permitted(f){return !/(?:^|\/)(?:data\/local-backup\.json|backup|backups|dist_stale)(?:\/|$)/i.test(f)&&!f.includes('..')&&!f.includes('%')&&/^(?:__iti_release\/[a-f0-9]{64}\/(?:index\.html|screen-recorder\.html|offline\.html|js\/[a-zA-Z0-9._/-]+|css\/[a-zA-Z0-9._-]+|vendor\/[a-zA-Z0-9._/-]+|data\/(?:seed\.js|tech-maps\.json))|release-manifest\.json|index\.html|screen-recorder\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/[a-zA-Z0-9._/-]+|data\/(?:shards\/s\d+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js|build-info\.json)|(?:q|c|p)\/\d+\.html)$/.test(f);}
function fallback(f){return /^(?:assets\/|data\/(?:shards\/s\d+\.json|manifest\.json|version\.json|published\.json|build-info\.json)|(?:api-endpoints|manifest)\.json|(?:privacy|terms)\.html)/.test(f);}
function assetEnv(k){return{ASSETS:{fetch:async request=>{const p=new URL(request.url).pathname;if(k==='current'&&fault.includes('no-current-document')&&(p==='/'||p==='/index.html'||p==='/__iti_release/'+current.documents['/index.html'].sha256+'/'))return new Response('synthetic current archive unavailable',{status:503,headers:{'content-type':'text/plain'}});let f=p==='/'?'index.html':p==='/screen-recorder'?'screen-recorder.html':p.slice(1);if(/^__iti_release\/[a-f0-9]{64}\/$/.test(f))f+='index.html';else if(/^__iti_release\/[a-f0-9]{64}\/(?:screen-recorder|index|offline)$/.test(f))f+='.html';if(!permitted(f))return new Response('missing',{status:404});let base=dirs[k],full=path.resolve(base,f);if(!full.startsWith(base+path.sep))return new Response('missing',{status:404});if(!fs.existsSync(full)&&k==='previous'&&fallback(f)){base=dist;full=path.resolve(base,f);}let type=types[path.extname(full)];if(!type||!full.startsWith(base+path.sep))return new Response('missing',{status:404});try{const actual=fs.realpathSync(full);if(!actual.startsWith(base+path.sep))return new Response('missing',{status:404});return new Response(fs.readFileSync(actual),{headers:{'content-type':type}});}catch(_){return new Response('missing',{status:404});}}}}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let phase='current',fault='',requests=[];
function jResponse(u){if(u.pathname==='/sw.js')return new Response(Jworker,{headers:{'content-type':'application/javascript','cache-control':'no-store'}});return new Response(Jhtml,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});}
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://127.0.0.1:'+port);if(url.pathname==='/__ci_control'){
  if(url.searchParams.has('phase'))phase=url.searchParams.get('phase');if(url.searchParams.has('fault'))fault=url.searchParams.get('fault');if(url.searchParams.has('clear'))requests=[];
  res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify({phase,fault,current:current.version,previous:old.version,requests}));return;}
 const k=phase,mode=fault,p=url.pathname;let out;
 if(k!=='j'&&mode.includes('slow-recorder-exit')&&['/tools','/learn','/interview'].includes(p))await sleep(4500);
 if(k!=='j'&&mode.includes('slow-home')&&['/','/index.html'].includes(p))await sleep(3300);
 if(k!=='j'&&mode.includes('delay-light')&&['/css/bundle.css','/js/bundle/bundle-fast.js'].includes(p))await sleep(15000);
 if(k!=='j'&&mode.includes('delay-optional')&&['/js/update-manager.js','/js/docs/lazy-home.js'].includes(p))await sleep(15000);
 if(k!=='j'&&mode.includes('delay-bank')&&/^\/data\/(?:manifest\.json|shards\/)/.test(p))await sleep(10000);
 if(k==='previous'&&mode.includes('synthetic-previous-bank')&&(['/data/published.json','/data/version.json','/data/manifest.json'].includes(p)||/^\/data\/shards\/s\d+\.json$/.test(p))){
  // Portable previous-K fixtures: real legacy manifest-v1/9 shard schema built
  // from approved current public data, previous exact K epoch, and invented
  // answer/body for one newly revised ID. No historical answer or user data.
  // K cold startup uses its manifest rather than a blocked whole-bank fallback.
  if(current.version!=='20261227l'||old.version!=='20261227k')throw Error('synthetic previous bank is restricted to initial K-to-L regression');
  const payload=json(dist,p);payload.version=131;payload.publishedAt=1798357328194;
  delete payload.qualityRelease;delete payload.qualityReceipt;
  if(p==='/data/published.json'||p.startsWith('/data/shards/')){
   const q=payload.questions.find(x=>x.id===101);if(q){q.body='synthetic prior K body for QA';q.answer='synthetic prior K answer for QA';}
  }
  out=new Response(JSON.stringify(payload),{headers:{'content-type':'application/json','cache-control':'no-store'}});
 }
 else if(k==='current'&&(mode.includes('bad-reviewed-bank')||mode.includes('bad-reviewed-new-bank'))&&p==='/data/published.json')out=new Response('synthetic fallback unavailable',{status:503,headers:{'cache-control':'no-store'}});
 else if(mode.includes('bad-prompt-tool')&&p==='/js/local-prompt.js')out=new Response('window.__QA_BAD_PROMPT__=true;',{status:200,headers:{'cache-control':'no-store','content-type':'application/javascript'}});
 else if(mode.includes('bad-net-pro-plan')&&p==='/js/docs/local-net-pro-plan.js')out=new Response('synthetic module failure',{status:503,headers:{'cache-control':'no-store','content-type':'text/plain'}});
 else if(mode.includes('no-worker')&&p==='/sw.js')out=new Response('temporary synthetic worker failure',{status:503,headers:{'cache-control':'no-store','content-type':'text/plain'}});
 else if(k!=='j'&&mode.includes('bad-doc-body')&&p==='/js/docs/lazy-body-ops.js')out=new Response('temporary public tutorial failure',{status:503,headers:{'cache-control':'no-store'}});
 else if(mode==='manifest-gap'&&(p==='/release-manifest.json'||p==='/'&&!url.searchParams.has('iti_doc')))out=new Response('temporary manifest and HTML outage',{status:503,headers:{'cache-control':'no-store'}});
 else if(mode==='one-page-failure'&&(url.searchParams.has('iti_doc')||p==='/tools'&&!requests.some(x=>x.path==='/tools')))out=new Response('temporary document outage',{status:503,headers:{'cache-control':'no-store'}});
 else if(mode.includes('no-verified-document')&&(url.searchParams.has('iti_doc')||['/','/index.html','/tools/network-toolbox'].includes(p)))out=new Response('synthetic source unavailable',{status:503,headers:{'cache-control':'no-store','content-type':'text/plain'}});
 else if(k==='j'||mode.includes('stale-home')&&['/','/index.html'].includes(p)&&!url.searchParams.has('iti_doc')||mode.includes('stale-deep')&&['/tools/network-toolbox','/tools','/learn'].includes(p)&&!url.searchParams.has('iti_doc')||mode.includes('old-worker')&&p==='/sw.js'&&url.searchParams.get('v')===J)out=jResponse(url);
 else {const headers={...req.headers,'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'};out=await workers[k].fetch(new Request(url,{method:req.method,headers}),assetEnv(k));}
 const h=Object.fromEntries(out.headers.entries());let bytes=Buffer.from(await out.arrayBuffer());
 // Compare document sizes on the same decoded bytes that a browser verifies.
 // Run the existing synthetic corruption fixtures on decoded content, too.
 const gzip=h["content-encoding"]==="gzip",wireBytes=bytes.length;
 if(gzip&&mode.includes("carrier-")&&url.searchParams.get("iti_format")==="bytes"){
  bytes=gunzipSync(bytes);delete h["content-encoding"];delete h["content-length"];
 }
 if(k==='current'&&/^\/data\/shards\/s\d+\.json$/.test(p)&&out.status===200){
  if(mode.includes('slow-reviewed-shard'))await sleep(1800);
  if(mode.includes('bad-reviewed-bank')||mode.includes('bad-reviewed-new-bank')){
   const payload=JSON.parse(bytes.toString('utf8'));
   // Synthetically corrupt a real approved question's text, while keeping
   // schema/version/count/IDs intact. Test the content guard, not just shape.
   const q=payload.questions.find(x=>x.id===(mode.includes('bad-reviewed-new-bank')?additionalReviewedTarget:originalReviewedTarget));
   if(q){q.answer='synthetic corrupted answer for QA';bytes=Buffer.from(JSON.stringify(payload));delete h['content-length'];delete h['etag'];}
  }
 }
 // Controlled edge layer, AFTER the real Pages Worker and its exact-document
 // validation. No actual external analytics script or private data is loaded.
 if(out.status===200&&/^text\/html\b/i.test(h['content-type']||'')&&
   (mode.includes('edge-html-transform')||mode.includes('edge-respect-no-transform')&&!/no-transform/i.test(h['cache-control']||''))){
  const beacon='<script data-cf-beacon="synthetic-ci-only">window.__CI_EDGE_BEACON__=true;</script>';
  bytes=Buffer.from(bytes.toString('utf8').replace('</body>',beacon+'</body>'));
  delete h['content-length'];delete h['etag'];
 }
 if(out.status===200&&url.searchParams.get('iti_format')==='bytes'){
  if(mode.includes('carrier-truncated'))bytes=bytes.subarray(0,Math.max(1,bytes.length-30));
  if(mode.includes('carrier-wrong-mime'))h['content-type']='text/html; charset=utf-8';
  if(mode.includes('carrier-corrupt')){bytes=Buffer.from(bytes);bytes[Math.floor(bytes.length/2)]^=1;}
  if(mode.includes('carrier-fake'))bytes=Buffer.from(JSON.stringify({schema:1,version:current.version,html:'<h1>untrusted fake carrier</h1>'}));
  if(mode.includes('carrier-missing-csp'))delete h['content-security-policy'];
  if(mode.includes('carrier-weak-csp'))h['content-security-policy']="default-src *; script-src * 'unsafe-inline'; object-src *";
  if(mode.includes('carrier-truncated')||mode.includes('carrier-wrong-mime')||mode.includes('carrier-corrupt')||mode.includes('carrier-fake')){delete h['content-length'];delete h['etag'];}
 }
 if(mode.includes('bad-optional')&&k==='current'&&['/js/update-manager.js','/js/docs/lazy-home.js'].includes(p)){bytes=Buffer.from('window.__CI_BAD_OPTIONAL__=true;');h['cache-control']='no-store';delete h['content-length'];delete h['etag'];}
 if(mode.includes('corrupt')&&k==='current'&&p==='/js/update-manager.js'&&url.searchParams.has('h')){bytes=Buffer.from('/* intentionally corrupt public module */');h['cache-control']='no-store';delete h['content-length'];delete h['etag'];}
 requests.push({phase:k,path:p,query:url.search,status:out.status,wireBytes,bytes:h["content-encoding"]==="gzip"?gunzipSync(bytes).length:bytes.length,cache:h['cache-control']||''});
 if(res.destroyed)return;
 res.writeHead(out.status,h);
 // Emulate the edge having sent HTTP 200 and a partial body, then stalling.
 // Keep the retry on the real Worker path, with its complete encoded response.
 const firstStall=(name,match)=>mode===name&&match(requests.at(-1))&&requests.filter(match).length===1;
 if(out.status===200&&(
    firstStall("stall-document-once",r=>r.query.includes("iti_format=bytes"))||
    firstStall("stall-manifest-once",r=>r.path==="/release-manifest.json"))){
  res.write(bytes.subarray(0,16));
  const timer=setTimeout(()=>res.end(bytes.subarray(16)),45000);
  res.on("close",()=>clearTimeout(timer));
  return;
 }
 res.end(bytes);
}catch(e){res.writeHead(500);res.end('CI fixture '+e.name);}});
server.listen(port,'127.0.0.1',()=>console.log('CI_QA_READY',current.version,old.version,port));
function shutdown(){server.close(()=>{if(tmp)fs.rmSync(tmp,{recursive:true,force:true});process.exit(0)});setTimeout(()=>{if(tmp)fs.rmSync(tmp,{recursive:true,force:true});process.exit(0)},1000).unref();}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
