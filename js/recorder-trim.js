/* Local head/tail trimming by real-time decode/re-encode. Source Blob is never changed. */
(()=>{"use strict";
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const formats={mp4:["video/mp4;codecs=avc1.42001f,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/mp4"],webm:["video/webm;codecs=vp8,opus","video/webm;codecs=vp9,opus","video/webm"]};
const supported=t=>{try{return MediaRecorder.isTypeSupported(t)}catch(_){return false}};
function mount(host,{blob,mime,video,warning,onExport,signal,duration:knownDuration}={}){
 if(!(blob instanceof Blob)||!blob.size)throw Error("没有可裁剪的本地录屏文件");
 host.innerHTML='<section class="rt-trim"><h3>裁剪录屏头尾</h3><p>选择保留的开始与结束秒数。导出会在本机实时重新编码，耗时接近所选片段；原片不变，不会上传。请保持页面在前台，长片段建议分段。</p><video controls playsinline class="rt-video"></video><div class="rr-row"><label>开始（秒） <input data-in type="number" min="0" step="0.1" value="0" class="rr-number"></label><label>结束（秒） <input data-out type="number" min="0.1" step="0.1" class="rr-number"></label><label>保存格式 <select data-format></select></label></div><div class="rr-row"><button type="button" data-preview disabled>预览选段</button><button type="button" data-export disabled>导出新文件</button><button type="button" data-cancel hidden>取消导出</button><button type="button" data-close>关闭裁剪</button></div><p role="status" aria-live="polite">正在读取视频时长…</p></section>';
 const pane=host.firstElementChild, media=pane.querySelector("video"),start=pane.querySelector("[data-in]"),end=pane.querySelector("[data-out]"),fmt=pane.querySelector("[data-format]"),preview=pane.querySelector("[data-preview]"),save=pane.querySelector("[data-export]"),cancel=pane.querySelector("[data-cancel]"),close=pane.querySelector("[data-close]"),status=pane.querySelector("[role=status]");
 const url=URL.createObjectURL(blob);let destroyed=false,busy=false,previewLimit=null,total=0,job=null;
 const say=t=>status.textContent=t;
 const actualFormat={mp4:formats.mp4.find(supported),webm:formats.webm.find(supported)};
 fmt.add(new Option("自动（尽量沿用原格式）","auto"));
 if(actualFormat.webm)fmt.add(new Option("WebM · 原生","webm"));
 if(actualFormat.mp4)fmt.add(new Option("MP4 · 原生","mp4"));
 media.preload="auto";media.src=url;
 function range(){const a=Number(start.value),b=Number(end.value);if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b>total+.01||a>=b||b-a<.15)throw Error("请选择有效区间（至少 0.15 秒）");return [a,Math.min(b,total)];}
 function state(on){busy=on;preview.disabled=save.disabled=on||!total;start.disabled=end.disabled=fmt.disabled=on;cancel.hidden=!on;close.disabled=on;media.controls=!on;}
 function cleanJob(j){clearInterval(j.timer);clearTimeout(j.deadline);clearTimeout(j.stall);if(j.onEnded)media.removeEventListener("ended",j.onEnded);if(j.frameId)media.cancelVideoFrameCallback?.(j.frameId);try{j.stream?.getTracks().forEach(t=>t.stop())}catch(_){}media.pause();if(job===j)job=null;}
 function dispose(){if(destroyed)return;destroyed=true;if(job)finish(job,"已取消裁剪",true);media.pause();media.removeAttribute("src");media.load();URL.revokeObjectURL(url);signal?.removeEventListener("abort",dispose);host.replaceChildren();}
 function warn(t){say(t);if(typeof warning==="function")warning(t);}
 function finish(j,error,discard=false){
 if(j.finishing){if(discard)j.discard=true;return;}
 j.finishing=true;j.error=error;j.discard=discard;clearInterval(j.timer);
 media.pause();
 if(j.rec?.state!=="inactive"){try{j.rec.stop()}catch(_){j.discard=true;finalize(j);}}else finalize(j);
 j.deadline=setTimeout(()=>{if(job===j)finalize(j)},4000);
 }
 function finalize(j){
 if(j.finalized)return;j.finalized=true;cleanJob(j);
 if(destroyed)return;
 state(false);
 if(j.discard||!j.chunks.length){say(j.error||"未生成可用裁剪文件，原片完整保留。");return;}
 const type=j.chunks.find(b=>b.type)?.type||j.rec.mimeType||mime||"";
 const result=new Blob(j.chunks,{type});j.chunks.length=0;
 if(!result.size){say("没有生成可用文件，原片完整保留。");return;}
 try{onExport?.(result,type);say("裁剪已完成，已生成新的 "+(/mp4/i.test(type)?"MP4":/webm/i.test(type)?"WebM":"原生格式")+" 文件，原录屏未被覆盖。")}
 catch(_){say("新文件交付失败，原片仍保留。")}
 }
 async function seek(t){media.pause();if(Math.abs(media.currentTime-t)<.03&&!media.seeking)return;media.currentTime=t;
 for(let i=0;i<120;i++){if(destroyed)throw Error("已关闭裁剪");if(!media.seeking&&media.readyState>=2)return;await delay(50)}throw Error("浏览器无法定位此片段，请换用支持寻址的播放器或录制较短片段");}
 async function init(){
 for(let i=0;i<120&&media.readyState<1;i++){if(destroyed)return;await delay(50)}
 if(destroyed)return;
 let d=media.duration;
 if(!Number.isFinite(d)||d<=0){
  // WebM timeslice blobs may omit Duration. Seek to tail to let Chromium infer actual duration.
  try{media.currentTime=1e10;for(let i=0;i<60&&!Number.isFinite(media.duration);i++){if(destroyed)return;await delay(70)}d=media.duration;if(!Number.isFinite(d)&&media.currentTime>0&&media.currentTime<1e8)d=media.currentTime;await seek(0)}catch(_){}
 }
 if(!(d>0&&Number.isFinite(d))&&Number.isFinite(knownDuration)&&knownDuration>0)d=knownDuration;
 if(!(d>0&&Number.isFinite(d))||destroyed){warn("无法读取这段视频的准确时长，不能安全裁剪。可直接下载完整原片。");return;}
 total=d;start.max=end.max=String(d);end.value=String(Math.floor(d*1000)/1000);if(Number(end.value)<=0)end.value=String(d);
 state(false);say("可裁剪范围：0 至 "+d.toFixed(2)+" 秒。");
 }
 media.addEventListener("timeupdate",()=>{if(previewLimit!=null&&media.currentTime>=previewLimit){media.pause();previewLimit=null;}});
 preview.onclick=async()=>{try{const [a,b]=range();await seek(a);previewLimit=b;await media.play();say("正在预览 "+a.toFixed(2)+"–"+b.toFixed(2)+" 秒");}catch(e){warn(e.message)}};
 save.onclick=async()=>{
  if(busy||destroyed)return;
  let a,b;try{[a,b]=range()}catch(e){say(e.message);return;}
  const getStream=media.captureStream||media.mozCaptureStream;
  if(!getStream||!window.MediaRecorder){warn("当前浏览器不支持视频片段原生重新编码，请保留原片，使用电脑端 Chrome 或 Edge。");return;}
  const j={chunks:[],stream:null,rec:null,finishing:false,discard:false,finalized:false};job=j;state(true);previewLimit=null;video?.pause();media.muted=true;
  try{
    await seek(a);if(job!==j||j.finishing||destroyed)return;
    const stream=getStream.call(media);j.stream=stream;
    // Play starts the capture pipeline; after seeking, establish the recorder
    // on existing tracks before frames advance whenever the browser permits.
    if(!stream.getVideoTracks().length){await media.play();for(let i=0;i<20&&!stream.getVideoTracks().length;i++)await delay(20);media.pause();await seek(a);}
    if(job!==j||j.finishing||destroyed)return;
    if(!stream.getVideoTracks().length)throw Error("无法取得本地视频轨，原片不变。");
    const kind=fmt.value, preferred=kind==="auto"?( /mp4/i.test(mime||blob.type)?actualFormat.mp4||actualFormat.webm:actualFormat.webm||actualFormat.mp4):actualFormat[kind];
    const opts={videoBitsPerSecond:4500000};if(preferred)opts.mimeType=preferred;
    try{j.rec=new MediaRecorder(stream,opts)}catch(e){if(kind!=="auto")throw Error("此编码无法启动，请改选自动或其他支持格式");delete opts.mimeType;j.rec=new MediaRecorder(stream,opts);}
    const rec=j.rec;let accumulated=0;
    rec.ondataavailable=e=>{if(e.data?.size&&!j.discard){j.chunks.push(e.data);accumulated+=e.data.size;if(accumulated>=512*1024*1024){finish(j,"裁剪数据接近内存上限，请缩短片段后重试。",true);}}};
    rec.onerror=()=>finish(j,"裁剪编码失败，原片不变。",true);
    rec.onstop=()=>finalize(j);
    rec.start(250);await media.play();if(job!==j||j.finishing||destroyed)return;
    say("正在本地重新编码 0%，请保持此页前台。");
    const tick=()=>{if(job!==j||j.finishing)return;const t=media.currentTime;const progress=Math.max(0,Math.min(100,Math.round((t-a)/(b-a)*100)));say("正在本地重新编码 "+progress+"%（"+(t-a).toFixed(1)+"/"+(b-a).toFixed(1)+" 秒）");if(t>=b-.02||media.ended)finish(j);};
    j.timer=setInterval(tick,30);j.frame=()=>{if(job!==j||j.finishing)return;tick();if(!j.finishing)j.frameId=media.requestVideoFrameCallback?.(j.frame)};j.frameId=media.requestVideoFrameCallback?.(j.frame);
    j.onEnded=()=>finish(j);media.addEventListener("ended",j.onEnded,{once:true});
    const realDeadline=Math.max(15000,(b-a)*3000+10000);j.stall=setTimeout(()=>{if(job===j&&!j.finishing)finish(j,"页面后台节流或解码中断，裁剪未完成，原片不变。",true)},realDeadline);
  }catch(e){if(job===j){if(j.rec)finish(j,e.message,true);else{cleanJob(j);state(false);warn(e.message||"裁剪失败，原片不变。")}}}
 };
 cancel.onclick=()=>{if(job)finish(job,"已取消裁剪，原片保留。",true);};
 close.onclick=dispose;signal?.addEventListener("abort",dispose,{once:true});
 init().catch(e=>warn(e.message||"无法读取录屏"));
 return {dispose,busy:()=>busy};
}
window.RecorderTrim={mount};
})();
