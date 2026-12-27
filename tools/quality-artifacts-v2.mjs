/** Canonical public data publication. Reads ONLY approved public bank and
 * one-way receipts; no user/device records or private amendment data. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const Q=createRequire(import.meta.url)('../js/quality-fence-v2.js');
export const digest=x=>createHash('sha256').update(Q.canonical(x),'utf8').digest('hex');
const read=(root,f)=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const write=(root,f,x)=>fs.writeFileSync(path.join(root,f),JSON.stringify(x),'utf8');
const expect=(b,m)=>{if(!b)throw Error('[quality-v2] '+m)};
const META=["id","categoryId","title","difficulty","type","positionIds","positionNames","removedPositionIds","years","tags","source","aiScore","status","views","favorites","relatedIds","createdAt","updatedAt","reviewedAt","reviewedBy"];
const mark=/\/\*PUBLIC_QUESTION_CACHE_FENCE_V2\*\/([\s\S]*?)\/\*END_PUBLIC_QUESTION_CACHE_FENCE_V2\*\//;
const wrap=a=>'/*PUBLIC_QUESTION_CACHE_FENCE_V2*/'+JSON.stringify(a)+'/*END_PUBLIC_QUESTION_CACHE_FENCE_V2*/';
const own=(a,k)=>Object.hasOwn(a,k);
export function expectedQualityArtifacts(root){
 const bank=read(root,'data/published.json'),receipt=read(root,'tools/public-quality-receipt.json'),release=read(root,'release-info.json').version;
 expect(receipt.schemaVersion===2,'receipt schema');
 expect(bank.version===receipt.minPublicVersion&&bank.publishedAt===receipt.minPublishedAt&&release===receipt.releaseVersion,'explicit approved release revision (do not auto-rehash old/changed content)');
 expect(digest(bank)===receipt.approvedBankSha256,'entire approved public bank SHA changed; explicit reviewed rebase required');
 const by=new Map(bank.questions.map(q=>[q.id,q]));
 expect(by.size===bank.questions.length&&bank.questions.every(q=>q.status==='published')&&digest([...by.keys()].sort((a,b)=>a-b))===receipt.approvedIdSha256,'approved public ID set');
 const names=receipt.shards;expect(Array.isArray(names)&&names.length===9&&new Set(names).size===names.length&&names.every(x=>/^s\d+$/.test(x)),'approved 9 shard names');
 const map=receipt.shardMap;
 expect(Object.keys(map).length===by.size&&[...by.keys()].every(id=>names.includes(map[id])),'approved map coverage');
 const fields=new Map(receipt.fields.map(e=>[e.id,e]));
 expect(fields.size===receipt.fields.length&&[...fields].every(([id,e])=>by.has(id)&&digest(Object.fromEntries(e.keys.map(k=>[k,by.get(id)[k]])))===e.sha256),'reviewed fields changed; explicit review/rebase required');
 const ids=[...fields.keys()].sort((a,b)=>a-b),baseC=Math.min(...ids.map(id=>by.get(id).createdAt));
 const a={schema:Q.SCHEMA,release,version:bank.version,at:bank.publishedAt,total:by.size,reviewedCount:ids.length,baseC,names,index:'',mask:{},oldSeed:{},shards:{}};
 if(bank.withdrawnQuestions){
   for(const [id,w] of Object.entries(bank.withdrawnQuestions)){
    const q=by.get(Number(id));expect(q&&fields.has(Number(id))&&q.createdAt===w.createdAt&&Number.isSafeInteger(w.withdrawnAt)&&w.withdrawnAt<=bank.publishedAt&&(w.replacementId===null||by.has(w.replacementId)&&!bank.withdrawnQuestions[w.replacementId]),"withdrawn public identity");
   }
   a.withdrawnQuestions=bank.withdrawnQuestions;
 }
 if(receipt.adminRubricStaleIds?.length){expect(receipt.adminRubricStaleIds.every(id=>by.has(id)),"stale rubric IDs");a.adminRubricStaleIds=receipt.adminRubricStaleIds.slice().sort((a,b)=>a-b);}
 let last=0;
 a.index=ids.map(id=>{const q=by.get(id),d=id-last;last=id;expect(Number.isSafeInteger(q.createdAt)&&d>0,'identity');return [d,q.createdAt-baseC,names.indexOf(map[id])].map(x=>x.toString(36)).join('.')}).join(';');
 for(const id of ids){const q=by.get(id),m=Object.fromEntries(fields.get(id).keys.filter(k=>k==='title'||k==='type').map(k=>[k,q[k]]));if(Object.keys(m).length)a.mask[id]=m;}
 for(const [h,e] of Object.entries(receipt.oldSeed||{})){
  const q=by.get(e.id);expect(/^[a-f0-9]{64}$/.test(h)&&q&&fields.has(e.id),'retired seed');
  a.oldSeed[h]={id:e.id,title:q.title,type:q.type};
 }
 const m={version:a.version,publishedAt:a.at,schema:'manifest-v1',reviewFields:true,shards:names,
  categories:bank.categories||[],positions:bank.positions||[],positionSkills:bank.positionSkills||[],
  questions:bank.questions.map(q=>({...Object.fromEntries(META.filter(k=>own(q,k)).map(k=>[k,q[k]])),_sh:map[q.id]})),
  ...(bank.removedQuestions?{removedQuestions:bank.removedQuestions}:{}),...(bank.withdrawnQuestions?{withdrawnQuestions:bank.withdrawnQuestions}:{}),qualityRelease:release};
 const data={};
 for(const name of names){
  const q=bank.questions.filter(q=>map[q.id]===name).sort((x,y)=>x.id-y.id);
  const scoped=ids.filter(id=>map[id]===name);
  const proof=Q.envelope(a,name,scoped.map(id=>[id,digest(Q.contentProjection(by.get(id)))]));
  const meta=Q.envelope(a,name,scoped.map(id=>Q.metaProjection(by.get(id))));
  const d={name,publishedAt:a.at,version:a.version,qualityRelease:release,questions:q,qualityReceipt:proof};
  data[name]=d;a.shards[name]={sha256:digest(d),metaSha256:digest(meta),proofSha256:digest(proof),questionCount:q.length,reviewedCount:scoped.length};
 }
 a.manifestSha256=digest(m);a.publishedSha256=digest(bank);
 expect(Object.keys(Q.identityIndex(a)).length===ids.length,'compact index roundtrip');
 const version={version:a.version,publishedAt:a.at,count:by.size,rmCount:Object.keys(bank.removedQuestions||{}).length};
 return {anchor:a,manifest:m,shards:data,version};
}
export function generateQualityArtifacts(root,{writeFiles=false}={}){
 const x=expectedQualityArtifacts(root);
 const f=path.join(root,'js/services.js'),s=fs.readFileSync(f,'utf8');expect(mark.test(s),'missing core anchor marker');
 if(writeFiles){
  write(root,'data/version.json',x.version);write(root,'data/manifest.json',x.manifest);
  fs.mkdirSync(path.join(root,'data/shards'),{recursive:true});
  for(const [n,d] of Object.entries(x.shards))write(root,'data/shards/'+n+'.json',d);
  for(const f of fs.readdirSync(path.join(root,'data/shards')))if(/^s\d+\.json$/.test(f)&&!x.shards[f.slice(0,-5)])fs.rmSync(path.join(root,'data/shards',f));
  fs.writeFileSync(f,s.replace(mark,wrap(x.anchor)));
 }else{
  expect(digest(JSON.parse(s.match(mark)[1]))===digest(x.anchor),'anchor mismatch');
  expect(digest(read(root,'data/version.json'))===digest(x.version)&&digest(read(root,'data/manifest.json'))===digest(x.manifest),'version or manifest drift');
  const names=fs.readdirSync(path.join(root,'data/shards')).filter(f=>/^s\d+\.json$/.test(f));
  expect(names.length===x.anchor.names.length,'extra/missing shard');
  for(const [n,d] of Object.entries(x.shards))expect(digest(read(root,'data/shards/'+n+'.json'))===digest(d),'wrong shard '+n);
 }
 return x.anchor;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const a=generateQualityArtifacts(root,{writeFiles:process.argv.includes('--write')});
 console.log('[OK] quality-v2 public '+a.total+' IDs, '+a.reviewedCount+' reviewed, '+a.names.length+' bound shards, '+a.release);
}
