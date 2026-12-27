// Real L Services/Cloud modules with isolated synthetic in-memory IndexedDB API and mocked public HTTP.
// Does NOT claim actual browser/Dexie transaction timing, and no real account or network.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto,createHash}=require('node:crypto'),{performance}=require('node:perf_hooks');
const root=path.resolve(process.env.ITI_QA_SOURCE_ROOT||path.resolve(__dirname,'..'));
const rd=(base,f)=>JSON.parse(fs.readFileSync(path.join(base,f),'utf8')),clone=x=>x===undefined?undefined:structuredClone(x);
const qa=require('./release-qa-context.cjs').load(root), Q=qa.context;
const {bank,manifest,ver,receipt,old,oldBy,currentBy:by,reviewed,q,oldq,priorRoot,shard:name,targetId:id}=qa;
const proofs=new Map(manifest.shards.map(n=>[n,rd(qa.current,'data/shards/'+n+'.json')]));
const checks=[];function ok(b,msg){assert.ok(b,msg);checks.push(msg);}
function table(key,rows=[]){
 const m=new Map(rows.map(x=>[x[key],clone(x)]));return {m,key,get:async k=>clone(m.get(k)),put:async v=>{m.set(v[key],clone(v));return v[key]},toArray:async()=>[...m.values()].sort((a,b)=>String(a[key]).localeCompare(String(b[key]),'en',{numeric:true})).map(clone),bulkGet:async keys=>keys.map(k=>clone(m.get(k))),bulkAdd:async list=>{for(const x of list){if(m.has(x[key]))throw Error('duplicate '+x[key]);m.set(x[key],clone(x));}},bulkPut:async list=>{for(const x of list)m.set(x[key],clone(x));},clear:async()=>m.clear(),count:async()=>m.size,delete:async k=>m.delete(k),update:async(k,ed)=>{if(m.has(k))m.set(k,{...m.get(k),...clone(ed)});},
 each:async cb=>[...m.values()].forEach(x=>cb(clone(x))),filter:fn=>({count:async()=>[...m.values()].filter(fn).length}),where:k=>({equals:v=>({toArray:async()=>[...m.values()].filter(x=>x[k]===v).map(clone),first:async()=>clone([...m.values()].find(x=>x[k]===v)),count:async()=>[...m.values()].filter(x=>x[k]===v).length})}),hook:()=>{}};
}
function context({rows=[],epoch,editor=false,initialSettings={},state,fail,fetchOverride,version=Q.release}={}){
 const s=state||{questions:table('id',rows),settings:table('key',Object.entries({...initialSettings,...(epoch===undefined?{}:{cloudSyncedAt:epoch})}).map(([key,value])=>({key,value}))),categories:table('id',rows.length?old.categories:[]),positions:table('id',rows.length?old.positions:[]),positionSkills:table('id',rows.length?old.positionSkills:[]),favorites:table('id'),histories:table('id'),weakBank:table('id'),questionVersions:table('id')};
 s.transaction=async(mode,...args)=>{const f=args.pop();const snapshot=mode==='rw'?Object.values(s).filter(t=>t?.m).map(t=>[t,clone([...t.m.entries()])]):null;try{const res=await f();if(mode==='rw'&&fail?.()){throw Error('synthetic transaction failure');}return res;}catch(e){if(snapshot)for(const [t,list]of snapshot){t.m.clear();for(const [k,v]of list)t.m.set(k,v);}throw e;}};
 const settingsMap=new Map(editor?[['gh_publish_token','SYNTHETIC-NOT-A-CREDENTIAL']]:[]),requests=[],navigator={onLine:true};
 const c=vm.createContext({console,TextEncoder,TextDecoder,AbortController,crypto:webcrypto,performance,Date,setTimeout,clearTimeout,setInterval,clearInterval,navigator,
 localStorage:{getItem:k=>settingsMap.get(k)||null,setItem:(k,v)=>settingsMap.set(k,v)},document:{getElementById:()=>null},Auth:{isAdmin:()=>editor},PAGE_VER:version,
 DB:{db:s,getSetting:async k=>(await s.settings.get(k))?.value,setSetting:async(k,value)=>s.settings.put({key:k,value})},
 fetch:async u=>{const p=String(u).split('?')[0];requests.push(p);if(navigator.onLine===false)throw Error('offline');
  if(!p.startsWith('/data/'))throw Error('unexpected external '+p);let data=p==='/data/manifest.json'?manifest:p==='/data/version.json'?ver:p==='/data/published.json'?bank:proofs.get(p.split('/').pop().replace('.json',''));
  data=fetchOverride?fetchOverride(p,clone(data)):clone(data);return {ok:!!data,status:data?200:503,json:async()=>data};},
 addEventListener:()=>{},removeEventListener:()=>{}});
 c.window=c;
 for(const f of ['js/quality-fence-v2.js','js/services.js','js/cloud.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
 c.Services.reload=async()=>{}; // UI and search index are not under this isolated Cloud/Services test.
 return {c,s,requests,navigator};
}
(async()=>{
 const cold=context();
 ok(!cold.requests.length,'No request on actual core Services/Cloud setup');
 const sync=await cold.c.Cloud.syncIfNeeded(true);
 ok(sync.applied&&sync.metaOnly&&await cold.s.questions.count()===Q.count,'Actual Cloud cold startup applies authenticated manifest only');
 ok(cold.requests.join(',')==='/data/manifest.json','Cold interview metadata exactly one request; no proof/answer fetch');
 ok((await cold.c.DB.getSetting('qualityAppliedRelease'))===Q.release,'Actual apply writes bound release marker');
 const pending=await cold.c.Services.getQuestion(id);
 ok(pending._qualityPending&&!pending.answer&&pending.title===q.title,'Actual Services returns current verified title + pending body');
 cold.requests.length=0;
 const full=await cold.c.Cloud.ensureQuestionBody(id);
 ok(full?.answer===q.answer&&cold.requests.join(',')==='/data/shards/'+name+'.json','Actual detail load fetches exactly belonging shard');
 ok((await cold.c.Services.getQuestion(id)).answer===q.answer,'Actual DB hydrate and verified offline row display');
 cold.navigator.onLine=false;
 cold.requests.length=0;
 const reopen=context({state:cold.s});reopen.navigator.onLine=false;
 ok((await reopen.c.Services.getQuestion(id)).answer===q.answer,'Reload offline with stored current proof permits exact row');
 const other=qa.other;
 ok((await reopen.c.Services.getQuestion(other))._qualityPending&&!await reopen.c.Cloud.ensureQuestionBody(other)&&reopen.requests.length===0,'Offline other shard no request or false verified answer');
 const proofKey=[...cold.s.settings.m.keys()].find(k=>k.includes(':proof:'+name)),saved=clone(cold.s.settings.m.get(proofKey));
 const bad=clone(saved);bad.value.rows[0][1]='0'.repeat(64);cold.s.settings.m.set(proofKey,bad);
 const badReload=context({state:cold.s});badReload.navigator.onLine=false;
 ok((await badReload.c.Services.getQuestion(id))._qualityPending,'Tampered stored proof rejected on reload');
 cold.s.settings.m.set(proofKey,saved);
 const forged=context();
 const goodSnap=await forged.c.Cloud.fetchManifestSnapshot(false,{metaOnly:true});
 let failed=false;try{await forged.c.Cloud.applyRemote({...goodSnap,categories:[]})}catch(_){failed=true;}
 ok(failed&&await forged.s.questions.count()===0,'Forged wrapper cannot reuse verified rows to poison categories');
 const wrong=context({fetchOverride:(p,d)=>p==='/data/manifest.json'?(Q.mode==='site-only-prior-proof'?{...d,qualityRelease:Q.previousRelease}:{...d,version:Q.oldVersion}):d});
 ok(!await wrong.c.Cloud.fetchManifestSnapshot(false,{metaOnly:true})&&await wrong.s.questions.count()===0,'Old current manifest rejected');
 const changed=context({fetchOverride:(p,d)=>{if(p==='/data/manifest.json')d.questions.find(x=>x.id===id).source='https://example.invalid';return d}});
 ok(!await changed.c.Cloud.fetchManifestSnapshot(false,{metaOnly:true}),'Same-version forged source denied');
 let contaminate=true;
 const broken=context({fetchOverride:(p,d)=>{if(contaminate&&p==='/data/shards/'+name+'.json')d.questions.find(x=>x.id===id).answer='synthetic bad';return d}});
 await broken.c.Cloud.syncIfNeeded(true);
 ok(!await broken.c.Cloud.ensureQuestionBody(id)&&!(await broken.s.questions.get(id)).answer,'Bad current shard cannot persist or present');
 ok((await broken.c.DB.getSetting('answerSync')).pending.includes(name),'Bad shard remains pending');
 contaminate=false;
 ok((await broken.c.Cloud.ensureQuestionBody(id)).answer===q.answer,'Failed shard releases in-flight entry and retries good bytes');
 const localId=Math.max(900000,...bank.questions.map(x=>x.id),...old.questions.map(x=>x.id))+1;assert.ok(Number.isSafeInteger(localId));const local={id:localId,title:'synthetic private independent',answer:'synthetic private answer',status:'published',source:'manual',createdAt:1,updatedAt:1,categoryId:null,_qualityImported:true};
 const migrated=context({rows:[...old.questions.map(x=>x.id===id?{...x,remark:'synthetic note',views:442}:x),local],epoch:old.publishedAt});
 await migrated.s.favorites.put({id:1,questionId:id});await migrated.s.histories.put({id:1,questionId:id});await migrated.s.weakBank.put({id:1,questionId:id});await migrated.s.questionVersions.put({id:1,questionId:id,version:1,snapshot:oldq});
 ok((await migrated.c.Services.getQuestion(id))._qualityPending,'Actual previous public row pending before upgrade');
 const migratedSync=await migrated.c.Cloud.syncIfNeeded(false);
 ok(migratedSync.applied&&!migratedSync.metaOnly,'Previous release swaps only after every current shard is authenticated, preserving existing transactions');
 ok((await migrated.s.questions.get(id)).answer===q.answer&&await migrated.s.questions.count()===Q.count+1&&(await migrated.s.questions.get(id)).remark==='synthetic note'&&(await migrated.s.questions.get(id)).views===442&&!!await migrated.s.questions.get(local.id),'Independent row, note, counters retained');
 ok(await migrated.s.favorites.count()===1&&await migrated.s.histories.count()===1&&await migrated.s.weakBank.count()===1&&await migrated.s.questionVersions.count()===1,'Actual migration preserves favorite/history/weak/version records');
 const staleBad=context({rows:[oldq],epoch:old.publishedAt,fetchOverride:(p,d)=>{if(p==='/data/shards/'+name+'.json')d.questions.find(x=>x.id===id).answer='synthetic corrupt shard';if(p==='/data/published.json')d.questions.find(x=>x.id===id).answer='synthetic corrupt full';return d}});
 const staleRes=await staleBad.c.Cloud.syncIfNeeded(false);
 ok(staleRes.failed&&(await staleBad.s.questions.get(id)).answer===oldq.answer&&await staleBad.c.DB.getSetting('cloudSyncedAt')===old.publishedAt,'Valid manifest with corrupt shard/full fallback cannot discard old raw answer or advance epoch');
 const coll=context({rows:[{...oldq,_qualityImported:true,answer:'synthetic private'}],epoch:old.publishedAt});
 const conflict=await coll.c.Cloud.syncIfNeeded(false);
 ok(conflict.pending&&conflict.reason==='qualityConflict'&&(await coll.s.questions.get(id)).answer==='synthetic private'&&!await coll.c.Cloud.ensureQuestionBody(id),'Same-ID import stays local; no overwrite or wrong public answer');
 const newer=context({rows:[q],epoch:bank.publishedAt+10000});
 const later=await newer.c.Cloud.syncIfNeeded(false);
 ok(later.reason==='newerLocal'&&newer.requests.length===0&&await newer.c.DB.getSetting('cloudSyncedAt')===bank.publishedAt+10000,'Newer local epoch never requests/applies older release');
 const oldJ=context({rows:[oldq],epoch:old.publishedAt-1000000});
 ok((await oldJ.c.Services.getQuestion(id))._qualityPending,'Older-than-previous official epoch masked');
 const oldLocalEqual=context({rows:bank.questions,epoch:bank.publishedAt});
 ok((await oldLocalEqual.c.Services.getQuestion(id))._qualityPending,'Legacy cache may have received current timestamp but no current proof; not trusted');
 const equalRes=await oldLocalEqual.c.Cloud.syncIfNeeded(false);
 ok(equalRes.applied&&(await oldLocalEqual.c.DB.getSetting('qualityAppliedRelease'))===Q.release,'Same epoch with missing release marker reconstructs verified metadata');
 const ed=context({rows:[oldq],epoch:old.publishedAt,editor:true});
 ok((await ed.c.Cloud.syncIfNeeded(false)).reason==='editor'&&ed.requests.length===0,'Actual editor startup never auto-replaces old bank');
 let pubfail=false;try{await ed.c.Cloud.publish()}catch(e){pubfail=!!e.guardBlocked;}
 ok(pubfail&&ed.requests.length===0&&!ed.c.Cloud.autoEnabled(),'Administrator publisher without trusted current admin module/anchor rejects, default auto off and no network');
 ok(ed.c.Services.legacyAI(oldq)==='paused-reviewed'&&ed.c.Services.legacyAI({...oldq,_qualityImported:true})==='paused-id-collision','Unversioned legacy AI marker remains non-authoritative for revised ID and independent collision');
 const badFull=context({fetchOverride:(p,d)=>{if(p==='/data/published.json')d.questions.find(x=>x.id===id).body='synthetic invalid';return d}});
 ok(!await badFull.c.Cloud.fetchRemote(true,{attempts:1}),'Bad full-file fallback denied');
 const goodFull=context();
 const snapshot=await goodFull.c.Cloud.fetchRemote(true,{attempts:1});
 ok(snapshot&&snapshot.questions.length===Q.count,'Exact full-file fallback permitted');
 await goodFull.c.Cloud.applyRemote(snapshot);
 ok((await goodFull.c.Services.getQuestion(id)).answer===q.answer,'Full-file fallback retains verified rows and receipts');
 const rollback=context({rows:[oldq],epoch:old.publishedAt,fail:(()=>{let n=0;return()=>++n>9})()});
 // Direct per-transaction failure trigger, intentionally after verified network metadata and before applying bank.
 const ss=await rollback.c.Cloud.fetchManifestSnapshot(true,{metaOnly:true});
 const oldTransaction=rollback.s.transaction;
 rollback.s.transaction=async(mode,...rest)=>{if(mode!=='rw')return oldTransaction(mode,...rest);const fn=rest.pop();return oldTransaction(mode,...rest,async()=>{await fn();throw Error('synthetic rollback at bank write');})};
 let rolled=false;try{await rollback.c.Cloud.applyRemote(ss)}catch(_){rolled=true}
 ok(rolled&&(await rollback.s.questions.get(id)).answer===oldq.answer&&await rollback.c.DB.getSetting('cloudSyncedAt')===old.publishedAt,'Atomic transaction failure restores bank and epoch (mock transaction semantics)');
 const {rebase}=await import(require('node:url').pathToFileURL(path.join(root,'tools/quality-admin-rebase-v2.mjs')).href),sha=x=>createHash('sha256').update(cold.c.QualityFenceV2.canonical(x)).digest('hex');
 const next=clone(bank);next.version=Q.version+1;next.publishedAt+=100;const nq=next.questions.find(x=>x.id===id);nq.answer+='\n隔离审核测试示例。';nq.updatedAt+=100;
 const approval={baseVersion:Q.version,baseBankSha256:sha(bank),baseReceiptSha256:sha(receipt),targetBankSha256:sha(next),releaseVersion:Q.nextRelease,edits:[{id,keys:['answer','updatedAt'],sha256:sha({answer:nq.answer,updatedAt:nq.updatedAt})}]};
 ok(rebase(bank,receipt,next,approval).minPublicVersion===Q.version+1,'Explicit same-ID administrator review creates next receipt');
 if(Q.mode==='site-only-prior-proof'){assert.equal(Q.oldVersion,Q.version);assert.ok(Q.previousReceiptSha&&Q.previousReceiptSha!==approval.baseReceiptSha256);assert.throws(()=>rebase(bank,receipt,next,{...approval,baseReceiptSha256:Q.previousReceiptSha}),/approval must bind both snapshots and current receipt/);}else{assert.throws(()=>rebase(bank,receipt,next,{...approval,baseVersion:Q.oldVersion}));}checks.push('Stale administrator approval refused');
 const result={passed:checks.length,checks,scope:'actual integrated source; public fixtures/synthetic state; mock transactional DB, no real browser, no network, no publishing'};
 result.priorFixture=Q.oldFixture;result.release=Q.release;result.version=Q.version;result.targetId=id;result.answerChanged=Q.answerChanged;console.log(JSON.stringify(result,null,2));console.log('QUALITY_L_INTEGRATED_SOURCE_PASS',checks.length);
})().catch(e=>{console.error(e);process.exit(1)});
