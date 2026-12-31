"""Isolated test against the candidate build. Only fixtures, no external hosts."""
import ast,os,mimetypes,subprocess,tempfile
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect
R=Path(__file__).resolve().parents[1]
source=os.getenv("TOOLS_LOCAL_SRC")=="1"
D=R if source else R/"dist"
O="http://localhost:18603"
def serve(route):
 u=urlsplit(route.request.url)
 if u.netloc!="localhost:18603":return route.abort()
 if u.path.startswith('/tools'):
  if source:
   return route.fulfill(content_type="text/html; charset=utf-8",body="""<!DOCTYPE html><html lang=zh><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=stylesheet href="/css/bundle.css"><link rel=stylesheet href="/css/hub.css"><link rel=stylesheet href="/css/video-ratio.css"><body class="hub-site public-site"><main id=main></main><script src="/js/utils.js"></script><script src="/js/learn-hub.js"></script><script src="/js/hub.js"></script><script src="/js/video-ratio.js"></script><script>window.setMain=h=>document.getElementById('main').innerHTML=h;Hub.tools(location.pathname.split('/')[2]);</script></body></html>""")
  f=D/("screen-recorder.html" if u.path=="/tools/screen-recorder" else "index.html")
 else:f=D/u.path.lstrip('/')
 if f.is_file() and D in f.resolve().parents:return route.fulfill(path=str(f),content_type=mimetypes.guess_type(f.name)[0] or "application/octet-stream")
 return route.fulfill(status=404,body="missing")
with sync_playwright() as w:
 b=w.chromium.launch(executable_path="/usr/bin/chromium" if source else None,args=["--no-sandbox","--disable-background-networking"])
 for width in [360,1280]:
  c=b.new_context(service_workers="block",viewport=dict(width=width,height=850),timezone_id="UTC")
  c.route("**/*",serve)
  p=c.new_page();p.set_default_timeout(8000)
  errors=[]
  p.on("pageerror",lambda e:errors.append(str(e)+str(e.stack)[:210]))
  def go(path,selector):
   p.goto(O+"/tools"+path,wait_until="domcontentloaded")
   try:p.locator(selector).first.wait_for(state="attached" if selector=="#vr-canvas" else "visible")
   except Exception:
    print(path,p.locator('body').inner_text()[:230],errors,flush=True);raise
  def fits():
   bad=p.evaluate("Array.from(document.querySelectorAll('main *')).filter(e=>e.getBoundingClientRect().right>innerWidth+2).map(e=>e.id||e.className).slice(0,5)")
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(p.url,width,bad)
  go("",".tools-by-task a")
  fits()
  s=p.get_by_role("searchbox",name="搜索工具")
  for term,suffix in [("192.0.2.15:443 连不上","kind=port&port=443"),("工单整理","open=ticket"),("学习计划","open=beginner-roadmap"),("502超时","kind=http"),("视频转竖屏","open=9:16"),("网页打不开怎么办","open=guide"),("tishici","prompt-generator"),("会议纪要","open=minutes"),("网站打不开","network-toolbox?open=guide"),("443端口不通","kind=port&port=443"),("Nginx 502","kind=http"),("三网测速","open=carrier"),("证书过期","kind=tls"),("MTR","kind=route"),("HAR","open=proHar"),("日志脱敏","log-redact"),("对比配置","config-diff"),("时间戳转北京时间","timestamp"),("B站","open=bili"),("16:10","open=16:10"),("录制系统声音","screen-recorder"),("C盘爆红","qingjian"),("模拟面试","open=mock-interview"),("通用提示词","open=general")]:
   s.fill(term)
   a=p.locator(".tools-by-task .hub-tool")
   assert a.count()==1 and a.get_attribute("href").endswith(suffix),term
  print('PASS directory 24 intents',width,flush=True)
  go("/timestamp","#epoch")
  p.fill("#epoch","946684800000")
  expect(p.locator("#bj-time")).to_contain_text("2000-01-01 08:00:00")
  fits()
  go("/network-toolbox?open=proDiag&kind=port&port=8443","#ln-pro-diag-purpose")
  expect(p.locator("#ln-pro-diag-port")).to_have_value("8443")
  expect(p.locator("#ln-pro-diag-kind")).to_have_value("port")
  go("/network-toolbox?open=carrier",".ln-external")
  expect(p.locator(".ln-external")).to_contain_text("ITDOG")
  go("/config-diff",".ld-tool")
  p.get_by_label("原稿文本").fill("proxy_read_timeout 60s;\nAPI_TOKEN=DEMO_ONLY")
  p.get_by_label("新稿文本").fill("proxy_read_timeout 10s;\nAPI_TOKEN=DEMO_CHANGED")
  p.get_by_role("button",name="开始对比").click()
  expect(p.locator(".ld-review")).to_contain_text("超时变短")
  assert "DEMO" not in p.locator(".ld-review").inner_text()
  p.once("dialog",lambda d:d.dismiss())
  p.get_by_role("button",name="导出原始差异 .diff").click()
  fits()
  go("/log-redact","#wb-demo")
  p.click("#wb-demo")
  assert all(t not in p.locator(".wb pre").inner_text() for t in ["demo","192.0.2.15","DEMO_EXAMPLE"])
  p.click(".tool-pin")
  fits()
  go("/timeline","#wb-demo")
  p.click("#wb-demo");out=p.locator(".wb pre").inner_text()
  assert out.index("10:01:08")<out.index("10:01:12")
  fits()
  for path,key in [('vram','GiB'),('capacity','Mbit/s'),('cron','UTC+8')]:
   go("/"+path,".wb pre");expect(p.locator(".wb pre")).to_contain_text(key);fits()
  go("/json","#tool-input")
  p.fill("#tool-input",'{"nested":[{"id":9007199254740993}]}')
  p.click(".hub-lookup summary");p.fill(".hub-lookup input","id");p.click(".hub-lookup button")
  expect(p.locator(".hub-lookup pre")).to_contain_text('$["nested"][0]["id"]')
  go("/prompt-generator?open=general","#pt-output")
  expect(p.locator("#pt-total")).to_contain_text("81")
  expect(p.locator("#pt-template")).to_have_value("general")
  fits()
  p.fill("#pt-search","会议纪要")
  p.click('[data-pt-id="minutes"]')
  p.get_by_label("会议主题",exact=True).fill("QA-SAMPLE")
  assert 'QA-SAMPLE' in p.locator('#pt-output').input_value()
  p.click('#pt-save');p.fill('#pt-name','本机会议')
  p.click('#pt-local')
  expect(p.locator('#pt-mine')).to_contain_text("本机会议")
  fits()
  go("/video-ratio?open=16:10","#vr-canvas")
  expect(p.locator('#vr-canvas')).to_have_attribute('width','1728')
  p.click(".vr-multi summary");fits()
  if not source and width==1280:
   with tempfile.TemporaryDirectory() as temp:
    clip=Path(temp)/'demo.webm'
    subprocess.run(["ffmpeg","-loglevel","error","-f","lavfi","-i","testsrc2=s=256x144:r=15","-t","6","-c:v","libvpx","-speed","6",str(clip)],check=True)
    p.locator("#vr-file").set_input_files(str(clip))
    expect(p.locator("#vr-short")).to_be_enabled(timeout=18000)
    p.click("#vr-short")
    try:expect(p.locator("#vr-result")).to_be_visible(timeout=60000)
    except Exception:print(p.locator("body").inner_text()[:1800],errors);raise
    p.wait_for_function("Math.abs(document.querySelector('#vr-output').duration-5)<0.45")
    for r in ["16:9","1:1"]:p.locator('.vr-targets input[value="'+r+'"]').check()
    p.click("#vr-many")
    expect(p.locator('#vr-saves a')).to_have_count(2,timeout=120000)
    print("PASS synthetic 5-second video and batch output",flush=True)
   fixture=next(ast.literal_eval(n.value) for n in ast.parse((R/'tools/screen-recorder-upgrade-test.py').read_text()).body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='INIT' for t in n.targets))
   p.add_init_script(fixture)
   go("/screen-recorder","#sr-test")
   p.click("#sr-test")
   expect(p.locator("#sr-download")).to_be_visible(timeout=22000)
   expect(p.locator("#sr-state")).to_have_attribute("data-phase","ready")
   print("PASS trial capture with synthetic screen and local download",flush=True)
  assert not errors,errors
  print("PASS local checks, outputs and narrow screens",width,flush=True)
  c.close()
 b.close()

