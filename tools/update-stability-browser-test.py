"""Formal safe C/D build regression. Anonymous isolated origin; no real account or media."""
import asyncio,subprocess,os,json,urllib.request,tempfile
from pathlib import Path
from playwright.async_api import async_playwright,expect
ROOT=Path(__file__).resolve().parents[1];O="http://127.0.0.1:4517";C="20261226c";D="20261226d"
OUT=Path(os.getenv("ITI_STABILITY_OUT",tempfile.mkdtemp(prefix="iti-stability-")));OUT.mkdir(parents=True,exist_ok=True)
passed=0
def ok(v,msg):
 global passed
 assert v,msg
 passed+=1;print("PASS",msg,flush=True)
def ctrl(s):return json.load(urllib.request.urlopen(O+"/__qa_control?"+s))
async def poll(p,expr,secs=50):
 end=asyncio.get_running_loop().time()+secs
 while asyncio.get_running_loop().time()<end:
  try:
   if await p.evaluate(expr):return
  except Exception:pass
  await asyncio.sleep(.15)
 raise AssertionError(expr)
async def title(p,s):await expect(p.locator("#iti-update-panel .iti-update-top strong")).to_have_text(s,timeout=45000)
async def ready(p,v):
 await poll(p,f'window.PAGE_VER==="{v}"&&!!window.__ITI_APP_NAV_READY__&&!!document.querySelector("#hub-content h1")')
async def ctx(b,sw="allow",w=1280):
 c=await b.new_context(service_workers=sw,viewport={"width":w,"height":900 if w>700 else 844})
 await c.route("**/*",lambda r:r.continue_() if r.request.url.startswith((O,"blob:","data:","about:")) else r.abort())
 p=await c.new_page();errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
 return c,p,errors
async def verify_cache(p,v):
 return await p.evaluate("""async v=>{const a=await (await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2'),m=await a?.json(),c=await caches.open('iti-pwa-v'+v),d=await c.match('/index.html');if(!m||!d||m.version!==v)return false;const b=await d.clone().arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');return h===m.entry.sha256&&b.byteLength===m.entry.bytes&&(await d.text()).includes('window.PAGE_VER = "'+v+'"')}""",v)
async def run():
 proc=subprocess.Popen(["node","tools/update-stability-qa-server.mjs"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b"QA_READY" in proc.stdout.readline()
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN","/tmp/chromium"),headless=True,args=["--no-sandbox","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"])
   ctrl("generation=c&fault=&clear=1")
   c,p,err=await ctx(b);await p.goto(O+"/",wait_until="domcontentloaded");await ready(p,C)
   await poll(p,"!!navigator.serviceWorker.controller&&caches.open('iti-pwa-v20261226c').then(x=>x.match('/index.html')).then(Boolean)")
   await p.evaluate("localStorage.setItem('iti_update_fixture','preserve');localStorage.setItem('it_hub_theme','aurora')")
   ctrl("generation=d&fault=legacy-sw&clear=1") # Real C controller deliberately remains old.
   await p.locator("#iti-version-button").click();await title(p,"发现新版本")
   await p.get_by_role("button",name="立即更新",exact=True).click();await title(p,"更新已校验，等待生效")
   ok(await p.evaluate("caches.open('iti-staged-20261226d').then(x=>x.match('/index.html')).then(Boolean)"),"D staged while C remains enabled")
   ok(not await p.evaluate("caches.open('iti-applied-shell-v2').then(x=>x.match('/__iti_applied_release_v2')).then(Boolean)"),"prepare does not set active pointer")
   await c.set_offline(True);await p.reload(wait_until="commit");await ready(p,C);ok(True,"未应用D时持续断网刷新仍C")
   await c.set_offline(False);await p.locator("#iti-version-button").click();await title(p,"发现新版本")
   await p.get_by_role("button",name="立即更新",exact=True).click();await title(p,"更新已校验，等待生效")
   await c.set_offline(True);await p.get_by_role("button",name="应用更新",exact=True).click();await title(p,"更新成功");await ready(p,D)
   ok(await verify_cache(p,D),"新页实际ready后D同版本普通首页与active指针完整SHA一致")
   ok("iti_update="+D in p.url and "iti_resume=1" in p.url,"C旧controller无ACK时保留更新标记")
   await p.screenshot(path=str(OUT/"offline-update-success.png"))
   await p.get_by_role("button",name="完成",exact=True).click()
   for i in range(2):
    await p.reload(wait_until="commit");await ready(p,D);ok("iti_update="+D in p.url,"持续离线刷新仍D #"+str(i+1))
   await p.locator(".hub-nav a[href='/learn']").click();await expect(p.locator("#learn-routes")).to_be_visible(timeout=20000)
   ok("iti_update="+D in p.url,"旧控制器下学习SPA路由保留安全标记")
   await p.reload(wait_until="commit");await ready(p,D);await expect(p.locator("#learn-routes")).to_be_visible()
   ok(await p.evaluate("localStorage.getItem('iti_update_fixture')==='preserve'&&localStorage.getItem('it_hub_theme')==='aurora'"),"断网刷新和导航保留数据与主题")
   ok(not await p.locator("#iti-update-panel").count(),"完成后不会重复成功提示")
   await c.set_offline(False);ctrl("fault=&clear=1")
   await p.evaluate("navigator.serviceWorker.getRegistration().then(x=>x.update()).catch(()=>{})")
   await poll(p,"!location.search.includes('iti_update')",30);ok(True,"D兼容controller协议ACK后恢复干净URL")
   await c.set_offline(True)
   for i in range(2):
    await p.reload(wait_until="commit");await ready(p,D)
    ok("iti_update=" not in p.url,"正常URL持续断网刷新仍D #"+str(i+1))
   await c.set_offline(False)
   # Server reports the previous safe C; normal navigation cannot silently rollback D.
   ctrl("generation=c&fault=&clear=1")
   await p.reload(wait_until="commit");await ready(p,D);ok(True,"联网遇C旧发布也不自动覆盖已确认D")
   await p.locator("#iti-version-button").click();await title(p,"发现新版本")
   await p.get_by_role("button",name="立即更新",exact=True).click();await title(p,"更新已校验，等待生效")
   await p.locator("#iti-version-button").click();await title(p,"更新已校验，等待生效");ok(True,"再次检查不会覆盖已准备面板")
   await c.set_offline(True);await p.reload(wait_until="commit");await ready(p,D);ok(True,"准备回退C但没应用，仍D")
   await c.set_offline(False);await p.locator("#iti-version-button").click();await title(p,"发现新版本")
   await p.get_by_role("button",name="立即更新",exact=True).click();await title(p,"更新已校验，等待生效")
   await c.set_offline(True);await p.get_by_role("button",name="应用更新",exact=True).click();await title(p,"更新成功");await ready(p,C)
   ok(await verify_cache(p,C),"显式回退到已脱敏C并持久化")
   await p.get_by_role("button",name="完成",exact=True).click();await p.reload(wait_until="commit");await ready(p,C);ok(True,"回退后普通断网刷新仍安全C")
   ok(await p.evaluate("localStorage.getItem('iti_update_fixture')==='preserve'"),"回退保留个人设置")
   ok(not err,"真实更新无脚本异常 "+str(err));await c.close()
   ctrl("generation=d&fault=&clear=1")
   # Install prompt and update checking share the same viewport, never overlap.
   for w in [1280,390,320]:
    c,p,err=await ctx(b,"block",w);await p.goto(O+"/",wait_until="domcontentloaded");await ready(p,D)
    await p.evaluate("""()=>{window.testInstall=0;const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.testInstall++};e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e)}""")
    await expect(p.locator("#pwa-install-pill")).to_be_visible()
    await p.locator("#iti-version-button").click();await title(p,"已是最新版本")
    ok(await p.locator("#pwa-install-pill").count()==0,"安装提示与更新提示互斥 "+str(w))
    ok(await p.get_by_role("button",name="关闭",exact=True).last.is_visible(),"更新按钮可点击 "+str(w))
    await p.screenshot(path=str(OUT/("exclusive-"+str(w)+".png")))
    await p.get_by_role("button",name="关闭",exact=True).last.click();await expect(p.locator("#pwa-install-pill")).to_be_visible()
    ok(True,"关闭网站更新后恢复安装入口 "+str(w))
    await p.locator("#pwa-install-pill").click(position={"x":20,"y":10});await expect(p.locator("#pwa-install-pill")).to_have_count(0)
    ok(await p.evaluate("window.testInstall") ==1,"安装自身入口继续可用 "+str(w));await c.close()
   # Event arrives while an update card is already visible, then a route change.
   c,p,err=await ctx(b,"block");await p.goto(O+"/",wait_until="domcontentloaded");await ready(p,D)
   await p.locator("#iti-version-button").click();await title(p,"已是最新版本")
   await p.evaluate("""()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{};e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e)}""")
   ok(await p.locator("#pwa-install-pill").count()==0,"安装事件晚到也不抢更新提示")
   await p.get_by_role("button",name="关闭",exact=True).last.click();await expect(p.locator("#pwa-install-pill")).to_be_visible()
   await p.locator(".hub-nav a[href='/tools']").click();await expect(p.locator("#pwa-install-pill")).to_have_count(0)
   ok(True,"工具目录不显示首页安装胶囊")
   await p.locator(".hub-nav a[href='/']").click();await expect(p.locator("#pwa-install-pill")).to_be_visible()
   await p.locator(".pwa-x").click();await expect(p.locator("#pwa-install-pill")).to_have_count(0);ok(True,"用户关闭安装提示的偏好保留")
   await c.close();await b.close();print("UPDATE_STABILITY_PASS",passed,flush=True)
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(run())
