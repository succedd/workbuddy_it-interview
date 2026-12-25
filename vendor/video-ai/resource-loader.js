/* IT智汇 · 同源AI资源下载：仅模型字节，显示进度、限停滞重试，支持取消。 */
export const base="/vendor/video-ai/";
const mb=n=>(n/1048576).toFixed(1);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
export async function fetchAsset(path,{label=path,total=0,signal,progress=()=>{},keep=true,idleMs=60000,attempts=2}={}){
 const url=new URL(path,self.location.origin);if(url.origin!==self.location.origin||!url.pathname.startsWith(base))throw Error("拒绝非本站AI资源");
 let last;
 for(let i=0;i<attempts;i++){
  if(signal?.aborted)throw Error("下载已取消");
  const ac=new AbortController();let timer,limit,heartbeat,reader,loaded=0,length=total,start=Date.now(),lastData=start;
  const cancel=()=>ac.abort();
  signal?.addEventListener("abort",cancel,{once:true});
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>ac.abort(),idleMs);};
  try{
   progress({label,loaded:0,total,attempt:i+1,text:label+"，连接下载"+(i?"（第"+(i+1)+"次）":"")+"…"});
   reset();limit=setTimeout(()=>ac.abort(),1200000);
   heartbeat=setInterval(()=>{if(Date.now()-lastData>=3000)progress({label,loaded,total:length,attempt:i+1,text:label+"，等待数据 "+Math.floor((Date.now()-lastData)/1000)+" 秒"+(i?"（第"+(i+1)+"次）":"")+"…"});},2000);
   const r=await fetch(url.href,{cache:"force-cache",credentials:"same-origin",redirect:"error",signal:ac.signal});
   if(!r.ok)throw Error("HTTP "+r.status);
   length=total||Number(r.headers.get("content-length"))||0;const chunks=[];
   if(r.body&&r.body.getReader){reader=r.body.getReader();let lastEmit=0;
    while(true){reset();const x=await reader.read();if(x.done)break;loaded+=x.value.byteLength;lastData=Date.now();if(keep)chunks.push(x.value);
     if(Date.now()-lastEmit>=180||loaded>=length){lastEmit=Date.now();progress({label,loaded,total:length,attempt:i+1,text:label+" "+mb(loaded)+(length?"/"+mb(length):"")+" MB"});}
    }
   }else{const a=new Uint8Array(await r.arrayBuffer());loaded=a.length;if(keep)chunks.push(a);}
   if(total&&loaded!==total)throw Error("文件大小校验失败（"+loaded+" / "+total+"）");
   progress({label,loaded,total:length||loaded,attempt:i+1,text:label+" 下载完成"});
   if(!keep)return;
   const out=new Uint8Array(loaded);let offset=0;for(const a of chunks){out.set(a,offset);offset+=a.length;}return out;
  }catch(e){if(signal?.aborted)throw Error("下载已取消");last=ac.signal.aborted?Error(label+"下载长时间无响应或超过单文件时限"):Error(label+"："+(e.message||e));if(i+1<attempts){progress({label,loaded,total,attempt:i+1,text:last.message+"，正在重试…"});await delay(750);}
  }finally{clearTimeout(timer);clearTimeout(limit);clearInterval(heartbeat);signal?.removeEventListener("abort",cancel);try{if(reader)await reader.cancel();}catch(_){}}
 }
 throw last||Error(label+"下载失败");
}
export async function packedAsset(path,meta,label,progress){
 const canInflate=typeof DecompressionStream==="function";
 const url=base+path+(canInflate?".gz":"")+"?v=packed-1";
 let bytes=await fetchAsset(url,{label,total:canInflate?meta.packed:meta.raw,progress});
 if(canInflate){progress({label,loaded:meta.packed,total:meta.packed,text:label+" 本地解压与校验…"});
  if(bytes[0]===31&&bytes[1]===139)bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
 }
 if(bytes.length!==meta.raw)throw Error(label+"解压大小校验失败");
 const digest=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
 if(digest!==meta.sha)throw Error(label+"完整性校验失败");
 return bytes;
}
