"""Formal Cloudflare worker + real Chromium: anonymous update UI. No external requests."""
import asyncio, os, json, re, subprocess, tempfile, math
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
PORT="4513"; ORIGIN="http://127.0.0.1:"+PORT
OUT=Path(os.getenv("ITI_UPDATES_QA_OUTPUT",tempfile.mkdtemp(prefix="iti-updates-qa-")));OUT.mkdir(parents=True,exist_ok=True)
M=json.loads((ROOT/"release-info.json").read_text());VER=M["version"];RECORDS=M["records"];PASSED=0
def check(v,msg):
 global PASSED
 assert v,msg
 PASSED+=1;print("PASS",msg,flush=True)
async def poll(p,expr,secs=30):
 end=asyncio.get_running_loop().time()+secs
 while asyncio.get_running_loop().time()<end:
  try:
   if await p.evaluate(expr):return
  except Exception:pass
  await asyncio.sleep(.15)
 raise AssertionError(expr)
async def ctx(browser,viewport={"width":1280,"height":900},sw="block"):
 c=await browser.new_context(viewport=viewport,service_workers=sw,locale="zh-CN")
 await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((ORIGIN,"about:","blob:","data:")) else r.abort())
 p=await c.new_page();req=[];err=[]
 p.on("request",lambda r:req.append(urlparse(r.url).path));p.on("pageerror",lambda e:err.append(str(e)))
 return c,p,req,err
async def log_ready(p,count=len(RECORDS)):
 await expect(p.locator("#updates-results .updates-entry")).to_have_count(count,timeout=35000)
async def choose(p,name):
 await p.locator("#theme-btn").click()
 await expect(p.locator("#theme-menu")).to_be_visible()
 await p.locator("#theme-menu [data-choice='"+name+"']").click()
async def goto(p,url):
 await p.goto(ORIGIN+url,wait_until="domcontentloaded")
async def run():
 proc=subprocess.Popen(["node","tools/screen-recorder-upgrade-qa-server.mjs"],cwd=ROOT,env={**os.environ,"ITI_QA_DIST":"1","ITI_QA_PORT":PORT},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b"QA_READY" in proc.stdout.readline()
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN","/tmp/chromium"),args=["--no-sandbox","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],headless=True)
   c,p,req,err=await ctx(b)
   await goto(p,"/");await expect(p.locator(".learn-updates-list .update-row")).to_have_count(3)
   check(await p.locator(".learn-updates-list .update-new").count()==1,"首页只有三条重要更新，NEW 只一次")
   check(await p.locator(".learn-updates-list .update-new").evaluate("(x)=>{let s=getComputedStyle(x); return s.backgroundColor!==getComputedStyle(x.parentElement).backgroundColor&&s.color!==s.backgroundColor}"),"NEW 使用清晰的高亮底色")
   check((await p.locator(".learn-updates-list .update-row b").all_text_contents())==[r["title"] for r in RECORDS if r.get("featured")][:3],"首页与发布数据同源")
   check("/js/docs/update-history-data.js" not in req,"首页未请求完整历史资源")
   await p.locator(".learn-updates").scroll_into_view_if_needed();await p.screenshot(path=str(OUT/"home-updates.png"))
   await p.get_by_role("link",name="查看全部更新",exact=False).first.click();await log_ready(p)
   check(urlparse(p.url).path=="/updates","首页真实点击进入完整日志")
   check(await p.locator(".updates-group").count()==len({(r["date"],r.get("version")) for r in RECORDS}),"按日期和已核实的版本分组")
   check(VER in await p.locator(".updates-version").inner_text(),"完整日志显示当前真实版本")
   check(await p.locator(".updates-entry .update-fix").count()==sum(r["type"]=="fix" for r in RECORDS),"问题修复标签真实存在")
   await p.screenshot(path=str(OUT/"log-desktop.png"),full_page=False)
   category_counts={k:sum(1 for r in RECORDS if k=="all" or r["category"]==k) for k in ["learn","interview","tools","site","all"]}
   for cat,n in category_counts.items():
    button=p.locator("[data-update-category="+cat+"]");await button.click();await log_ready(p,n)
    check(await button.get_attribute("aria-pressed")=="true" and str(n) in await p.locator("#updates-status").inner_text(),"切换筛选 "+cat+" 条数 "+str(n))
    if cat!="all":check(len(set(await p.locator(".update-category").all_text_contents()))==1,"筛选不混栏目 "+cat)
   await p.locator("[data-update-category=tools]").focus();await p.keyboard.press("Enter");await log_ready(p,category_counts["tools"])
   check(await p.locator("[data-update-category=tools]").get_attribute("aria-pressed")=="true","键盘筛选可用")
   await p.reload(wait_until="domcontentloaded");await log_ready(p,category_counts["tools"]);check("category=tools" in p.url,"刷新保留筛选")
   await p.locator("[data-update-category=all]").click();await log_ready(p)
   # Only the links declared by the release records, excluding self-links.
   expected={r["href"] for r in RECORDS if r.get("href") and r["href"]!="/updates"}
   journeys={"/?view=study","/tools/software","/tools/cleanaway","/tools/screen-recorder","/tools/video-ratio","/learn","/tools/html-runner","/tools/qingjian","/questions?quality=curated"}
   actions=set(await p.locator(".updates-entry a.update-action").evaluate_all("(xs)=>xs.map(x=>x.getAttribute('href'))"))
   check(actions==expected and journeys<=actions,"所有功能入口与更新记录一致，日志不链接自身")
   selectors={"/?view=study":".study-tabs","/tools/software":"#software-list","/tools/cleanaway":"#ca-portable","/learn":"#learn-routes","/tools/screen-recorder":"#sr-start","/tools/video-ratio":"#vr-canvas","/tools/html-runner":"#hr-grid","/tools/qingjian":"#hub-content","/questions?quality=curated":"#main"}
   for href in sorted(journeys):
    await p.locator(".updates-entry a[href='"+href+"']").first.click()
    await p.locator(selectors[href]).first.wait_for(state="visible",timeout=40000)
    check(urlparse(p.url).path==urlparse(href).path,"真实功能链接 "+href)
    await goto(p,"/updates");await log_ready(p)
   await p.locator("#appearance button[data-update-theme]").click()
   await expect(p.locator("#theme-menu")).to_be_visible();check(True,"五套主题立即体验打开实际选择菜单")
   await p.locator("#theme-menu [data-choice=paper]").click();await expect(p.locator("html")).to_have_attribute("data-palette","paper")
   def lum(rgb):
    vals=[int(x)/255 for x in re.findall(r"\d+",rgb)[:3]]
    vals=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in vals]
    return sum(x*y for x,y in zip(vals,[.2126,.7152,.0722]))
   for palette in ["light","dark","paper","aurora","contrast","system"]:
    await choose(p,palette)
    actual=await p.locator("html").get_attribute("data-palette")
    check(actual==palette or palette=="system" and actual in ["light","dark"],"日志主题 "+palette)
    text,bg=await p.locator(".updates-entry .update-badge").first.evaluate("(x)=>{let s=getComputedStyle(x),c=document.createElement('canvas');c.width=c.height=1;let d=c.getContext('2d');return [s.color,s.backgroundColor].map(v=>{d.clearRect(0,0,1,1);d.fillStyle=v;d.fillRect(0,0,1,1);return 'rgb('+Array.from(d.getImageData(0,0,1,1).data).slice(0,3).join(',')+')'})}")
    a,z=sorted([lum(text),lum(bg)]);check((z+.05)/(a+.05)>=4.5,"标签文字对比度达标 "+palette)
   await choose(p,"paper");await p.reload(wait_until="domcontentloaded");await log_ready(p)
   check(await p.locator("html").get_attribute("data-palette")=="paper","独立日志刷新保留主题")
   await p.locator("#iti-version-button").click();await expect(p.locator("#iti-update-panel")).to_contain_text("已是最新版本")
   t=await p.locator("#iti-update-panel").inner_text()
   check(all(x in t for x in [VER,RECORDS[0]["title"],*RECORDS[0]["changes"]]),"当前版本弹窗与首页和完整日志同源")
   await p.get_by_role("button",name="关闭",exact=True).last.click()
   await p.locator(".hub-nav a[href='/']").click();await expect(p.locator(".learn-updates-list .update-row")).to_have_count(3)
   newest=RECORDS[0]
   if newest.get("href"):
    await p.locator(".learn-updates-list .update-row").first.locator("a.update-action").click()
    await p.wait_for_url(ORIGIN+newest["href"])
    if newest["href"] in selectors:await p.locator(selectors[newest["href"]]).first.wait_for()
    check(True,"首页首条更新打开对应功能 "+newest["href"])
   elif not newest.get("action"):
    current_id=newest["id"]
    await p.locator(".learn-updates-list a[href='/updates#"+current_id+"']").click();await log_ready(p)
    await poll(p,"document.querySelector('#"+current_id+"').getBoundingClientRect().top>=0&&document.querySelector('#"+current_id+"').getBoundingClientRect().top<innerHeight/2")
    check(True,"更新详情进入正确对应历史条目")
   await goto(p,"/about");await p.locator(".about-contact-list").wait_for(state="visible",timeout=40000)
   about=await p.locator(".about-contact").inner_text()
   check("公众号" in about and "站内反馈" in about and not re.search(r"(?<![0-9])1[3-9]\d{9}(?![0-9])",about),"关于页不显示手机格式微信联系方式，公众号及站内反馈保留")
   check(await p.locator(".about-contact a[href='/feedback']").count()==1 and await p.locator(".about-qr img").count()==1,"关于页真实反馈链接及公众号二维码入口保留")
   check(not err,"桌面流程无页面脚本错误 "+str(err))
   await c.close()
   for w in [390,320]:
    c,p,req,err=await ctx(b,{"width":w,"height":844})
    await goto(p,"/");await expect(p.locator(".learn-updates-list .update-row")).to_have_count(3)
    check(await p.locator(".learn-updates-list").evaluate("(x)=>x.scrollWidth<=x.clientWidth+1"),"移动首页更新无横向溢出 "+str(w))
    check(await p.locator(".update-row .update-title b").evaluate_all("xs=>xs.length===3&&xs.every(x=>x.getBoundingClientRect().height<=2*parseFloat(getComputedStyle(x).lineHeight)+2)"),"移动标题最多两行 "+str(w))
    await p.locator(".learn-updates").scroll_into_view_if_needed()
    if w==390:await p.screenshot(path=str(OUT/"home-mobile.png"))
    await p.get_by_role("link",name="查看全部更新",exact=False).first.click();await log_ready(p)
    check(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"移动日志无横向溢出 "+str(w))
    await p.locator("[data-update-category=tools]").click();await log_ready(p,category_counts["tools"])
    if w==390:await p.screenshot(path=str(OUT/"log-mobile.png"))
    await c.close()
   # Cold direct log: never requests the full app or interview bank, even with SW enabled.
   c,p,req,err=await ctx(b,sw="allow");await goto(p,"/updates");await log_ready(p)
   await p.wait_for_timeout(1000)
   check("/js/docs/update-history-data.js" in req and "/js/bundle/bundle-app.js" not in req and "/data/manifest.json" not in req and "/data/seed.js" not in req,"冷启动完整日志仅加载轻量页面和按需历史")
   await c.close()
   # Existing user: history retry and offline back to the already cached log.
   c,p,req,err=await ctx(b);bad=[True]
   async def fault(route):
    if bad[0]:await route.fulfill(status=503,body="fixture network unavailable")
    else:await route.continue_()
   await c.route("**/js/docs/update-history-data.js*",fault)
   await goto(p,"/updates");await expect(p.locator("#updates-results button")).to_have_text("重试",timeout=40000)
   check("暂时未加载" in await p.locator("#updates-status").inner_text(),"历史读取失败提示可恢复")
   bad[0]=False;await p.locator("#updates-results button").click();await log_ready(p);check(True,"重试成功加载历史")
   await c.close()
   c,p,req,err=await ctx(b,sw="allow");await goto(p,"/");await expect(p.locator(".learn-updates-list .update-row")).to_have_count(3);await poll(p,"!!navigator.serviceWorker.controller",60)
   await p.get_by_role("link",name="查看全部更新",exact=False).first.click();await log_ready(p)
   await poll(p,"caches.open('iti-content-v1').then(x=>x.match(itiAsset('/js/docs/update-history-data.js'))).then(Boolean)",30)
   await c.set_offline(True);await p.reload(wait_until="domcontentloaded");await log_ready(p)
   check(True,"已打开历史的回访用户离线可读缓存")
   await c.close();await b.close();print("RECENT_UPDATES_BROWSER_PASS",PASSED,"screenshots",OUT,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(run())
