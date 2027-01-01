/* Deterministic release gate: no live account, HTTP vendor calls, or private data. */
import fs from 'node:fs';import {gzipSync,brotliCompressSync} from 'node:zlib';import path from 'node:path';import {createHash} from 'node:crypto';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
import {allowed} from './release-assets.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.resolve(process.env.ITI_CI_DIST||path.join(root,'dist'));
const sha=b=>createHash('sha256').update(b).digest('hex'),read=(d,p)=>fs.readFileSync(path.join(d,p.replace(/^\//,'')));
const m=JSON.parse(read(dist,'release-manifest.json')),info=JSON.parse(read(root,'release-info.json'));
let pass=0;const check=(ok,t)=>{assert.ok(ok,t);pass++;console.log('PASS',t)};
const physical=(p,h)=>'/__iti_release/'+h+p;
function integrity(d,p,e){const b=read(d,p);return b.length===e.bytes&&sha(b)===e.sha256;}
check(m.version===info.version&&m.previous===info.previous&&m.version===info.records[0].version,'一致的发布版本/历史首条');
check(m.schema===1&&m.activationProtocol>=2&&/^\d{8}[a-z]$/.test(m.version)&&m.version>m.previous&&m.version>='20261226c','正式版本、先前版本、隐私底线');
for(const [p,e] of Object.entries(m.assets)){
 check(allowed(p)&&/^\w{64}$/.test(e.sha256)&&integrity(dist,p,e)&&integrity(dist,physical(p,e.sha256),e),'current SHA '+p);
}
for(const p of ['/index.html','/screen-recorder.html'])check(integrity(dist,p,m.documents[p])&&integrity(dist,physical(p,m.documents[p].sha256),m.documents[p]),'current document SHA '+p);
check(read(dist,'index.html').toString().includes('window.PAGE_VER = "'+m.version+'"')&&read(dist,'sw.js').toString().includes('const VERSION = "'+m.version+'"')&&read(dist,'screen-recorder.html').toString().includes('name="iti-recorder-version" content="'+m.version+'"'),'HTML/SW/独立录屏同版');
const ar=path.join(root,'release-history',m.previous),prev=JSON.parse(read(ar,'metadata.json'));
check(prev.version===m.previous&&prev.version>='20261226c','上一版公开档案版本安全');
for(const [p,e] of Object.entries(prev.assets))check(allowed(p)&&integrity(dist,physical(p,e.sha256),e),'previous SHA '+p);
for(const [p,e] of Object.entries(prev.documents))check(['\/index.html','\/screen-recorder.html'].includes(p)&&integrity(dist,physical(p,e.sha256),e),'previous document SHA '+p);
for(const p of ['/sw.js','/_worker.js','/release-manifest.json']){
 // The browser gate already replays the exact parent worktree. Check those
 // bytes directly so testing does not require a second executable edge worker in Git.
 const prior=process.env.ITI_CI_PREVIOUS_DIST;
 if(prior)check(prev.qa?.[p]&&integrity(prior,p,prev.qa[p]),'parent build replay SHA '+p);
 if(p!=='/_worker.js'||!prior||fs.existsSync(path.join(ar,'qa',p.slice(1))))
   check(prev.qa?.[p]&&integrity(ar,'qa'+p,prev.qa[p]),'CI-only predecessor replay SHA '+p);
 check(!fs.existsSync(path.join(dist,'release-history',m.previous,'qa',p.slice(1))),'QA replay not deployed '+p);
}
const replay=JSON.parse(read(ar,'qa/release-manifest.json'));check(replay.version===prev.version&&replay.documents['/index.html'].sha256===prev.documents['/index.html'].sha256,'上一代正式meta/文档对应');
check(!fs.existsSync(path.join(dist,'data/local-backup.json'))&&!fs.existsSync(path.join(dist,'dist_stale'))&&!fs.existsSync(path.join(dist,'release-history'))&&!fs.existsSync(path.join(dist,'tools')),'私备份与内部测试目录不进入发布');
// Deliberately headroom-based ceilings rather than fragile wall-clock thresholds.
// The browser gate enforces which assets are requested. No claim that raw bytes
// are the actual wire transfer (gzip/Brotli and caching affect network sizes).
const budget={
 '/css/bundle.css':300*1024,'/js/bundle/bundle-fast.js':155*1024,
 '/js/update-manager.js':60*1024,'/js/bundle/bundle-app.js':800*1024,
 '/js/bundle/bundle-core.js':200*1024,'/js/bundle/bundle-vendor.js':250*1024,
 '/css/recorder-runtime.css':35*1024,'/js/recorder-runtime.js':85*1024,
 '/js/recorder-trim.js':25*1024,
};
for(const [p,ceiling] of Object.entries(budget))check(m.assets[p]&&m.assets[p].bytes<=ceiling,'size ceiling '+p+' '+m.assets[p]?.bytes+' ≤ '+ceiling);
const initial=read(dist,'index.html'),raw=initial.toString('utf8'),hero=raw.indexOf('学会一项技术，胜任一个岗位'),brand=raw.indexOf('aria-label="IT智汇首页"');
check(initial.length<=52*1024&&gzipSync(initial).byteLength<=18*1024&&brotliCompressSync(initial).byteLength<=14.5*1024&&m.documents['/screen-recorder.html'].bytes<=32*1024,'startup raw/gzip/br ceilings, no large initial document');
check(brand>0&&hero>brand&&raw.indexOf('window.ITI_RELEASE=')>hero&&gzipSync(Buffer.from(raw.slice(0,hero+20))).length<=6*1024,'real native hero precedes full release manifest, early compressed prefix budget');
check(raw.includes('data-iti-first="1"')&&raw.includes(info.records[0].title)&&raw.includes('integrity="sha256-'),'native current page and deferred integrity markup');
for(const [p,e] of Object.entries(m.assets))if(/^\/js\/docs\/lazy-(home|catalog|roles|practice|suggest)\.js$/.test(p))check(e.bytes<=(p.endsWith('/lazy-suggest.js')?760:512)*1024,'public lazy index ceiling '+p);
for(const p of m.essentials)check(allowed(p)&&m.assets[p]&&m.assets[p].bytes<2*1024*1024&&!p.startsWith('/vendor/video-ai/'),'mandatory cache stays on checked public static allowlist '+p);
check(m.assets["/js/docs/lazy-interview-preview.js"]?.bytes<=12*1024,"optional preview <= 12 KiB");
for(const sub of ["diag","plan","ref","har"]){const p="/js/docs/local-net-pro-"+sub+".js";check(m.assets[p]?.bytes<=100*1024&&!m.essentials.includes(p),"professional "+sub+" module <=100KiB and optional");}
for(const [p,max] of Object.entries({"/js/docs/ai-center.js":60*1024,"/css/ai-center.css":24*1024,"/js/docs/ai-lab.js":160*1024,"/css/ai-lab.css":32*1024}))check(m.assets[p]?.bytes<=max&&!m.essentials.includes(p),"AI center optional hashed asset "+p+" (bytes="+m.assets[p]?.bytes+" ≤ "+max+")");
for(const p of ['js/ai-revision-common.js','js/ai-revision-client.js','js/ai-revision-trust.js']) check(fs.existsSync(path.join(root,p))&&!fs.existsSync(path.join(dist,p))&&!m.assets['/'+p],'AI editable source bundled only, no duplicate public request '+p);
for(const [p,max] of Object.entries({"/js/local-prompt.js":35*1024,"/css/local-prompt.css":8*1024}))check(m.assets[p]?.bytes<=max&&!m.essentials.includes(p),"Prompt generator lazy exact-hash asset "+p);
const appBundle=read(dist,'js/bundle/bundle-app.js').toString('utf8');
for(const [p,max] of Object.entries({"/js/local-selector.js":30*1024,"/css/local-selector.css":10*1024}))check(m.assets[p]?.bytes<=max&&!m.essentials.includes(p),"Selector lazy exact-hash asset "+p);
check(appBundle.includes('AIRevisionCommon')&&appBundle.includes('AIRevisionClient')&&appBundle.includes('IAITrust')&&m.assets['/js/admin-publish.js'],'real signed AI modules bundled; administrator lazy source remains integrity-addressed');
console.log('RELEASE_INTEGRITY_BUDGET_PASS',pass);
// Source/test regressions operate only on the formal local dist, not production.
if(dist!==path.join(root,'dist'))throw Error('static regression command expects formal dist at repository root');
const tests=[['node','tools/tool-routing-test.cjs'],['node','tools/local-selector-test.cjs'],['node','tools/local-prompt-test.cjs'],['node','tools/local-diff-test.cjs'],['node','tools/local-network-test.cjs'],['node','tools/local-network-pro-diag-test.cjs'],['node','tools/local-network-pro-plan-test.cjs'],['node','tools/local-network-pro-ref-test.cjs'],['node','tools/local-network-pro-har-test.cjs'],['node','tools/pages-guard-test.mjs'],['node','tools/update-asset-guard-test.mjs'],['node','tools/legacy-release-guard-test.mjs'],['node','tools/recent-updates-test.cjs'],['node','tools/mock-depth-test.cjs'],['node','tools/public-route-parity-test.mjs'],['node','tools/tutorial-flow-test.mjs'],['node','tools/tutorial-quality-audit.mjs','--summary'],['node','tools/account-deadline-test.cjs'],['node','tools/quality-l-integrated-test.cjs'],['python','tools/bundle-js.py']];
tests.push(["node","tools/cloud-workshop-test.cjs"]);
tests.push(["node","tools/bank-labs-test.cjs"]);
for(const [cmd,...args] of tests){console.log('\n===',cmd,args.join(' '));const r=spawnSync(cmd,args,{cwd:root,stdio:'inherit',env:process.env});if(r.error||r.status!==0)throw Error('必过发布门禁失败 '+args[0]);}
console.log('CI_STATIC_GATE_PASS');
