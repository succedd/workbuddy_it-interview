/* Actual built Worker: normal Pages index canonicalization, safe bounded fallback,
 * legacy script query and old HTTP200 shell rejection. No old private bytes. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),d=path.resolve(process.env.ITI_HOTFIX_DIST||path.join(root,'dist')),m=JSON.parse(fs.readFileSync(path.join(d,'release-manifest.json'),'utf8'));
const Worker=(await import('data:text/javascript;base64,'+fs.readFileSync(process.env.ITI_HOTFIX_WORKER||path.join(d,'_worker.js')).toString('base64'))).default;
const legacy='<!doctype html><html lang="zh-CN"><script>window.PAGE_VER = "20261225j";</script><h2>最近更新</h2><p>在线录屏</p><p>全部工具</p></html>';
const base='/__iti_release/'+m.documents['/index.html'].sha256,canonical=base+'/';let fault='',reads=[],pass=0;
const prevPath=path.join(d,'..','release-history',m.previous,'metadata.json');let prev=null;try{prev=JSON.parse(fs.readFileSync(prevPath))}catch(_){}
assert.ok(prev?.documents?.['/index.html']?.sha256,'test requires actual previous archive metadata');
const prevBase='/__iti_release/'+prev.documents['/index.html'].sha256,prevCanonical=prevBase+'/';
const currentBytes=fs.readFileSync(path.join(d,'index.html')),previousBytes=fs.readFileSync(path.join(d,prevBase,'index.html'));
// A same-length corruption must be rejected by digest, not just length.
function corrupt(bytes){const x=Buffer.from(bytes);x[x.length-1]^=1;return x;}
const env={ASSETS:{fetch:async req=>{const u=new URL(req.url);reads.push({path:u.pathname,query:u.search,conditional:!!req.headers.get('if-none-match')||!!req.headers.get('if-modified-since')});
 // Pages clean-URL shape: index.html maps to its containing directory; /index
 // can redirect or be rewritten. Reproduce this rather than assuming /index==index.html.
 if(u.pathname===base+'/index'||u.pathname===base+'/index.html')return new Response(null,{status:301,headers:{location:canonical}});
 if(u.pathname===prevBase+'/index'||u.pathname===prevBase+'/index.html')return new Response(null,{status:301,headers:{location:prevCanonical}});
 if(u.pathname==='/'){
  if(fault==='root-j'||fault==='both-j'||fault==='all-j')return new Response(legacy,{headers:{'content-type':'text/html'}});
  if(fault==='redirect301'||fault==='redirect302')return new Response(null,{status:Number(fault.slice(-3)),headers:{location:'/index.html'}});
  if(fault==='root-missing'||fault==='both-missing'||fault==='all-missing')return new Response('missing',{status:404});
  if(fault==='both-corrupt'||fault==='all-corrupt')return new Response(corrupt(currentBytes),{headers:{'content-type':'text/html'}});
  if(fault==='wrong-type')return new Response(fs.readFileSync(path.join(d,'index.html')),{headers:{'content-type':'text/plain'}});
  return new Response(fs.readFileSync(path.join(d,'index.html')),{headers:{'content-type':'text/html; charset=utf-8','etag':'"root"'}});
 }
 if(u.pathname===canonical){
  if(fault==='both-j'||fault==='all-j'||fault==='archive-j')return new Response(legacy,{headers:{'content-type':'text/html'}});
  if(fault==='both-missing'||fault==='all-missing'||fault==='archive-missing')return new Response('missing',{status:404});
  if(fault==='both-corrupt'||fault==='all-corrupt'||fault==='archive-corrupt')return new Response(corrupt(currentBytes),{headers:{'content-type':'text/html'}});
  return new Response(fs.readFileSync(path.join(d,base,'index.html')),{headers:{'content-type':'text/html; charset=utf-8','etag':'"directory"'}});
 }
 if(u.pathname===prevCanonical){
  if(fault==='previous-j'||fault==='all-j')return new Response(legacy,{headers:{'content-type':'text/html'}});
  if(fault==='previous-missing'||fault==='all-missing')return new Response('missing',{status:404});
  if(fault==='previous-corrupt'||fault==='all-corrupt')return new Response(corrupt(previousBytes),{headers:{'content-type':'text/html'}});
  if(fault==='previous-type')return new Response(previousBytes,{headers:{'content-type':'text/plain'}});
  return new Response(previousBytes,{headers:{'content-type':'text/html; charset=utf-8','etag':'"previous"'}});
 }
 if(!/^\/(?:sw\.js|release-manifest\.json|__iti_release\/[a-f0-9]{64}\/(?:screen-recorder|offline|js\/[a-zA-Z0-9._/-]+|css\/[a-zA-Z0-9._-]+|vendor\/[a-zA-Z0-9._/-]+))$/.test(u.pathname)||u.pathname.includes('..'))return new Response('not found',{status:404});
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
 for(const p of ['/?v=20261225j','/?iti_prepare='+m.version,'/index.html','/learn','/interview','/tools','/practice/interviews','/docs/ops','/about','/updates']){
  reads=[];const r=await Worker.fetch(req(p,host),env);ok(r.status===200&&await sha(r)===m.documents['/index.html'].sha256&&r.headers.get('cache-control').includes('no-store')&&reads.length===1&&reads[0].path==='/'&&!reads[0].conditional,host+' exact current deployed standard root '+p);
 }
}
for(const kind of ['root-j','redirect301','redirect302','wrong-type','root-missing'])for(const p of ['/?iti_prepare='+m.version,'/learn']){
 fault=kind;reads=[];const r=await Worker.fetch(req(p),env);ok(r.status===200&&await sha(r)===m.documents['/index.html'].sha256&&reads.length===2&&reads[0].path==='/'&&reads[1].path===canonical&&reads.every(x=>!x.conditional),'fallback exact Pages canonical directory '+kind+' '+p);
}
for(const kind of ['both-j','both-missing'])for(const p of ['/','/learn','/?iti_prepare='+m.version]){
 fault=kind;reads=[];const r=await Worker.fetch(req(p),env);ok(r.status===503&&r.headers.get('cache-control').includes('no-store')&&(await r.text()).includes('暂时无法加载安全版本')&&reads.length===2,'refuse '+kind+' invalid HTML from both sources without loop '+p);
}
fault='';const css=m.assets['/css/bundle.css'];const r=await Worker.fetch(req('/css/bundle.css?h='+css.sha256),env);ok(r.status===200&&await sha(r)===css.sha256&&r.headers.get('cache-control').includes('immutable'),'unchanged content-addressed static cache semantics');
for(const p of ['/js/app.js?v=20261225j','/js/bundle/bundle-app.js?v=20261225j']){const r=await Worker.fetch(req(p),env);ok(r.status===404,'never publish old startup bytes '+p);}

for(const v of [m,prev].filter(Boolean)){const r=await Worker.fetch(req('/tools/screen-recorder?v='+v.version),env);ok(r.status===200&&await sha(r)===v.documents['/screen-recorder.html'].sha256&&r.headers.get('content-security-policy').includes("connect-src 'none'")&&r.headers.get('permissions-policy').includes('camera=()'),'isolated exact recorder remains protected '+v.version);}
// Exact document recovery: only the current or immediately previous public
// shell with its own pinned digest; never an arbitrary path, old version,
// retired bytes, conditional 304, or silent substituted document.
const docHash=v=>v.documents['/index.html'].sha256;
const exactQuery=v=>'iti_prepare='+v.version+'&iti_doc='+docHash(v);
const exactURL=(p,v)=>p+'?'+exactQuery(v);
for(const p of ['/','/index.html'])for(const v of [m,prev]){
 fault='';reads=[];const r=await Worker.fetch(req(exactURL(p,v)),env);
 ok(r.status===200&&await sha(r)===docHash(v)&&r.headers.get('cache-control')?.includes('no-store')&&r.headers.get('content-type')?.startsWith('text/html')&&reads.length===1&&reads.every(x=>!x.conditional&&!x.query&&x.path===(v===m?canonical:prevCanonical)),'exact pinned '+v.version+' document '+p+', conditional headers stripped, no-store');
}
for(const p of [
 '/?'+exactQuery(m)+'&iti_prepare='+m.version,
 '/?'+exactQuery(m)+'&iti_doc='+docHash(m),
 '/?'+exactQuery(m)+'&unrelated=1',
 '/?iti_prepare='+m.version+'&iti_prepare='+prev.version+'&iti_doc='+docHash(m),
 '/?iti_prepare='+m.version+'&iti_doc='+docHash(m)+'&iti_doc='+docHash(prev),
 '/?iti_prepare=20261225j&iti_doc='+docHash(m),
 '/?iti_prepare='+m.version+'&iti_doc='+docHash(prev),
 '/?iti_prepare='+prev.version+'&iti_doc='+docHash(m),
 '/?iti_prepare='+m.version+'&iti_doc='+'1'.repeat(64),
 '/?iti_prepare='+m.version+'&iti_doc='+docHash(m).toUpperCase(),
 '/?iti_prepare='+m.version+'&iti_doc=not-a-digest',
 '/?iti_prepare='+m.version+'&iti_doc=',
 '/?iti_doc='+docHash(m),
 ...['/learn','/interview','/tools','/offline.html','/tools/screen-recorder','/js/app.js','/data/private-fixture.json','/.git/config','/release-history/'+prev.version+'/public/index.html',prevCanonical].map(p=>exactURL(p,m))
]){
 fault='';reads=[];const r=await Worker.fetch(req(p),env);ok(r.status===404&&reads.length===0,'reject invalid exact recovery request without asset access '+p);
}
for(const kind of ['root-j','root-missing','wrong-type','redirect301','redirect302']){
 fault=kind;reads=[];const r=await Worker.fetch(req(exactURL('/',m)),env);
 ok(r.status===200&&await sha(r)===docHash(m)&&r.headers.get('cache-control')?.includes('no-store')&&reads.every(x=>!x.conditional&&[ '/',canonical ].includes(x.path)),'exact current may recover from certified current directory '+kind);
}
for(const [v,kinds] of [[m,['both-j','both-missing','both-corrupt','archive-j','archive-missing','archive-corrupt']],[prev,['previous-j','previous-missing','previous-corrupt','previous-type']]])for(const kind of kinds){
 fault=kind;reads=[];const r=await Worker.fetch(req(exactURL('/',v)),env);
 ok(r.status===503&&r.headers.get('cache-control')?.includes('no-store')&&reads.length===1&&reads.every(x=>!x.conditional&&x.path===(v===m?canonical:prevCanonical)),'matched exact recovery must reject wrong bytes without substituting other release '+v.version+' '+kind);
}
// Explicit unpinned recovery is an opt-in fallback, not normal navigation.
for(const kind of ['','root-j','both-j','both-missing','both-corrupt','all-j','all-missing','all-corrupt']){
 fault=kind;reads=[];const r=await Worker.fetch(req('/?iti_recover=1'),env);
 const target=kind.startsWith('all-')?null:kind.startsWith('both-')?prev:m;
 ok((target?r.status===200&&await sha(r)===docHash(target):r.status===503)&&r.headers.get('cache-control')?.includes('no-store')&&reads.every(x=>!x.query&&!x.conditional&&['/',canonical,prevCanonical].includes(x.path))&&(target!==m||reads.every(x=>x.path!==prevCanonical))&&(target===prev?r.headers.get('x-iti-recovery')==='previous':r.headers.get('x-iti-recovery')===null),'explicit recovery serves only verified current/previous, or 503 '+(kind||'healthy'));
}
fault='';
// Release H: Cloudflare edge HTML mutation defense. The response's transport
// protection applies to actual browser HTML, the release manifest, workers and
// hashed executable resources. The raw carrier isn't HTML/executable, but
// returns the identical officially pinned archive bytes for verified staging.
const cacheHas=(r,...names)=>{const directives=(r.headers.get('cache-control')||'').split(',').map(s=>s.trim().toLowerCase());return names.every(n=>directives.includes(n));};
for(const p of ['/','/index.html','/learn','/?iti_prepare='+m.version,'/sw.js','/sw.js?v=20261225j','/release-manifest.json']){
 fault='';reads=[];const r=await Worker.fetch(req(p),env);
 const expected=p.startsWith('/sw.js')?actualSw:p==='/release-manifest.json'?createHash('sha256').update(fs.readFileSync(path.join(d,'release-manifest.json'))).digest('hex'):docHash(m);
 ok(r.status===200&&await sha(r)===expected&&cacheHas(r,'no-store','no-transform'),'normal critical response resists edge transform '+p);
}
const protectedAssetPaths=['/css/bundle.css',...Object.keys(m.assets).filter(p=>/^\/js\/bundle\/bundle-(?:fast|core|app|vendor)\.js$/.test(p))];
assert.ok(protectedAssetPaths.length>=2,'current manifest includes critical JS/CSS');
for(const p of protectedAssetPaths){
 const e=m.assets[p],r=await Worker.fetch(req(p+'?h='+e.sha256),env);
 ok(r.status===200&&await sha(r)===e.sha256&&cacheHas(r,'immutable','no-transform'),'pinned asset retains immutable caching with no-transform '+p);
}
const bytesURL=(p,v)=>exactURL(p,v)+'&iti_format=bytes';
const securityHeaders=['content-security-policy','permissions-policy','referrer-policy','x-frame-options','strict-transport-security'];
for(const p of ['/','/index.html'])for(const v of [m,prev]){
 fault='';reads=[];const h=await Worker.fetch(req(exactURL(p,v)),env);
 ok(h.status===200&&await sha(h)===docHash(v)&&cacheHas(h,'no-store','no-transform'),'legacy exact HTML remains protected '+p+' '+v.version);
 reads=[];const r=await Worker.fetch(req(bytesURL(p,v)),env);
 ok(r.status===200&&await sha(r)===docHash(v)&&cacheHas(r,'no-store','no-transform')&&/^application\/octet-stream(?:\s*;|$)/i.test(r.headers.get('content-type')||'')&&r.headers.get('x-content-type-options')==='nosniff'&&/^attachment\b/i.test(r.headers.get('content-disposition')||'')&&r.headers.get('x-robots-tag')==='noindex, nofollow'&&!r.headers.has('etag')&&!r.headers.has('content-encoding')&&!r.headers.has('location')&&!r.headers.has('set-cookie')&&securityHeaders.every(k=>!!h.headers.get(k)&&r.headers.get(k)===h.headers.get(k))&&reads.length===1&&reads.every(x=>!x.conditional&&!x.query&&x.path===(v===m?canonical:prevCanonical)),'verified raw carrier exact bytes, non-HTML, full security, no transform '+p+' '+v.version);
}
for(const p of [
 bytesURL('/',m)+'&iti_format=bytes',
 bytesURL('/',m)+'&iti_format=html',
 bytesURL('/',m)+'&iti_doc='+docHash(m),
 bytesURL('/',m)+'&iti_prepare='+m.version,
 bytesURL('/',m)+'&unrelated=1',
 exactURL('/',m)+'&iti_format=html',
 exactURL('/',m)+'&iti_format=BYTES',
 exactURL('/',m)+'&iti_format=',
 '/?iti_format=bytes',
 '/?iti_prepare='+m.version+'&iti_format=bytes',
 '/?iti_doc='+docHash(m)+'&iti_format=bytes',
 '/?iti_prepare=20261225j&iti_doc='+docHash(m)+'&iti_format=bytes',
 '/?iti_prepare='+m.version+'&iti_doc='+docHash(prev)+'&iti_format=bytes',
 '/?iti_prepare='+m.version+'&iti_doc='+'0'.repeat(64)+'&iti_format=bytes',
 ...['/learn','/tools/screen-recorder','/js/app.js','/data/private-fixture.json','/.git/config','/release-history/'+prev.version+'/public/index.html',prevCanonical].map(p=>bytesURL(p,m))
]){
 fault='';reads=[];const r=await Worker.fetch(req(p),env);
 ok(r.status===404&&reads.length===0,'reject invalid raw carrier without reading assets '+p);
}
for(const method of ['HEAD','POST']){
 reads=[];const r=await Worker.fetch(new Request(req(bytesURL('/',m)),{method}),env);
 ok(r.status===404&&reads.length===0,'raw carrier rejects non-GET '+method);
}
for(const [v,kinds] of [[m,['archive-j','archive-corrupt','archive-missing']],[prev,['previous-j','previous-corrupt','previous-missing','previous-type']]])for(const kind of kinds){
 fault=kind;reads=[];const r=await Worker.fetch(req(bytesURL('/',v)),env);
 ok(r.status===503&&cacheHas(r,'no-store','no-transform')&&reads.length===1&&reads.every(x=>!x.conditional&&!x.query&&x.path===(v===m?canonical:prevCanonical)),'raw matched archive failure is 503, never substitutes '+v.version+' '+kind);
}
fault='';
console.log('LEGACY_RELEASE_GUARD_PASS',pass);
