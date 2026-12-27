/* Verify actual dist Worker hash resolution and one preserved frontend generation. */
import fs from "node:fs";
import {retiredPublicAssets} from "./retired-public-assets.mjs";
import path from "node:path";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),dist=path.join(root,"dist");
const worker=(await import("data:text/javascript;base64,"+fs.readFileSync(path.join(dist,"_worker.js")).toString("base64"))).default;
const release=JSON.parse(fs.readFileSync(path.join(dist,"release-manifest.json"),"utf8"));
const previous=JSON.parse(fs.readFileSync(path.join(root,"release-history",release.previous,"metadata.json"),"utf8"));
let reads=[],passed=0;
const check=(b,label)=>{assert.ok(b,label);passed++;console.log("PASS",label)};
const env={ASSETS:{fetch:async req=>{
 const p=new URL(req.url).pathname;reads.push(p);
 if(!/^\/(?:__iti_release\/[a-f0-9]{64}\/(?:index|screen-recorder|offline|(?:js|css|vendor|data)\/[a-zA-Z0-9._/\-]+)|release-manifest\.json|(?:js|css|vendor)\/[a-zA-Z0-9._/\-]+)$/.test(p)||p.includes(".."))return new Response("not found",{status:404});
 let f=path.join(dist,p);if(!path.extname(f))f+=".html";
 const type={".html":"text/html; charset=utf-8",".json":"application/json",".css":"text/css",".js":"application/javascript"}[path.extname(f)];
 try{return new Response(fs.readFileSync(f),{headers:{"content-type":type||"application/octet-stream"}})}catch(_){return new Response("not found",{status:404})}
}}};
const req=u=>new Request("https://example.test"+u,{headers:{"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36","sec-fetch-site":"same-origin"}});
const hash=async res=>createHash("sha256").update(Buffer.from(await res.arrayBuffer())).digest("hex");
for(const p of ["/css/bundle.css","/js/bundle/bundle-app.js","/js/recorder-runtime.js","/js/recorder-trim.js","/js/docs/ops.js","/data/seed.js"]){
 const a=release.assets[p],b=previous.assets[p];if(!a||!b)continue;
 for(const e of [a,b]){
  const res=await worker.fetch(req(p+"?h="+e.sha256),env);
  check(res.status===200&&res.headers.get("cache-control").includes("immutable")&&await hash(res)===e.sha256,"exact current/previous public hash "+p+" "+e.sha256.slice(0,8));
 }
}
const invalid=await worker.fetch(req("/js/bundle/bundle-app.js?h="+"0".repeat(64)),env);check(invalid.status===404,"unrecognized hash fails closed");
const forged=await worker.fetch(req("/js/recorder-trim.js?h="+release.assets["/css/bundle.css"].sha256),env);check(forged.status===404,"cross-path hash cannot retrieve another asset");
const physical=await worker.fetch(req("/__iti_release/"+release.assets["/css/bundle.css"].sha256+"/css/bundle.css"),env);check(physical.status===404,"physical store cannot be accessed directly");
const backup=await worker.fetch(req("/data/local-backup.json?h="+release.assets["/data/seed.js"].sha256),env);check(backup.status===404&&!reads.some(p=>p.includes("local-backup")),"hash mapping cannot read private backup; no backup bytes accessed");
const retired=await worker.fetch(req("/js/bundle/bundle-app.js?v=20000101a"),env);check(retired.status===404,"retired version rejects current-byte masquerade");
const legacy=await worker.fetch(req("/js/recorder-runtime.js?v="+previous.version),env);
check(legacy.status===200&&await hash(legacy)===previous.assets["/js/recorder-runtime.js"].sha256,"non-sensitive legacy prior release exact script compatible");
for(const [v,entries] of Object.entries(retiredPublicAssets)){
 for(const [p,e] of Object.entries(entries)){
  const before=reads.length,h=await worker.fetch(req(p+"?h="+e.sha256),env),versioned=await worker.fetch(req(p+"?v="+v),env);
  check(h.status===410&&versioned.status===410&&h.headers.get("cache-control")==="no-store"&&versioned.headers.get("cache-control")==="no-store"&&reads.length===before,"withdrawn legacy hash and version are rejected without reading static bytes "+v+" "+p);
  check(!fs.existsSync(path.join(dist,"__iti_release",e.sha256,p.slice(1))),"withdrawn legacy physical file absent "+v+" "+p);
 }
}
for(const p of ["/js/app.js","/js/bundle/bundle-app.js"]){
 const e=release.assets[p];const r=await worker.fetch(req(p+"?h="+e.sha256),env);
 check(r.status===200&&await hash(r)===e.sha256,"new current script remains exact "+p);
}
for(const m of [release,previous]){
 const r=await worker.fetch(req("/tools/screen-recorder?v="+m.version),env);
 check(r.status===200&&r.headers.get("permissions-policy").includes("display-capture=(self)")&&r.headers.get("permissions-policy").includes("camera=()")&&r.headers.get("content-security-policy").includes("connect-src 'none'")&&await hash(r)===m.documents["/screen-recorder.html"].sha256,"isolated recorder document "+m.version);
}
const marker=await worker.fetch(req("/release-manifest.json"),env);check(marker.status===200&&marker.headers.get("cache-control")==="no-store, no-transform","release marker network-only");
console.log("UPDATE_ASSET_GUARD_PASS",passed);
