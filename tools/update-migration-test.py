"""Actual prior a -> b public pages, local synthetic origin, never visit account or backup."""
import os, asyncio, subprocess, json, tempfile, urllib.request
from pathlib import Path
from playwright.async_api import async_playwright, expect
ROOT=Path(__file__).resolve().parents[1];OUT=Path(os.getenv("ITI_UPDATE_OUTPUT",tempfile.mkdtemp(prefix="iti-migration-")));OUT.mkdir(parents=True,exist_ok=True)
BASE="http://127.0.0.1:4493";count=0
def ok(v,label):
 global count
 assert v,label
 count+=1;print("PASS",label,flush=True)
SERVER=r"""
import fs from "node:fs";import path from "node:path";import http from "node:http";
const [old,current]=[process.env.OLD,process.env.CURRENT];let root=old;
const workers={};for(const d of [old,current])workers[d]=(await import("data:text/javascript;base64,"+fs.readFileSync(path.join(d,"_worker.js")).toString("base64"))).default;
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon",".woff2":"font/woff2",".txt":"text/plain"};
http.createServer(async(req,res)=>{
 if(req.url==="/__qa_switch"){root=current;return res.end("b");}
 const dir=root;
 const env={ASSETS:{fetch:async request=>{
  let p=new URL(request.url).pathname,file=p==="/"?"/index.html":p==="/screen-recorder"?"/screen-recorder.html":p;
  if(/^\/__iti_release\/[a-f0-9]{64}\/(?:screen-recorder|index|offline)$/.test(file))file+=".html";
  if(file.includes("..")||!/^\/(?:__iti_release\/[a-f0-9]{64}\/(?:index\.html|screen-recorder\.html|offline\.html|(?:js|css|vendor|data)\/[a-zA-Z0-9._/\-]+)|release-manifest\.json|index\.html|screen-recorder\.html|sw\.js|manifest\.json|offline\.html|api-endpoints\.json|(?:assets|css|js|vendor)\/.+|data\/(?:shards\/.+\.json|manifest\.json|version\.json|published\.json|tech-maps\.json|seed\.js|build-info\.json))$/.test(file))return new Response("not found",{status:404});
  let f=path.join(dir,file);try{return new Response(fs.readFileSync(f),{headers:{"content-type":types[path.extname(f)]||"application/octet-stream"}})}catch(_){return new Response("not found",{status:404})}
 }}};
 try{const r=await workers[dir].fetch(new Request("http://127.0.0.1:4493"+req.url,{method:req.method,headers:{...req.headers,"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36"}}),env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}catch(e){res.writeHead(500);res.end(String(e));}
}).listen(4493,"127.0.0.1",()=>console.log("QA_READY"));
"""
async def wait(p,expr,timeout=60000):
 for _ in range(timeout//150):
  if await p.evaluate(expr):return
  await asyncio.sleep(.15)
 raise AssertionError(expr)
async def main():
 old=os.getenv("ITI_PREVIOUS_DIST",str(ROOT.parent/"theme_upgrade"/"dist"))
 proc=subprocess.Popen(["node","--input-type=module","-e",SERVER],env={**os.environ,"OLD":old,"CURRENT":str(ROOT/"dist")},stdout=subprocess.PIPE,text=True)
 try:
  assert proc.stdout.readline().strip()=="QA_READY"
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN","/tmp/chromium"),headless=True,args=["--no-sandbox","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"])
   ctx=await b.new_context(service_workers="allow",viewport={"width":1280,"height":900})
   p=await ctx.new_page();await p.goto(BASE+"/learn?role=devops");await p.locator("[data-learn-stage]").first.wait_for();await p.locator("[data-learn-stage]").first.check()
   await wait(p,"window.PAGE_VER==='20261226a'&&!!window.__ITI_APP_NAV_READY__&&!!navigator.serviceWorker.controller")
   await p.locator("#theme-btn").click();await p.get_by_role("menuitemradio",name="纸感阅读 暖米色长文阅读").click()
   ok(await p.locator("html").get_attribute("data-palette")=="paper","旧版真实交互：学习进度与主题")
   req=await ctx.request.get(BASE+"/__qa_switch");ok(await req.text()=="b","真实同源切换新 Pages 构建")
   await p.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())")
   await wait(p,"navigator.serviceWorker.controller&&navigator.serviceWorker.controller.state==='activated'")
   ok(await p.evaluate("window.PAGE_VER")== "20261226a","切换 SW 不自动刷新旧页面")
   ok(await p.locator("[data-learn-stage]").first.is_checked(),"旧页学习操作未中断")
   # Legacy a UI may get worker installed event; migration still safe even if old 5-minute pill has not yet appeared.
   if await p.locator("#sw-update-pill").count():
    await p.locator("#sw-update-pill").click()
   else:await p.reload(wait_until="domcontentloaded")
   await wait(p,"window.PAGE_VER==='20261226b'&&!!window.__ITI_APP_NAV_READY__")
   await p.locator("[data-learn-stage]").first.wait_for()
   ok(await p.locator("[data-learn-stage]").first.is_checked(),"首次迁移保持学习进度")
   ok(await p.locator("html").get_attribute("data-palette")=="paper","首次迁移保持个人主题")
   ok(await p.locator("#iti-version-button").count()==1,"新版明确版本与检查入口")
   # Existing a update button lacks transaction marker: never fake a success notification.
   ok(await p.locator("#iti-update-panel").count()==0,"没有新更新事务时不假报成功")
   await p.locator("#iti-version-button").click();await expect(p.locator("#iti-update-panel")).to_contain_text("已是最新版本",timeout=12000)
   await p.screenshot(path=str(OUT/"migration-current-version.png"))
   await p.locator("#iti-update-panel button").click()
   # A previously visited old tool URL is still exact and isolated even after b deployment.
   r=await ctx.request.get(BASE+"/tools/screen-recorder?v=20261226a");ok('content="20261226a"' in await r.text() and "connect-src 'none'" in r.headers["content-security-policy"],"上一代独立录屏页精确资源与权限仍可用")
   # Before releasing a browser with work, no cache deletion or forced reload.
   names=await p.evaluate("caches.keys()");ok("iti-pwa-v20261226a" in names,"新 SW 保持上一代缓存")
   await b.close()
 finally:proc.terminate();proc.wait(timeout=10)
 print("UPDATE_MIGRATION_QA_OK",count)
asyncio.run(main())
