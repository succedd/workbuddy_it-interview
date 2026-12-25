/* IT智汇：本地视觉检测 worker。仅同源模型，检测位置，不识别身份。 */
"use strict";
let face=null,object=null,wasmURL=null;
const base="/vendor/video-ai/";
const specs={
 "mediapipe/wasm/vision_wasm_internal.wasm":{packed:2913102,raw:9574032,sha:"f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7"},
 "mediapipe/wasm/vision_wasm_nosimd_internal.wasm":{packed:2907768,raw:9448638,sha:"3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4"},
 "models/face.tflite":{packed:198779,raw:229746,sha:"b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f"},
 "models/object.tflite":{packed:3390778,raw:4602795,sha:"0720bf247bd76e6594ea28fa9c6f7c5242be774818997dbbeffc4da460c723bb"}
};
const norm=(d,w,h,kind)=>{
 const b=d.boundingBox,c=d.categories?.[0];if(!b||!c||!w||!h)return null;
 const clamp=x=>Math.max(0,Math.min(1,x)),x=clamp(b.originX/w),y=clamp(b.originY/h),r=clamp((b.originX+b.width)/w),bot=clamp((b.originY+b.height)/h);
 if(r<=x||bot<=y)return null;
 return {x,y,r,b:bot,score:c.score,kind,label:kind==="face"?"人脸":String(c.categoryName||"主体")};
};
async function init(id){
 const progress=p=>self.postMessage({id,progress:p});
 progress({text:"加载本地视觉引擎…"});
 const [V,{packedAsset}]=await Promise.all([import(base+"mediapipe/vision_bundle.js"),import(base+"resource-loader.js?v=4")]);
 const vision=await V.FilesetResolver.forVisionTasks(base+"mediapipe/wasm");
 const binary=await V.FilesetResolver.isSimdSupported()?"mediapipe/wasm/vision_wasm_internal.wasm":"mediapipe/wasm/vision_wasm_nosimd_internal.wasm";
 const packed=typeof DecompressionStream==="function";const resources={["视觉运行库"]:specs[binary][packed?"packed":"raw"],["人脸模型"]:specs["models/face.tflite"][packed?"packed":"raw"],["主体模型"]:specs["models/object.tflite"][packed?"packed":"raw"]};
 progress({text:"已确认视觉资源大小",resources});
 // Hide independent request latency, sharing at most two major model streams.
 // Settle promises immediately: a fast failure must not surface as an unhandled rejection
 // while the other verified file is still being read. No speculative model is fetched.
 const ac=new AbortController(),errors=[];
 const read=(path,label)=>packedAsset(path,specs[path],label,progress,ac.signal)
  .then(value=>({value}),error=>({error}));
 const runtime=read(binary,"视觉运行库"),faceFile=read("models/face.tflite","人脸模型");
 const objectFile=Promise.race([runtime,faceFile]).then(()=>read("models/object.tflite","主体模型"));
 try{
  const w=await runtime;if(w.error)throw w.error;
  wasmURL=URL.createObjectURL(new Blob([w.value],{type:"application/wasm"}));
  const fileset={...vision,wasmBinaryPath:wasmURL};
  try{
   const m=await faceFile;if(m.error)throw m.error;
   progress({text:"人脸模型本地初始化…"});
   face=await V.FaceDetector.createFromOptions(fileset,{baseOptions:{modelAssetBuffer:m.value,delegate:"CPU"},canvas:new OffscreenCanvas(1,1),runningMode:"IMAGE",minDetectionConfidence:.55});
  }catch(e){errors.push("人脸："+e.message);}
  try{
   const m=await objectFile;if(m.error)throw m.error;
   progress({text:"主体模型本地初始化…"});
   object=await V.ObjectDetector.createFromOptions(fileset,{baseOptions:{modelAssetBuffer:m.value,delegate:"CPU"},canvas:new OffscreenCanvas(1,1),runningMode:"IMAGE",scoreThreshold:.48,maxResults:8});
  }catch(e){errors.push("主体："+e.message);}
 }finally{
  ac.abort();if(wasmURL){URL.revokeObjectURL(wasmURL);wasmURL=null;}
 }
 return {face:!!face,object:!!object,errors};
}
self.onmessage=async e=>{
 const {id,type,bitmap}=e.data;
 try{
  if(type==="init"){self.postMessage({id,result:await init(id)});return;}
  if(type!=="detect"||!bitmap)throw Error("无效分析请求");
  const boxes=[],errors=[];let faceOK=!!face,objectOK=!!object;
  try{if(face)for(const d of face.detect(bitmap).detections||[]){const b=norm(d,bitmap.width,bitmap.height,"face");if(b)boxes.push(b);}}catch(err){faceOK=false;errors.push("人脸检测失败");}
  try{if(object)for(const d of object.detect(bitmap).detections||[]){const b=norm(d,bitmap.width,bitmap.height,"object");if(b&&b.r-b.x>.025&&b.b-b.y>.025)boxes.push(b);}}catch(err){objectOK=false;errors.push("主体检测失败");}
  self.postMessage({id,result:{boxes,faceOK,objectOK,errors}});
 }catch(err){self.postMessage({id,error:String(err?.message||err)});}
 finally{if(bitmap)bitmap.close();}
};
