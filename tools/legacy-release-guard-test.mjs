/* Actual built Worker: stale HTTP200 shell cannot pass; no old private bytes. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),d=path.join(root,'dist'),m=JSON.parse(fs.readFileSync(path.join(d,'release-manifest.json'),'utf8'));
const Worker=(await import('data:text/javascript;base64,'+fs.readFileSync(path.join(d,'_worker.js')).toString('base64'))).default;
const old='<!doctype html><html lang="zh-CN"><script>window.PAGE_VER = "20261225j";</script><h2>最近更新</h2><p>在线录屏</p><p>全部工具</p></html>';
const canonical='/__iti_release/'+m.documents['/index.html'].sha256+'/index';let fault='',reads=[],pass=0;
const env={ASSETS:{fetch:async req=>{const u=new URL(req.url);reads.push({path:u.pathname,query:u.search,conditional:!!req.headers.get('if-none-match')||!!req.headers.get('if-modified-since')});
 if(u.pathname===canonical&&fault==='j')return new Response(old,{headers:{'content-type':'text/html'}});
 if(u.pathname===canonical&&fault==='missing')return new Response('not found',{status:404});
 if(!/^\/(?:sw\.js|release-manifest\.json|__iti_release\/[a-f0-9]{64}\/(?:index|screen-recorder|offline|js\/[a-zA-Z0-9._/-]+|css\/[a-zA-Z0-9._-]+|vendor\/[a-zA-Z0-9._-]+))$/.test(u.pathname)||u.pathname.includes('..'))return new Response('not found',{status:404});
 let f=path.join(d,u.pathname);if(!path.extname(f))f+='.html';
 let ct={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json'}[path.extname(f)];try{return new Response(fs.readFileSync(f),{headers:{'content-type':ct,'etag':'"fixture"','cache-control':'public, max-age=31536000'}})}catch(_){return new Response('not found',{status:404});}
}}};
const req=(p,host='itinterview.com.cn')=>new Request('https://'+host+p,{headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36','if-none-match':'"stale-legacy"','if-modified-since':'Fri, 25 Dec 2026 00:00:00 GMT','sec-fetch-site':'same-origin'}});
const sha=async r=>createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex');
const ok=(v,t)=>{assert.ok(v,t);pass++;console.log('PASS',t)};
const actualSw=createHash('sha256').update(fs.readFileSync(path.join(d,'sw.js'))).digest('hex');
for(const p of ['/sw.js','/sw.js?v=20261225j','/sw.js?v=20261226a','/sw.js?v=20261226e']){
 reads=[];const r=await Worker.fetch(req(p),env);ok(r.status===200&&await sha(r)===actualSw&&r.headers.get('cache-control').includes('no-store')&&r.headers.get('service-worker-allowed')==='/'&&reads.length===1&&reads[0].path==='/sw.js'&&!reads[0].query&&!reads[0].conditional,'legacy/current worker URL gets current exact bytes, no cache '+p);
}
for(const host of ['itinterview.com.cn','www.itinterview.com.cn','it-interview-889.pages.dev']){
 for(const p of ['/?v=20261225j','/index.html','/learn','/interview','/tools','/practice/interviews','/docs/ops','/about','/updates']){
  reads=[];const r=await Worker.fetch(req(p,host),env);ok(r.status===200&&await sha(r)===m.documents['/index.html'].sha256&&r.headers.get('cache-control').includes('no-store')&&reads.length===1&&reads[0].path===canonical&&!reads[0].conditional,host+' exact current shell '+p);
 }
}
for(const kind of ['j','missing'])for(const p of ['/','/learn']){fault=kind;reads=[];const r=await Worker.fetch(req(p),env);ok(r.status===503&&r.headers.get('cache-control').includes('no-store')&&(await r.text()).includes('暂时无法加载安全版本')&&reads.length===1,'refuse '+kind+' compromised current physical HTML without loop '+p);}
fault='';const css=m.assets['/css/bundle.css'];const r=await Worker.fetch(req('/css/bundle.css?h='+css.sha256),env);ok(r.status===200&&await sha(r)===css.sha256&&r.headers.get('cache-control').includes('immutable'),'unchanged content-addressed static cache semantics');
for(const p of ['/js/app.js?v=20261225j','/js/bundle/bundle-app.js?v=20261225j']){const r=await Worker.fetch(req(p),env);ok(r.status===404,'never publish old startup bytes '+p);}
console.log('LEGACY_RELEASE_GUARD_PASS',pass);
