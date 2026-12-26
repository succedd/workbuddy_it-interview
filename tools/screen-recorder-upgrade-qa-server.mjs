// Local fixture: use real Pages security headers/routing over secure localhost,
// never connect to an Internet host.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {fileURLToPath} from "node:url";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const assetRoot=process.env.ITI_QA_DIST==="1"?path.join(ROOT,"dist"):ROOT;
const src=fs.readFileSync((process.env.ITI_QA_DIST==="1"?path.join(assetRoot,"_worker.js"):path.join(ROOT,"cloudflare/pages/_worker.js")),"utf8");
const worker=(await import("data:text/javascript;base64,"+Buffer.from(src).toString("base64"))).default;
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon",".woff2":"font/woff2",".txt":"text/plain"};
const env={ASSETS:{fetch:async req=>{
 const p=new URL(req.url).pathname;
 let file=p==="/"?"index.html":p==="/screen-recorder"?"screen-recorder.html":p.slice(1);
 if(/^__iti_release\/[a-f0-9]{64}\/(?:screen-recorder|index|offline)$/.test(file))file+=".html";
 if(p.includes("..")||p.includes("%")||!(/^(?:__iti_release\/[a-f0-9]{64}\/(?:index\.html|screen-recorder\.html|offline\.html|(?:js|css|vendor|data)\/[a-zA-Z0-9._/\-]+)|release-manifest\.json|index\.html|screen-recorder\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/.+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js|build-info\.json))$/.test(file)))return new Response("not found",{status:404});
 const full=path.resolve(assetRoot,file),type=types[path.extname(full)];
 if(!full.startsWith(assetRoot+path.sep)||!type)return new Response("not found",{status:404});
 try{return new Response(fs.readFileSync(full),{headers:{"content-type":type}})}catch(_){return new Response("not found",{status:404});}
}}};
http.createServer(async(req,res)=>{
 try{
  // Production classifies scripted UA. For this isolated local-only fixture,
  // pass a normal-browser UA to unit-test the intended user-facing route.
  const headers={...req.headers,"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"};
  if(req.url.startsWith("/tools/screen-recorder")&&req.url.includes("slow=1"))await new Promise(r=>setTimeout(r,2500));
  const response=await worker.fetch(new Request("http://127.0.0.1:"+process.env.ITI_QA_PORT+req.url,{method:req.method,headers}),env);
  res.writeHead(response.status,Object.fromEntries(response.headers.entries()));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){res.writeHead(500);res.end(String(e));}
}).listen(Number(process.env.ITI_QA_PORT),"127.0.0.1",()=>console.log("QA_READY"));
