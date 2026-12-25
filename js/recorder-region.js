/* Select a rectangle inside an explicitly shared source. No capture permission is requested here. */
(()=>{"use strict";
const abort=()=>new DOMException("已取消区域选择","AbortError");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
async function dimensions(video,signal){
 for(let i=0;i<100;i++){
  if(signal?.aborted)throw abort();
  if(video.videoWidth&&video.videoHeight)return [video.videoWidth,video.videoHeight];
  await new Promise(r=>setTimeout(r,100));
 }
 throw Error("共享画面尚未就绪");
}
async function select(host,video,sourceTrack,{signal}={}){
 const [sw,sh]=await dimensions(video,signal);
 if(signal?.aborted||sourceTrack.readyState==="ended")throw abort();
 return new Promise((resolve,reject)=>{
 let rect={x:0,y:0,width:sw,height:sh}, drag=null, disposed=false;
 host.innerHTML='<section class="rr-select"><p><b>框选录制区域</b> · 在共享画面中拖动框选，或输入像素坐标。仅编码框内画面，不是系统级任意桌面选区。</p><canvas tabindex="0" aria-label="共享画面选区预览" class="rr-canvas"></canvas><div class="rr-row"><label>左 <input type="number" min="0" step="1" size="5" class="rr-number"></label><label>上 <input type="number" min="0" step="1" size="5" class="rr-number"></label><label>宽 <input type="number" min="1" step="1" size="5" class="rr-number"></label><label>高 <input type="number" min="1" step="1" size="5" class="rr-number"></label></div><p role="status"></p><div class="rr-row"><button type="button" data-confirm>使用选区</button><button type="button" data-full>录完整画面</button><button type="button" data-cancel>取消录制</button></div><small>键盘方向键移动选区；数字输入可精确修改。采集源改变大小时按原始比例映射；窗口被遮挡或后台节流可能影响录制。</small></section>';
 const c=host.querySelector("canvas"),g=c.getContext("2d"),fields=[...host.querySelectorAll("input")],status=host.querySelector("[role=status]");
 const scale=Math.min(1,1200/sw,700/sh);c.width=Math.max(1,Math.round(sw*scale));c.height=Math.max(1,Math.round(sh*scale));c.style.aspectRatio=sw+"/"+sh;
 const sx=c.width/sw,sy=c.height/sh;
 function clean(r){let x=clamp(Math.round(Number(r.x)||0),0,sw-1),y=clamp(Math.round(Number(r.y)||0),0,sh-1);return {x,y,width:clamp(Math.round(Number(r.width)||1),1,sw-x),height:clamp(Math.round(Number(r.height)||1),1,sh-y)};}
 function update(r){rect=clean(r);fields.forEach((f,i)=>{f.value=[rect.x,rect.y,rect.width,rect.height][i];f.max=[sw-1,sh-1,sw-rect.x,sh-rect.y][i]});status.textContent="原画面 "+sw+"×"+sh+"；选区 "+rect.width+"×"+rect.height+"，坐标 ("+rect.x+", "+rect.y+")";}
 function render(){if(disposed)return;try{
 g.drawImage(video,0,0,c.width,c.height);
 const {x,y,width:w,height:h}=rect;g.fillStyle="rgba(0,0,0,.56)";
 g.fillRect(0,0,c.width,y*sy);g.fillRect(0,(y+h)*sy,c.width,c.height-(y+h)*sy);
 g.fillRect(0,y*sy,x*sx,h*sy);g.fillRect((x+w)*sx,y*sy,c.width-(x+w)*sx,h*sy);
 g.strokeStyle="#38bdf8";g.lineWidth=2;g.strokeRect(x*sx,y*sy,w*sx,h*sy);
 }catch(_){}}
 const timer=setInterval(render,100);
 function done(r,error){if(disposed)return;disposed=true;clearInterval(timer);signal?.removeEventListener("abort",cancel);sourceTrack.removeEventListener("ended",cancel);host.replaceChildren();if(error)reject(error);else resolve({...r,sourceWidth:sw,sourceHeight:sh,full:r.x===0&&r.y===0&&r.width===sw&&r.height===sh});}
 function cancel(){done(null,abort());}
 function point(e){
 const b=c.getBoundingClientRect(),k=Math.min(b.width/c.width,b.height/c.height),padX=(b.width-k*c.width)/2,padY=(b.height-k*c.height)/2;
 return {x:clamp((e.clientX-b.left-padX)/(k*sx),0,sw),y:clamp((e.clientY-b.top-padY)/(k*sy),0,sh)};
 }
 c.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;drag=point(e);c.setPointerCapture(e.pointerId);update({x:drag.x,y:drag.y,width:1,height:1});render();});
 c.addEventListener("pointermove",e=>{if(!drag)return;const p=point(e);update({x:Math.min(drag.x,p.x),y:Math.min(drag.y,p.y),width:Math.abs(drag.x-p.x),height:Math.abs(drag.y-p.y)});render();});
 c.addEventListener("pointerup",()=>{drag=null;});c.addEventListener("pointercancel",()=>{drag=null;});
 c.addEventListener("keydown",e=>{const dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0;if(!dx&&!dy)return;e.preventDefault();update({...rect,x:clamp(rect.x+dx*(e.shiftKey?10:1),0,sw-rect.width),y:clamp(rect.y+dy*(e.shiftKey?10:1),0,sh-rect.height)});render()});
 fields.forEach(f=>f.addEventListener("change",()=>{update({x:fields[0].value,y:fields[1].value,width:fields[2].value,height:fields[3].value});render()}));
 host.querySelector("[data-confirm]").onclick=()=>done(rect);host.querySelector("[data-full]").onclick=()=>done({x:0,y:0,width:sw,height:sh});host.querySelector("[data-cancel]").onclick=cancel;
 sourceTrack.addEventListener("ended",cancel,{once:true});signal?.addEventListener("abort",cancel,{once:true});update(rect);render();
 });
}
function capture(video,rect,{fps=30,maxWidth=Infinity,maxHeight=Infinity}={}){
 if(!video.videoWidth||!video.videoHeight)throw Error("共享画面尚未就绪");
 fps=clamp(Number(fps)||30,1,60);
 const scale=Math.min(1,(Number(maxWidth)||Infinity)/rect.width,(Number(maxHeight)||Infinity)/rect.height);
 const canvas=document.createElement("canvas");
 const even=n=>n<2?1:Math.max(2,Math.floor(n/2)*2);
 canvas.width=even(rect.width*scale);canvas.height=even(rect.height*scale);
 const ctx=canvas.getContext("2d",{alpha:false});let stopped=false,timer=0,callback=0,last=0;
 function paint(){
 if(stopped||video.readyState<2)return;
 const sx=video.videoWidth/rect.sourceWidth,sy=video.videoHeight/rect.sourceHeight;
 try{ctx.drawImage(video,rect.x*sx,rect.y*sy,rect.width*sx,rect.height*sy,0,0,canvas.width,canvas.height);last=performance.now()}catch(_){}
 }
 paint();
 const stream=canvas.captureStream(fps),track=stream.getVideoTracks()[0];if(!track)throw Error("当前浏览器无法生成区域录制画面");
 if(video.requestVideoFrameCallback){const tick=()=>{if(stopped)return;if(performance.now()-last>=1000/fps*.9)paint();callback=video.requestVideoFrameCallback(tick)};callback=video.requestVideoFrameCallback(tick);}
 timer=setInterval(()=>{if(performance.now()-last>1000/fps*1.5)paint()},1000/fps);
 function stop(){if(stopped)return;stopped=true;clearInterval(timer);if(callback)video.cancelVideoFrameCallback?.(callback);for(const t of stream.getTracks())if(t.readyState!=="ended")t.stop();canvas.width=canvas.height=1;}
 track.addEventListener("ended",stop,{once:true});
 return {track,stop,width:canvas.width,height:canvas.height};
}
window.RecorderRegion={select,capture};
})();
