/* Versioned online AI, current-release signature verification and owner-scoped local cache. */
(function(g){
"use strict";
const C=g.AIRevisionCommon,PREFIX="iti_ai_receipt_v2:";
const fail=(s,status)=>Object.assign(new Error(s),{status});
function createClient({account,trust,question,storage,online=()=>navigator.onLine!==false,clock=Date.now}){
 let verifyPromise;
 function session(){
  const a=account(),user=a?.getUser(),token=a?.getToken();
  if(!a||!a.isLoggedIn()||!user||!token||a.learningActive&& !a.learningActive())throw fail("请先登录后使用 AI",401);
  return {a,id:String(user.id),token};
 }
 const guard=s=>{if(String(s.a.getUser()?.id)!==s.id||s.a.getToken()!==s.token||s.a.learningActive&&!s.a.learningActive())throw fail("账号已切换，未应用本次 AI 结果",401);};
 function configured(){
  if(!C.validProfile(trust?.profile)||!trust?.key)throw fail("AI 正式核验服务尚未准备好，请稍后重试",503);
  if(!verifyPromise)verifyPromise=C.makeVerifier(trust.key);
  return verifyPromise;
 }
 async function run(kind,shown,my){
  if(!["variant","grade"].includes(kind))throw fail("参数错误",400);
  const s=session(),verify=await configured();guard(s);
  if(shown?._qualityWithdrawn||shown?.status==="offline")throw fail("此题已下线；历史记录保留，不再生成 AI 变式或改卷",409);
  if(!shown||shown._qualityLocal||shown._qualityImported||shown._qualityAdminDraft||shown._qualitySeed)throw fail("本机独立题不是当前正式公开题，不发送至 AI 服务",409);
  const full=await question(shown.id);guard(s);
  if(full?._qualityWithdrawn||full?.status==="offline")throw fail("此题已下线；历史记录保留，不再生成 AI 变式或改卷",409);
  if(!full||full._qualityPending||full._qualityLocal||full._qualityImported||full._qualityAdminDraft||full._qualitySeed)throw fail("新版题目尚未核验，请联网读取后重试",409);
  const q=C.project(full);
  if(q.id!==shown.id||q.createdAt!==shown.createdAt||q.title!==shown.title||(shown.body&&shown.body!==q.body)||(shown.answer&&shown.answer!==q.answer))throw fail("页面题目已发生变化，请重新打开题目后提交",409);
  const qd=await C.digest(q),scope=await C.owner(s.id);
  my=kind==="grade"&&typeof my==="string"?my.trim():null;
  if(kind==="grade"&&(!my||my.length<10||my.length>4000))throw fail("回答需要 10–4000 个字",400);
  const ad=kind==="grade"?await C.answerDigest(my):null;
  const base={kind,profile:C.profile(trust.profile),id:q.id,questionDigest:qd,owner:kind==="grade"?scope:null,answerDigest:ad,prompt:C.PROMPTS[kind]};
  const ck=PREFIX+await C.digest({base,scope});
  let saved=null;
  try{saved=JSON.parse(storage.getItem(ck)||"null");}catch(_){}
  async function validate(proof,model){
   if(!(await verify(proof)))return false;
   const p=proof.payload,m=p?.meta;
   return C.live(p,clock())&&m&&typeof m.model==="string"&&m.model.length>0&&(!model||m.model===model)&&
     C.equal(m,{...base,model:m.model})&&C.validResult(kind,p.result)&&p.resultDigest===await C.digest(p.result);
  }
  function remember(proof){
   try{storage.setItem(ck,JSON.stringify(proof));}catch(_){}
  }
  const output=(proof,cached,offline=false)=>({...proof.payload.result,cached,offline,revisionProof:proof});
  if(!online()){
   if(await validate(saved,null)){guard(s);return output(saved,true,true);}
   throw fail("离线时仅能复用当前题目、当前账号已核验的 AI 结果，请联网后生成",503);
  }
  const auth=await s.a.openVerifiedAI(async proof=>{
   if(!await verify(proof))return null;
   const p=proof.payload;
   if(!p||p.kind!=="capability"||!C.live(p,clock())||!C.validProfile(p.profile)||!C.equal(C.profile(p.profile),base.profile)||!C.equal(p.prompts,C.PROMPTS)||typeof p.model!=="string"||!p.model)return null;
   return p;
  });guard(s);
  if(await validate(saved,auth.cap.model)){guard(s);return output(saved,true);}
  const b={protocol:C.POLICY,id:q.id,profile:base.profile,question:q,questionDigest:qd};
  if(kind==="grade"){b.my=my;b.answerDigest=ad;}
  const j=await auth.submit(kind,b);guard(s);
  if(!await validate(j?.revisionProof,auth.cap.model))throw fail("AI 回执的题库、账号或签名不符，未应用结果；请更新页面后重试",409);
  // Use the signed payload, not mutable outer response fields.
  remember(j.revisionProof);return output(j.revisionProof,!!j.cached);
 }
 return {run};
}
g.AIRevisionClient={createClient};if(typeof module==="object"&&module.exports)module.exports=g.AIRevisionClient;
})(globalThis);
