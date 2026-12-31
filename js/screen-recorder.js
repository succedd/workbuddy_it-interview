/* Isolated, local recording. Native screen permission is requested only from a user click. */
(()=>{
"use strict";
const $=id=>document.getElementById("sr-"+id),video=$("preview"),source=$("source"),fmt=$("format"),warning=$("warnings");
const settings=["quality","fps","format","system","mic","region","countdown","limit","custom"].map($);
const buttons=["start","cancel","pause","resume","stop","download"];
const cap={warn:256*1024*1024,stop:512*1024*1024,queue:64*1024*1024};
const rates={720:2500000,1080:4500000,native:8000000}, F=window.RecorderFormat;
let phase="idle",active=null,result=null,staged=null,choosingFile=false,generation=0,unloadBound=false,segment=0;
let trimUI=null,trimAbort=null,trimResult=null,trimRequest=null;
const unsupported=!window.isSecureContext?"录屏需要 HTTPS 安全网页。":!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder?"当前浏览器不支持网页录屏。建议在电脑端使用 Chrome / Edge / Firefox，手机可使用系统录屏。":"";
const types=unsupported?{}:F.choices();
window.ITITheme?.bind();
fmt.replaceChildren();fmt.add(new Option(types.h264?"自动（优先兼容MP4）":types.webm?"自动（推荐 WebM）":"自动（浏览器原生）","auto"));
if(types.h264)fmt.add(new Option("MP4 · H.264/AAC 候选","h264"));
if(types.webm)fmt.add(new Option("WebM · 浏览器原生","webm"));
if(types.mp4)fmt.add(new Option("MP4 · 其他原生编码","mp4"));
$("format-note").textContent=types.h264?"优先尝试 H.264/AAC，保存后核对实际编码。":types.mp4?"本机未确认 H.264/AAC 原生支持。其他 MP4 编码不等于通用兼容 MP4。":"按浏览器实际支持保存，不把 WebM 改名为 MP4。";
$("support").textContent=unsupported||"权限只在点击开始时申请。资料不上传，录制仅在当前页面或已选本机文件中处理。";
if(unsupported)$("support").classList.add("sr-warning");
function text(t){$("status").textContent=t;}
function warn(t){if(!t)return;warning.hidden=false;warning.textContent=warning.textContent?warning.textContent+"\n"+t:t;}
function clearWarnings(){warning.hidden=true;warning.textContent="";}
function isBusy(){return ["asking","selecting","countdown","recording","paused","stopping"].includes(phase);}
function leave(e){e.preventDefault();e.returnValue="";}
function needsLeave(){return isBusy()||!!(result&&!result.downloaded)||!!trimUI||!!(trimResult&&!trimResult.downloaded);}
function handleUnload(){let n=needsLeave();if(n===unloadBound)return;unloadBound=n;window[n?"addEventListener":"removeEventListener"]("beforeunload",leave);}
// This page stays isolated: no capture permission or media state is copied
// into the main app. Restore only an exact adjacent same-origin history entry.
const exitNotice=$("exit-note");let exitTimer=0,exitSeq=0;
function clearExit(){++exitSeq;clearTimeout(exitTimer);exitNotice.hidden=true;}
function showExit(label){
 const seq=++exitSeq;clearTimeout(exitTimer);
 exitNotice.textContent="正在打开"+label+"…";exitNotice.hidden=false;
 exitTimer=setTimeout(()=>{if(seq===exitSeq)exitNotice.textContent=label+"仍在加载。可以继续使用导航选择其他页面。";},2500);
 return seq;
}
document.addEventListener("click",e=>{
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||needsLeave()||choosingFile||staged)return;
 const a=e.target.closest?.(".sr-nav a[href],.sr-breadcrumb a[href],.sr-footer a[href]");
 if(!a||a.target&&a.target!=="_self"||a.hasAttribute("download"))return;
 const u=new URL(a.href);if(u.origin!==location.origin||!["/","/learn","/tools","/interview","/privacy"].includes(u.pathname)||u.search||u.hash)return;
 const seq=showExit(({"/":"首页","/tools":"工具目录","/interview":"面试页","/learn":"学习页","/privacy":"隐私政策"})[u.pathname]);
 const nav=window.navigation,previous=nav?.currentEntry&&typeof nav.entries==="function"?nav.entries()[nav.currentEntry.index-1]:null;
 if(previous?.url===u.href&&typeof nav.traverseTo==="function"){
  try{const movement=nav.traverseTo(previous.key);e.preventDefault();
   movement.committed.catch(err=>{if(exitSeq===seq&&err?.name!=="AbortError")location.assign(u.href);});
   movement.finished.catch(()=>{});
  }catch(_){/* ordinary link remains available */}
 }
});
window.addEventListener("pageshow",clearExit);window.addEventListener("pagehide",clearExit);
const labels={idle:"准备就绪",asking:"等待授权",selecting:"请选择区域",countdown:"即将开始",recording:"● 正在录制",paused:"已暂停",stopping:"正在收尾",ready:"录制完成"};
function view(next){
 phase=next;$("state").dataset.phase=phase;$("state").textContent=labels[next];
 const shown={idle:["start"],asking:["cancel"],selecting:["cancel"],countdown:["cancel"],recording:["pause","stop"],paused:["resume","stop"],stopping:[],ready:result?.url?["start","download"]:["start"]}[phase];
 for(const id of buttons)$(id).hidden=!shown.includes(id);
 $("start").disabled=!!unsupported||choosingFile;
 if($("test")){$("test").hidden=!(phase==="idle"||phase==="ready")||!!staged;$("test").disabled=!!unsupported||choosingFile}
 $("start").innerHTML=phase==="ready"?"录下一段":'<span class="sr-dot" aria-hidden="true"></span> 开始录制';
 $("trim-open").hidden=phase!=="ready"||!result?.blob;
 if($("ratio"))$("ratio").hidden=phase!=="ready";
 $("control-bar").dataset.busy=String(isBusy());
 for(const el of settings)el.disabled=!!unsupported||isBusy()||choosingFile;
 if(staged)fmt.disabled=true;
 $("pick-file").disabled=!!unsupported||isBusy()||choosingFile||!!staged||!RecorderWriter.supported()||!F.choose(fmt.value,types);
 $("clear-file").hidden=!staged;$("clear-file").disabled=isBusy()||choosingFile;
 $("custom").hidden=$("limit").value!=="custom";
 handleUnload();
}
function size(b){return b===0?"0 MB":b<1024*1024?Math.max(1,Math.round(b/1024))+" KB":(b/1024/1024).toFixed(b<10*1024*1024?1:0)+" MB";}
function time(ms){const sec=Math.max(0,Math.floor(ms/1000)),p=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60];return p.slice(p[0]?0:1).map(v=>String(v).padStart(2,"0")).join(":");}
function elapsed(s){return s.elapsed+(s.since===null?0:performance.now()-s.since);}
function freeze(s){if(s.since!==null){s.elapsed=elapsed(s);s.since=null;}}
const rateSetting=()=>Math.round(rates[$("quality").value]*($("fps").value==="60"?1.4:$("fps").value==="15"?.75:1))+128000;
function limitSeconds(){const v=$("limit").value;if(v==="custom"){const n=Number($("custom").value);if(!Number.isInteger(n)||n<1||n>43200)throw Error("自定义时长请输入 1–43200 的整数秒数。");return n;}return Number(v);}
function estimate(){
 let duration;try{duration=limitSeconds()}catch(_){duration=0;}
 $("estimate").textContent=staged?"本机直写模式，不受内存512 MB分段阈值限制；磁盘剩余空间由系统管理，需停止并完成文件关闭才算保存。":"目标码率约 "+Math.round(rateSetting()*60/8/1024/1024)+" MB / 分钟；内存模式建议分段，约512 MB自动收尾。";
 if(!isBusy())$("remaining").textContent=duration?time(duration*1000):staged?"磁盘空间未知":"约 "+time(cap.stop/rateSetting()*8000);
}
function clock(s){
 const e=elapsed(s);$("timer").textContent=time(e);$("control-clock").textContent=time(e);$("size").textContent=size(s.bytes);
 const byTime=s.limit?Math.max(0,s.limit*1000-e):Infinity;
 const avg=e>2000&&s.bytes>0?s.bytes/e:rateSetting()/8000;
 const byMemory=s.writer?Infinity:Math.max(0,(cap.stop-s.bytes)/avg);
 const left=Math.min(byTime,byMemory);
 $("remaining").textContent=Number.isFinite(left)?(byTime<=byMemory?"":"约 ")+time(left):"磁盘空间未知";
 if(s.limit&&e>=s.limit*1000&&phase==="recording")stop("达到预设录制时间，自动停止");
}
function meterLabel(key,t,value=0){$("meter-"+key).value=Math.max(0,Math.min(1,value));$("label-"+key).textContent=t;}
function idleMeters(){for(const k of ["system","mic"])meterLabel(k,$(k).checked?"授权后检测":"未启用");}
for(const field of settings)field.addEventListener("change",()=>{if(!isBusy()){if(["sr-system","sr-mic"].includes(field.id))idleMeters();estimate();view(phase);}});
function releaseTrim(force=false){
 if(!force&&(trimUI?.busy()||trimResult&&!trimResult.downloaded)&&!confirm("裁剪仍在处理或新片段尚未下载。关闭会放弃当前裁剪，原片仍保留。确定关闭？"))return false;
 trimAbort?.abort();trimAbort=null;trimUI?.dispose();trimUI=null;trimRequest=null;
 $("trim-panel").hidden=true;$("trim-host").replaceChildren();$("trim-result").hidden=true;
 if(trimResult)URL.revokeObjectURL(trimResult.url);trimResult=null;
 $("trim-download").removeAttribute("href");handleUnload();return true;
}
function clearMedia(el){try{el.pause();}catch(_){}el.srcObject=null;el.removeAttribute("src");el.load();}
function clearVideo(){clearMedia(video);clearMedia(source);video.hidden=true;$("placeholder").hidden=false;}
function dropResult(){
 releaseTrim(true);clearVideo();
 if(result?.url)URL.revokeObjectURL(result.url);result=null;
 $("download").removeAttribute("href");$("download").removeAttribute("download");
}
function resetUI(){for(const k of ["timer","control-clock"])$(k).textContent="00:00";$("size").textContent="0 MB";$("details").textContent="录制后显示";idleMeters();estimate();}
function isActive(s){return active===s&&s.generation===generation&&!s.finished;}
function dispose(s){
 clearInterval(s.timer);clearTimeout(s.stopTimer);
 s.abort.abort();try{s.crop?.stop();}catch(_){}
 for(const t of s.tracks){try{if(t.readyState!=="ended")t.stop();}catch(_){}}
 s.tracks.clear();
 if(s.audio){try{if(s.audio.state!=="closed")s.audio.close().catch(()=>{});}catch(_){}s.audio=null;}
 $("region-panel").hidden=true;clearMedia(source);
}
function registerTracks(s,stream){for(const t of stream.getTracks())s.tracks.add(t);if(!isActive(s)){for(const t of stream.getTracks())t.stop();return false;}return true;}
function permissionError(err){const n=err?.name;
 if(["NotAllowedError","AbortError"].includes(n))return "未开始录制：共享已取消或权限未允许。点击开始可重新选择录制范围。";
 if(["NotReadableError","NotFoundError"].includes(n))return "未开始录制：设备画面或权限不可用。请检查系统录屏权限。";
 if(n==="InvalidStateError")return "请保持页面在前台，并重新点击开始。";
 if(["OverconstrainedError","TypeError"].includes(n))return "当前设置不受支持，请改选轻量画质或其他可用格式。";
 return err?.message&&err.message.startsWith("框选")?err.message:"录制未启动，请重试或使用最新版电脑浏览器。";
}
function stamp(){const d=new Date(),two=x=>String(x).padStart(2,"0");return d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+"_"+two(d.getHours())+two(d.getMinutes())+two(d.getSeconds());}
function selectedName(){return "IT智汇录屏_"+stamp()+"_第"+(segment+1)+"段";}
function setFileState(){
 $("file-state").textContent=staged?"已选："+staged.label+"（开始后顺序写入，停止且关闭成功才算保存；下段需重新选文件。）":RecorderWriter.supported()?"未选文件时使用内存模式。长视频建议先选文件、每段结束后保存。":"此浏览器不支持本机直写 API；使用内存分段模式，约512 MB自动停止。";
 estimate();
}
async function chooseFile(){
 if(isBusy()||choosingFile||staged)return;
 const mime=F.choose(fmt.value,types);if(!mime){text("无法确认原生录制格式，暂不支持文件直写；仍可用内存模式。");return;}
 choosingFile=true;view(phase);
 try{
  staged=await RecorderWriter.pick({mime,filename:selectedName()+"."+F.container(mime)});
  text("已选择本机文件，点击开始后才申请共享。");
 }catch(e){text(e?.name==="AbortError"?"已取消本机文件选择，仍可内存录制。":"本机文件不可写，请改选路径或使用内存模式。");}
 finally{choosingFile=false;setFileState();view(phase);}
}
async function clearFile(){const sink=staged;staged=null;if(sink)await sink.abort();setFileState();view(phase);text("已取消直写，后续按内存模式分段录制。");}
$("pick-file").onclick=chooseFile;$("clear-file").onclick=clearFile;
function setupMeter(s,key,track,wanted){
 if(!wanted){meterLabel(key,"未启用");return;}
 if(!track){meterLabel(key,"未收到音轨 / 未授权");return;}
 if(!s.audio||s.audio.state==="closed"){meterLabel(key,"已授权 · 电平不可用");return;}
 try{const node=s.audio.createMediaStreamSource(new MediaStream([track])),an=s.audio.createAnalyser();
  an.fftSize=512;node.connect(an);s.meters.push({key,track,node,an,samples:new Float32Array(an.fftSize)});
  meterLabel(key,"已授权 · 检测中");
 }catch(_){meterLabel(key,"已授权 · 电平不可用");}
}
function updateMeters(s){
 for(const m of s.meters){
  if(m.track.readyState==="ended"){meterLabel(m.key,"已结束");continue;}
  if(m.track.muted){meterLabel(m.key,"音轨静音 / 暂无数据");continue;}
  if(s.audio?.state!=="running"){meterLabel(m.key,"已授权 · 电平不可用");continue;}
  try{m.an.getFloatTimeDomainData(m.samples);let sum=0;for(const v of m.samples)sum+=v*v;const rms=Math.sqrt(sum/m.samples.length);
   const level=Math.max(0,Math.min(1,(20*Math.log10(Math.max(rms,0.00001))+60)/60));
   meterLabel(m.key,rms>.004?"已授权 · 有声音":"已授权 · 暂无声音",level);
  }catch(_){meterLabel(m.key,"已授权 · 电平不可用");}
 }
}
function showStream(track){clearMedia(video);video.controls=false;video.muted=true;video.srcObject=new MediaStream([track]);video.hidden=false;$("placeholder").hidden=true;video.play().catch(()=>{video.controls=true;});}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function prepareSource(s,screen){
 source.muted=true;source.srcObject=new MediaStream([screen]);await source.play();
 for(let i=0;i<100&&isActive(s);i++){if(source.videoWidth&&source.videoHeight)return;await wait(50);}
 if(isActive(s))throw Error("框选录制的预览尚未就绪，可改用全画面录制。");
}
async function doCountdown(s){
 if(!$("countdown").checked)return true;
 view("countdown");for(let i=3;i>0;i--){if(!isActive(s))return false;$("control-clock").textContent=i+" 秒";text("共享已授权，"+i+" 秒后开始录制 · 可切换到演示窗口。");await wait(1000);}return isActive(s);
}
async function start(trial=false){
 if(unsupported||!["idle","ready"].includes(phase)||choosingFile)return;
 if((result&&!result.downloaded||trimResult&&!trimResult.downloaded||trimUI?.busy())&&!confirm("当前原片/裁剪结果尚未保存，录下一段会清除当前预览，确定继续？"))return;
 let limit;try{limit=trial===true?5:limitSeconds();}catch(e){text(e.message);return;}
 dropResult();clearWarnings();resetUI();
 const s={generation:++generation,abort:new AbortController(),tracks:new Set(),meters:[],audio:null,crop:null,chunks:[],bytes:0,since:null,elapsed:0,limit,writer:staged,writeError:null,error:"",reason:"",finished:false,mime:"",trackInfo:"",soundInfo:"",warned:false,presetMime:F.choose(fmt.value,types)};
 staged=null;active=s;view("asking");text("请选择要共享的屏幕、窗口或标签页。");
 const q=$("quality").value,fps=Number($("fps").value),wantsSystem=$("system").checked,wantsMic=$("mic").checked,region=$("region").value==="region";
 const opts={frameRate:{ideal:fps,max:fps}};
 // For region mode, obtain source pixels first, then scale only the selected rectangle.
 if(q!=="native"&&!region){const h=Number(q);opts.width={max:Math.round(h*16/9)};opts.height={max:h};}
 try{
  const displayPromise=navigator.mediaDevices.getDisplayMedia({video:opts,audio:wantsSystem,systemAudio:wantsSystem?"include":"exclude",selfBrowserSurface:"exclude",surfaceSwitching:"include"});
  if((wantsSystem||wantsMic)&&window.AudioContext){try{s.audio=new AudioContext();s.audio.resume().catch(()=>{});}catch(_){}}
  const picked=await displayPromise;if(!registerTracks(s,picked))return;
  const screen=picked.getVideoTracks().find(t=>t.readyState==="live");if(!screen)throw Error("no live video");
  screen.addEventListener("ended",()=>{if(isActive(s)){if(s.rec&&s.rec.state!=="inactive")stop("浏览器已结束共享");else cancel("共享已结束，尚未开始录制。");}},{once:true});
  const systemTrack=wantsSystem?picked.getAudioTracks().find(t=>t.readyState==="live"):null;
  if(wantsSystem&&!systemTrack)warn("共享源未提供系统音轨。可重新选择标签页或勾选共享音频。");
  if(!wantsSystem)for(const t of picked.getAudioTracks())t.stop();
  let micTrack=null;
  if(wantsMic){
   text("屏幕已选，请授权麦克风。");
   try{const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
    if(!registerTracks(s,mic))return;micTrack=mic.getAudioTracks().find(t=>t.readyState==="live")||null;
    if(!micTrack)warn("未检测到可用麦克风，本段不会录入麦克风。");
   }catch(_){if(!isActive(s))return;warn("麦克风未获授权或不可用，本段仅使用已授权声音。");}
  }
  if(!isActive(s))return;if(screen.readyState!=="live"){cancel("共享已结束，尚未开始录制。");return;}
  let audioTrack=systemTrack||micTrack,mixed=false;setupMeter(s,"system",systemTrack,wantsSystem);setupMeter(s,"mic",micTrack,wantsMic);
  if(systemTrack&&micTrack){
   try{
    if(!s.audio)throw Error("mix unavailable");
    await Promise.race([s.audio.resume(),new Promise((_,r)=>setTimeout(()=>r(Error("audio timeout")),1500))]);if(!isActive(s))return;
    if(s.audio.state!=="running")throw Error("audio context suspended");
    const dest=s.audio.createMediaStreamDestination(),a=s.audio.createMediaStreamSource(new MediaStream([systemTrack])),b=s.audio.createMediaStreamSource(new MediaStream([micTrack]));
    a.connect(dest);b.connect(dest);registerTracks(s,dest.stream);audioTrack=dest.stream.getAudioTracks()[0];if(!audioTrack)throw Error("no mix");
    s.nodes=[a,b,dest];mixed=true;
   }catch(_){if(!isActive(s))return;micTrack.stop();micTrack=null;audioTrack=systemTrack;warn("无法混合两路音频。本段保留系统声，不录麦克风。");}
  }
  s.soundInfo=mixed?"系统声 + 麦克风":systemTrack?"系统声":micTrack?"麦克风":"无声音";
  for(const [t,label] of [[systemTrack,"系统声音"],[micTrack,"麦克风"]])if(t&&t.readyState==="live")t.addEventListener("ended",()=>{if(isActive(s)&&["recording","paused"].includes(phase))warn(label+"已中断，后续可能无此路声音。");},{once:true});
  s.timer=setInterval(()=>{if(isActive(s)){updateMeters(s);if(["recording","paused","stopping"].includes(phase))clock(s);}},150);
  showStream(screen);let recordTrack=screen;
  if(region){
   view("selecting");text("请在授权共享画面中拖选区域。下面是独立的框选预览。");
   await prepareSource(s,screen);if(!isActive(s))return;
   $("region-panel").hidden=false;
   const rect=await RecorderRegion.select($("region-panel"),source,screen,{signal:s.abort.signal});
   if(!isActive(s))return;$("region-panel").hidden=true;
   if(!rect.full){
    const h=q==="native"?Infinity:Number(q);
    s.crop=RecorderRegion.capture(source,rect,{fps,maxWidth:h===Infinity?Infinity:Math.round(h*16/9),maxHeight:h});
    recordTrack=s.crop.track;s.tracks.add(recordTrack);showStream(recordTrack);
    warn("区域录制仅编码选框内画面；窗口隐藏、浏览器后台节流或源尺寸改变可能影响取景和帧率。");
   }else{
    // Full-screen fallback still respect selected height after source selection.
    if(q!=="native")try{await screen.applyConstraints({width:{max:Math.round(Number(q)*16/9)},height:{max:Number(q)},frameRate:{max:fps}});}catch(_){}
    clearMedia(source);
   }
  }
  if(!isActive(s))return;
  if(!await doCountdown(s))return;if(!isActive(s)||screen.readyState!=="live")return;
  const stream=new MediaStream(audioTrack?[recordTrack,audioTrack]:[recordTrack]),mime=s.presetMime;
  const options={videoBitsPerSecond:rateSetting()-128000};if(audioTrack)options.audioBitsPerSecond=128000;if(mime)options.mimeType=mime;
  try{s.rec=new MediaRecorder(stream,options);}
  catch(e){if(fmt.value!=="auto"||s.writer){s.error="选定编码无法启动，请改选自动或其他格式后重录。";throw e;}delete options.mimeType;s.rec=new MediaRecorder(stream,options);}
  const rec=s.rec,stat=recordTrack.getSettings?.()||{};
  s.trackInfo=(stat.width&&stat.height?stat.width+"×"+stat.height+" · ":"")+(stat.frameRate?Math.round(stat.frameRate)+" FPS":"实际帧率由浏览器决定");
  s.mime=rec.mimeType||mime||"";
  if(s.writer&&s.mime&&"video/"+F.container(s.mime)!==s.writer.container){s.error="浏览器实际容器与所选本机文件不一致，未开始写入。";throw Error(s.error);}
  $("details").textContent=s.trackInfo+" / "+F.container(s.mime).toUpperCase()+"（编码待核实）";
  rec.ondataavailable=e=>{
   if(!isActive(s)||!e.data?.size)return;
   s.bytes+=e.data.size;if(e.data.type)s.mime=e.data.type;
   if(s.writer){
    s.writer.write(e.data).catch(()=>{if(isActive(s)){s.writeError=true;s.error="本机文件写入失败，不能确认当前段保存。请检查磁盘或权限。";stop("磁盘写入异常");}});
    if(s.writer.pendingBytes>=cap.queue&&phase!=="stopping"){warn("磁盘写入跟不上录制，自动收尾保护内存。");stop("磁盘写入队列达到保护阈值");}
   }else{
    s.chunks.push(e.data);if(s.bytes>=cap.warn&&!s.warned){s.warned=true;warn("本段超过256 MB，建议停止保存。");}
    if(s.bytes>=cap.stop&&phase!=="stopping")stop("达到内存分段保护上限，自动停止");
   }
   clock(s);
  };
  rec.onstart=()=>{if(!isActive(s)||!["asking","countdown","selecting"].includes(phase))return;
   s.since=performance.now();segment++;view("recording");clock(s);text("正在录制第 "+segment+" 段 · "+s.soundInfo+(s.writer?" · 本机直写":" · 内存模式")+"。");};
  rec.onpause=()=>{if(!isActive(s)||phase!=="recording")return;freeze(s);view("paused");text("已暂停写入和定时计时，共享仍保持。");clock(s);};
  rec.onresume=()=>{if(!isActive(s)||phase!=="paused")return;s.since=performance.now();view("recording");text("正在录制第 "+segment+" 段 · "+s.soundInfo+"。");};
  rec.onstop=()=>{if(isActive(s))finalize(s);};
  rec.onerror=()=>{if(isActive(s)){s.error="录制器发生异常，当前片段可能不完整。";stop("录制异常");}};
  rec.start(1000);
 }catch(err){
  if(!isActive(s))return;
  s.finished=true;dispose(s);active=null;if(s.writer)await s.writer.abort();
  clearVideo();view("idle");resetUI();setFileState();text(s.error||permissionError(err));
 }
}
function cancel(message){
 if(!["asking","selecting","countdown"].includes(phase)||!active)return;
 const s=active;++generation;s.finished=true;try{if(s.rec&&s.rec.state!=="inactive")s.rec.stop();}catch(_){}
 dispose(s);if(s.writer)s.writer.abort();active=null;clearVideo();resetUI();setFileState();view("idle");text(message||"已取消。如果系统选择窗口仍打开，请点击取消；不会开始录制。");
}
function stop(reason="已手动结束当前段"){
 const s=active;if(!s||!isActive(s)||phase==="stopping")return;
 if(!s.rec){cancel("共享已结束，尚未开始录制。");return;}
 s.reason=reason;freeze(s);view("stopping");clock(s);text("正在整理本地录屏，请等待文件保存确认…");
 try{if(s.rec.state!=="inactive")s.rec.stop();}catch(_){s.error=s.error||"停止异常，文件可能不完整。";}
 // Release every source immediately after stop request. MediaRecorder delivers final data separately.
 try{s.crop?.stop();}catch(_){}for(const t of s.tracks)try{if(t.readyState!=="ended")t.stop();}catch(_){}
 s.stopTimer=setTimeout(()=>{if(isActive(s)){s.error=s.error||"浏览器未及时完成收尾，文件可能不完整。";if(s.writer)s.writeError=true;finalize(s);}},5000);
}
async function finalize(s){
 if(!isActive(s))return;
 freeze(s);clock(s);s.finished=true;dispose(s);active=null;clearVideo();
 let blob,fileSaved=false,mime=s.mime||s.chunks[0]?.type||"";
 try{
  if(s.writer){
   if(s.writeError){await s.writer.abort();throw Error("本机文件写入/收尾未获确认，不应认为当前段已保存。");}
   const saved=await s.writer.close();fileSaved=!!saved.saved;blob=saved.file;
   if(saved.previewError)warn(saved.previewError);
   if(!blob){view("ready");setFileState();text("本机文件已保存："+s.writer.label+"。预览不可用，请用系统播放器验证原文件。");return;}
  }else if(s.bytes&&s.chunks.length){blob=new Blob(s.chunks,{type:mime||"application/octet-stream"});}
  if(!blob?.size)throw Error("没有生成可保存的片段，请录制几秒再停止。");
  s.chunks.length=0;
  const actual=await F.actual(blob,mime).catch(()=>({container:F.container(mime),label:"编码未确认",verified:false,compatible:false}));
  const url=URL.createObjectURL(blob),filename=selectedName().replace(/第\d+段/,"第"+segment+"段")+"."+actual.container;
  result={url,blob,mime:blob.type||mime,downloaded:fileSaved,duration:s.elapsed/1000};
  video.controls=true;video.muted=false;video.hidden=false;video.src=url;$("placeholder").hidden=true;
  $("size").textContent=size(blob.size);$("details").textContent=s.trackInfo+" / "+actual.label+(actual.compatible?"（兼容编码）":"");
  $("download").href=url;$("download").download=filename;
  if(s.error)warn(s.error);if(actual.container==="mp4"&&!actual.compatible)warn("此 MP4 未确认采用 H.264/AAC 兼容编码，部分剪辑软件可能不支持。");
  if(s.reason.includes("保护")||s.reason.includes("预设"))warn("当前段已自动停止。请确认保存后点击录下一段（需重新共享）。");
  if(fileSaved&&actual.container!==F.container(s.writer.container))warn("实际文件容器与所选格式有差异，请先验证，不要只修改扩展名。");
  view("ready");setFileState();text((s.reason||"共享已结束")+" · "+s.soundInfo+"。"+(fileSaved?"本机文件已确认保存："+s.writer.label+"。":"请预览并下载本段。"));
 }catch(e){s.chunks.length=0;view("idle");setFileState();text(e.message||"未确认生成录屏文件。");if(s.error)warn(s.error);}
}
function loadTrim(){
 if(window.RecorderTrim)return Promise.resolve(window.RecorderTrim);
 if(!trimRequest)trimRequest=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src=document.querySelector('meta[name="iti-recorder-trim"]')?.content||"/js/recorder-trim.js?v="+document.querySelector('meta[name="iti-recorder-version"]')?.content;
  const end=err=>{clearTimeout(timer);script.remove();if(err)reject(err);else if(window.RecorderTrim)resolve(window.RecorderTrim);else reject(Error("裁剪模块未就绪"));};
  const timer=setTimeout(()=>end(Error("裁剪模块加载超时")),10000);script.onload=()=>end();script.onerror=()=>end(Error("裁剪模块加载失败"));document.head.append(script);
 }).finally(()=>{trimRequest=null});
 return trimRequest;
}
$("trim-open").onclick=async()=>{
 if(!result?.blob||phase!=="ready"||trimUI)return;
 const r=result;$("trim-panel").hidden=false;$("trim-host").textContent="正在加载本地裁剪工具…";
 trimAbort=new AbortController();const controller=trimAbort;
 try{const mod=await loadTrim();if(controller.signal.aborted||result!==r)return;
  trimUI=mod.mount($("trim-host"),{blob:r.blob,mime:r.mime,duration:r.duration,video,warning:warn,signal:controller.signal,onExport:(blob,mime)=>{
   if(controller.signal.aborted)return;if(trimResult)URL.revokeObjectURL(trimResult.url);
   trimResult={url:URL.createObjectURL(blob),downloaded:false,blob};
   $("trim-result").hidden=false;$("trim-download").href=trimResult.url;$("trim-download").download="IT智汇录屏_裁剪_"+stamp()+"."+F.container(mime);
   $("trim-info").textContent="已生成独立新文件，大小 "+size(blob.size)+"；原片仍保留。";
   F.actual(blob,mime).then(actual=>{if(trimResult?.blob===blob){$("trim-info").textContent+=" "+actual.label;$("trim-download").download="IT智汇录屏_裁剪_"+stamp()+"."+actual.container;}}).catch(()=>{});handleUnload();
  }});const innerClose=$("trim-host").querySelector("[data-close]");if(innerClose)innerClose.hidden=true;handleUnload();
 }catch(e){if(!controller.signal.aborted)$("trim-host").textContent="裁剪工具无法启动，原片保留。"+(e.message||"");}
};
$("trim-close").onclick=()=>releaseTrim();
$("trim-download").onclick=e=>{if(!trimResult){e.preventDefault();return;}trimResult.downloaded=true;handleUnload();};
$("download").onclick=e=>{if(!result?.url){e.preventDefault();return;}result.downloaded=true;handleUnload();text("已发起本段下载，请在浏览器下载记录中确认。");};
$("start").onclick=()=>start();if($("test"))$("test").onclick=()=>start(true);$("cancel").onclick=()=>cancel();$("stop").onclick=()=>stop();
$("pause").onclick=()=>{try{if(phase==="recording"&&active?.rec?.state==="recording")active.rec.pause();}catch(_){warn("无法暂停，请停止保存。");}};
$("resume").onclick=()=>{try{if(phase==="paused"&&active?.rec?.state==="paused")active.rec.resume();}catch(_){warn("无法继续，请停止保存。");}};
video.addEventListener("error",()=>{if(phase==="ready")warn("预览无法播放。请下载并用本机播放器验证。");});
window.addEventListener("pagehide",e=>{
 releaseTrim(true);if(staged){staged.abort();staged=null;}
 if(active){const s=active;++generation;s.finished=true;try{if(s.rec&&s.rec.state!=="inactive")s.rec.stop();}catch(_){}
  dispose(s);if(s.writer)s.writer.abort();s.chunks.length=0;active=null;
  if(e.persisted){clearVideo();resetUI();setFileState();view("idle");text("页面已离开，当前段未确认保存。");}
 }
 if(!e.persisted){if(result?.url)URL.revokeObjectURL(result.url);result=null;}
});
setFileState();idleMeters();view("idle");if(unsupported)text(unsupported);
})();
