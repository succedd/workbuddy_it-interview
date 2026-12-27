/* Real editor module + trusted receipt generator; fake GitHub API and ephemeral
   loopback Git repositories only. No production network, real token or accounts. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto'),{execFileSync}=require('node:child_process');
const A=require('../js/admin-publish.js'),root=path.resolve(process.env.ITI_ADMIN_QA_PUBLIC_ROOT||path.join(__dirname,'..'));
const read=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8')),copy=structuredClone,hash=x=>createHash('sha256').update(A.canonical(x)).digest('hex');
const base=read('data/published.json'),receipt=read('tools/public-quality-receipt.json');
const anchor={release:receipt.releaseVersion,version:base.version,at:base.publishedAt,publishedSha256:receipt.approvedBankSha256};
const parent='1'.repeat(40),tree='2'.repeat(40),q=base.questions.find(x=>x.id===49&&!base.withdrawnQuestions?.[x.id])||base.questions.find(x=>!base.withdrawnQuestions?.[x.id]);assert.ok(q,'at least one actual active question required for legal admin edit fixture');
const changed={...q,answer:q.answer+'\n合成发布完整性验证：这只是隔离测试用的公开答案修改。',remark:'PRIVATE-NOTE-MUST-NOT-LEAVE',_adminIntent:{kind:'edit',before:{answer:q.answer},keys:['answer'],release:anchor.release,at:anchor.at}};
const old={...q,answer:'SYNTHETIC STALE ANSWER WITHOUT ADMIN MARKER'};
const privateDraft={...changed,id:999001,status:'draft',answer:'PRIVATE-DRAFT-MUST-NOT-LEAVE'};
const max=Math.max(...base.questions.map(x=>x.id),...Object.keys(base.removedQuestions||{}).map(Number));
const added={...q,id:max+1,createdAt:Math.max(base.publishedAt+1000,Date.now()-1000),title:'合成验收：新的管理员公开问题如何进行可信交付？',answer:'这是完全合成的隔离测试题，公开验收过程需要确认来源、验证变更、检查发布结果及异常回退步骤。',reviewedAt:0,source:'manual',remark:'PRIVATE-REMARK-NEVER-EXPORT',_adminIntent:{kind:'add',keys:A.fields}};
const rows=[changed,privateDraft,added,{...base.questions.find(x=>x.id!==q.id),answer:'STILL-OLD-UNMARKED'}];
let n=0;function ok(b,m){assert.ok(b,m);n++;console.log('PASS',m)}
function fake({fault=""}={}){
 const calls=[],files=new Map(),refs=new Map([["release",parent]]),commits=new Map([[parent,{sha:parent,tree:{sha:tree}}]]),blobs=new Map(),saved=new Map(),metas=new Map(),storage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
 let seq=3,counter=0,dispatches=0,run=null;
 const result=(status,data)=>({status,ok:status>=200&&status<300,json:async()=>copy(data),text:async()=>typeof data==="string"?data:JSON.stringify(data)});
 const id=()=>String(seq++).padStart(40,'0');
 async function fetchImpl(url,opts={}){
  if(url.startsWith('/data/version.json'))return result(200,{version:base.version+1,publishedAt:base.publishedAt+1000});
  assert.ok(url.startsWith('https://api.github.com/repos/'+A.REPO+'/'),"only official repo");
  assert.ok(opts.redirect==="error");const p=url.split('/repos/'+A.REPO)[1],m=opts.method||"GET",body=opts.body?JSON.parse(opts.body):null;
  if(!p.startsWith('/actions/'))assert.equal(opts.headers.Authorization,"Bearer SYNTHETIC_TOKEN_NOT_REAL");
  calls.push({p,m,body});
  if(m==="GET"&&p.includes('.github/workflows/admin-publish.yml'))return result(fault==="missing-workflow"?404:200,'iti-admin-public-v1 admin-publish-prepare.mjs');
  if(m==="GET"&&p.startsWith('/git/ref/heads/')){const br=p.slice('/git/ref/heads/'.length),r=refs.get(br);return r?result(200,{object:{sha:r,type:"commit"}}):result(404,{});}
  if(m==="GET"&&p.startsWith('/git/commits/'))return result(200,commits.get(p.split('/').pop()));
  if(m==="GET"&&p.startsWith('/contents/')){let f=p.split('?')[0].slice(10),ref=p.split('ref=')[1];if(f==='data/published.json')return result(200,base);if(f==='tools/public-quality-receipt.json')return result(200,receipt);if(f===A.FILE)return files.has(ref)?result(200,files.get(ref)):result(404,{});}
  if(m==="POST"&&p==='/git/blobs'){let b=Buffer.from(body.content,'base64'),sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');blobs.set(sha,b.toString('utf8'));return result(201,{sha:fault==='wrong-blob'?'f'.repeat(40):sha});}
  if(m==="POST"&&p==='/git/trees'){assert.equal(body.base_tree,tree);assert.equal(body.tree.length,1);assert.equal(body.tree[0].path,A.FILE);const s=id();metas.set(s,body.tree[0].sha);return result(201,{sha:s});}
  if(m==="POST"&&p==='/git/commits'){assert.deepEqual(body.parents,[parent]);const c=id();files.set(c,JSON.parse(blobs.get(metas.get(body.tree))));commits.set(c,{sha:c,tree:{sha:body.tree}});if(fault==='parent-race')refs.set('release','e'.repeat(40));return result(201,{sha:c});}
  if(m==="POST"&&p==='/git/refs'){assert.ok(body.ref.startsWith('refs/heads/iti-publish-'));const branch=body.ref.slice('refs/heads/'.length);if(refs.has(branch))return result(422,{});refs.set(branch,body.sha);if(fault==='ref-lost-response')throw Error('synthetic uncertain ref response');return result(201,{object:{sha:body.sha}});}
  if(m==="POST"&&p==='/dispatches'){dispatches++;assert.equal(body.event_type,A.EVENT);assert.deepEqual(Object.keys(body.client_payload).sort(),['branch','commit','parent','requestId']);if(fault==='dispatch-lost-response')throw Error('synthetic uncertain dispatch');if(fault==='dispatch-denied')return result(403,{});return result(204,{});}
  if(m==="GET"&&p.startsWith('/actions/workflows/'))return result(200,{workflow_runs:run?[run]:[]});
  throw Error("unexpected fake API "+p);
 }
 return {client:A.createClient({token:'SYNTHETIC_TOKEN_NOT_REAL',fetchImpl,crypto:webcrypto,storage}),refs,calls,files,saved,get dispatches(){return dispatches},setRun:x=>run=x};
}
(async()=>{
 const {rebaseAdmin,verifyEnvelope}=await import('./admin-publish-prepare.mjs');
 const {permittedPath}=await import('./admin-publish-promote.mjs');
 const proposal=await A.makeProposal({base,receipt,rows,anchor,parent,mode:'manual',crypto:webcrypto});
 ok(proposal.body.ops.length===2&&proposal.body.ops.some(o=>o.kind==='add')&&proposal.body.ops.some(o=>o.kind==='edit'),'explicit edit and new publish saved; stale/unbound/private draft omitted');
 const raw=JSON.stringify(proposal.body);
 ok(!raw.includes('PRIVATE-')&&!raw.includes('STILL-OLD')&&!raw.includes('_adminIntent')&&!raw.includes('reviewedAt')&&!raw.includes('favorites'),'private markers, counters, notes, old raw not transmitted');
 const unconfirmed=await A.makeProposal({base,receipt,rows:[old],anchor,parent,mode:'auto',crypto:webcrypto});
 ok(!unconfirmed.body.ops.length,'legacy unmarked outdated content never republished');
 await assert.rejects(()=>A.makeProposal({base,receipt,rows:[{...changed,_adminIntent:{...changed._adminIntent,before:{answer:'synthetic old conflicting answer'}}}],anchor,parent,mode:'manual',crypto:webcrypto}),/冲突/);n++;
 await assert.rejects(()=>A.makeProposal({base,receipt,rows:[changed],anchor:{...anchor,at:anchor.at-1},parent,mode:'manual',crypto:webcrypto}),/不一致/);n++;
 await assert.rejects(()=>A.makeProposal({base,receipt,rows:[{...added,id:q.id}],anchor,parent,mode:'manual',crypto:webcrypto}),/占用/);n++;
 ok((await A.makeProposal({base,receipt,rows:[changed],anchor,parent,mode:'auto',crypto:webcrypto,tombstones:[{id:q.id,createdAt:q.createdAt}]})).withdrawPendingCount===1,'automatic mode never submits an explicit public withdrawal');
 const secret={...changed,answer:'github_pat_'+('Z'.repeat(40))};await assert.rejects(()=>A.makeProposal({base,receipt,rows:[secret],anchor,parent,mode:'auto',crypto:webcrypto}),/密钥/);n++;
 const c=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(root,'js/mock-rubrics.js'),'utf8'),c);
 const now=Math.max(base.publishedAt+(receipt.releaseVersion.endsWith('z')?86400000:2000),added.createdAt+1000);
 const updated=rebaseAdmin(base,receipt,proposal.body,{requestId:proposal.requestId,parent,now,rubrics:c.window.InterviewRubrics,coverHash:id=>id===q.id?'d'.repeat(64):null});
 const expected=updated.bank.questions.find(x=>x.id===q.id);
 ok(expected.answer===changed.answer&&expected.id===q.id&&expected.createdAt===q.createdAt&&expected.reviewedAt===0,'authorized edit truly changes answer and keeps ID; no false professional review');
 ok(updated.bank.questions.length===base.questions.length+1&&updated.bank.questions.some(x=>x.id===added.id)&&base.questions.every(x=>updated.bank.questions.some(y=>x.id===y.id)),'new ID genuine addition; no loss of established IDs');
 ok(base.questions.filter(x=>x.id!==q.id).every(x=>A.canonical(x)===A.canonical(updated.bank.questions.find(y=>y.id===x.id))),'all unchanged public rows byte-equivalent canonical');
 ok(receipt.fields.filter(x=>x.id!==q.id).every(x=>A.canonical(x)===A.canonical(updated.receipt.fields.find(y=>y.id===x.id)))&&updated.receipt.reviewedCount===receipt.reviewedCount,'prior unaffected approved after-hashes and historical audit count retained');
 ok(updated.audit.independentProfessionalReview===false&&updated.receipt.approvedBankSha256===hash(updated.bank)&&updated.audit.edits.length===2&&updated.receipt.approvedRubricsSha256===receipt.approvedRubricsSha256,'new distinct admin integrity receipt, exact canonical bank SHA and original rubric SHA');
 const forged=copy(proposal.body);forged.ops[0].fields.remark='PRIVATE';assert.throws(()=>rebaseAdmin(base,receipt,forged,{requestId:hash(forged),parent,now}),/未批准/);n++;
 const stale=copy(proposal.body);stale.baseVersion--;assert.throws(()=>rebaseAdmin(base,receipt,stale,{requestId:hash(stale),parent,now}),/exact trusted base/);n++;
 const target=proposal.body.ops.find(x=>x.kind==='edit');
 const bad=copy(proposal.body);bad.ops.find(x=>x.kind==='edit').beforeSha256='0'.repeat(64);assert.throws(()=>rebaseAdmin(base,receipt,bad,{requestId:hash(bad),parent,now}),/conflict/);n++;

 const role=base.positions.find(p=>base.questions.some(x=>x.positionIds?.includes(p.id))),roleRow={...role,name:role.name+'（仅合成角色测试）',_adminMetaIntent:{kind:'edit',keys:['name'],before:{name:role.name}}};
 const rolePlan=await A.makeProposal({base,receipt,rows:[],metadata:{positions:[roleRow]},anchor,parent,mode:'manual',crypto:webcrypto});
 ok(rolePlan.body.metaOps.length===1&&rolePlan.body.impact.questionIds.length>0,'role rename has explicit approved impact and no hidden question change');
 const roleResult=rebaseAdmin(base,receipt,rolePlan.body,{requestId:rolePlan.requestId,parent,now});
 const targets=new Set(rolePlan.body.impact.questionIds);
 ok(roleResult.audit.edits.length===targets.size&&roleResult.audit.edits.every(x=>targets.has(x.id)&&x.keys.length===1&&x.keys[0]==='positionNames'),'only explicitly associated role display names changed');
 ok(base.questions.every(x=>{const y=roleResult.bank.questions.find(z=>z.id===x.id);const {positionNames:a,...aa}=x,{positionNames:b,...bb}=y;return A.canonical(aa)===A.canonical(bb) && (targets.has(x.id)||A.canonical(a)===A.canonical(b));}),'actual role rename preserves all answer/title/technical metadata and independent associated IDs');
 const cat={...base.categories[0],id:Math.max(...base.categories.map(x=>x.id))+1,parentId:0,depth:0,name:'仅合成新增分类用于验证',_adminMetaIntent:{kind:'add'}};
 const catPlan=await A.makeProposal({base,receipt,rows:[],metadata:{categories:[cat]},anchor,parent,mode:'manual',crypto:webcrypto});
 const catResult=rebaseAdmin(base,receipt,catPlan.body,{requestId:catPlan.requestId,parent,now});
 ok(catResult.audit.edits.length===0&&catResult.audit.metadataEdits.length===1&&catResult.bank.categories.some(x=>x.id===cat.id)&&catResult.bank.questions.length===base.questions.length,'metadata-only category add preserves all question IDs and records authorized metadata');
 const bogus=copy(rolePlan.body);bogus.impact.questionIds=[];assert.throws(()=>rebaseAdmin(base,receipt,bogus,{requestId:hash(bogus),parent,now}),/impact/);n++;
 const offline={...q,status:'offline',_adminWithdrawal:{id:q.id,createdAt:q.createdAt,replacementId:null}};
 const withdrawPlan=await A.makeProposal({base,receipt,rows:[offline],anchor,parent,mode:'manual',crypto:webcrypto});
 ok(withdrawPlan.body.ops.length===1&&withdrawPlan.body.ops[0].kind==='withdraw','manual explicitly saved authoritative withdrawal enters separate operation');
 const withdraw=rebaseAdmin(base,receipt,withdrawPlan.body,{requestId:withdrawPlan.requestId,parent,now,rubrics:{[q.id]:{}}});
 const down=withdraw.bank.questions.find(x=>x.id===q.id);
 ok(withdraw.bank.questions.length===base.questions.length&&down.id===q.id&&down.createdAt===q.createdAt&&down.title==='已下线题目 #'+q.id&&!down.answer.includes(q.answer)&&withdraw.bank.withdrawnQuestions[q.id].createdAt===q.createdAt,'soft withdrawal preserves exact ID/count, old answer replaced with neutral text and explicit history identity');
 ok(withdraw.audit.edits[0].kind==='withdraw'&&withdraw.receipt.adminRubricStaleIds.includes(q.id)&&withdraw.receipt.reviewedCount===receipt.reviewedCount,'withdrawal flagged for stale rubric, previous review not falsified');
 const restoredRow={...down,title:'合成验收：明确恢复原编号的新题',body:'新的公开题干，不是恢复旧缓存。',answer:'新的明确授权的合成参考答案，不是旧题缓存，历史ID保持；必须重新校验新版题库后才可练习。',_adminIntent:{kind:'edit',keys:['title','body','answer'],before:{title:down.title,body:down.body,answer:down.answer}}};
 const restoreAnchor={release:withdraw.receipt.releaseVersion,version:withdraw.bank.version,at:withdraw.bank.publishedAt,publishedSha256:withdraw.receipt.approvedBankSha256};
 const restorePlan=await A.makeProposal({base:withdraw.bank,receipt:withdraw.receipt,rows:[restoredRow],anchor:restoreAnchor,parent,mode:'manual',crypto:webcrypto});
 const restored=rebaseAdmin(withdraw.bank,withdraw.receipt,restorePlan.body,{requestId:restorePlan.requestId,parent,now:withdraw.bank.publishedAt+(withdraw.receipt.releaseVersion.endsWith('z')?86400000:1000)});
 ok(!restored.bank.withdrawnQuestions[q.id]&&restored.bank.questions.find(z=>z.id===q.id).createdAt===q.createdAt&&restored.bank.questions.find(z=>z.id===q.id).answer===restoredRow.answer,'explicit manual complete new content restores same stable historical ID, no silent old answer resurrection');
 const autoRestore={...restorePlan.body,mode:'auto'};assert.throws(()=>rebaseAdmin(withdraw.bank,withdraw.receipt,autoRestore,{requestId:hash(autoRestore),parent,now:withdraw.bank.publishedAt+1000}),/manual content|letters exhausted/);n++;
 const autoDown=await A.makeProposal({base,receipt,rows:[offline],anchor,parent,mode:'auto',crypto:webcrypto});ok(!autoDown.body.ops.length&&autoDown.withdrawPendingCount===1,'auto mode never authorizes historical withdrawal');
 const misuse={...withdrawPlan.body,mode:'auto'};assert.throws(()=>rebaseAdmin(base,receipt,misuse,{requestId:hash(misuse),parent,now}),/explicit current manual/);n++;

 const api=fake();const plan=await api.client.prepare(rows,anchor,'manual',[]);const r=await api.client.submit(plan);
 ok(r.state==='queued'&&api.refs.get('release')===parent&&api.dispatches===1&&api.calls.filter(x=>x.p==='/git/commits').length===1,'one proposal blob/tree/commit/ref then trusted dispatch; no formal ref mutation');
 await api.client.submit(plan);ok(api.dispatches===1,'same exact request deduplicated');
 api.setRun({display_title:'ITI admin '+r.id,id:123,status:'in_progress'});ok((await api.client.status()).state==='running','actual workflow state separate from published');
 api.setRun({display_title:'ITI admin '+r.id,id:123,status:'completed',conclusion:'failure'});ok((await api.client.status()).state==='failed','failed CI never reported published');
 const deny=fake({fault:'dispatch-denied'});const p1=await deny.client.prepare(rows,anchor,'manual',[]);await assert.rejects(()=>deny.client.submit(p1),/403/);ok(deny.client.pending().state==='failed'&&deny.refs.get('release')===parent,'permission denial visible; source unchanged');
 const unknown=fake({fault:'dispatch-lost-response'});const p2=await unknown.client.prepare(rows,anchor,'auto',[]);await assert.rejects(()=>unknown.client.submit(p2),/中断/);ok(unknown.client.pending().state==='unknown'&&(await unknown.client.submit(p2)).state==='unknown'&&unknown.dispatches===1,'ambiguous dispatch no automatic duplicate');
 const conflict=fake({fault:'parent-race'});const p3=await conflict.client.prepare(rows,anchor,'manual',[]);await assert.rejects(()=>conflict.client.submit(p3),/正式分支已变化/);ok(conflict.dispatches===0&&!conflict.calls.some(x=>x.p==='/git/refs'&&x.m==='POST'),'competing release change refuses stale proposal before branch update');
 const wrong=fake({fault:'wrong-blob'});const p4=await wrong.client.prepare(rows,anchor,'manual',[]);await assert.rejects(()=>wrong.client.submit(p4),/回验/);ok(!wrong.calls.some(x=>x.p==='/git/trees'),'wrong immutable blob SHA prevents creating tree');
 const missing=fake({fault:'missing-workflow'});await assert.rejects(()=>missing.client.prepare(rows,anchor,'manual',[]),/尚未安装/);ok(!missing.calls.some(x=>x.m==='POST'),'missing trusted workflow prevents all external writes');
 const lost=fake({fault:'ref-lost-response'});const p5=await lost.client.prepare(rows,anchor,'manual',[]);ok((await lost.client.submit(p5)).state==='queued'&&lost.dispatches===1,'uncertain ref creation recovered by exact immutable proposal readback');
 const env={GITHUB_EVENT_NAME:'repository_dispatch',GITHUB_REPOSITORY:A.REPO,GITHUB_ACTOR:'synthetic'};
 const payload={requestId:proposal.requestId,commit:'3'.repeat(40),parent,branch:'iti-publish-'+proposal.requestId.slice(0,32)};
 const event={action:A.EVENT,repository:{full_name:A.REPO},sender:{login:'synthetic'},client_payload:payload};
 ok(verifyEnvelope(event,env)===payload,'trusted event strict repository actor and proposal shape');
 assert.throws(()=>verifyEnvelope({...event,client_payload:{...payload,branch:'release'}},env));n++;
 assert.throws(()=>verifyEnvelope({...event,sender:{login:'wrong'}},env));n++;
 ok(!permittedPath('data/local-backup.json',anchor.release,updated.audit.edits,updated.bank.version,updated.bank.publishedAt)&&!permittedPath('dist_stale/index.html',anchor.release,updated.audit.edits,updated.bank.version,updated.bank.publishedAt)&&!permittedPath('.github/workflows/a.yml',anchor.release,updated.audit.edits,updated.bank.version,updated.bank.publishedAt)&&permittedPath('data/manifest.json',anchor.release,updated.audit.edits,updated.bank.version,updated.bank.publishedAt),'promotion stage whitelist excludes private paths/workflow changes');

 const jpeg=Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAMAAwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDj6KKK++Pjz//Z','base64'),uri='data:image/jpeg;base64,'+jpeg.toString('base64'),imgMarkdown='![原创合成测试]('+uri+')';
 ok(Buffer.from(A.jpegBytes(uri)).equals(jpeg),'actual tiny synthetic JPEG accepted without private metadata');
 const exif=Buffer.concat([jpeg.subarray(0,2),Buffer.from([255,225,0,6,69,88,73,70]),jpeg.subarray(2)]);
 assert.throws(()=>A.jpegBytes('data:image/jpeg;base64,'+exif.toString('base64')),/元数据/);n++;
 assert.throws(()=>A.inlineImages('![bad](data:image/svg+xml;base64,PHN2Zz4=)'),/JPEG/);n++;
 const imageDraft={...q,body:(q.body||'')+'\n'+imgMarkdown,status:'draft',_adminIntent:{kind:'edit',before:{body:q.body||''},keys:['body']}};
 ok((await A.makeProposal({base,receipt,rows:[imageDraft],anchor,parent,mode:'auto',crypto:webcrypto})).body.ops.length===0,'actual draft image never enters remote proposal');
 const publishedImage={...imageDraft,status:'published'};
 const picPlan=await A.makeProposal({base,receipt,rows:[publishedImage],anchor,parent,mode:'manual',crypto:webcrypto});
 const imageFiles=new Map(),picResult=rebaseAdmin(base,receipt,picPlan.body,{requestId:picPlan.requestId,parent,now,writeImage:(p,b)=>imageFiles.set(p,Buffer.from(b))});
 const picPath='assets/q/admin-'+createHash('sha256').update(jpeg).digest('hex')+'.jpg';
 ok(imageFiles.size===1&&imageFiles.get(picPath).equals(jpeg)&&picResult.bank.questions.find(x=>x.id===q.id).body.includes(picPath)&&!picResult.bank.questions.find(x=>x.id===q.id).body.includes(uri),'explicit public image externalized by trusted CI to exact content-hash path');
 // Actual encryption, restore source selection, and no historical release writes.
 const patchedRoot=path.resolve(__dirname,'..'),stores=new Map(),settings=new Map(),backupWrites=[],confirms=[];
 let backupBranches={},ack=true;
 const bx=vm.createContext({console,TextEncoder,TextDecoder,crypto:webcrypto,AbortController,Date,setTimeout,clearTimeout,setInterval,clearInterval,btoa,atob,
  localStorage:{getItem:k=>stores.get(k)||null,setItem:(k,v)=>stores.set(k,v),removeItem:k=>stores.delete(k)},
  Cloud:{token:()=> 'SYNTHETIC_NOT_REAL',repo:()=>A.REPO,branch:()=>'release',putFile:async(...args)=>{backupWrites.push(args);return {}}},
  DB:{getSetting:async k=>settings.get(k),setSetting:async(k,v)=>settings.set(k,v),db:{}},
  confirm:t=>{confirms.push(t);return ack;},
  fetch:async(u)=>{const branch=u.split('?ref=')[1],res=backupBranches[branch];return res?{ok:true,status:200,json:async()=>copy(res)}:{ok:false,status:404}}});
 bx.window=bx;vm.runInContext(fs.readFileSync(path.join(patchedRoot,'js/backup.js'),'utf8'),bx);
 const B=bx.Backup,pass='synthetic-password-for-fixture';
 const one=await B.encrypt({savedAt:10,settings:[]},pass),two=await B.encrypt({savedAt:20,settings:[]},pass);
 B.setPassphrase(pass);B.collect=async()=>({savedAt:30,settings:[]});await B.publishBackup();
 ok(backupWrites.length===1&&backupWrites[0][3]==='main'&&JSON.parse(backupWrites[0][1]).ciphertext,'actual backup publishes encrypted payload once on main even when legacy config is release');
 settings.set('backupAt',0);backupBranches={main:one,release:two};
 ok((await B.fetchBackup(pass)).branch==='release'&&(await B.fetchBackup(pass)).data.savedAt===20,'actual authenticated restore chooses newer historical release rather than silently older main');
 backupBranches={main:two,release:one};ok((await B.fetchBackup(pass)).branch==='main','authenticated newer main chosen');
 backupBranches={main:{...one,savedAt:99999},release:two};ack=false;await assert.rejects(()=>B.fetchBackup(pass),/取消恢复/);n++;
 ack=true;ok((await B.fetchBackup(pass)).branch==='release'&&confirms.length>=2,'tampered outer timestamp rejected; fallback requires explicit choice');
 settings.set('backupAt',99);ack=false;await assert.rejects(()=>B.fetchBackup(pass),/取消恢复/);n++;

 // Actual local git non-fast-forward behavior with synthetic tiny blobs, no network.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'iti-admin-cas-'));
 try{
  const run=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  run(tmp,'init','--bare','repo');run(tmp,'clone','repo','a');const a=path.join(tmp,'a');run(a,'config','user.name','Synthetic');run(a,'config','user.email','synthetic@example.invalid');fs.writeFileSync(path.join(a,'public.txt'),'base');run(a,'add','public.txt');run(a,'commit','-m','base');run(a,'push','origin','HEAD:release');
  run(tmp,'clone','-b','release','repo','b');const b=path.join(tmp,'b');run(b,'config','user.name','Synthetic');run(b,'config','user.email','synthetic@example.invalid');fs.writeFileSync(path.join(a,'public.txt'),'first');run(a,'commit','-am','first');run(a,'push','origin','HEAD:release');fs.writeFileSync(path.join(b,'public.txt'),'competing');run(b,'commit','-am','second');let refused=false;try{run(b,'push','origin','HEAD:release')}catch(e){refused=true}ok(refused&&run(a,'ls-remote','origin','refs/heads/release').split(/\s+/)[0]===run(a,'rev-parse','HEAD'),'actual local Git non-force racing writer refuses overwrite');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
 console.log('ADMIN_ATOMIC_PUBLICATION_PASS',n,'no external calls');
})().catch(e=>{console.error(e);process.exit(1)});
