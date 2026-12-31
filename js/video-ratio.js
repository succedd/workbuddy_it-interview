/* IT智汇 · 视频比例工作台：输入文件仅通过本地 Blob URL 读取。 */
window.VideoRatio = (() => {
"use strict";
const PRESETS=[
 ["9:16","竖屏短视频","抖音 · 快手 · 视频号 · 小红书 · TikTok · Reels · Shorts","适合手机全屏信息流。平台界面会遮挡部分边缘。"],
 ["16:9","横屏长视频","B站 · YouTube · 西瓜视频 · 知乎 · 公众号","适合课程、屏幕录制、横屏播放器。"],
 ["16:10","宽屏录制","桌面演示 · 课程录屏","1080 档输出 1728 × 1080，请按投稿要求选择。"],
 ["3:4","竖版内容","小红书 · 视频号（非全屏排版）","适合竖版内容展示；不是平台唯一比例。"],
 ["4:5","竖版信息流","Instagram 信息流 · 通用信息流","适合信息流中较高的画面。"],
 ["1:1","方形","小红书 · 微信 · Instagram 信息流","适合方形展示和跨平台复用。"],
 ["6:7","近方形竖版","视频号部分展示场景（非视频强制比例）","可用于需要近方形构图的场景，发布时仍须检查预览。"],
 ["4:3","传统横屏","演示文稿 · 老视频 · 教程","适合原始素材为传统横屏的内容。"],
 ["21:9","超宽横屏","影视片段 · 超宽屏","保留宽幅构图；手机观看面积较小。"]
];
const platforms=[
 ["视频号","9:16","竖屏短视频","3:4 / 16:9 可按内容选择；发布前核对实际裁切","https://channels.weixin.qq.com/"],
 ["抖音","9:16","竖屏短视频","横屏内容可选 16:9；开放平台上传文档另有接口限制","https://creator.douyin.com/"],
 ["快手","9:16","竖屏短视频","横屏内容按发布端预览","https://cp.kuaishou.com/"],
 ["小红书","3:4","信息流竖版","全屏短视频也可选 9:16；方形 1:1 可用于方形内容","https://creator.xiaohongshu.com/"],
 ["B站","16:9","常规横屏教程","竖屏短视频选 9:16，避免硬裁教程","https://member.bilibili.com/"],
 ["YouTube","16:9","常规视频 · 官方默认","官方说明播放器支持其他比例","https://support.google.com/youtube/answer/6375112?hl=zh-Hans"],
 ["YouTube Shorts","9:16","手机全屏 · 官方支持","官方 Shorts 支持方形或竖屏；时长规则另行核对","https://support.google.com/youtube/answer/15424877?hl=zh-Hans"],
 ["西瓜视频","16:9","横屏中视频","中视频计划明确面向横屏创作","https://creator.douyin.com/ixigua/mvp"],
 ["知乎 / 公众号","16:9","横屏讲解","按正文嵌入或发布端预览选择，不是强制比例","https://www.zhihu.com/creator"],
 ["Instagram Reels / TikTok","9:16","全屏竖版","信息流可另选 4:5 或 1:1（具体入口不同）","https://www.tiktok.com/creator-center"]
];
function dimensions(ratio,short){
 let [a,b]=ratio.split(":").map(Number);
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<1||a>100||b>100||a/b<.25||a/b>4)throw Error("请输入 1:4 到 4:1 范围内的有效整数比例");
 const gcd=(x,y)=>y?gcd(y,x%y):x;const g=gcd(a,b);a=a/g*2;b=b/g*2;
 const k=Math.max(1,Math.min(Math.round(short/Math.min(a,b)),Math.floor(2160/Math.max(a,b))));
 return [a*k,b*k];
}
function rect(sw,sh,dw,dh,cover,x=.5,y=.5,margins=[0,0,0,0]){
 const [l,t,r,b]=margins; const W=dw*(1-l-r),H=dh*(1-t-b);
 const f=(cover?Math.max:Math.min)(W/sw,H/sh);
 const w=sw*f,h=sh*f;
 return {x:dw*l+(W-w)*x,y:dh*t+(H-h)*y,w,h};
}
// Pinned, self-hosted MPL-2.0 media engine; see vendor license and source link.
let engine;
function loadEngine(){
 // The site allows only same-origin worker scripts. Keep the companion version
 // pinned to the bundled engine, including for WebM recordings with alpha data.
 window[Symbol.for("mediabunny:workerUrl")]="/vendor/mediabunny-worker-1.66.8.js";
 return engine||(engine=import("/vendor/mediabunny-1.66.8.js").catch(e=>{engine=null;throw e;}));}
let smartLoader=null;
function loadSmart(){
 if(window.VideoSmart)return Promise.resolve(window.VideoSmart);
 if(!smartLoader)smartLoader=new Promise((ok,no)=>{const script=document.createElement("script");script.src=window.itiAsset?window.itiAsset("/js/video-smart.js"):"/js/video-smart.js?v="+encodeURIComponent(window.PAGE_VER||"1");const timer=setTimeout(()=>{script.remove();smartLoader=null;no(Error("AI辅助代码下载超时，请重试"));},120000);script.onload=()=>{clearTimeout(timer);window.VideoSmart?ok(window.VideoSmart):(smartLoader=null,no(Error("AI模块未加载")));};script.onerror=()=>{clearTimeout(timer);script.remove();smartLoader=null;no(Error("AI模块加载失败，请检查网络后重试"));};document.head.append(script);});
 return smartLoader;
}
const codecs=()=>window.VideoEncoder&&window.VideoDecoder?[
 {ext:"mp4",label:"MP4 · H.264 + AAC（推荐）",type:"video/mp4",codec:"avc",audio:"aac"},
 {ext:"webm",label:"WebM · VP8 + Opus（备用）",type:"video/webm",codec:"vp8",audio:"opus"}
]:[];
function mount(root){
 const $=s=>root.querySelector(s), $$=s=>[...root.querySelectorAll(s)];
 let mediaDuration=0,file=null,srcUrl=null,resultUrl=null,ratio="9:16",active=null,disposed=false,raf=0,loadId=0,analysis=null,scanResult=null,smartPlan=null,smartMessage="选好视频后，点击分析。";
 const formats=codecs();
 const favoriteKey="iti_video_default_ratio_v1";
 let pinned="";
 try{const id=localStorage.getItem(favoriteKey);if(PRESETS.some(p=>p[0]===id))pinned=ratio=id;}catch{}
 root.innerHTML='<div class="vr-intro"><div><span class="vr-eyebrow">创作者工具 · 本地处理</span><h2>一条视频，适配不同平台</h2><p>选平台、看构图、再导出。补边保留完整画面，裁切可能截掉字幕。导出会重新编码，建议保留原片。</p></div><span class="vr-privacy">🔒 不上传 · 无水印</span></div>'
 +'<div class="vr-workspace"><section class="vr-card vr-config"><h3>① 选择视频</h3><label class="vr-drop" id="vr-drop" tabindex="0"><input id="vr-file" type="file" accept="video/*,.mp4,.mov,.webm,.m4v" hidden><strong>＋ 点击或拖入视频文件</strong><small>MP4 / WebM / MOV（取决于浏览器解码能力）</small></label><p class="vr-fileinfo" id="vr-fileinfo">还没有选择视频</p><h3>② 选择平台 / 比例</h3><label class="vr-field">快速选择发布平台<select id="vr-platform"><option value="">按比例自选</option>'+platforms.map((p,i)=>'<option value="'+i+'">'+p[0]+' · '+p[1]+'（'+p[2]+'）</option>').join("")+'</select></label><p id="vr-platform-note" class="vr-note">点击下方比例，或选择具体发布场景。</p><div class="vr-presets" role="group" aria-label="输出比例">'+PRESETS.map(p=>'<button class="vr-preset" type="button" data-ratio="'+p[0]+'" aria-pressed="'+(p[0]===ratio)+'"><span class="vr-shape" style="aspect-ratio:'+p[0].replace(":","/")+'"></span><b>'+p[0]+'</b><small>'+p[1]+'</small></button>').join("")+'<button type="button" class="vr-preset" data-ratio="custom" aria-pressed="false"><b>自定义</b><small>宽 : 高</small></button></div><div id="vr-custom" class="vr-custom" hidden><label>宽 <input id="vr-rw" type="number" min="1" max="100" value="6"></label><label>高 <input id="vr-rh" type="number" min="1" max="100" value="7"></label></div><p id="vr-ratio-note" class="vr-note"></p><button id="vr-pin" type="button" class="btn btn-sm" aria-pressed="false">设为常用比例</button><small class="vr-note" id="vr-pin-note" role="status"></small>'
 +'<h3>③ 画面如何适配</h3><div class="vr-modes" role="group" aria-label="画面适配方式"><label><input name="vr-mode" type="radio" value="blur" checked><span><b>模糊背景补齐</b><small>推荐 · 不裁掉原画面</small></span></label><label><input name="vr-mode" type="radio" value="solid"><span><b>纯色补边</b><small>适合字幕及课件</small></span></label><label><input name="vr-mode" type="radio" value="crop"><span><b>铺满裁切</b><small>可调整取景，会裁掉边缘</small></span></label><label class="vr-ai-choice"><input name="vr-mode" type="radio" value="smart"><span><b>AI 智能适配 <em>测试</em></b><small>本地识别人物、主体、文字 · 安全回退</small></span></label></div><div id="vr-ai-panel" class="vr-ai-panel" hidden><div class="vr-ai-top"><b>AI构图助手</b><span>本地免费</span></div><p class="vr-note">同一比例不下载模型。快速判断先查人物和主体（约6.2 MiB）；若已确定应保留全画面，就不下载文字模型。需要裁切时才检查字幕。也可直接完整识别（约14 MiB）。所有分析仅在本机进行。AI是关键帧抽样，不保证每帧准确；不能重排已合成字幕。</p><button type="button" class="btn btn-primary" id="vr-ai-analyze" disabled>快速判断能否裁切</button><button type="button" class="btn" id="vr-ai-full" disabled>完整识别（含字幕）</button><button type="button" class="btn" id="vr-ai-stop" hidden>取消分析</button><button type="button" class="btn" id="vr-ai-safe" disabled>立即安全补边（无需AI）</button><progress id="vr-ai-progress" max="100" value="0" hidden></progress><p id="vr-ai-status" class="vr-note" role="status" aria-live="polite">选好视频后，点击分析。</p><div id="vr-ai-info" hidden><div class="vr-ai-stats"><span id="vr-ai-face"></span><span id="vr-ai-object"></span><span id="vr-ai-text"></span></div><p id="vr-ai-recommend" class="vr-ai-recommend"></p><label class="vr-check"><input type="checkbox" id="vr-ai-allow">允许AI跟随裁切（仍可能遗漏未检测内容）</label><label class="vr-check"><input type="checkbox" id="vr-ai-boxes" checked>显示最近抽样识别框（不写入成片）</label></div></div><label id="vr-bg-field" class="vr-inline" hidden>补边颜色 <input type="color" id="vr-bg" value="#101827"></label><div id="vr-position" hidden><label class="vr-field">水平取景位置 <input type="range" id="vr-x" min="0" max="100" value="50"></label><label class="vr-field">垂直取景位置 <input type="range" id="vr-y" min="0" max="100" value="50"></label><button class="btn btn-sm" id="vr-center" type="button">恢复居中</button></div><label class="vr-check"><input type="checkbox" id="vr-safe" checked>显示安全区域参考线（不写入成片）</label><label class="vr-check"><input type="checkbox" id="vr-protect" checked>将完整画面缩进安全区域（可避免边缘字幕受遮挡）</label><p class="vr-note">安全区域是保守参考，不是各平台精确 UI。实际遮挡随设备、评论、标题长度及版本而变化。</p></section>'
 +'<section class="vr-card vr-preview"><div class="vr-preview-head"><h3>实时预览</h3><span id="vr-size">1080 × 1920</span></div><div class="vr-stage"><div id="vr-frame" class="vr-frame"><canvas id="vr-canvas" width="1080" height="1920" aria-label="输出画面预览"></canvas><canvas id="vr-ai-overlay" aria-hidden="true" hidden></canvas><div id="vr-guide" class="vr-guide"><span>建议内容安全区</span></div><div id="vr-placeholder" class="vr-placeholder"><b>选择视频后预览</b><small>预览比例与导出一致</small></div></div></div><video id="vr-source" preload="auto" playsinline aria-hidden="true" tabindex="-1"></video><div class="vr-playbar"><button class="btn" id="vr-play" type="button" disabled>▶ 播放</button><input id="vr-seek" type="range" min="0" max="1" step=".01" value="0" aria-label="视频进度" disabled><span id="vr-time">00:00 / 00:00</span></div><div id="vr-impact" class="vr-impact">原视频信息将显示在这里。</div><div class="vr-export"><h3>④ 导出视频</h3><div class="vr-options"><label class="vr-field">清晰度<select id="vr-quality"><option value="1080">高清 1080 档（推荐）</option><option value="720">标准 720 档</option><option value="480">轻量 480 档</option></select></label><label class="vr-field">帧率<select id="vr-fps"><option value="30">30 帧/秒</option><option value="24">24 帧/秒</option><option value="25">25 帧/秒</option></select></label><label class="vr-field">格式<select id="vr-format">'+formats.map(f=>'<option value="'+f.ext+'">'+f.label+'</option>').join("")+'</select></label></div><p class="vr-note" id="vr-format-note"></p><button id="vr-short" type="button" class="btn" disabled>试转前 5 秒</button> <button id="vr-export" class="btn btn-primary" type="button" disabled>开始转换</button><button id="vr-cancel" class="btn" type="button" hidden>取消转换</button><progress id="vr-progress" max="100" value="0" hidden></progress><p id="vr-status" role="status" aria-live="polite">等待选择视频。</p><details class="vr-multi"><summary>多比例导出 · 同时预览构图</summary><p class="vr-note">勾选 2 至 3 种比例后依次转换。批量使用安全区补边，保留原画面，单个结果可单独下载。请给设备预留内存。</p><div class="vr-targets"></div><button type="button" id="vr-many" class="btn" disabled>开始批量转换</button><div id="vr-saves"></div></details><div id="vr-result" hidden><video id="vr-output" controls playsinline preload="metadata"></video><a id="vr-download" class="btn btn-primary" download>下载成片</a><p id="vr-result-info"></p></div><p class="vr-note">转换采用浏览器本地逐帧编码，耗时取决于视频时长、尺寸和设备性能，无需播放录屏。输出会重新编码，画质、帧率与原片可能不同。建议电脑端新版 Chrome / Edge；若 MP4 编码不受支持，可尝试 WebM，但需核对平台格式要求。</p></div></section></div>'
 +'<section class="vr-card vr-platforms"><h3>各平台比例参考 · 2026-12-24</h3><p class="vr-note">以下是视频画面比例与发布场景建议，并非封面尺寸。仅 YouTube 和西瓜横屏注明已核实的官方场景；其余为构图建议，非强制上传标准。实际规格以投稿端提示为准。</p><div class="vr-table-wrap"><table><thead><tr><th>平台</th><th>推荐比例</th><th>适合场景与注意事项</th><th>选择</th></tr></thead><tbody>'+platforms.map((p,i)=>'<tr><td><a href="'+p[4]+'" target="_blank" rel="noopener noreferrer">'+p[0]+'</a></td><td><b>'+p[1]+'</b><small>'+dimensions(p[1],1080).join(" × ")+'</small></td><td><b>'+p[2]+'</b><small>'+p[3]+'</small></td><td><button class="btn btn-sm" data-platform="'+i+'" type="button">使用</button></td></tr>').join("")+'</tbody></table></div><p class="vr-note">视频号 6:7 等可能是封面或特定展示裁切，不将其误写成视频强制规格。需要任意比例时可自定义；AI测试模式可以检测人脸、常见主体和文字位置，但不会自动重排原视频中的文字。</p><p class="vr-note">媒体引擎：<a href="https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz" target="_blank" rel="noopener noreferrer">Mediabunny 1.66.8（对应源代码）</a> · <a href="/vendor/mediabunny-LICENSE.txt" target="_blank" rel="noopener">MPL-2.0 许可</a>。本地AI模型及许可：<a href="/vendor/video-ai/licenses/NOTICE.txt" target="_blank" rel="noopener">开源组件与模型说明</a>。</p></section>';
 const video=$("#vr-source");video.style.cssText="position:absolute;width:1px;height:1px;clip-path:inset(100%);pointer-events:none;opacity:0";const canvas=$("#vr-canvas"),ctx=canvas.getContext("2d",{alpha:false});
 const status=$("#vr-status"), fileInput=$("#vr-file"), seek=$("#vr-seek"), result=$("#vr-result"), guide=$("#vr-guide");
 const time=v=>Math.floor(v/60).toString().padStart(2,"0")+":"+Math.floor(v%60).toString().padStart(2,"0");
 const mode=()=>root.querySelector('[name=vr-mode]:checked').value;
 const short=()=>Number($("#vr-quality").value);
 const safeMargins=()=>canvas.height>canvas.width?[.08,.12,.18,.22]:[.06,.10,.10,.15];
 const message=(m,bad=false)=>{status.textContent=m;status.classList.toggle("vr-error",bad);};
 function getRatio(){return ratio==="custom"?$("#vr-rw").value+":"+$("#vr-rh").value:ratio;}
 const batchUrls=[],multi=$(".vr-multi"),targets=$(".vr-targets"),links=$("#vr-saves");
 for(const r of ["9:16","16:9","16:10","1:1","3:4"]){
  const label=document.createElement("label");
  label.innerHTML='<canvas width="144" height="90"></canvas><span><input type="checkbox" value="'+r+'"> '+r+'</span>';
  targets.append(label);
 }
 function resetBatch(){while(batchUrls.length)URL.revokeObjectURL(batchUrls.pop());links.replaceChildren()}
 function thumbs(){
   if(!multi.open||!file||video.readyState<2)return;
   for(const c of $$("label canvas").filter(c=>targets.contains(c))){
     const [w,h]=dimensions(c.parentNode.querySelector("input").value,96);
     c.width=w;c.height=h;
     paint(c.getContext("2d"),video.videoWidth,video.videoHeight,{...options(w,h),m:"blur",protect:true},r=>c.getContext("2d").drawImage(video,r.x,r.y,r.w,r.h));
   }
 }
 multi.ontoggle=thumbs;video.addEventListener("seeked",thumbs);
 function clearResult(){result.hidden=true;$("#vr-output").pause();$("#vr-output").removeAttribute("src");$("#vr-output").load();if(resultUrl)URL.revokeObjectURL(resultUrl);resultUrl=null;$("#vr-download").removeAttribute("href");}
 function sameAspect(){return !!(file&&video.videoWidth&&video.videoHeight&&video.videoWidth*canvas.height===video.videoHeight*canvas.width);}
 function options(w,h){return {m:mode(),bg:$("#vr-bg").value,protect:$("#vr-protect").checked&&mode()!=="crop",x:Number($("#vr-x").value)/100,y:Number($("#vr-y").value)/100,margins:safeMargins(),w,h,smartPlan,allowSmart:$("#vr-ai-allow").checked};}
 function paint(context,sw,sh,o,blit,t=0){
  const {w,h,bg,margins}=o;let {m,protect,x,y}=o;
  if(m==="smart"){
   if(o.allowSmart&&o.smartPlan?.kind==="crop"){m="crop";protect=false;const p=VideoSmart.position(o.smartPlan,t);x=p.x;y=p.y;}
   else {m="blur";protect=true;x=y=.5;}
  }
  context.fillStyle=bg;context.fillRect(0,0,w,h);
  if(m==="blur"){
   const r=rect(sw,sh,w,h,true);
   context.save();context.filter="blur("+Math.max(12,Math.round(Math.min(w,h)*.025))+"px)";blit(r);context.restore();
   context.fillStyle="rgba(8,15,28,.24)";context.fillRect(0,0,w,h);
  }
  const r=rect(sw,sh,w,h,m==="crop",x,y,protect?margins:[0,0,0,0]);blit(r);return r;
 }
 function draw(){
  const o=options(canvas.width,canvas.height);
  ctx.fillStyle=o.bg;ctx.fillRect(0,0,o.w,o.h);
  if(!file||video.readyState<2||!video.videoWidth){$("#vr-ai-overlay").hidden=true;return;}
  const r=paint(ctx,video.videoWidth,video.videoHeight,o,r=>ctx.drawImage(video,r.x,r.y,r.w,r.h),video.currentTime);
  const overlay=$("#vr-ai-overlay"),frame=scanResult&&window.VideoSmart?VideoSmart.nearest(scanResult,video.currentTime):null;
  overlay.hidden=!(mode()==="smart"&&$("#vr-ai-boxes").checked&&frame&&(!scanResult.shortCircuit||Math.abs(frame.t-video.currentTime)<.24));
  if(!overlay.hidden){if(overlay.width!==canvas.width||overlay.height!==canvas.height){overlay.width=canvas.width;overlay.height=canvas.height;}
   const oc=overlay.getContext("2d");oc.clearRect(0,0,overlay.width,overlay.height);oc.lineWidth=Math.max(2,Math.min(o.w,o.h)/240);
   for(const b of frame.boxes){oc.strokeStyle=b.kind==="text"?"#ffd36b":b.kind==="face"?"#75eabf":"#50bfff";oc.strokeRect(r.x+b.x*r.w,r.y+b.y*r.h,(b.r-b.x)*r.w,(b.b-b.y)*r.h);}
  }
 }
 function updateTime(){seek.value=video.currentTime||0;$("#vr-time").textContent=time(video.currentTime||0)+" / "+time(Number.isFinite(mediaDuration)?mediaDuration:0);}
 function tick(){if(disposed)return;draw();updateTime();if(!video.paused&&!video.ended)raf=requestAnimationFrame(tick);}
 function refresh(){
  let valid=true;try{let [w,h]=dimensions(getRatio(),short());canvas.width=w;canvas.height=h;$("#vr-frame").style.aspectRatio=w+"/"+h;$("#vr-frame").style.setProperty("--vr-aspect",w/h);$("#vr-size").textContent=w+" × "+h+" px";}catch(e){valid=false;$("#vr-size").textContent="无效比例";message(e.message,true);}
  const pin=$("#vr-pin");
  pin.hidden=ratio==="custom";
  pin.setAttribute("aria-pressed",String(pinned===ratio));
  pin.textContent=ratio===pinned?"取消常用比例 "+ratio:"将 "+ratio+" 设为常用比例";
  $("#vr-pin-note").textContent=pinned?" 下次在本机默认使用 "+pinned:"";
  const p=PRESETS.find(p=>p[0]===ratio);$("#vr-ratio-note").textContent=p?p[2]+"。"+p[3]:"自定义视频画面比例；请核对发布平台要求。";
  const m=mode();$("#vr-bg-field").hidden=m!=="solid";$("#vr-position").hidden=m!=="crop";$("#vr-protect").disabled=!!active||m==="crop"||m==="smart";
  guide.hidden=!$("#vr-safe").checked;
  $("#vr-ai-panel").hidden=m!=="smart";
  $("#vr-ai-analyze").disabled=!file||!!analysis||!!active||!formats.length;$("#vr-ai-safe").disabled=!file||!!active||!formats.length;$("#vr-ai-full").disabled=$("#vr-ai-analyze").disabled;
  $("#vr-ai-stop").hidden=!analysis;$("#vr-ai-progress").hidden=!analysis;
  fileInput.disabled=!!analysis||!!active;
  $("#vr-ai-status").textContent=!analysis&&!scanResult&&sameAspect()?"原视频与目标比例一致，不需要裁切；不用下载模型，可直接开始转换。":smartMessage;
  $("#vr-ai-info").hidden=!scanResult;
  smartPlan=scanResult&&file&&valid?VideoSmart.plan(scanResult,video.videoWidth,video.videoHeight,canvas.width,canvas.height,safeMargins()):null;
  if(scanResult){
   $("#vr-ai-face").textContent="人脸框 "+scanResult.counts.face;
   $("#vr-ai-object").textContent="主体框 "+scanResult.counts.object;
   $("#vr-ai-text").textContent=scanResult.shortCircuit?"文字：未检查":"文字框 "+scanResult.counts.text;
   $("#vr-ai-recommend").textContent=smartPlan?.reason||"调整比例后查看建议";
   $("#vr-ai-recommend").classList.toggle("safe",smartPlan?.kind==="crop");
  }
  $("#vr-ai-allow").disabled=!!active||!!analysis||smartPlan?.kind!=="crop";
  if(smartPlan?.kind!=="crop")$("#vr-ai-allow").checked=false;
  $("#vr-ai-boxes").disabled=!!active;
  const [l,t,r,b]=safeMargins();Object.assign(guide.style,{left:l*100+"%",top:t*100+"%",right:r*100+"%",bottom:b*100+"%"});
  if(file&&video.videoWidth&&valid){
   const a=video.videoWidth/video.videoHeight, d=canvas.width/canvas.height, keep=Math.min(a/d,d/a);
   $("#vr-impact").textContent=m==="crop"?(keep<.999?"⚠ 裁切将舍弃约 "+Math.round((1-keep)*100)+"% 原始画面面积，请检查人物与字幕。":"原始与目标比例一致，无需裁切。"):"✓ 完整保留原始画面"+($("#vr-protect").checked?"，缩进建议安全区。":"，空白区域使用背景填充。");
   if(m==="smart"){
    $("#vr-impact").textContent=smartPlan?.kind==="crop"&&$("#vr-ai-allow").checked?"⚠ AI关键帧跟随裁切已启用；检查全片，未识别内容仍可能裁掉。":smartPlan?"✓ AI智能适配：完整画面 + 安全区补边":sameAspect()?"✓ 比例一致，无需AI裁切，可直接转换。":"AI模式待分析，先预览完整画面。";
   }
   $("#vr-impact").classList.toggle("warning",(m==="crop"&&keep<.999)||(m==="smart"&&!!$("#vr-ai-allow").checked));
  }
  $("#vr-export").disabled=!valid||!file||video.readyState<2||!!active||!!analysis||!formats.length||(m==="smart"&&!scanResult&&!sameAspect());
  $("#vr-short").disabled=$("#vr-export").disabled;
  $("#vr-many").disabled=!file||video.readyState<2||!!active||!!analysis||!formats.length;
  thumbs();
  const f=formats.find(x=>x.ext===$("#vr-format").value);
  $("#vr-format-note").textContent=f?(f.ext==="mp4"?"MP4（H.264/AAC），常见平台兼容性更好；实际编码能力由设备决定。":"当前选择 WebM；部分国内平台可能不支持，请先确认。"):"当前浏览器不支持本工具需要的编码格式。请使用新版 Chrome 或 Edge。";
  draw();
 }
 function chooseRatio(r){ratio=r;$$(".vr-preset").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.ratio===r)));$("#vr-custom").hidden=r!=="custom";refresh();}
 function selectPlatform(i){if(active)return;$("#vr-platform").value=String(i);if(i===""){ $("#vr-platform-note").textContent="点击下方比例，或选择具体发布场景。";return;}const p=platforms[Number(i)];if(!p)return;chooseRatio(p[1]);$("#vr-platform-note").textContent=p[0]+" · "+p[2]+"。"+p[3];}
 async function setFile(f){
  if(active||analysis||!f)return;
  if(!/\.(mp4|mov|m4v|webm|mkv)$/i.test(f.name)){message("请选择 MP4、MOV、M4V、WebM 或 MKV 视频文件。",true);return;}
  const header=new Uint8Array(await f.slice(0,16).arrayBuffer());const mp4=String.fromCharCode(...header.slice(4,8));if(!["ftyp","moov","mdat","wide","free"].includes(mp4)&&!(header[0]===0x1a&&header[1]===0x45&&header[2]===0xdf&&header[3]===0xa3)){message("文件不是支持的视频容器。",true);return;}
  if(active||analysis||disposed)return;
  if(f.size>500*1024*1024){message("请选小于 500 MB 的视频，避免浏览器内存不足。",true);return;}
  resetBatch();scanResult=null;smartPlan=null;smartMessage="选好视频后，点击分析。";$("#vr-ai-allow").checked=false;clearResult();video.pause();cancelAnimationFrame(raf);file=null;mediaDuration=0;video.removeAttribute("src");video.load();if(srcUrl)URL.revokeObjectURL(srcUrl);srcUrl=URL.createObjectURL(f);const id=++loadId;
  $("#vr-fileinfo").textContent=f.name+" · "+(f.size/1048576).toFixed(1)+" MB · 读取中";$("#vr-placeholder").hidden=false;$("#vr-play").disabled=seek.disabled=true;refresh();message("读取本地视频中…");
  video.src=srcUrl;video.load();
  try{await new Promise((ok,no)=>{if(video.readyState>=2){ok();return;}const timer=setTimeout(()=>done(Error("读取超时")),15000);function done(e){clearTimeout(timer);video.removeEventListener("loadeddata",loaded);video.removeEventListener("error",failed);e?no(e):ok();}const loaded=()=>done(),failed=()=>done(Error("浏览器无法解码该视频"));video.addEventListener("loadeddata",loaded);video.addEventListener("error",failed);});
   if(id!==loadId||disposed)return;
   // MediaRecorder WebM may omit the duration header. Use the existing local demuxer
   // only for those files. Keep the 10-minute limit and the final duration check.
   let seconds=video.duration;
   if(!(Number.isFinite(seconds)&&seconds>0)&&video.videoWidth){
    message("正在从本地录制数据读取时长…");
    const M=await loadEngine();if(id!==loadId||disposed)return;
    const probe=new M.Input({source:new M.BlobSource(f),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
    try{seconds=await probe.computeDuration();}finally{probe.dispose();}
    if(id!==loadId||disposed)return;
   }
   if(!Number.isFinite(seconds)||seconds<=0||!video.videoWidth)throw Error("无法读取视频时长或尺寸");
   mediaDuration=seconds;
   if(mediaDuration>600)throw Error("此网页版本支持 10 分钟以内视频");
   file=f;$("#vr-placeholder").hidden=true;$("#vr-fileinfo").textContent=f.name+" · "+video.videoWidth+" × "+video.videoHeight+" · "+time(mediaDuration)+" · "+(f.size/1048576).toFixed(1)+" MB";seek.max=mediaDuration;seek.disabled=$("#vr-play").disabled=false;updateTime();message("视频已就绪，选择比例并预览。");refresh();
  }catch(e){if(id!==loadId||disposed)return;file=null;$("#vr-fileinfo").textContent=f.name+" · 无法读取";message(e.message+"。建议使用 MP4（H.264/AAC）。",true);refresh();}
 }
 async function preview(){if(!file||active||analysis)return;try{if(!video.paused){video.pause();return;}if(video.ended)video.currentTime=0;await video.play();}catch(e){message("无法播放："+e.message,true);}}
 function cancelAnalysis(reason="AI分析已取消，普通转换不受影响。"){
  const j=analysis;if(!j)return;analysis=null;j.cancelled=true;j.cancel?.();smartMessage=reason;
  if(!disposed)refresh();
 }
 async function beginAnalysis(full=false){
  if(!file||active||analysis)return;
  if(!full&&sameAspect()){scanResult=null;smartPlan=null;$("#vr-ai-allow").checked=false;refresh();return;}
  const composition=full?null:{sw:video.videoWidth,sh:video.videoHeight,w:canvas.width,h:canvas.height,margins:safeMargins().slice()};
  const j={cancelled:false};analysis=j;clearResult();scanResult=null;smartPlan=null;$("#vr-ai-allow").checked=false;video.pause();
  smartMessage="加载本地解码组件和AI代码…";$("#vr-ai-progress").removeAttribute("value");refresh();
  try{
   const [M,Smart]=await Promise.all([loadEngine(),loadSmart()]);if(analysis!==j)return;
   const scan=await Smart.scan(file,M,{duration:mediaDuration,job:j,composition,progress:p=>{
    if(analysis!==j)return;smartMessage=p.text;$("#vr-ai-status").textContent=smartMessage;
    if(p.total)$("#vr-ai-progress").value=Math.round(p.done/p.total*100);else $("#vr-ai-progress").removeAttribute("value");
   }});
   if(analysis!==j)return;scanResult=scan;smartMessage=scan.shortCircuit?("快速判断完成：已检查 "+scan.frames.length+" 处关键帧，无需等待文字模型。可直接完整补边转换，或选“完整识别”查看文字框。"):"完成：抽样 "+scan.frames.length+" 帧（"+scan.decoded+" 帧解码成功）。识别框是抽样参考，不是逐帧准确结果。"+(scan.errors.length?" 部分模型未成功初始化，已自动保守回退。可重试AI分析。":"");
  }catch(e){if(analysis===j){smartMessage="AI分析未完成："+e.message+"。请切换普通补边，或重新尝试。";}}
  finally{if(analysis===j){analysis=null;refresh();}}
 }
 function lock(on){
  $$("input,select,.vr-preset,[data-platform],#vr-pin,#vr-center,#vr-play").forEach(e=>e.disabled=on||(!file&&(e===seek||e.id==="vr-play")));
  $("#vr-short").disabled=on;$("#vr-many").disabled=on;$("#vr-ai-analyze").disabled=on;$("#vr-ai-full").disabled=on;$("#vr-export").disabled=on;$("#vr-cancel").hidden=!on;$("#vr-progress").hidden=!on;$("#vr-drop").classList.toggle("disabled",on);
  if(!on)refresh();
 }
 function stop(reason){
  const job=active;if(!job)return;
  active=null;job.cancelled=true;if(job.conversion)job.conversion.cancel().catch(()=>{});
  if(job.input)job.input.dispose();
  if(!disposed){lock(false);message(reason||"已取消，未生成文件。",false);}
 }
 async function start(trial=false,batch=""){
  if(active||analysis||!file||(!batch&&mode()==="smart"&&!scanResult&&!sameAspect()))return;
  const f=formats.find(x=>x.ext===$("#vr-format").value);if(!f)return;
  clearResult();video.pause();
  const [w,h]=batch?dimensions(batch,short()):[canvas.width,canvas.height];
  const job={f,w,h,cancelled:false};
  const length=trial?Math.min(5,mediaDuration):mediaDuration,began=performance.now();
  const opt=options(job.w,job.h),fps=Number($("#vr-fps").value);active=job;lock(true);$("#vr-progress").value=0;message("加载本地编码引擎…");
  if(batch){opt.m="blur";opt.protect=true}
  try{
   const M=await loadEngine();if(active!==job)return;
   const input=job.input=new M.Input({source:new M.BlobSource(file),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
   const sourceVideo=await input.getVideoTracks(),sourceAudio=await input.getAudioTracks();
   if(active!==job)return;
   if(sourceVideo.length!==1)throw Error("暂不支持多个视频轨的文件，请先导出为单视频轨");
   const out=new M.Output({format:f.ext==="mp4"?new M.Mp4OutputFormat({fastStart:"in-memory"}):new M.WebMOutputFormat(),target:new M.BufferTarget()});
   const frameCanvas=document.createElement("canvas");frameCanvas.width=job.w;frameCanvas.height=job.h;const frameCtx=frameCanvas.getContext("2d",{alpha:false});
   message("分析原视频和音轨…");
   const conversion=job.conversion=await M.Conversion.init({input,output:out,...(trial&&mediaDuration>5?{trim:{start:0,end:5}}:{}),
    video:{codec:f.codec,forceTranscode:true,frameRate:fps,quality:short()===1080?M.QUALITY_HIGH:M.QUALITY_MEDIUM,
     processedWidth:job.w,processedHeight:job.h,
     process:sample=>{paint(frameCtx,sample.displayWidth,sample.displayHeight,opt,r=>sample.draw(frameCtx,r.x,r.y,r.w,r.h),sample.timestamp);return frameCanvas;}},
    audio:{codec:f.audio},showWarnings:false});
   if(active!==job){await conversion.cancel().catch(()=>{});return;}
   if(!conversion.isValid||conversion.discardedTracks.some(x=>sourceVideo.includes(x.track)||sourceAudio.includes(x.track)))throw Error("当前浏览器无法对视频或原音轨进行完整编码；请尝试其他格式或新版 Chrome / Edge");
   conversion.onProgress=(p,t)=>{if(active!==job)return;const pct=Math.max(0,Math.min(99,Math.floor(100*p)));$("#vr-progress").value=pct;const eta=(performance.now()-began)/1000*(1-p)/p;message((batch?batch+" · ":"")+"转换中 "+pct+"%"+(p>.05&&p<1?" · 约剩 "+Math.ceil(eta)+" 秒":""));};
   await conversion.execute();if(active!==job)return;
   const buffer=out.target.buffer;if(!buffer||buffer.byteLength<1000)throw Error("编码结果为空");
   const blob=new Blob([buffer],{type:f.type});
   // Check the actual container, dimensions, duration and audio track before showing the download.
   const check=new M.Input({source:new M.BlobSource(blob),formats:[M.MP4,M.QTFF,M.WEBM,M.MATROSKA]});
   try{
    const [v,a,d]=await Promise.all([check.getPrimaryVideoTrack(),check.getAudioTracks(),check.computeDuration()]);
    if(!v||await v.getDisplayWidth()!==job.w||await v.getDisplayHeight()!==job.h)throw Error("输出视频尺寸不正确");
    if(a.length!==sourceAudio.length)throw Error("输出音轨数与原视频不一致");
    if(!Number.isFinite(d)||Math.abs(d-length)>Math.max(.4,length*.015))throw Error("输出时长与原视频不匹配");
   }finally{check.dispose();}
   if(active!==job)return;
   if(batch){
     const a=document.createElement("a");a.href=URL.createObjectURL(blob);batchUrls.push(a.href);
     a.download=file.name.replace(/\.[^.]+$/,"")+"_"+w+"x"+h+"."+f.ext;
     a.textContent="下载 "+batch+" · "+w+" × "+h+" · "+(blob.size/1048576).toFixed(1)+" MiB";
     links.append(a);message("已完成 "+batch+"，请下载检查。");return true;
   }
   clearResult();resultUrl=URL.createObjectURL(blob);const player=$("#vr-output");player.src=resultUrl;const save=$("#vr-download");save.href=resultUrl;save.download=file.name.replace(/\.[^.]+$/,"")+(trial?"_preview_":"_")+job.w+"x"+job.h+"."+f.ext;result.hidden=false;
   $("#vr-result-info").textContent=job.w+" × "+job.h+" · "+f.ext.toUpperCase()+" · "+(blob.size/1048576).toFixed(2)+" MB · "+(sourceAudio.length?"原音轨已保留（"+sourceAudio.length+" 条）":"原片无音轨");
   message(trial?"试转完成，请回放核对声音、构图和字幕。":"转换完成！已校验实际尺寸、时长及音轨。请试听和检查人物字幕，再下载。");
   player.onerror=()=>{clearResult();message("输出无法播放，请换用其他编码格式或降低清晰度。",true);};
  }catch(e){if(active===job)message("转换失败："+e.message,true);}
  finally{if(job.input)job.input.dispose();if(active===job){active=null;lock(false);$("#vr-progress").value=100;}}
 }
 $("#vr-pin").onclick=()=>{
  if(!PRESETS.some(p=>p[0]===ratio))return;
  try{
   if(pinned===ratio){localStorage.setItem(favoriteKey,"");pinned="";}
   else{localStorage.setItem(favoriteKey,ratio);pinned=ratio;}
   window.Account?.learningChanged();refresh();
  }catch{$("#vr-pin-note").textContent="本机未允许保存偏好。";}
 };
 $("#vr-platform").onchange=e=>selectPlatform(e.target.value);$$("[data-platform]").forEach(b=>b.onclick=()=>{selectPlatform(b.dataset.platform);root.querySelector(".vr-workspace").scrollIntoView({behavior:"smooth",block:"start"});});
 $$(".vr-preset").forEach(b=>b.onclick=()=>{selectPlatform("");chooseRatio(b.dataset.ratio);});
 ["vr-rw","vr-rh","vr-quality","vr-format","vr-safe","vr-protect","vr-bg","vr-x","vr-y","vr-ai-allow","vr-ai-boxes"].forEach(id=>$("#"+id).oninput=refresh);
 $$("[name=vr-mode]").forEach(b=>b.onchange=()=>{if(analysis&&mode()!=="smart")cancelAnalysis("已停止AI下载/分析，普通转换可继续。");else refresh();});
 $("#vr-center").onclick=()=>{$("#vr-x").value=$("#vr-y").value=50;refresh();};
 fileInput.onchange=()=>{setFile(fileInput.files[0]);fileInput.value="";};
 const drop=$("#vr-drop");drop.onkeydown=e=>{if(!active&&(e.key==="Enter"||e.key===" ")){e.preventDefault();fileInput.click();}};
 drop.ondragover=e=>{e.preventDefault();if(!active)drop.classList.add("drag");};drop.ondragleave=()=>drop.classList.remove("drag");drop.ondrop=e=>{e.preventDefault();drop.classList.remove("drag");setFile(e.dataTransfer.files[0]);};
 $("#vr-play").onclick=preview;seek.oninput=()=>{if(file&&!active)video.currentTime=Number(seek.value);};video.onseeked=()=>{draw();updateTime();if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(()=>{if(!disposed&&!active)draw();});};
 video.onplay=()=>{$("#vr-play").textContent="Ⅱ 暂停";cancelAnimationFrame(raf);tick();};
 video.onpause=()=>{$("#vr-play").textContent="▶ 播放";cancelAnimationFrame(raf);if(!video.ended)draw();};
 video.onended=()=>{draw();updateTime();};
 
 $("#vr-export").onclick=()=>start();
 $("#vr-short").onclick=()=>start(true);
 $("#vr-many").onclick=async()=>{
   const rs=$$(".vr-targets input:checked").map(e=>e.value);
   if(rs.length<2||rs.length>3){message("请选择 2 或 3 种比例。",true);return}
   if(batchUrls.length&&!confirm("重新批量转换将清除上一次的下载链接，继续吗？"))return;
   resetBatch();
   for(const r of rs)if(disposed||!await start(false,r))return;
   message("批量转换完成，尺寸、时长与音轨已核对。请分别下载。");
 };
 $("#vr-cancel").onclick=()=>stop("已取消，未生成文件。");$("#vr-ai-analyze").onclick=()=>beginAnalysis(false);$("#vr-ai-full").onclick=()=>beginAnalysis(true);$("#vr-ai-stop").onclick=()=>cancelAnalysis();$("#vr-ai-safe").onclick=()=>{if(active||!file)return;$('[name=vr-mode][value=solid]').checked=true;$("#vr-protect").checked=true;if(analysis)cancelAnalysis("已停止AI下载/分析，完整画面可直接转换。");else refresh();message("已选择安全补边，保留完整人物、字幕和原音轨；可开始转换。 ");};
 
 const beforeUnload=e=>{if(active||analysis){e.preventDefault();e.returnValue="";}};window.addEventListener("beforeunload",beforeUnload);
 const ob=new MutationObserver(()=>{if(root.isConnected)return;disposed=true;resetBatch();window.removeEventListener("iti:practice-merged",syncPin);if(analysis)cancelAnalysis("已离开工具");if(active)stop("已离开工具");video.pause();cancelAnimationFrame(raf);clearResult();if(srcUrl)URL.revokeObjectURL(srcUrl);window.removeEventListener("beforeunload",beforeUnload);ob.disconnect();});ob.observe(document.body,{childList:true,subtree:true});
 const requested=new URLSearchParams(location.search).get("open");
 function syncPin(){try{
   const r=localStorage.getItem(favoriteKey);pinned=PRESETS.some(p=>p[0]===r)?r:"";
   if(!file&&!requested&&!touched)chooseRatio(pinned||"9:16");
   else if(!active&&!analysis)refresh();
 }catch{}}
 let touched=false;
 root.addEventListener("click",()=>{touched=true},{once:true});
 window.addEventListener("iti:practice-merged",syncPin);
 if(requested==="bili")selectPlatform(platforms.findIndex(p=>p[0]==="B站"));
 else if(PRESETS.some(p=>p[0]===requested))chooseRatio(requested);
 else chooseRatio(ratio);
}
return {mount,dimensions,rect};
})();