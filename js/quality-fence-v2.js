/* Isolated browser-compatible candidate. No fetch or storage at import time.
 * Immutable release anchor, lazy per-shard receipts, never trust unpublished data.
 * Integration should inject the anchor into a verified release's bundle-core. */
(function(global){
  "use strict";
  const SCHEMA="quality-v2";
  const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
  const canonical=x=>{
    if(x===null||typeof x!=="object")return JSON.stringify(x);
    if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";
    return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
  };
  const equal=(a,b)=>canonical(a)===canonical(b);
  // Protect *all* publicly displayed content, not volatile local counters/notes.
  // absent optional values are normalized to null (empty string remains distinct).
  const bodyFields=["id","createdAt","status","title","type","body","answer","source","aiScore","reviewedAt","reviewedBy","firstPrinciples"];
  const metaFields=["id","createdAt","status","title","type","source","aiScore","reviewedAt","reviewedBy"];
  const pick=(row,fields)=>fields.map(k=>row[k]===undefined?null:row[k]);
  const contentProjection=row=>pick(row,bodyFields);
  const metaProjection=row=>pick(row,metaFields);
  const envelope=(anchor,name,rows)=>({schema:SCHEMA,release:anchor.release,version:anchor.version,publishedAt:anchor.at,name,rows});
  function identityIndex(anchor){
    const entries=Object.create(null);let id=0;
    for(const packed of anchor.index.split(";").filter(Boolean)){
      const parts=packed.split(".");if(parts.length!==3||parts.some(x=>!(/^[0-9a-z]+$/.test(x))))throw Error("bad quality index");
      const [d,delta,sh]=parts.map(x=>parseInt(x,36));
      id+=d;
      if(d<1||!Number.isSafeInteger(id)||!Number.isSafeInteger(delta)||!anchor.names[sh])throw Error("bad quality identity");
      entries[id]={c:anchor.baseC+delta,name:anchor.names[sh]};
    }
    if(Object.keys(entries).length!==anchor.reviewedCount)throw Error("bad reviewed count");
    return entries;
  }
  function create(anchor,opts={}){
    const {digest:customDigest,store,clientRelease=anchor.release,online=()=>global.navigator?.onLine!==false}=opts;
    const acceptedRows=new WeakSet(),acceptedShards=new WeakSet(),localChecks=new Map();
    const misses={meta:new Map(),proof:new Map()};
    const freezeDeep=x=>{if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.values(x).forEach(freezeDeep);Object.freeze(x);}return x;};
    if(anchor.schema!==SCHEMA||clientRelease!==anchor.release||!Array.isArray(anchor.names)||new Set(anchor.names).size!==anchor.names.length)
      throw Error("quality release mismatch");
    const questions=identityIndex(anchor);
    const memory={meta:new Map(),proof:new Map()},inflight={meta:new Map(),proof:new Map()};
    const digest=customDigest||async function(v){
      if(!global.crypto?.subtle)throw Error("SHA-256 unavailable");
      const b=await global.crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonical(v)));
      return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
    };
    const anchored=(obj,name)=>obj&&obj.schema===SCHEMA&&obj.release===anchor.release&&obj.version===anchor.version&&obj.publishedAt===anchor.at&&obj.name===name;
    const epoch=obj=>obj?.version===anchor.version&&obj?.publishedAt===anchor.at;
    const key=(kind,name)=>"quality-v2:"+anchor.release+":"+anchor.version+":"+anchor.at+":"+kind+":"+name;
    const listFor=name=>Object.keys(questions).map(Number).filter(id=>questions[id].name===name);
    function official(q){return !!q&&q.status==="published"&&!q._qualityImported&&!q._qualityLocal&&q.createdAt===questions[q.id]?.c;}
    async function validatePart(kind,name,obj){
      try {
        const expected=anchor.shards[name]?.[kind+"Sha256"];
        if(!expected||!anchored(obj,name)||!Array.isArray(obj.rows))return null;
        const ids=listFor(name);
        if(obj.rows.length!==ids.length)return null;
        // Exact coverage/order; each ID belongs to this independently anchored shard.
        if(obj.rows.some((x,i)=>!Array.isArray(x)||x[0]!==ids[i]||
            (kind==="proof"?(x.length!==2||!(/^[a-f0-9]{64}$/.test(x[1]))):
            (x.length!==metaFields.length||x[1]!==questions[x[0]].c||x[2]!=="published"))))return null;
        if(await digest(obj)!==expected)return null;
        return new Map(obj.rows.map(x=>[x[0],kind==="proof"?x[1]:Object.fromEntries(metaFields.map((k,i)=>[k,x[i]]))]));
      }catch(_){return null;}
    }
    async function persistPart(kind,name,obj){
      const checked=await validatePart(kind,name,obj);if(!checked)return null;
      memory[kind].set(name,checked);misses[kind].delete(name);
      try{await store?.put(key(kind,name),obj);}catch(_){} // quota: not yet offline-safe across reload; memory only
      return checked;
    }
    async function part(kind,name){
      if(memory[kind].has(name))return memory[kind].get(name);
      if((misses[kind].get(name)||0)>Date.now())return null;
      if(inflight[kind].has(name))return inflight[kind].get(name);
      const job=(async()=>{
        try{
          const obj=await store?.get(key(kind,name));
          const checked=await validatePart(kind,name,obj);
          if(checked)memory[kind].set(name,checked);else misses[kind].set(name,Date.now()+1000);
          return checked;
        }catch(_){return null;}
      })();
      inflight[kind].set(name,job);
      try{return await job;}finally{inflight[kind].delete(name);}
    }
    async function verifyManifest(m){
      try{
        if(!epoch(m)||m.schema!=="manifest-v1"||m.qualityRelease!==anchor.release||
           !equal(m.shards,anchor.names)||!Array.isArray(m.questions)||m.questions.length!==anchor.total)return null;
        const ids=new Set(),byId=new Map(),map=Object.create(null);
        for(const q of m.questions){
          if(!q||!Number.isSafeInteger(q.id)||ids.has(q.id)||!anchor.names.includes(q._sh)||q.status!=="published")return null;
          ids.add(q.id);byId.set(q.id,q);map[q.id]=q._sh;
          const e=questions[q.id];if(e&&(e.c!==q.createdAt||e.name!==q._sh))return null;
        }
        if(Object.keys(questions).some(id=>!ids.has(Number(id)))||await digest(m)!==anchor.manifestSha256)return null;
        const prepared=[];
        // Validate ALL small metadata projections locally against the core anchor before committing any.
        for(const name of anchor.names){
          const obj=envelope(anchor,name,listFor(name).map(id=>metaProjection(byId.get(id))));
          if(!await validatePart("meta",name,obj))return null;
          prepared.push([name,obj]);
        }
        for(const [name,obj] of prepared)await persistPart("meta",name,obj);
        const metaRows=m.questions.map(q=>{const {_sh,...row}=q;return {...row,body:"",answer:""};});
        freezeDeep(metaRows);acceptedRows.add(metaRows);
        return {at:anchor.at,version:anchor.version,map,byId,metaRows};
      }catch(_){return null;}
    }
    async function verifyShard(data,index){
      try{
        const name=data?.name;
        if(!anchor.names.includes(name)||!epoch(data)||data.qualityRelease!==anchor.release||
           !index||index.at!==anchor.at||index.version!==anchor.version||!Array.isArray(data.questions))return null;
        const ids=new Set(Object.keys(index.map).filter(id=>index.map[id]===name).map(Number));
        if(!ids.size||data.questions.length!==ids.size||data.questions.some(q=>!q||!ids.delete(q.id)||q.status!=="published"||typeof q.answer!=="string"||!q.answer.trim()))return null;
        if(await digest(data)!==anchor.shards[name].sha256)return null;
        const proof=await validatePart("proof",name,data.qualityReceipt);
        if(!proof)return null;
        const by=new Map(data.questions.map(q=>[q.id,q]));
        // One hash per shard rejects same-version bad bytes; row-level proof is used for offline revalidation.
        for(const id of proof.keys())if(!official(by.get(id)))return null;
        if(!await persistPart("proof",name,data.qualityReceipt))return null;
        freezeDeep(data.questions);acceptedShards.add(data.questions);
        return data.questions;
      }catch(_){return null;}
    }
    async function verifyFull(bank){
      try{
        if(!epoch(bank)||!Array.isArray(bank.questions)||bank.questions.length!==anchor.total||
           await digest(bank)!==anchor.publishedSha256)return null;
        const by=new Map(bank.questions.map(q=>[q.id,q]));
        if(by.size!==bank.questions.length||bank.questions.some(q=>q.status!=="published"))return null;
        const prepared=[];
        for(const name of anchor.names){
          const ids=listFor(name),meta=envelope(anchor,name,ids.map(id=>metaProjection(by.get(id))));
          const proof=envelope(anchor,name,[]);
          if(ids.some(id=>!official(by.get(id))))return null;
          for(let i=0;i<ids.length;i+=32)proof.rows.push(...await Promise.all(ids.slice(i,i+32).map(async id=>[id,await digest(contentProjection(by.get(id)))])));
          if(!await validatePart("meta",name,meta)||!await validatePart("proof",name,proof))return null;
          prepared.push([name,meta,proof]);
        }
        for(const [name,meta,proof] of prepared){await persistPart("meta",name,meta);await persistPart("proof",name,proof);}
        freezeDeep(bank.questions);acceptedRows.add(bank.questions);
        return bank;
      }catch(_){return null;}
    }
    // Exact seed identity, not numeric ID. Callers can batch old rows only when no sync marker.
    async function retiredSeed(q,at){
      if(at||!q||q._qualityImported||q.status!=="published"||(q.source||"seed")!=="seed")return null;
      try{return anchor.oldSeed[await digest([q.title||"",q.body||"",q.answer||""])]||null;}catch(_){return null;}
    }
    const pending="本题已校订，等待读取当前版本；旧题干/答案不会当作新版展示。";
    async function safeView(q,at){
      if(!q||q.status!=="published")return q;
      if(q._qualityImported||q._qualityLocal)return {...q,_qualityLocal:true};
      const seed=await retiredSeed(q,at);
      if(seed)return {...q,title:seed.title,type:seed.type,body:pending,answer:"",source:"",aiScore:0,reviewedAt:0,reviewedBy:null,firstPrinciples:null,_qualityPending:true,_qualitySeed:true};
      const e=questions[q.id];if(!e)return q;
      if(!official(q))return {...q,_qualityLocal:true};
      const meta=(await part("meta",e.name))?.get(q.id);
      const current=Number(at)===anchor.at;
      if(current&&q.answer){
        const hash=(await part("proof",e.name))?.get(q.id);
        try{
          const projection=contentProjection(q),raw=canonical(projection),prev=localChecks.get(q.id);
          if(hash){
            if(prev?.raw===raw&&prev.hash===hash){if(prev.ok)return q;}else{
              const ok=await digest(projection)===hash;localChecks.set(q.id,{raw,hash,ok});if(ok)return q;
            }
          }
        }catch(_){}
      }
      const overrides=anchor.mask[q.id]||{};
      return {...q,title:meta?.title??overrides.title??("已校订题目 #"+q.id),type:meta?.type??overrides.type??q.type,body:pending,answer:"",source:"",aiScore:0,reviewedAt:0,reviewedBy:null,firstPrinciples:null,_qualityPending:true,_qualityClientOlder:Number(at)>anchor.at};
    }
    async function safeViews(rows,at){
      const output=[];for(let i=0;i<rows.length;i+=32)output.push(...await Promise.all(rows.slice(i,i+32).map(q=>safeView(q,at))));
      return output;
    }
    function requiresCurrentQuestion(id,at){return !!questions[id]&&Number(at)!==anchor.at;}
    function legacyAI(q){
      if(q?._qualitySeed)return "paused-retired-seed";
      if(!questions[q?.id])return "unaffected";
      // Numeric IDs key existing AI caches. Never reuse a public cache for an independent local same-ID question.
      return official(q)?"paused-reviewed":"paused-id-collision";
    }
    // A validated snapshot is a prerequisite. The caller must compare-and-set
    // localEpoch and preserve dirty edit state in one Dexie transaction.
    async function planApply({localEpoch,localRows,remoteRows,editor=false,dirtyIds=[],seedOnly=false}){
      if(editor||Number(localEpoch)>anchor.at)return {ok:false,reason:editor?"editor":"newer-local"};
      if(!Array.isArray(localRows)||!Array.isArray(remoteRows)||!acceptedRows.has(remoteRows))return {ok:false,reason:"unverified-input"};
      const by=new Map(remoteRows.map(q=>[q.id,q])),keep=[],conflicts=[];
      const dirty=new Set(dirtyIds);
      const allowSeedReset=seedOnly&&localEpoch==null&&localRows.length<=400&&!dirty.size&&localRows.every(q=>!q._qualityImported&&!q._qualityLocal&&(q.source||"seed")==="seed");
      if(by.size!==remoteRows.length)return {ok:false,reason:"duplicate-remote"};
      for(const q of localRows){
        const next=by.get(q.id);if(allowSeedReset)continue;if(!next){
          // Non-colliding personal data is not deleted by a bank refresh;
          // removal of genuinely retired public IDs uses the existing confirmed removedMap migration.
          keep.push(q);continue;
        }
        if(q._qualityImported||q._qualityLocal||q.status!==next.status||q.createdAt!==next.createdAt||dirty.has(q.id)||
           Number(q.updatedAt||0)>Number(next.updatedAt||0)) {conflicts.push(q.id);continue;}
        // Only recognized same-identity rows get replaced; keep local annotations/counters.
        const merged={...next};
        if(Number(localEpoch)===anchor.at&&!next.answer&&q.answer){
          const verified=await safeView(q,localEpoch);
          if(!verified?._qualityPending&&!verified?._qualityLocal&&equal(metaProjection(q),metaProjection(next))){
            for(const k of ["answer","body","firstPrinciples"])if(own(q,k))merged[k]=q[k];
          }
        }
        for(const k of ["remark","views","favorites"])if(own(q,k))merged[k]=q[k];
        by.set(q.id,merged);
      }
      if(conflicts.length)return {ok:false,reason:"identity-or-newer-edit-conflict",conflicts};
      return {ok:true,at:anchor.at,rows:[...by.values(),...keep]};
    }
    async function planHydrate({localEpoch,name,rows,verifiedShard,editor=false}){
      if(editor||Number(localEpoch)!==anchor.at||!acceptedShards.has(verifiedShard))return [];
      const by=new Map((verifiedShard||[]).map(q=>[q.id,q])),changes=[];
      for(const q of rows||[]){
        const body=by.get(q.id);if(!body||q.answer||q._qualityImported||q._qualityLocal||q._qualityAdminDraft||q.createdAt!==body.createdAt||
           q.status!=="published"||Number(q.updatedAt||0)>Number(body.updatedAt||0))continue;
        const e=questions[q.id];
        if(e&&(e.name!==name||!equal(metaProjection(q),metaProjection(body))))continue;
        changes.push({...q,answer:body.answer,body:body.body||"",...(own(body,"firstPrinciples")?{firstPrinciples:body.firstPrinciples}:{})});
      }
      return changes;
    }
    // No network when opening an old ID offline, nor from a different release.
    async function fetchCurrent({id,localEpoch,loadManifest,loadShard}){
      if(!questions[id]||Number(localEpoch)>anchor.at||!online())return null;
      const manifest=await loadManifest(),index=await verifyManifest(manifest);
      if(!index)return null;
      const name=index.map[id],arr=await verifyShard(await loadShard(name),index);
      return arr?.find(q=>q.id===id)||null;
    }
    return {anchor,questions,official,verifyManifest,verifyShard,verifyFull,safeView,safeViews,requiresCurrentQuestion,legacyAI,planApply,planHydrate,fetchCurrent,part};
  }
  const api={SCHEMA,canonical,contentProjection,metaProjection,envelope,identityIndex,create};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else global.QualityFenceV2=api;
})(globalThis);
