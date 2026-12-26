/* Real Chromium startup regression. No live-site traffic or user data.
 * CHROMIUM_BIN=/path/to/chrome node tools/hub-startup-browser-test.cjs
 * ITI_STARTUP_QA_DIST=1 uses the built deployment directory.
 */
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
let chromium;try{({chromium}=require("playwright-core"));}catch(_){({chromium}=require("playwright"));}
const root=path.resolve(__dirname,"..");
const assetRoot=process.env.ITI_STARTUP_QA_DIST==="1"?path.join(root,"dist"):root;
const source=fs.readFileSync(path.join(root,"index.html"),"utf8");
const version=source.match(/window\.PAGE_VER\s*=\s*"([^"]+)"/)[1];
const generator=fs.readFileSync(path.join(root,"tools/bundle-js.py"),"utf8");
const matched=generator.match(/\("app",[^\n]*\[([\s\S]*?)\]\)/);
const generatedFiles=[...matched[1].matchAll(/"(js\/[^"]+)"/g)].map(x=>x[1]);
const fallback=source.match(/app:\s*\[([^\]]+)\]/);
const fallbackFiles=[...fallback[1].matchAll(/"(js\/[^"]+)"/g)].map(x=>x[1]);
assert.deepEqual(fallbackFiles,generatedFiles,"Full-app fallback must contain every generated source in dependency order");
let mode="normal",pending=[],requests=[];
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".svg":"image/svg+xml",".webp":"image/webp",".txt":"text/plain"};
const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,"http://127.0.0.1").pathname;
 requests.push(p);
 if(p.startsWith("/api/")){res.writeHead(200,{"Content-Type":"application/json"});return res.end("{}");}
 if((mode==="fail-app"&&p==="/js/bundle/bundle-app.js")||(mode==="fail-fast"&&p==="/js/bundle/bundle-fast.js")||(mode==="fail-app-all"&&(p==="/js/bundle/bundle-app.js"||fallbackFiles.includes(p.slice(1))))){res.writeHead(503);return res.end("simulated upstream failure");}
 const name=path.extname(p)?p.slice(1):"index.html";
 if(!/^(?:index\.html|sw\.js|manifest\.json|privacy\.html|terms\.html|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/s\d+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js))$/.test(name)||/(^|\/)\./.test(name))return res.writeHead(404).end();
 const file=path.resolve(assetRoot,name);
 if(!file.startsWith(assetRoot+path.sep)||!types[path.extname(file)])return res.writeHead(404).end();
 fs.readFile(file,(err,b)=>{
  if(err)return res.writeHead(404).end();
  const send=()=>{if(!res.destroyed){res.writeHead(200,{"Content-Type":types[path.extname(file)]+"; charset=utf-8","Content-Security-Policy":csp,"Cache-Control":"no-store"});res.end(b);}};
  if(mode==="stall-app"&&p==="/js/bundle/bundle-app.js"){pending.push(send);return;}
  send();
 });
});
let passed=0;
const check=(ok,msg)=>{assert.ok(ok,msg);passed++;console.log("PASS",msg);};
const visible=page=>page.waitForFunction(()=>document.querySelector("#hub-content h1")&&getComputedStyle(document.querySelector("#boot-loader")).display==="none"&&Number(getComputedStyle(document.documentElement).opacity)===1&&Number(getComputedStyle(document.body).opacity)===1&&Number(getComputedStyle(document.getElementById("app")).opacity)===1,{},{timeout:30000});
const bank=page=>page.waitForFunction(()=>!!window.Services?.fuse,{},{timeout:60000});
const release=()=>{mode="normal";for(const f of pending)f();pending=[];};
(async()=>{
 await new Promise(r=>server.listen(4403,"127.0.0.1",r));
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,headless:true,args:["--no-sandbox"]}:{channel:"chrome",headless:true});
 const base="http://127.0.0.1:4403";
 try{
  check(true,"应用包逐文件回退与构建列表一致");
  const c=await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:844}}),page=await c.newPage();
  mode="stall-app";requests=[];
  await page.goto(base+"/learn?lab=linux",{waitUntil:"commit"});await visible(page);
  check(await page.evaluate(()=>!!window.__ITI_FAST_HUB__&&!window.App),"应用包挂起时先显示真实学习页");
  check(await page.evaluate(()=>document.documentElement.classList.contains("boot-skip")&&getComputedStyle(document.documentElement).opacity==="1"&&getComputedStyle(document.body).opacity==="1"),"隐藏加载屏不导致根文档透明");
  check(!requests.includes("/data/manifest.json"),"轻量首屏不争抢题库 manifest");
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"移动端轻量首屏无横向溢出");
  await page.locator("[data-answer='1']").click();
  check((await page.locator("#learn-lab-result").textContent()).includes("判断合理"),"应用包未完成时实战交互可用");
  release();await bank(page);
  check((await page.locator("#learn-lab-result").textContent()).includes("判断合理"),"完整应用接手不重置练习答案");
  check((await page.locator("#learn-recent-caption").textContent()).includes("1 / 7"),"进度已保存");
  await c.close();

  mode="fail-app";const f=await browser.newContext({serviceWorkers:"block"}),fp=await f.newPage();
  const errors=[];fp.on("pageerror",e=>errors.push(e.message));
  await fp.goto(base+"/learn?role=devops",{waitUntil:"commit"});await visible(fp);await fp.locator("[data-learn-stage]").first().check();await bank(fp);
  check(await fp.locator("[data-learn-stage]").first().isChecked(),"应用大包503逐文件回退保留进度");
  check(await fp.evaluate(()=>!!window.App&&!!window.Hub&&!!window.LearningHub&&!!window.HtmlRunner&&!!window.MockDepth),"完整回退模块均加载");
  await fp.locator(".hub-nav a[href='/tools']").click();await fp.waitForSelector("a[href='/tools/html-runner']");
  await fp.locator("a[href='/tools/html-runner']").click();await fp.waitForSelector("#hr-grid");await fp.locator("#hr-example").click();
  await fp.frameLocator("iframe.hr-frame").getByRole("button",{name:"点我一下"}).click();
  check((await fp.frameLocator("iframe.hr-frame").locator("#count").textContent()).includes("1"),"回退后HTML运行器真实交互正常");
  check(!errors.some(x=>/Hub is not defined|LearningHub is not defined|MockDepth is not defined/.test(x)),"回退无未定义模块异常");await f.close();

  mode="fail-app-all";const blocked=await browser.newContext({serviceWorkers:"block"}),bp=await blocked.newPage();
  await bp.goto(base+"/learn",{waitUntil:"commit"});await visible(bp);await bp.locator("#fast-bank-status").waitFor({state:"visible",timeout:30000});
  check(await bp.locator("#hub-content h1").isVisible()&&await bp.locator("#fast-bank-status #boot-script-retry").isVisible(),"所有完整应用资源失败时保留学习页与可见的重试入口");
  mode="normal";await bp.locator("#fast-bank-status #boot-script-retry").click();await bank(bp);
  check(await bp.locator("#fast-bank-status").count()===0,"网络恢复重新加载成功并撤除提示");await blocked.close();

  mode="fail-fast";const g=await browser.newContext({serviceWorkers:"block"}),gp=await g.newPage();
  await gp.goto(base+"/learn",{waitUntil:"commit"});await visible(gp);
  check(await gp.evaluate(()=>!!window.App&&!window.__ITI_FAST_HUB__),"轻量包503自动回退完整应用");await g.close();mode="normal";

  const o=await browser.newContext({serviceWorkers:"allow"}),op=await o.newPage();
  await op.goto(base+"/learn?role=devops",{waitUntil:"commit"});await visible(op);await op.locator("[data-learn-stage]").first().check();
  await op.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:60000});
  const ready=await op.evaluate(async v=>{const cache=await caches.open(window.ITI_RELEASE?"iti-content-v1":"iti-pwa-v"+v);const u=p=>window.itiAsset?window.itiAsset(p):p+"?v="+v;return !!await cache.match(u("/js/bundle/bundle-fast.js"))&&!!await cache.match(u("/js/bundle/bundle-app.js"));},version);
  check(ready,"新版离线缓存包含轻量包及完整应用");
  await o.setOffline(true);await op.reload({waitUntil:"commit"});await visible(op);
  check(await op.locator("[data-learn-stage]").first().isChecked(),"离线进入岗位路线且进度保留");
  await op.locator("[data-learn-stage]").first().uncheck();check((await op.locator("#learn-stage-status").textContent()).includes("已更新"),"离线学习进度仍可编辑");await o.close();
  console.log("HUB_STARTUP_QA_OK",passed);
 }finally{release();await browser.close();server.close();}
})().catch(e=>{console.error(e);release();server.close();process.exitCode=1;});
