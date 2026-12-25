/* Same-document video navigation regression. Uses only a local silent synthetic test fixture. */
const fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict"),cp=require("node:child_process");
const root=path.resolve(__dirname,".."),assetRoot=process.env.ITI_VIDEO_QA_DIST==="1"?path.join(root,"dist"):root,fixture=process.env.ITI_VIDEO_FIXTURE;
assert.ok(fixture&&fs.existsSync(fixture),"Synthetic local fixture required");
const {chromium}=require("playwright-core");
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".txt":"text/plain",".woff2":"font/woff2",".wasm":"application/wasm",".gz":"application/octet-stream",".tflite":"application/octet-stream"};
const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' blob: data:; font-src 'self' data:; media-src 'self' blob:; worker-src 'self'; object-src 'none'";
let stall=false,stallBank=false,waiting=[],waitingBank=[];
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost"),p=u.pathname;
 if(req.method!=="GET")return res.writeHead(405).end();
 const name=path.extname(p)?p.slice(1):"index.html";
 if(!/^(?:index\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/s\d+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js))$/.test(name)||/(^|\/)\./.test(name))return res.writeHead(404).end();
 const file=path.resolve(assetRoot,name);
 if(!file.startsWith(assetRoot+path.sep)||!mime[path.extname(file)])return res.writeHead(404).end();
 fs.readFile(file,(err,b)=>{if(err)return res.writeHead(404).end();
  const send=()=>{if(!res.destroyed){res.writeHead(200,{"Content-Type":mime[path.extname(file)],"Content-Security-Policy":csp,"Cache-Control":"no-store"});res.end(b);}};
  if(stall&&p==="/js/bundle/bundle-app.js")waiting.push(send);else if(stallBank&&/^\/data\/(?:manifest|published|version)\.json$/.test(p))waitingBank.push(send);else send();
 });
});
function release(){stall=false;stallBank=false;for(const f of [...waiting.splice(0),...waitingBank.splice(0)])f();}
let passed=0;const check=(v,m)=>{assert.ok(v,m);console.log("PASS",++passed,m);};
const doc=p=>p.evaluate(()=>({id:window.__qaDocumentId,referrer:document.referrer,url:location.href,video:document.querySelector("#vr-source")?.src||"",timeOrigin:performance.timeOrigin}));
const bank=u=>/\/data\/(?:manifest\.json|published\.json|version\.json|shards\/|seed\.js)/.test(u);
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const origin="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.ITI_BROWSER_PATH,headless:true,args:["--disable-background-timer-throttling"]});
 async function session(){
  const c=await browser.newContext({serviceWorkers:"block",locale:"zh-CN",acceptDownloads:true});const p=await c.newPage();p.setDefaultTimeout(60000);
  const req=[],errors=[];p.on("request",r=>req.push({url:r.url(),method:r.method(),type:r.resourceType()}));p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{window.__qaDocumentId=Math.random().toString(36).slice(2);});
  await p.route("**/*",r=>r.request().url().startsWith(origin+"/")||/^(blob:|data:|about:)/.test(r.request().url())?r.continue():r.abort());
  return {c,p,req,errors};
 }
 const clickVideo=p=>p.locator('.hub-tool[href="/tools/video-ratio"]').click();
 const mounted=p=>p.waitForSelector("#vr-canvas");
 const selectFile=async p=>{await p.locator("#vr-file").setInputFiles(fixture);await p.waitForFunction(()=>!document.querySelector("#vr-export").disabled);};
 const same=(a,b)=>a.id===b.id&&a.timeOrigin===b.timeOrigin;
 try{
  // Slow app bundle: the directory and video must work without full app or bank.
  stall=true;const cold=await session();await cold.p.goto(origin+"/tools",{waitUntil:"domcontentloaded"});await cold.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');
  const c0=await doc(cold.p);const before=cold.req.length;check(!(await cold.p.evaluate(()=>!!window.App)),"旧应用仍在等待，轻量工具目录已可用");
  await clickVideo(cold.p);await mounted(cold.p);
  const c1=await doc(cold.p);check(same(c0,c1)&&c1.url.endsWith("/tools/video-ratio"),"弱网首屏点击视频工具：URL切换而不请求新HTML");
  check(!(await cold.p.evaluate(()=>!!window.App)),"完整应用未到达仍可使用视频工作台");
  check(await cold.p.locator("#fast-bank-status").count()===1&&!(await cold.p.locator("#boot-loader").isVisible()),"保留局部弱网提示容器，不能恢复整页加载遮罩");
  check(cold.req.slice(before).filter(r=>r.type==="document").length===0&&!cold.req.some(r=>bank(r.url)),"无整页请求、无题库文件请求");
  check(!cold.req.some(r=>r.url.includes("/vendor/video-ai/")),"仅打开视频工具不会下载AI模型");
  await selectFile(cold.p);const loaded=await doc(cold.p);check(loaded.video.startsWith("blob:"),"本地样片已读");
  release();await cold.p.waitForFunction(()=>!!window.App?._internals&&window.__itiVideoToolOnly);
  const afterInit=await doc(cold.p);check(same(loaded,afterInit)&&loaded.video===afterInit.video,"完整应用随后就绪不重新挂载视频、不丢选片");
  await cold.p.evaluate(()=>window.App._internals.route());const afterRefresh=await doc(cold.p);
  check(loaded.video===afterRefresh.video&&same(loaded,afterRefresh),"重复路由/异步回调不重置已导入文件");
  await cold.p.locator('[data-ratio="16:9"]').click();
  // A busy local analysis must not be silently cancelled by the new SPA handling.
  let smartGate;await cold.p.route("**/js/video-smart.js*",r=>{smartGate=r;});
  await cold.p.locator('[name=vr-mode][value=smart]').check();await cold.p.locator("#vr-ai-analyze").click();await cold.p.waitForSelector("#vr-ai-stop:visible");
  let dialogText="";cold.p.once("dialog",d=>{dialogText=d.message();d.dismiss();});
  await cold.p.locator('#hub-content a[href="/tools"]').click();
  check(dialogText.includes("取消")&&(await doc(cold.p)).video===loaded.video&&(await cold.p.locator("#vr-ai-stop").isVisible()),"分析进行中拒绝离开，保留文件与任务");
  await cold.p.locator("#vr-ai-stop").click();if(smartGate)await smartGate.abort();await cold.p.unroute("**/js/video-smart.js*");
  await cold.p.locator('[name=vr-mode][value=blur]').check();
  await cold.p.locator("#vr-quality").selectOption("480");
  await cold.p.locator("#vr-export").click();await cold.p.waitForSelector("#vr-download:visible",{timeout:90000});await cold.p.waitForFunction(()=>document.querySelector("#vr-output").readyState>=1);
  const result=await doc(cold.p);check(same(loaded,result)&&result.video===loaded.video,"真实转换完成且仍是同一文档/原始Blob");
  const target=await cold.p.locator("#vr-output").evaluate(v=>({w:v.videoWidth,h:v.videoHeight,d:v.duration}));check(target.w/target.h===16/9&&Math.abs(target.d-3.125)<.4,"16:9实际视频结果尺寸时长正确");
  const download=cold.p.waitForEvent("download");await cold.p.locator("#vr-download").click();const dl=await download;const output=await dl.path();
  const probe=JSON.parse(cp.execFileSync("ffprobe",["-v","error","-show_streams","-of","json",output],{encoding:"utf8"}));
  check(probe.streams.length===1&&probe.streams[0].codec_name==="h264","真实下载MP4保留无声音轨状态");
  await cold.p.goBack();await cold.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');check(same(c0,await doc(cold.p)),"浏览器后退返回工具目录仍不整页刷新");
  await cold.p.goForward();await mounted(cold.p);check(same(c0,await doc(cold.p)),"浏览器前进再次进视频工具不刷新");
  check((await doc(cold.p)).video==="","明确离开再返回不保留上次素材");
  check(cold.req.filter(r=>r.type==="document").length===1&&!cold.req.some(r=>bank(r.url)),"整个隔离会话仅首次HTML，始终不下载题库");
  check(!cold.req.some(r=>r.method!=="GET"&&r.url.startsWith(origin+"/"))&&!cold.errors.length,"无上传及未捕获脚本错误");
  await cold.c.close();
  // Warm app: already-loaded normal tool directory must preserve history routing.
  const warm=await session();await warm.p.goto(origin+"/tools",{waitUntil:"domcontentloaded"});await warm.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');
  await warm.p.waitForFunction(()=>!!window.Services?.fuse&&!!window.App?.dailyList,{},{timeout:90000});
  const w0=await doc(warm.p);const docs=warm.req.filter(r=>r.type==="document").length;
  await clickVideo(warm.p);await mounted(warm.p);check(same(w0,await doc(warm.p)),"完整应用已就绪时点击同样走站内路由");
  await selectFile(warm.p);const w1=await doc(warm.p);
  await warm.p.evaluate(()=>window.App._internals.route());check((await doc(warm.p)).video===w1.video,"完整应用后台刷新保持视频工作台状态");
  check(warm.req.filter(r=>r.type==="document").length===docs&&!warm.errors.length,"warm路径无新HTML或未捕获错误");
  await warm.c.close();
  // Mid-boot: App object exists but the normal popstate handlers are not yet attached.
  stallBank=true;const mid=await session();await mid.p.goto(origin+"/tools",{waitUntil:"domcontentloaded"});await mid.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');
  await mid.p.waitForFunction(()=>!!window.App&&!window.__ITI_APP_NAV_READY__);const m0=await doc(mid.p);
  await clickVideo(mid.p);await mounted(mid.p);await mid.p.goBack();await mid.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');
  check(same(m0,await doc(mid.p)),"完整App已出现但题库初始化尚未结束时，进入及Back仍是正确的站内导航");
  release();await mid.c.close();
  // Direct deep link remains isolated; return to directory and re-enter within same shell.
  const direct=await session();await direct.p.goto(origin+"/tools/video-ratio",{waitUntil:"domcontentloaded"});await mounted(direct.p);const d0=await doc(direct.p);
  await direct.p.locator('#hub-content a[href="/tools"]').click();await direct.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');await clickVideo(direct.p);await mounted(direct.p);
  check(same(d0,await doc(direct.p))&&!direct.req.some(r=>bank(r.url)),"直达链接及目录往返可用，保持不加载题库");
  await direct.c.close();
  // Before the full app arrives, Back from a home entry restores the original visible hub.
  stall=true;const home=await session();await home.p.goto(origin+"/",{waitUntil:"domcontentloaded"});await home.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');const h0=await doc(home.p);
  await clickVideo(home.p);await mounted(home.p);await home.p.goBack();
  await home.p.waitForSelector('.hub-tool[href="/tools/video-ratio"]');
  check(same(h0,await doc(home.p))&&(await home.p.locator('[data-nav="portal"]').getAttribute("aria-current"))==="page","冷启动首页进入视频后Back恢复首页栏目，无整页刷新");
  release();await home.c.close();
  console.log("VIDEO_NAVIGATION_PASS",passed);
 }finally{release();await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
