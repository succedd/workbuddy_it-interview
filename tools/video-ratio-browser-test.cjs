const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),assetRoot=process.env.ITI_VIDEO_QA_DIST==="1"?path.join(root,"dist"):root;
const {chromium}=require(path.join(root,"..","node_modules","playwright-core"));
const output=process.env.ITI_VIDEO_QA_OUTPUT||path.resolve(root,"..","video-ratio-qa");fs.mkdirSync(output,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2",".ico":"image/x-icon",".txt":"text/plain"};
const csp="default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' blob:; frame-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const server=http.createServer((req,res)=>{
 let u;try{u=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname)}catch{return res.writeHead(404).end()}
 if(/(^|\/)\.|\\|:|\x00/.test(u))return res.writeHead(404).end();
 const n=path.extname(u)?u.slice(1):"index.html";
 const file=path.resolve(assetRoot,n);if(!file.startsWith(assetRoot+path.sep)||!types[path.extname(file)])return res.writeHead(404).end();
 fs.readFile(file,(err,b)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{"Content-Type":types[path.extname(file)]+"; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":csp});res.end(b);});
});
let count=0;const check=(v,m)=>{assert.ok(v,m);console.log("PASS",++count,m)};
(async()=>{
 await new Promise(r=>server.listen(4401,"127.0.0.1",r));
 const browser=await chromium.launch({...(process.env.ITI_BROWSER_PATH?{executablePath:process.env.ITI_BROWSER_PATH}:{channel:"chrome"}),headless:true,args:["--autoplay-policy=no-user-gesture-required"]});
 try{
 const page=await browser.newPage({locale:"zh-CN",serviceWorkers:"block",viewport:{width:1440,height:960},acceptDownloads:true});
 page.setDefaultTimeout(60000);const errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>{const u=r.request().url();requests.push({u,method:r.request().method()});return /^http:\/\/127\.0\.0\.1:4401\/|^(blob:|data:|about:)/.test(u)?r.continue():r.abort()});
 const base="http://127.0.0.1:4401";
 await page.goto(base+"/tools");await page.waitForSelector('a[href="/tools/video-ratio"]');await page.getByRole("searchbox",{name:"搜索工具"}).fill("视频比例");
 check(await page.locator('.hub-tool[href="/tools/video-ratio"]').count()===1,"工具搜索");
 await page.goto(base+"/tools/video-ratio");await page.waitForSelector("#vr-canvas");
 check(await page.locator("#vr-export").isDisabled(),"未载入不能导出");
 check(await page.locator("#vr-protect").isChecked(),"默认开启内容安全区保护");
 const info=await page.evaluate(()=>({mp4:[...document.querySelector("#vr-format").options].map(x=>x.value),dims:VideoRatio.dimensions("9:16",1080),rect:VideoRatio.rect(16,9,1080,1920,false)}));console.log(info);
 check(info.dims[0]===1080&&info.dims[1]===1920,"高清竖屏准确尺寸");
 check(info.mp4.includes("mp4"),"提供 MP4/H.264/AAC 编码入口");
 // Trim a short fixture from an existing user-authorized, private original when supplied.
 const samplePath=path.join(output,"private-original-test.mp4"), hasOriginal=fs.existsSync(samplePath);
 if(hasOriginal){
  await page.evaluate(()=>{const i=document.createElement("input");i.id="qa-private";i.type="file";i.hidden=true;document.body.append(i);});
  await page.locator("#qa-private").setInputFiles(samplePath);
 }
 const sample=Buffer.from(await page.evaluate(async(hasOriginal)=>{
   const M=await import("/vendor/mediabunny-1.66.8.js");
   const output=new M.Output({format:new M.Mp4OutputFormat({fastStart:"in-memory"}),target:new M.BufferTarget()});
   if(hasOriginal){
    const file=document.querySelector("#qa-private").files[0];
    const input=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(file)});
    const c=await M.Conversion.init({input,output,trim:{start:0,end:2.3},video:{width:640,height:360,fit:"contain",codec:"avc"},audio:{codec:"aac"}});
    if(!c.isValid||c.discardedTracks.length)throw new Error("真实样本裁出失败 "+JSON.stringify(c.discardedTracks.map(x=>x.reason)));
    await c.execute();input.dispose();document.querySelector("#qa-private").remove();
   }else{
    // Synthetic visual only: no generated audio; video with no audio is also legitimate input.
    const c=document.createElement("canvas");c.width=640;c.height=360;const x=c.getContext("2d");
    const src=new M.CanvasSource(c,{codec:"avc",bitrate:M.QUALITY_MEDIUM});output.addVideoTrack(src,{frameRate:24});await output.start();
    for(let i=0;i<36;i++){x.fillStyle="#fff";x.fillRect(0,0,640,360);x.fillStyle="#f00";x.fillRect(0,0,100,360);x.fillStyle="#00f";x.fillRect(0,310,640,50);x.fillStyle="#111";x.font="26px sans-serif";x.fillText("SUBTITLE "+i,170,335);await src.add(i/24,1/24);}src.close();await output.finalize();
   }
   return Array.from(new Uint8Array(output.target.buffer));
 },hasOriginal));
 console.log("sample bytes",sample.length);check(sample.length>1000,"真实 MP4 测试片段");
 await page.locator("#vr-file").setInputFiles({name:"test-landscape.mp4",mimeType:"video/mp4",buffer:sample});
 await page.waitForFunction(()=>!document.querySelector("#vr-export").disabled);
 check((await page.locator("#vr-fileinfo").innerText()).includes("640 × 360"),"识别原始尺寸");
 await page.locator("#vr-platform").selectOption("4");check((await page.locator("#vr-size").innerText()).includes("1920 × 1080"),"B站 16:9 预设");
 await page.locator("#vr-platform").selectOption("3");check((await page.locator("#vr-size").innerText()).includes("1080 × 1440"),"小红书 3:4 预设");
 await page.locator("#vr-platform").selectOption("1");check((await page.locator("#vr-size").innerText()).includes("1080 × 1920"),"抖音 9:16 预设");
 await page.locator('[name=vr-mode][value=crop]').check();check((await page.locator("#vr-impact").innerText()).includes("裁切将舍弃"),"明确裁切风险");
 check(await page.locator("#vr-protect").isDisabled(),"裁切不假装保护完整画面");
 await page.locator("#vr-x").fill("100");await page.locator("#vr-center").click();check(await page.locator("#vr-x").inputValue()==="50","手动选择取景位置");
 await page.locator('[name=vr-mode][value=solid]').check();check(await page.locator("#vr-bg").isVisible(),"纯色补边颜色控件");
 await page.locator('[data-ratio=custom]').click();await page.locator("#vr-rw").fill("6");await page.locator("#vr-rh").fill("7");
 check((await page.locator("#vr-size").innerText()).includes("1080 × 1260"),"自定义6:7");
 await page.locator('[data-ratio="9:16"]').click();await page.locator("#vr-quality").selectOption("480");await page.locator("#vr-format").selectOption("mp4");
 check((await page.locator("#vr-size").innerText()).includes("486 × 864"),"低分辨率偶数像素");
 await page.locator("#vr-safe").uncheck();check(await page.locator("#vr-guide").isHidden(),"安全线仅预览层");await page.locator("#vr-safe").check();
 await page.locator("#vr-seek").fill("1.2");await page.waitForFunction(()=>{const v=document.querySelector("#vr-source");return !v.seeking&&Math.abs(v.currentTime-1.2)<.1;});
 const previewPixels=await page.locator("#vr-canvas").evaluate(c=>{const data=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let colors=new Set();for(let i=0;i<data.length;i+=400)colors.add(data[i]+","+data[i+1]+","+data[i+2]);return colors.size;});
 console.log("preview unique colors",previewPixels);
 check(previewPixels>30,"实时预览含真实视频画面而非空白");
 await page.screenshot({path:path.join(output,"desktop.png"),fullPage:false});
 await page.locator("#vr-export").click();await page.waitForSelector("#vr-download:visible",{timeout:30000});
 await page.waitForFunction(()=>document.querySelector("#vr-output").readyState>=1);
 const actual=await page.locator("#vr-output").evaluate(v=>({w:v.videoWidth,h:v.videoHeight,duration:v.duration}));
 console.log("actual",actual);
 check(actual.w===486&&actual.h===864,"实际编码输出真实尺寸");
 check(actual.duration>0.6&&actual.duration<4,"实际输出可解码且时长合理");
 const visual=await page.evaluate(async()=>{
  const M=await import("/vendor/mediabunny-1.66.8.js"),blob=await (await fetch(document.querySelector("#vr-output").src)).blob(),input=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(blob)});
  const track=await input.getPrimaryVideoTrack(),sink=new M.VideoSampleSink(track),sample=await sink.getSample(1.2);
  const c=document.createElement("canvas");c.width=sample.displayWidth;c.height=sample.displayHeight;const ctx=c.getContext("2d");sample.draw(ctx,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let colors=new Set();for(let i=0;i<d.length;i+=400)colors.add(d[i]+","+d[i+1]+","+d[i+2]);
  sample.close();input.dispose();return colors.size;
 });
 console.log("output unique colors",visual);check(visual>30,"成片解码后确有真实画面");
 const dl=page.waitForEvent("download");await page.locator("#vr-download").click();const d=await dl;const target=path.join(output,"converted-test.mp4");await d.saveAs(target);const buf=fs.readFileSync(target);
 check(buf.subarray(4,8).toString()==="ftyp","MP4 文件容器非改扩展名");
 check(buf.includes(Buffer.from("avc1"))&&(!hasOriginal||buf.includes(Buffer.from("mp4a"))),"MP4 含真实 H.264 视频且原片有音轨时保留 AAC");
 await page.locator("#vr-export").click();await page.waitForSelector("#vr-cancel:visible");await page.locator("#vr-cancel").click();await page.waitForFunction(()=>document.querySelector("#vr-status").textContent.includes("已取消"));
 check(await page.locator("#vr-result").isHidden(),"取消不会生成残片");
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(output,"mobile.png"),fullPage:true});
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),"390px 页面无横向溢出");
 await page.setViewportSize({width:320,height:740});check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),"320px 页面无横向溢出");
 check(!requests.some(x=>x.method!=="GET"&&!x.u.startsWith("blob:")),"未上传视频文件");
 check(!errors.length,"无未捕获脚本错误: "+errors.join(";"));
 console.log("VIDEO RATIO PASS",count);
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
