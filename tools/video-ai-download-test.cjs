/* Actual Chromium controlled-network comparison. No user file is served or sent; only local file input.
   Run with ITI_VIDEO_FIXTURE=/authorized/test.mp4 ITI_BROWSER_PATH=/path/chromium node tools/video-ai-download-test.cjs.
   Baseline uses the checked public parent revision, candidate reads workspace source. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),zlib=require('node:zlib'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {chromium}=require(path.resolve(__dirname,'..','..','node_modules','playwright-core'));
const root=path.resolve(__dirname,'..'),fixture=process.env.ITI_VIDEO_FIXTURE;
assert.ok(fixture&&fs.existsSync(fixture),'Authorized local video fixture required');
const limit=Number(process.env.ITI_AI_RATE_BPS||2000000)/8, latency=Number(process.env.ITI_AI_LATENCY_MS||250);
const baseline=process.env.ITI_AI_BASE||'ac8332d30cf6e316a43118816e4f76d9faf6280e';
const policy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; worker-src 'self'; object-src 'none'";
const workerPolicy="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'";
const oldPaths=new Set(['js/video-smart.js','vendor/video-ai/resource-loader.js','vendor/video-ai/vision-worker.js']);
const mime={'.js':'text/javascript','.wasm':'application/wasm','.gz':'application/octet-stream','.tflite':'application/octet-stream'};
async function run(browser,version,cacheMode='no-store'){
 const active=[],record=[],bodies=new Map(),errors=[],phase=[],t0=Date.now();
 const timer=setInterval(()=>{
  if(!active.length)return;
  const allowance=Math.max(1,Math.floor(limit*.05/active.length));
  for(const a of [...active]){
   if(a.res.destroyed){active.splice(active.indexOf(a),1);continue;}
   const n=Math.min(allowance,a.body.length-a.offset);
   if(n){a.res.write(a.body.subarray(a.offset,a.offset+n));a.offset+=n;a.row.bytes+=n;}
   if(a.offset>=a.body.length){a.row.end=Date.now()-t0;a.res.end();active.splice(active.indexOf(a),1);}
  }
 },50);
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost'),p=u.pathname.slice(1);
  if(req.method!=='GET')return res.writeHead(405).end();
  if(p==='')return res.writeHead(200,{'Content-Type':'text/html','Content-Security-Policy':policy}).end('<!doctype html><meta charset=utf-8><script src="/js/video-smart.js"></script><input id="video" type="file">');
  if(!/^(js\/video-smart\.js|vendor\/mediabunny-1\.66\.8\.js|vendor\/video-ai\/[\w./-]+)$/.test(p)||p.includes('..'))return res.writeHead(404).end();
  let entry=bodies.get(p);
  if(!entry){
   try{let raw=version==='baseline'&&oldPaths.has(p)?cp.execFileSync('git',['show',baseline+':'+p],{cwd:root}):fs.readFileSync(path.join(root,p));
    const gz=p.endsWith('.js')&&p.startsWith('vendor/video-ai/');
    entry={raw:raw.length,wire:gz?zlib.gzipSync(raw):raw,gz};bodies.set(p,entry);
   }catch{return res.writeHead(404).end();}
  }
  const isVision=p.endsWith('/vision-worker.js'),isOCR=/\/tesseract\/worker(?:-local)?\.min\.js$/.test(p),model=p.startsWith('vendor/video-ai/');
  const headers={'Content-Type':mime[path.extname(p)]||'application/octet-stream','Content-Length':entry.wire.length,'Cache-Control':model?(cacheMode==='normal'?'public, max-age=604800': 'no-store'):'no-store','Content-Security-Policy':isVision?workerPolicy.replace("connect-src 'self'","connect-src 'self' blob:"):isOCR?workerPolicy:policy};
  if(entry.gz)headers['Content-Encoding']='gzip';
  if(!model)return res.writeHead(200,headers).end(entry.wire);
  const row={p,start:Date.now()-t0,bytes:0,raw:entry.raw,wire:entry.wire.length};record.push(row);
  setTimeout(()=>{if(res.destroyed)return;res.writeHead(200,headers);active.push({res,body:entry.wire,offset:0,row});},latency);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const context=await browser.newContext({locale:'zh-CN',serviceWorkers:'block'});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 const external=[];page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))external.push(r.url());if(r.method()!=='GET')external.push(r.method());});
 await page.addInitScript(fast=>{Object.defineProperty(navigator,'connection',{value:{effectiveType:fast?'4g':'3g',downlink:fast?20:2,saveData:false},configurable:true});},process.env.ITI_AI_FAST_HINT==='1');
 try{
  await page.goto(origin);await page.locator('#video').setInputFiles(fixture);
  const quick=version==="candidate"&&process.env.ITI_AI_QUICK==="1", near=process.env.ITI_AI_NEAR_ASPECT==="1";
  const data=await page.evaluate(async ({quick,near})=>{
   const M=await import('/vendor/mediabunny-1.66.8.js'),file=document.querySelector('#video').files[0],t=performance.now(),phases=[];let firstScan=null;
   const geo={sw:1080,sh:1920,w:near?1082:1600,h:near?1920:1000,margins:near?[0,0,0,0]:[.06,.10,.10,.15]};
   const r=await VideoSmart.scan(file,M,{maxSamples:3,composition:quick?geo:null,progress:p=>{
    const ms=Math.round(performance.now()-t);
    if(p.stage==='models'){if(phases.length<500)phases.push({ms,done:p.done,total:p.total,text:p.text});}
    if(p.stage==='scan'&&firstScan===null)firstScan=ms;
   }});
   return {shortCircuit:r.shortCircuit||null,plan:VideoSmart.plan(r,geo.sw,geo.sh,geo.w,geo.h,geo.margins).kind,modelMs:firstScan,completeMs:Math.round(performance.now()-t),engines:r.engines,counts:r.counts,errors:r.errors,frames:r.frames.map(f=>({faceOK:f.faceOK,objectOK:f.objectOK,ocrOK:f.ocrOK})),phases};
  },{quick,near});
  if(quick&&data.shortCircuit){assert.equal(data.plan,'protect');assert.ok(data.engines.face&&data.engines.object&&!data.engines.ocr);assert.ok(data.frames.every(f=>f.faceOK&&f.objectOK&&!f.ocrOK));}else{
  assert.ok(data.engines.face&&data.engines.object&&data.engines.ocr,version+' requires all three actual engines: '+JSON.stringify(data.errors));
  assert.ok(data.counts.text>0&&data.frames.every(f=>f.faceOK&&f.objectOK&&f.ocrOK),version+' real Chinese OCR and vision required');}
  assert.equal(external.length,0,'No external requests or posts');
  assert.equal(errors.length,0,'No uncaught page errors');
  const langs=Object.fromEntries(['chi_sim','eng'].map(c=>[c,record.filter(r=>r.p.endsWith('/'+c+'.traineddata.gz')).length]));
  if(version==='candidate')assert.deepEqual(langs,data.shortCircuit?{chi_sim:0,eng:0}:{chi_sim:1,eng:1},'No repeated OCR language transfer');
  const sum=record.reduce((a,r)=>a+r.bytes,0);
  return {version,cacheMode,shortCircuit:data.shortCircuit,plan:data.plan,limitBps:limit*8,latencyMs:latency,modelMs:data.modelMs,completeMs:data.completeMs,wireBytes:sum,wireRequests:record.length,langs,engines:data.engines,counts:data.counts,frames:data.frames,progressSamples:data.phases.filter((p,i)=>i===0||i===data.phases.length-1||i%8===0),records:record};
 }finally{await context.close();clearInterval(timer);await new Promise(r=>server.close(r));}
}
(async()=>{
 const browser=await chromium.launch({...(process.env.ITI_BROWSER_PATH?{executablePath:process.env.ITI_BROWSER_PATH}:{channel:'chrome'}),headless:true,args:['--disable-background-timer-throttling']});
 try{const result=await Promise.all([run(browser,'baseline',process.env.ITI_AI_CACHE_MODE||'no-store'),run(browser,'candidate',process.env.ITI_AI_CACHE_MODE||'no-store')]);console.log(JSON.stringify(result,null,2));}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
