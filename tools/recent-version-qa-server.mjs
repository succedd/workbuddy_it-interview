import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {fileURLToPath} from "node:url";
const ROOT=path.dirname(fileURLToPath(import.meta.url)),port=4522;
const assets={d:path.resolve(ROOT,"../dist-live-d"),e:path.resolve(ROOT,"../dist")};
const workers={};
for(const [v,root] of Object.entries(assets)) workers[v]=(await import("data:text/javascript;base64,"+fs.readFileSync(path.join(root,"_worker.js")).toString("base64"))).default;
let generation="d",fault="",requests=[];
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon",".woff2":"font/woff2",".txt":"text/plain"};
function env(root){return {ASSETS:{fetch:async req=>{
 const p=new URL(req.url).pathname;
 let file=p==="/"? "index.html":p==="/screen-recorder"?"screen-recorder.html":p.slice(1);
 if(/^__iti_release\/[a-f0-9]{64}\/(?:screen-recorder|index|offline)$/.test(file))file+=".html";
 if(p.includes("..")||p.includes("%")||!(/^(?:__iti_release\/[a-f0-9]{64}\/(?:index\.html|screen-recorder\.html|offline\.html|(?:js|css|vendor|data)\/[a-zA-Z0-9._/\-]+)|release-manifest\.json|index\.html|screen-recorder\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/.+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js|build-info\.json))$/.test(file)))return new Response("not found",{status:404});
 const full=path.resolve(root,file),type=types[path.extname(full)];
 if(!full.startsWith(root+path.sep)||!type)return new Response("not found",{status:404});
 try{return new Response(fs.readFileSync(full),{headers:{"content-type":type}})}catch(_){return new Response("not found",{status:404});}
}}};}
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,"http://127.0.0.1:"+port);
  if(url.pathname==="/__qa_control"){
   if(url.searchParams.has("generation"))generation=url.searchParams.get("generation");
   if(url.searchParams.has("fault"))fault=url.searchParams.get("fault");
   if(url.searchParams.has("clear"))requests=[];
   res.writeHead(200,{"content-type":"application/json","cache-control":"no-store"});res.end(JSON.stringify({generation,fault,requests}));return;
  }
  const v=fault==="legacy-sw"&&url.pathname==="/sw.js"?"d":generation;const headers={...req.headers,"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"};
  const response=await workers[v].fetch(new Request(url,{method:req.method,headers}),env(assets[v]));
  let body=Buffer.from(await response.arrayBuffer()),h=Object.fromEntries(response.headers.entries());
  const corrupt=v==="e"&&((fault==="css"&&url.pathname==="/css/bundle.css"&&url.searchParams.has("h"))||(fault==="html"&&url.searchParams.get("iti_prepare")==="20261226e"));
  if(corrupt){body=Buffer.from("/* damaged fixture body */");h["cache-control"]="no-store";delete h["content-length"];delete h["etag"];}
  requests.push({v,url:req.url,method:req.method,status:response.status,bytes:body.length,corrupt});
  res.writeHead(response.status,h);res.end(body);
 }catch(e){res.writeHead(500);res.end(String(e));}
}).listen(port,"127.0.0.1",()=>console.log("QA_READY",port));
