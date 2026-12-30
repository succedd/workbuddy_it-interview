/* Content-addressed public executable/static assets. Never include user backups,
   account data, interview shards or AI models. Previous release public static text store contains
   only the earlier bytes whose hashes differ, plus its two document shells. */
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {staticHome} from "./static-home.mjs";
import {releaseNotes} from "./release-notes.mjs";
import {retiredPublicAssets} from "./retired-public-assets.mjs";
const sha=b=>createHash("sha256").update(b).digest("hex");
const read=(d,p)=>fs.readFileSync(path.join(d,p));
const write=(d,p,b)=>{const f=path.join(d,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
export const allowed=p=>/^\/(?:js\/(?:bundle\/|docs\/)?[a-zA-Z0-9._-]+\.js|css\/[a-zA-Z0-9._-]+\.css|vendor\/[a-zA-Z0-9._-]+\.(?:js|css)|data\/(?:seed\.js|tech-maps\.json)|offline\.html)$/.test(p);
function collect(d,excluded=new Set()){
 const files=[];
 for(const dir of ["js","js/bundle","js/docs","css","vendor"]){
  for(const e of fs.readdirSync(path.join(d,dir),{withFileTypes:true}))if(e.isFile()&&allowed("/"+dir+"/"+e.name))files.push("/"+dir+"/"+e.name);
 }
 for(const p of ["/data/seed.js","/data/tech-maps.json","/offline.html"])files.push(p);
 return Object.fromEntries(files.sort().filter(p=>!excluded.has(p)).map(p=>{const b=read(d,p);return [p,{sha256:sha(b),bytes:b.length}]}));
}
const essentials=["/js/boot-loader.js","/js/boot-tail.js","/css/bundle.css","/js/bundle/bundle-fast.js","/js/bundle/bundle-vendor.js","/js/bundle/bundle-core.js","/js/bundle/bundle-app.js","/js/bundle/bundle-extra.js","/js/update-manager.js","/js/docs/lazy-home.js","/vendor/github.min.css","/vendor/github-dark.min.css","/data/seed.js","/data/tech-maps.json","/offline.html"];
const docs=["/index.html","/screen-recorder.html"];
const physical=(p,h)=>"/__iti_release/"+h+p;
function verify(p,b,e){if(!e||b.length!==e.bytes||sha(b)!==e.sha256)throw Error("release asset hash mismatch "+p)}
function insert(s,a,b){if(!s.includes(a))throw Error("release insertion marker absent: "+a);return s.replace(a,b)}
export function packPrevious(previousDist,currentDist,out){
 const oldIndex=read(previousDist,"/index.html").toString("utf8");
 const version=oldIndex.match(/window\.PAGE_VER\s*=\s*"([^"]+)"/)?.[1];
 if(!/^\d{8}[a-z]$/.test(version||""))throw Error("previous version absent");
 const retained=[],documents={};
 const destination=path.join(out,version);
 const retired=retiredPublicAssets[version]||{};
 // Read no retired static bytes, and never recreate their old public files.
 const before=collect(previousDist,new Set(Object.keys(retired))),after=collect(currentDist);
 for(const p of Object.keys(retired))fs.rmSync(path.join(destination,"public"+p),{force:true});

 // Store each retained asset as ordinary auditable text at its public path.
 // We never read or copy the user backup or any other data file.
 for(const [p,e] of Object.entries(before))if(after[p]?.sha256!==e.sha256){
   let bytes=read(previousDist,p);verify(p,bytes,e);write(destination,"/public"+p,bytes);retained.push(p);
 }
 for(const p of docs){const bytes=read(previousDist,p);documents[p]={sha256:sha(bytes),bytes:bytes.length};write(destination,"/public"+p,bytes);retained.push(p);}
 // CI-only replay materials from the already-deployed, privacy-safe predecessor.
 // They are not public assets and emitRelease never copies the qa/ directory.
 // This lets CI exercise exact prior JS + HTML + worker without checking out
 // historical repository trees or any backup data.
 const qa={};
 const oldManifestBytes=read(previousDist,"/release-manifest.json"),oldManifest=JSON.parse(oldManifestBytes);
 if(oldManifest.version!==version||oldManifest.schema!==1||oldManifest.documents?.["/index.html"]?.sha256!==documents["/index.html"].sha256)
   throw Error("previous QA release manifest mismatch");
 for(const [p,e] of Object.entries(before))if(oldManifest.assets?.[p]?.sha256!==e.sha256||oldManifest.assets[p].bytes!==e.bytes)throw Error("previous QA asset mismatch "+p);
 for(const p of ["/sw.js","/_worker.js","/release-manifest.json"]){
  const b=read(previousDist,p);qa[p]={sha256:sha(b),bytes:b.length};write(destination,"/qa"+p,b);
 }
 const manifest={schema:1,version,assets:before,documents,retained,qa,...(Object.keys(retired).length?{retired}:{})};
 write(destination,"/metadata.json",JSON.stringify(manifest,null,2)+"\n");
 const size=retained.reduce((n,p)=>n+fs.statSync(path.join(destination,"/public"+p)).size,0);
 if(size>12*1024*1024)throw Error("previous static text store above 12 MiB, review changes");
 console.log("[OK] previous "+version+" retained "+retained.length+" separately auditable text files, "+size+" bytes");
}
export function emitRelease(dist,root){
 const {publicMeta:meta,records}=releaseNotes(JSON.parse(read(root,"/release-info.json")));
 // Full history is available only on the updates route; the boot manifest carries three summaries.
 write(dist,"/js/docs/update-history-data.js","window.ITIUpdateHistory="+JSON.stringify({version:meta.version,records})+";\n");
 // Trusted admin CI has rebuilt exact predecessor into RUNNER_TEMP. Pack
 // the ordinary privacy-safe predecessor archive before the normal gate,
 // not by disabling release validation or reading proposal/private code.
 const priorDist=process.env.ITI_ADMIN_PREVIOUS_DIST;
 if(priorDist){
  const oldManifest=JSON.parse(read(priorDist,"/release-manifest.json"));
  if(process.env.GITHUB_EVENT_NAME!=="repository_dispatch"||process.env.ITI_ADMIN_CI!=="1"||oldManifest.version!==meta.previous)throw Error("admin predecessor archive not trusted");
  packPrevious(priorDist,dist,path.join(root,"release-history"));
 }
 const assets=collect(dist),prepare=process.env.ITI_PREPARE_HISTORY==="1"&&!process.env.CI;
 // Explicit withdrawal applies even to older archive directories left in repository history.
 for(const [v,paths] of Object.entries(retiredPublicAssets)){
  const dir=path.join(root,"release-history",v),file=path.join(dir,"metadata.json");
  if(!fs.existsSync(dir))continue;
  const a=JSON.parse(fs.readFileSync(file,"utf8"));
  for(const [p,e] of Object.entries(paths)){
   if(a.assets[p]||a.retained.includes(p)||fs.existsSync(path.join(dir,"public"+p))||a.retired?.[p]?.sha256!==e.sha256)
    throw Error("retired public asset must not be retained "+v+" "+p);
  }
 }

 if(!/^\d{8}[a-z]$/.test(meta.version)||!/^\d{8}[a-z]$/.test(meta.previous)||meta.previous===meta.version||!Array.isArray(meta.changes))throw Error("invalid release metadata");
 const sourceIndex=read(dist,"/index.html").toString("utf8");
 const sourceRecorder=read(dist,"/screen-recorder.html").toString("utf8");
 if(!sourceIndex.includes('window.PAGE_VER = "'+meta.version+'"')||!sourceRecorder.includes('name="iti-recorder-version" content="'+meta.version+'"'))throw Error("release versions disagree");
 for(const [p,e] of Object.entries(assets)){let b=read(dist,p);verify(p,b,e);write(dist,physical(p,e.sha256),b)}
 const boot={schema:1,activationProtocol:2,...meta,assets,essentials};
 const hashURL=p=>p+"?h="+assets[p].sha256;
 let html=insert(sourceIndex,"/* ITI_RELEASE_BOOT */","window.ITI_RELEASE="+JSON.stringify(boot)+";");
 const initial=staticHome(root,dist,meta);
 html=insert(html,"<!-- ITI_STATIC_TOPBAR -->",initial.top);html=insert(html,"<!-- ITI_STATIC_HOME -->",initial.home);html=insert(html,"/* ITI_CRITICAL_HOME */",initial.css);
 for(const p of ["/js/boot-loader.js","/js/boot-tail.js"]){const match=html.match(new RegExp('src="'+p.replace(/[.]/g,"\\.")+'(?:\\?v=[^"]+)?"'));if(!match)throw Error("missing deferred boot resource "+p);html=html.replace(match[0],'src="'+hashURL(p)+'" integrity="sha256-'+Buffer.from(assets[p].sha256,"hex").toString("base64")+'"');}
 for(const p of ["/css/bundle.css","/vendor/github.min.css","/vendor/github-dark.min.css"]){
  const a=html.match(new RegExp('href="'+p.replace(/[.]/g,"\\.")+'(?:\\?v=[^"]+)?"'));
  if(!a)throw Error("missing HTML asset "+p);html=html.replace(a[0],'href="'+hashURL(p)+'"');
 }
 html=html.replace(/<!--[\s\S]*?-->/g,"").replace(/\n[ \t]*/g,"\n").replace(/\n{2,}/g,"\n");
 write(dist,"/index.html",html);
 let recorder=insert(sourceRecorder,"<!-- ITI_RECORDER_ASSETS -->",'<meta name="iti-recorder-trim" content="'+hashURL("/js/recorder-trim.js")+'">');
 for(const p of ["/css/recorder-runtime.css","/js/recorder-runtime.js"]){
  const a=recorder.match(new RegExp(p.replace(/[.]/g,"\\.")+'\\?v=[^"]+'));if(!a)throw Error("missing recorder asset "+p);recorder=recorder.replace(a[0],hashURL(p));
 }
 write(dist,"/screen-recorder.html",recorder);
 const documents={};
 for(const p of docs){const b=read(dist,p);documents[p]={sha256:sha(b),bytes:b.length};write(dist,physical(p,sha(b)),b);}
 // Bind ONLY the current official AI metadata to this formal release carrier.
 // Do not add it to HTML boot, immutable asset history or raw question shards.
 const aiBytes=read(dist,"/data/ai-revision-publication.json"),ai=JSON.parse(aiBytes);
 if(ai.schema!=="iti-ai-v2"||ai.profile?.release!==meta.version||!/^[a-f0-9]{64}$/.test(ai.profile?.contentProof||""))throw Error("AI version publication missing or invalid");
 const bind=p=>{const b=read(dist,p);return {sha256:sha(b),bytes:b.length};};
 const aiRevision={publication:{sha256:sha(aiBytes),bytes:aiBytes.length},
  releaseInfo:bind("/release-info.json"),dataVersion:bind("/data/version.json"),contentProof:ai.profile.contentProof};
 const current={...boot,documents,aiRevision};
 const historyRoot=path.join(root,"release-history",meta.previous);
 const historyFile=path.join(historyRoot,"metadata.json");
 let previous=null;
 if(!prepare){
  previous=JSON.parse(fs.readFileSync(historyFile,"utf8"));
  if(previous.schema!==1||previous.version!==meta.previous)throw Error("wrong previous release archive");
  for(const [p,e] of Object.entries(previous.assets)){
   if(!allowed(p))throw Error("unsafe previous path "+p);
   if(assets[p]?.sha256===e.sha256)continue;
   if(!previous.retained.includes(p))throw Error("missing retained static file "+p);let b=read(historyRoot,"/public"+p);verify(p,b,e);write(dist,physical(p,e.sha256),b);
  }
  for(const p of docs){const e=previous.documents[p],b=read(historyRoot,"/public"+p);verify(p,b,e);write(dist,physical(p,e.sha256),b);}
 }
 const workerPath=path.join(dist,"_worker.js"),swPath=path.join(dist,"sw.js");
 const worker=fs.readFileSync(workerPath,"utf8"),sw=fs.readFileSync(swPath,"utf8");
 write(dist,"/_worker.js",insert(worker,"const RELEASE_ASSETS = null;","const RELEASE_ASSETS = "+JSON.stringify({current:{version:meta.version,assets,documents},previous:previous?{version:previous.version,assets:previous.assets,documents:previous.documents}:null,retired:retiredPublicAssets})+";"));
 write(dist,"/sw.js",insert(sw,"const STATIC_RELEASE = null;","const STATIC_RELEASE = "+JSON.stringify({...current,previousDocuments:previous?.documents||null,retired:retiredPublicAssets})+";"));
 write(dist,"/release-manifest.json",JSON.stringify(current));
 console.log("[OK] "+meta.version+" verified "+Object.keys(assets).length+" public hash assets; previous retained="+(previous?.version||"local preparation only"));
}
