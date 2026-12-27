/** Maintainer-only offline approval contract; does not authorize itself.
 * Input public snapshots only; output one-way approved receipt only.
 * Run only after explicit maintainer/user review of candidate exact bytes:
 * node ... old-public.json old-receipt.json proposed-public.json approved-diff.json output-new-receipt.json --approved
 * Then atomically publish approved bank, receipt, bumped page release & rebuilt derived assets.
 */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import {createRequire} from 'node:module';
const Q=createRequire(import.meta.url)('../js/quality-fence-v2.js');
const sha=x=>createHash('sha256').update(Q.canonical(x),'utf8').digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const eq=(a,b)=>Q.canonical(a)===Q.canonical(b);
const pick=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x[k]]));
const allowed=new Set(['title','type','body','answer','source']);
export function rebase(old,receipt,next,a){
 const need=(ok,m)=>{if(!ok)throw Error(m)};
 need(receipt.schemaVersion===2&&receipt.minPublicVersion===old.version&&receipt.minPublishedAt===old.publishedAt&&receipt.approvedBankSha256===sha(old),'old receipt epoch and bank');
 need(a&&a.baseVersion===old.version&&a.baseBankSha256===sha(old)&&a.baseReceiptSha256===sha(receipt)&&a.targetBankSha256===sha(next),'approval must bind both snapshots and current receipt');
 need(/^\d{8}[a-z]$/.test(a.releaseVersion)&&a.releaseVersion>receipt.releaseVersion&&next.version>old.version&&next.publishedAt>old.publishedAt,'explicit new monotonic release and data epoch');
 const map=x=>new Map(x.questions.map(q=>[q.id,q])),b=map(old),n=map(next),edits=new Map(a.edits.map(e=>[e.id,e]));
 need(b.size===old.questions.length&&n.size===next.questions.length&&b.size===n.size&&[...b.keys()].every(id=>n.has(id))&&edits.size===a.edits.length,'ID set unchanged and unique; additions/removals need separate explicit review');
 need(sha([...b.keys()].sort((x,y)=>x-y))===receipt.approvedIdSha256,'approved ID set');
 const rest=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!['version','publishedAt','questions'].includes(k)));
 need(eq(rest(old),rest(next)),'unrelated top-level data needs separate approval');
 const oldFields=new Map(receipt.fields.map(e=>[e.id,e]));
 for(const f of oldFields.values())need(sha(pick(b.get(f.id),f.keys))===f.sha256,'old approved receipt mismatch '+f.id);
 let changed=0;
 for(const [id,q] of b){
  const x=n.get(id);need(q.status==='published'&&x.status==='published'&&q.createdAt===x.createdAt&&!Object.keys(x).some(k=>k.startsWith('_quality')||k==='_device'),'public identity/metadata '+id);
  const keys=Object.keys({...q,...x}).filter(k=>!eq(q[k]??null,x[k]??null)).sort(),e=edits.get(id);
  if(!keys.length){need(!e,'unnecessary approval '+id);continue;}
  need(e&&keys.every(k=>allowed.has(k)||k==='updatedAt')&&eq(keys,e.keys.slice().sort())&&sha(pick(x,keys))===e.sha256,'not explicitly approved '+id);
  need(keys.some(k=>allowed.has(k))&&keys.filter(k=>allowed.has(k)).every(k=>typeof x[k]==='string'),'only validated public content amendments');
  const revised=[...new Set([...(oldFields.get(id)?.keys||[]),...keys.filter(k=>allowed.has(k))])].sort();
  oldFields.set(id,{id,keys:revised,sha256:sha(pick(x,revised))});changed++;
 }
 need(changed===edits.size,'approval coverage');
 const o={...receipt,approvedBankSha256:sha(next),releaseVersion:a.releaseVersion,minPublicVersion:next.version,minPublishedAt:next.publishedAt,fields:[...oldFields.values()]};
 // Old seed metadata tracks new title/type by stable ID; historical hashes unchanged.
 o.oldSeed=Object.fromEntries(Object.entries(receipt.oldSeed).map(([h,e])=>[h,{id:e.id,title:n.get(e.id).title,type:n.get(e.id).type}]));
 return o;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [old,receipt,next,approval,out,flag]=process.argv.slice(2);
 if(flag!=='--approved'||!out||fs.existsSync(out))throw Error('Explicit approved offline input and a new output path required');
 const r=rebase(read(old),read(receipt),read(next),read(approval));
 fs.writeFileSync(out,JSON.stringify(r),'utf8');console.log('[OK] new one-way receipt only; actual atomic publication not performed');
}
