"""Loopback browser tests for default root routing and delayed SW recovery.
Ordinary gate: current published candidate and exact predecessor.
Delayed worker tests use an already-built synthetic higher release as the
current dist, with the candidate as its predecessor (never publish synthetic).
"""
from pathlib import Path
from urllib.parse import urlsplit
import asyncio,json,os,subprocess,time,urllib.request
from playwright.async_api import async_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
PORT=os.getenv("ITI_CI_PORT","4596"); O="http://127.0.0.1:"+PORT
DIST=Path(os.getenv("ITI_CI_DIST",ROOT/"dist")); M=json.loads((DIST/"release-manifest.json").read_text())
V,P=M["version"],M["previous"]; N=0
MODE=os.getenv("ITI_HOME_TEST","routes")
HEAD="从学习、面试到实际工作"
def ctrl(query=""):
 with urllib.request.urlopen(O+"/__ci_control?"+query,timeout=8) as r:return json.load(r)
def ok(value,message):
 global N
 assert value,message
 N+=1
 print("PASS",message,flush=True)
async def poll(p,expression,arg=None,secs=30):
 end=time.monotonic()+secs
 while time.monotonic()<end:
  try:
   r=await p.evaluate(expression,arg)
   if r:return r
  except Exception: pass
  await asyncio.sleep(.2)
 raise AssertionError("wait failed: "+expression)
async def context(b,block=False):
 c=await b.new_context(service_workers="block" if block else "allow",viewport={"width":1280,"height":900},locale="zh-CN")
 await c.add_init_script("""window.addEventListener("pageshow",e=>{window.__qaRestoredFromBFCache=e.persisted;});if(navigator.connection){for(const [k,v] of Object.entries({effectiveType:'4g',downlink:10,saveData:false}))Object.defineProperty(navigator.connection,k,{get:()=>v,configurable:true});}""")
 await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((O,"blob:","data:","about:")) else r.abort())
 return c
async def home(p,v=V):
 await expect(p.locator("#main h1")).to_have_text(HEAD,timeout=30000)
 await expect(p.locator(".featured-tools>a")).to_have_count(6)
 await poll(p,"v=>window.PAGE_VER===v&&!!window.__ITI_PUBLIC_LIGHT_SHELL__&&!!window.ITIUpdate",v,45)
 await expect(p.locator("#iti-version-button")).to_contain_text(v,timeout=15000)
async def interview(p):
 await expect(p.locator("#hero-search")).to_have_attribute("placeholder","搜索 2,290 道面试题",timeout=45000)
async def routes(b):
 ctrl("phase=current&fault=delay-light&clear=1")
 c=await context(b,True);p=await c.new_page()
 await p.goto(O+"/#/",wait_until="commit")
 await expect(p.locator("#main h1")).to_have_text(HEAD,timeout=8000)
 ok(urlsplit(p.url).fragment=="","cold bare legacy hash immediately shows native homepage and canonical root even with delayed JS/CSS")
 await c.close();ctrl("phase=current&fault=&clear=1")
 # Each first document has no browser state: legacy empty root, normal root,
 # nonrouting query and fragment, and PWA start URL must all be the light home.
 for suffix in ["/","/#/","/?source=pwa","/?utm_source=test#/","/?v=1","/#main","/index.html#/"]:
  c=await context(b,True);p=await c.new_page();await p.goto(O+suffix,wait_until="commit");await home(p)
  ok(urlsplit(p.url).path in ("/","/index.html") and urlsplit(p.url).fragment!="/" and not await p.evaluate("!!window.__ITI_APP_BOOTED__"),"new document "+suffix+" -> homepage, no full app")
  await c.close()
 rows=ctrl()["requests"]
 ok(not any(r["path"] in ("/data/manifest.json","/data/published.json","/js/bundle/bundle-app.js") for r in rows),"root-only cases requested no question bank or full application")
 # Explicit read and browser history preserve routing and storage.
 c=await context(b);p=await c.new_page();await p.goto(O+"/",wait_until="commit");await home(p);await p.evaluate("localStorage.setItem('iti-test-private-marker','keep');localStorage.setItem('it_hub_theme','paper')")
 await p.locator(".hub-nav a[data-nav=interview]").click();await interview(p)
 ok(urlsplit(p.url).path=="/interview","explicit interview reaches 2290 real questions")
 await p.go_back(wait_until="commit");await home(p)
 await p.go_forward(wait_until="commit");await interview(p)
 ok(urlsplit(p.url).path=="/interview","back/forward keep actual history (whether restored or reinitialized)")
 await p.goto(O+"/",wait_until="commit");await home(p)
 ok(await p.evaluate("localStorage.getItem('iti-test-private-marker')")== "keep","new root after interview history returns to home without clearing browser storage")
 # Reloading the actual same-document legacy route must preserve explicit target.
 await p.goto(O+"/#/interview",wait_until="commit");await interview(p)
 ok(urlsplit(p.url).path=="/interview","legacy named #/interview remains real deep link, including same-document address-bar change")
 await p.goto(O+"/?view=study#/",wait_until="commit");await expect(p.locator(".study-head h1")).to_have_text("我的学习",timeout=45000)
 ok("view=study" in p.url,"explicit query study preserved even alongside empty legacy hash")
 await p.goto(O+"/#/?view=study",wait_until="commit");await expect(p.locator(".study-head h1")).to_have_text("我的学习",timeout=45000)
 ok(True,"legacy study query retains explicit study entry")
 await p.goto(O+"/",wait_until="commit");await home(p)
 await p.goto(O+"/#/tools/network-toolbox",wait_until="commit");await expect(p.locator("#main")).to_contain_text("故障排查向导",timeout=25000)
 ok(True,"explicit legacy tool path preserved")
 await c.close()

async def manual_wait(b,repaired):
 # Both source and target are real release builds; only the SW endpoint is denied.
 ctrl("phase=previous&fault=no-worker&clear=1");c=await context(b);p=await c.new_page()
 await p.goto(O+"/",wait_until="commit");await home(p,P)
 await p.evaluate("localStorage.setItem('it_hub_theme','paper');localStorage.setItem('iti-synthetic-keep','preserved')")
 ok(not await p.evaluate("!!navigator.serviceWorker.controller"),"initial SW 503 really leaves tab uncontrolled")
 ctrl("phase=current&fault=no-worker")
 await p.locator("#iti-version-button").click()
 await p.get_by_role("button",name="立即更新",exact=True).click()
 await p.get_by_role("button",name="应用更新",exact=True).wait_for(timeout=90000)
 await p.get_by_role("button",name="应用更新",exact=True).click()
 title="更新已准备，离线组件正在连接" if repaired else "更新已准备，离线组件尚未就绪"
 await expect(p.locator("#iti-update-panel strong")).to_have_text(title,timeout=30000)
 t=await p.evaluate("performance.timeOrigin")
 ok(await p.evaluate("window.PAGE_VER") == P and not await p.evaluate("!!navigator.serviceWorker.controller"),"verified ready but no controller: "+title+", no false success")
 ctrl("phase=current&fault=")
 if not repaired:
  # Older manager never re-registers or queues this manual wait after restoration.
  await asyncio.sleep(24)
  ok(await p.evaluate("window.PAGE_VER")==P and await p.evaluate("performance.timeOrigin")==t,"old manager still awaits manual click after endpoint recovers (24s)")
  await c.close();return
 await poll(p,"()=>!!navigator.serviceWorker.controller",secs=70)
 await poll(p,"v=>window.PAGE_VER===v",V,90)
 await expect(p.locator("#iti-update-panel strong")).to_have_text("更新成功",timeout=30000)
 await home(p,V)
 ok(await p.evaluate("performance.timeOrigin")!=t and await p.evaluate("localStorage.getItem('iti-synthetic-keep')")== "preserved","controller restoration auto-applies actual newer document without a second click; state preserved")
 await poll(p,"()=>!new URL(location.href).searchParams.has('iti_update')",secs=30)
 # Back to the old history entry. If Chromium actually restored it from
 # BFCache, the old in-memory apply lock must not trap another explicit update.
 await p.go_back(wait_until="commit");await expect(p.locator("#main h1")).to_have_text(HEAD,timeout=30000)
 back_ver=await p.evaluate("window.PAGE_VER")
 restored=bool(await p.evaluate("window.__qaRestoredFromBFCache"))
 if back_ver==P:
  await p.locator("#iti-version-button").click()
  await p.get_by_role("button",name="应用更新",exact=True).click(timeout=30000)
  await poll(p,"v=>window.PAGE_VER===v",V,60);await home(p,V)
 else:await home(p,V)
 ok(True,"back to prior root preserves homepage and remains updateable; actual BFCache="+str(restored)+" prior document version="+str(back_ver))
 await c.set_offline(True);await p.reload(wait_until="commit");await home(p,V)
 ok(True,"new committed home survives offline refresh")
 await c.close()

async def paused_and_auto(b):
 # Prepare explicitly with no controller, then choose Later: no registration
 # timer or automatic apply can override the user's decision after restoration.
 ctrl("phase=previous&fault=no-worker&clear=1");c=await context(b);p=await c.new_page();await p.goto(O+"/",wait_until="commit");await home(p,P)
 ctrl("phase=current&fault=no-worker")
 await p.locator("#iti-version-button").click();await p.get_by_role("button",name="立即更新",exact=True).click()
 await p.get_by_role("button",name="应用更新",exact=True).wait_for(timeout=90000);await p.get_by_role("button",name="应用更新",exact=True).click()
 await expect(p.locator("#iti-update-panel strong")).to_have_text("更新已准备，离线组件正在连接")
 await p.get_by_role("button",name="稍后",exact=True).click();ctrl("fault=")
 # Real registration can become available independently while the user waits.
 await p.evaluate("navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'})")
 await poll(p,"()=>!!navigator.serviceWorker.controller",secs=50)
 await asyncio.sleep(24)
 ok(await p.evaluate("window.PAGE_VER")==P and not await p.locator("#iti-update-panel").count(),"Later prevents auto-apply after controller restores")
 await c.close()
 # No button at all: background preparation succeeds with worker endpoint
 # unavailable, then a subsequent controller recovery will activate when idle.
 ctrl("phase=previous&fault=no-worker&clear=1");c=await context(b);p=await c.new_page()
 await p.goto(O+"/",wait_until="commit");await home(p,P);await p.evaluate("localStorage.setItem('iti-background-synthetic','keep')")
 ctrl("phase=current&fault=no-worker")
 await c.set_offline(True);await asyncio.sleep(.2);await c.set_offline(False)
 await poll(p,"v=>JSON.parse(localStorage.getItem('iti_auto_ready_v2')||'null')?.version===v",V,100)
 ok(await p.evaluate("window.PAGE_VER")==P and not await p.evaluate("!!navigator.serviceWorker.controller"),"background preparation independently completes while SW still unavailable")
 # User types an actual home search to protect unsent text; restoring worker
 # must not replace the live view until they leave the field and clear it.
 search=p.locator("#hub-search input");await search.fill("unsent synthetic search")
 ctrl("fault=");await p.evaluate("navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'})")
 await poll(p,"()=>!!navigator.serviceWorker.controller",secs=50)
 await asyncio.sleep(24)
 ok(await p.evaluate("window.PAGE_VER")==P and await search.input_value()=="unsent synthetic search","controller arrived but live typed work protected")
 await search.fill("");await search.blur()
 await poll(p,"v=>window.PAGE_VER===v",V,90)
 await home(p,V)
 ok(await p.evaluate("localStorage.getItem('iti-background-synthetic')")=="keep","background auto update resumes on safe idle route without click")
 await c.close()

async def main():
 proc=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env=os.environ.copy())
 try:
  line=await asyncio.to_thread(proc.stdout.readline);assert b"CI_QA_READY" in line,line
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,ignore_default_args=["--disable-back-forward-cache"],args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   try:
    if MODE=="routes":await routes(b)
    elif MODE=="baseline":await manual_wait(b,False)
    elif MODE=="candidate":await manual_wait(b,True);await paused_and_auto(b)
    else:raise AssertionError(MODE)
   finally:await b.close()
  print("HOME_UPDATE_GATE_PASS",MODE,N,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(main())
