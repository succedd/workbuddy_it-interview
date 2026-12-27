/* Strict public-only verifier. Never print arbitrary body, headers, exceptions or key material. */
import fs from "node:fs";
import {createPublicKey,createHash,verify as verifySignature} from "node:crypto";
const KIND="iti-k-signing-diagnostic-v2",NONCE="a1c8a3d25c4f0c651914fd92c950211d",BYTES=17843;
const DOMAIN="iti-standalone-k-diagnostic-proof-v2",RELEASE="20261227k",END=1798380300000;
const SHA="ce6d2157e8ef2344e51e0b61ae92efa0f58fc87024b5510485ae677827239bfd";
const PUB={kty:"EC",crv:"P-256",x:"8eGT0QubO-wDDxRVZRp7MAGKuTSiU9aEBUWlbJjDkv0",y:"s2LaAXq8gvxuwieU9zGcWWus7UdlNsyJ4i-1A1fW0TU"};
const KID="184ed3f98b18956305d4e0529385f4d7a14cada291dbb5c0efe04932e0ed75d2";
const HOST=/^[0-9a-f]{8}-it-interview-stats\.iti-interview\.workers\.dev$/;
const C=new Set(["ok","request_init","timeout","fetch_typeerror","fetch_exception","http_status","url_mismatch","content_type","cache_control","length_header","missing_body","body_read","length_overflow","length_mismatch","sha_mismatch","version_mismatch"]);
const S=new Set(["ok","secret_access","secret_missing","secret_size","secret_json","secret_shape","public_kid","private_import","public_import","sign","verify"]);
const V=new Set(["accepted","rejected"]);
const exact=(x,keys)=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).sort().join(",")===keys.slice().sort().join(",");
export function canonical(v){
 if(v===null||typeof v==="boolean"||typeof v==="string"||typeof v==="number"&&Number.isFinite(v))return JSON.stringify(v);
 if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
 if(v&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
 throw Error("invalid");
}
const sha=s=>createHash("sha256").update(s).digest("hex");
function verifyPublicProof(proof,compat,expectedHost,now,publicJwk,expectedKid){
 try{
  if(!HOST.test(expectedHost)||!Number.isSafeInteger(now)||!exact(publicJwk,["kty","crv","x","y"])||publicJwk.kty!=="EC"||publicJwk.crv!=="P-256"||sha(canonical(publicJwk))!==expectedKid)return false;
  if(!exact(proof,["domain","keyId","payload","signature"])||proof.domain!==DOMAIN||proof.keyId!==expectedKid||typeof proof.signature!=="string"||!/^[-_A-Za-z0-9]{86}$/.test(proof.signature))return false;
  const p=proof.payload;
  if(!exact(p,["kind","nonce","host","release","manifestSha256","manifestBytes","issuedAt","expiresAt","compat"])||p.kind!=="public-K-carrier-diagnostic-preview-only"||p.nonce!==NONCE||p.host!==expectedHost||p.release!==RELEASE||p.manifestSha256!==SHA||p.manifestBytes!==BYTES||canonical(p.compat)!==canonical(compat))return false;
  if(!Number.isSafeInteger(p.issuedAt)||!Number.isSafeInteger(p.expiresAt)||p.issuedAt>now+5000||now>=p.expiresAt||p.expiresAt<=p.issuedAt||p.expiresAt>p.issuedAt+120000||p.expiresAt>END)return false;
  const sig=Buffer.from(proof.signature,"base64url");
  if(sig.length!==64||sig.toString("base64url")!==proof.signature)return false;
  const key=createPublicKey({key:publicJwk,format:"jwk"});
  return verifySignature("sha256",Buffer.from(canonical({domain:proof.domain,keyId:proof.keyId,payload:p})),{key,dsaEncoding:"ieee-p1363"},sig);
 }catch(_){return false;}
}
export function classify(http,raw,expectedHost,now=Date.now(),publicJwk=PUB,expectedKid=KID){
 const unknown={http,diagnostic:"unrecognized_response",ok:false};
 if(!Number.isInteger(http)||http<100||http>599)return {http:0,diagnostic:"invalid_http",ok:false};
 if(typeof raw!=="string"||Buffer.byteLength(raw)>2048)return unknown;
 let r;try{r=JSON.parse(raw);}catch(_){return unknown;}
 if(!exact(r,["kind","nonce","gate","compat","carrier","signing","previewProof"])||r.kind!==KIND||r.nonce!==NONCE)return unknown;
 if((http===410&&["expired","already_attempted"].includes(r.gate)||http===503&&r.gate==="internal")&&r.compat===null&&r.carrier===null&&r.signing===null&&r.previewProof===null)
  return {http,diagnostic:r.gate,ok:false};
 if(r.gate!=="checked"||![200,503].includes(http)||!exact(r.compat,["redirectError","cacheNoStore"])||!V.has(r.compat.redirectError)||!V.has(r.compat.cacheNoStore)||!exact(r.carrier,["stage","http","bytes"])||!C.has(r.carrier.stage)||!S.has(r.signing))return unknown;
 const {stage,http:h,bytes}=r.carrier;
 if(!Number.isInteger(h)||!(h===0||h>=100&&h<=599)||!Number.isInteger(bytes)||bytes<0||bytes>BYTES+1)return unknown;
 if(stage==="ok"&&(h!==200||bytes!==BYTES))return unknown;
 if(stage==="http_status"&&h===200)return unknown;
 if(["url_mismatch","content_type","cache_control","length_header","missing_body","body_read","length_overflow","length_mismatch","sha_mismatch","version_mismatch"].includes(stage)&&h!==200)return unknown;
 if(["request_init","fetch_typeerror","fetch_exception"].includes(stage)&&(h!==0||bytes!==0))return unknown;
 if(stage==="length_overflow"&&bytes!==BYTES+1||stage==="length_mismatch"&&bytes>=BYTES||["sha_mismatch","version_mismatch"].includes(stage)&&bytes!==BYTES)return unknown;
 const checksPassed=stage==="ok"&&r.signing==="ok";
 if((http===200)!==checksPassed)return unknown;
 const summary={http,diagnostic:"checked",compat:{redirectError:r.compat.redirectError,cacheNoStore:r.compat.cacheNoStore},carrier:{stage,http:h,bytes},signing:r.signing,ok:false};
 if(!checksPassed){if(r.previewProof!==null)return unknown;return summary;}
 if(!verifyPublicProof(r.previewProof,summary.compat,expectedHost,now,publicJwk,expectedKid))return {...summary,diagnostic:"public_proof_not_verified"};
 // Only verified, fixed purpose public proof fields can reach the output.
 return {...summary,ok:true,verified:true,previewProof:r.previewProof};
}
if(process.argv[1]&&import.meta.url===new URL("file:"+process.argv[1]).href){
 let raw="",http=Number(process.argv[2]);try{
  if(/^\d{3}$/.test(process.argv[2]||"")&&process.argv[3]&&fs.statSync(process.argv[3]).size<=2048)raw=fs.readFileSync(process.argv[3],"utf8");
 }catch(_){}
 const out=classify(http,raw,process.argv[4]);console.log(JSON.stringify(out));process.exitCode=out.ok&&out.verified?0:1;
}
