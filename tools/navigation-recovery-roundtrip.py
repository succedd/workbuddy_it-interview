"""Real Chromium hard-reload bypass -> navigation roundtrip (loopback only).

Run with ITI_ROUNDTRIP_ROOT=/path/to/repo, ITI_CI_PORT=4624 (F) or 4625 (G).
Uses exact public manifest and synthetic cache eviction and synthetic local data.
Neither clicks nor SW interception are mocked. A normal SPA click can avoid
the affected document request; if so a native Ctrl+click tests the same anchor.
"""
import asyncio,json,os,subprocess,time,urllib.request
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(os.getenv("ITI_ROUNDTRIP_ROOT",Path(__file__).resolve().parents[1]))
PORT=os.getenv("ITI_CI_PORT","4625");O="http://127.0.0.1:"+PORT
M=json.loads((ROOT/"dist/release-manifest.json").read_text());V=M["version"]
OLD=os.getenv("ITI_ROUNDTRIP_BASELINE")=="1"
HOME='.hub-nav a[data-nav=portal]'
NET='.featured-tools a[href="/tools/network-toolbox"]'
DRAFT_KEY='iti_html_runner_draft_v1';DRAFT='{"html":"<p>synthetic unpublished draft</p>","css":"","js":""}'
LEARN_KEY='roundtrip_synthetic_learning';LEARN='{"id":123,"status":"learning"}'
def ctrl(q=''):
 with urllib.request.urlopen(O+'/__ci_control?'+q,timeout=10) as r:return json.load(r)
async def wait(p,expr,s=22):
 end=time.monotonic()+s
 while time.monotonic()<end:
  try:
   x=await p.evaluate(expr)
   if x:return x
  except Exception:pass
  await asyncio.sleep(.15)
 raise AssertionError(expr)
async def verify_records(p):
 assert await p.evaluate("([a,b,c,d])=>localStorage.getItem(a)===b&&localStorage.getItem(c)===d",[DRAFT_KEY,DRAFT,LEARN_KEY,LEARN]),"synthetic local records altered"
async def cache_state(p):
 return await p.evaluate("""async v=>{const c=await caches.open('iti-pwa-v'+v),r=await(await caches.open('iti-applied-shell-v2')).match('/__iti_applied_release_v2');return {root:!!await c.match('/'),index:!!await c.match('/index.html'),offline:!!await c.match('/offline.html'),pointer:(await r?.json())?.version||null,controller:!!navigator.serviceWorker.controller}}""",V)
async def evict(p):
 await p.evaluate("""async({v,entry,draft,draftKey,learn,learnKey})=>{
  const a=await caches.open('iti-applied-shell-v2');
  await a.put('/__iti_applied_release_v2',new Response(JSON.stringify({version:v,entry}),{headers:{'content-type':'application/json'}}));
  for(const ver of [v]){const c=await caches.open('iti-pwa-v'+ver);for(const key of ['/','/index.html','/offline.html'])await c.delete(key);await caches.delete('iti-staged-'+ver)}
  localStorage.setItem(draftKey,draft);localStorage.setItem(learnKey,learn);
 }""",dict(v=V,entry=M["documents"]["/index.html"],draft=DRAFT,draftKey=DRAFT_KEY,learn=LEARN,learnKey=LEARN_KEY))
async def observe(p,label,docs):
 await p.wait_for_load_state("domcontentloaded")
 info=await wait(p,"""()=>document.querySelector('h1')?.innerText&&({version:window.PAGE_VER||null,time:performance.timeOrigin,path:location.pathname,title:document.title,h1:document.querySelector('h1')?.innerText||''})""")
 print("OBSERVED",json.dumps({"label":label,**info,"documentEvents":docs[:],"cache":await cache_state(p),"server":[{k:r[k] for k in ('path','query','status')} for r in ctrl()["requests"] if r["path"] in ('/','/tools/network-toolbox','/index.html')]},ensure_ascii=False),flush=True)
 await verify_records(p)
 return info
def trace(p,docs):
 p.on('response',lambda r:docs.append({"url":r.url,"status":r.status,"worker":r.from_service_worker}) if r.request.resource_type=="document" else None)
async def start_net(c,p,docs):
 response=await p.goto(O+"/tools/network-toolbox",wait_until="domcontentloaded")
 await p.locator('.ln-box').wait_for(timeout=30000)
 assert response.status==200 and await p.evaluate("window.PAGE_VER")==V
 await p.evaluate("navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(()=>true)")
 await wait(p,"!!navigator.serviceWorker.controller")
async def click_home(p,docs,label):
 docs.clear();ctrl('clear=1');before=await p.evaluate("performance.timeOrigin")
 await p.locator(HOME).first.click()
 await wait(p,"location.pathname==='/'")
 info=await observe(p,label,docs)
 return info,info['time']!=before
async def native_home(c,p,docs,label):
 # User can Ctrl+click the real visible home anchor to force document navigation.
 docs.clear();ctrl("clear=1")
 async with c.expect_page(timeout=15000) as pop:
  await p.locator(HOME).first.click(modifiers=["Control"])
 n=await pop.value
 await n.wait_for_url(O+"/",wait_until="domcontentloaded")
 return n,await observe(n,label,docs)
async def main(b):
 ctrl("phase=current&fault=&clear=1")
 c=await b.new_context(service_workers='allow')
 await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((O,'blob:','data:','about:')) else r.abort())
 p=await c.new_page();docs=[];trace(c,docs)
 try:
  await start_net(c,p,docs)
  await evict(p)
  print("SEED",await cache_state(p),flush=True)
  cdp=await c.new_cdp_session(p);await cdp.send("Network.enable");await cdp.send("Network.setBypassServiceWorker",{"bypass":True})
  docs.clear();ctrl("clear=1")
  r=await p.reload(wait_until="domcontentloaded")
  await p.locator('.ln-box').wait_for(timeout=30000)
  assert r.status==200 and not r.from_service_worker,"actual Ctrl+F5 modeled by real bypass reload must not use SW"
  await observe(p,"hard-refresh network tool",docs)
  # Restore normal browser traffic; simulate stale upstream HTML only on homepage.
  await cdp.send("Network.setBypassServiceWorker",{"bypass":False})
  ctrl("fault=stale-home&clear=1")
  info,document_nav=await click_home(p,docs,"normal visible top-nav 首页")
  print("NORMAL_TOP_NAV",json.dumps({"documentNavigation":document_nav,"version":info["version"],"status503":info["h1"] in ("暂时无法加载安全版本","暂时无法打开页面")},ensure_ascii=False),flush=True)
  # F can render via SPA; test force-document anchor if the ordinary click does not reproduce.
  if not document_nav or info["h1"] not in ("暂时无法加载安全版本","暂时无法打开页面"):
   if info["version"]==V:
    # Go back via actual featured tool once available, then actual top-nav native click.
    await p.locator(NET).wait_for(timeout=15000);await p.locator(NET).click();await p.locator('.ln-box').wait_for(timeout=30000)
    n,info=await native_home(c,p,docs,"native Ctrl+click visible top-nav 首页")
    if OLD:
     print("F_REPRODUCED_503",info["h1"] in ("暂时无法加载安全版本","暂时无法打开页面"),flush=True)
     return
    assert info["version"]==V and info["h1"] not in ("暂时无法加载安全版本","暂时无法打开页面"),"G native home recovery failed"
    await p.close();p=n
   elif OLD:
    print("F_REPRODUCED_503",False,flush=True);return
  elif OLD:
   print("F_REPRODUCED_503",True,flush=True);return
  assert info["version"]==V and info["h1"] not in ("暂时无法加载安全版本","暂时无法打开页面")
  # Two actual native/SPA round trips using top navigation; no cache purge or
  # hard refresh. First stale online, then fully offline once tool was loaded.
  for i in range(2):
   if i==1:
    # Warm the actual public tool with its existing on-demand modules first;
    # no artificial cache injection or mock responses.
    await c.set_offline(True)
   docs.clear();ctrl("clear=1")
   await p.locator(NET).wait_for(timeout=15000);await p.locator(NET).click()
   await p.locator('.ln-box').wait_for(timeout=30000)
   ni=await observe(p,"round "+str(i+1)+" homepage feature network tool",docs)
   assert ni["path"]=="/tools/network-toolbox" and ni["version"]==V
   hi,d=await click_home(p,docs,"round "+str(i+1)+" visible top-nav homepage")
   assert hi["version"]==V and hi["path"]=="/"
   # A real document load, too, not merely the SPA path.
   await p.locator(NET).click();await p.locator('.ln-box').wait_for(timeout=30000)
   n,hi=await native_home(c,p,docs,"round "+str(i+1)+" native document homepage")
   assert hi["version"]==V and hi["path"]=="/"
   await p.close();p=n
  print("G_ROUNDTRIP_PASS",flush=True)
 finally:await c.close()
async def run():
 proc=subprocess.Popen(["node","tools/ci-release-ui-server.mjs"],cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env={**os.environ,"ITI_CI_PORT":PORT})
 try:
  line=await asyncio.to_thread(proc.stdout.readline);assert b"CI_QA_READY" in line,line.decode()[:250]
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or None,headless=True,args=["--no-sandbox","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost"])
   try:await main(b)
   finally:await b.close()
 finally:proc.terminate();proc.wait(timeout=10)
asyncio.run(run())
