/* IT智汇：本地AI关键帧分析与保守裁切规划。无API、无视频或文本上传。 */
window.VideoSmart=(()=>{
"use strict";
const BASE="/vendor/video-ai/";
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
let ocrScript=null;
function loadOCR(){
 if(window.Tesseract)return Promise.resolve(window.Tesseract);
 if(!ocrScript)ocrScript=new Promise((resolve,reject)=>{
  const s=document.createElement("script");s.src=BASE+"tesseract/tesseract.min.js";
  const timer=setTimeout(()=>{s.remove();ocrScript=null;reject(Error("OCR资源加载超时"));},120000);
  s.onload=()=>{clearTimeout(timer);if(window.Tesseract)resolve(window.Tesseract);else{ocrScript=null;reject(Error("OCR引擎不可用"));}};
  s.onerror=()=>{clearTimeout(timer);s.remove();ocrScript=null;reject(Error("OCR资源加载失败"));};document.head.append(s);
 });
 return ocrScript;
}
function connectWorker(){
 const worker=new Worker(BASE+"vision-worker.js?v=4");let seq=0,closed=false;const pending=new Map();
 function close(reason=Error("检测已停止")){if(closed)return;closed=true;worker.terminate();for(const p of pending.values()){clearTimeout(p.timer);p.reject(reason);}pending.clear();}
 worker.onmessage=e=>{const p=pending.get(e.data?.id);if(!p)return;if(e.data.progress){p.onProgress?.(e.data.progress);return;}pending.delete(e.data.id);clearTimeout(p.timer);e.data.error?p.reject(Error(e.data.error)):p.resolve(e.data.result);};
 worker.onerror=e=>close(Error("本地视觉引擎无法运行："+(e.message||"请使用新版Chrome或Edge")));
 function call(type,bitmap,timeout=60000,onProgress){
  if(closed){bitmap?.close();return Promise.reject(Error("视觉引擎不可用"));}
  return new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>close(Error(type==="init"?"视觉模型加载或初始化超过时限":"视觉分析超时")),timeout);pending.set(id,{resolve,reject,timer,onProgress});try{worker.postMessage({id,type,bitmap},bitmap?[bitmap]:[]);}catch(e){pending.delete(id);clearTimeout(timer);bitmap?.close();reject(e);}});
 }
 return {call,close};
}
function deadline(p,ms,label){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+"超时")),ms);})]).finally(()=>clearTimeout(timer));}
function normalizeOCR(data,w,h){
 const result=[];for(const block of data.blocks||[])for(const para of block.paragraphs||[])for(const line of para.lines||[]){
  const words=(line.words||[]).filter(word=>word.text?.trim()&&Number(word.confidence)>=30);
  const b=line.bbox;
  if(!b||!words.length||String(line.text||words.map(a=>a.text).join("")).trim().length<1)continue;
  const x=clamp(b.x0/w),y=clamp(b.y0/h),r=clamp(b.x1/w),bot=clamp(b.y1/h);
  if(r-x<.008||bot-y<.008)continue;
  result.push({kind:"text",label:"文字",x,y,r,b:bot,score:clamp(Number(line.confidence||50)/100)});
 }
 return result;
}
function times(duration,limit=24){
 const n=Math.max(3,Math.min(limit,Math.ceil(duration/2.5)+1)),first=Math.min(.15,duration*.08),last=Math.max(first,duration-Math.min(.15,duration*.08));
 return Array.from({length:n},(_,i)=>first+(last-first)*i/(n-1));
}
async function scan(file,M,{duration,progress=()=>{},job={},maxSamples=24,composition=null}={}){
 let client=null,ocr=null,input=null,vision={face:false,object:false,errors:[]},ocrReady=false,frames=[],cancelled=false;
 const controller=new AbortController(),ocrErrors=[];
 const state={vision:"等待",ocr:"等待"},packed=typeof DecompressionStream==="function";
 // Progress counts verified resource bytes consumed, not wire bytes (HTTP compression/cache may reduce traffic).
 const resources={vision:{"视觉运行库":packed?2913102:9574032,"人脸模型":packed?198779:229746,"主体模型":packed?3390778:4602795},ocr:{"OCR工作线程":111308,"OCR运行库":3954569,"中文文字模型":1730158,"英文文字模型":1977247}};
 const quick=!!composition;let needsOCR=!quick,shortCircuit=null;
 const got={vision:{},ocr:{}},mb=n=>(n/1048576).toFixed(1);
 function update(k,v,p){
  if(cancelled)return;state[k]=v;
  if(p?.resources)resources[k]=p.resources;
  if(p?.label&&p.total){resources[k][p.label]=p.total;got[k][p.label]=Math.min(p.total,Math.max(0,p.loaded||0));}
  let done=0,total=0;for(const engine of (needsOCR?["vision","ocr"]:["vision"]))for(const [name,size] of Object.entries(resources[engine])){total+=size;done+=Math.min(size,got[engine][name]||0);}
  progress({stage:"models",done,total,text:(needsOCR?"模型资源 ":"第一步 · 人物和主体模型 ")+mb(done)+" / "+mb(total)+" MiB（缓存或网络读取，非实际流量） · 视觉："+state.vision+"；文字："+state.ocr+"。仅处理本地视频，可随时取消或切换安全补边。"});
 }
 job.cancel=()=>{cancelled=true;controller.abort();client?.close();ocr?.terminate().catch(()=>{});input?.dispose();};
 const check=()=>{if(cancelled)throw Error("AI分析已取消");};
 try{
  update("vision","准备下载");
  // Favor a single model stream on measured slow/unknown networks. High-bandwidth devices retain parallel init.
  const net=navigator.connection,parallel=net?.effectiveType==="4g"&&Number(net.downlink)>=4&&!net.saveData;
  const visionLoad=async()=>{
   try{update("vision","连接视觉引擎");client=connectWorker();vision=await client.call("init",null,1800000,p=>update("vision",p.text,p));update("vision",vision.face||vision.object?"已就绪（"+(vision.face?"人脸":"")+(vision.object?" 主体":"")+"）":"不可用");}
   catch(e){vision.errors.push(String(e.message||e));client?.close();client=null;update("vision","未就绪："+String(e.message||e));}
  };
  const ocrLoad=async()=>{
   let abandon=false,creating=null;
   try{
    update("ocr","连接OCR引擎");
    const [T,{fetchAsset}]=await Promise.all([loadOCR(),import(BASE+"resource-loader.js?v=4")]);check();
    // SIMD feature probe from GoogleChromeLabs/wasm-feature-detect (Apache-2.0-compatible published test).
    let simd=false;try{simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,9,1,7,0,65,0,253,15,26,11]));}catch(_){}
    const core=BASE+"tesseract/core/tesseract-core-"+(simd?"simd-":"")+"lstm.wasm.js";
    const workerPath=BASE+"tesseract/worker-local.min.js?v=ocr-data-1";
    const warm=[{path:workerPath,label:"OCR工作线程",total:111308},{path:core,label:"OCR运行库",total:simd?3954569:3954181},{path:BASE+"tesseract/lang/chi_sim.traineddata.gz",label:"中文文字模型",total:1730158,code:"chi_sim",sha:"0f8af8263d6cf49e0a6412ff486295b0167f1e5cfc86c84564b00fe744246bc3"},{path:BASE+"tesseract/lang/eng.traineddata.gz",label:"英文文字模型",total:1977247,code:"eng",sha:"a067abf9165de9014fb7a16ce168bbb0b275732596148cddeb8030344f8a9eeb"}];
    // Warm worker/core script HTTP cache (no persistent application DB). Pass language bytes directly
    // to the pinned Apache-licensed local worker so cache-miss browsers cannot download them twice.
    const langs=[];
    const readOne=async item=>{resources.ocr[item.label]=item.total;check();const data=await fetchAsset(item.path,{...item,keep:!!item.code,signal:controller.signal,progress:p=>update("ocr",p.text,p)});if(item.code){const sha=[...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(b=>b.toString(16).padStart(2,"0")).join("");if(sha!==item.sha)throw Error(item.label+"完整性校验失败");return {code:item.code,data};}};
    // Two reads cover TTFB gaps without opening all large streams at once.
    for(let i=0;i<warm.length;i+=2){const pair=await Promise.all(warm.slice(i,i+2).map(readOne));langs.push(...pair.filter(Boolean));}
    check();update("ocr","主要资源已读取，正在启动OCR（可能补读运行库）");
    let rejectInit;
    const failed=new Promise((_,reject)=>{rejectInit=reject;});
    creating=T.createWorker(langs,1,{workerPath:location.origin+workerPath,corePath:location.origin+core,langPath:location.origin+BASE+"tesseract/lang",workerBlobURL:false,gzip:true,cacheMethod:"none",
      logger:p=>{if(!ocrReady)update("ocr",p.status==="loading tesseract core"?"运行库初始化":p.status==="loading language traineddata"?"文字模型准备 "+Math.round(p.progress*100)+"%":p.status==="initializing api"?"OCR初始化":"本地初始化中");},
      errorHandler:e=>{rejectInit(Error(String(e?.message||e||"OCR线程异常")));}});
    creating.then(w=>{if(cancelled||abandon)w.terminate().catch(()=>{});}).catch(()=>{});
    ocr=await deadline(Promise.race([creating,failed]),300000,"OCR本地初始化");if(cancelled){await ocr.terminate();check();}ocrReady=true;update("ocr","已就绪");
   }catch(e){abandon=true;ocrReady=false;if(!cancelled){ocrErrors.push("OCR："+String(e.message||e));update("ocr","未就绪："+String(e.message||e));}}
  };
  if(quick){update("ocr","仅在视觉判断仍可能裁切时读取");await visionLoad();}
  else if(parallel)await Promise.all([visionLoad(),ocrLoad()]);
  else {update("ocr","等待视觉模型（分阶段准备）");await visionLoad();check();await ocrLoad();}
  check();
  if(!quick&&!vision.face&&!vision.object&&!ocrReady)throw Error("本地AI引擎初始化失败；保留普通模式。"+[...vision.errors,...ocrErrors].join("；"));
  input=new M.Input({source:new M.BlobSource(file),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
  const track=await input.getPrimaryVideoTrack();if(!track)throw Error("未找到视频轨");
  duration=duration||await input.computeDuration();
  const sink=new M.VideoSampleSink(track),sampleTimes=times(duration,maxSamples);
  const readFrames=async(phase)=>{
  for(let i=0;i<sampleTimes.length;i++){
   check();const t=sampleTimes[i];progress({stage:"scan",done:i,total:sampleTimes.length,text:(phase==="text"?"检查文字安全区 ":phase==="vision"?"检查人物和主体 ":"分析关键帧 ")+(i+1)+"/"+sampleTimes.length+" · "+t.toFixed(1)+"秒"});
   let sample=null;
   try{
    sample=await sink.getSample(t);check();if(!sample)throw Error("无法解码采样帧");
    const sw=sample.displayWidth,sh=sample.displayHeight,scale=Math.min(1,960/Math.max(sw,sh));
    const c=document.createElement("canvas");c.width=Math.max(2,Math.round(sw*scale));c.height=Math.max(2,Math.round(sh*scale));sample.draw(c.getContext("2d",{alpha:false}),0,0,c.width,c.height);sample.close();sample=null;
    const visualPromise=(async()=>{if(phase==="text"){const prev=frames[i];return {boxes:prev.boxes,faceOK:prev.faceOK,objectOK:prev.objectOK};}if(!client)return {boxes:[],faceOK:false,objectOK:false};try{return await client.call("detect",await createImageBitmap(c),20000);}catch(e){client?.close();client=null;return {boxes:[],faceOK:false,objectOK:false};}})();
    const ocrPromise=(async()=>{if(!ocrReady)return {boxes:[],ocrOK:false};try{const out=await deadline(ocr.recognize(c,{}, {blocks:true,text:false}),30000,"文字检测");return {ocrOK:true,boxes:normalizeOCR(out.data,c.width,c.height)};}catch(e){ocrReady=false;ocr?.terminate().catch(()=>{});return {boxes:[],ocrOK:false};}})();
    const [v,o]=await Promise.all([visualPromise,ocrPromise]);check();frames[i]={t,boxes:[...v.boxes,...o.boxes],faceOK:v.faceOK,objectOK:v.objectOK,ocrOK:o.ocrOK};
   }catch(e){check();frames[i]={t,boxes:[],faceOK:false,objectOK:false,ocrOK:false,error:e.message};}
   finally{sample?.close();}
   if(phase==="vision"){
    const f=frames[i];
    if(!f.faceOK||!f.objectOK){shortCircuit="有关键帧未能可靠完成人脸和主体检测";break;}
    if(!f.boxes.length){shortCircuit="这处关键帧没有检测到可放心跟随的主体";break;}
    const g=composition,probe=geometryPlan(frames,g.sw,g.sh,g.w,g.h,g.margins);
    // Adding OCR boxes can only shrink the allowed crop range. A geometric impossibility
    // found in a prefix cannot be fixed by later frames. Never authorise crop from this pass.
    if(probe.kind!=="crop"){shortCircuit="已检测到的人脸或主体无法在目标安全区内完整保留";break;}
   }
   await new Promise(r=>setTimeout(r,0));
  }};
  if(quick){
   await readFrames("vision");check();
   if(!shortCircuit){needsOCR=true;await ocrLoad();check();if(ocrReady)await readFrames("text");}
  }else await readFrames("full");
  const count=k=>frames.reduce((n,f)=>n+f.boxes.filter(b=>b.kind===k).length,0);
  const result={duration,frames,shortCircuit,checkedTarget:shortCircuit?{w:composition.w,h:composition.h,margins:composition.margins.slice()}:null,engines:{face:vision.face,object:vision.object,ocr:ocrReady},errors:[...vision.errors,...ocrErrors],counts:{face:count("face"),object:count("object"),text:count("text")},decoded:frames.filter(f=>!f.error).length};
  progress({stage:"done",done:frames.length,total:frames.length,text:"分析完成"});return result;
 }finally{controller.abort();client?.close();if(ocr)ocr.terminate().catch(()=>{});input?.dispose();job.cancel=null;}
}
function union(boxes){
 if(!boxes.length)return null;
 const b={x:1,y:1,r:0,b:0};
 for(const q of boxes){
  // Face-only hits are expanded conservatively. Object and text get margin for model uncertainty.
  const dx=q.kind==="face"?Math.max(.045,(q.r-q.x)*.55):.025;
  const dy=q.kind==="face"?Math.max(.085,(q.b-q.y)*.8):.025;
  b.x=Math.min(b.x,clamp(q.x-dx));b.y=Math.min(b.y,clamp(q.y-dy));b.r=Math.max(b.r,clamp(q.r+dx));b.b=Math.max(b.b,clamp(q.b+dy));
 }return b;
}
function plan(scanResult,sw,sh,w,h,margins){
 const fallback=reason=>({kind:"protect",reason,positions:[]});
 if(!scanResult?.frames?.length||!sw||!sh)return fallback("请先分析视频。");
 const a=sw/sh,d=w/h;
 if(Math.min(a/d,d/a)>.999)return fallback("原比例与目标一致，无需AI裁切，可以保留完整画面。");
 if(scanResult.shortCircuit){
  const g=scanResult.checkedTarget;
  if(!g||Math.abs(g.w/g.h-w/h)>1e-8||g.margins.some((n,i)=>Math.abs(n-margins[i])>1e-8))return fallback("目标比例或安全区已改变，请重新判断。未复查前保留完整画面。");
  return fallback(scanResult.shortCircuit+"；保留完整画面。未运行文字识别。");
 }
 const fs=scanResult.frames;
 if(!scanResult.engines.face||!scanResult.engines.object||!scanResult.engines.ocr||fs.some(f=>!f.faceOK||!f.objectOK||!f.ocrOK))return fallback("部分模型或关键帧检测失败，自动使用完整画面补边。");
 return geometryPlan(fs,sw,sh,w,h,margins);
}
function geometryPlan(fs,sw,sh,w,h,margins){
 const fallback=reason=>({kind:"protect",reason,positions:[]});
 const a=sw/sh,d=w/h,cw=Math.min(1,d/a),ch=Math.min(1,a/d),[left,top,right,bottom]=margins;
 if(fs.some(f=>!f.boxes.some(b=>b.kind!=="text")))return fallback("至少一处关键帧未可靠检测到主体，完整保留画面更安全。");
 const ranges=fs.map(f=>{
  const b=union(f.boxes);
  const lx=Math.max(0,b.r-cw*(1-right)),hx=Math.min(1-cw,b.x-cw*left),ly=Math.max(0,b.b-ch*(1-bottom)),hy=Math.min(1-ch,b.y-ch*top);
  return {t:f.t,lx,hx,ly,hy,cx:(b.x+b.r-cw)/2,cy:(b.y+b.b-ch)/2};
 });
 if(ranges.some(k=>k.lx>k.hx+1e-7||k.ly>k.hy+1e-7))return fallback("人物、字幕或文字范围无法同时放入目标安全区，自动完整保留。");
 const positions=[];
 for(let i=0;i<ranges.length;i++){
  const n=ranges.slice(Math.max(0,i-1),Math.min(ranges.length,i+2)),k=ranges[i],lx=Math.max(...n.map(q=>q.lx)),hx=Math.min(...n.map(q=>q.hx)),ly=Math.max(...n.map(q=>q.ly)),hy=Math.min(...n.map(q=>q.hy));
  if(lx>hx+1e-7||ly>hy+1e-7)return fallback("主体移动范围过大，无法平滑跟随同时保护已检测内容，自动完整保留。");
  const prev=positions.at(-1),sx=clamp(prev?.sx*.65+k.cx*.35||k.cx,lx,hx),sy=clamp(prev?.sy*.65+k.cy*.35||k.cy,ly,hy);
  positions.push({t:k.t,sx,sy,x:cw<.999?sx/(1-cw):.5,y:ch<.999?sy/(1-ch):.5});
 }
 return {kind:"crop",reason:"已抽样关键帧的主体与文字可放入建议安全区；开启跟随裁切后仍须逐段预览。",positions};
}
function position(p,t){
 const f=p?.positions;if(!f?.length)return {x:.5,y:.5};
 if(t<=f[0].t)return f[0];if(t>=f.at(-1).t)return f.at(-1);
 let i=1;while(i<f.length&&f[i].t<t)i++;
 const a=f[i-1],b=f[i],u=clamp((t-a.t)/Math.max(.001,b.t-a.t));
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};
}
function nearest(r,t){if(!r?.frames?.length)return null;return r.frames.reduce((a,b)=>Math.abs(a.t-t)<=Math.abs(b.t-t)?a:b);}
return {scan,plan,position,nearest,times,union};
})();
