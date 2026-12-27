/** Build-time check of approved PUBLIC canonical export only.
 * The repository receives a one-way receipt of post-edit hashes. Old answer
 * bodies and the reversible patch remain solely in the private review workspace.
 * It does not access any private or draft data or user progress.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {generateQualityArtifacts} from './quality-artifacts-v2.mjs';
const allowed=new Set(['title','body','answer','source','type','aiScore']);
const allowedScores=new Set([49,5,12,34,44,77,79,86,87]);
function canonical(x){if(x===null||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}'}
const digest=x=>createHash('sha256').update(canonical(x),'utf8').digest('hex');
export function makeReceipt(bank,patch,staleCovers=[],withdrawnAttachments=[]){
 const q=new Map(bank.questions.map(v=>[v.id,v]));
 const fields=patch.changes.map(e=>{
  const keys=Object.keys(e.after).sort(),actual=Object.fromEntries(keys.map(k=>[k,q.get(e.id)?.[k]]));
  if(digest(actual)!==digest(e.after))throw Error('Cannot receipt an un-applied public edit '+e.id);
  return {id:e.id,keys,sha256:digest(e.after)};
 });
 return {schemaVersion:1,approvedIdSha256:digest([...q.keys()].sort((a,b)=>a-b)),minPublicVersion:bank.version,minPublishedAt:bank.publishedAt,reviewedCount:patch.individualReviews.length,staleCovers,withdrawnAttachments,fields,rubrics:patch.rubricChanges.map(e=>({id:e.id,sha256:digest(e.after)}))};
}
export function assertPublicQuality(root,{checkArtifacts=true}={}){
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const bank=JSON.parse(read('data/published.json')),receipt=JSON.parse(read('tools/public-quality-receipt.json'));
 if(receipt.schemaVersion!==2||!Array.isArray(receipt.fields)||!Array.isArray(receipt.rubrics))throw Error('Invalid public quality receipt');
 if(digest(bank)!==receipt.approvedBankSha256)throw Error('Unapproved public bank bytes, including non-edited fields');
 const q=new Map();for(const item of bank.questions){if(item.status!=='published'||!Number.isSafeInteger(item.id)||item.id<=0||q.has(item.id)||['_qualityImported','_qualityLocal','_qualityPending','_qualitySeed','_qualityAdminDraft','_adminIntent','_adminWithdrawal','_device'].some(k=>Object.hasOwn(item,k)))throw Error('Invalid/unpublished/device-marked question in public export');q.set(item.id,item);}
 if(digest([...q.keys()].sort((a,b)=>a-b))!==receipt.approvedIdSha256||bank.version!==receipt.minPublicVersion||bank.publishedAt!==receipt.minPublishedAt||JSON.parse(read('release-info.json')).version!==receipt.releaseVersion)throw Error('Public export version/ID set changed without review');
 // Professional audit history and editor integrity receipts are different claims.
 const amendments=Array.isArray(receipt.adminHistory)?receipt.adminHistory:[],adminIds=new Set();let additions=0,prevAt=0,prevVersion=0;const requests=new Set();
 for(const a of amendments){
  if(!a||a.authorization!=="repository-authorized-admin"||a.independentProfessionalReview!==false||!/^([a-f0-9]{64})$/.test(a.requestId)||requests.has(a.requestId)||!/^([a-f0-9]{40})$/.test(a.parent)||!/^([a-f0-9]{64})$/.test(a.baseReceiptSha256)||!/^([a-f0-9]{64})$/.test(a.baseBankSha256)||!/^([a-f0-9]{64})$/.test(a.afterBankSha256)||!Number.isSafeInteger(a.version)||a.version<=prevVersion||!Number.isSafeInteger(a.publishedAt)||a.publishedAt<=prevAt||!/^\d{8}[a-z]$/.test(a.release)||!Array.isArray(a.edits)||(!a.edits.length&&!(a.metadataEdits||[]).length))throw Error("Invalid admin integrity history");
  prevAt=a.publishedAt;prevVersion=a.version;requests.add(a.requestId);
  for(const e of a.metadataEdits||[]){
   if(!["categories","positions","positionSkills"].includes(e.table)||!["add","edit","derived"].includes(e.kind)||!Number.isSafeInteger(e.id)||!(bank[e.table]||[]).some(x=>x.id===e.id)||!Array.isArray(e.keys)||!e.keys.length||!/^([a-f0-9]{64})$/.test(e.afterSha256)||e.kind==="add"&&e.priorSha256!==null||e.kind!=="add"&&!/^([a-f0-9]{64})$/.test(e.priorSha256))throw Error("Invalid public metadata amendment receipt");
  }
  for(const e of a.edits){if(!q.has(e.id)||!["add","edit","withdraw"].includes(e.kind)||!Array.isArray(e.keys)||!e.keys.length||!/^([a-f0-9]{64})$/.test(e.afterSha256)||e.kind!=="add"&&!/^([a-f0-9]{64})$/.test(e.priorSha256)||e.kind==="add"&&e.priorSha256!==null)throw Error("Invalid admin edit hash record");adminIds.add(e.id);if(e.kind==="add")additions++;}
 }
 if(amendments.length){const last=amendments.at(-1);if(last.version!==bank.version||last.publishedAt!==bank.publishedAt||last.afterBankSha256!==receipt.approvedBankSha256||last.release>receipt.releaseVersion)throw Error("Admin receipt not bound to current bank");}
 if((receipt.adminRubricStaleIds||[]).some(id=>!adminIds.has(id)))throw Error("Unknown stale rubric ID");
 for(const table of ["categories","positions","positionSkills"])if((bank[table]||[]).some(r=>Object.hasOwn(r,"_adminMetaIntent")))throw Error("Private metadata intent in public bank");
 for(const [id,w] of Object.entries(bank.withdrawnQuestions||{})){
  const x=q.get(Number(id));if(!x||!adminIds.has(Number(id))||x.createdAt!==w.createdAt||!Number.isSafeInteger(w.withdrawnAt)||w.withdrawnAt>bank.publishedAt||!x.title.startsWith("已下线题目 #")||!x.answer.includes("本题已由管理员下线")||w.replacementId!==null&&(!q.has(w.replacementId)||bank.withdrawnQuestions[w.replacementId]))throw Error("Invalid neutral withdrawn question identity");
 }
 const seen=new Set();for(const e of receipt.fields){
  if(!q.has(e.id)||seen.has(e.id)||!e.keys.length||e.keys.some(k=>!allowed.has(k)||k==='aiScore'&&!allowedScores.has(e.id)&&!adminIds.has(e.id)))throw Error('Bad quality receipt target '+e.id);
  seen.add(e.id);const fields=Object.fromEntries(e.keys.map(k=>[k,q.get(e.id)[k]]));
  if(digest(fields)!==e.sha256)throw Error('Stale or edited approved public question '+e.id+'; rebase/review before splitting');
 }
 if(receipt.reviewedCount!==q.size-additions||!receipt.shardMap||receipt.shards?.length!==9||Object.keys(receipt.oldSeed||{}).length<84)throw Error('Missing cumulative quality metadata');
 if(checkArtifacts)generateQualityArtifacts(root);
 const c=vm.createContext({window:{}});vm.runInContext(read('js/mock-rubrics.js'),c,{timeout:5000});
 const r=JSON.parse(JSON.stringify(c.window.InterviewRubrics)),rs=new Set();for(const e of receipt.rubrics){
  if(!q.has(e.id)||rs.has(e.id)||digest(r[e.id]??null)!==e.sha256)throw Error('Stale approved public rubric '+e.id);rs.add(e.id);
 }
 if(digest(r)!==receipt.approvedRubricsSha256)throw Error('Full approved rubric set SHA mismatch');
 const cs=vm.createContext({window:{}});vm.runInContext(read('data/seed.js'),cs,{timeout:5000});if(digest(JSON.parse(JSON.stringify(cs.window.SEED)))!==receipt.approvedSeedSha256)throw Error('Unapproved public seed data');
 if(Object.keys(r).length!==63||Object.keys(r).some(id=>!q.has(Number(id))))throw Error('Actual rubric-backed ID count mismatch');
 console.log('[OK] approved public export: '+seen.size+' verified corrected question IDs, '+rs.size+' rubric receipts, data v'+bank.version);
 return {questionCount:q.size,receiptMatches:seen.size,rubricMatches:rs.size,reviewedCount:receipt.reviewedCount};
}

// Only generated public image payloads named in the one-way receipt can be removed.
// The normal generator will refresh them if installed/fonts available; otherwise
// gen-share-pages uses the existing generic non-mislabelled site image.
export function removeStalePublicCovers(root){
 const receipt=JSON.parse(fs.readFileSync(path.join(root,'tools/public-quality-receipt.json'),'utf8'));
 const ids=new Set(receipt.fields.map(e=>e.id));let n=0;
 for(const e of receipt.staleCovers||[]){
  if(!ids.has(e.id)||!Number.isSafeInteger(e.id)||!/^([a-f0-9]{64})$/.test(e.sha256))throw Error('invalid stale public cover receipt');
  const f=path.join(root,'assets/og/q',String(e.id)+'.jpg');
  if(fs.existsSync(f)&&createHash('sha256').update(fs.readFileSync(f)).digest('hex')===e.sha256){fs.rmSync(f);n++}
 }
 console.log('[OK] invalidated '+n+' mismatched existing public question cover(s); generator or generic fallback');
 const expected=new Map((receipt.withdrawnAttachments||[]).map(x=>[x.pathSha256,x]));
 if(expected.size!==(receipt.withdrawnAttachments||[]).length)throw Error('Duplicate withdrawn attachment hash');
 const bank=JSON.parse(fs.readFileSync(path.join(root,'data/published.json'),'utf8'));
 let removed=0;
 for(const dir of ['assets/diagrams','assets/q']){
  const abs=path.join(root,dir);if(!fs.existsSync(abs))continue;
  for(const name of fs.readdirSync(abs)){
   const rel='/'+dir+'/'+name,id=createHash('sha256').update(rel,'utf8').digest('hex'),e=expected.get(id);
   if(!e)continue;
   if(!/^[a-f0-9]{40}$/.test(e.gitBlobSha1)||!Number.isSafeInteger(e.bytes)||e.bytes<=0)throw Error('Malformed withdrawal receipt');
   if(bank.questions.some(q=>[q.title,q.body,q.answer].some(x=>String(x||'').includes(name))))throw Error('A withdrawn attachment is still referenced by a public question');
   const f=path.join(abs,name),st=fs.lstatSync(f);if(!st.isFile()||st.isSymbolicLink())throw Error('Unexpected withdrawal asset type');
   const bytes=fs.readFileSync(f),gitSha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
   if(bytes.length!==e.bytes||gitSha!==e.gitBlobSha1)throw Error('Withdrawn asset changed after reference audit; review before build');
   fs.rmSync(f);removed++;
  }
 }
 if(expected.size)console.log('[OK] '+removed+'/'+expected.size+' exact unused public attachment(s) removed; others absent in this source projection');

}
