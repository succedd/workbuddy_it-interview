"""Five appearance palettes: real isolated Chromium / Pages worker fixture; no real account or capture."""
import asyncio, os, subprocess, re, json, tempfile
from pathlib import Path
from playwright.async_api import async_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.getenv("ITI_THEME_OUTPUT",tempfile.mkdtemp(prefix="iti-theme-qa-")));OUT.mkdir(parents=True,exist_ok=True)
ORIGIN="http://127.0.0.1:4489"
PALETTES=["light","dark","paper","aurora","contrast"]
n=0
def check(value,message):
 global n
 assert value,message
 n+=1;print("PASS",message,flush=True)
def lum(color):
 v=[int(x)/255 for x in re.findall(r"\d+",color)[:3]]
 v=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
 return sum(a*b for a,b in zip(v,[.2126,.7152,.0722]))
def contrast(a,b):
 l=sorted([lum(a),lum(b)])
 return (l[1]+.05)/(l[0]+.05)
async def goto(p,path,sel):
 await p.goto(ORIGIN+path,wait_until="domcontentloaded")
 await p.locator(sel).first.wait_for(state="visible",timeout=35000)
 await expect(p.locator("#theme-btn")).to_have_attribute("aria-haspopup","menu",timeout=35000)
async def choose(p,palette):
 await p.locator("#theme-btn").click()
 await expect(p.locator("#theme-menu")).to_be_visible()
 await p.locator(f"#theme-menu [data-choice={palette}]").click()
 await expect(p.locator("#theme-menu")).to_have_count(0)
async def colors(p,sel):
 return await p.locator(sel).first.evaluate("(el)=>{const s=getComputedStyle(el);return [s.color,s.backgroundColor]}")
async def assert_palette(p,palette):
 await expect(p.locator("html")).to_have_attribute("data-palette",palette)
 check(await p.locator("html").get_attribute("data-theme")==("dark" if palette in ("dark","contrast") else "light"),"明暗兼容 "+palette)
async def run():
 proc=subprocess.Popen(["node","tools/screen-recorder-upgrade-qa-server.mjs"],cwd=ROOT,env={**os.environ,"ITI_QA_DIST":"1","ITI_QA_PORT":"4489"},stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 try:
  assert b"QA_READY" in proc.stdout.readline()
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN","/usr/bin/chromium"),headless=True,args=["--no-sandbox"])
   c=await b.new_context(viewport={"width":1280,"height":900},service_workers="allow",color_scheme="light")
   async def route(r):
    if r.request.url.startswith(ORIGIN):await r.continue_()
    else:await r.abort()
   await c.route("**/*",route)
   p=await c.new_page();errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
   await goto(p,"/","#hub-search")
   check(await p.locator("html").get_attribute("data-palette")=="light","新用户默认经典浅色")
   await p.locator("#theme-btn").click()
   check(await p.locator("#theme-menu [role=menuitemradio]").count()==6,"五套配色与系统模式")
   await p.keyboard.press("End");check(await p.evaluate("document.activeElement.dataset.choice")== "system","End 焦点到系统选项")
   await p.keyboard.press("ArrowUp");check(await p.evaluate("document.activeElement.dataset.choice")=="contrast","方向键选择高对比")
   await p.keyboard.press("Enter");await assert_palette(p,"contrast")
   check(await p.evaluate("document.activeElement.id")=="theme-btn","选择后恢复焦点")
   await p.locator("#theme-btn").click();await p.keyboard.press("Escape");check(await p.locator("#theme-menu").count()==0,"Escape 关闭")
   await p.locator("#theme-btn").click();await p.locator("#hub-search input").click();check(await p.locator("#theme-menu").count()==0,"点击外部关闭")
   results={}
   for k in PALETTES:
    await choose(p,k);await assert_palette(p,k)
    check(await p.evaluate("localStorage.getItem('it_hub_theme')")==k,"本机保存 "+k)
    a,back=await colors(p,"body");t,btn=await colors(p,"#hub-search button")
    ratio=contrast(a,back);control=contrast(t,btn)
    check(ratio>=4.5 and control>=4.5,f"{k} 正文 {ratio:.2f}:1 / 按钮 {control:.2f}:1")
    results[k]=[ratio,control]
    await p.screenshot(path=str(OUT/f"desktop-{k}.png"))
   await p.locator("#theme-btn").click();check(await p.locator("#theme-menu [aria-checked=true]").get_attribute("data-choice")=="contrast","明确选中当前主题")
   await p.screenshot(path=str(OUT/"desktop-menu.png"))
   await p.keyboard.press("Escape")
   await choose(p,"paper")
   for path,selector in [("/learn",".learn-center"),("/docs/ops/basic/fs-basics",".doc-body"),("/interview",".home-search"),("/tools",".hub-find"),("/tools/html-runner","#hr-grid"),("/tools/video-ratio","#vr-canvas")]:
    await goto(p,path,selector);await assert_palette(p,"paper")
    check(True,"导航保留纸感 "+path)
   # Real user HTML iframe displays its own values rather than inheriting site colours.
   await goto(p,"/tools/html-runner","#hr-grid")
   await p.locator("#hr-example-select").select_option("hello");await p.locator("#hr-example").click()
   f=p.frame_locator("iframe.hr-frame")
   await f.get_by_role("button",name="点我一下").wait_for()
   bef=await f.locator("body").evaluate("el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color]")
   await choose(p,"contrast")
   aft=await f.locator("body").evaluate("el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color]")
   check(bef==aft,"HTML iframe 内容不被主题改写")
   await f.get_by_role("button",name="点我一下").click();check("1" in await f.locator("#count").inner_text(),"HTML 运行结果换肤后仍可交互")
   await goto(p,"/tools/video-ratio","#vr-canvas")
   before=await p.locator("#vr-canvas").evaluate("el=>el.toDataURL()")
   await choose(p,"aurora")
   check(before==await p.locator("#vr-canvas").evaluate("el=>el.toDataURL()"),"视频画布像素不随主题改变")
   # Real recorder production-style isolated response.
   recorder=await c.new_page();req=[];recorder.on("request",lambda r:req.append(r.url))
   await goto(recorder,"/tools/screen-recorder","#sr-start")
   await assert_palette(recorder,"aurora")
   check(not any("/js/bundle/" in x or "/data/manifest" in x for x in req),"录屏不载入整站应用或题库")
   for k in PALETTES:
    await choose(recorder,k);await assert_palette(recorder,k)
    a,back=await colors(recorder,"body");t,btn=await colors(recorder,"#sr-start")
    check(contrast(a,back)>=4.5 and contrast(t,btn)>=4.5,f"录屏 {k} 正文/按钮合格")
    check(await p.locator("html").get_attribute("data-palette")==k,"多标签页同步 "+k)
    if k in ("aurora","contrast"):await recorder.screenshot(path=str(OUT/f"recorder-{k}.png"))
   await choose(recorder,"system");await assert_palette(recorder,"light")
   await recorder.emulate_media(color_scheme="dark");await assert_palette(recorder,"dark")
   await recorder.emulate_media(color_scheme="light");await assert_palette(recorder,"light")
   check(await recorder.evaluate("localStorage.getItem('it_hub_theme')")=="system","系统外观自动改变，不覆盖偏好")
   await choose(recorder,"paper");await recorder.reload(wait_until="domcontentloaded")
   await expect(recorder.locator("#theme-btn")).to_have_attribute("aria-haspopup","menu");await assert_palette(recorder,"paper")
   check(await recorder.locator("#sr-start").is_enabled(),"主题选择不申请录屏权限")
   # Narrow mobile. Native select remains accessible and long menu fits viewport.
   await recorder.set_viewport_size({"width":360,"height":720});await recorder.locator("#theme-btn").click()
   r=await recorder.locator("#theme-menu").bounding_box()
   check(r["x"]>=0 and r["x"]+r["width"]<=361 and r["y"]+r["height"]<=721,"移动端录屏菜单完整可见")
   check(await recorder.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"移动端录屏无横向溢出")
   await recorder.screenshot(path=str(OUT/"recorder-mobile-menu.png"))
   await recorder.keyboard.press("Escape")
   await p.set_viewport_size({"width":360,"height":720});await goto(p,"/","#hub-search")
   await p.locator("#theme-btn").click();r=await p.locator("#theme-menu").bounding_box()
   check(r["x"]>=0 and r["x"]+r["width"]<=361 and r["y"]+r["height"]<=721,"移动端首页菜单完整可见")
   await p.screenshot(path=str(OUT/"mobile-menu.png"))
   await p.keyboard.press("Escape")
   check(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"移动端首页无横向溢出")
   # Old preference and corrupt value, independent reload.
   for v,actual in [("dark","dark"),("light","light"),("system","light"),("invalid-legacy","light")]:
    await p.evaluate("v=>localStorage.setItem('it_hub_theme',v)",v)
    await p.reload(wait_until="domcontentloaded");await expect(p.locator("#theme-btn")).to_have_attribute("aria-haspopup","menu");await assert_palette(p,actual)
   check(not errors,"页面无未捕获 JS 异常："+str(errors))
   (OUT/"contrast.json").write_text(json.dumps(results,indent=2))
   await b.close()
 finally:
  proc.terminate();proc.wait(timeout=10)
 print("THEME_BROWSER_QA_OK",n,OUT)
asyncio.run(run())
