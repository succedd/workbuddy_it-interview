/* IT智汇：本地视觉检测 worker。仅同源模型，检测位置，不识别身份。 */
"use strict";
let face=null,object=null;
const base="/vendor/video-ai/";
const norm=(d,w,h,kind)=>{
 const b=d.boundingBox,c=d.categories?.[0];if(!b||!c||!w||!h)return null;
 const clamp=x=>Math.max(0,Math.min(1,x)),x=clamp(b.originX/w),y=clamp(b.originY/h),r=clamp((b.originX+b.width)/w),bot=clamp((b.originY+b.height)/h);
 if(r<=x||bot<=y)return null;
 return {x,y,r,b:bot,score:c.score,kind,label:kind==="face"?"人脸":String(c.categoryName||"主体")};
};
async function init(){
 const V=await import(base+"mediapipe/vision_bundle.js");
 const vision=await V.FilesetResolver.forVisionTasks(base+"mediapipe/wasm");
 const errors=[];
 try{face=await V.FaceDetector.createFromOptions(vision,{baseOptions:{modelAssetPath:base+"models/face.tflite",delegate:"CPU"},canvas:new OffscreenCanvas(1,1),runningMode:"IMAGE",minDetectionConfidence:.55});}catch(e){errors.push("人脸："+e.message);}
 try{object=await V.ObjectDetector.createFromOptions(vision,{baseOptions:{modelAssetPath:base+"models/object.tflite",delegate:"CPU"},canvas:new OffscreenCanvas(1,1),runningMode:"IMAGE",scoreThreshold:.48,maxResults:8});}catch(e){errors.push("主体："+e.message);}
 return {face:!!face,object:!!object,errors};
}
self.onmessage=async e=>{
 const {id,type,bitmap}=e.data;
 try{
  if(type==="init"){self.postMessage({id,result:await init()});return;}
  if(type!=="detect"||!bitmap)throw Error("无效分析请求");
  const boxes=[],errors=[];let faceOK=!!face,objectOK=!!object;
  try{if(face)for(const d of face.detect(bitmap).detections||[]){const b=norm(d,bitmap.width,bitmap.height,"face");if(b)boxes.push(b);}}catch(err){faceOK=false;errors.push("人脸检测失败");}
  try{if(object)for(const d of object.detect(bitmap).detections||[]){const b=norm(d,bitmap.width,bitmap.height,"object");if(b&&b.r-b.x>.025&&b.b-b.y>.025)boxes.push(b);}}catch(err){objectOK=false;errors.push("主体检测失败");}
  self.postMessage({id,result:{boxes,faceOK,objectOK,errors}});
 }catch(err){self.postMessage({id,error:String(err?.message||err)});}
 finally{if(bitmap)bitmap.close();}
};
