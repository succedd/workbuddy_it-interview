/* AI revision v2 shared protocol. Canonical JSON + P-256 receipt; no secret. */
(function(g){
"use strict";
const E=new TextEncoder(), POLICY="iti-ai-v2", PROMPTS={variant:"variant-20260927e-v2",grade:"grade-20260927g-v2"};
const hashRE=/^[a-f0-9]{64}$/;
function canonical(v){
  if(v===null||typeof v==="boolean"||typeof v==="string")return JSON.stringify(v);
  if(typeof v==="number"&&Number.isFinite(v))return JSON.stringify(v);
  if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
  if(v&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
  throw Error("invalid canonical value");
}
const u8=v=>typeof v==="string"?E.encode(v):v;
async function hash(v){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",u8(v))),n=>n.toString(16).padStart(2,"0")).join("");}
const digest=v=>hash(canonical(v));
const clip=(v,n)=>String(v??"").trim().slice(0,n);
function project(q){
 if(!q||!Number.isSafeInteger(q.id)||q.id<1||!Number.isSafeInteger(q.createdAt)||!Number.isSafeInteger(q.categoryId)||q.status!=="published")throw Error("非正式公开题");
 const v={id:q.id,createdAt:q.createdAt,categoryId:q.categoryId,status:q.status};
 for(const k of ["title","body","answer","source","type"]){if(typeof q[k]!=="string")throw Error("题目字段缺失");v[k]=q[k];}
 if(!Array.isArray(q.tags)||q.tags.some(t=>typeof t!=="string")||!q.answer.trim()||!q.title.trim())throw Error("题目正文未就绪");
 v.tags=q.tags.slice();return v;
}
const legacy=q=>({id:q.id,title:q.title,answer:q.answer});
const owner=id=>hash("iti-ai-owner-v2:"+String(id));
const answerDigest=my=>hash("iti-ai-answer-v2:"+my);
const profile=p=>({release:p.release,version:p.version,at:p.at,bankSha:p.bankSha,receiptSha:p.receiptSha,manifestSha:p.manifestSha,contentProof:p.contentProof});
function validProfile(p){return !!p&&/^20[0-9]{6}[a-z]$/.test(p.release)&&Number.isSafeInteger(p.version)&&p.version>=131&&Number.isSafeInteger(p.at)&&[p.bankSha,p.receiptSha,p.manifestSha,p.contentProof].every(v=>hashRE.test(v));}
const equal=(a,b)=>canonical(a)===canonical(b);
const bankIdentity=p=>({version:p.version,at:p.at,bankSha:p.bankSha});
const bankProof=p=>({...bankIdentity(p),contentProof:p.contentProof});
const contentDescriptor=o=>({bank:bankIdentity(o.profile),manifestContentSha:o.manifestContentSha,receiptContentSha:o.receiptContentSha,shards:o.shards});
function pubJwk(j){
 if(!j||j.kty!=="EC"||j.crv!=="P-256"||!/^[-_A-Za-z0-9]{43}$/.test(j.x)||!/^[-_A-Za-z0-9]{43}$/.test(j.y))throw Error("AI验签密钥配置有误");
 return {kty:"EC",crv:"P-256",x:j.x,y:j.y};
}
const keyId=j=>digest(pubJwk(j));
function b64(a){return btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function unb64(s){if(typeof s!=="string"||!/^[-_A-Za-z0-9]{86}$/.test(s))throw Error("invalid signature");return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=="),c=>c.charCodeAt(0));}
async function makeSigner(jwk){
 const pub=pubJwk(jwk), id=await keyId(pub);
 const key=await crypto.subtle.importKey("jwk",{...pub,d:jwk.d},{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
 return {id,pub,async sign(payload){const data={policy:POLICY,keyId:id,payload};return {...data,signature:b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,E.encode(canonical(data))))};}};
}
async function makeVerifier(jwk){
 const pub=pubJwk(jwk),id=await keyId(pub),key=await crypto.subtle.importKey("jwk",pub,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
 return async function(proof){
  try{if(!proof||proof.policy!==POLICY||proof.keyId!==id)return false;
   const data={policy:proof.policy,keyId:proof.keyId,payload:proof.payload};
   return await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,unb64(proof.signature),E.encode(canonical(data)));
  }catch(_){return false;}
 };
}
const score=v=>Number.isInteger(v)&&v>=0&&v<=100;
function validResult(kind,r){
 if(!r||typeof r!=="object")return false;
 if(kind==="variant")return Array.isArray(r.variants)&&r.variants.length>=1&&r.variants.length<=3&&r.variants.every(x=>x&&typeof x.title==="string"&&x.title.length>=6&&typeof x.answer==="string"&&x.answer.length>=30&&typeof x.focus==="string");
 return score(r.score)&&["优秀","合格","不合格"].includes(r.verdict)&&r.dims&&["correct","complete","clarity"].every(k=>score(r.dims[k]))&&typeof r.comment==="string"&&Array.isArray(r.missing)&&r.missing.every(x=>typeof x==="string")&&typeof r.improved==="string";
}
function live(p,now){return p&&Number.isSafeInteger(p.issuedAt)&&Number.isSafeInteger(p.expiresAt)&&p.issuedAt<=now+60000&&p.expiresAt>now&&p.expiresAt>p.issuedAt;}
const C={POLICY,PROMPTS,hashRE,canonical,hash,digest,clip,project,legacy,owner,answerDigest,profile,validProfile,equal,bankIdentity,bankProof,contentDescriptor,pubJwk,keyId,makeSigner,makeVerifier,validResult,live};
g.AIRevisionCommon=C;if(typeof module==="object"&&module.exports)module.exports=C;
})(globalThis);
