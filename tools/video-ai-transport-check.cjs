/* Local deterministic regression; no private video, external URLs, or uploaded files. */
const fs=require("node:fs"),http=require("node:http"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),data=Buffer.alloc(65536);for(let i=0;i<data.length;i++)data[i]=i%251;
const etag='"fixture-static"',cut=24576,rows=new Map(),requests=[];
const loaderPath=path.join(root,"vendor/video-ai/resource-loader.js");
const pauses=ms=>new Promise(ok=>setTimeout(ok,ms));
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,"http://localhost"),type=u.pathname.split("/").pop().split(".")[0];
 if(u.pathname==="/")return res.writeHead(200,{"Content-Type":"text/html","Content-Security-Policy":"default-src 'none'; script-src 'self'; connect-src 'self'"}).end("<!doctype html><title>model transport only</title>");
 if(u.pathname==="/vendor/video-ai/resource-loader.js")return res.writeHead(200,{"Content-Type":"text/javascript"}).end(fs.readFileSync(loaderPath));
 if(u.pathname.startsWith('/vendor/video-ai/packed-selftest')){
  const wire=u.pathname.endsWith('.gz')?require('node:zlib').gzipSync(data):data;
  return res.writeHead(200,{"Content-Type":"application/octet-stream","Content-Length":wire.length,ETag:etag}).end(wire);
 }
 const records=rows.get(type)||[],range=req.headers.range,entry={range,tag:req.headers["if-range"],bytes:0};records.push(entry);rows.set(type,records);
 if(type==="defer"){res.writeHead(200,{"Content-Length":data.length,ETag:etag});res.write(data.subarray(0,128));setTimeout(()=>res.end(data.subarray(128)),220);return;}
 if(type==="timing"){await pauses(180);return res.end("fixture");}
 if(records.length===1){res.writeHead(200,{"Content-Length":data.length,ETag:etag});entry.bytes=cut;res.write(data.subarray(0,cut));await pauses(100);res.destroy();return;}
 if(range&&type!=="ignored"){
  const bad=type==="mismatch",off=cut;res.writeHead(206,{"Content-Length":data.length-off,ETag:bad?'"wrong"':etag,"Content-Range":"bytes "+off+"-"+(data.length-1)+"/"+data.length});entry.bytes=data.length-off;return res.end(data.subarray(off));
 }
 res.writeHead(200,{"Content-Length":data.length,ETag:etag});entry.bytes=data.length;res.end(data);
});
(async()=>{await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const origin='http://127.0.0.1:'+server.address().port;global.self={location:{origin}};
 try{
  const loader=fs.readFileSync(path.join(root,"vendor/video-ai/resource-loader.js"),"utf8");
  const {fetchAsset,packedAsset}=await import("data:text/javascript;base64,"+Buffer.from(loader).toString("base64"));
  const hash=require('node:crypto').createHash('sha256').update(data).digest('hex'),meta={raw:data.length,packed:require('node:zlib').gzipSync(data).length,sha:hash},ds=global.DecompressionStream;
  for(const mode of ["gzip","raw"]){
   try{if(mode==="raw")global.DecompressionStream=undefined;
    assert.deepEqual(Buffer.from(await packedAsset("packed-selftest",meta,"fixture",()=>{})),data);
    await assert.rejects(packedAsset("packed-selftest",{...meta,sha:"wrong"},"fixture",()=>{}),/完整性校验失败/);
    console.log("PASS",mode,"packing/integrity: correct model passes; corrupted fingerprint rejected");
   }finally{global.DecompressionStream=ds;}
  }
  for(const kind of ["resume","ignored","mismatch","disabled"]){
   const partial=kind!=="disabled",emits=[],result=await fetchAsset("/vendor/video-ai/"+kind+".gz?v=test",{total:data.length,resumable:partial,attempts:2,progress:p=>{if(p.loaded!==undefined)emits.push(p.loaded);}});
   assert.deepEqual(Buffer.from(result),data,kind+" exact decoded bytes");const rec=rows.get(kind);
   assert.equal(rec.length,kind==="mismatch"?3:2);assert.equal(rec[1].range,partial?"bytes="+cut+"-":undefined);
   if(partial)assert.equal(rec[1].tag,etag);
   if(kind==="mismatch")assert.equal(rec[2].range,undefined);
   assert.ok(emits.every(n=>n<=data.length));if(kind==='resume')assert.ok(emits.every((n,i)=>!i||n>=emits[i-1]),"resumed bytes counted once, no backward jumps");
   console.log("PASS",kind,"transfers",rec.length,kind==="resume"?"retained "+cut+" of "+data.length+" bytes":"");
  }
  const ac=new AbortController();const cancel=fetchAsset('/vendor/video-ai/defer.gz?v=test',{total:data.length,resumable:true,signal:ac.signal,progress:p=>{if(p.loaded>0)ac.abort();}});
  await assert.rejects(cancel,/取消/);assert.equal(rows.get("defer").length,1);console.log("PASS cancel: no restart");
  if(process.env.ITI_BROWSER_PATH){
   const {chromium}=require(path.resolve(root,'..','node_modules','playwright-core'));
   const browser=await chromium.launch({executablePath:process.env.ITI_BROWSER_PATH,headless:true,args:["--disable-background-timer-throttling"]});
   try{const page=await browser.newPage();await page.goto(origin);
    const ok=await page.evaluate(async n=>{const {fetchAsset}=await import('/vendor/video-ai/resource-loader.js');const bytes=await fetchAsset('/vendor/video-ai/chromium.gz?v=test',{resumable:true,total:n});return bytes.length===n&&bytes.every((b,i)=>b===i%251);},data.length);
    assert.ok(ok);const br=rows.get("chromium");assert.equal(br.length,2);assert.equal(br[1].range,"bytes="+cut+"-");assert.equal(br[1].tag,etag);console.log("PASS real Chromium fetch: interrupted body restored byte-for-byte with a validated range");
   }finally{await browser.close();}
  }
  const worker=fs.readFileSync(path.join(root,"vendor/video-ai/vision-worker.js"),"utf8").replaceAll('import(base+','imports(base+');
  async function measure(src,fail){
   let peak=0,active=0,result,ev=[];const aborts=[];
   const detector={createFromOptions:async()=>({})};
   const fakeModel=async(key,meta,label,cb,signal)=>{
    const idx=++active;peak=Math.max(idx,peak);ev.push("start:"+label);
    try{if(fail===label)throw Error('model unavailable');const r=await fetch(origin+'/vendor/video-ai/timing.gz?t='+encodeURIComponent(label),{signal});return new Uint8Array(await r.arrayBuffer());}
    catch(e){if(signal?.aborted)aborts.push(label);throw e;}
    finally{active--;ev.push("end:"+label);}
   };
   const context={self:{postMessage:x=>{if(x.result||x.error)result=x;}},URL,Blob,DecompressionStream,AbortController,
    OffscreenCanvas:class {},imports:async name=>name.includes('resource-loader')?{packedAsset:fakeModel}:{FilesetResolver:{forVisionTasks:async()=>({}),isSimdSupported:async()=>true},FaceDetector:detector,ObjectDetector:detector}};
   vm.runInNewContext(src,context);const t=performance.now();await context.self.onmessage({data:{id:1,type:"init"}});return {peak,ms:Math.round(performance.now()-t),ev,result,aborts};
  }
  const baseline=require('node:child_process').execFileSync('git',['show','ff820723836869dc9c44cc4b51111b6da22e374d:vendor/video-ai/vision-worker.js'],{cwd:root,encoding:'utf8'}).replaceAll('import(base+','imports(base+');
  const before=await measure(baseline),after=await measure(worker);
  assert.equal(before.peak,1);assert.equal(after.peak,2);assert.equal(after.result.result.object,true);assert.equal(after.result.result.face,true);
  assert.ok(after.ms+75<before.ms,"bounded streams should overlap first-byte wait");console.log("PASS high-first-byte fixture: old",before.ms,"ms new",after.ms,"ms max active",after.peak);
  const faceFail=await measure(worker,"人脸模型");assert.equal(faceFail.result.result.face,false);assert.equal(faceFail.result.result.object,true);
  const wasmFail=await measure(worker,"视觉运行库");assert.match(wasmFail.result.error,/unavailable/);await pauses(220);
  console.log("PASS immediate rejection: runtime failure surfaces; face failure preserves object detection");
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
