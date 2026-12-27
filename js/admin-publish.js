/* Editor-only lazy module. No storage/network at import; credentials only to api.github.com. */
(function(g){
"use strict";
const REPO="succedd/workbuddy_it-interview",BRANCH="release",FILE="tools/admin-publish-proposal.json",WORKFLOW="admin-publish.yml",EVENT="iti-admin-public-v1",KEY="iti_admin_publish_pending_v1";
const fields=["title","type","body","answer","source","categoryId","difficulty","positionIds","positionNames","removedPositionIds","years","tags","relatedIds"];
const metadataFields={categories:["parentId","name","icon","era","description","sort","depth","status"],positions:["name","direction","stage","tag","category","categoryId","description","demand","sort","status"],positionSkills:["positionId","categoryId","techName","required","stars","depth"]};
const metadataTables=Object.keys(metadataFields);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),clone=x=>JSON.parse(JSON.stringify(x)),nothing=x=>x===undefined?null:x;
const canonical=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canonical).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
const eq=(a,b)=>canonical(nothing(a))===canonical(nothing(b));
const fail=(m,code="guard")=>Object.assign(Error(m),{guardBlocked:true,code});
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
const digest=async(x,crypto=g.crypto)=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonical(x))));
const objectId=async(bytes,crypto=g.crypto)=>{const h=new TextEncoder().encode("blob "+bytes.length+"\0"),b=new Uint8Array(h.length+bytes.length);b.set(h);b.set(bytes,h.length);return hex(await crypto.subtle.digest("SHA-1",b));};
const isHex=(s,n)=>typeof s==="string"&&s.length===n&&/^[0-9a-f]+$/.test(s);
const mapRows=x=>new Map(x.map(q=>[q.id,q]));
// Upload only explicitly public, already canvas-encoded raster JPEGs. No
// comments, EXIF/XMP, arbitrary data URI, SVG or private image metadata.
function jpegBytes(uri){
 const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(uri);
 if(!m||m[1].length>700000)throw fail("图片必须是压缩后的无元数据JPEG，其他格式请在本机重新压缩");
 let b;try{b=Uint8Array.from(g.atob(m[1]),c=>c.charCodeAt(0));}catch(_){throw fail("图片编码无效");}
 if(b.length<20||b.length>512*1024||b[0]!==255||b[1]!==216)throw fail("JPEG格式或体积无效");
 let pos=2,scan=false,dimensions=false,sos=false;
 const allowed=new Set([0xc0,0xc1,0xc2,0xc4,0xdb,0xdd,0xda,0xe0]);
 while(pos<b.length){
  if(scan){while(pos<b.length&&b[pos]!==255)pos++;if(pos>=b.length)break;}
  if(b[pos++]!==255)throw fail("JPEG段无效");while(pos<b.length&&b[pos]===255)pos++;
  const mark=b[pos++];
  if(scan&&(mark===0||mark>=0xd0&&mark<=0xd7))continue;
  if(mark===0xd9){if(pos!==b.length||!dimensions||!sos)throw fail("JPEG结束或尺寸无效");return b;}
  if(!allowed.has(mark)||pos+2>b.length)throw fail("JPEG含不允许的元数据或扩展；请重新压缩");
  const size=(b[pos]<<8)|b[pos+1],end=pos+size;
  if(size<2||end>b.length)throw fail("JPEG数据段越界");
  if(mark===0xe0&&(size!==16||String.fromCharCode(...b.slice(pos+2,pos+7))!=="JFIF\0"||b[pos+14]!==0||b[pos+15]!==0))throw fail("JPEG APP元数据不允许");
  if([0xc0,0xc1,0xc2].includes(mark)){const h=(b[pos+3]<<8)|b[pos+4],w=(b[pos+5]<<8)|b[pos+6];if(size<8||w<1||h<1||w>2000||h>2000)throw fail("图片尺寸超限");dimensions=true;}
  if(mark===0xda){sos=true;scan=true;}else scan=false;
  pos=end;
 }
 throw fail("JPEG未完整结束");
}
function inlineImages(text){
 const re=/!\[[^\]\r\n]*\]\((data:image\/[^\s)]+)\)/g,found=[];let match;
 while((match=re.exec(text)))found.push({uri:match[1],bytes:jpegBytes(match[1])});
 if(text.replace(re,"").includes("data:image/"))throw fail("存在非Markdown或非安全JPEG图片；未发送");
 if(found.length>8)throw fail("单字段图片过多，请分批公开发布");
 return found;
}
async function normalizedImages(text,crypto=g.crypto){
 if(typeof text!=="string"||!text.includes("data:image/"))return text;
 for(const x of inlineImages(text)){
  const h=hex(await crypto.subtle.digest("SHA-256",x.bytes));text=text.split(x.uri).join("assets/q/admin-"+h+".jpg");
 }
 return text;
}
function externalizeImages(text,hashBytes,writeImage){
 if(typeof text!=="string"||!text.includes("data:image/"))return text;
 for(const x of inlineImages(text)){
  const h=hashBytes(x.bytes);if(!isHex(h,64))throw fail("图片SHA无效");const p="assets/q/admin-"+h+".jpg";
  writeImage(p,x.bytes);text=text.split(x.uri).join(p);
 }
 return text;
}
function checkText(s,k){
 if(typeof s!=="string"||s.length>(["body","answer"].includes(k)?850000:120000))throw fail("公开字段格式无效："+k);
 // Obvious genuine credential patterns are rejected, not redacted behind the editor's back.
 if(/(?:github_pat_[A-Za-z0-9_]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:api[_-]?key|password|secret|token)\s*[:=]\s*["'][^"'\s]{24,}["'])/i.test(s))throw fail("公开内容疑似含真实密钥，未提交："+k);
 if(s.includes("data:image/")){if(!["body","answer"].includes(k))throw fail("此字段不允许图片");inlineImages(s);}
 if(k==="source"&&(/^https?:\/\//i.test(s))){
  const u=new URL(s);if(u.username||u.password||[...u.searchParams.keys()].some(k=>/token|key|secret|password|auth/i.test(k)))throw fail("来源网址含身份信息，未提交");
 }
}
function validateChange(p){
 if(!p||Object.getPrototypeOf(p)!==Object.prototype||!Object.keys(p).length||Object.keys(p).some(k=>!fields.includes(k)))throw fail("提案含未批准字段");
 for(const [k,v] of Object.entries(p)){
  if(["positionIds","removedPositionIds","relatedIds"].includes(k)){if(!Array.isArray(v)||v.length>500||v.some(x=>!Number.isSafeInteger(x)||x<=0)||new Set(v).size!==v.length)throw fail("编号列表无效："+k);}
  else if(["positionNames","tags"].includes(k)){if(!Array.isArray(v)||v.length>500)throw fail("列表无效："+k);v.forEach(s=>checkText(s,k));}
  else if(k==="categoryId"){if(!Number.isSafeInteger(v)||v<=0)throw fail("请选择已有技术分类");}
  else checkText(v,k);
 }
}
function validateMetadata(table,p){
 if(!metadataTables.includes(table)||!p||!Object.keys(p).length||Object.keys(p).some(k=>!metadataFields[table].includes(k)))throw fail("分类/岗位元数据含未批准字段");
 for(const [k,v] of Object.entries(p)){
  if(["parentId","categoryId","positionId","sort","depth","stars"].includes(k)&&!(table==="positionSkills"&&k==="depth")){if(!(["positions","positionSkills"].includes(table)&&k==="categoryId"&&v===null)&&(!Number.isSafeInteger(v)||v<0))throw fail("无效分类/岗位引用："+k);}
  else if(k==="required"){if(typeof v!=="boolean")throw fail("技能必修字段无效");}
  else {checkText(v,k);if(v.length>5000)throw fail("元数据文本过长");}
 }
}
function metadataImpact(base,ops){
 const q=new Set(),p=new Set();
 for(const e of ops)if(e.kind==="edit"&&e.table==="positions"&&["name","direction"].some(k=>own(e.fields,k))){
  const old=base.positions.find(x=>x.id===e.id),name=old?.direction?old.name+"·"+old.direction:old?.name;
  for(const row of base.questions)if(row.positionIds?.includes(e.id)||!row.positionIds?.length&&row.positionNames?.includes(name))q.add(row.id);
 }else if(e.kind==="edit"&&e.table==="categories"&&own(e.fields,"name"))for(const row of base.positions)if(row.categoryId===e.id)p.add(row.id);
 return {questionIds:[...q].sort((a,b)=>a-b),positionIds:[...p].sort((a,b)=>a-b)};
}
const allowedType=(x)=>x&&x.status==="published"&&!x._qualityImported&&!x._qualityLocal&&!x._qualitySeed&&!x._qualityPending;
function rememberIntent(old,delta,anchor,{isNew=false}={}){
 if(!old&&!isNew)return null;
 const next={...old,...delta},prior=old?._adminIntent;
 // Local-only. Never send previous values or private remarks to GitHub.
 const marker=prior?clone(prior):{kind:isNew||old.status!=="published"&&!old._qualityAdminDraft?"add":"edit",release:anchor.release,at:anchor.at,before:{},keys:[]};
 if(marker.kind==="add"){if(next.status==="published")marker.keys=fields.filter(k=>next[k]!==undefined);return marker;}
 for(const k of fields)if(own(delta,k)&&!eq(delta[k],old[k])){
   if(!own(marker.before,k))marker.before[k]=nothing(old[k]);
   if(!marker.keys.includes(k))marker.keys.push(k);
 }
 marker.keys.sort();return marker;
}
async function makeProposal({base,receipt,rows,anchor,parent,mode,crypto=g.crypto,tombstones=[],metadata={},metadataWithdrawals=[]}){
 if(!isHex(parent,40)||receipt.schemaVersion!==2||receipt.releaseVersion!==anchor.release||base.version!==anchor.version||base.publishedAt!==anchor.at||receipt.minPublicVersion!==base.version||receipt.minPublishedAt!==base.publishedAt||receipt.approvedBankSha256!==await digest(base,crypto)||anchor.publishedSha256!==receipt.approvedBankSha256)throw fail("正式题库与当前网页版本不一致，请等待安全更新"); 
 const by=mapRows(base.questions),ops=[],unbound=[],metaOps=[],withdrawPending=[],unboundMeta=[];
 const activeWithdrawals=[...tombstones,...rows.filter(q=>q?._adminWithdrawal&&q.status==="offline").map(q=>q._adminWithdrawal)];
 for(const t of activeWithdrawals){const q=by.get(t.id);if(!q||q.createdAt!==t.createdAt||base.withdrawnQuestions?.[t.id])continue;
  if(ops.some(o=>o.id===t.id)||withdrawPending.includes(t.id))continue;
  if(mode!=="manual"){withdrawPending.push(t.id);continue;}
  const replacementId=t.replacementId==null?null:Number(t.replacementId);
  if(replacementId!==null&&(!Number.isSafeInteger(replacementId)||replacementId<=0||replacementId===t.id||!by.has(replacementId)||base.withdrawnQuestions?.[replacementId]||by.get(replacementId).categoryId!==q.categoryId))throw fail("下线题 #"+t.id+" 的同分类替代题无效");
  ops.push({kind:"withdraw",id:t.id,beforeSha256:await digest(q,crypto),replacementId});
 }
 for(const t of metadataWithdrawals){if((base[t.table]||[]).some(x=>x.id===t.id))throw fail("分类/岗位/技能正式ID #"+t.id+" 待删除，涉及历史关联，不能自动缩减。请独立审核；本机记录保留。","metadata-withdraw");}
 for(const table of metadataTables){
  const official=mapRows(base[table]||[]);
  for(const row of metadata[table]||[]){
   const m=row._adminMetaIntent,old=official.get(row.id);if(!m){
    if(!old||metadataFields[table].some(k=>!eq(row[k],old[k])))unboundMeta.push(table+":"+row.id);
    continue;
   }
   const p={};
   if(!Number.isSafeInteger(row.id)||row.id<=0)throw fail("分类/岗位编号无效");
   if(m.kind==="add"){
    for(const k of metadataFields[table])if(row[k]!==undefined)p[k]=clone(row[k]);
    if(old){if(Object.keys(p).every(k=>eq(p[k],old[k])))continue;throw fail(table+" #"+row.id+" 正式编号冲突");}
    validateMetadata(table,p);metaOps.push({kind:"add",table,id:row.id,fields:p});
   }else if(m.kind==="edit"){
    if(!old)throw fail(table+" #"+row.id+" 正式编号不存在");
    for(const k of m.keys||[]){
      if(!metadataFields[table].includes(k)||!own(m.before||{},k))throw fail("无效元数据编辑标记");
      if(eq(row[k],old[k]))continue;if(!eq(m.before[k],old[k]))throw fail(table+" #"+row.id+" 元数据发生并发冲突");
      if(row[k]===undefined)throw fail("元数据字段缺失");p[k]=clone(row[k]);
    }
    if(Object.keys(p).length){validateMetadata(table,p);metaOps.push({kind:"edit",table,id:row.id,beforeSha256:await digest(old,crypto),fields:p});}
   }else throw fail("未知元数据编辑标记");
  }
 }
 for(const row of rows){
  if(!row||row.status!=="published")continue; // private drafts never included
  const q=by.get(row.id),m=row._adminIntent;
  if(!m){
    // Do not re-publish stale local rows. Identify only genuinely new explicitly published-looking local entries for review.
    if(!row._qualityImported&&!row._qualityLocal&&(!q&&["manual","ai","submission","import"].includes(row.source)||q&&row.createdAt===q.createdAt&&Number(row.updatedAt||0)>Number(q.updatedAt||0)&&fields.some(k=>!eq(row[k],q[k]))))unbound.push(row.id);
    continue;
  }
  if(!allowedType(row)||!Number.isSafeInteger(row.id)||row.id<=0)throw fail("题目 #"+row.id+" 的本机/旧缓存身份不明确，保留原数据");
  if(m.kind==="add"){
    if(q&&q.createdAt===row.createdAt){
      let same=true;for(const k of fields)if(row[k]!==undefined&&!eq(row[k],q[k])&&!eq(await normalizedImages(row[k],crypto),q[k]))same=false;
      if(same)continue;
    }
    if(q||Object.hasOwn(base.removedQuestions||{},row.id))throw fail("新题编号 #"+row.id+" 已被正式题库占用；保留本机，请核对题号","conflict");
    const p=Object.fromEntries(fields.filter(k=>row[k]!==undefined).map(k=>[k,clone(row[k])]));
    validateChange(p);if(!Number.isSafeInteger(row.createdAt)||row.createdAt<=0)throw fail("新题创建时间无效");
    ops.push({kind:"add",id:row.id,createdAt:row.createdAt,fields:p});
  } else if(m.kind==="edit"){
    if(!q||q.createdAt!==row.createdAt)throw fail("题目 #"+row.id+" 的正式身份已变化","conflict");
    const p={};
    for(const k of m.keys||[]){
      if(!fields.includes(k)||!own(m.before||{},k))throw fail("编辑标记无效");
      if(eq(row[k],q[k])&&!String(row[k]||"").includes("data:image/"))continue;
      if(typeof row[k]==="string"&&row[k].includes("data:image/")&&eq(await normalizedImages(row[k],crypto),q[k]))continue; // Was externalized by trusted CI.
      if(!eq(m.before[k],q[k]))throw fail("题目 #"+row.id+" 的 "+k+" 与新版发生冲突，保留本机修改，请先核对","conflict");
      if(row[k]===undefined)throw fail("公开字段缺失："+k);
      p[k]=clone(row[k]);
    }
    if(!Object.keys(p).length)continue;validateChange(p);
    ops.push({kind:"edit",id:row.id,beforeSha256:await digest(q,crypto),fields:p});
  }else throw fail("未知的本机编辑标记");
 }
 // Unbound legacy local rows are never silently included; report their count in the preview.
 if(new Set(ops.map(x=>x.id)).size!==ops.length)throw fail("同一道题同时有编辑与下线，请先选择一个明确操作");
 if(ops.length+metaOps.length>500)throw fail("一次最多提交500项已经确认的公开变更；请分批");
 const sortedMeta=metaOps.sort((a,b)=>a.table.localeCompare(b.table)||a.id-b.id),impact=metadataImpact(base,sortedMeta);
 const body={schema:1,parent,baseVersion:base.version,baseAt:base.publishedAt,baseBankSha256:receipt.approvedBankSha256,baseReceiptSha256:await digest(receipt,crypto),mode:mode==="auto"?"auto":"manual",ops:ops.sort((a,b)=>a.id-b.id),metaOps:sortedMeta,impact};
 const requestId=await digest(body,crypto);
 return {body,requestId,unboundCount:unbound.length,unboundMetaCount:unboundMeta.length,withdrawPendingCount:withdrawPending.length};
}
function createClient({token,fetchImpl=g.fetch,crypto=g.crypto,storage=g.localStorage,repo=REPO,clock=Date.now}={}){
 if(repo!==REPO||!token)throw fail("请配置本正式仓库的 Contents 读写 Token；不会把 Token 发送给其他站点");
 const root="https://api.github.com/repos/"+REPO;
 const v=path=>root+path;
 const encode64=b=>{let s="";for(let n=0;n<b.length;n+=16000)s+=String.fromCharCode(...b.subarray(n,n+16000));return g.btoa(s);};
 async function api(path,{method="GET",body,raw=false,publicRead=false,allow404=false,ms=45000}={}){
   if(!path.startsWith("/")||path.includes("..")||path.includes("\n"))throw fail("GitHub 请求路径无效");
   const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),ms);
   try{
    const headers={Accept:raw?"application/vnd.github.raw+json":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
    if(!publicRead)headers.Authorization="Bearer "+token;
    if(body!==undefined)headers["Content-Type"]="application/json";
    const res=await fetchImpl(v(path),{method,headers,redirect:"error",cache:"no-store",signal:ctrl.signal,...(body===undefined?{}:{body:JSON.stringify(body)})});
    if(res.status===404&&allow404)return null;
    if(!res.ok)throw Object.assign(fail("GitHub 请求失败（HTTP "+res.status+"）",res.status===409||res.status===422?"conflict":"http"),{status:res.status});
    if(res.status===204)return {};
    return raw?await res.text():await res.json();
   }catch(e){if(e?.guardBlocked)throw e;throw fail("网络或 GitHub 响应中断，未确认结果","network");}finally{clearTimeout(t);}
 }
 const ref=async(br=BRANCH,allow404=false)=>{const j=await api("/git/ref/heads/"+br,{allow404});if(j===null)return null;if(!isHex(j.object?.sha,40)||j.object.type!=="commit")throw fail("无法取得确切分支提交");return j.object.sha;};
 const read=async(p,sha)=>JSON.parse(await api("/contents/"+p+"?ref="+encodeURIComponent(sha),{raw:true}));
 const pending=()=>{try{return JSON.parse(storage?.getItem(KEY)||"null");}catch(_){return null;}};
 function save(x){if(x)storage?.setItem(KEY,JSON.stringify(x));else storage?.removeItem(KEY);return x;}
 async function prepare(rows,anchor,mode,tombstones,metadata={},metadataWithdrawals=[]){
  // Probe actual trusted default-branch entry before any publication write.
  const w=await api("/contents/.github/workflows/"+WORKFLOW+"?ref=main",{raw:true,allow404:true});
  if(!w||!w.includes("iti-admin-public-v1")||!w.includes("admin-publish-prepare.mjs"))throw fail("可信发布流程尚未安装到默认分支 main；本机编辑已保留","workflow");
  const parent=await ref(),commit=await api("/git/commits/"+parent);
  if(commit.sha!==parent||!isHex(commit.tree?.sha,40))throw fail("正式父提交不匹配");
  const [base,receipt]=await Promise.all([read("data/published.json",parent),read("tools/public-quality-receipt.json",parent)]);
  const p=await makeProposal({base,receipt,rows,anchor,parent,mode,crypto,tombstones,metadata,metadataWithdrawals});
  return {...p,baseTree:commit.tree.sha,count:p.body.ops.length+p.body.metaOps.length};
 }
 async function confirmedBranch(branch,requestId){
  const c=await ref(branch,true);if(!c)return null;
  const p=await read(FILE,c);
  if(await digest(p,crypto)!==requestId)throw fail("同名提案分支含不同内容，未覆盖","conflict");
  return c;
 }
 async function submit(plan){
  if(!plan?.count)return {state:"no-change",count:0};
  if(await digest(plan.body,crypto)!==plan.requestId)throw fail("预览后的提案发生变化");
  const id=plan.requestId,branch="iti-publish-"+id.slice(0,32),old=pending();
  if(old&&old.id!==id&&!["failed","published","no-change","superseded"].includes(old.state))throw fail("另一个提案尚未完成；请检查其状态，不重复提交","pending");
  let c=await confirmedBranch(branch,id);
  if(!c){
   if(await ref()!==plan.body.parent)throw fail("正式分支已经变化，未提交；本机草稿保留","conflict");
   const bytes=new TextEncoder().encode(JSON.stringify(plan.body)),sha=await objectId(bytes,crypto);
   if(bytes.length>2000000)throw fail("公开差分超过2MB，请分批；未上传");
   const b=await api("/git/blobs",{method:"POST",body:{encoding:"base64",content:encode64(bytes)}});
   if(b.sha!==sha)throw fail("GitHub blob 字节回验失败");
   const tree=await api("/git/trees",{method:"POST",body:{base_tree:plan.baseTree,tree:[{path:FILE,mode:"100644",type:"blob",sha}]}});
   if(!isHex(tree.sha,40))throw fail("GitHub tree 验证失败");
   const commit=await api("/git/commits",{method:"POST",body:{message:"ITI public edit proposal "+id.slice(0,12),tree:tree.sha,parents:[plan.body.parent]}});
   if(!isHex(commit.sha,40))throw fail("提案提交未确认");
   if(await ref()!==plan.body.parent)throw fail("正式分支已变化；提案尚未提交到分支，保留草稿","conflict");
   try{const r=await api("/git/refs",{method:"POST",body:{ref:"refs/heads/"+branch,sha:commit.sha}});if(r.object?.sha!==commit.sha)throw fail("提案分支未确认");}
   catch(e){const found=await confirmedBranch(branch,id);if(!found)throw e;}
   c=await confirmedBranch(branch,id);if(!c)throw fail("提案分支未确认");
  }
  if(old?.id===id&&["queued","unknown","running","published","ci-passed"].includes(old.state))return old;
  const p=save({id,branch,commit:c,parent:plan.body.parent,count:plan.count,state:"proposal",submittedAt:clock()});
  try{await api("/dispatches",{method:"POST",body:{event_type:EVENT,client_payload:{requestId:id,branch,commit:c,parent:p.parent}}});return save({...p,state:"queued"});}
  catch(e){save({...p,state:e.code==="network"?"unknown":"failed",error:e.message});throw e;}
 }
 async function status(){
  const p=pending();if(!p||p.state==="published"||p.state==="superseded")return p;
  const r=await api("/actions/workflows/"+WORKFLOW+"/runs?event=repository_dispatch&per_page=60",{publicRead:true,ms:15000});
  const run=(r.workflow_runs||[]).find(x=>x.display_title==="ITI admin "+p.id);
  if(!run)return p;
  const next={...p,runId:run.id,state:run.status==="completed"?(run.conclusion==="success"?"ci-passed":"failed"):"running",conclusion:run.conclusion||null};
  if(next.state==="ci-passed"){
   const head=await ref(),receipt=await read("tools/public-quality-receipt.json",head);
   const entry=(receipt.adminHistory||[]).find(e=>e.requestId===p.id);
   if(entry){next.release=entry.release;next.bankVersion=entry.version;
    const ctr=new AbortController(),timer=setTimeout(()=>ctr.abort(),12000);
    try{
      const [vr,mr]=await Promise.all([fetchImpl("/data/version.json?adminVerify="+encodeURIComponent(p.id),{cache:"no-store",redirect:"error",signal:ctr.signal}),fetchImpl("/release-manifest.json",{cache:"no-store",redirect:"error",signal:ctr.signal})]);
      const live=await vr.json(),manifest=await mr.json();
      if(vr.ok&&mr.ok&&live.version===receipt.minPublicVersion&&live.publishedAt===receipt.minPublishedAt&&manifest.version===receipt.releaseVersion&&live.version>=entry.version)next.state="published";
    }catch(_){}finally{clearTimeout(timer);}
   }
  }
  return save(next);
 }
 async function retry(){
  const p=await status();if(!p||!["failed","unknown","proposal"].includes(p.state))throw fail("当前提案没有明确可重试状态；请先查询");
  const c=await confirmedBranch(p.branch,p.id);if(c!==p.commit)throw fail("原提案分支已经变化，不重试");
  const saved=save({...p,state:"proposal",submittedAt:clock()});
  try{await api("/dispatches",{method:"POST",body:{event_type:EVENT,client_payload:{requestId:p.id,branch:p.branch,commit:c,parent:p.parent}}});return save({...saved,state:"queued"});}
  catch(e){save({...saved,state:e.code==="network"?"unknown":"failed",error:e.message});throw e;}
 }
 return {prepare,submit,status,retry,pending,ref,read};
}
const A={REPO,BRANCH,FILE,WORKFLOW,EVENT,KEY,canonical,digest,objectId,fields,metadataFields,validateMetadata,metadataImpact,validateChange,rememberIntent,makeProposal,createClient,jpegBytes,inlineImages,normalizedImages,externalizeImages};
if(typeof module==="object"&&module.exports)module.exports=A;else g.AdminPublish=A;
})(typeof window!=="undefined"?window:globalThis);
