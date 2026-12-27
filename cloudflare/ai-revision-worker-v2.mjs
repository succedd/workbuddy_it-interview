/* Existing Worker AI routes delegate here. No actual user data/model credentials in source. */
import "../js/ai-revision-common.js";
import {MIGRATION_K} from "./ai-migration-k.mjs";
const C=globalThis.AIRevisionCommon;
const SITE="https://itinterview.com.cn", PRE="iti-ai:result:v2:", E=new TextDecoder();
const AGE={variant:180*86400,grade:7*86400};
const err=(status,message)=>Object.assign(new Error(message),{status});
const sameProfile=(a,b)=>C.validProfile(a)&&C.validProfile(b)&&C.equal(C.profile(a),C.profile(b));
const sameBank=(a,b)=>C.validProfile(a)&&C.validProfile(b)&&C.equal(C.bankProof(a),C.bankProof(b));
async function boundedBytes(response,max){
 if(!response?.body||Number(response.headers?.get("content-length")||0)>max)throw err(503,"正式题库校验暂不可用");
 const reader=response.body.getReader(),parts=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max)throw err(503,"正式题库校验暂不可用");parts.push(value);}}
 finally{try{reader.cancel().catch(()=>{});}catch(_){}}
 const out=new Uint8Array(total);let at=0;for(const x of parts){out.set(x,at);at+=x.length;}return out;
}
async function readJson(path,max,fetcher){
 const ctl=new AbortController();let timer;
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{ctl.abort();reject(err(503,"正式题库校验超时"));},5000);});
 const work=(async()=>{
  // The existing deployed Worker has compatibility date 2024-09-23.
  // Neither Request.cache nor redirect:"error" is enabled there.
  // Manual redirect mode NEVER follows any redirect; strict exact URL/status,
  // no-store response and existing formal SHA/bytes proofs remain mandatory.
  const target=SITE+path;
  const r=await fetcher(target,{method:"GET",redirect:"manual",headers:{"accept":"application/json","cache-control":"no-cache, no-store","pragma":"no-cache","user-agent":"IT-Zhihui-AIRevision/2.0"},signal:ctl.signal,cf:{cacheTtlByStatus:{"100-599":-1},cacheEverything:false}});
  if(r.redirected||r.url!==target||r.headers.has("location"))throw err(503,"正式题库校验暂不可用");
  if(r.status===404)return {missing:true};
  if(r.status!==200||!/^application\/json\b/i.test(r.headers.get("content-type")||"")||!/(?:^|,\s*)no-store(?:,|$)/i.test(r.headers.get("cache-control")||""))throw err(503,"正式题库校验暂不可用");
  const raw=await boundedBytes(r,max);
  return {json:JSON.parse(E.decode(raw)),sha:await C.hash(raw),bytes:raw.length};
 })();
 try{return await Promise.race([work,deadline]);}
 catch(_){throw err(503,"正式题库校验暂不可用，请稍后重试");}
 finally{clearTimeout(timer);ctl.abort();}
}
function pointerOK(o,v){
 return o?.schema===C.POLICY&&C.validProfile(o.profile)&&o.profile.version===v.version&&o.profile.at===v.publishedAt&&o.count===v.count&&C.hashRE.test(o.manifestContentSha)&&C.hashRE.test(o.receiptContentSha)&&
 Array.isArray(o.shards)&&o.shards.length===9&&o.shards.every((s,i)=>s.bucket===i&&C.hashRE.test(s.sha)&&Number.isSafeInteger(s.count)&&s.count>=0&&Number.isSafeInteger(s.bytes)&&s.bytes>0&&s.bytes<=512000)&&o.shards.reduce((a,s)=>a+s.count,0)===o.count;
}
export function createPublicationSource({fetcher=globalThis.fetch,migration=MIGRATION_K}={}){
 let seen=null,commitChain=Promise.resolve();
 const cache=new Map();
 function canAdvance(a,last){
  if(!last)return true;
  if(!C.validProfile(last)||!C.hashRE.test(last.pointerSha)||a.release<last.release||a.version<last.version||a.at<last.at)return false;
  if(a.version===last.version){
   // Same data generation: a legitimate new site-only release retains every
   // content proof; a reused release ID is absolutely immutable.
   if(!sameBank(a,last))return false;
   return a.release>last.release||(sameProfile(a,last)&&a.pointerSha===last.pointerSha);
  }
  return a.at>last.at&&a.release>last.release;
 }
 async function current(env){
  // Authoritative current formal deployment carrier, not the source checkout.
  const formal=await readJson("/release-manifest.json",262144,fetcher);
  if(formal.missing||!/^20[0-9]{6}[a-z]$/.test(formal.json?.version||""))throw err(503,"正式发布版本暂不可核验");
  let a;
  if(formal.json.version==="20261227k"&&formal.sha===migration.releaseManifestSha){
   a=migration.pointer;
  }else{
   const [release,v,p]=await Promise.all([readJson("/release-info.json",65536,fetcher),readJson("/ai-revision/version",4096,fetcher),readJson("/ai-revision/publication",8192,fetcher)]);
   const link=formal.json.aiRevision;
   const binds=(ref,actual)=>!!ref&&C.hashRE.test(ref.sha256)&&ref.sha256===actual.sha&&ref.bytes===actual.bytes;
   if(release.missing||v.missing||p.missing||release.json?.version!==formal.json.version||
      !pointerOK(p.json,v.json)||p.json.profile.release!==formal.json.version||link?.contentProof!==p.json.profile.contentProof||
      !binds(link.publication,p)||!binds(link.releaseInfo,release)||!binds(link.dataVersion,v))throw err(503,"正式题库版本正在更新，请稍后重试");
   a=p.json;
  }
  if(await C.digest(C.contentDescriptor(a))!==a.profile.contentProof)throw err(503,"正式题库索引内容证明无效");
  const marker={...C.profile(a.profile),pointerSha:await C.digest(a)};
  if(a.profile.version===131&&!sameProfile(a.profile,migration.pointer.profile))throw err(503,"旧版题库校验失败");
  // Serialize the short in-isolate marker transaction; concurrent old fetches
  // must not overwrite a newer accepted release. Cross-isolate KV remains eventual.
  const commit=commitChain.then(async()=>{
   if(!canAdvance(marker,seen))throw err(503,"正式题库版本仍在更新，请重试");
   if(env?.STATS){
    let last;
    try{const raw=await env.STATS.get("iti-ai:highest-publication:v2");last=raw?JSON.parse(raw):null;}catch(_){throw err(503,"正式题库版本暂不可核验");}
    if(!canAdvance(marker,last))throw err(503,"正式题库版本仍在更新，请重试");
    if(!last||marker.version>last.version||marker.release>last.release){
     try{await env.STATS.put("iti-ai:highest-publication:v2",JSON.stringify(marker));}catch(_){throw err(503,"正式题库版本暂不可核验");}
    }
   }
   seen=marker;
  });
  commitChain=commit.catch(()=>{});
  await commit;
  // A later overlapping request might have advanced while this request resumed.
  if(!canAdvance(marker,seen))throw err(503,"正式题库版本仍在更新，请重试");
  return a;
 }
 async function lookup(a,qid){
  if(a.profile.version===131&&sameProfile(a.profile,migration.pointer.profile))return migration.rows[qid]||null;
  const no=qid%9,s=a.shards[no],key=a.profile.version+":"+a.profile.at+":"+s.sha;
  let x=cache.get(key);
  if(!x){
   const rel="/ai-revision/index/"+a.profile.version+"-"+a.profile.at+"/"+no;
   const loaded=await readJson(rel,s.bytes,fetcher);
   if(loaded.missing||loaded.sha!==s.sha||loaded.bytes!==s.bytes||loaded.json.bucket!==no||!C.equal(loaded.json.bank,C.bankIdentity(a.profile))||!loaded.json.rows||Object.keys(loaded.json.rows).length!==s.count)throw err(503,"新版题目索引校验失败，请重试");
   x=loaded.json.rows;
   if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(key,x);
  }
  const row=x[qid];return row||null;
 }
 return {current,lookup};
}
export function createRevisionAI(deps,{source=createPublicationSource(),clock=Date.now}={}){
 let signingState=null;
 const inflight=new Map();
 function response(data,origin,status=200){
  const res=deps.jsonResp(data,origin,status),h=new Headers(res.headers);h.set("Cache-Control","no-store");h.set("Pragma","no-cache");return new Response(res.body,{status:res.status,headers:h});
 }
 async function signing(env){
  const unavailable=()=>err(503,"AI 核验服务暂不可用");
  const raw=env.AI_RESULT_SIGNING_PRIVATE_JWK;
  if(typeof raw!=="string"||!raw||raw.length>4096){
   // Invalidate all outstanding signers immediately, including a pending import.
   signingState=null;
   throw unavailable();
  }
  if(!signingState||signingState.raw!==raw){
   const state={raw,phase:"pending",ready:null,promise:null};
   signingState=state; // invalidate old state before parsing or starting any async work
   state.promise=(async()=>{
    try{
     const jwk=JSON.parse(raw);
     if(!jwk||typeof jwk!=="object"||Array.isArray(jwk)||typeof jwk.d!=="string"||!/^[-_A-Za-z0-9]{43}$/.test(jwk.d))throw unavailable();
     const signer=await C.makeSigner(jwk),verify=await C.makeVerifier(signer.pub);
     // Independently prove the imported keypair actually matches. No user material.
     const proof=await signer.sign({kind:"iti-ai-signing-key-self-check-v2",keyId:signer.id});
     if(!await verify(proof)||signingState!==state)throw unavailable();
     state.ready={signer,verify};state.phase="ready"; // atomic install only after complete validation
     return state.ready;
    }catch(_){
     state.ready=null;state.phase="failed";
     throw unavailable();
    }
   })();
   // Repeated invalid configuration is permanently failed until a different raw
   // configuration is observed; no stale promise or old signer may be reused.
   state.promise.catch(()=>{});
  }
  const state=signingState;
  const assertCurrent=()=>{
   if(signingState!==state||state.phase!=="ready"||!state.ready||env.AI_RESULT_SIGNING_PRIVATE_JWK!==raw)throw unavailable();
  };
  try{
   const loaded=await state.promise;assertCurrent();
   return {
    assertCurrent,
    async sign(payload){assertCurrent();const proof=await loaded.signer.sign(payload);assertCurrent();return proof;},
    async verify(proof){assertCurrent();const ok=await loaded.verify(proof);assertCurrent();return ok;}
   };
  }catch(_){throw unavailable();}
 }
 async function cap(env,origin,request){
  try{
   // Capability is authenticated just like AI routes; no model call and no account data in reply.
   const u=await deps.sessionUser(env.USERS,request);
   if(!u)return response({error:"请先登录",needLogin:true},origin,401);
   const key=await signing(env);
   if(!env.STATS||!env.DEEPSEEK_API_KEY)throw err(503,"AI 暂不可用");
   const a=await source.current(env),now=clock();key.assertCurrent();
   const model=deps.resolveAiModel(env);
   if(typeof model!=="string"||!model)throw err(503,"AI 服务暂不可用");
   const revisionProof=await key.sign({kind:"capability",profile:C.profile(a.profile),model,prompts:C.PROMPTS,issuedAt:now,expiresAt:now+60000});
   key.assertCurrent();return response({revisionProof},origin);
  }catch(e){return response({error:e.status?e.message:"AI 核验服务暂不可用"},origin,e.status||503);}
 }
 async function handle(kind,env,request,origin){
  try{
   if(!["variant","grade"].includes(kind))throw err(400,"参数错误");
   const u=await deps.sessionUser(env.USERS,request);
   if(!u)return response({error:"请先登录后再使用 AI",needLogin:true},origin,401);
   const key=await signing(env),{verify}=key;
   if(!env.STATS)throw err(503,"AI 暂不可用（服务端存储未配置）");
   let b;
   try{b=JSON.parse(E.decode(await boundedBytes(request,65536)));}catch(_){throw err(400,"参数错误");}
   if(!b||!Number.isSafeInteger(b.id)||b.id<1)throw err(400,"题目参数无效");
   const a=await source.current(env),profile=C.profile(a.profile),row=await source.lookup(a,b.id);key.assertCurrent();
   if(row?.[0]==="withdrawn")throw err(409,"此题已下线；历史记录保留，不再生成 AI 变式或改卷");
   if(!row||!C.hashRE.test(row[0])||!C.hashRE.test(row[1]))throw err(409,"此题不是当前正式公开题，请更新题库后重试");
   const legacy=b.protocol===undefined;
   let q,qd;
   if(legacy){
    // Migration is exact current public title+answer; NEVER take old caller category/tags or fallback to v1 KV.
    // After L, old clients may only score material still identical to current; changed content rejected.
    if(typeof b.title!=="string"||typeof b.answer!=="string"||await C.digest(C.legacy(b))!==row[1]||(profile.version>131&&MIGRATION_K.rows[b.id]?.[0]!==row[0]))throw err(409,"题库已更新，请打开新版页面后重新提交");
    q={id:b.id,title:b.title,answer:b.answer};qd=row[0];
   }else{
    if(b.protocol!==C.POLICY||!sameProfile(b.profile,profile))throw err(409,"题库已更新，请打开新版页面后重新提交");
    try{q=C.project(b.question);}catch(_){throw err(409,"当前正式题目正文未核验");}
    qd=await C.digest(q);
    if(q.id!==b.id||qd!==b.questionDigest||qd!==row[0])throw err(409,"题目版本或参考答案不符，请重新读取正式题库");
   }
   const model=deps.resolveAiModel(env);
   if(typeof model!=="string"||!model)throw err(503,"AI 服务暂不可用");
   const my=kind==="grade"&&typeof b.my==="string"?b.my.trim():null;
   if(kind==="grade"&&(!my||my.length<10||my.length>4000))throw err(400,"回答需要 10–4000 个字");
   const owner=kind==="grade"?await C.owner(u.id):null,answerDigest=kind==="grade"?await C.answerDigest(my):null;
   if(!legacy&&kind==="grade"&&b.answerDigest!==answerDigest)throw err(400,"作答校验不符，请重新提交");
   const meta={kind,profile,id:b.id,questionDigest:qd,owner,answerDigest,model,prompt:C.PROMPTS[kind]};
   const stableMeta=m=>({...m,profile:C.bankProof(m.profile)});
   const ck=PRE+kind+":"+await C.digest(stableMeta(meta));key.assertCurrent();
   const valid=async proof=>await verify(proof)&&C.live(proof.payload,clock())&&C.validProfile(proof.payload.meta?.profile)&&proof.payload.meta.profile.release<=profile.release&&C.equal(stableMeta(proof.payload.meta),stableMeta(meta))&&C.validResult(kind,proof.payload.result)&&await C.digest(proof.payload.result)===proof.payload.resultDigest;
   const rebind=async proof=>sameProfile(proof.payload.meta.profile,profile)?proof:await key.sign({...proof.payload,meta});
   const reply=(proof,cached)=>{key.assertCurrent();return response({...proof.payload.result,cached,revisionProof:proof},origin);};
   try{const raw=await env.STATS.get(ck);if(raw){const hit=JSON.parse(raw);if(await valid(hit))return reply(await rebind(hit),true);}}catch(_){}
   key.assertCurrent();
   // Same-isolate dedup, no promise of global exactly-once. Scope is in the key.
   if(inflight.has(ck)){const proof=await inflight.get(ck);key.assertCurrent();if(!await valid(proof))throw err(503,"AI 结果需要重新核验");return reply(await rebind(proof),true);}
   const proc=(async()=>{
    const prefix=kind==="grade"?"grade:rl:":"var:rl:";
    const uc=prefix+"u:"+u.id+":"+deps.kvDayKey(clock()),ic=prefix+"ip:"+deps.clientIp(request)+":"+deps.kvHourKey(clock());
    if(await deps.kvGetN(env,uc)>=20)throw err(429,"今日 AI 次数已达上限（每天 20 次），明天再来");
    if(await deps.kvGetN(env,ic)>=30)throw err(429,"当前网络请求过于频繁，请稍后再试");
    const input={title:C.clip(q.title,200),answer:String(q.answer).slice(0,8000),catName:row[2],tags:row[3].filter(Boolean)};
    if(input.title.length<6)throw err(400,"题目内容异常");
    key.assertCurrent();
    const generated=kind==="variant"?await deps.genVariants(env,input):await deps.genGrade(env,{...input,my});
    const result=kind==="variant"?{variants:generated?.variants}:generated?.grade;
    if(generated?.error||!C.validResult(kind,result))throw err(502,"AI 暂未返回有效结果，请稍后重试");
    await deps.kvInc(env,uc,2*86400);await deps.kvInc(env,ic,2*3600);
    // If publication changed during inference, withhold an obsolete result; no hidden resubmit.
    const newest=await source.current(env);
    if(!sameProfile(newest.profile,profile))throw err(409,"生成期间正式题库已更新，请更新页面后重试");
    key.assertCurrent();
    const now=clock(),proof=await key.sign({meta,result,resultDigest:await C.digest(result),issuedAt:now,expiresAt:now+AGE[kind]*1000});
    key.assertCurrent();
    try{await env.STATS.put(ck,JSON.stringify(proof),{expirationTtl:AGE[kind]});}catch(_){}
    key.assertCurrent();return proof;
   })();
   inflight.set(ck,proc);
   try{const proof=await proc;return reply(proof,false);}finally{inflight.delete(ck);}
  }catch(e){return response({error:e.status?e.message:"AI 核验或服务暂不可用，请稍后重试"},origin,e.status||503);}
 }
 return {handle,cap};
}
