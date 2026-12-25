const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),qa=path.resolve(root,"..","video-ratio-ai-qa");
const {chromium}=require(path.resolve(root,"..","node_modules","playwright-core"));
const mime={".js":"text/javascript",".mjs":"text/javascript",".wasm":"application/wasm",".tflite":"application/octet-stream",".gz":"application/octet-stream"};
const mainCsp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' blob: data:; connect-src 'self'; worker-src 'self'; object-src 'none'";
const workerCsp="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'self'; img-src 'self' data: blob:; object-src 'none'";
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://127.0.0.1").pathname;
 if(u==="/"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":mainCsp});return res.end('<!doctype html><meta charset=utf-8><script src="/js/video-smart.js"></script><input id="video" type="file">');}
 if(!/^\/(?:js\/video-smart\.js|vendor\/mediabunny-1\.66\.8\.js|vendor\/video-ai\/[\w./-]+)$/.test(u)||u.includes(".."))return res.writeHead(404).end();
 const f=path.resolve(root,u.slice(1));if(!f.startsWith(root+path.sep))return res.writeHead(404).end();
 fs.readFile(f,(e,b)=>{if(e)return res.writeHead(404).end();res.writeHead(200,{"Content-Type":mime[path.extname(f)]||"application/octet-stream","Content-Security-Policy":u==="/vendor/video-ai/vision-worker.js"?workerCsp.replace("connect-src 'self'","connect-src 'self' blob:"):u.startsWith("/vendor/video-ai/")?workerCsp:mainCsp});res.end(b);});
});
(async()=>{
 await new Promise(r=>server.listen(4404,"127.0.0.1",r));
 const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-timer-throttling"]});
 try{
  const page=await browser.newPage({locale:"zh-CN",viewport:{width:1280,height:800}});page.setDefaultTimeout(200000);
  const unexpected=[],bad=[];
  await page.route("**/*",r=>{const u=r.request().url();if(!u.startsWith("http://127.0.0.1:4404/")&&!u.startsWith("blob:")&&!u.startsWith("data:")){unexpected.push(u);return r.abort()}if(r.request().method()!=="GET")bad.push(r.request().method()+" "+u);return r.continue()});
  page.on("console",m=>{if(m.type()==="error"||m.type()==="warning"||m.text().startsWith("QA"))console.log("BROWSER",m.type(),m.text().slice(0,500));});
  page.on("pageerror",e=>console.log("PAGE ERROR",e.message));
  page.on("requestfailed",r=>console.log("REQUEST FAILED",r.url(),r.failure()?.errorText));
  page.on("response",r=>{if(r.status()>=400)console.log("HTTP",r.status(),r.url())});
  await page.goto("http://127.0.0.1:4404/");
  const sample=path.resolve(root,"..","video-ratio-qa","private-original-test.mp4");assert.ok(fs.existsSync(sample),"Private authorized source fixture missing");
  await page.locator("#video").setInputFiles(sample);
  const result=await page.evaluate(async()=>{
   const M=await import("/vendor/mediabunny-1.66.8.js");
   const file=document.querySelector("#video").files[0],start=performance.now();
   const r=await VideoSmart.scan(file,M,{maxSamples:3,progress:p=>console.log("QA",p.text)});
   const i=new M.Input({source:new M.BlobSource(file),formats:[M.MP4]});const track=await i.getPrimaryVideoTrack();const w=await track.getDisplayWidth(),h=await track.getDisplayHeight();i.dispose();
   const plan=VideoSmart.plan(r,w,h,1920,1080,[.06,.1,.1,.15]);
   return {seconds:Math.round((performance.now()-start)/1000),engines:r.engines,errors:r.errors,counts:r.counts,frames:r.frames.map(f=>({t:f.t,faceOK:f.faceOK,objectOK:f.objectOK,ocrOK:f.ocrOK,boxes:f.boxes.map(b=>({kind:b.kind,x:b.x,y:b.y,r:b.r,b:b.b,score:b.score}))})),plan};
  });
  console.log(JSON.stringify(result,null,2));fs.writeFileSync(path.join(qa,"model-results.json"),JSON.stringify(result,null,2));
  assert.ok(result.engines.face&&result.engines.object&&result.engines.ocr,"All three local models initialized");
  assert.ok(result.counts.text>0,"Real Chinese lesson OCR detects text boxes");
  assert.ok(result.frames.every(f=>f.faceOK&&f.objectOK&&f.ocrOK),"All actual frames analyzed");
  assert.equal(unexpected.length,0,"No external model or video requests");assert.equal(bad.length,0,"No video upload");
  console.log("AI MODEL VERIFIED");
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
