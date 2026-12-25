/* Capability hints are not proof: inspect the actual browser-generated container. */
(()=>{"use strict";
const groups={
 h264:["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1.42001f,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2"],
 webm:["video/webm;codecs=vp8,opus","video/webm;codecs=vp9,opus","video/webm"],
 mp4:["video/mp4"]
};
const supports=m=>{try{return !!MediaRecorder.isTypeSupported?.(m)}catch(_){return false}};
function choices(){return Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,a.find(supports)||""]));}
function choose(kind,types){return kind==="auto"?(types.h264||types.webm||types.mp4||""):types[kind]||"";}
const container=m=>/^video\/mp4(?:;|$)/i.test(m||"")?"mp4":/^video\/webm(?:;|$)/i.test(m||"")?"webm":/ogg/i.test(m||"")?"ogv":"video";
const str=(a,p,n)=>String.fromCharCode(...a.slice(p,p+n));
function boxAt(a,p,end){
 if(p+8>end)return null;
 const d=new DataView(a.buffer,a.byteOffset,a.byteLength);let size=d.getUint32(p),header=8;
 if(size===1){if(p+16>end)return null;const big=d.getBigUint64(p+8);if(big>BigInt(Number.MAX_SAFE_INTEGER))return null;size=Number(big);header=16;}
 if(size===0)size=end-p;
 if(size<header||p+size>end)return null;
 return{type:str(a,p+4,4),start:p+header,end:p+size};
}
function scanMoov(a){
 const codecs=new Set(),nested=new Set(["moov","trak","mdia","minf","stbl"]);
 function walk(p,end,depth){
  if(depth>10)return;
  while(p+8<=end){
   const b=boxAt(a,p,end);if(!b)break;
   if(nested.has(b.type))walk(b.start,b.end,depth+1);
   if(b.type==="stsd"&&b.start+8<=b.end){
    const d=new DataView(a.buffer,a.byteOffset,a.byteLength),count=d.getUint32(b.start+4);let i=b.start+8;
    for(let n=0;n<Math.min(count,64)&&i<b.end;n++){
     const sample=boxAt(a,i,b.end);if(!sample)break;codecs.add(sample.type);
     // AAC object type 0x40 is found in DecoderConfigDescriptor under mp4a/esds.
     // If not verified, retain the more conservative MP4A label.
     if(sample.type==="mp4a"){
      const content=a.slice(sample.start,sample.end);
      for(let q=0;q+12<content.length;q++){
       if(str(content,q,4)!=="esds")continue;
       const esdsEnd=Math.min(content.length,q+Math.max(4,new DataView(content.buffer,content.byteOffset,content.byteLength).getUint32(Math.max(0,q-4))-4));
       for(let j=q+8;j+3<esdsEnd;j++)if(content[j]===4){
        let k=j+1,length=0,i2=0;
        while(k<esdsEnd&&i2++<4){const v=content[k++];length=(length<<7)|(v&127);if(!(v&128))break;}
        if(length>=13&&k+length<=esdsEnd&&content[k]===0x40){codecs.add("aac");break;}
       }
      }
     }
     i=sample.end;
    }
   }
   p=b.end;
  }
 }
 walk(0,a.length,0);return codecs;
}
async function actual(blob,mime){
 const id=container(mime||blob.type),head=new Uint8Array(await blob.slice(0,Math.min(blob.size,512*1024)).arrayBuffer());
 const ebml=head[0]===0x1a&&head[1]===0x45&&head[2]===0xdf&&head[3]===0xa3;
 if(!ebml&&(id==="mp4"||str(head,4,4)==="ftyp")){
  let p=0,found=new Set();
  // Skip huge mdat boxes by reading only their header, never the recording itself.
  for(let n=0;n<2000&&p+8<=blob.size;n++){
   const h=new Uint8Array(await blob.slice(p,p+16).arrayBuffer());if(h.length<8)break;
   const d=new DataView(h.buffer,h.byteOffset,h.byteLength);let length=d.getUint32(0),header=8;
   if(length===1&&h.length>=16){const b=d.getBigUint64(8);if(b>BigInt(Number.MAX_SAFE_INTEGER))break;length=Number(b);header=16;}
   if(length===0)length=blob.size-p;
   if(length<header||p+length>blob.size)break;
   if(str(h,4,4)==="moov"&&length<=8*1024*1024){found=scanMoov(new Uint8Array(await blob.slice(p,p+length).arrayBuffer()));break;}
   p+=length;
  }
  const map={avc1:"H.264",avc3:"H.264",vp09:"VP9",vp08:"VP8",av01:"AV1",hvc1:"HEVC",hev1:"HEVC",mp4a:found.has("aac")?"AAC":"MP4A（音频编码待确认）",Opus:"Opus"};
  const names=[...new Set([...found].filter(k=>k!=="aac").map(k=>map[k]||k))];
  const videoH264=found.has("avc1")||found.has("avc3");
  const audioKnown=found.has("aac"),hasKnownAudio=found.has("mp4a")||found.has("Opus");
  const supportedEntries=[...found].every(k=>["avc1","avc3","mp4a","aac"].includes(k));
  return {container:"mp4",label:"MP4 · "+(names.join(" / ")||"编码未确认"),verified:names.length>0,compatible:videoH264&&supportedEntries&&(!hasKnownAudio||audioKnown)};
 }
 if(id==="webm"||ebml){
  const t=new TextDecoder("latin1").decode(head),labels=[["V_VP8","VP8"],["V_VP9","VP9"],["V_AV1","AV1"],["A_OPUS","Opus"],["A_VORBIS","Vorbis"]].filter(([x])=>t.includes(x)).map(([,x])=>x);
  return{container:"webm",label:"WebM · "+(labels.join(" / ")||"编码未确认"),verified:!!labels.length,compatible:false};
 }
 return{container:id,label:id==="ogv"?"Ogg · 编码未确认":"浏览器原生 · 编码未确认",verified:false,compatible:false};
}
window.RecorderFormat={choices,choose,container,actual};
})();
