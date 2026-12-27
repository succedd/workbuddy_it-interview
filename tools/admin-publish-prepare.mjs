/* Trusted CI only: a repository_dispatch points at pure public JSON in a
 * one-file proposal commit. Never execute or checkout proposal branch code. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {createHash,webcrypto} from "node:crypto";
import {execFileSync} from "node:child_process";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {assertPublicQuality} from "./public-quality-build-gate.mjs";
const A=createRequire(import.meta.url)("../js/admin-publish.js");
const read=(root,p)=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const sha=x=>createHash("sha256").update(A.canonical(x),"utf8").digest("hex");
const bytesSha=b=>createHash("sha256").update(b).digest("hex");
const equal=(a,b)=>A.canonical(a??null)===A.canonical(b??null);
const must=(ok,m)=>{if(!ok)throw Error("[admin-publish] "+m)};
const isHex=(x,n)=>typeof x==="string"&&x.length===n&&/^[0-9a-f]+$/.test(x);
const only=(o,keys)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:16*1024*1024,stdio:["ignore","pipe","pipe"]}).trim();
const ref=(branch="release")=>{const line=git("ls-remote","origin","refs/heads/"+branch);const [id,name]=line.split(/\s+/);must(isHex(id,40)&&name==="refs/heads/"+branch,"cannot verify remote branch head");return id;};
export function verifyEnvelope(event,env){
 const p=event.client_payload;
 must(env.GITHUB_EVENT_NAME==="repository_dispatch"&&env.GITHUB_REPOSITORY===A.REPO&&event.action===A.EVENT&&event.repository?.full_name===A.REPO,"wrong event or repository");
 must(event.sender?.login===env.GITHUB_ACTOR&&isHex(p?.requestId,64)&&isHex(p?.commit,40)&&isHex(p?.parent,40)&&p.branch==="iti-publish-"+p.requestId.slice(0,32)&&only(p,["requestId","commit","parent","branch"]),"invalid dispatch envelope");
 return p;
}
function versionAfter(previous,now){
 const date=new Date(now+8*3600e3).toISOString().slice(0,10),d=date.replace(/-/g,"");
 must(/^\d{8}[a-z]$/.test(previous)&&d>=previous.slice(0,8),"server clock/version conflict");
 if(d>previous.slice(0,8))return {version:d+"a",date};
 must(previous.at(-1)!=="z","today's release letters exhausted; keep proposal, retry next day");
 return {version:d+String.fromCharCode(previous.charCodeAt(8)+1),date};
}
const receiptKeys=new Set(["title","type","body","answer","source","aiScore"]);
const scopeFields=["title","type","body","answer","source","categoryId","difficulty","positionIds","positionNames","removedPositionIds","years","tags","relatedIds"];
export function rebaseAdmin(base,receipt,proposal,{requestId,parent,now=Date.now(),rubrics={},coverHash=()=>null,writeImage=()=>{}}={}){
 must(receipt.schemaVersion===2&&receipt.approvedBankSha256===sha(base)&&receipt.minPublicVersion===base.version&&receipt.minPublishedAt===base.publishedAt,"trusted base bank/receipt mismatch");
 must(isHex(requestId,64)&&sha(proposal)===requestId&&proposal.schema===1&&proposal.parent===parent&&proposal.baseVersion===base.version&&proposal.baseAt===base.publishedAt&&proposal.baseBankSha256===sha(base)&&proposal.baseReceiptSha256===sha(receipt)&&["manual","auto"].includes(proposal.mode)&&only(proposal,["schema","parent","baseVersion","baseAt","baseBankSha256","baseReceiptSha256","mode","ops","metaOps","impact"]),"proposal not bound to exact trusted base");
 const metaOps=proposal.metaOps||[];
 must(Array.isArray(proposal.ops)&&Array.isArray(metaOps)&&proposal.ops.length+metaOps.length>0&&proposal.ops.length+metaOps.length<=500,"empty or too many changes");
 const approvedImpact=A.metadataImpact(base,metaOps);
 must(equal(proposal.impact||{questionIds:[],positionIds:[]},approvedImpact),"metadata impact not explicitly bound");
 const current=new Map(base.questions.map(q=>[q.id,q]));
 must(current.size===base.questions.length&&sha([...current.keys()].sort((a,b)=>a-b))===receipt.approvedIdSha256,"base ID identity");
 const oldFields=new Map(receipt.fields.map(e=>[e.id,e]));for(const f of oldFields.values())must(current.has(f.id)&&sha(Object.fromEntries(f.keys.map(k=>[k,current.get(f.id)[k]])))===f.sha256,"old reviewed field receipt mismatch");
 const next=JSON.parse(JSON.stringify(base)),n=new Map(next.questions.map(q=>[q.id,q])),ed=new Map(),shards={...receipt.shardMap};
 const edits=[],stale=new Map((receipt.staleCovers||[]).map(e=>[e.id,e])),staleRubrics=new Set(receipt.adminRubricStaleIds||[]);
 const ts=Math.max(now,base.publishedAt+1),rv=versionAfter(receipt.releaseVersion,ts);
 const metadataEdits=[],metaLog=new Map(),renamedRoles=new Set(),renamedCats=new Set(),metaIds=new Set();
 const baseTables=Object.fromEntries(Object.keys(A.metadataFields).map(k=>[k,new Map((base[k]||[]).map(x=>[x.id,x]))]));
 const tables=Object.fromEntries(Object.keys(A.metadataFields).map(k=>[k,new Map((next[k]||[]).map(x=>[x.id,x]))]));
 function recordMeta(table,id,kind,keys){
   const name=table+":"+id,old=baseTables[table].get(id),row=tables[table].get(id),prior=metaLog.get(name);
   const entry={table,id,kind:prior?.kind||kind,keys:[...new Set([...(prior?.keys||[]),...keys])].sort(),priorSha256:old?sha(old):null,afterSha256:sha(row)};
   metaLog.set(name,entry);
 }
 for(const op of metaOps){
  must(only(op,op.kind==="edit"?["kind","table","id","beforeSha256","fields"]:["kind","table","id","fields"])&&tables[op.table]&&["add","edit"].includes(op.kind)&&Number.isSafeInteger(op.id)&&op.id>0&&!metaIds.has(op.table+":"+op.id),"invalid metadata operation");
  metaIds.add(op.table+":"+op.id);A.validateMetadata(op.table,op.fields);
  const old=baseTables[op.table].get(op.id),keys=Object.keys(op.fields).sort();
  if(op.kind==="edit"){must(old&&sha(old)===op.beforeSha256&&keys.every(k=>!equal(old[k],op.fields[k])),"metadata concurrency/no-op");
    tables[op.table].set(op.id,{...old,...op.fields});
    if(op.table==="positions"&&keys.some(k=>["name","direction"].includes(k)))renamedRoles.add(op.id);
    if(op.table==="categories"&&keys.includes("name"))renamedCats.add(op.id);
  }else{must(!old&&op.id>Math.max(0,...baseTables[op.table].keys())&&A.metadataFields[op.table].every(k=>Object.hasOwn(op.fields,k)),"new metadata ID reused or fields incomplete");tables[op.table].set(op.id,{id:op.id,...op.fields});}
  recordMeta(op.table,op.id,op.kind,keys);
 }
 // Only explicitly authorized role/category name impacts can rewrite associative
 // display metadata. No cascade may modify a question's actual title/answer.
 for(const [id,c] of tables.categories){
  if(!metaIds.has("categories:"+id))continue;
  must(typeof c.name==="string"&&!!c.name.trim()&&Number.isInteger(c.parentId)&&c.parentId!==id&&(c.parentId===0||tables.categories.has(c.parentId)),"category parent/name");
  const chain=new Set([id]);let p=c.parentId;while(p){must(!chain.has(p)&&tables.categories.has(p),"category hierarchy cycle");chain.add(p);p=tables.categories.get(p).parentId;}
  const old=baseTables.categories.get(id);
  if(!old||c.parentId!==old.parentId||c.depth!==old.depth){const depth=c.parentId?tables.categories.get(c.parentId).depth+1:0;must(c.depth===depth,"new category depth incorrect");
    for(const child of tables.categories.values())if(child.parentId===c.id)must(child.depth===c.depth+1,"category move requires explicit consistent child depths");
    }
 }
 for(const [id,p] of tables.positions){
  if(p.categoryId!=null&&renamedCats.has(p.categoryId)){
   must(approvedImpact.positionIds.includes(id)||metaIds.has("positions:"+id),"unapproved category-name cascade");
   const category=tables.categories.get(p.categoryId)?.name;
   if(p.category!==category){p.category=category;recordMeta("positions",id,"derived",["category"]);}
  }
  if(metaIds.has("positions:"+id)){
    must(p.name?.trim()&&(p.categoryId==null||tables.categories.has(p.categoryId)),"invalid role/category");
    const old=baseTables.positions.get(id),name=p.name+"·"+(p.direction||"");
    if(!old||old.name!==p.name||old.direction!==p.direction)must(![...tables.positions.values()].some(x=>x.id!==id&&x.name+"·"+(x.direction||"")===name),"new duplicate role name/direction");
  }
 }
 for(const [id,x] of tables.positionSkills)if(metaIds.has("positionSkills:"+id))must(tables.positions.has(x.positionId)&&(x.categoryId==null||tables.categories.has(x.categoryId))&&typeof x.techName==="string"&&x.techName.trim(),"invalid skill reference");
 for(const k of Object.keys(tables))next[k]=[...tables[k].values()].sort((a,b)=>a.id-b.id);
 const roleNames=new Map(next.positions.map(p=>[p.id,p.direction?p.name+"·"+p.direction:p.name])),cat=new Set(next.categories.map(c=>c.id));
 const withdrawn={...(base.withdrawnQuestions||{})};
 const tombstoneAnswer="本题已由管理员下线，不再提供参考答案或作为练习、评分依据。原题编号及个人历史学习记录保留；请按新的学习路径继续。";

 const retired=new Set(Object.keys(base.removedQuestions||{}).map(Number));
 function validateRow(row){
  must(row.status==="published"&&Number.isSafeInteger(row.id)&&row.id>0&&Number.isSafeInteger(row.createdAt)&&row.createdAt>0,"identity/status");
  must(cat.has(row.categoryId)&&typeof row.title==="string"&&row.title.trim().length>=5&&row.title.length<=400&&typeof row.answer==="string"&&row.answer.trim().length>=30,"question missing valid title/answer/category");
  must(Array.isArray(row.positionIds)&&Array.isArray(row.positionNames)&&row.positionIds.length===row.positionNames.length&&row.positionIds.every((id,i)=>roleNames.get(id)===row.positionNames[i])&&!(row.removedPositionIds||[]).some(id=>row.positionIds.includes(id)),"unknown or inconsistent role association");
  for(const v of [row.title,row.body,row.answer,row.source])must(typeof v==="string","invalid textual field");
 }
 for(const op of proposal.ops){
  must(only(op,op.kind==="withdraw"?["kind","id","beforeSha256","replacementId"]:op.kind==="edit"?["kind","id","beforeSha256","fields"]:["kind","id","createdAt","fields"])&&Number.isSafeInteger(op.id)&&op.id>0&&!ed.has(op.id)&&["add","edit","withdraw"].includes(op.kind),"invalid/duplicate/unsupported operation");
  ed.set(op.id,op);
  if(op.kind==="withdraw"){
    const old=current.get(op.id);must(proposal.mode==="manual"&&old&&sha(old)===op.beforeSha256&&!withdrawn[op.id],"withdrawal must be explicit current manual approval");
    const replacement=op.replacementId===null?null:current.get(op.replacementId);
    must(op.replacementId===null||replacement&&replacement.id!==op.id&&replacement.categoryId===old.categoryId&&!withdrawn[replacement.id],"invalid substitute");
    withdrawn[op.id]={createdAt:old.createdAt,withdrawnAt:ts,replacementId:replacement?.id??null};
    const q={...n.get(op.id),title:"已下线题目 #"+op.id,body:"本题已由管理员下线。原题号和学习记录保留。",answer:tombstoneAnswer,source:"manual",aiScore:0,reviewedAt:0,reviewedBy:null,updatedAt:ts};
    delete q.firstPrinciples;n.set(op.id,q);if(rubrics[op.id])staleRubrics.add(op.id);
    const cover=coverHash(op.id);if(cover)stale.set(op.id,{id:op.id,sha256:cover});
    edits.push({id:op.id,kind:"withdraw",keys:["title","body","answer","source","aiScore"],priorSha256:sha(old),afterSha256:sha(q)});
    continue;
  }
  A.validateChange(op.fields);
  const publicFields={...op.fields};for(const k of ["body","answer"])if(typeof publicFields[k]==="string")publicFields[k]=A.externalizeImages(publicFields[k],bytesSha,writeImage);
  const old=current.get(op.id),keys=Object.keys(op.fields).sort();
  let q;
  if(op.kind==="edit"){
   must(old&&op.beforeSha256===sha(old)&&keys.every(k=>!equal(old[k],publicFields[k])),"conflict/no-op #"+op.id);
   q={...n.get(op.id),...publicFields,updatedAt:ts};
   if(withdrawn[op.id]){
    must(proposal.mode==="manual"&&["title","body","answer"].every(k=>Object.hasOwn(publicFields,k)),"restoring withdrawn question requires explicit new manual content");
    delete withdrawn[op.id];
   }
   // This content was authorized by the editor, NOT independently reviewed.
   if(keys.some(k=>receiptKeys.has(k))){q.reviewedAt=0;q.reviewedBy=null;q.aiScore=0;delete q.firstPrinciples;if(rubrics[op.id])staleRubrics.add(op.id);}
   if(keys.includes("title")||keys.includes("source")){const h=coverHash(op.id);if(h)stale.set(op.id,{id:op.id,sha256:h});}
  }else{
   must(!old&&!retired.has(op.id)&&op.id>Math.max(...current.keys(),...retired)&&Number.isSafeInteger(op.createdAt)&&op.createdAt>0&&op.createdAt<=ts,"new ID collision/reuse or future date");
   must(scopeFields.filter(k=>!["removedPositionIds","relatedIds"].includes(k)).every(k=>Object.hasOwn(op.fields,k)),"new question missing approved fields");
   q={id:op.id,status:"published",...publicFields,createdAt:op.createdAt,updatedAt:ts,aiScore:0,views:0,favorites:0,reviewedAt:0,reviewedBy:null,relatedIds:op.fields.relatedIds||[],removedPositionIds:op.fields.removedPositionIds||[]};
   const counts=new Map(receipt.shards.map(x=>[x,0]));for(const sh of Object.values(shards))counts.set(sh,(counts.get(sh)||0)+1);shards[op.id]=receipt.shards.slice().sort((a,b)=>counts.get(a)-counts.get(b))[0];
  }
  n.set(op.id,q);
  edits.push({id:op.id,kind:op.kind,keys,priorSha256:old?sha(old):null,afterSha256:sha(q)});
 }
 // Derive only display names for explicitly renamed roles, including related
 // questions the administrator saw in the bound impact preview.
 for(const [id,q] of n){
  const old=current.get(id),exp=edits.find(e=>e.id===id);
  if(q.positionIds?.some(pid=>renamedRoles.has(pid))){
   const names=q.positionIds.map(pid=>roleNames.get(pid));
   must(names.every(x=>typeof x==="string"),"renamed role missing");
   if(!equal(q.positionNames,names)){must(approvedImpact.questionIds.includes(id)||!!exp,"unapproved role-name cascade");
     q.positionNames=names;
     if(exp)exp.keys=[...new Set([...exp.keys,"positionNames"])].sort();
     else edits.push({id,kind:"edit",keys:["positionNames"],priorSha256:sha(old),afterSha256:null});
   }
  }else if(!q.positionIds?.length&&q.positionNames?.length&&approvedImpact.questionIds.includes(id))throw Error("legacy role names require explicit ID mapping");
 }
 for(const e of edits){
  const q=n.get(e.id);validateRow(q);e.afterSha256=sha(q);
  const priorFields=oldFields.get(e.id)?.keys||[],old=current.get(e.id);
  // Preserve previously approved content hashes on metadata-only association
  // changes. The exact complete bank SHA also binds those metadata fields.
  const extra=e.kind==="add"?["title","type","body","answer","source","aiScore"]:e.keys.filter(k=>receiptKeys.has(k));
  if(old&&old.aiScore!==q.aiScore&&!extra.includes("aiScore"))extra.push("aiScore");
  const fieldKeys=[...new Set([...priorFields,...extra])].sort();
  if(!fieldKeys.length)fieldKeys.push("answer");
  oldFields.set(e.id,{id:e.id,keys:fieldKeys,sha256:sha(Object.fromEntries(fieldKeys.map(k=>[k,q[k]])))});
 }
 for(const [id,w] of Object.entries(withdrawn)){const q=n.get(Number(id));must(q&&q.createdAt===w.createdAt&&(w.replacementId===null||n.has(w.replacementId)&&!withdrawn[w.replacementId]),"withdrawn identity/substitute cannot refer to removed question");}
 if(Object.keys(withdrawn).length||base.withdrawnQuestions)next.withdrawnQuestions=withdrawn;
 metadataEdits.push(...metaLog.values());
 next.questions=[...n.values()].sort((a,b)=>a.id-b.id);next.version=base.version+1;next.publishedAt=ts;
 must([...current.keys()].every(id=>n.has(id))&&next.questions.length===base.questions.length+edits.filter(e=>e.kind==="add").length,"existing IDs must not shrink");
 const audit={requestId,parent,release:rv.version,version:next.version,publishedAt:ts,authorization:"repository-authorized-admin",independentProfessionalReview:false,baseReceiptSha256:sha(receipt),baseBankSha256:sha(base),afterBankSha256:sha(next),edits:edits.sort((a,b)=>a.id-b.id),metadataEdits};
 const newReceipt={...receipt,approvedBankSha256:sha(next),approvedIdSha256:sha([...n.keys()].sort((a,b)=>a-b)),minPublicVersion:next.version,minPublishedAt:ts,releaseVersion:rv.version,fields:[...oldFields.values()].sort((a,b)=>a.id-b.id),shardMap:shards,staleCovers:[...stale.values()].sort((a,b)=>a.id-b.id),adminRubricStaleIds:[...staleRubrics].sort((a,b)=>a-b),adminHistory:[...(receipt.adminHistory||[]),audit]};
 newReceipt.oldSeed=Object.fromEntries(Object.entries(receipt.oldSeed||{}).map(([h,e])=>[h,{id:e.id,title:n.get(e.id).title,type:n.get(e.id).type}]));
 return {bank:next,receipt:newReceipt,audit,date:rv.date};
}
async function verifyActor(event,env){
 if(event.sender.login===event.repository.owner?.login)return;
 must(/^[A-Za-z0-9-]{1,39}$/.test(event.sender.login)&&env.GITHUB_TOKEN,"cannot verify repository editor permission");
 const r=await fetch("https://api.github.com/repos/"+A.REPO+"/collaborators/"+event.sender.login+"/permission",{headers:{Authorization:"Bearer "+env.GITHUB_TOKEN,Accept:"application/vnd.github+json"},redirect:"error"});
 must(r.ok,"cannot confirm repository editor permission");const p=await r.json();must(["write","maintain","admin"].includes(p.permission),"sender has no verified write permission");
}
async function verifyProposal(root,env,out){
 const event=JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH,"utf8")),p=verifyEnvelope(event,env);
 await verifyActor(event,env);
 const head=git("rev-parse","HEAD");must(ref()===head,"release changed during trusted checkout");
 const receipt=read(root,"tools/public-quality-receipt.json"),prior=(receipt.adminHistory||[]).find(e=>e.requestId===p.requestId);
 if(prior){
   // A previous job could pass gates and fast-forward but fail at Pages deployment.
   must(prior.version===receipt.minPublicVersion&&prior.release===receipt.releaseVersion&&prior.parent===p.parent,"proposal already completed/superseded, never reapply");
   fs.writeFileSync(out,JSON.stringify({retryDeployment:true,head,predecessorHead:prior.parent,requestId:p.requestId}));console.log("[OK] same authorized request already in current release; retry full gate and deployment only");return;
 }
 must(head===p.parent,"formal parent changed; rebase local amendments, do not overwrite");
 must(ref(p.branch)===p.commit,"proposal reference does not match event");
 // Fetch objects only. Never checkout, import, evaluate, or run proposal tree.
 git("fetch","--no-tags","--depth=1","origin","refs/heads/"+p.branch);
 const headers=git("cat-file","-p",p.commit).split("\n\n")[0];
 const parents=headers.split("\n").filter(s=>s.startsWith("parent ")).map(s=>s.slice(7));
 must(parents.length===1&&parents[0]===head,"proposal is not a direct child of trusted release");
 must(git("diff-tree","--no-commit-id","--name-status","-r",head,p.commit)==="A\t"+A.FILE,"proposal tree contains other changed paths");
 const size=Number(git("cat-file","-s",p.commit+":"+A.FILE));must(Number.isSafeInteger(size)&&size>0&&size<=2000000,"invalid proposal size");
 const proposal=JSON.parse(git("show",p.commit+":"+A.FILE));must(sha(proposal)===p.requestId,"proposal JSON hash mismatch");
 assertPublicQuality(root);
 fs.writeFileSync(out,JSON.stringify({head,requestId:p.requestId,proposal,retryDeployment:false}));
 console.log("[OK] trusted release parent, exact one-file proposal, repository editor and proposal digest verified");
}
function apply(root,p){
 if(p.retryDeployment)return;
 must(git("rev-parse","HEAD")===p.head&&ref()===p.head,"formal branch changed; no write");
 const bank=read(root,"data/published.json"),receipt=read(root,"tools/public-quality-receipt.json"),info=read(root,"release-info.json");
 must(info.version===receipt.releaseVersion,"release-info and receipt mismatch");
 const c=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(root,"js/mock-rubrics.js"),"utf8"),c,{timeout:5000});
 const r=rebaseAdmin(bank,receipt,p.proposal,{requestId:p.requestId,parent:p.head,rubrics:c.window.InterviewRubrics,coverHash:id=>{const f=path.join(root,"assets/og/q",id+".jpg");return fs.existsSync(f)?bytesSha(fs.readFileSync(f)):null;},writeImage:(p,b)=>{
  must(/^assets\/q\/admin-[a-f0-9]{64}\.jpg$/.test(p),"generated image path");
  const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});
  if(fs.existsSync(f))must(bytesSha(fs.readFileSync(f))===bytesSha(b),"existing public image mismatch");
  else fs.writeFileSync(f,b);
 }});
 const write=(f,v)=>fs.writeFileSync(path.join(root,f),JSON.stringify(v),"utf8");
 write("data/published.json",r.bank);write("tools/public-quality-receipt.json",r.receipt);
 const old=info.version,newV=r.audit.release,record={id:"admin-public-"+newV,date:r.date,version:newV,category:"interview",type:"improve",featured:true,title:"管理员公开题库更新",summary:"管理员更新题库，原题号和学习记录保留。本次非专业复审。",changes:["题目变更 "+r.audit.edits.length+" 项；分类、岗位与技能 "+r.audit.metadataEdits.length+" 项。","通过全部门禁后生效。"],href:"/interview"};
 write("release-info.json",{...info,version:newV,previous:old,date:r.date,records:[record,...info.records]});
 for(const name of ["index.html","sw.js","screen-recorder.html"]){const f=path.join(root,name),text=fs.readFileSync(f,"utf8");must(text.includes(old),"missing exact old version marker "+name);fs.writeFileSync(f,text.split(old).join(newV));}
 console.log("[OK] exact editor changes applied, baseline reviews preserved; new version "+newV+" / bank "+r.bank.version);
}
// On a deployment-only retry, rebuild the real previous public fixture from
// the immutable predecessor commit and exact archived public static bytes.
// No candidate code, user backup, historical private tree or foreign service.
function retryPrevious(root,p,dest){
 must(p.retryDeployment&&isHex(p.predecessorHead,40)&&path.isAbsolute(dest),"invalid retry predecessor request");
 must(ref()===p.head&&git("rev-parse","HEAD")===p.head,"release moved, retry refused");
 git("fetch","--no-tags","--depth=2","origin","refs/heads/release");
 must(git("rev-parse","HEAD^")===p.predecessorHead,"retry predecessor parent mismatch");
 const info=read(root,"release-info.json"),dir=path.join(root,"release-history",info.previous),meta=read(dir,"metadata.json");
 must(meta.version===info.previous,"missing predecessor public archive");
 const current=path.join(root,"dist");
 const put=(name,bytes)=>{const f=path.join(dest,name.replace(/^\//,""));fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,bytes);};
 for(const [name,e] of Object.entries({...meta.assets,...meta.documents})){
  must(/^\/(?:js\/(?:bundle\/|docs\/)?[a-zA-Z0-9._-]+\.js|css\/[a-zA-Z0-9._-]+\.css|vendor\/[a-zA-Z0-9._-]+\.(?:js|css)|data\/(?:seed\.js|tech-maps\.json)|offline\.html|index\.html|screen-recorder\.html)$/.test(name),"unsafe predecessor public path");
  const source=path.join(current,"__iti_release",e.sha256,name.replace(/^\//,"")),b=fs.readFileSync(source);must(b.length===e.bytes&&bytesSha(b)===e.sha256,"old public asset digest");put(name,b);put("/__iti_release/"+e.sha256+name,b);
 }
 for(const name of ["/sw.js","/_worker.js","/release-manifest.json"]){const b=fs.readFileSync(path.join(dir,"qa",name.slice(1)));must(meta.qa[name]?.bytes===b.length&&meta.qa[name].sha256===bytesSha(b),"old QA archive mismatch");put(name,b);}
 const paths=["data/published.json","data/version.json","data/manifest.json",...Array.from({length:9},(_,i)=>"data/shards/s0"+i+".json")];
 for(const name of paths){const bytes=execFileSync("git",["show",p.predecessorHead+":"+name],{maxBuffer:16*1024*1024});put(name,bytes);}
 const oldReceipt=JSON.parse(execFileSync("git",["show",p.predecessorHead+":tools/public-quality-receipt.json"],{encoding:"utf8",maxBuffer:16*1024*1024}));
 const old=read(dest,"data/published.json"),m=read(dest,"data/manifest.json");
 must(sha(old)===oldReceipt.approvedBankSha256&&old.version===oldReceipt.minPublicVersion&&old.publishedAt===oldReceipt.minPublishedAt&&oldReceipt.releaseVersion===info.previous&&m.publishedAt===old.publishedAt,"old public bank exact receipt mismatch");
 console.log("[OK] retry predecessor data from exact old public commit; static archive SHA verified");
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [cmd,out]=process.argv.slice(2),root=process.cwd();must(out&&path.isAbsolute(out),"runner temp path required");
 if(cmd==="verify")await verifyProposal(root,process.env,out);
 else if(cmd==="apply")apply(root,JSON.parse(fs.readFileSync(out,"utf8")));
 else if(cmd==="retry-previous")retryPrevious(root,JSON.parse(fs.readFileSync(out,"utf8")),process.argv[4]);
 else throw Error("unknown command");
}
