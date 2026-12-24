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
  const timer=setTimeout(()=>{s.remove();ocrScript=null;reject(Error("OCR资源加载超时"));},60000);
  s.onload=()=>{clearTimeout(timer);if(window.Tesseract)resolve(window.Tesseract);else{ocrScript=null;reject(Error("OCR引擎不可用"));}};
  s.onerror=()=>{clearTimeout(timer);s.remove();ocrScript=null;reject(Error("OCR资源加载失败"));};document.head.append(s);
 });
 return ocrScript;
}
function connectWorker(){
 const worker=new Worker(BASE+"vision-worker.js");let seq=0,closed=false;const pending=new Map();
 function close(reason=Error("检测已停止")){if(closed)return;closed=true;worker.terminate();for(const p of pending.values()){clearTimeout(p.timer);p.reject(reason);}pending.clear();}
 worker.onmessage=e=>{const p=pending.get(e.data?.id);if(!p)return;pending.delete(e.data.id);clearTimeout(p.timer);e.data.error?p.reject(Error(e.data.error)):p.resolve(e.data.result);};
 worker.onerror=e=>close(Error("本地视觉引擎无法运行："+(e.message||"请使用新版Chrome或Edge")));
 function call(type,bitmap,timeout=60000){
  if(closed){bitmap?.close();return Promise.reject(Error("视觉引擎不可用"));}
  return new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>close(Error("视觉分析超时")),timeout);pending.set(id,{resolve,reject,timer});try{worker.postMessage({id,type,bitmap},bitmap?[bitmap]:[]);}catch(e){pending.delete(id);clearTimeout(timer);bitmap?.close();reject(e);}});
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
async function scan(file,M,{duration,progress=()=>{},job={},maxSamples=24}={}){
 let client=null,ocr=null,input=null,vision={face:false,object:false,errors:[]},ocrReady=false,frames=[],cancelled=false;
 job.cancel=()=>{cancelled=true;client?.close();ocr?.terminate().catch(()=>{});input?.dispose();};
 const check=()=>{if(cancelled)throw Error("AI分析已取消");};
 try{
  progress({stage:"models",done:0,total:0,text:"首次加载本地视觉及中英文OCR模型（仅下载模型，不上传视频）"});
  const visionLoad=(async()=>{try{client=connectWorker();vision=await client.call("init",null,90000);}catch(e){vision.errors=[e.message];client?.close();client=null;}})();
  const ocrLoad=(async()=>{try{const T=await loadOCR();check();const creating=T.createWorker(["chi_sim","eng"],1,{workerPath:location.origin+BASE+"tesseract/worker.min.js",corePath:location.origin+BASE+"tesseract/core",langPath:location.origin+BASE+"tesseract/lang",workerBlobURL:false,gzip:true,cacheMethod:"none",logger:()=>{},errorHandler:()=>{}});
    creating.then(w=>{if(cancelled||!ocrReady&&ocr===null&&job.ocrAbandoned)w.terminate().catch(()=>{});}).catch(()=>{});
    ocr=await deadline(creating,120000,"OCR初始化");if(cancelled){await ocr.terminate();check();}ocrReady=true;
   }catch(e){job.ocrAbandoned=true;ocrReady=false;if(!cancelled)vision.errors.push("OCR："+e.message);}})();
  await Promise.all([visionLoad,ocrLoad]);check();
  if(!vision.face&&!vision.object&&!ocrReady)throw Error("本地AI引擎初始化失败；保留普通模式。"+vision.errors.join("；"));
  input=new M.Input({source:new M.BlobSource(file),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
  const track=await input.getPrimaryVideoTrack();if(!track)throw Error("未找到视频轨");
  duration=duration||await input.computeDuration();
  const sink=new M.VideoSampleSink(track),sampleTimes=times(duration,maxSamples);
  for(let i=0;i<sampleTimes.length;i++){
   check();const t=sampleTimes[i];progress({stage:"scan",done:i,total:sampleTimes.length,text:"分析关键帧 "+(i+1)+"/"+sampleTimes.length+" · "+t.toFixed(1)+"秒"});
   let sample=null;
   try{
    sample=await sink.getSample(t);check();if(!sample)throw Error("无法解码采样帧");
    const sw=sample.displayWidth,sh=sample.displayHeight,scale=Math.min(1,960/Math.max(sw,sh));
    const c=document.createElement("canvas");c.width=Math.max(2,Math.round(sw*scale));c.height=Math.max(2,Math.round(sh*scale));sample.draw(c.getContext("2d",{alpha:false}),0,0,c.width,c.height);sample.close();sample=null;
    const visualPromise=(async()=>{if(!client)return {boxes:[],faceOK:false,objectOK:false};try{return await client.call("detect",await createImageBitmap(c),20000);}catch(e){client?.close();client=null;return {boxes:[],faceOK:false,objectOK:false};}})();
    const ocrPromise=(async()=>{if(!ocrReady)return {boxes:[],ocrOK:false};try{const out=await deadline(ocr.recognize(c,{}, {blocks:true,text:false}),30000,"文字检测");return {ocrOK:true,boxes:normalizeOCR(out.data,c.width,c.height)};}catch(e){ocrReady=false;ocr?.terminate().catch(()=>{});return {boxes:[],ocrOK:false};}})();
    const [v,o]=await Promise.all([visualPromise,ocrPromise]);check();frames.push({t,boxes:[...v.boxes,...o.boxes],faceOK:v.faceOK,objectOK:v.objectOK,ocrOK:o.ocrOK});
   }catch(e){check();frames.push({t,boxes:[],faceOK:false,objectOK:false,ocrOK:false,error:e.message});}
   finally{sample?.close();}
   await new Promise(r=>setTimeout(r,0));
  }
  const count=k=>frames.reduce((n,f)=>n+f.boxes.filter(b=>b.kind===k).length,0);
  const result={duration,frames,engines:{face:vision.face,object:vision.object,ocr:ocrReady},errors:vision.errors,counts:{face:count("face"),object:count("object"),text:count("text")},decoded:frames.filter(f=>!f.error).length};
  progress({stage:"done",done:frames.length,total:frames.length,text:"分析完成"});return result;
 }finally{client?.close();if(ocr)ocr.terminate().catch(()=>{});input?.dispose();job.cancel=null;}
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
 const a=sw/sh,d=w/h,cw=Math.min(1,d/a),ch=Math.min(1,a/d);
 if(cw>.999&&ch>.999)return fallback("原比例与目标一致，无需AI裁切，可以保留完整画面。");
 const [left,top,right,bottom]=margins,fs=scanResult.frames;
 if(!scanResult.engines.face||!scanResult.engines.object||!scanResult.engines.ocr||fs.some(f=>!f.faceOK||!f.objectOK||!f.ocrOK))return fallback("部分模型或关键帧检测失败，自动使用完整画面补边。");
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
