/* Dedicated local-only recorder. No fetch/XHR/storage of footage, no permissions before a click. */
(() => {
  "use strict";
  const $ = id => document.getElementById("sr-"+id);
  const video=$("preview"), settings=["quality","fps","format","system","mic"].map($);
  const buttons=["start","cancel","pause","resume","stop","download"];
  const fmt=$("format"), warning=$("warnings");
  const choices={
    webm:["video/webm;codecs=vp8,opus","video/webm;codecs=vp9,opus","video/webm"],
    mp4:["video/mp4;codecs=avc1.42001f,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/mp4"]
  };
  const limits={warn:256*1024*1024,stop:512*1024*1024};
  const rates={"720":2500000,"1080":4500000,native:8000000};
  let phase="idle", active=null, result=null, unloadBound=false, generation=0;
  const unsupported=!window.isSecureContext?"录屏需要 HTTPS 安全网页。":
    !navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder?"当前浏览器不支持网页录屏。建议在电脑端使用 Chrome / Edge / Firefox，手机可使用系统录屏。":"";
  const supported=name=>choices[name].find(type=>{try{return typeof MediaRecorder.isTypeSupported==="function"&&MediaRecorder.isTypeSupported(type);}catch(_){return false;}});
  const types=unsupported?{}:{webm:supported("webm"),mp4:supported("mp4")};
  function applyTheme(){
    try{const theme=localStorage.getItem("it_hub_theme");if(theme==="dark"||(theme==="system"&&matchMedia("(prefers-color-scheme:dark)").matches))document.documentElement.dataset.theme="dark";}catch(_){}
  }
  applyTheme();
  fmt.replaceChildren();
  fmt.add(new Option("自动（推荐）","auto"));
  if(types.webm)fmt.add(new Option("WebM · 浏览器原生","webm"));
  if(types.mp4)fmt.add(new Option("MP4 · 浏览器原生","mp4"));
  $("format-note").textContent=types.mp4?"本浏览器报告支持 MP4 原生录制；实际编码能否成功取决于设备。":types.webm?"本浏览器支持 WebM 原生录制；不将 WebM 文件伪装成 MP4。":"自动以浏览器实际录制格式保存，不进行转码。";
  $("support").textContent=unsupported||"录屏权限只在点击开始时申请，录制文件保留在当前页面。";
  if(unsupported)$("support").classList.add("sr-warning");
  function text(s){$("status").textContent=s;}
  function warn(s){if(!s)return;warning.hidden=false;warning.textContent=warning.textContent?warning.textContent+"\n"+s:s;}
  function clearWarnings(){warning.textContent="";warning.hidden=true;}
  function leave(e){e.preventDefault();e.returnValue="";}
  function needsLeave(){return ["asking","recording","paused","stopping"].includes(phase)||!!(result&&!result.downloaded);}
  function handleUnload(){const need=needsLeave();if(need===unloadBound)return; unloadBound=need;window[need?"addEventListener":"removeEventListener"]("beforeunload",leave);}
  const labels={idle:"准备就绪",asking:"等待授权",recording:"● 正在录制",paused:"已暂停",stopping:"正在收尾",ready:"录制完成"};
  function view(next){
    phase=next;
    $("state").textContent=labels[next];$("state").dataset.phase=next;
    const shown={idle:["start"],asking:["cancel"],recording:["pause","stop"],paused:["resume","stop"],stopping:[],ready:["start","download"]}[next];
    for(const id of buttons)$(id).hidden=!shown.includes(id);
    $("start").disabled=!!unsupported;
    $("start").innerHTML=next==="ready"?"重新录制":'<span class="sr-dot" aria-hidden="true"></span> 开始录制';
    for(const field of settings)field.disabled=!!unsupported||!["idle","ready"].includes(next);
    handleUnload();
  }
  function size(bytes){return bytes===0?"0 MB":bytes<1024*1024?Math.max(1,Math.round(bytes/1024))+" KB":(bytes/1024/1024).toFixed(bytes<10*1024*1024?1:0)+" MB";}
  function time(ms){
    const sec=Math.max(0,Math.floor(ms/1000));const parts=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60];
    return parts.slice(parts[0]?0:1).map(n=>String(n).padStart(2,"0")).join(":");
  }
  function elapsed(s){return s.elapsed+(s.since===null?0:performance.now()-s.since);}
  function freeze(s){if(s.since!==null){s.elapsed=elapsed(s);s.since=null;}}
  function clock(s){$("timer").textContent=time(elapsed(s));$("size").textContent=size(s.bytes);}
  function estimate(){
    const bit=rates[$("quality").value];const factor=$("fps").value==="60"?1.4:$("fps").value==="15"?.75:1;
    const total=(Math.round(bit*factor)+128000)*60/8/1024/1024;
    $("estimate").textContent="目标码率约 "+Math.round(total)+" MB / 分钟（实际会变化）。建议分段录制，约 512 MB 自动停止并保留当前段。";
  }
  for(const field of settings)field.addEventListener("change",estimate);
  estimate();view("idle");
  function clearVideo(){
    try{video.pause();}catch(_){}
    video.srcObject=null;video.removeAttribute("src");video.load();video.hidden=true;$("placeholder").hidden=false;
  }
  function dropResult(){
    clearVideo();
    if(result){URL.revokeObjectURL(result.url);result=null;}
    $("download").removeAttribute("href");$("download").removeAttribute("download");
  }
  function resetUI(){
    $("timer").textContent="00:00";$("size").textContent="0 MB";$("details").textContent="录制后显示";
  }
  function isActive(s){return active===s&&s.generation===generation&&!s.finished;}
  function dispose(s){
    clearInterval(s.timer);s.timer=null;clearTimeout(s.stopTimer);
    for(const t of s.tracks){try{if(t.readyState!=="ended")t.stop();}catch(_){}}
    s.tracks.clear();
    if(s.audio){try{s.audio.close().catch(()=>{});}catch(_){}s.audio=null;}
  }
  function registerTracks(s,stream){
    for(const track of stream.getTracks())s.tracks.add(track);
    if(!isActive(s)){for(const track of stream.getTracks())track.stop();return false;}
    return true;
  }
  function permissionError(err){
    const name=err?.name||"";
    if(["NotAllowedError","AbortError"].includes(name))return "未开始录制：共享已取消或权限未允许。点击开始可重新选择录制范围。";
    if(["NotReadableError","NotFoundError"].includes(name))return "未开始录制：当前设备没有可用画面或被系统限制。请检查系统录屏权限并重新选择。";
    if(name==="InvalidStateError")return "请保持此页面在前台，并重新点击开始录制。";
    if(name==="OverconstrainedError"||name==="TypeError")return "浏览器无法使用当前设置。请改选 720P / 30 FPS 或自动格式再试。";
    return "录制未启动。请重试，或使用最新版电脑端浏览器。";
  }
  function chooseMime(kind){return kind==="auto"?(types.webm||types.mp4||""):types[kind]||"";}
  function formatName(mime){return /mp4/i.test(mime)?"MP4":/webm/i.test(mime)?"WebM":/ogg/i.test(mime)?"Ogg":"浏览器原生";}
  function extension(mime){return /mp4/i.test(mime)?"mp4":/webm/i.test(mime)?"webm":/ogg/i.test(mime)?"ogv":"video";}
  function stamp(){const d=new Date();const two=v=>String(v).padStart(2,"0");return d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+"_"+two(d.getHours())+two(d.getMinutes())+two(d.getSeconds());}
  async function start(){
    if(unsupported||!["idle","ready"].includes(phase))return;
    if(result&&!result.downloaded&&!window.confirm("上一段录屏尚未发起下载。重新录制会清除上一段，确定继续？"))return;
    dropResult();resetUI();clearWarnings();
    const s={generation:++generation,tracks:new Set(),audio:null,chunks:[],bytes:0,since:null,elapsed:0,error:"",reason:"",finished:false,mime:"",trackInfo:"",soundInfo:"",warned:false};
    active=s;view("asking");text("等待浏览器授权。请选择要录制的屏幕、窗口或标签页。");
    const q=$("quality").value, fps=Number($("fps").value), wantsSystem=$("system").checked, wantsMic=$("mic").checked;
    const videoOpts={frameRate:{ideal:fps,max:fps}};
    if(q!=="native"){const height=Number(q);videoOpts.width={max:Math.round(height*16/9)};videoOpts.height={max:height};}
    // User gesture is required: getDisplayMedia is invoked directly by this click,
    // without preparatory asynchronous requests or any automatic permission attempts.
    let picked;
    try{
      const displayPromise=navigator.mediaDevices.getDisplayMedia({video:videoOpts,audio:wantsSystem,systemAudio:wantsSystem?"include":"exclude",selfBrowserSurface:"exclude",surfaceSwitching:"include"});
      // Prevent a slow audio setup from preceding the permission call. Prime mixing in the same gesture only when needed.
      if(wantsSystem&&wantsMic&&window.AudioContext){try{s.audio=new AudioContext();s.audio.resume().catch(()=>{});}catch(_){s.audio=null;}}
      picked=await displayPromise;
      if(!registerTracks(s,picked))return;
      const screen=picked.getVideoTracks().find(t=>t.readyState==="live");
      if(!screen)throw new Error("no live video");
      screen.addEventListener("ended",()=>{
        if(isActive(s)){if(s.rec)stop("浏览器已结束共享");else cancel("共享已结束，尚未开始录制。");}
      },{once:true});
      const systemTrack=wantsSystem?picked.getAudioTracks().find(t=>t.readyState==="live"):null;
      if(wantsSystem&&!systemTrack)warn("共享源没有提供系统声音。本段不会录入系统声；可换共享范围并勾选共享音频后重录。");
      if(!wantsSystem)for(const t of picked.getAudioTracks())t.stop();
      let micTrack=null;
      if(wantsMic){
        text("正在等待麦克风授权。屏幕已选中。");
        try{
          const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
          if(!registerTracks(s,mic))return;
          micTrack=mic.getAudioTracks().find(t=>t.readyState==="live")||null;
          if(!micTrack)warn("没有检测到可用麦克风，本段不录麦克风。");
        }catch(_){if(!isActive(s))return;warn("麦克风未获授权或不可用，本段仅使用已授权的声音。");}
      }
      if(!isActive(s))return;
      if(screen.readyState!=="live"){cancel("共享已结束，尚未开始录制。");return;}
      let audioTrack=systemTrack||micTrack, mixed=false;
      if(systemTrack&&micTrack){
        try{
          if(!s.audio)throw new Error("audio mix unavailable");
          await Promise.race([s.audio.resume(), new Promise((_,reject)=>setTimeout(()=>reject(new Error("audio timeout")),1500))]);
          if(!isActive(s))return;
          if(s.audio.state!=="running")throw new Error("audio context not started");
          const destination=s.audio.createMediaStreamDestination();
          const sysSource=s.audio.createMediaStreamSource(new MediaStream([systemTrack]));
          const micSource=s.audio.createMediaStreamSource(new MediaStream([micTrack]));
          sysSource.connect(destination);micSource.connect(destination);
          registerTracks(s,destination.stream);
          audioTrack=destination.stream.getAudioTracks()[0];
          if(!audioTrack)throw new Error("missing mixed track");
          // Keep nodes alive but never connect to speakers: avoid feedback.
          s.nodes=[sysSource,micSource,destination];mixed=true;
        }catch(_){
          if(!isActive(s))return;
          micTrack.stop();audioTrack=systemTrack;micTrack=null;
          warn("当前浏览器无法合并两路声音。本段保留系统声音，不录麦克风。");
        }
      }
      s.soundInfo=mixed?"系统声 + 麦克风":systemTrack?"系统声":micTrack?"麦克风":"无声音";
      if(!mixed&&s.audio){s.audio.close().catch(()=>{});s.audio=null;}
      for(const [track,label] of [[systemTrack,"系统声音"],[micTrack,"麦克风"]])if(track&&track.readyState==="live")track.addEventListener("ended",()=>{if(isActive(s)&&["recording","paused"].includes(phase))warn(label+"已中断，后续可能无此路声音。");},{once:true});
      const stream=new MediaStream(audioTrack?[screen,audioTrack]:[screen]);
      const kind=fmt.value, mime=chooseMime(kind);
      const bitrate=Math.round(rates[q]*(fps===60?1.4:fps===15?.75:1));
      const options={videoBitsPerSecond:bitrate};
      if(audioTrack)options.audioBitsPerSecond=128000;
      if(mime)options.mimeType=mime;
      try{s.rec=new MediaRecorder(stream,options);}
      catch(e){if(kind!=="auto"){s.error="所选编码无法启动。请改选自动或其他可用格式。";throw e;}
        // Auto mode can use the browser's own default codec if the preferred codec lacks runtime resources.
        delete options.mimeType;s.rec=new MediaRecorder(stream,options);
      }
      const rec=s.rec, stat=screen.getSettings?.()||{};
      s.trackInfo=(stat.width&&stat.height?stat.width+"×"+stat.height+" · ":"")+(stat.frameRate?Math.round(stat.frameRate)+" FPS":"实际帧率由浏览器决定");
      s.mime=rec.mimeType||mime||"";
      rec.ondataavailable=e=>{
        if(!isActive(s)||!e.data?.size)return;
        s.chunks.push(e.data);s.bytes+=e.data.size;if(e.data.type)s.mime=e.data.type;
        clock(s);
        if(s.bytes>=limits.warn&&!s.warned){s.warned=true;warn("当前录屏已超过 256 MB，建议尽快分段保存，以免内存不足。");}
        if(s.bytes>=limits.stop&&!["stopping","ready"].includes(phase))stop("当前段已接近内存安全上限，自动收尾");
      };
      rec.onstart=()=>{if(!isActive(s)||phase!=="asking")return;s.since=performance.now();view("recording");text("正在录制 · "+s.soundInfo+"。可切到要演示的窗口。");};
      rec.onpause=()=>{if(!isActive(s)||phase!=="recording")return;freeze(s);view("paused");text("已暂停写入视频，共享仍保持。可继续录制或停止保存。");clock(s);};
      rec.onresume=()=>{if(!isActive(s)||phase!=="paused")return;s.since=performance.now();view("recording");text("正在录制 · "+s.soundInfo+"。");};
      rec.onstop=()=>{if(isActive(s))finalize(s);};
      rec.onerror=()=>{if(isActive(s)){s.error="录制器发生异常，尽量保留已接收片段。";stop("录制异常");}};
      rec.start(1000);
      if(!isActive(s))return;
      video.controls=false;video.muted=true;video.srcObject=new MediaStream([screen]);video.hidden=false;$("placeholder").hidden=true;
      video.play().catch(()=>{if(isActive(s))video.controls=true;});
      $("details").textContent=s.trackInfo+" / "+formatName(s.mime);
      s.timer=setInterval(()=>{if(isActive(s))clock(s);},250);
    }catch(err){
      if(!isActive(s))return;
      const message=s.error||permissionError(err);
      s.finished=true;dispose(s);active=null;clearVideo();resetUI();view("idle");text(message);
    }
  }
  function cancel(message){
    if(phase!=="asking"||!active)return;
    const s=active;++generation;s.finished=true;try{if(s.rec&&s.rec.state!=="inactive")s.rec.stop();}catch(_){}dispose(s);active=null;clearVideo();resetUI();view("idle");
    text(message||"已取消录制请求。如果浏览器共享窗口仍打开，请点取消；不会开始录制。");
  }
  function stop(reason="已手动停止"){
    const s=active;if(!s||!isActive(s)||phase==="stopping")return;
    if(!s.rec){cancel("共享已结束，尚未开始录制。");return;}
    s.reason=reason;freeze(s);view("stopping");clock(s);text("正在整理本地录屏，请稍候…");
    try{
      if(s.rec.state!=="inactive")s.rec.stop();
    }catch(_){s.error=s.error||"停止录制时发生异常，文件可能不完整。";}
    // Once stop is requested, release every source immediately. MediaRecorder
    // still dispatches the final dataavailable followed by stop.
    for(const t of s.tracks){try{if(t.readyState!=="ended")t.stop();}catch(_){}}
    s.stopTimer=setTimeout(()=>{if(isActive(s)){s.error=s.error||"浏览器未及时完成收尾，文件可能不完整。";finalize(s);}},5000);
  }
  function finalize(s){
    if(!isActive(s))return;
    freeze(s);clock(s);s.finished=true;dispose(s);active=null;clearVideo();
    if(!s.bytes||!s.chunks.length){s.chunks.length=0;resetUI();view("idle");text(s.error||"没有生成可保存的片段，请录制几秒后再停止。");return;}
    const mime=s.mime||s.chunks[0].type||"application/octet-stream";
    let blob,url;
    try{blob=new Blob(s.chunks,{type:mime});url=URL.createObjectURL(blob);}
    catch(_){s.chunks.length=0;view("idle");text("内存不足，无法生成下载文件。请降低画质并分段录制。");return;}
    s.chunks.length=0;const filename="IT智汇录屏_"+stamp()+"."+extension(mime);
    result={url,downloaded:false};
    video.controls=true;video.muted=false;video.hidden=false;video.src=url;$("placeholder").hidden=true;
    $("size").textContent=size(blob.size);$("details").textContent=s.trackInfo+" / "+formatName(mime);
    $("download").href=url;$("download").download=filename;
    if(s.error)warn(s.error);
    if(s.reason.includes("自动收尾"))warn("内存保护已自动停止当前段，请先下载再继续录制。");
    view("ready");
    text((s.reason||"共享已结束")+" · "+s.soundInfo+"。请预览并下载录屏。");
  }
  $("start").addEventListener("click",start);
  $("cancel").addEventListener("click",()=>cancel());
  $("stop").addEventListener("click",()=>stop());
  $("pause").addEventListener("click",()=>{try{if(phase==="recording"&&active?.rec?.state==="recording")active.rec.pause();}catch(_){warn("暂时无法暂停，请停止并保存当前片段。");}});
  $("resume").addEventListener("click",()=>{try{if(phase==="paused"&&active?.rec?.state==="paused")active.rec.resume();}catch(_){warn("暂时无法继续，请停止并保存当前片段。");}});
  $("download").addEventListener("click",e=>{if(!result){e.preventDefault();return;}result.downloaded=true;handleUnload();text("已发起本地文件下载，请在浏览器下载记录中确认保存。");});
  video.addEventListener("error",()=>{if(phase==="ready")warn("预览无法播放。可保存已生成的文件，用本机播放器验证；若仍失败请改用其他格式重录。");});
  window.addEventListener("pagehide",e=>{
    // Never keep recording after closing/abandoning the isolated page.
    if(active){
      const s=active;++generation;s.finished=true;
      try{if(s.rec&&s.rec.state!=="inactive")s.rec.stop();}catch(_){}
      dispose(s);s.chunks.length=0;active=null;
      if(e.persisted){clearVideo();resetUI();view("idle");text("页面已离开，录制已停止；当前段未保存。");}
    }
    if(!e.persisted){if(result)URL.revokeObjectURL(result.url);result=null;}
  });
})();
