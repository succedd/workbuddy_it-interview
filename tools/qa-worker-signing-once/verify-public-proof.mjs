/* Offline verifier: reads ONLY public JWK, public probe configuration and public proof response. */
import fs from "node:fs";
import {createHash,createPublicKey,verify as nodeVerify} from "node:crypto";
import {fileURLToPath} from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
const HERE=path.dirname(fileURLToPath(import.meta.url));
const publicConfig=JSON.parse(fs.readFileSync(path.join(HERE,"public-jwk.json"),"utf8"));
const probeConfig=JSON.parse(fs.readFileSync(path.join(HERE,"probe-public-config.json"),"utf8"));
export function canonical(v){
 if(v===null||typeof v==="boolean"||typeof v==="string")return JSON.stringify(v);
 if(typeof v==="number"&&Number.isFinite(v))return JSON.stringify(v);
 if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
 if(v&&typeof v==="object")return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
 throw Error("invalid canonical input");
}
const sha=v=>createHash("sha256").update(v).digest("hex");
const HOST=/^[0-9a-f]{8}-it-interview-stats\.iti-interview\.workers\.dev$/;
function validatedPublic(pkg,cfg){
 const p=pkg.publicJwk;
 assert.ok(p&&Object.keys(p).sort().join(",")==="crv,kty,x,y","public JWK only (never private)");
 assert.ok(p.kty==="EC"&&p.crv==="P-256"&&[p.x,p.y].every(x=>typeof x==="string"&&/^[-_A-Za-z0-9]{43}$/.test(x)),"invalid public key shape");
 const kid=sha(canonical(p));assert.equal(kid,pkg.kid,"public kid mismatch");assert.equal(kid,cfg.kid,"unexpected configured public key");
 return {key:createPublicKey({key:p,format:"jwk"}),kid};
}
export function verifyPublicProof(reply,pkg,cfg,actualHost,now=Date.now()){
 const {key,kid}=validatedPublic(pkg,cfg);
 assert.ok(HOST.test(actualHost),"official Version URL host only; never production host");
 assert.ok(reply&&Object.keys(reply).join(",")==="previewProof","only independent preview proof expected");
 const p=reply.previewProof;
 assert.ok(p&&Object.keys(p).sort().join(",")==="domain,keyId,payload,signature"&&p.domain===cfg.domain&&p.domain==="iti-standalone-version-preview-proof-v1","wrong preview domain");
 assert.equal(p.keyId,kid,"signing public key mismatch");
 const v=p.payload;
 assert.ok(v&&Object.keys(v).sort().join(",")==="challenge,expiresAt,host,issuedAt,kind,manifestBytes,manifestSha256,release","unexpected signed fields");
 assert.equal(v.kind,"public-K-carrier-signing-preview-only");
 assert.equal(v.challenge,cfg.challenge);
 assert.equal(v.host,actualHost);
 assert.equal(v.release,"20261227k");assert.equal(v.release,cfg.release);
 assert.equal(v.manifestSha256,cfg.manifestSha256);assert.equal(v.manifestBytes,cfg.manifestBytes);
 assert.ok(Number.isSafeInteger(v.issuedAt)&&Number.isSafeInteger(v.expiresAt)&&v.issuedAt<=now+60000&&v.expiresAt>now&&v.expiresAt>v.issuedAt&&v.expiresAt-v.issuedAt<=120000&&v.expiresAt<=cfg.probeEnd,"stale or invalid preview proof");
 assert.ok(typeof p.signature==="string"&&/^[-_A-Za-z0-9]{86}$/.test(p.signature),"wrong signature encoding");
 const sig=Buffer.from(p.signature,"base64url");assert.equal(sig.length,64);
 assert.ok(nodeVerify("sha256",Buffer.from(canonical({domain:p.domain,keyId:p.keyId,payload:v})),{key,dsaEncoding:"ieee-p1363"},sig),"signature verification failed");
 return {verified:true,kid,release:v.release,manifestBytes:v.manifestBytes,manifestSha256:v.manifestSha256,host:v.host,issuedAt:v.issuedAt,expiresAt:v.expiresAt,scope:"public carrier + signature only, not AI model or production deployment"};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  if(process.argv[2]==="--check-public"){
   const {kid}=validatedPublic(publicConfig,probeConfig);console.log(JSON.stringify({publicKeyVerified:true,kid,actualPreviewProof: "not fetched"}));
  }else{
   const [proofFile,host]=process.argv.slice(2);
   if(!proofFile||!host)throw Error("usage");
   const reply=JSON.parse(fs.readFileSync(proofFile,"utf8"));
   console.log(JSON.stringify(verifyPublicProof(reply,publicConfig,probeConfig,host)));
  }
 }catch(_){console.error("Public preview proof not verified. Check correct host, response, challenge, freshness and public key. No private key needed.");process.exitCode=1;}
}
